// ============ PROGRESS ============
const STORAGE_KEY = 'korean-progress-v1';
const DEFAULT = {
  wordsLearned: [], lessonsCompleted: [], exercisesCompleted: [], customWords: [], customPacks: [], packsStudied: [],
  settings: { showRomaja: true, speechVoice: 'ko-KR-SunHiNeural', speechRate: 0.8, syllablePause: 150 },
  stats: { sessions:0, scoreSum:0, bestScore:0, bestStreak:0, streak:0, lastDate:null, lastWeekStart:null, week:[false,false,false,false,false,false,false], modes:{} }
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    const st = { ...DEFAULT, ...parsed };
    st.settings = { ...DEFAULT.settings, ...(parsed.settings || {}) };
    if (Number(st.settings.syllablePause) > 300 || Number(st.settings.syllablePause) < 0 || st.settings.syllablePause === undefined) {
      st.settings.syllablePause = 150;
    }
    st.stats = { ...DEFAULT.stats, ...(parsed.stats || {}) };
    st.stats.week = Array.isArray(parsed.stats?.week) && parsed.stats.week.length === 7 ? parsed.stats.week : [false,false,false,false,false,false,false];
    st.stats.modes = parsed.stats?.modes || {};
    st.customWords = Array.isArray(parsed.customWords) ? parsed.customWords : [];
    st.customPacks = Array.isArray(parsed.customPacks) ? parsed.customPacks : [];
    st.packsStudied = Array.isArray(parsed.packsStudied) ? parsed.packsStudied : [];
    st.wordsLearned = Array.isArray(parsed.wordsLearned) ? parsed.wordsLearned : [];
    st.lessonsCompleted = Array.isArray(parsed.lessonsCompleted) ? parsed.lessonsCompleted : [];
    st.exercisesCompleted = Array.isArray(parsed.exercisesCompleted) ? parsed.exercisesCompleted : [];
    return st;
  } catch {
    return JSON.parse(JSON.stringify(DEFAULT));
  }
}
let state = loadState();
function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }

const Progress = {
  get: () => state,
  isLessonComplete: (id) => state.lessonsCompleted.includes(id),
  isWordLearned: (id) => state.wordsLearned.includes(id),
  isPackStudied: (id) => state.packsStudied.includes(id),
  markLessonComplete(id) { if (!state.lessonsCompleted.includes(id)) { state.lessonsCompleted.push(id); saveState(); } },
  markWordLearned(id) { if (id && !state.wordsLearned.includes(id)) { state.wordsLearned.push(id); saveState(); } },
  markPackStudied(id) { if (id && !state.packsStudied.includes(id)) { state.packsStudied.push(id); saveState(); } },
  markExerciseComplete(id) { if (id && !state.exercisesCompleted.includes(id)) { state.exercisesCompleted.push(id); saveState(); } },
  addCustomWord(w) {
    state.customWords.push({ ...w, id: 'custom-' + Date.now() });
    saveState();
  },
  deleteCustomWord(id) {
    state.customWords = state.customWords.filter(w => w.id !== id);
    state.wordsLearned = state.wordsLearned.filter(wid => wid !== id);
    saveState();
  },
  updateCustomWordPack(wordId, packId) {
    const w = state.customWords.find(x => x.id === wordId);
    if (w) { w.packId = packId || null; saveState(); }
  },
  addCustomPack(title) {
    const pack = { id: 'pack-' + Date.now(), title: title.trim() };
    state.customPacks.push(pack);
    saveState();
    return pack;
  },
  deleteCustomPack(packId) {
    state.customPacks = state.customPacks.filter(p => p.id !== packId);
    state.customWords.forEach(w => { if (w.packId === packId) w.packId = null; });
    saveState();
  },
  reset() { state = JSON.parse(JSON.stringify(DEFAULT)); saveState(); }
};
function markExerciseDone(id) { Progress.markExerciseComplete(id); }
function showRomaja() { return Progress.get().settings.showRomaja !== false; }

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

function stripHtml(html) {
  return String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function recordSessionStats(mode, correct, total) {
  const stats = Progress.get().stats;
  const score = total > 0 ? Math.round((correct / total) * 100) : 100;
  stats.sessions = (stats.sessions || 0) + 1;
  stats.scoreSum = (stats.scoreSum || 0) + score;
  stats.bestScore = Math.max(stats.bestScore || 0, score);
  if (!stats.modes[mode]) stats.modes[mode] = { sessions:0, scoreSum:0, best:0 };
  const m = stats.modes[mode];
  m.sessions++; m.scoreSum += score; m.best = Math.max(m.best, score);
  const now = new Date(), pad = n => String(n).padStart(2,'0');
  const today = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}`;
  if (stats.lastDate !== today) {
    if (stats.lastDate) {
      const [y,mo,d] = stats.lastDate.split('-').map(Number);
      const diff = Math.round((new Date(now.getFullYear(),now.getMonth(),now.getDate()) - new Date(y,mo-1,d)) / 86400000);
      stats.streak = diff === 1 ? (stats.streak || 0) + 1 : 1;
    } else stats.streak = 1;
    stats.lastDate = today;
  }
  const dayIdx = (now.getDay() + 6) % 7;
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayIdx);
  const weekStart = `${monday.getFullYear()}-${pad(monday.getMonth()+1)}-${pad(monday.getDate())}`;
  if (stats.lastWeekStart !== weekStart) { stats.lastWeekStart = weekStart; stats.week = [false,false,false,false,false,false,false]; }
  stats.week[dayIdx] = true;
  stats.bestStreak = Math.max(stats.bestStreak || 0, stats.streak || 0);
  saveState();
  return score;
}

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
    const res = await fetch(`${base}/tts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, voice: voiceId })
    });
    if (!res.ok) throw new Error('TTS proxy error: ' + res.status);
    const blob = await res.blob();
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

// ============ HELPERS ============
function isLetterWord(id) { const w = window.VOCABULARY?.[id]; return !!(w && w.isLetter); }
function lessonRealWordIds(lessonId) {
  const lesson = window.LESSONS?.[lessonId]; if (!lesson) return [];
  const ids = [];
  lesson.steps.forEach(step => {
    if (step.type === 'vocab' && Array.isArray(step.words)) {
      step.words.forEach(wid => { if (wid && !isLetterWord(wid) && window.VOCABULARY?.[wid]) ids.push(wid); });
    }
  });
  return [...new Set(ids)];
}
function lessonHasRealWords(lessonId) { return lessonRealWordIds(lessonId).length > 0; }
function getAllRealWordEntries() {
  const out = [];
  Object.entries(window.VOCABULARY || {}).forEach(([id, w]) => { if (!w.isLetter) out.push({ id, ...w }); });
  Progress.get().customWords.forEach(w => out.push(w));
  return out;
}

function getLessonLevelLabel(lessonId) {
  for (let i = 0; i < (window.CURRICULUM?.levels?.length || 0); i++) {
    const lvl = window.CURRICULUM.levels[i];
    if (lvl.blocks.some(b => b.lessons.includes(lessonId))) return `${i}급`;
  }
  return '';
}

function getLessonQuizExercises(lesson) {
  const list = [];
  lesson.steps.forEach((step, sIdx) => {
    if (step.type === 'practice' && Array.isArray(step.exercises)) {
      step.exercises.forEach((ex, eIdx) => {
        if (ex.type === 'mcq' || ex.type === 'text' || ex.type === 'self') {
          list.push({ ...ex, _exId: `${lesson.id}:e:${sIdx}:${eIdx}` });
        }
      });
    }
  });
  return list;
}
function buildLessonQuizQuestions(lesson) {
  return getLessonQuizExercises(lesson).map(ex => {
    if (ex.type === 'mcq') return { type:'mcq', prompt:ex.question, options:ex.options, correctIndex:ex.correct, answerText:ex.options[ex.correct], _exId:ex._exId };
    if (ex.type === 'text') return { type:'writing', prompt:ex.question, hint:ex.hint || '', answer:ex.answer, accept:ex.accept || [ex.answer], _exId:ex._exId };
    return { type:'self', prompt:ex.question, subPrompt:ex.prompt, reference:ex.reference, _exId:ex._exId };
  });
}

function renderMCQ(ex, container) {
  const div = document.createElement('div'); div.className = 'exercise';
  div.innerHTML = `<h3>${ex.question}</h3>`;
  ex.options.forEach((opt, i) => {
    const b = document.createElement('button'); b.className = 'exercise-option'; b.textContent = opt;
    b.onclick = () => {
      div.querySelectorAll('.exercise-option').forEach(x => x.disabled = true);
      if (i === ex.correct) { b.classList.add('correct'); if (ex._exId) Progress.markExerciseComplete(ex._exId); }
      else { b.classList.add('wrong'); div.querySelectorAll('.exercise-option')[ex.correct].classList.add('correct'); }
    };
    div.appendChild(b);
  });
  container.appendChild(div);
}

