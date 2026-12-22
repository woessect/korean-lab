// ============ TTS & SPEECH (Edge TTS через Cloudflare Worker) ============
const TTS_PROXY_URL = 'https://cloudflare-edge-tts.igisiver.workers.dev';

const KOREAN_VOICES = [
  { id:'ko-KR-SunHiNeural', name:'SunHi — женский, живой (рекомендуется)' },
  { id:'ko-KR-InJoonNeural', name:'InJoon — мужской, спокойный' },
  { id:'ko-KR-HyunsuMultilingualNeural', name:'Hyunsu — мужской, выразительный' }
];

let currentAudio = null, speechRunId = 0, speechTimers = [];
const ttsCache = new Map();

// ============ ПОСТОЯННЫЙ КЭШ АУДИО ============
const TTS_DB_NAME = 'korean-lab-tts';
const TTS_DB_VERSION = 1;
const TTS_STORE_NAME = 'audio';

let ttsDatabasePromise = null;

function openTTSDatabase() {
  if (!('indexedDB' in window)) return Promise.resolve(null);
  if (ttsDatabasePromise) return ttsDatabasePromise;

  ttsDatabasePromise = new Promise(resolve => {
    try {
      const request = indexedDB.open(TTS_DB_NAME, TTS_DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(TTS_STORE_NAME)) {
          db.createObjectStore(TTS_STORE_NAME, { keyPath: 'key' });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
      request.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });

  return ttsDatabasePromise;
}

async function getPersistentAudio(key) {
  const db = await openTTSDatabase();
  if (!db) return null;

  return new Promise(resolve => {
    try {
      const request = db.transaction(TTS_STORE_NAME, 'readonly')
        .objectStore(TTS_STORE_NAME)
        .get(key);

      request.onsuccess = () => resolve(request.result?.blob || null);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function savePersistentAudio(key, blob) {
  const db = await openTTSDatabase();
  if (!db) return;

  return new Promise(resolve => {
    try {
      const request = db.transaction(TTS_STORE_NAME, 'readwrite')
        .objectStore(TTS_STORE_NAME)
        .put({ key, blob });

      request.onsuccess = () => resolve();
      request.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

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

  // 1. Проверяем кэш в оперативной памяти
  if (ttsCache.has(key)) return ttsCache.get(key);

  // 2. Проверяем постоянный кэш IndexedDB
  const cachedBlob = await getPersistentAudio(key);

  if (cachedBlob) {
    const url = URL.createObjectURL(cachedBlob);
    ttsCache.set(key, url);
    return url;
  }

  // 3. Если аудио нет в кэше — загружаем через Worker
  const base = TTS_PROXY_URL.replace(/\/$/, '');

  const res = await fetch(`${base}/tts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: text,
      voice: voiceId
    })
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`TTS Worker error: ${res.status} ${errorText}`);
  }

  const blob = await res.blob();
  if (blob.size < 100) throw new Error('Empty audio');

  // 4. Сохраняем аудио на будущее
  await savePersistentAudio(key, blob);

  const url = URL.createObjectURL(blob);
  ttsCache.set(key, url);

  return url;
}

// ============ ПРЕДВАРИТЕЛЬНАЯ ЗАГРУЗКА АУДИО ============
async function preloadSpeechTexts(texts) {
  const uniqueTexts = [...new Set(
    texts.map(text => String(text).trim()).filter(Boolean)
  )];

  for (const text of uniqueTexts) {
    try {
      await fetchAudioUrl(text, Progress.get().settings?.speechVoice || 'ko-KR-SunHiNeural');

      // Небольшая пауза между запросами
      await new Promise(resolve => setTimeout(resolve, 120));
    } catch (e) {
      console.warn('Не удалось предварительно загрузить аудио:', text, e);
    }
  }
}

function playUrl(url, runId, playbackRate = 1) {
  return new Promise(resolve => {
    if (runId !== speechRunId) return resolve(false);
    if (currentAudio) {
      try { currentAudio.pause(); } catch {}
    }

    const audio = new Audio(url);
    audio.playbackRate = Math.max(0.5, Math.min(2, Number(playbackRate) || 1));
    currentAudio = audio;

    let finished = false;
    const done = ok => {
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
  if (!window.speechSynthesis || runId !== speechRunId) return;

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

        if (i < parts.length - 1 && runId === speechRunId && pause > 0) {
          await new Promise(resolve => {
            const t = setTimeout(resolve, pause);
            speechTimers.push(t);
          });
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
  rec.onresult = e => onResult(e.results[0][0].transcript.trim());
  rec.onerror = () => onResult(null);

  try { rec.start(); } catch { onResult(null); }
}