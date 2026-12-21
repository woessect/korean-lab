// ============ ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ============

function shuffleArr(arr) {
  const result = [...arr];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

function normKo(s) {
  return String(s || '').toLowerCase().replace(/[\s.,!?~"'()]/g, '');
}

// ============ ПОЛУЧЕНИЕ СЛОВ ============

function getPracticeWords(packId) {
  const customWords = Progress.get().customWords || [];

  if (packId === 'custom') return customWords.map(w => ({ ...w }));

  if (packId === 'custom_unassigned') {
    return customWords.filter(w => !w.packId).map(w => ({ ...w }));
  }

  if (packId.startsWith('custompack:')) {
    const pid = packId.slice('custompack:'.length);
    return customWords.filter(w => w.packId === pid).map(w => ({ ...w }));
  }

  if (packId === 'all') {
    const ids = [];

    window.CURRICULUM.levels.forEach(level => {
      level.blocks.forEach(block => {
        block.lessons.forEach(lid => {
          window.lessonRealWordIds(lid).forEach(id => ids.push(id));
        });
      });
    });

    const course = [...new Set(ids)]
      .map(id => ({ id, ...window.VOCABULARY[id] }))
      .filter(w => w.ko && w.ru);

    const seen = new Set(course.map(w => w.id));

    customWords.forEach(w => {
      if (!seen.has(w.id)) course.push({ ...w });
    });

    return course;
  }

  if (packId.startsWith('lesson:')) {
    const lid = packId.slice('lesson:'.length);

    return window.lessonRealWordIds(lid)
      .map(id => ({ id, ...window.VOCABULARY[id] }))
      .filter(w => w.ko && w.ru);
  }

  return [];
}

// ============ ТОЛЬКО ИЗУЧЕННЫЕ СЛОВА ДЛЯ ПРАКТИКИ ============

function getLearnedPracticeWords(packId) {
  const st = Progress.get();
  const learnedIds = new Set(st.wordsLearned || []);
  const customIds = new Set((st.customWords || []).map(w => w.id));

  return getPracticeWords(packId).filter(w => {
    if (customIds.has(w.id)) return true;
    if (window.isLetterWord(w.id)) return false;
    return learnedIds.has(w.id);
  });
}

function hasAnyLearnedWords() {
  const st = Progress.get();
  const customWords = st.customWords || [];

  const learned = (st.wordsLearned || []).filter(id =>
    !window.isLetterWord(id) &&
    (window.VOCABULARY?.[id] || customWords.some(w => w.id === id))
  );

  return learned.length > 0 || customWords.length > 0;
}

// ============ ВАРИАНТЫ ОТВЕТОВ ============

function pickDistractors(target, field, count = 3) {
  const pool = window.getAllRealWordEntries()
    .filter(w => w[field] && w[field] !== target[field])
    .map(w => w[field]);

  const options = shuffleArr([...new Set(pool)]);
  const fallback = field === 'ru'
    ? ['вода', 'дом', 'книга', 'да']
    : ['물', '집', '책', '네'];

  for (const word of fallback) {
    if (options.length >= count) break;
    if (word !== target[field] && !options.includes(word)) options.push(word);
  }

  return options.slice(0, count);
}

// ============ СОЗДАНИЕ ВОПРОСОВ ============

function makeQuestion(word, type) {
  if (type === 'mcq_ru' || type === 'listening') {
    const options = shuffleArr([word.ru, ...pickDistractors(word, 'ru', 3)]);

    return {
      type: type === 'listening' ? 'listening' : 'mcq',
      word,
      prompt: type === 'listening'
        ? '🎧 Послушай слово и выбери перевод'
        : `Что означает «${word.ko}»?`,
      options,
      correctIndex: options.indexOf(word.ru),
      answerText: word.ru
    };
  }

  if (type === 'mcq_ko') {
    const options = shuffleArr([word.ko, ...pickDistractors(word, 'ko', 3)]);

    return {
      type: 'mcq',
      word,
      prompt: `Как будет по-корейски «${word.ru}»?`,
      options,
      correctIndex: options.indexOf(word.ko),
      answerText: word.ko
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

// ============ ФОРМИРОВАНИЕ ОЧЕРЕДИ ЗАДАНИЙ ============

function buildQuestionQueue(words, forcedMode = null) {
  if (!words.length) return [];

  const queue = [];

  if (forcedMode === 'quiz') {
    words.forEach(w => {
      queue.push(makeQuestion(w, Math.random() > 0.5 ? 'mcq_ru' : 'mcq_ko'));
    });
  } else if (forcedMode === 'writing' || forcedMode === 'listening') {
    words.forEach(w => queue.push(makeQuestion(w, forcedMode)));
  } else {
    const types = ['mcq_ru', 'listening', 'writing', 'mcq_ko'];

    words.forEach((w, index) => {
      queue.push(makeQuestion(w, types[index % types.length]));
    });
  }

  return shuffleArr(queue);
}