// ============ ALPHABET OVERVIEW ============
function renderAlphabetOverview() {
  const groups = window.ALPHABET_GROUPS || [];
  return groups.map(g => {
    const tiles = g.ids.map(id => {
      const w = window.VOCABULARY[id]; if (!w) return '';
      return `<div class="alpha-tile" data-speak="${w.ko}" title="${w.name || ''} · ${w.ru}">
        <div class="alpha-char">${w.ko}</div>
        <div class="alpha-ru">${w.ru}</div>
        ${w.name ? `<div class="alpha-name">${w.name}</div>` : ''}
      </div>`;
    }).join('');
    return `<div class="alphabet-group"><h3>${g.title}</h3><div class="alphabet-grid">${tiles}</div></div>`;
  }).join('');
}

// ============ STATS ============
function formatMinutes(mins) {
  mins = Math.round(mins); const h = Math.floor(mins / 60), m = mins % 60;
  if (h > 0 && m > 0) return `≈ ${h} ч ${m} мин`;
  if (h > 0) return `≈ ${h} ч`;
  return `≈ ${m} мин`;
}
function computeStats(levelId = 'all') {
  const levels = window.CURRICULUM.levels.filter(l => levelId === 'all' || l.id === levelId);
  const blocks = [], allLessonIds = [];
  levels.forEach(lvl => lvl.blocks.forEach(blk => { blocks.push({ ...blk, levelId: lvl.id }); blk.lessons.forEach(id => allLessonIds.push(id)); }));
  const uniqueLessonIds = [...new Set(allLessonIds)];
  const courseWords = new Set(), allExerciseIds = [], grammarByLesson = {};
  uniqueLessonIds.forEach(lid => {
    const lesson = window.LESSONS?.[lid]; if (!lesson) return;
    let gCount = 0;
    lesson.steps.forEach((step, sIdx) => {
      if (step.type === 'grammar') gCount++;
      else if (step.type === 'vocab' && Array.isArray(step.words)) step.words.forEach(w => { if (!isLetterWord(w)) courseWords.add(w); });
      else if (step.type === 'practice' && Array.isArray(step.exercises)) step.exercises.forEach((ex, eIdx) => {
        if (ex.type !== 'trace') allExerciseIds.push(`${lid}:e:${sIdx}:${eIdx}`);
      });
    });
    grammarByLesson[lid] = gCount;
  });
  const completedLessonsSet = new Set(state.lessonsCompleted.filter(id => uniqueLessonIds.includes(id)));
  const learnedWordsSet = new Set(state.wordsLearned.filter(id => courseWords.has(id)));
  const completedExercisesSet = new Set(state.exercisesCompleted.filter(id => allExerciseIds.includes(id)));
  let totalGrammar = 0, doneGrammar = 0;
  uniqueLessonIds.forEach(lid => { const g = grammarByLesson[lid] || 0; totalGrammar += g; if (completedLessonsSet.has(lid)) doneGrammar += g; });
  const totalWords = courseWords.size, doneWords = learnedWordsSet.size;
  const totalTopics = blocks.length;
  const doneTopics = blocks.filter(b => b.lessons.length > 0 && b.lessons.every(id => completedLessonsSet.has(id))).length;
  const totalExercises = allExerciseIds.length, doneExercises = completedExercisesSet.size;
  const totalLessons = uniqueLessonIds.length, doneLessons = completedLessonsSet.size;
  const progressPct = totalLessons ? Math.round((doneLessons / totalLessons) * 100) : 0;
  const totalRemMin = Math.max(0, (totalGrammar-doneGrammar)*6 + (totalWords-doneWords)*1.5 + (totalTopics-doneTopics)*10 + (totalExercises-doneExercises)*2);
  const parts = [];
  if (totalGrammar) parts.push(doneGrammar/totalGrammar);
  if (totalWords) parts.push(doneWords/totalWords);
  if (totalTopics) parts.push(doneTopics/totalTopics);
  if (totalExercises) parts.push(doneExercises/totalExercises);
  const overallPct = parts.length ? Math.round((parts.reduce((a,b)=>a+b,0)/parts.length)*100) : progressPct;
  return { totalGrammar, doneGrammar, totalWords, doneWords, totalTopics, doneTopics, totalExercises, doneExercises, totalLessons, doneLessons, progressPct, overallPct, totalRemMin };
}
function nextLessonId(levelId = 'all') {
  const levels = window.CURRICULUM.levels.filter(l => levelId === 'all' || l.id === levelId);
  for (const lvl of levels) for (const blk of lvl.blocks) for (const id of blk.lessons) if (!Progress.isLessonComplete(id) && window.LESSONS?.[id]) return id;
  for (const lvl of window.CURRICULUM.levels) for (const blk of lvl.blocks) for (const id of blk.lessons) if (window.LESSONS?.[id]) return id;
  return '0-00';
}

// ============ VIEWS ============
function viewHome() {
  const app = document.getElementById('app');
  const s = computeStats('all');
  const nextId = nextLessonId('all');
  const nextLesson = window.LESSONS?.[nextId];
  const realEntries = getAllRealWordEntries();
  const dailyWord = realEntries[0] || { ko:'안녕하세요', ru:'здравствуйте' };

  const nextHref = lessonHasRealWords(nextId) && !Progress.isPackStudied('lesson:' + nextId)
    ? `#/vocab-study/lesson/${nextId}`
    : `#/lesson/${nextId}`;

  app.innerHTML = `
    <div class="welcome-row">
      <div>
        <h1 style="margin-bottom:2px;">Добро пожаловать 👋</h1>
        <p style="color:var(--text-muted);">Твой курс корейского: хангыль → грамматика → TOPIK</p>
      </div>
      <span class="badge">Курс</span>
    </div>

    <div class="hero-banner">
      <div>
        <div style="font-size:0.8rem; letter-spacing:1px; opacity:0.8;">ТЕКУЩИЙ ПРОГРЕСС</div>
        <h2>Продолжить обучение</h2>
        <p>${nextLesson ? nextLesson.title : 'Все уроки пройдены!'}</p>
        <div style="margin-top:16px;">
          <a class="btn" href="${nextHref}" style="background:#fff; color:#1a2352;">
            ${nextLesson ? 'Продолжить →' : 'Повторить'}
          </a>
        </div>
      </div>

      <div>
        <div class="hero-stat">${s.doneWords} / ${s.totalWords}</div>
        <div style="opacity:0.8; font-size:0.9rem;">изучено слов</div>
        <div style="margin-top:12px; font-size:0.85rem; opacity:0.85;">
          Уроки: ${s.doneLessons}/${s.totalLessons} · Прогресс: ${s.overallPct}%
        </div>
      </div>
    </div>

    <div class="card">
      <h2>Быстрые разделы</h2>
      <div class="quick-grid">
        <a class="quick-card" href="#/course">
          <div class="q-title">📚 Уроки</div>
          <div class="q-desc">Хангыль и 0급–6급</div>
        </a>

        <a class="quick-card" href="#/practice">
          <div class="q-title">🎮 Практика слов</div>
          <div class="q-desc">6 режимов тренировки</div>
        </a>

        <a class="quick-card" href="#/grammar">
          <div class="q-title">📖 Грамматика</div>
          <div class="q-desc">Схемы и примеры</div>
        </a>

        <a class="quick-card" href="#/dictionary">
          <div class="q-title">🗂 Мой словарь</div>
          <div class="q-desc">Карточки и наборы</div>
        </a>
      </div>
    </div>

    <div class="card">
      <h2>Тема дня</h2>
      <div style="display:flex; align-items:center; justify-content:space-between; gap:16px; flex-wrap:wrap;">
        <div>
          <div style="font-size:1.6rem; font-weight:800;">${dailyWord.ko}</div>
          ${showRomaja() && dailyWord.rom ? `<div class="transcription-hint">${dailyWord.rom}</div>` : ''}
          <div style="color:var(--text-muted);">${dailyWord.ru}</div>
        </div>
        <button class="btn ghost" id="speak-daily">🔊 Произнести</button>
      </div>
    </div>
  `;

  document.getElementById('speak-daily').onclick = () => speak(dailyWord.ko);

  renderRightRail();
}

