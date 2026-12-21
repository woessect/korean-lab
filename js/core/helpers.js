// ============ HELPERS ============
function isLetterWord(id) {
  const w = window.VOCABULARY?.[id];
  return !!(w && w.isLetter);
}

function lessonRealWordIds(lessonId) {
  const lesson = window.LESSONS?.[lessonId];
  if (!lesson) return [];

  const ids = [];
  lesson.steps.forEach(step => {
    if (step.type !== 'vocab' || !Array.isArray(step.words)) return;
    step.words.forEach(wid => {
      if (wid && !isLetterWord(wid) && window.VOCABULARY?.[wid]) ids.push(wid);
    });
  });
  return [...new Set(ids)];
}

function lessonHasRealWords(lessonId) {
  return lessonRealWordIds(lessonId).length > 0;
}

function getAllRealWordEntries() {
  const out = [];
  Object.entries(window.VOCABULARY || {}).forEach(([id, w]) => {
    if (!w.isLetter) out.push({ id, ...w });
  });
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
    if (step.type !== 'practice' || !Array.isArray(step.exercises)) return;
    step.exercises.forEach((ex, eIdx) => {
      if (['mcq', 'text', 'self'].includes(ex.type)) {
        list.push({ ...ex, _exId:`${lesson.id}:e:${sIdx}:${eIdx}` });
      }
    });
  });
  return list;
}

function buildLessonQuizQuestions(lesson) {
  return getLessonQuizExercises(lesson).map(ex => {
    if (ex.type === 'mcq') return {
      type:'mcq', prompt:ex.question, options:ex.options,
      correctIndex:ex.correct, answerText:ex.options[ex.correct], _exId:ex._exId
    };
    if (ex.type === 'text') return {
      type:'writing', prompt:ex.question, hint:ex.hint || '',
      answer:ex.answer, accept:ex.accept || [ex.answer], _exId:ex._exId
    };
    return {
      type:'self', prompt:ex.question, subPrompt:ex.prompt,
      reference:ex.reference, _exId:ex._exId
    };
  });
}

function renderMCQ(ex, container) {
  const div = document.createElement('div');
  div.className = 'exercise';
  div.innerHTML = `<h3>${ex.question}</h3>`;

  ex.options.forEach((opt, i) => {
    const b = document.createElement('button');
    b.className = 'exercise-option';
    b.textContent = opt;
    b.onclick = () => {
      div.querySelectorAll('.exercise-option').forEach(x => x.disabled = true);
      if (i === ex.correct) {
        b.classList.add('correct');
        if (ex._exId) Progress.markExerciseComplete(ex._exId);
      } else {
        b.classList.add('wrong');
        div.querySelectorAll('.exercise-option')[ex.correct].classList.add('correct');
      }
    };
    div.appendChild(b);
  });
  container.appendChild(div);
}