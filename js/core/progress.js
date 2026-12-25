// ============ PROGRESS ============
const STORAGE_KEY = 'korean-progress-v1';

const DEFAULT = {
  lastOpenedSection:'alphabet',
  wordsLearned:[], favoriteWords:[], lessonsCompleted:[], exercisesCompleted:[],
  customWords:[], customPacks:[], packsStudied:[],
  alphabetProgress:{}, alphabetDrawingProgress:{}, knownAlphabetLetters:[], alphabetLessonNumber:0,
  alphabetCourse: { lessons: {} },
  settings:{ showRomaja:true, speechVoice:'ko-KR-SunHiNeural', speechRate:0.8, syllablePause:150 },
  stats:{
    sessions:0, scoreSum:0, bestScore:0, bestStreak:0, streak:0, correctAnswerStreak:0,
    totalXP:0, lastDate:null, lastWeekStart:null,
    week:[false,false,false,false,false,false,false], modes:{}
  }
};

function normalizeState(data = {}) {
  const st = { ...DEFAULT, ...data };

  st.lastOpenedSection = data.lastOpenedSection || DEFAULT.lastOpenedSection;
  st.settings = { ...DEFAULT.settings, ...(data.settings || {}) };
  st.stats = { ...DEFAULT.stats, ...(data.stats || {}) };

  if (st.settings.syllablePause === undefined || Number(st.settings.syllablePause) < 0 || Number(st.settings.syllablePause) > 300) {
    st.settings.syllablePause = 150;
  }

  st.stats.week = Array.isArray(data.stats?.week) && data.stats.week.length === 7 ? data.stats.week : [...DEFAULT.stats.week];
  st.stats.modes = data.stats?.modes || {};

  [
    'wordsLearned', 'favoriteWords', 'lessonsCompleted', 'exercisesCompleted',
    'customWords', 'customPacks', 'packsStudied', 'knownAlphabetLetters'
  ].forEach(key => {
    st[key] = Array.isArray(data[key]) ? data[key] : [];
  });

  ['alphabetProgress', 'alphabetDrawingProgress'].forEach(key => {
    st[key] = data[key] && typeof data[key] === 'object' && !Array.isArray(data[key]) ? data[key] : {};
  });

  st.alphabetLessonNumber = Number.isInteger(data.alphabetLessonNumber) && data.alphabetLessonNumber >= 0 ? data.alphabetLessonNumber : 0;

  const courseData = data.alphabetCourse && typeof data.alphabetCourse === 'object' && !Array.isArray(data.alphabetCourse) ? data.alphabetCourse : {};
const courseLessons = courseData.lessons && typeof courseData.lessons === 'object' && !Array.isArray(courseData.lessons) ? courseData.lessons : {};
st.alphabetCourse = { ...courseData, lessons: {} };
Object.entries(courseLessons).forEach(([id, lesson]) => {
  if (!lesson || typeof lesson !== 'object' || Array.isArray(lesson)) return;
  const status = ['not_started', 'in_progress', 'completed'].includes(lesson.status) ? lesson.status : 'not_started';
  st.alphabetCourse.lessons[id] = { ...lesson, status };
});

  return st;
}