function viewCourse() {
  const app = document.getElementById('app');
  app.innerHTML = `<h1>Корейский с нуля</h1>
    <p style="color:var(--text-muted); margin-bottom:18px;">Выбирай уровень и урок. Перед уроками со словами сначала откроется тренажёр слов.</p>
    <div id="levels-wrap"></div>`;
  const wrap = document.getElementById('levels-wrap');
  let counter = 1;
  window.CURRICULUM.levels.forEach(level => {
    const sec = document.createElement('div'); sec.className = 'level-section';
    sec.innerHTML = `<div class="level-head"><h2>${level.title}</h2><span style="color:var(--text-muted); font-size:0.88rem;">${level.description || ''}</span></div>`;
    const grid = document.createElement('div'); grid.className = 'lesson-grid';
    level.blocks.forEach(block => {
      block.lessons.forEach(id => {
        const l = window.LESSONS?.[id]; if (!l) return;
        const done = Progress.isLessonComplete(id);
        const num = String(counter++).padStart(2, '0');
        const hasWords = lessonHasRealWords(id);
        const needPreStudy = hasWords && !Progress.isPackStudied('lesson:' + id);
        const href = needPreStudy ? `#/vocab-study/lesson/${id}` : `#/lesson/${id}`;
        const a = document.createElement('a');
        a.href = href; a.className = 'lesson-card' + (done ? ' done' : '');
        a.innerHTML = `
          <div class="l-top"><span class="l-num">${num}</span>
          <span class="badge ${done ? 'done' : ''}">${done ? '✓ Пройдено' : (needPreStudy ? 'Слова →' : 'Не пройдено')}</span></div>
          <div class="l-title">${l.title}</div><div class="l-desc">${l.description || ''}</div>`;
        grid.appendChild(a);
      });
    });
    sec.appendChild(grid); wrap.appendChild(sec);
  });
  renderRightRail();
}

// ============ УРОК И СОДЕРЖАНИЕ УРОКА СПРАВА ============
function viewLesson(lessonId) {
  const app = document.getElementById('app');
  const lesson = window.LESSONS?.[lessonId];
  if (!lesson) { app.innerHTML = '<p>Урок не найден. <a href="#/course">К списку уроков</a></p>'; renderRightRail(); return; }
  const hasWords = lessonHasRealWords(lessonId);
  const romAllowed = showRomaja();
  const quizCount = buildLessonQuizQuestions(lesson).length;
  const levelLabel = getLessonLevelLabel(lessonId);

  app.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
      <a href="#/course" style="color:var(--text-muted); text-decoration:none;">← Все уроки</a>
      ${hasWords ? `
  <a class="btn ghost"
     href="#/vocab-study/lesson/${lessonId}"
     onclick="window.forceVocabReview = true;"
     style="padding:6px 12px; font-size:0.85rem;">
     🗂 ${Progress.isPackStudied('lesson:' + lessonId) ? 'Повторить слова урока' : 'Изучить слова урока'}
  </a>
` : ''}
    </div>
    <div style="display:flex; align-items:center; gap:10px; margin-top:8px; flex-wrap:wrap;">
      <h1 style="margin:0;">${lesson.title}</h1>
      ${levelLabel ? `<span class="badge">${levelLabel}</span>` : ''}
    </div>
    <p style="color:var(--text-muted); margin:8px 0 16px;">${lesson.description || ''}</p>
    <div id="content"></div>`;
  const content = document.getElementById('content');

  lesson.steps.forEach((step, sIdx) => {
    if (step.type === 'practice') return;
    const card = document.createElement('div');
    card.className = 'card';
    card.id = 'lesson-sec-' + sIdx;

    if (step.type === 'explain') {
      card.innerHTML = `<h3>${step.title || ''}</h3><div>${step.content}</div>`;
    } else if (step.type === 'alphabet') {
      card.innerHTML = `<h3>Весь алфавит хангыля (40 символов)</h3><p style="color:var(--text-muted); margin-bottom:12px;">Нажми на букву, чтобы услышать произношение.</p>${renderAlphabetOverview()}`;
    } else if (step.type === 'vocab') {
      card.innerHTML = '<h3>Буквы и слова</h3>';
      const grid = document.createElement('div'); grid.className = 'vocab-grid';
      step.words.forEach(wid => {
        const w = window.VOCABULARY[wid]; if (!w) return;
        const fc = document.createElement('div'); fc.className = 'flip-card';
        const usageLabels = {
         polite: 'Вежливое',
         informal: 'Неформальное',
         colloquial: 'Разговорное',
         rude: 'Грубое'
         };

        const usageBadge = usageLabels[w.usage]
        ? `<div class="usage-badge usage-${w.usage}">
         ${usageLabels[w.usage]}
         </div>`
         : '';

        fc.innerHTML = `
         <div class="flip-card-inner">
         <div class="flip-card-front">
          <button class="speak-btn" data-audio style="position:absolute; top:6px; right:6px; margin:0;">🔊</button>
         <div class="korean">${w.ko}</div>
          ${usageBadge}
        </div>
        <div class="flip-card-back">
          <div>${w.ru}</div>
         ${w.name ? `<div style="font-size:0.78rem; opacity:0.85; margin-top:4px;">${w.name}</div>` : ''}
        </div>
      </div>`;
        fc.onclick = (e) => {
          if (e.target.closest('[data-audio]')) { e.stopPropagation(); speak(w.ko); return; }
          fc.classList.toggle('flipped');
          if (!w.isLetter) Progress.markWordLearned(wid);
        };
        grid.appendChild(fc);
      });
      const hint = document.createElement('p'); hint.className = 'transcription-hint'; hint.style.marginTop = '10px';
      hint.textContent = 'Нажми на карточку — перевернётся перевод/смысл. Буквы алфавита не попадают в словарь.';
      card.appendChild(grid); card.appendChild(hint);
    } else if (step.type === 'grammar') {
      card.innerHTML = `<h3>${step.title}</h3>`;
      const box = document.createElement('div'); box.className = 'grammar-box'; box.innerHTML = step.content; card.appendChild(box);
      (step.examples || []).forEach(ex => {
        const e = document.createElement('div'); e.className = 'example';
        e.innerHTML = `<div class="ko">${ex.ko} <button class="speak-btn" data-audio>🔊</button></div>
          ${romAllowed && ex.rom ? `<div class="rom">${ex.rom}</div>` : ''}<div class="ru">${ex.ru}</div>`;
        e.querySelector('[data-audio]').onclick = () => speak(ex.ko);
        card.appendChild(e);
      });
    } else if (step.type === 'trace') {
      step._exId = `${lessonId}:t:${sIdx}`;
      renderTrace(step, card);
    }

    card.querySelectorAll('[data-speak]').forEach(b => b.onclick = () => speak(b.dataset.speak));
    content.appendChild(card);
  });

  if (quizCount > 0) {
    const qCard = document.createElement('div'); qCard.className = 'card'; qCard.id = 'lesson-quiz-card';
    qCard.innerHTML = `
      <h3>Проверка по уроку</h3>
      <p style="color:var(--text-muted); margin-bottom:14px;">
        Тест открывается в отдельном окне по одному вопросу на экран (как в практике). После завершения урок засчитается как пройденный.
      </p>
      <a class="btn" href="#/lesson-quiz/${lessonId}">→ Перейти к проверке (${quizCount} вопр.)</a>`;
    content.appendChild(qCard);
  } else {
    const btn = document.createElement('button'); btn.className = 'btn'; btn.textContent = '✓ Завершить урок';
    btn.onclick = () => { Progress.markLessonComplete(lessonId); lessonRealWordIds(lessonId).forEach(w => Progress.markWordLearned(w)); location.hash = '#/course'; };
    content.appendChild(btn);
  }

  renderLessonRightRail(lesson, lessonId);
}

let tocOpenState = {};

function renderLessonRightRail(lesson, lessonId) {
  const rail = document.getElementById('right-rail');
  if (!rail) return;

  const grammarItems = [];
  const explainItems = [];
  const vocabItems = [];
  const traceItems = [];
  let practiceCount = 0;

  lesson.steps.forEach((step, sIdx) => {
    const sid = 'lesson-sec-' + sIdx;
    if (step.type === 'explain') {
      explainItems.push({ title: step.title || 'Объяснение', sub: stripHtml(step.content).slice(0, 54), sid });
    } else if (step.type === 'alphabet') {
      explainItems.push({ title: 'Таблица алфавита (40 символов)', sub: 'Все буквы с озвучкой', sid });
    } else if (step.type === 'grammar') {
      grammarItems.push({ title: step.title || 'Грамматика', sub: stripHtml(step.content).slice(0, 54), sid });
    } else if (step.type === 'vocab' && Array.isArray(step.words)) {
      step.words.forEach(wid => {
        const w = window.VOCABULARY[wid]; if (w) vocabItems.push({ ko: w.ko, ru: w.ru, isLetter: !!w.isLetter, sid });
      });
    } else if (step.type === 'trace') {
      traceItems.push({ title: step.question || 'Пропись', letters: step.letters || [], sid });
    } else if (step.type === 'practice' && Array.isArray(step.exercises)) {
      step.exercises.forEach(ex => {
        if (ex.type !== 'trace') practiceCount++;
      });
    }
  });

  const sections = [];
  if (grammarItems.length) sections.push({ id: 'grammar', title: 'Грамматика', count: grammarItems.length, items: grammarItems, open: tocOpenState[lessonId + ':grammar'] ?? true });
  if (explainItems.length) sections.push({ id: 'explain', title: 'Теория', count: explainItems.length, items: explainItems, open: tocOpenState[lessonId + ':explain'] ?? true });
  if (vocabItems.length) sections.push({ id: 'vocab', title: 'Лексика', count: vocabItems.length, items: vocabItems, open: tocOpenState[lessonId + ':vocab'] ?? (vocabItems.length <= 10) });
  if (traceItems.length) {
    const totalLetters = traceItems.reduce((s, t) => s + t.letters.length, 0);
    sections.push({ id: 'trace', title: 'Прописи', count: totalLetters, items: traceItems, open: tocOpenState[lessonId + ':trace'] ?? true });
  }
  if (practiceCount > 0) {
    sections.push({ id: 'practice', title: 'Практика', count: practiceCount, locked: true, open: tocOpenState[lessonId + ':practice'] ?? true });
  }

  const isDone = Progress.isLessonComplete(lessonId);
  const levelLabel = getLessonLevelLabel(lessonId);

  function renderTocItems(sec) {
    if (sec.locked) {
      return `
        <div class="toc-locked" data-goto-quiz="${lessonId}">
          <div class="toc-locked-title">🔒 ${sec.count} заданий под секретом</div>
          <div class="toc-locked-sub">Вопросы скрыты до перехода в проверку. Нажми, чтобы открыть тест →</div>
        </div>`;
    }
    if (sec.id === 'vocab') {
      return sec.items.map(it => `
        <div class="toc-item" data-scroll="${it.sid}">
          <span class="toc-item-main">${it.ko}</span>
          <span class="toc-item-sub">${it.ru}</span>
        </div>`).join('');
    }
    if (sec.id === 'trace') {
      return sec.items.map(it => `
        <div class="toc-item" data-scroll="${it.sid}">
          <span class="toc-item-main">${it.title}</span>
          <span class="toc-item-sub">${(it.letters || []).join(' ')}</span>
        </div>`).join('');
    }
    return sec.items.map(it => `
      <div class="toc-item" data-scroll="${it.sid}">
        <span class="toc-item-main">${it.title}</span>
        ${it.sub ? `<span class="toc-item-sub">${it.sub}</span>` : ''}
      </div>`).join('');
  }

  rail.innerHTML = `
    <div class="promo-card toc-card">
      <div class="toc-head">
        <div>
          <h4 style="margin-bottom:2px;">Содержание урока</h4>
          <div style="font-size:0.82rem; color:var(--text-muted);">${levelLabel ? levelLabel + ' · ' : ''}${lesson.title}</div>
        </div>
        <span class="badge ${isDone ? 'done' : ''}">${isDone ? '✓' : 'урок'}</span>
      </div>

      <div class="toc-sections">
        ${sections.map(sec => `
          <div class="toc-section ${sec.open ? 'open' : ''}" data-sec="${sec.id}">
            <button class="toc-header" type="button">
              <span class="toc-title">${sec.title}</span>
              <span class="toc-right">
                <span class="toc-count">${sec.count}</span>
                <span class="toc-arrow">▾</span>
              </span>
            </button>
            <div class="toc-list">
              ${renderTocItems(sec)}
            </div>
          </div>
        `).join('')}
      </div>

      ${practiceCount > 0 ? `<a class="btn" href="#/lesson-quiz/${lessonId}" style="width:100%; margin-top:12px;">📝 Перейти к проверке →</a>` : ''}
    </div>
  `;

  rail.querySelectorAll('.toc-header').forEach(btn => {
    btn.onclick = () => {
      const section = btn.closest('.toc-section');
      const secId = section.dataset.sec;
      section.classList.toggle('open');
      tocOpenState[lessonId + ':' + secId] = section.classList.contains('open');
    };
  });

  rail.querySelectorAll('.toc-item').forEach(item => {
    item.onclick = () => {
      const sid = item.dataset.scroll;
      const target = document.getElementById(sid);
      if (!target) return;
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      target.style.boxShadow = '0 0 0 2px var(--accent)';
      setTimeout(() => { target.style.boxShadow = ''; }, 1200);
    };
  });

  rail.querySelectorAll('[data-goto-quiz]').forEach(el => {
    el.onclick = () => {
      location.hash = '#/lesson-quiz/' + el.dataset.gotoQuiz;
    };
  });
}

function viewLessonQuiz(lessonId) {
  const app = document.getElementById('app');
  const lesson = window.LESSONS?.[lessonId];
  if (!lesson) { app.innerHTML = '<p>Урок не найден. <a href="#/course">К списку уроков</a></p>'; return; }
  const questions = buildLessonQuizQuestions(lesson);
  if (!questions.length) {
    Progress.markLessonComplete(lessonId);
    app.innerHTML = '<div class="card"><p>В этом уроке нет тестовых вопросов — урок засчитан.</p><a class="btn" href="#/course">К урокам</a></div>';
    renderRightRail();
    return;
  }
  app.innerHTML = '<div id="lesson-quiz-stage"></div>';
  const stage = document.getElementById('lesson-quiz-stage');
  runQuizWizard({
    container: stage,
    questions,
    title: `Проверка: ${lesson.title}`,
    subtitle: `${questions.length} вопр. · после завершения урок будет засчитан`,
    backHref: `#/lesson/${lessonId}`,
    lessonId,
    lessonQuiz: true,
    onFinish: (correct, total) => {
      Progress.markLessonComplete(lessonId);
      lessonRealWordIds(lessonId).forEach(w => Progress.markWordLearned(w));
      questions.forEach(q => { if (q._exId) Progress.markExerciseComplete(q._exId); });
      recordSessionStats('lesson_quiz', correct, total);
    }
  });
}

