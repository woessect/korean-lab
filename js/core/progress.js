// ============ PROGRESS ============
const STORAGE_KEY = 'korean-progress-v1';
const DEFAULT = {
  lastOpenedSection: 'alphabet',
  wordsLearned: [], lessonsCompleted: [], exercisesCompleted: [], customWords: [], customPacks: [], packsStudied: [], alphabetProgress: {}, alphabetDrawingProgress: {}, knownAlphabetLetters: [], alphabetLessonNumber: 0,
  settings: { showRomaja: true, speechVoice: 'ko-KR-SunHiNeural', speechRate: 0.8, syllablePause: 150 },
  stats: { sessions: 0, scoreSum: 0, bestScore: 0, bestStreak: 0, streak: 0, correctAnswerStreak: 0, totalXP: 0, lastDate: null, lastWeekStart: null, week: [false, false, false, false, false, false, false], modes: {} }
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    const st = { ...DEFAULT, ...parsed };

    st.lastOpenedSection =
    parsed.lastOpenedSection || DEFAULT.lastOpenedSection;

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
    st.alphabetProgress = parsed.alphabetProgress && typeof parsed.alphabetProgress === 'object' ? parsed.alphabetProgress : {};
    st.alphabetDrawingProgress = parsed.alphabetDrawingProgress && typeof parsed.alphabetDrawingProgress === 'object' ? parsed.alphabetDrawingProgress : {};
    st.knownAlphabetLetters = Array.isArray(parsed.knownAlphabetLetters) ? parsed.knownAlphabetLetters : [];
    st.alphabetLessonNumber = Number.isInteger(parsed.alphabetLessonNumber) && parsed.alphabetLessonNumber >= 0 ? parsed.alphabetLessonNumber : 0;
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

  // Последний открытый учебный раздел
getLastOpenedSection() {
  return state.lastOpenedSection || 'alphabet';
},

setLastOpenedSection(section) {
  if (!section) return;

  state.lastOpenedSection = section;
  saveState();
},

  // Серия правильных ответов
getCorrectAnswerStreak() {
  return state.stats.correctAnswerStreak || 0;
},

recordAnswer(isCorrect) {
  if (isCorrect) {
    state.stats.correctAnswerStreak =
      (state.stats.correctAnswerStreak || 0) + 1;
  } else {
    state.stats.correctAnswerStreak = 0;
  }

  saveState();
},

// Сохраняем итоговую серию после завершения урока
setCorrectAnswerStreak(value) {
  state.stats.correctAnswerStreak = Math.max(0, Number(value) || 0);
  saveState();
},

  // Получаем общее количество опыта
getXP() {
  return state.stats.totalXP || 0;
},

// Начисляем опыт
addXP(amount) {
  state.stats.totalXP = (state.stats.totalXP || 0) +
    Math.max(0, Number(amount) || 0);

  saveState();
},

  isLessonComplete: (id) => state.lessonsCompleted.includes(id),
  isWordLearned: (id) => state.wordsLearned.includes(id),
  isPackStudied: (id) => state.packsStudied.includes(id),
  getAlphabetProgress: (id) => state.alphabetProgress[id] || 0,
  getAlphabetDrawingProgress: (id) => state.alphabetDrawingProgress[id] || 0,
  setAlphabetDrawingProgress(id, value) {
  if (!id) return;

  state.alphabetDrawingProgress[id] = Math.max(
    0,
    Math.min(100, Number(value) || 0)
  );

  saveState();
},
  hasKnownAlphabetLetter: (id) => state.knownAlphabetLetters.includes(id),
  getAlphabetLessonNumber: () => state.alphabetLessonNumber,

completeAlphabetLesson() {
  state.alphabetLessonNumber++;
  saveState();
},

markAlphabetLetterKnown(id) {
  if (!id || state.knownAlphabetLetters.includes(id)) return;
  state.knownAlphabetLetters.push(id);
  saveState();
},

  setAlphabetProgress(id, value) {
  if (!id) return;
  state.alphabetProgress[id] = Math.max(0, Math.min(100, Number(value) || 0));
  saveState();
  },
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

function loadStateFrom(data) {
  const st = { ...DEFAULT, ...data };
  st.settings = { ...DEFAULT.settings, ...(data.settings || {}) };
  if (Number(st.settings.syllablePause) > 300 || Number(st.settings.syllablePause) < 0) st.settings.syllablePause = 150;
  st.stats = { ...DEFAULT.stats, ...(data.stats || {}) };
  st.stats.week = Array.isArray(data.stats?.week) && data.stats.week.length === 7 ? data.stats.week : [false,false,false,false,false,false,false];
  st.stats.modes = data.stats?.modes || {};
  st.alphabetProgress = data.alphabetProgress && typeof data.alphabetProgress === 'object' ? data.alphabetProgress : {};
  st.alphabetDrawingProgress = data.alphabetDrawingProgress && typeof data.alphabetDrawingProgress === 'object' ? data.alphabetDrawingProgress : {};
  st.knownAlphabetLetters = Array.isArray(data.knownAlphabetLetters) ? data.knownAlphabetLetters : [];
  st.alphabetLessonNumber = Number.isInteger(data.alphabetLessonNumber) && data.alphabetLessonNumber >= 0 ? data.alphabetLessonNumber : 0;
  st.customWords = Array.isArray(data.customWords) ? data.customWords : [];
  st.customPacks = Array.isArray(data.customPacks) ? data.customPacks : [];
  return st;
}