function loadState() {
  try {
    return normalizeState(JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'));
  } catch {
    return JSON.parse(JSON.stringify(DEFAULT));
  }
}

let state = loadState();

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

const Progress = {
  get:() => state,

  getLastOpenedSection() {
    return state.lastOpenedSection || 'alphabet';
  },

  setLastOpenedSection(section) {
    if (!section) return;
    state.lastOpenedSection = section;
    saveState();
  },

  getCorrectAnswerStreak() {
    return state.stats.correctAnswerStreak || 0;
  },

  recordAnswer(isCorrect) {
    state.stats.correctAnswerStreak = isCorrect ? (state.stats.correctAnswerStreak || 0) + 1 : 0;
    saveState();
  },

  setCorrectAnswerStreak(value) {
    state.stats.correctAnswerStreak = Math.max(0, Number(value) || 0);
    saveState();
  },

  getXP() {
    return state.stats.totalXP || 0;
  },

  addXP(amount) {
    state.stats.totalXP = (state.stats.totalXP || 0) + Math.max(0, Number(amount) || 0);
    saveState();
  },

  isLessonComplete:id => state.lessonsCompleted.includes(id),
  isWordLearned:id => state.wordsLearned.includes(id),
  isWordFavorite:id => state.favoriteWords.includes(id),
  toggleWordFavorite(id) {
    if (!id) return;
    state.favoriteWords = state.favoriteWords.includes(id) ? state.favoriteWords.filter(wid => wid !== id) : [...state.favoriteWords, id];
    saveState();
  },
  isPackStudied:id => state.packsStudied.includes(id),
  getAlphabetProgress:id => state.alphabetProgress[id] || 0,
  getAlphabetDrawingProgress:id => state.alphabetDrawingProgress[id] || 0,
  hasKnownAlphabetLetter:id => state.knownAlphabetLetters.includes(id),
  getAlphabetLessonNumber:() => state.alphabetLessonNumber,

  setAlphabetDrawingProgress(id, value) {
    if (!id) return;
    state.alphabetDrawingProgress[id] = Math.max(0, Math.min(100, Number(value) || 0));
    saveState();
  },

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

  getAlphabetCourseLesson(id) {
  const lessonId = String(id ?? '').trim();
  if (!lessonId) return { status: 'not_started' };
  const lesson = this.get().alphabetCourse?.lessons?.[lessonId];
  return lesson && typeof lesson === 'object' && !Array.isArray(lesson) ? { ...lesson } : { status: 'not_started' };
},
setAlphabetCourseLessonStatus(id, status, extraData = {}) {
  const lessonId = String(id ?? '').trim();
  const validStatuses = ['not_started', 'in_progress', 'completed'];
  if (!lessonId || !validStatuses.includes(status)) return false;
  const current = this.get();
  if (!current.alphabetCourse || typeof current.alphabetCourse !== 'object') current.alphabetCourse = { lessons: {} };
  if (!current.alphabetCourse.lessons || typeof current.alphabetCourse.lessons !== 'object') current.alphabetCourse.lessons = {};
  const previous = current.alphabetCourse.lessons[lessonId] || {};
  const extra = extraData && typeof extraData === 'object' && !Array.isArray(extraData) ? extraData : {};
  const safeExtra = Object.fromEntries(Object.entries(extra).filter(([key]) => key !== 'id' && key !== 'status'));
  current.alphabetCourse.lessons[lessonId] = { ...previous, ...safeExtra, status };
  saveState();
  return true;
},
isAlphabetCourseLessonComplete(id) {
  return this.getAlphabetCourseLesson(id).status === 'completed';
},
getAlphabetCourseProgress(totalLessons = 22) {
  const lessons = Object.values(this.get().alphabetCourse?.lessons || {});
  const completed = lessons.filter(lesson => lesson.status === 'completed').length;
  const inProgress = lessons.filter(lesson => lesson.status === 'in_progress').length;
  const total = Number.isFinite(Number(totalLessons)) ? Math.max(0, Math.floor(Number(totalLessons))) : 22;
  return {
    completed,
    inProgress,
    total,
    percentage: total ? Math.min(100, Math.round(completed / total * 100)) : 0
  };
},

  markLessonComplete(id) {
    if (!state.lessonsCompleted.includes(id)) {
      state.lessonsCompleted.push(id);
      saveState();
    }
  },

  markWordLearned(id) {
    if (id && !state.wordsLearned.includes(id)) {
      state.wordsLearned.push(id);
      saveState();
    }
  },

  markPackStudied(id) {
    if (id && !state.packsStudied.includes(id)) {
      state.packsStudied.push(id);
      saveState();
    }
  },

  markExerciseComplete(id) {
    if (id && !state.exercisesCompleted.includes(id)) {
      state.exercisesCompleted.push(id);
      saveState();
    }
  },

  addCustomWord(w) {
    const word = { ...w, id:'custom-' + Date.now() };
    state.customWords.push(word);
    saveState();
    return word;
  },

  updateCustomWord(id, data) {
    const word = state.customWords.find(w => w.id === id);
    if (!word) return;
    Object.assign(word, data);
    saveState();
  },

  deleteCustomWord(id) {
    state.customWords = state.customWords.filter(w => w.id !== id);
    state.wordsLearned = state.wordsLearned.filter(wid => wid !== id);
    state.favoriteWords = state.favoriteWords.filter(wid => wid !== id);
    saveState();
  },

  updateCustomWordPack(wordId, packId) {
    const word = state.customWords.find(w => w.id === wordId);
    if (!word) return;
    word.packId = packId || null;
    saveState();
  },

  addCustomPack(title) {
    const pack = { id:'pack-' + Date.now(), title:title.trim() };
    state.customPacks.push(pack);
    saveState();
    return pack;
  },

  deleteCustomPack(packId) {
    state.customPacks = state.customPacks.filter(p => p.id !== packId);
    state.customWords.forEach(w => {
      if (w.packId === packId) w.packId = null;
    });
    saveState();
  },

  reset() {
    state = JSON.parse(JSON.stringify(DEFAULT));
    saveState();
  }
};

function markExerciseDone(id) {
  Progress.markExerciseComplete(id);
}

function showRomaja() {
  return Progress.get().settings.showRomaja !== false;
}

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, ch => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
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
  m.sessions++;
  m.scoreSum += score;
  m.best = Math.max(m.best, score);

  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

  if (stats.lastDate !== today) {
    if (stats.lastDate) {
      const [y, mo, d] = stats.lastDate.split('-').map(Number);
      const diff = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(y, mo - 1, d)) / 86400000);
      stats.streak = diff === 1 ? (stats.streak || 0) + 1 : 1;
    } else {
      stats.streak = 1;
    }
    stats.lastDate = today;
  }

  const dayIdx = (now.getDay() + 6) % 7;
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayIdx);
  const weekStart = `${monday.getFullYear()}-${pad(monday.getMonth() + 1)}-${pad(monday.getDate())}`;

  if (stats.lastWeekStart !== weekStart) {
    stats.lastWeekStart = weekStart;
    stats.week = [false,false,false,false,false,false,false];
  }

  stats.week[dayIdx] = true;
  stats.bestStreak = Math.max(stats.bestStreak || 0, stats.streak || 0);

  saveState();
  return score;
}

function loadStateFrom(data) {
  return normalizeState(data);
}