function viewVocabStudy(packId) {
  if (typeof renderVocabStudyWizard === 'function') return renderVocabStudyWizard(packId);
  document.getElementById('app').innerHTML = '<div class="card"><p>Тренажёр слов загружается...</p></div>';
}

function viewGrammar() {
  const app = document.getElementById('app');
  const list = window.GRAMMAR_INDEX || [];
  app.innerHTML = `<h1>Грамматика</h1>
    <p style="color:var(--text-muted); margin-bottom:14px;">Выбери грамматику, чтобы посмотреть объяснение и примеры.</p>
    <div class="filter-row">
      <input class="exercise-input" id="g-search" placeholder="Найти грамматику (например, 은/는)" style="flex:1; min-width:200px;">
      <select class="exercise-input" id="g-level" style="max-width:140px;">
        <option value="all">Все 급</option><option value="1">1급</option><option value="2">2급</option>
        <option value="3">3급</option><option value="4">4급</option><option value="5">5급</option><option value="6">6급</option>
      </select>
    </div><div class="grammar-grid" id="g-grid"></div>`;
  const grid = document.getElementById('g-grid'), search = document.getElementById('g-search'), levelSel = document.getElementById('g-level');
  function renderList() {
    const q = search.value.trim().toLowerCase(), lvl = levelSel.value;
    grid.innerHTML = '';
    list.filter(g => (!q || g.ko.toLowerCase().includes(q) || g.meaning.toLowerCase().includes(q) || (g.rom || '').toLowerCase().includes(q)) && (lvl === 'all' || String(g.level) === lvl)).forEach(g => {
      const card = document.createElement('div'); card.className = 'grammar-card';
      card.innerHTML = `<div class="badge" style="margin-bottom:6px;">${g.level}급</div><div class="g-ko">${g.ko}</div>
        ${showRomaja() && g.rom ? `<div class="g-rom">${g.rom}</div>` : ''}
        <div class="g-meaning">${g.meaning}</div><div class="g-desc">${g.desc}</div>`;
      card.onclick = () => showGrammarModal(g); grid.appendChild(card);
    });
    if (!grid.children.length) grid.innerHTML = '<p style="color:var(--text-muted);">Ничего не найдено.</p>';
  }
  search.oninput = renderList; levelSel.onchange = renderList; renderList(); renderRightRail();
}
function showGrammarModal(g) {
  const back = document.createElement('div'); back.className = 'modal-backdrop';
  back.innerHTML = `<div class="modal-box">
    <div class="badge" style="margin-bottom:8px;">${g.level}급 · Грамматика</div>
    <h2 style="font-size:1.7rem;">${g.ko}</h2>
    ${showRomaja() && g.rom ? `<div class="transcription-hint">${g.rom}</div>` : ''}
    <p style="font-weight:700; margin:12px 0 6px;">${g.meaning}</p>
    <p style="color:var(--text-muted); margin-bottom:14px;">${g.desc}</p>
    <h3>Примеры</h3>
    ${(g.examples || []).map(ex => `<div class="example">
      <div class="ko">${ex.ko} <button class="speak-btn" data-ko="${ex.ko}">🔊</button></div>
      ${showRomaja() && ex.rom ? `<div class="rom">${ex.rom}</div>` : ''}
      <div class="ru">${ex.ru}</div></div>`).join('')}
    <div style="margin-top:16px; text-align:right;"><button class="btn" data-close>Закрыть</button></div></div>`;
  back.onclick = (e) => { if (e.target === back || e.target.hasAttribute('data-close')) back.remove(); };
  back.querySelectorAll('[data-ko]').forEach(b => b.onclick = () => speak(b.dataset.ko));
  document.body.appendChild(back);
}

