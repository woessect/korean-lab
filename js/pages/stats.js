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
  const levels = window.CURRICULUM.levels.filter(
    level => levelId === 'all' || level.id === levelId
  );

  for (const level of levels) {
    for (const block of level.blocks) {
      for (const id of block.lessons) {
        if (!Progress.isLessonComplete(id) && window.LESSONS?.[id]) {
          return id;
        }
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