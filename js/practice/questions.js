function shuffleArr(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function normKo(s) { return String(s || '').toLowerCase().replace(/[\s.,!?~"'()]/g, ''); }

function getPracticeWords(packId) {
  const st = Progress.get();
  if (packId === 'custom') return (st.customWords || []).map(w => ({ ...w }));
  if (packId === 'custom_unassigned') return (st.customWords || []).filter(w => !w.packId).map(w => ({ ...w }));
  if (packId.startsWith('custompack:')) {
    const pid = packId.slice('custompack:'.length);
    return (st.customWords || []).filter(w => w.packId === pid).map(w => ({ ...w }));
  }
  if (packId === 'all') {
    const ids = [];
    window.CURRICULUM.levels.forEach(l => l.blocks.forEach(b => b.lessons.forEach(lid => window.lessonRealWordIds(lid).forEach(id => ids.push(id)))));
    const course = [...new Set(ids)].map(id => ({ id, ...window.VOCABULARY[id] })).filter(w => w.ko && w.ru);
    const custom = (st.customWords || []).map(w => ({ ...w }));
    const seen = new Set(course.map(w => w.id));
    custom.forEach(w => { if (!seen.has(w.id)) course.push(w); });
    return course;
  }
  if (packId.startsWith('lesson:')) {
    const lid = packId.slice('lesson:'.length);
    return window.lessonRealWordIds(lid).map(id => ({ id, ...window.VOCABULARY[id] })).filter(w => w.ko && w.ru);
  }
  return [];
}

// ============ ТОЛЬКО ИЗУЧЕННЫЕ СЛОВА ДЛЯ ПРАКТИКИ ============
function getLearnedPracticeWords(packId) {
  const st = Progress.get();
  const learnedIds = new Set(st.wordsLearned || []);

  return getPracticeWords(packId).filter(w => {
    // Пользовательские слова доступны для практики
    if (st.customWords?.some(cw => cw.id === w.id)) {
      return true;
    }

    // Буквы не включаем в практику слов
    if (window.isLetterWord(w.id)) {
      return false;
    }

    // Остальные слова должны быть изучены
    return learnedIds.has(w.id);
  });
}

function hasAnyLearnedWords() {
  const st = Progress.get();
  const learned = (st.wordsLearned || []).filter(id => !window.isLetterWord(id) && (window.VOCABULARY?.[id] || (st.customWords || []).some(w => w.id === id)));
  return learned.length > 0 || (st.customWords || []).length > 0;
}

function pickDistractors(target, field, count = 3) {
  const pool = window.getAllRealWordEntries().filter(w => w[field] && w[field] !== target[field]).map(w => w[field]);
  const uniq = [...new Set(pool)].sort(() => Math.random() - 0.5);
  const fallback = field === 'ru' ? ['вода','дом','книга','да'] : ['물','집','책','네'];
  for (const f of fallback) { if (uniq.length >= count) break; if (f !== target[field] && !uniq.includes(f)) uniq.push(f); }
  return uniq.slice(0, count);
}

function makeQuestion(word, type) {
  if (type === 'mcq_ru') {
    const opts = shuffleArr([word.ru, ...pickDistractors(word, 'ru', 3)]);
    return {
      type: 'mcq',
      word,
      prompt: `Что означает «${word.ko}»?`,
      options: opts,
      correctIndex: opts.indexOf(word.ru),
      answerText: word.ru
    };
  }

  if (type === 'mcq_ko') {
    const opts = shuffleArr([word.ko, ...pickDistractors(word, 'ko', 3)]);
    return {
      type: 'mcq',
      word,
      prompt: `Как будет по-корейски «${word.ru}»?`,
      options: opts,
      correctIndex: opts.indexOf(word.ko),
      answerText: word.ko
    };
  }

  if (type === 'listening') {
    const opts = shuffleArr([word.ru, ...pickDistractors(word, 'ru', 3)]);
    return {
      type: 'listening',
      word,
      prompt: '🎧 Послушай слово и выбери перевод',
      options: opts,
      correctIndex: opts.indexOf(word.ru),
      answerText: word.ru
    };
  }

  if (type === 'writing') {
    return {
      type: 'writing',
      word,
      prompt: `Напиши по-корейски: «${word.ru}»`,
      answer: word.ko
    };
  }

  return {
    type: 'speech',
    word,
    prompt: `Произнеси слово «${word.ko}»`,
    answer: word.ko
  };
}

function buildQuestionQueue(words, forcedMode = null) {
  if (!words.length) return [];

  const queue = [];

  if (forcedMode === 'quiz') {
    words.forEach(w => {
      queue.push(
        makeQuestion(w, Math.random() > 0.5 ? 'mcq_ru' : 'mcq_ko')
      );
    });

  } else if (forcedMode === 'writing') {
    words.forEach(w => queue.push(makeQuestion(w, 'writing')));

  } else if (forcedMode === 'listening') {
    words.forEach(w => queue.push(makeQuestion(w, 'listening')));

  } else {
    // Для изучения слов используем только 4 проверяемых типа заданий
    const types = ['mcq_ru', 'listening', 'writing', 'mcq_ko'];

    words.forEach((w, index) => {
      queue.push(makeQuestion(w, types[index % types.length]));
    });
  }

  return shuffleArr(queue);
}