// ============ СЛОВАРЬ: ПОДБОРКИ ПО УРОВНЯМ + СВОИ СЛОВА И НАБОРЫ ============
let dictAddTab = 'word';
let dictSelectedSetId = '';
let dictLastError = '';

function viewDictionary() {
  const app = document.getElementById('app');
  const st = Progress.get();
  const customSets = st.customPacks || [];
  const customWords = st.customWords || [];

  const packsByLevel = [];
  window.CURRICULUM.levels.forEach((lvl, lIdx) => {
    const levelPacks = [];
    lvl.blocks.forEach(blk => blk.lessons.forEach(lid => {
      const lesson = window.LESSONS?.[lid];
      if (!lesson) return;
      const ids = lessonRealWordIds(lid);
      if (!ids.length) return;
      const learnedCount = ids.filter(id => st.wordsLearned.includes(id)).length;
      levelPacks.push({
        packId: 'lesson:' + lid,
        lessonId: lid,
        title: `${lIdx}급 · ${lesson.title}`,
        levelTitle: lvl.title,
        total: ids.length,
        learned: learnedCount
      });
    }));
    if (levelPacks.length) {
      packsByLevel.push({ levelNum: lIdx, lvl, packs: levelPacks });
    }
  });

  const courseWordIds = new Set();
  packsByLevel.forEach(g => g.packs.forEach(p => lessonRealWordIds(p.lessonId).forEach(id => courseWordIds.add(id))));
  const learnedFromCourse = [...courseWordIds].filter(id => st.wordsLearned.includes(id)).length;

  app.innerHTML = `<h1>Мой словарь</h1>
    <div class="card"><div class="stat-grid">
      <div class="stat"><div class="value">${learnedFromCourse}/${courseWordIds.size}</div><div class="label">Слов из уроков изучено</div></div>
      <div class="stat"><div class="value">${customWords.length}</div><div class="label">Своих слов</div></div>
      <div class="stat"><div class="value">${customSets.length}</div><div class="label">Моих наборов</div></div>
    </div></div>

        <div class="card">
      <h3 style="margin-bottom:8px;">📖 Как читать пометки у слов?</h3>
      <p style="color:var(--text-muted); font-size:0.9rem; margin-bottom:14px;">
        Некоторые корейские слова имеют пометки, которые помогают понять,
        в каких ситуациях их лучше использовать.
      </p>

      <div style="display:grid; gap:12px;">

        <div>
          <span class="badge">Нейтральное</span>
          <p style="font-size:0.88rem; color:var(--text-muted); margin:5px 0 0;">
            Обычное слово, которое подходит для большинства повседневных ситуаций.
          </p>
        </div>

        <div>
          <span class="badge">Вежливое</span>
          <p style="font-size:0.88rem; color:var(--text-muted); margin:5px 0 0;">
            Вежливая форма, подходящая для общения с незнакомыми людьми,
            старшими и в официальных ситуациях.
          </p>
        </div>

        <div>
          <span class="badge">Неформальное</span>
          <p style="font-size:0.88rem; color:var(--text-muted); margin:5px 0 0;">
            Используется в общении с друзьями, близкими и людьми, с которыми
            допустима неформальная речь. Само по себе не означает грубость.
          </p>
        </div>

        <div>
          <span class="badge">Разговорное</span>
          <p style="font-size:0.88rem; color:var(--text-muted); margin:5px 0 0;">
            Часто встречается в повседневной устной речи.
          </p>
        </div>

        <div>
          <span class="badge" style="background:var(--error); color:white;">Грубое</span>
          <p style="font-size:0.88rem; color:var(--text-muted); margin:5px 0 0;">
            Может звучать резко или невежливо. Следует избегать таких выражений
            при общении с незнакомыми людьми и старшими.
          </p>
        </div>

      </div>
    </div>

    <div class="card">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:14px;">
        <h2 style="margin:0;">Подборки слов по урокам</h2>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <a class="btn ghost" href="#/practice">🎮 Практика</a>
          <a class="btn" href="#/vocab-study/all">Изучить все слова</a>
        </div>
      </div>
      <div id="packs-list"></div>
    </div>

    <div class="card" id="my-words-unified">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:12px;">
        <div>
          <h2 style="margin:0;">Мои слова и наборы</h2>
          <p style="color:var(--text-muted); font-size:0.9rem; margin-top:4px;">
            Добавляй слова (в набор или без) и создавай свои наборы слов в одном месте.
          </p>
        </div>
        ${customWords.length ? `<a class="btn ghost" href="#/vocab-study/custom">Изучить все свои слова</a>` : ''}
      </div>

      <div class="dict-tabs">
        <button class="dict-tab ${dictAddTab === 'word' ? 'active' : ''}" data-dtab="word">➕ Добавить слово</button>
        <button class="dict-tab ${dictAddTab === 'set' ? 'active' : ''}" data-dtab="set">📦 Создать набор слов</button>
      </div>

      <div id="dict-form-area" style="margin-top:12px;"></div>

      <div class="dict-divider"></div>

      <div style="margin-bottom:16px;">
        <h3 style="margin-bottom:8px;">Мои наборы слов (${customSets.length})</h3>
        <div class="pack-list" id="custom-sets-list"></div>
      </div>

      <div>
        <h3 style="margin-bottom:8px;">Мои слова (${customWords.length})</h3>
        <div id="custom-words-list"></div>
      </div>
    </div>`;

  const packsList = document.getElementById('packs-list');
  if (!packsByLevel.length) {
    packsList.innerHTML = '<p style="color:var(--text-muted);">Пока нет подборок со словами.</p>';
  } else {
    packsByLevel.forEach(group => {
      const levelHeader = document.createElement('div');
      levelHeader.style.margin = '14px 0 8px';
      levelHeader.innerHTML = `<h3 style="margin:0; font-size:1.05rem;">${group.levelNum}급</h3>`;
      packsList.appendChild(levelHeader);

      const grid = document.createElement('div');
      grid.className = 'pack-list';
      group.packs.forEach(p => {
        const pct = p.total ? Math.round((p.learned / p.total) * 100) : 0;
        const div = document.createElement('div'); div.className = 'pack-card';
        div.innerHTML = `<div class="pack-title">${p.title}</div>
          <div class="pack-meta">изучено ${p.learned} из ${p.total}</div>
          <div class="dash-bar"><div class="dash-bar-fill" style="width:${pct}%"></div></div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:4px;">
            <a class="btn" href="#/vocab-study/${p.packId}" style="padding:6px 12px; font-size:0.85rem;">${p.learned > 0 ? 'Повторить' : 'Изучить'}</a>
            <a class="btn ghost" href="#/lesson/${p.lessonId}" style="padding:6px 12px; font-size:0.85rem;">К уроку</a>
          </div>`;
        grid.appendChild(div);
      });
      packsList.appendChild(grid);
    });
  }

  function fillSetSelect(sel, selectedId, includeCreate) {
    let html = `<option value="">Без набора</option>`;
    customSets.forEach(p => {
      html += `<option value="${p.id}" ${p.id === selectedId ? 'selected' : ''}>${escapeHtml(p.title)}</option>`;
    });
    if (includeCreate) {
      html += `<option value="__new__" ${selectedId === '__new__' ? 'selected' : ''}>➕ Создать новый набор…</option>`;
    }
    sel.innerHTML = html;
  }

  const formArea = document.getElementById('dict-form-area');

  function renderAddForm() {
    const errHtml = dictLastError ? `<div style="color:var(--error); font-size:0.88rem; margin-top:8x;">${escapeHtml(dictLastError)}</div>` : '';
    if (dictAddTab === 'word') {
      formArea.innerHTML = `
        <div class="add-word-grid">
          <input class="exercise-input" id="new-ko" placeholder="Корейское слово (только хангыль, напр. 사과)" autocomplete="off">
          <input class="exercise-input" id="new-ru" placeholder="Перевод (по-русски)" autocomplete="off">
          <select class="exercise-input" id="new-pack-select"></select>
          <div id="inline-new-pack-wrap" style="display:none;">
            <input class="exercise-input" id="new-pack-inline" placeholder="Название нового набора" autocomplete="off">
          </div>
          <button class="btn" id="add-btn">Добавить слово</button>
        </div>
        ${errHtml}`;
      const sel = document.getElementById('new-pack-select');
      fillSetSelect(sel, dictSelectedSetId, true);
      const inlineWrap = document.getElementById('inline-new-pack-wrap');
      const syncInline = () => {
        inlineWrap.style.display = sel.value === '__new__' ? 'block' : 'none';
      };
      syncInline();
      sel.onchange = () => {
        dictSelectedSetId = sel.value;
        syncInline();
      };

      const HANGUL_RE = /^[\uAC00-\uD7AF\u1100-\u11FF\u3130-\u318F\s]+$/;
      document.getElementById('add-btn').onclick = () => {
        const koInput = document.getElementById('new-ko');
        const ruInput = document.getElementById('new-ru');
        const ko = koInput.value.trim();
        const ru = ruInput.value.trim();
        let packId = sel.value && sel.value !== '__new__' ? sel.value : null;

        dictLastError = '';
        if (!ko || !ru) {
          dictLastError = 'Заполни и корейское слово, и перевод.';
          renderAddForm();
          return;
        }
        if (!HANGUL_RE.test(ko)) {
          dictLastError = 'В поле корейского слова можно вводить только символы хангыля (без латиницы, кириллицы и цифр).';
          renderAddForm();
          return;
        }
        if (sel.value === '__new__') {
          const inlineInput = document.getElementById('new-pack-inline');
          const title = inlineInput ? inlineInput.value.trim() : '';
          if (!title) {
            dictLastError = 'Впиши название нового набора или выбери «Без набора».';
            renderAddForm();
            return;
          }
          const newSet = Progress.addCustomPack(title);
          packId = newSet.id;
        }
        Progress.addCustomWord({ ko, ru, packId });
        dictLastError = '';
        dictSelectedSetId = '';
        viewDictionary();
      };
    } else {
      formArea.innerHTML = `
        <div class="add-set-row">
          <input class="exercise-input" id="new-pack-title" placeholder="Название нового набора (например, Еда или Глаголы)" style="flex:1; min-width:200px;" autocomplete="off">
          <button class="btn" id="add-pack-btn">+ Создать набор</button>
        </div>
        ${errHtml}`;
      document.getElementById('add-pack-btn').onclick = () => {
        const input = document.getElementById('new-pack-title');
        const title = input.value.trim();
        if (!title) {
          dictLastError = 'Впиши название набора.';
          renderAddForm();
          return;
        }
        Progress.addCustomPack(title);
        dictLastError = '';p
        viewDictionary();
      };
    }
  }

  formArea.parentElement.querySelectorAll('.dict-tab').forEach(btn => {
    btn.onclick = () => {
      dictAddTab = btn.dataset.dtab;
      dictLastError = '';
      formArea.parentElement.querySelectorAll('.dict-tab').forEach(b =>
        b.classList.toggle('active', b.dataset.dtab === dictAddTab));
      renderAddForm();
    };
  });

  renderAddForm();

  const setsList = document.getElementById('custom-sets-list');
  if (!customSets.length) {
    setsList.innerHTML = '<p style="color:var(--text-muted);">Наборов пока нет. Создай первый на вкладке «Создать набор слов».</p>';
  } else {
    customSets.forEach(set => {
      const setWords = customWords.filter(w => w.packId === set.id);
      const div = document.createElement('div'); div.className = 'pack-card';
      div.innerHTML = `
        <div class="pack-title">📦 ${escapeHtml(set.title)}</div>
        <div class="pack-meta">Набор слов · ${setWords.length} слов</div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:6px;">
          ${setWords.length ? `<a class="btn" href="#/vocab-study/custompack:${set.id}" style="padding:6px 12px; font-size:0.85rem;">Изучить</a>` : `<span class="badge">Пусто</span>`}
          <button class="btn ghost" data-del-set="${set.id}" style="padding:6px 12px; font-size:0.85rem; color:var(--error); border-color:var(--error);">Удалить набор</button>
        </div>`;
      setsList.appendChild(div);
    });
    setsList.querySelectorAll('[data-del-set]').forEach(btn => {
      btn.onclick = () => {
        if (confirm('Удалить этот набор слов? Слова из него останутся в списке «Мои слова» без набора.')) {
          Progress.deleteCustomPack(btn.dataset.delSet);
          viewDictionary();
        }
      };
    });
  }

  const wordsList = document.getElementById('custom-words-list');
  if (!customWords.length) {
    wordsList.innerHTML = '<p style="color:var(--text-muted);">Ты ещё не добавил(а) свои слова.</p>';
  } else {
    customWords.forEach(w => {
      const row = document.createElement('div');
      row.className = 'pack-card';
      row.style.flexDirection = 'row';
      row.style.alignItems = 'center';
      row.style.justifyContent = 'space-between';
      row.style.flexWrap = 'wrap';
      row.style.gap = '10px';
      row.innerHTML = `
        <div style="min-width:140px;">
          <div style="font-size:1.25rem; font-weight:800;">${escapeHtml(w.ko)}</div>
          <div style="color:var(--text-muted); font-size:0.92rem;">${escapeHtml(w.ru)}</div>
        </div>
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <select class="exercise-input" data-pack-for="${w.id}" style="max-width:180px; padding:6px 10px;"></select>
          <button class="btn ghost" data-del-word="${w.id}" style="padding:6px 10px; color:var(--error); border-color:var(--error);">🗑 Удалить</button>
        </div>`;
      const sel = row.querySelector('[data-pack-for]');
      fillSetSelect(sel, w.packId || '', false);
      sel.onchange = () => {
        Progress.updateCustomWordPack(w.id, sel.value || null);
        viewDictionary();
      };
      row.querySelector('[data-del-word]').onclick = () => {
        if (confirm(`Удалить слово «${w.ko}»?`)) {
          Progress.deleteCustomWord(w.id);
          viewDictionary();
        }
      };
      wordsList.appendChild(row);
    });
  }

  renderRightRail();
}

