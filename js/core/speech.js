// ============ TTS & SPEECH (Edge TTS через Cloudflare Worker) ============
const TTS_PROXY_URL = 'https://cloudflare-edge-tts.igisiver.workers.dev';

const KOREAN_VOICES = [
  { id: 'ko-KR-SunHiNeural', name: 'SunHi — женский, живой (рекомендуется)' },
  { id: 'ko-KR-InJoonNeural', name: 'InJoon — мужской, спокойный' },
  { id: 'ko-KR-HyunsuMultilingualNeural', name: 'Hyunsu — мужской, выразительный' }
];

let currentAudio = null;
let speechRunId = 0;
let speechTimers = [];
const ttsCache = new Map();

function clearSpeechTimers() {
  speechRunId++;
  speechTimers.forEach(t => clearTimeout(t));
  speechTimers = [];
  if (currentAudio) {
    try { currentAudio.pause(); } catch {}
    currentAudio = null;
  }
}

function localAudioUrl(text) {
  return 'audio/' + encodeURIComponent(String(text).trim()) + '.mp3';
}

async function fetchAudioUrl(text, voiceId) {
  const key = `${voiceId}|${text}`;
  if (ttsCache.has(key)) return ttsCache.get(key);

  const preferLocal = !voiceId || voiceId === 'ko-KR-SunHiNeural';

  async function fromFile() {
    const local = localAudioUrl(text);
    const res = await fetch(local);
    if (!res.ok) return null;
    const type = res.headers.get('content-type') || '';
    if (type.includes('text/html')) return null;
    const blob = await res.blob();
    if (blob.size < 100) return null;
    const url = URL.createObjectURL(blob);
    ttsCache.set(key, url);
    return url;
  }

  async function fromWorker() {
    const base = TTS_PROXY_URL.replace(/\/$/, '');

    console.log('Озвучка через Cloudflare Worker:', text);

    const res = await fetch(`${base}/tts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, voice: voiceId })
    });
    console.log('Ответ Worker:', res.status);

    if (!res.ok) throw new Error('TTS proxy error: ' + res.status);
    const blob = await res.blob();

  console.log('Размер полученного аудио:', blob.size);
  console.log('Тип аудио:', blob.type);

    if (blob.size < 100) throw new Error('Empty audio');
    const url = URL.createObjectURL(blob);
    ttsCache.set(key, url);
    return url;
  }

  if (preferLocal) {
    try {
      const url = await fromFile();
      if (url) return url;
    } catch {}
    return fromWorker();
  }

  try {
    return await fromWorker();
  } catch (err) {
    const url = await fromFile();
    if (url) return url;
    throw err;
  }
}

function playUrl(url, runId, playbackRate = 1) {
  return new Promise((resolve) => {
    if (runId !== speechRunId) { resolve(false); return; }
    if (currentAudio) { try { currentAudio.pause(); } catch {} }
    const audio = new Audio(url);
    audio.playbackRate = Math.max(0.5, Math.min(2, Number(playbackRate) || 1));
    currentAudio = audio;
    let finished = false;
    const done = (ok) => {
      if (finished) return;
      finished = true;
      resolve(ok);
    };
    audio.onended = () => done(true);
    audio.onerror = () => done(false);
    audio.play().catch(() => done(false));
  });
}

function fallbackWebSpeech(text, rate, runId) {
  if (!window.speechSynthesis) return;
  if (runId !== speechRunId) return;
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ko-KR';
    u.rate = Number(rate) || 0.85;
    window.speechSynthesis.speak(u);
  } catch {}
}

function splitSpeechParts(str) {
  let parts = str.split(/\s+/).filter(Boolean);
  if (parts.length === 1 && /[,;/·]/.test(str)) {
    parts = str.split(/[,;/·]+/).map(s => s.trim()).filter(Boolean);
  }
  return parts;
}

async function speak(text, lang = 'ko-KR', opts = {}) {
  if (!text || !String(text).trim()) return;
  clearSpeechTimers();
  const runId = speechRunId;

  const st = Progress.get();
  if (!st.settings) st.settings = {};

  const voiceId = opts.voice || st.settings.speechVoice || 'ko-KR-SunHiNeural';
  const rate = Number(opts.rate || st.settings.speechRate || 0.8);
  const pause = Math.max(0, Math.min(300, Number(opts.pause ?? st.settings.syllablePause ?? 150)));

  const str = String(text).trim();
  const parts = splitSpeechParts(str);

  const isSyllableList = !opts.forceNormal && parts.length > 1 &&
    parts.every(p => {
      const cleaned = p.replace(/[.,!?~()\[\]{}"']/g, '');
      if (!cleaned) return false;
      const hasSentenceEnd = /[.!?]$/.test(p);
      return [...cleaned].length <= 3 && !hasSentenceEnd;
    });

  try {
    if (isSyllableList) {
      for (let i = 0; i < parts.length; i++) {
        if (runId !== speechRunId) return;
        const token = parts[i];
        let url;
        try {
          url = await fetchAudioUrl(token, voiceId);
        } catch {
          fallbackWebSpeech(token, rate, runId);
          await new Promise(r => setTimeout(r, 650 + pause));
          continue;
        }
        if (runId !== speechRunId) return;
        await playUrl(url, runId, rate);
        if (i < parts.length - 1 && runId === speechRunId) {
          if (pause > 0) {
            await new Promise(resolve => {
              const t = setTimeout(resolve, pause);
              speechTimers.push(t);
            });
          }
        }
      }
    } else {
      let url;
      try {
        url = await fetchAudioUrl(str, voiceId);
      } catch {
        fallbackWebSpeech(str, rate, runId);
        return;
      }
      if (runId !== speechRunId) return;
      await playUrl(url, runId, rate);
    }
  } catch (e) {
    console.warn('speak failed:', e);
    fallbackWebSpeech(str, rate, runId);
  }
}

function listenSpeech(onResult) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    alert('Распознавание речи работает в Chrome / Edge. Можно нажать «Я произнёс(ла)» для самопроверки.');
    onResult(null);
    return;
  }
  const rec = new SR();
  rec.lang = 'ko-KR';
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  rec.onresult = (e) => onResult(e.results[0][0].transcript.trim());
  rec.onerror = () => onResult(null);
  try { rec.start(); } catch { onResult(null); }
}