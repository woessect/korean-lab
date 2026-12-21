// ============ STATS ============
function formatMinutes(mins) {
  mins = Math.round(mins);
  const h = Math.floor(mins / 60), m = mins % 60;
  if (h && m) return `≈ ${h} ч ${m} мин`;
  if (h) return `≈ ${h} ч`;
  return `≈ ${m} мин`;
}

function computeStats(levelId = 'all') {
  const levels = window.CURRICULUM.levels.filter(l => levelId === 'all' || l.id === levelId);
  const blocks = levels.flatMap(l => l.blocks.map(b => ({ ...b, levelId: l.id })));
  const lessonIds = [...new Set(blocks.flatMap(b => b.lessons))];
  const courseWords = new Set(), exerciseIds = [], grammarByLesson = {};

  lessonIds.forEach(id => {
    const lesson = window.LESSONS?.[id];
    if (!lesson) return;

    let grammar = 0;
    lesson.steps.forEach((step, s) => {
      if (step.type === 'grammar') grammar++;
      if (step.type === 'vocab' && Array.isArray(step.words)) {
        step.words.forEach(w => { if (!isLetterWord(w)) courseWords.add(w); });
      }
      if (step.type === 'practice' && Array.isArray(step.exercises)) {
        step.exercises.forEach((ex, e) => {
          if (ex.type !== 'trace') exerciseIds.push(`${id}:e:${s}:${e}`);
        });
      }
    });
    grammarByLesson[id] = grammar;
  });

  const completedLessons = new Set(state.lessonsCompleted.filter(id => lessonIds.includes(id)));
  const learnedWords = new Set(state.wordsLearned.filter(id => courseWords.has(id)));
  const completedExercises = new Set(state.exercisesCompleted.filter(id => exerciseIds.includes(id)));

  const totalGrammar = Object.values(grammarByLesson).reduce((a, b) => a + b, 0);
  const doneGrammar = lessonIds.reduce((sum, id) => sum + (completedLessons.has(id) ? grammarByLesson[id] || 0 : 0), 0);
  const totalWords = courseWords.size, doneWords = learnedWords.size;
  const totalTopics = blocks.length;
  const doneTopics = blocks.filter(b => b.lessons.length && b.lessons.every(id => completedLessons.has(id))).length;
  const totalExercises = exerciseIds.length, doneExercises = completedExercises.size;
  const totalLessons = lessonIds.length, doneLessons = completedLessons.size;
  const progressPct = totalLessons ? Math.round(doneLessons / totalLessons * 100) : 0;

  const totalRemMin = Math.max(0,
    (totalGrammar - doneGrammar) * 6 +
    (totalWords - doneWords) * 1.5 +
    (totalTopics - doneTopics) * 10 +
    (totalExercises - doneExercises) * 2
  );

  const parts = [
    totalGrammar && doneGrammar / totalGrammar,
    totalWords && doneWords / totalWords,
    totalTopics && doneTopics / totalTopics,
    totalExercises && doneExercises / totalExercises
  ].filter(Boolean);

  const overallPct = parts.length
    ? Math.round(parts.reduce((a, b) => a + b, 0) / parts.length * 100)
    : progressPct;

  return {
    totalGrammar, doneGrammar, totalWords, doneWords,
    totalTopics, doneTopics, totalExercises, doneExercises,
    totalLessons, doneLessons, progressPct, overallPct, totalRemMin
  };
}

function nextLessonId(levelId = 'all') {
  const levels = window.CURRICULUM.levels.filter(l => levelId === 'all' || l.id === levelId);

  for (const level of levels) {
    for (const block of level.blocks) {
      for (const id of block.lessons) {
        if (!Progress.isLessonComplete(id) && window.LESSONS?.[id]) return id;
      }
    }
  }

  for (const level of window.CURRICULUM.levels) {
    for (const block of level.blocks) {
      for (const id of block.lessons) {
        if (window.LESSONS?.[id]) return id;
      }
    }
  }

  return null;
}