let cabinetLevel = 'all';
function viewProgress(levelParam) {
  const app = document.getElementById('app');
  if (levelParam) cabinetLevel = levelParam;
  const levelTabs = [{ id:'all', title:'Все' }, ...window.CURRICULUM.levels.map(l => ({ id:l.id, title:l.title }))];
  const selectedLevelObj = window.CURRICULUM.levels.find(l => l.id === cabinetLevel);
  const s = computeStats(cabinetLevel);
  const headerTitle = selectedLevelObj ? `${selectedLevelObj.title} · ${s.totalLessons ? s.progressPct + '% завершён' : 'Нет данных'}` : `Общий прогресс · ${s.progressPct}% завершён`;
  const nextId = nextLessonId(cabinetLevel), nextLesson = window.LESSONS?.[nextId];
  const nextHref = lessonHasRealWords(nextId) && !Progress.isPackStudied('lesson:' + nextId) ? `#/vocab-study/lesson/${nextId}` : `#/lesson/${nextId}`;
  const pct = (d,t) => t ? Math.round((d/t)*100) : 0;
  const cards = [
    { title:'Грамматика', done:s.doneGrammar, total:s.totalGrammar, mins:Math.max(0,(s.totalGrammar-s.doneGrammar)*6) },
    { title:'Лексика', done:s.doneWords, total:s.totalWords, mins:Math.max(0,(s.totalWords-s.doneWords)*1.5) },
    { title:'Темы', done:s.doneTopics, total:s.totalTopics, mins:Math.max(0,(s.totalTopics-s.doneTopics)*10) },
    { title:'Упражнения', done:s.doneExercises, total:s.totalExercises, mins:Math.max(0,(s.totalExercises-s.doneExercises)*2) }
  ];
  const cardsHtml = cards.map(c => {
    const p = pct(c.done,c.total), noData = c.total === 0;
    return `<div class="dash-card"><div class="dash-card-head"><div class="dash-card-title">${c.title}</div><div class="dash-time">🕒 ${formatMinutes(c.mins)}</div></div>
      <div class="dash-percent">${noData ? 'Нет данных' : p + '% пройдено'}</div>
      <div class="dash-bar"><div class="dash-bar-fill" style="width:${noData ? 0 : p}%"></div></div>
      <div class="dash-total">Всего: ${c.total}</div></div>`;
  }).join('');
  const stats = state.stats, avgScore = stats.sessions ? Math.round(stats.scoreSum / stats.sessions) : 0;
  const modeLabels = { cards:['🃏','Карточки'], quiz:['❓','Квиз'], writing:['⌨️','Письмо'], listening:['🔊','Аудирование'], matching:['🔗','Соединение'], anagram:['🔀','Анаграмма'], vocab:['📚','Изучение слов'], speech:['🎤','Произношение'], lesson_quiz:['📝','Проверка урока'] };
  const activityRows = Object.entries(stats.modes || {}).map(([key,m]) => {
    const [icon,label] = modeLabels[key] || ['⭐', key];
    const avg = m.sessions ? Math.round(m.scoreSum / m.sessions) : 0;
    return `<div class="activity-row"><div class="a-icon">${icon}</div><div class="a-main">
      <div class="a-title"><span>${label}</span><span class="a-pct">${avg}%</span></div>
      <div class="dash-bar" style="margin-bottom:4px;"><div class="dash-bar-fill" style="width:${avg}%"></div></div>
      <div class="a-meta">${m.sessions} сессий · лучший ${m.best || 0}%</div></div></div>`;
  }).join('');
  app.innerHTML = `<h1>Прогресс</h1>
    <div class="level-tabs" id="level-tabs">${levelTabs.map(t => `<button class="level-tab ${t.id === cabinetLevel ? 'active' : ''}" data-lvl="${t.id}">${t.title}</button>`).join('')}</div>
    <div class="dash-top-row" style="margin-bottom:8px;"><h2 style="margin:0;">${headerTitle}</h2><div class="dash-time">🕒 ${formatMinutes(s.totalRemMin)}</div></div>
    <div class="dash-bar" style="height:12px; margin-bottom:18px;"><div class="dash-bar-fill" style="width:${s.totalLessons ? s.progressPct : 0}%"></div></div>
    <div class="dash-grid">${cardsHtml}</div>
    <div class="card" style="margin-top:18px;"><h3>Продолжить обучение</h3>
      <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap; margin-top:8px;">
        <p style="color:var(--text-muted); font-size:0.92rem; margin:0;">${nextLesson ? nextLesson.title : 'Все уроки этого уровня пройдены!'}</p>
        <a class="btn" href="${nextHref}">Начать →</a>
      </div></div>
    <div class="card"><h2>Статистика практики</h2>
      <div class="stat-grid" style="margin-bottom:14px;">
        <div class="stat"><div class="value">${stats.sessions || 0}</div><div class="label">Сессий</div></div>
        <div class="stat"><div class="value">${avgScore}%</div><div class="label">Средний балл</div></div>
        <div class="stat"><div class="value">${stats.streak || 0} дн.</div><div class="label">Серия</div></div>
        <div class="stat"><div class="value">${stats.bestScore || 0}%</div><div class="label">Лучший балл</div></div>
      </div>
      <div class="activity-list">${activityRows || '<p style="color:var(--text-muted);">Пока нет пройденных тренировок.</p>'}</div>
      <div style="margin-top:12px;"><a class="btn ghost" href="#/streak">Подробнее о серии →</a></div>
    </div>`;
  app.querySelectorAll('.level-tab').forEach(btn => btn.onclick = () => { cabinetLevel = btn.dataset.lvl; viewProgress(); });
  renderRightRail();
}
function loadStateFrom(data) {
  const st = { ...DEFAULT, ...data };
  st.settings = { ...DEFAULT.settings, ...(data.settings || {}) };
  if (Number(st.settings.syllablePause) > 300 || Number(st.settings.syllablePause) < 0) st.settings.syllablePause = 150;
  st.stats = { ...DEFAULT.stats, ...(data.stats || {}) };
  st.stats.week = Array.isArray(data.stats?.week) && data.stats.week.length === 7 ? data.stats.week : [false,false,false,false,false,false,false];
  st.stats.modes = data.stats?.modes || {};
  st.customWords = Array.isArray(data.customWords) ? data.customWords : [];
  st.customPacks = Array.isArray(data.customPacks) ? data.customPacks : [];
  return st;
}

function viewTopik() {
  const app = document.getElementById('app');
  app.innerHTML = `<h1>TOPIK</h1><p style="color:var(--text-muted); margin-bottom:16px;">Подготовка к экзамену TOPIK I и II.</p>
    <div class="card"><h2>Пробные вопросы (демо)</h2><div id="topik-quiz"></div></div>`;
  const quiz = document.getElementById('topik-quiz');
  [
    { question:'Что означает 안녕하세요?', options:['Спасибо','Здравствуйте','До свидания','Извините'], correct:1 },
    { question:'Выберите правильную частицу: 저___ 학생이에요.', options:['은','는','이','를'], correct:1 },
    { question:'Как переводится 물?', options:['Вода','Еда','Дом','Книга'], correct:0 }
  ].forEach((q, i) => renderMCQ({ ...q, _exId:`topik:demo:${i}` }, quiz));
  renderRightRail();
}
function viewReferences() {
  const app = document.getElementById('app');
  app.innerHTML = `<h1>Справочники</h1><p style="color:var(--text-muted); margin-bottom:16px;">Шпаргалки по ключевым темам.</p>
    <div class="quick-grid">
      <div class="card" style="margin-bottom:0;"><h3>🔢 Корейские числа</h3><p style="color:var(--text-muted); font-size:0.9rem;">Две системы счёта: исконно корейские (1–99) и сино-корейские (0–100+).</p></div>
      <div class="card" style="margin-bottom:0;"><h3>🔠 Счётные слова</h3><p style="color:var(--text-muted); font-size:0.9rem;">개 (штуки), 명 (люди), 마리 (животные), 권 (книги), 잔 (чашки).</p></div>
      <div class="card" style="margin-bottom:0;"><h3>🔀 Неправильные глаголы</h3><p style="color:var(--text-muted); font-size:0.9rem;">Группы ㅂ, ㄷ, ㅅ, 르 и др.</p></div>
    </div>`;
  renderRightRail();
}

function renderRightRail() {
  const rail = document.getElementById('right-rail'); if (!rail) return;
  const s = computeStats('all'), stats = state.stats;
  const avgScore = stats.sessions ? Math.round(stats.scoreSum / stats.sessions) : 0;
  const realEntries = getAllRealWordEntries();
  const daily = realEntries[0] || { ko:'안녕하세요', ru:'здравствуйте', rom:'annyeonghaseyo' };

  const path = (location.hash || '#/').replace(/^#\/?/, '');
  const isProgressPage = path === 'progress' || path.startsWith('progress/');
  const isPracticePage = path === 'practice' || path.startsWith('practice/');
  const isStreakPage = path === 'streak';

  rail.innerHTML = `
    <a href="#/streak" class="promo-card streak-card" style="display:block; text-decoration:none; color:inherit; ${isStreakPage ? 'pointer-events:none;' : ''}">
      <div class="streak-top"><div class="streak-flame">🔥</div><div><div class="streak-num">${stats.streak || 0}</div><div class="streak-label">Серия дней</div></div></div>
      <div class="streak-avg-row"><span>Средний балл</span><b>${avgScore}%</b></div>
      <div class="dash-bar"><div class="dash-bar-fill" style="width:${avgScore}%"></div></div>
      <div class="week-dots">${['П','В','С','Ч','П','С','В'].map((d,i) => `<div class="week-dot ${stats.week?.[i] ? 'active' : ''}"><span></span>${d}</div>`).join('')}</div>
      ${isStreakPage ? '' : '<div style="margin-top:8px; font-size:0.85rem; opacity:0.8;">Подробнее о серии →</div>'}
    </a>
    ${isPracticePage ? '' : `<div class="promo-card"><h4>🎮 Практика слов</h4><p>Карточки, квиз, письмо, аудирование, пары и анаграмма.</p><a class="btn" href="#/practice" style="width:100%;">Начать практику →</a></div>`}
    <div class="promo-card"><h4>📌 Слово дня</h4><div style="font-size:1.4rem; font-weight:800;">${daily.ko}</div>${showRomaja() && daily.rom ? `<div class="transcription-hint">${daily.rom}</div>` : ''}<p style="margin-bottom:6px;">${daily.ru}</p></div>
    ${isProgressPage ? '' : `<div class="promo-card"><h4>📊 Твой прогресс</h4><p>Уроки: ${s.doneLessons}/${s.totalLessons}<br>Слова: ${s.doneWords}/${s.totalWords}</p><a class="btn ghost" href="#/progress" style="width:100%;">Открыть прогресс</a></div>`}
  `;
}

// ============ ROUTER ============
function route() {
  const hash = location.hash.slice(1) || '/';
  const parts = hash.split('/').filter(Boolean);
  const [view, a1, a2] = parts;
  const full = '/' + parts.join('/');
  document.querySelectorAll('.side-nav a').forEach(a => {
    const r = a.dataset.route;
    a.classList.toggle('active', full === r || (r !== '/' && full.startsWith(r)));
  });
  const app = document.getElementById('app'); app.innerHTML = '';
  if (!view) viewHome();
  else if (view === 'course') viewCourse();
  else if (view === 'lesson') viewLesson(a1);
  else if (view === 'lesson-quiz') viewLessonQuiz(a1);
  else if (view === 'vocab-study') {
  const packId = a1 === 'lesson' && a2
    ? `lesson:${a2}`
    : (a1 || 'all') + (a2 ? '/' + a2 : '');
  viewVocabStudy(packId);
  }
  else if (view === 'practice') { if (typeof viewPractice === 'function') viewPractice(); }
  else if (view === 'grammar') viewGrammar();
  else if (view === 'dictionary') viewDictionary();
  else if (view === 'progress') viewProgress(a1);
  else if (view === 'settings') viewSettings();
  else if (view === 'streak') viewStreak();
  else if (view === 'topik') viewTopik();
  else if (view === 'references') viewReferences();
  else app.innerHTML = '<p>Страница не найдена. <a href="#/">На главную</a></p>';
  window.scrollTo(0, 0);
}

document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href="#/practice"]');
  if (!link) return;
  if (location.hash === '#/practice' || location.hash === '#/practice/') {
    e.preventDefault();
    if (typeof window.viewPractice === 'function') {
      window.viewPractice();
      window.scrollTo(0, 0);
    }
  }
});

// ============ THEME, SETTINGS & LOADER ============
function toggleRomaja() {
  const st = Progress.get();
  st.settings.showRomaja = !(st.settings.showRomaja !== false);
  saveState(); updateSettingsUI(); route();
}
function updateSettingsUI() {
  const rBtn = document.getElementById('romaja-toggle');
  if (rBtn) rBtn.textContent = showRomaja() ? '🔤 Транскрипция: Вкл' : '🔤 Транскрипция: Выкл';
}
function initTheme() {
  const saved = localStorage.getItem('korean-theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
  const btn = document.getElementById('theme-toggle');
  const updateLabel = (t) => { if (btn) btn.textContent = t === 'dark' ? '☀️ Светлая тема' : '🌙 Тёмная тема'; };
  updateLabel(saved);
  if (btn) btn.onclick = () => {
    const cur = document.documentElement.getAttribute('data-theme');
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('korean-theme', next);
    updateLabel(next);
  };
  const rBtn = document.getElementById('romaja-toggle');
  if (rBtn) rBtn.onclick = () => toggleRomaja();
  updateSettingsUI();
}
function hideLoader() {
  const loader = document.getElementById('loader'); if (!loader) return;
  setTimeout(() => { loader.classList.add('hidden'); setTimeout(() => loader.remove(), 500); }, 850);
}

// ============ НАСТРОЙКИ ОЗВУЧКИ ============
function renderSpeechSettingsCard() {
  const st = Progress.get();
  if (!st.settings) st.settings = {};
  const rate = Number(st.settings.speechRate ?? 0.8);
  const pause = Math.max(0, Math.min(300, Number(st.settings.syllablePause ?? 150)));
  const voiceId = st.settings.speechVoice || 'ko-KR-SunHiNeural';

  const voiceOptions = KOREAN_VOICES.map(v =>
    `<option value="${v.id}" ${v.id === voiceId ? 'selected' : ''}>${escapeHtml(v.name)}</option>`
  ).join('');

  const rateBtns = [
    { v: 0.6, label: '0.6x медленно' },
    { v: 0.8, label: '0.8x обычно' },
    { v: 1.0, label: '1.0x обычно+' },
    { v: 1.2, label: '1.2x быстро' }
  ].map(r => `<button type="button" class="btn ${Math.abs(rate - r.v) < 0.05 ? '' : 'ghost'}" data-rate="${r.v}" style="padding:6px 12px; font-size:0.85rem;">${r.label}</button>`).join('');

  const pauseBtns = [0, 50, 100, 150, 200, 300].map(p =>
    `<button type="button" class="btn ${Math.abs(pause - p) < 25 ? '' : 'ghost'}" data-pause="${p}" style="padding:6px 12px; font-size:0.85rem;">${p} мс</button>`
  ).join('');

  return `
    <div class="card" id="speech-settings-card">
      <h3>Настройки озвучки (голос, скорость, пауза)</h3>
      <p style="color:var(--text-muted); font-size:0.9rem; margin-bottom:12px;">
        Используются живые нейронные голоса Microsoft Edge TTS. Если в задании несколько слогов через пробел (например, «가 냐 더 며 비»), они читаются по одному с паузой.
      </p>
      <div style="display:flex; flex-direction:column; gap:12px;">
        <div>
          <div style="font-weight:600; font-size:0.92rem; margin-bottom:6px;">Голос:</div>
          <select class="exercise-input" id="speech-voice-select" style="max-width:420px;">${voiceOptions}</select>
        </div>
        <div>
          <div style="font-weight:600; font-size:0.92rem; margin-bottom:6px;">Скорость речи:</div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            ${rateBtns}
            <span id="speech-rate-val" style="color:var(--text-muted); font-size:0.88rem; margin-left:4px;">${rate.toFixed(1)}x</span>
          </div>
        </div>
        <div>
          <div style="font-weight:600; font-size:0.92rem; margin-bottom:6px;">Пауза между слогами / буквами (максимум 300 мс):</div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            ${pauseBtns}
            <span id="speech-pause-val" style="color:var(--text-muted); font-size:0.88rem; margin-left:4px;">${pause} мс</span>
          </div>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn" id="speech-test-list">🔊 Проверить слоги: 가 냐 더 며 비</button>
          <button type="button" class="btn ghost" id="speech-test-phrase">🔊 Проверить фразу: 안녕하세요</button>
        </div>
      </div>
    </div>`;
}

function bindSpeechSettings() {
  const card = document.getElementById('speech-settings-card');
  if (!card) return;
  const st = Progress.get();
  if (!st.settings) st.settings = {};

  const voiceSel = card.querySelector('#speech-voice-select');
  if (voiceSel) {
    voiceSel.onchange = () => {
      st.settings.speechVoice = voiceSel.value;
      saveState();
      ttsCache.clear();
      speak('안녕하세요');
    };
  }

  card.querySelectorAll('[data-rate]').forEach(btn => {
    btn.onclick = () => {
      st.settings.speechRate = Number(btn.dataset.rate);
      saveState();
      card.querySelectorAll('[data-rate]').forEach(b => {
        b.classList.toggle('ghost', Math.abs(st.settings.speechRate - Number(b.dataset.rate)) >= 0.05);
      });
      const val = card.querySelector('#speech-rate-val');
      if (val) val.textContent = st.settings.speechRate.toFixed(1) + 'x';
    };
  });

  card.querySelectorAll('[data-pause]').forEach(btn => {
    btn.onclick = () => {
      st.settings.syllablePause = Number(btn.dataset.pause);
      saveState();
      card.querySelectorAll('[data-pause]').forEach(b => {
        b.classList.toggle('ghost', Math.abs(st.settings.syllablePause - Number(b.dataset.pause)) >= 25);
      });
      const val = card.querySelector('#speech-pause-val');
      if (val) val.textContent = st.settings.syllablePause + ' мс';
    };
  });

  const testListBtn = card.querySelector('#speech-test-list');
  if (testListBtn) testListBtn.onclick = () => speak('가 냐 더 며 비');

  const testPhraseBtn = card.querySelector('#speech-test-phrase');
  if (testPhraseBtn) testPhraseBtn.onclick = () => speak('안녕하세요', 'ko-KR', { forceNormal: true });
}

window.addEventListener('hashchange', route);
window.addEventListener('DOMContentLoaded', () => { initTheme(); route(); hideLoader(); });