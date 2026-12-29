// ============ ALPHABET COURSE V2 PROGRESS ============
const ALPHABET_COURSE_STORAGE_KEY = 'korean-alphabet-course-v2';
function alphabetCourseLoadState() {
  try { const saved = JSON.parse(localStorage.getItem(ALPHABET_COURSE_STORAGE_KEY)); if (saved && saved.version === 2 && saved.lessons) return saved; }
  catch (error) { console.warn('Не удалось загрузить прогресс алфавита:', error); }
  return { version: 2, lessons: {} };
}
let alphabetCourseState = alphabetCourseLoadState();
function alphabetCourseSaveState() { localStorage.setItem(ALPHABET_COURSE_STORAGE_KEY, JSON.stringify(alphabetCourseState)); }
function alphabetCourseGetLessonState(id) { return alphabetCourseState.lessons[String(id)] || { status: 'not_started', practice: { current: 0, answers: {} } }; }
function alphabetCourseGetProgress() { const lessons = alphabetCourseGetAllLessons(), completed = lessons.filter(lesson => alphabetCourseGetStatus(lesson.id) === 'completed').length; return { completed, total: lessons.length, percentage: lessons.length ? Math.round(completed / lessons.length * 100) : 0 }; }

// ============ COURSE HELPERS ============
function alphabetCourseGetAllLessons() { return ALPHABET_COURSE_STAGES.flatMap(stage => stage.lessons); }
function alphabetCourseGetStatus(id) { return alphabetCourseGetLessonState(id).status; }
function alphabetCourseGetStatusLabel(status) { return ({ completed: 'Пройден', in_progress: 'В процессе', not_started: 'Не начат' })[status] || 'Не начат'; }
function alphabetCourseGetNextLesson() { const lessons = alphabetCourseGetAllLessons(); return lessons.find(lesson => alphabetCourseGetStatus(lesson.id) === 'in_progress') || lessons.find(lesson => alphabetCourseGetStatus(lesson.id) !== 'completed') || lessons[0]; }
function alphabetCourseSetStatus(id, status, extra = {}) { const current = alphabetCourseGetLessonState(id); if (current.status === 'completed' && status !== 'completed') return; alphabetCourseState.lessons[String(id)] = { ...current, ...extra, status }; alphabetCourseSaveState(); }
function alphabetCourseGetLesson(id) { return alphabetCourseGetAllLessons().find(item => item.id === Number(id)); }
function alphabetCourseNavigate(path) { location.hash = path; }

// ============ AUDIO ============
function alphabetCourseSpeak(text, voice = 'ko-KR-SunHiNeural') { if (typeof speak === 'function') speak(text, 'ko-KR', { voice, forceNormal: true }); }
window.speakAlphabetTarget = function(ko) { const file = `alphabet/hyejin-normal/hyejin-normal-${ko}.mp3`; const audio = new Audio(`https://korean-lab-audio.igisiver.workers.dev/?file=${encodeURIComponent(file)}`); audio.play().catch(error => console.warn(`Не удалось воспроизвести букву ${ko}:`, error)); };
function alphabetCoursePlayAudio(value) { const text = String(value || '').trim(); if (!text) return; if (/^[ㄱ-ㅎㅏ-ㅣ]$/u.test(text)) return speakAlphabetTarget(text); alphabetCourseSpeak(text); }
function alphabetCourseAudioButton(text, variant = 'inline', recorded = false) { const player = recorded ? 'speakAlphabetTarget' : 'alphabetCoursePlayAudio'; return `<button type="button" class="alphabet-audio-word alphabet-audio-word-${variant}" title="Прослушать ${text}" aria-label="Прослушать ${text}" onclick="${player}('${text}')">${text}</button>`; }
function alphabetCoursePlayRecordedTaskAudio(value) { alphabetCoursePlayAudio(value); }

// ============ COMMON SCREENS ============
function alphabetCourseRenderNotFound() { document.getElementById('app').innerHTML = `<div class="alphabet-course-page"><div class="alphabet-course-empty"><h2>Урок не найден</h2><a href="#/alphabet">Вернуться к программе</a></div></div>`; }
function alphabetCourseRenderPlaceholder(lesson) { const number = String(lesson.id).padStart(2, '0'); document.getElementById('app').innerHTML = `<div class="alphabet-course-page"><a class="alphabet-course-back" href="#/alphabet">← Вернуться к программе</a><section class="alphabet-course-lesson-placeholder"><span class="alphabet-course-eyebrow">УРОК ${number}</span><h1>${escapeHtml(lesson.title)}</h1><p>Материалы этого урока пока готовятся.</p></section></div>`; }

// ============ COURSE OVERVIEW HELPERS ============
const ALPHABET_COURSE_STAGE_ART = {
  1: { mark: '한글', caption: 'ПЕРВЫЕ БУКВЫ' },
  2: { mark: '모음', caption: 'РАСШИРЯЕМ АЛФАВИТ' },
  3: { mark: '받침', caption: 'КОНЕЧНЫЕ СОГЛАСНЫЕ' },
  4: { mark: '발음', caption: 'ПРАВИЛА ПРОИЗНОШЕНИЯ' },
  5: { mark: '읽기', caption: 'ЧИТАЕМ ПО-КОРЕЙСКИ' }
};

function alphabetCourseGetStageProgress(stage) {
  const total = stage.lessons.length;
  const completed = stage.lessons.filter(lesson => alphabetCourseGetStatus(lesson.id) === 'completed').length;
  return { completed, total, percentage: total ? Math.round(completed / total * 100) : 0 };
}

function alphabetCourseGetStageFocusLesson(stage) {
  return stage.lessons.find(lesson => alphabetCourseGetStatus(lesson.id) === 'in_progress')
    || stage.lessons.find(lesson => alphabetCourseGetStatus(lesson.id) !== 'completed')
    || stage.lessons[stage.lessons.length - 1]
    || null;
}

// ============ LESSON CARDS ============
function alphabetCourseRenderLesson(lesson) {
  const status = alphabetCourseGetStatus(lesson.id), number = String(lesson.id).padStart(2, '0');
  const marker = status === 'completed' ? '✓' : status === 'in_progress' ? '▶' : '▤';
  return `<a class="alphabet-course-lesson" href="#/alphabet/lesson/${lesson.id}/preview" data-status="${status}">
    <span class="alphabet-course-lesson-number">${number}</span>
    <span class="alphabet-course-lesson-icon" data-status="${status}">${marker}</span>
    <span class="alphabet-course-lesson-info">
      <span class="alphabet-course-lesson-label">УРОК ${number}</span>
      <span class="alphabet-course-lesson-title">${escapeHtml(lesson.title)}</span>
    </span>
    <span class="alphabet-course-lesson-status">${status === 'completed' ? 'Пройден' : status === 'in_progress' ? 'В процессе' : 'Не начат'}</span>
    <span class="alphabet-course-lesson-arrow">›</span>
  </a>`;
}

// ============ STAGE CARDS ============
function alphabetCourseRenderStage(stage, selectedStageId) {
  const progress = alphabetCourseGetStageProgress(stage), art = ALPHABET_COURSE_STAGE_ART[stage.id] || { mark: '한글', caption: 'КОРЕЙСКИЙ АЛФАВИТ' };
  const selected = Number(stage.id) === Number(selectedStageId);
  return `<button type="button" class="alphabet-course-stage-card ${selected ? 'is-active' : ''} ${progress.percentage === 100 ? 'is-completed' : ''}" data-stage="${stage.id}" aria-pressed="${selected}">
      <span class="alphabet-stage-card-art" data-stage="${stage.id}">
      <span class="alphabet-stage-card-tag">ЭТАП ${stage.id}</span>
      <span class="alphabet-stage-card-mark">${art.mark}</span>
      <span class="alphabet-stage-card-caption">${art.caption}</span>
      <span class="alphabet-stage-card-spark">✦</span>
    </span>
    <span class="alphabet-stage-card-body">
      <span class="alphabet-stage-card-title">${escapeHtml(stage.title)}</span>
      <span class="alphabet-stage-card-progress">
        <span class="alphabet-stage-progress-ring" style="--stage-progress:${progress.percentage}%"><b>${progress.percentage}%</b></span>
        <span class="alphabet-stage-card-count">${progress.completed} из ${progress.total}<small>уроков</small></span>
        <span class="alphabet-stage-card-arrow">→</span>
      </span>
    </span>
  </button>`;
}

// ============ CURRENT LESSON CARD ============
function alphabetCourseRenderCurrentLesson(stage, lesson) {
  if (!lesson) return '';
  const status = alphabetCourseGetStatus(lesson.id), number = String(lesson.id).padStart(2, '0');
  const art = ALPHABET_COURSE_STAGE_ART[stage.id] || ALPHABET_COURSE_STAGE_ART[1];
  const buttonLabel = status === 'in_progress' ? 'Продолжить урок' : status === 'completed' ? 'Повторить урок' : 'Начать урок';
  return `<aside class="alphabet-current-lesson">
    <span class="alphabet-current-lesson-eyebrow">✦ ТЕКУЩИЙ УРОК</span>
    <div class="alphabet-current-lesson-art" data-stage="${stage.id}">
      <span>${art.mark}</span>
      <small>УРОК ${number}</small>
    </div>
    <div class="alphabet-current-lesson-info">
      <span class="alphabet-current-lesson-stage">ЭТАП ${stage.id} · УРОК ${number}</span>
      <h3>${escapeHtml(lesson.title)}</h3>
      <p>${status === 'in_progress' ? 'Можно продолжить с того места, где остановилось обучение.' : status === 'completed' ? 'Урок уже пройден. Материал можно повторить.' : 'Следующий урок на пути к свободному чтению.'}</p>
      <a class="alphabet-current-lesson-button" href="#/alphabet/lesson/${lesson.id}/preview">${buttonLabel} <span>→</span></a>
    </div>
  </aside>`;
}

// ============ STAGE PRACTICE CARD ============
function alphabetCourseRenderStagePractice(stage) {
  const totalLessons = stage.lessons.length;
  const completedLessons = stage.lessons.filter(lesson => alphabetCourseGetStatus(lesson.id) === 'completed').length;
  const unlocked = totalLessons > 0 && stage.lessons.every(lesson => alphabetCourseGetStatus(lesson.id) === 'completed');

  const tasks = alphabetCourseGetStagePracticeTasks(stage.id);
  const data = alphabetCourseGetStagePracticeData(stage.id);
  const completedTasks = tasks ? tasks.filter(task => data.answers?.[task.id]?.checked).length : 0;
  const available = unlocked && Array.isArray(tasks) && tasks.length > 0;
  const completed = Boolean(data.completed);
  const inProgress = Boolean(data.startedAt && !completed);
  const result = completed ? alphabetCourseGetStagePracticeResult(stage.id) : null;

  const label = !unlocked
    ? 'ЗАКРЕПЛЕНИЕ МАТЕРИАЛА'
    : completed
      ? 'ПРАКТИКА ЗАВЕРШЕНА'
      : inProgress
        ? 'ПРОДОЛЖАЕМ ОБУЧЕНИЕ'
        : 'ЭТАП ЗАВЕРШЁН';

  const info = !unlocked
    ? `${completedLessons} из ${totalLessons} уроков пройдено`
    : !tasks
      ? 'Практика готовится'
      : completed
        ? `${result.percentage}% правильных ответов`
        : inProgress
          ? `${completedTasks} из ${tasks.length} заданий выполнено`
          : `${tasks.length} заданий · без ограничения времени`;

  const button = !unlocked
    ? 'Откроется после этапа'
    : !tasks
      ? 'Скоро будет доступна'
      : completed
        ? 'Посмотреть результат'
        : inProgress
          ? 'Продолжить практику'
          : 'Начать большую практику';

  return `<section class="alphabet-stage-practice ${available ? 'is-ready' : ''} ${inProgress ? 'is-in-progress' : ''} ${completed ? 'is-completed' : ''}">
    <div class="alphabet-stage-practice-icon">✦</div>
    <div class="alphabet-stage-practice-copy">
      <span class="alphabet-stage-practice-label">${label}</span>
      <h2>Большая практика этапа ${stage.id}</h2>
      <p>Практика по всему материалу этапа: буквы, составление слогов, аудирование и чтение. Прогресс сохраняется автоматически.</p>
    </div>
    <div class="alphabet-stage-practice-action">
      <span>${info}</span>
      <button type="button" ${available ? `onclick="alphabetCourseStartStagePractice(${stage.id})"` : 'disabled'}>${button}</button>
    </div>
  </section>`;
}

// ============ STAGE PRACTICE STORAGE ============
let alphabetCourseActiveStageId = 1;
let alphabetCourseStagePracticeMode = 'normal';

function alphabetCourseGetStagePracticeData(stageId) {
  const version = ALPHABET_STAGE_PRACTICE_VERSIONS[stageId] || 1;
  const saved = alphabetCourseState.stagePractice?.[String(stageId)];

  if (saved && saved.version === version) return saved;

  return { version, current: 0, answers: {}, completed: false, startedAt: null };
}

function alphabetCourseSaveStagePracticeData(stageId, data) {
  if (!alphabetCourseState.stagePractice) alphabetCourseState.stagePractice = {};
  alphabetCourseState.stagePractice[String(stageId)] = data;
  alphabetCourseSaveState();
}

function alphabetCourseGetStagePracticeResult(stageId) {
  const tasks = alphabetCourseGetStagePracticeTasks(stageId) || [];
  const answers = alphabetCourseGetStagePracticeData(stageId).answers || {};
  let correct = 0, total = 0;

  tasks.forEach(task => {
    const answer = answers[task.id];
    if (!answer?.checked) return;
    correct += answer.correct || 0;
    total += answer.total || 0;
  });

  return {
    correct,
    total,
    completedTasks: tasks.filter(task => answers[task.id]?.checked).length,
    totalTasks: tasks.length,
    percentage: total ? Math.round(correct / total * 100) : 0
  };
}

// ============ STAGE PRACTICE: START ============
function alphabetCourseStartStagePractice(stageId) {
  stageId = Number(stageId);

  const stage = ALPHABET_COURSE_STAGES.find(item => item.id === stageId);
  const tasks = alphabetCourseGetStagePracticeTasks(stageId);

  if (!stage || !tasks) return alphabetCourseNavigate('#/alphabet');

  const unlocked = stage.lessons.length > 0 && stage.lessons.every(lesson => alphabetCourseGetStatus(lesson.id) === 'completed');
  if (!unlocked) return alphabetCourseNavigate('#/alphabet');

  const data = alphabetCourseGetStagePracticeData(stageId);

  alphabetCourseActiveStageId = stageId;
  alphabetCourseStagePracticeMode = 'normal';

  if (data.completed) return alphabetCourseNavigate(`#/alphabet/stage/${stageId}/result`);

  if (!data.startedAt) data.startedAt = new Date().toISOString();
  alphabetCourseSaveStagePracticeData(stageId, data);

  alphabetCourseNavigate(`#/alphabet/stage/${stageId}/practice`);
}

// ============ STAGE PRACTICE: SUBMIT ============
function alphabetCourseSubmitStageTask(event) {
  event.preventDefault();

  const stageId = alphabetCourseActiveStageId;
  const tasks = alphabetCourseGetStagePracticeTasks(stageId);
  const data = alphabetCourseGetStagePracticeData(stageId);
  const mode = alphabetCourseStagePracticeMode;

  if (!tasks) return;

  const runTasks = mode === 'review'
    ? (data.review?.taskIds || []).map(id => tasks.find(task => task.id === id)).filter(Boolean)
    : tasks;

  const current = mode === 'review' ? data.review?.current || 0 : data.current || 0;
  const task = runTasks[current];
  const answers = mode === 'review' ? data.review?.answers : data.answers;

  if (!task || answers?.[task.id]?.checked) return;

  const formData = new FormData(event.target);

  if (['choice', 'sound-choice', 'letter-sound', 'sound-compare', 'audio-set-choice', 'word-tap'].includes(task.type) && (formData.get('answer') === null || formData.get('answer') === '')) return;
  if (task.type === 'syllable-build' && (!formData.get('consonant') || !formData.get('vowel'))) return;
  if (task.type === 'matching') {
    let matches = [];
    try { matches = JSON.parse(formData.get('matches') || '[]'); } catch (error) {}
    if (!Array.isArray(matches) || matches.length !== task.pairs.length) return;
  }
  if (task.type === 'sequence-build') {
    let sequence = [];
    try { sequence = JSON.parse(formData.get('sequence') || '[]'); } catch (error) {}
    if (!Array.isArray(sequence) || sequence.length !== task.correct.length) return;
  }
  if (task.type === 'missing-letter' && !formData.get('answer')) return;

  const result = alphabetCourseCheckTask(task, event.target);
  const savedAnswer = { ...result, checked: true };

  if (mode === 'review') data.review.answers[task.id] = savedAnswer;
  else data.answers[task.id] = savedAnswer;

  alphabetCourseSaveStagePracticeData(stageId, data);
  alphabetCourseRenderStagePracticePage(stageId, mode);
}

// ============ STAGE PRACTICE: NEXT TASK ============
function alphabetCourseNextStageTask() {
  const stageId = alphabetCourseActiveStageId;
  const tasks = alphabetCourseGetStagePracticeTasks(stageId);
  const data = alphabetCourseGetStagePracticeData(stageId);
  const mode = alphabetCourseStagePracticeMode;

  if (!tasks) return;

  const runTasks = mode === 'review'
    ? (data.review?.taskIds || []).map(id => tasks.find(task => task.id === id)).filter(Boolean)
    : tasks;

  const current = mode === 'review' ? data.review?.current || 0 : data.current || 0;
  const task = runTasks[current];
  const answers = mode === 'review' ? data.review?.answers : data.answers;

  if (!task || !answers?.[task.id]?.checked) return;

  if (current < runTasks.length - 1) {
    if (mode === 'review') data.review.current++;
    else data.current++;

    alphabetCourseSaveStagePracticeData(stageId, data);
    return alphabetCourseRenderStagePracticePage(stageId, mode);
  }

  if (mode === 'review') {
    const review = data.review;

    review.taskIds.forEach(id => {
      const answer = review.answers[id];

      if (answer?.checked && answer.correct === answer.total) {
        data.answers[id] = answer;
      }
    });

    data.lastReview = {
      taskIds: [...review.taskIds],
      answers: { ...review.answers },
      completedAt: new Date().toISOString()
    };

    delete data.review;
    alphabetCourseSaveStagePracticeData(stageId, data);

    return alphabetCourseNavigate(`#/alphabet/stage/${stageId}/review-result`);
  }

  data.completed = true;
  data.completedAt = new Date().toISOString();
  data.result = alphabetCourseGetStagePracticeResult(stageId);

  alphabetCourseSaveStagePracticeData(stageId, data);
  alphabetCourseNavigate(`#/alphabet/stage/${stageId}/result`);
}

// ============ STAGE PRACTICE PAGE ============
function alphabetCourseRenderStagePracticePage(stageId, mode = 'normal') {
  stageId = Number(stageId);

  const stage = ALPHABET_COURSE_STAGES.find(item => item.id === stageId);
  const tasks = alphabetCourseGetStagePracticeTasks(stageId);

  if (!stage || !tasks) return alphabetCourseRenderOverview();

  const unlocked = stage.lessons.length > 0 && stage.lessons.every(lesson => alphabetCourseGetStatus(lesson.id) === 'completed');
  if (!unlocked) return alphabetCourseNavigate('#/alphabet');

  const data = alphabetCourseGetStagePracticeData(stageId);

  if (mode === 'normal' && data.completed) return alphabetCourseNavigate(`#/alphabet/stage/${stageId}/result`);

  if (mode === 'review' && !data.review?.taskIds?.length) {
    return alphabetCourseStartStagePracticeReview(stageId);
  }

  alphabetCourseActiveStageId = stageId;
  alphabetCourseStagePracticeMode = mode;

  const runTasks = mode === 'review'
    ? data.review.taskIds.map(id => tasks.find(task => task.id === id)).filter(Boolean)
    : tasks;

  const current = Math.min(
    mode === 'review' ? data.review.current || 0 : data.current || 0,
    runTasks.length - 1
  );

  const task = runTasks[current];
  const savedAnswer = mode === 'review' ? data.review.answers?.[task.id] : data.answers?.[task.id];
  const answers = mode === 'review' ? data.review.answers : data.answers;
  const completedTasks = runTasks.filter(item => answers?.[item.id]?.checked).length;
  const percentage = Math.round(completedTasks / runTasks.length * 100);

  if (!task) return alphabetCourseNavigate(`#/alphabet/stage/${stageId}/result`);

  const modeLabel = mode === 'review' ? 'ПОВТОРЕНИЕ ОШИБОК' : 'НАКОПИТЕЛЬНАЯ ПРАКТИКА';
  const sectionLabel = task.section || 'ПРАКТИКА ЭТАПА';

  const app = document.getElementById('app');

  app.innerHTML = `<div class="alphabet-course-page alphabet-lesson-page alphabet-immersive-page alphabet-practice-page alphabet-stage-practice-page">
    <div class="alphabet-immersive-topbar">
      <a class="alphabet-immersive-exit" href="#/alphabet"><span>←</span> К программе</a>
      <div class="alphabet-immersive-mode"><span></span> ${modeLabel}</div>
    </div>
    <main class="alphabet-immersive-main">
      <div class="alphabet-practice-progress">
        <div class="alphabet-practice-progress-top">
          <span>ЗАДАНИЕ ${String(current + 1).padStart(2, '0')} ИЗ ${runTasks.length}</span>
          <strong>${percentage}%</strong>
        </div>
        <div class="alphabet-course-progress-track">
          <div class="alphabet-course-progress-fill" style="width:${percentage}%"></div>
        </div>
      </div>
      <section class="alphabet-task-card">
        <div class="alphabet-task-heading">
          <span class="alphabet-task-number">${String(current + 1).padStart(2, '0')}</span>
          <div>
            <span class="alphabet-course-eyebrow">${escapeHtml(sectionLabel)}</span>
            <h2>${escapeHtml(task.title)}</h2>
          </div>
        </div>
        <p class="alphabet-task-description">${escapeHtml(task.description)}</p>
        <div class="alphabet-task-question">
          ${escapeHtml(task.question || '')}
          ${alphabetCourseRenderTaskMedia(task, savedAnswer, Boolean(savedAnswer?.checked))}
        </div>
        ${alphabetCourseRenderTask(task, savedAnswer, current === runTasks.length - 1, 'stage')}
      </section>
    </main>
  </div>`;

  if (task.type === 'matching') {
    alphabetCourseUpdateMatchingConnections(app.querySelector('.alphabet-task-form'));
  }
}

// ============ STAGE PRACTICE: REPEAT ERRORS ============
function alphabetCourseStartStagePracticeReview(stageId) {
  stageId = Number(stageId);

  const tasks = alphabetCourseGetStagePracticeTasks(stageId);
  const data = alphabetCourseGetStagePracticeData(stageId);

  if (!tasks || !data.completed) return alphabetCourseNavigate('#/alphabet');

  if (data.review?.taskIds?.length) {
    return alphabetCourseNavigate(`#/alphabet/stage/${stageId}/review`);
  }

  const mistakes = tasks.filter(task => {
    const answer = data.answers?.[task.id];
    return !answer?.checked || answer.correct < answer.total;
  });

  if (!mistakes.length) return alphabetCourseNavigate(`#/alphabet/stage/${stageId}/result`);

  data.review = {
    taskIds: mistakes.map(task => task.id),
    current: 0,
    answers: {},
    startedAt: new Date().toISOString()
  };

  alphabetCourseSaveStagePracticeData(stageId, data);
  alphabetCourseNavigate(`#/alphabet/stage/${stageId}/review`);
}

// ============ STAGE PRACTICE RESULT ============
function alphabetCourseRenderStagePracticeResult(stageId, reviewResult = false) {
  stageId = Number(stageId);

  const stage = ALPHABET_COURSE_STAGES.find(item => item.id === stageId);
  const tasks = alphabetCourseGetStagePracticeTasks(stageId);
  const data = alphabetCourseGetStagePracticeData(stageId);

  if (!stage || !tasks || !data.completed) return alphabetCourseNavigate('#/alphabet');

  const result = alphabetCourseGetStagePracticeResult(stageId);
  const mistakes = tasks.filter(task => {
    const answer = data.answers?.[task.id];
    return !answer?.checked || answer.correct < answer.total;
  });

  const lastReview = data.lastReview;
  const reviewCorrect = lastReview
    ? lastReview.taskIds.filter(id => lastReview.answers[id]?.correct === lastReview.answers[id]?.total).length
    : 0;

  const allCorrect = mistakes.length === 0;
  const app = document.getElementById('app');

  app.innerHTML = `<div class="alphabet-course-page alphabet-lesson-page alphabet-result-page">
    <div class="alphabet-result-card">
      <div class="alphabet-result-icon">${allCorrect ? '✦' : '✓'}</div>
      <span class="alphabet-course-eyebrow">${reviewResult ? 'ПОВТОРЕНИЕ ОШИБОК' : 'БОЛЬШАЯ ПРАКТИКА · ЭТАП ' + stageId}</span>
      <h1>${allCorrect ? 'Отличный результат!' : 'Практика завершена!'}</h1>
      <p>${allCorrect ? 'Все задания выполнены правильно. Материал этапа успешно закреплён.' : 'Все задания пройдены. Можно вернуться к тем, которые вызвали затруднения.'}</p>

      <div class="alphabet-result-score">
        <strong>${result.correct} / ${result.total}</strong>
        <span>ПРАВИЛЬНЫХ ОТВЕТОВ</span>
      </div>

      <div class="alphabet-result-progress">
        <div style="width:${result.percentage}%"></div>
      </div>

      <div class="alphabet-result-details">
        <div><strong>${result.percentage}%</strong><span>ТОЧНОСТЬ</span></div>
        <div><strong>${result.correct}</strong><span>ПРАВИЛЬНЫХ</span></div>
        <div><strong>${result.completedTasks}/${result.totalTasks}</strong><span>ЗАДАНИЙ</span></div>
      </div>

      ${reviewResult && lastReview ? `<p>В последнем повторении исправлено ${reviewCorrect} из ${lastReview.taskIds.length} заданий.</p>` : ''}

      <div class="alphabet-result-actions">
        ${mistakes.length ? `<button type="button" class="alphabet-course-continue" onclick="alphabetCourseStartStagePracticeReview(${stageId})">Повторить ошибки (${mistakes.length}) <span>↻</span></button>` : `<div class="alphabet-result-xp">✦ Все ошибки исправлены!</div>`}
        <a class="alphabet-result-back" href="#/alphabet">Вернуться к программе →</a>
      </div>
    </div>
  </div>`;
}

// ============ COURSE OVERVIEW ============
function alphabetCourseRenderOverview(selectedStageId = null) {
  const app = document.getElementById('app'), progress = alphabetCourseGetProgress(), nextLesson = alphabetCourseGetNextLesson(), totalXP = Progress.getXP();
    if (!app.dataset.stageClickHandler) {
    app.addEventListener('click', event => {
      const card = event.target.closest('.alphabet-course-stage-card');
      if (!card) return;
      event.preventDefault();
      const stageId = Number(card.dataset.stage);
      if (Number.isFinite(stageId)) alphabetCourseRenderOverview(stageId);
    });
    app.dataset.stageClickHandler = 'true';
  }
  let currentLevel = 1, xpIntoLevel = totalXP, xpForNextLevel = 110;
  while (xpIntoLevel >= xpForNextLevel && currentLevel < 100) { xpIntoLevel -= xpForNextLevel; currentLevel++; xpForNextLevel = 100 + currentLevel * 10; }
  const xpPercent = currentLevel >= 100 ? 100 : Math.round(xpIntoLevel / xpForNextLevel * 100);
  const defaultStage = ALPHABET_COURSE_STAGES.find(stage => stage.lessons.some(lesson => lesson.id === nextLesson?.id)) || ALPHABET_COURSE_STAGES[0];
  const activeStage = ALPHABET_COURSE_STAGES.find(stage => Number(stage.id) === Number(selectedStageId)) || defaultStage;
  const activeStageProgress = alphabetCourseGetStageProgress(activeStage);
  const focusLesson = alphabetCourseGetStageFocusLesson(activeStage);
  const firstLessonId = nextLesson?.id || focusLesson?.id || 1;

  app.innerHTML = `
    <div class="home-topbar-row">
      <section class="home-topbar">
        <div class="home-profile">
          <div class="home-profile-avatar"><span class="home-avatar-person">👤</span></div>
          <div class="home-profile-name"><span>Гость</span><span class="home-profile-arrow">⌄</span></div>
          <div class="home-level-capsule">
            <div class="home-level-badge"><img src="images/icon-rank-star.png" class="home-rank-star" alt=""><span>Уровень ${currentLevel}</span><span class="home-rank-name">Стажёр</span></div>
            <div class="home-xp-bar"><div class="home-xp-fill" style="width:${xpPercent}%"></div></div>
            <div class="home-xp-value">${xpIntoLevel} / ${xpForNextLevel} XP</div>
          </div>
        </div>
      </section>
      <div class="home-top-actions">
        <button type="button" class="home-notifications" aria-label="Уведомления">
          <img src="images/icon-notification.png" class="home-notification-icon" alt="">
          <img src="images/icon-notification-new.png" class="home-notification-icon home-notification-icon-new" alt="">
        </button>
      </div>
    </div>

    <div class="alphabet-course-page">
      <header class="alphabet-course-hero">
        <div class="alphabet-course-hero-copy">
          <span class="alphabet-course-eyebrow">КУРС КОРЕЙСКОГО</span>
          <h1>Алфавит <span class="alphabet-course-hero-heart">♡</span></h1>
          <p>Основы хангыля — от первых букв до свободного чтения!</p>
          <a class="alphabet-course-continue" href="#/alphabet/lesson/${firstLessonId}/preview">▶ Продолжить обучение <span>→</span></a>
          <div class="alphabet-course-hero-progress">
            <strong>${progress.completed} / ${progress.total}</strong>
            <span>УРОКОВ ПРОЙДЕНО</span>
            <div class="alphabet-course-progress-track"><div class="alphabet-course-progress-fill" style="width:${progress.percentage}%"></div></div>
            <b>${progress.percentage}%</b>
          </div>
        </div>
        <div class="alphabet-course-hero-art" aria-hidden="true">
          <span class="alphabet-hero-art-kicker">KOREAN LANGUAGE · 한글</span>
          <span class="alphabet-hero-art-mark">한글</span>
          <span class="alphabet-hero-art-subtitle">Начни свой путь</span>
          <div class="alphabet-hero-art-skyline"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
          <span class="alphabet-hero-art-star star-one">✦</span>
          <span class="alphabet-hero-art-star star-two">✧</span>
          <span class="alphabet-hero-art-star star-three">✦</span>
        </div>
      </header>

      <section class="alphabet-course-overview-section">
        <div class="alphabet-course-section-heading">
          <div>
            <span class="alphabet-course-eyebrow">ТВОЙ УЧЕБНЫЙ ПУТЬ</span>
            <h2>Этапы обучения</h2>
          </div>
          <span class="alphabet-course-total">${ALPHABET_COURSE_STAGES.length} этапов · ${progress.total} уроков</span>
        </div>

        <div class="alphabet-course-stage-grid">
          ${ALPHABET_COURSE_STAGES.map(stage => alphabetCourseRenderStage(stage, activeStage.id)).join('')}
        </div>

        <div class="alphabet-course-stage-content">
          <section class="alphabet-stage-lessons-panel">
            <div class="alphabet-stage-lessons-heading">
              <div>
                <span>ЭТАП ${activeStage.id}</span>
                <h2>Уроки этапа ${activeStage.id}</h2>
                <p>${escapeHtml(activeStage.description || '')}</p>
              </div>
              <div class="alphabet-stage-lessons-progress">${activeStageProgress.completed} / ${activeStageProgress.total}<small>уроков</small></div>
            </div>
            <div class="alphabet-course-lesson-list" style="--lesson-rows:${Math.ceil(activeStage.lessons.length / 2)}">
              ${activeStage.lessons.map(alphabetCourseRenderLesson).join('')}
            </div>
          </section>
          ${alphabetCourseRenderCurrentLesson(activeStage, focusLesson)}
        </div>

        ${alphabetCourseRenderStagePractice(activeStage)}
      </section>
    </div>`;
}

// ============ LESSON PREVIEW ============
function alphabetCourseClosePreview() { alphabetCourseNavigate('#/alphabet'); }
function alphabetCourseRenderPreview(lessonId) {
  const app = document.getElementById('app'), lesson = alphabetCourseGetLesson(lessonId);
  if (!lesson) return alphabetCourseRenderNotFound();
  const preview = ALPHABET_LESSON_PREVIEWS[lessonId], visual = ALPHABET_LESSON_VISUALS[lessonId] || { label: '한글', letters: ['ㄱ', 'ㅏ', '가'], caption: 'КОРЕЙСКИЙ АЛФАВИТ' };
  const stage = ALPHABET_COURSE_STAGES.find(item => item.lessons.some(entry => entry.id === lesson.id)), ready = Boolean(preview), status = alphabetCourseGetStatus(lessonId), number = String(lesson.id).padStart(2, '0');
  app.insertAdjacentHTML('beforeend', `<div class="alphabet-preview-overlay" id="alphabet-course-preview" onclick="alphabetCourseClosePreview()"><section class="alphabet-preview-modal" role="dialog" aria-modal="true" aria-labelledby="alphabet-preview-title" onclick="event.stopPropagation()"><button type="button" class="alphabet-preview-close" aria-label="Закрыть" onclick="alphabetCourseClosePreview()">×</button><div class="alphabet-preview-visual"><span class="alphabet-preview-visual-label">${escapeHtml(visual.label)}</span><span class="alphabet-preview-number">УРОК ${number}</span><div class="alphabet-preview-visual-letters">${visual.letters.map(letter => `<span>${escapeHtml(letter)}</span>`).join('')}</div><small>${escapeHtml(visual.caption)}</small></div><div class="alphabet-preview-content"><span class="alphabet-course-eyebrow">ЭТАП ${stage.id} · УРОК ${number}</span><h2 id="alphabet-preview-title">${escapeHtml(lesson.title)}</h2><p class="alphabet-preview-description">${ready ? escapeHtml(preview.description) : 'Подробное содержание этого урока пока готовится.'}</p>${ready ? `<div class="alphabet-preview-section alphabet-preview-topics"><h3>Что изучим</h3><ul>${preview.topics.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul></div><div class="alphabet-preview-section alphabet-preview-outcomes"><h3>Чему научимся</h3><ul>${preview.outcomes.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul></div><div class="alphabet-preview-reward"><span>✦</span><div><strong>Награда за урок</strong><small>Опыт за успешное завершение</small></div><b>+${preview.xp} XP</b></div><a class="alphabet-preview-start" href="#/alphabet/lesson/${lesson.id}/theory">${status === 'in_progress' ? 'Продолжить урок' : status === 'completed' ? 'Повторить урок' : 'Начать урок'} <span>→</span></a>` : `<div class="alphabet-preview-coming">Материалы урока будут добавлены по мере разработки курса.</div><button type="button" class="alphabet-preview-start" disabled>Урок готовится</button>`}</div></section></div>`);
}

// ============ THEORY AUDIO BOARD ============
function alphabetCourseRenderTheoryAudioBoard(title, items, hint = '', columnsOverride = null) { const columns = columnsOverride || (items.length === 1 ? 1 : items.length >= 5 ? 3 : 2); return `<div class="alphabet-theory-audio-board"><div class="alphabet-theory-audio-board-heading"><span>${title}</span><small>АУДИОПРИМЕРЫ</small></div><div class="alphabet-theory-audio-board-grid" style="--audio-columns:${columns}">${items.map(([audio, label]) => `<button type="button" onclick="alphabetCoursePlayAudio('${audio}')" aria-label="Прослушать ${audio}"><strong>${escapeHtml(audio)}</strong><span>${escapeHtml(label)}</span><i>▶</i></button>`).join('')}</div>${hint ? `<p class="alphabet-theory-audio-board-hint">${hint}</p>` : ''}</div>`; }

// ============ THEORY PAGE ============
let alphabetCourseTheorySlide = 0;
function alphabetCourseGetTheory(lessonId) { return ({ 1: ALPHABET_LESSON_1_THEORY, 2: ALPHABET_LESSON_2_THEORY, 3: ALPHABET_LESSON_3_THEORY, 4: ALPHABET_LESSON_4_THEORY, 5: ALPHABET_LESSON_5_THEORY, 6: ALPHABET_LESSON_6_THEORY, 7: ALPHABET_LESSON_7_THEORY, 8: ALPHABET_LESSON_8_THEORY, 9: ALPHABET_LESSON_9_THEORY })[Number(lessonId)] || null; }
function alphabetCourseTheoryChangeSlide(lessonId, direction) { const theory = alphabetCourseGetTheory(lessonId); if (!theory) return; alphabetCourseTheorySlide = Math.max(0, Math.min(theory.length - 1, alphabetCourseTheorySlide + direction)); alphabetCourseRenderTheory(lessonId, alphabetCourseTheorySlide); }
function alphabetCourseRenderTheory(lessonId, slideIndex = 0) {
  const app = document.getElementById('app'), lesson = alphabetCourseGetLesson(lessonId), theory = alphabetCourseGetTheory(lessonId);
  if (!lesson) return alphabetCourseRenderNotFound();
  if (!theory) return alphabetCourseRenderPlaceholder(lesson);
  if (alphabetCourseGetStatus(lessonId) !== 'completed') alphabetCourseSetStatus(lessonId, 'in_progress');
  const total = theory.length;
  alphabetCourseTheorySlide = Math.max(0, Math.min(total - 1, slideIndex));
  const index = alphabetCourseTheorySlide, section = theory[index], percentage = Math.round((index + 1) / total * 100);
  app.innerHTML = `<div class="alphabet-course-page alphabet-lesson-page alphabet-theory-page alphabet-immersive-page alphabet-theory-editorial-page"><div class="alphabet-immersive-topbar"><a class="alphabet-immersive-exit" href="#/alphabet"><span>←</span> К программе</a><div class="alphabet-immersive-mode"><span></span> ПРЕЗЕНТАЦИЯ</div></div><main class="alphabet-immersive-main"><section class="alphabet-theory-presentation alphabet-theory-presentation-editorial" data-lesson="${lessonId}" data-slide="${index}"><div class="alphabet-theory-presentation-top"><span>СЛАЙД ${String(index + 1).padStart(2, '0')} ИЗ ${total}</span><strong>${percentage}%</strong></div><div class="alphabet-theory-presentation-progress"><div class="alphabet-theory-presentation-progress-fill" style="width:${percentage}%"></div></div><div class="alphabet-theory-slide-layout"><div class="alphabet-theory-slide-copy"><span class="alphabet-theory-eyebrow">${section.eyebrow}</span><h2>${section.title}</h2><div class="alphabet-theory-lead">${section.lead}</div><div class="alphabet-theory-slide-content">${section.content}</div></div><div class="alphabet-theory-visual">${section.visual}</div></div><div class="alphabet-theory-presentation-controls"><button type="button" class="alphabet-theory-slide-button" onclick="alphabetCourseTheoryChangeSlide(${lessonId},-1)" ${index === 0 ? 'disabled' : ''}>← Назад</button>${index === total - 1 ? `<button type="button" class="alphabet-theory-slide-button primary" onclick="alphabetCourseNavigate('#/alphabet/lesson/${lessonId}/practice')">Перейти к практике →</button>` : `<button type="button" class="alphabet-theory-slide-button primary" onclick="alphabetCourseTheoryChangeSlide(${lessonId},1)">Далее →</button>`}</div></section></main></div>`;
}

// ============ PRACTICE DATA HELPERS ============
function alphabetCourseGetTasks(lessonId) { return ({ 1: ALPHABET_LESSON_1_TASKS, 2: ALPHABET_LESSON_2_TASKS, 3: ALPHABET_LESSON_3_TASKS, 4: ALPHABET_LESSON_4_TASKS, 5: ALPHABET_LESSON_5_TASKS, 6: ALPHABET_LESSON_6_TASKS, 7: ALPHABET_LESSON_7_TASKS, 8: ALPHABET_LESSON_8_TASKS, 9: ALPHABET_LESSON_9_TASKS })[Number(lessonId)] || null; }

const ALPHABET_LESSON_PRACTICE_VERSIONS = { 1: 2, 2: 2, 3: 2, 4: 2, 5: 2, 6: 3, 7: 2, 8: 1, 9: 1 };

function alphabetCourseGetPracticeData(lessonId) { const state = alphabetCourseGetLessonState(lessonId), version = ALPHABET_LESSON_PRACTICE_VERSIONS[lessonId] || 1; if (state.practiceVersion !== version) return { current: 0, answers: {} }; return state.practice || { current: 0, answers: {} }; }

// ============ PRACTICE MODES ============
let alphabetCoursePracticeMode = 'normal';
let alphabetCourseActiveLessonId = 1;
let alphabetCourseReplayPractice = {};
function alphabetCourseGetReplayPracticeData(lessonId) { return alphabetCourseReplayPractice[lessonId] || { current: 0, answers: {} }; }
function alphabetCourseGetActivePracticeData(lessonId) { return alphabetCoursePracticeMode === 'replay' ? alphabetCourseGetReplayPracticeData(lessonId) : alphabetCourseGetPracticeData(lessonId); }
function alphabetCourseSaveActivePracticeData(lessonId, practice) { if (alphabetCoursePracticeMode === 'replay') { alphabetCourseReplayPractice[lessonId] = practice; return; } const version = ALPHABET_LESSON_PRACTICE_VERSIONS[lessonId] || 1; alphabetCourseSetStatus(lessonId, alphabetCoursePracticeMode === 'expanded' ? 'completed' : 'in_progress', { practice, practiceVersion: version }); }
function alphabetCourseStartReplay(lessonId = alphabetCourseActiveLessonId) { alphabetCourseActiveLessonId = Number(lessonId); alphabetCoursePracticeMode = 'replay'; alphabetCourseReplayPractice[lessonId] = { current: 0, answers: {} }; alphabetCourseNavigate(`#/alphabet/lesson/${lessonId}/replay`); }
function alphabetCourseStartExpandedPractice(lessonId) { lessonId = Number(lessonId); const tasks = alphabetCourseGetTasks(lessonId) || [], previous = alphabetCourseGetPracticeData(lessonId), answers = { ...(previous.answers || {}) }, current = tasks.findIndex(task => !answers[task.id]?.checked); if (current < 0) return alphabetCourseNavigate(`#/alphabet/lesson/${lessonId}/result`); alphabetCourseActiveLessonId = lessonId; alphabetCoursePracticeMode = 'expanded'; alphabetCourseSetStatus(lessonId, 'completed', { practice: { ...previous, current, answers } }); alphabetCourseNavigate(`#/alphabet/lesson/${lessonId}/expanded`); }
function alphabetCourseNormalizeText(value) { return String(value || '').trim().replace(/\s+/g, ''); }

// ============ SYLLABLE BUILDER ============
function alphabetCourseComposeSyllable(consonant, vowel) { const consonants = ['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'], vowels = ['ㅏ','ㅐ','ㅑ','ㅒ','ㅓ','ㅔ','ㅕ','ㅖ','ㅗ','ㅘ','ㅙ','ㅚ','ㅛ','ㅜ','ㅝ','ㅞ','ㅟ','ㅠ','ㅡ','ㅢ','ㅣ']; const initialIndex = consonants.indexOf(consonant), vowelIndex = vowels.indexOf(vowel); if (initialIndex < 0 || vowelIndex < 0) return ''; return String.fromCharCode(0xAC00 + (initialIndex * 21 + vowelIndex) * 28); }
function alphabetCourseGetJamoRole(letter) { if ('ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'.includes(letter)) return 'consonant'; if ('ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'.includes(letter)) return 'vowel'; return ''; }
function alphabetCourseGetVowelLayout(vowel) { return 'ㅏㅐㅑㅒㅓㅔㅕㅖㅣ'.includes(vowel) ? 'vertical' : 'horizontal'; }
// ============ INTERACTIVE SYLLABLE BUILDER ============
function alphabetCourseRenderSyllableBuilder(task, savedAnswers = {}, disabled = '', checked = false, isCorrect = false) {
  const letters = task.letters || [...(task.consonants || []), ...(task.vowels || []).slice(0, 4)];
  const consonants = [...new Set(letters.filter(letter => alphabetCourseGetJamoRole(letter) === 'consonant'))];
  const vowels = [...new Set(letters.filter(letter => alphabetCourseGetJamoRole(letter) === 'vowel'))];
  const consonant = consonants.includes(savedAnswers.consonant) ? savedAnswers.consonant : '';
  const vowel = vowels.includes(savedAnswers.vowel) ? savedAnswers.vowel : '';
  const layout = alphabetCourseGetVowelLayout(vowel || 'ㅏ');
  const syllable = consonant && vowel ? alphabetCourseComposeSyllable(consonant, vowel) : '';
  const controlsDisabled = Boolean(disabled || checked);
  const disabledAttr = controlsDisabled ? 'disabled' : '';

  const renderTile = (letter, role, selected) => `
    <button type="button" class="alphabet-syllable-tile ${selected ? 'is-selected' : ''}" data-letter="${escapeHtml(letter)}" data-role="${role}" aria-label="${role === 'consonant' ? 'Согласная' : 'Гласная'} ${escapeHtml(letter)}" aria-pressed="${selected}" onclick="alphabetCourseSelectBuildLetter(this)" ${disabledAttr}>
      <span class="alphabet-syllable-tile-letter">${escapeHtml(letter)}</span>
      <span class="alphabet-syllable-tile-check" aria-hidden="true">✓</span>
    </button>`;

  const renderGroup = (title, role, items, selected) => `
    <section class="alphabet-syllable-pool-group ${selected ? 'is-complete' : ''}" data-role-group="${role}">
      <div class="alphabet-syllable-pool-header">
        <div class="alphabet-syllable-pool-heading">
          <span class="alphabet-syllable-pool-step">${role === 'consonant' ? '01' : '02'}</span>
          <span class="alphabet-syllable-pool-title">${title}</span>
        </div>
        <span class="alphabet-syllable-pool-status">${selected ? 'Выбрана' : 'Выбери одну'}</span>
      </div>
      <div class="alphabet-syllable-pool">
        ${items.map(letter => renderTile(letter, role, selected === letter)).join('')}
      </div>
    </section>`;

  const block = checked
    ? `<div class="alphabet-syllable-block is-assembled ${isCorrect ? 'is-correct' : 'is-review'}" data-layout="${layout}">
        <span class="alphabet-syllable-slot consonant-slot filled">${escapeHtml(consonant)}</span>
        <span class="alphabet-syllable-slot vowel-slot filled">${escapeHtml(vowel)}</span>
        <span class="alphabet-syllable-assembled-value" aria-label="Слог ${escapeHtml(syllable)}">${escapeHtml(syllable)}</span>
      </div>`
    : `<div class="alphabet-syllable-block" data-layout="${layout}">
        <span class="alphabet-syllable-slot consonant-slot ${consonant ? 'filled' : ''}">${consonant || '·'}</span>
        <span class="alphabet-syllable-slot vowel-slot ${vowel ? 'filled' : ''}">${vowel || '·'}</span>
      </div>`;

  const hint = checked
    ? `${consonant} + ${vowel} = ${syllable}`
    : consonant && vowel
      ? 'Слог собран. Можно проверить ответ.'
      : consonant || vowel
        ? `${consonant ? 'Согласная' : 'Гласная'} выбрана. Добавь вторую букву.`
        : 'Выбери одну согласную и одну гласную.';

  return `
    <div class="alphabet-syllable-builder ${checked ? 'is-checked' : ''}">
      <div class="alphabet-syllable-builder-stage ${checked ? `is-checked ${isCorrect ? 'is-correct' : 'is-review'}` : ''}">
        <div class="alphabet-syllable-builder-header">
          <span class="alphabet-syllable-builder-label">${checked ? 'ПОЛУЧИВШИЙСЯ СЛОГ' : 'СОБЕРИ СЛОГ'}</span>
        </div>

        <div class="alphabet-syllable-builder-workspace">
          ${block}
        </div>

        <div class="alphabet-syllable-builder-footer">
          <span class="alphabet-syllable-builder-hint" aria-live="polite">${hint}</span>
          ${checked ? '' : `<button type="button" class="alphabet-syllable-reset" onclick="alphabetCourseResetBuildLetter(this)" ${consonant || vowel ? '' : 'disabled'}>Сбросить</button>`}
        </div>
      </div>

      <div class="alphabet-syllable-pools">
        ${renderGroup('Согласные', 'consonant', consonants, consonant)}
        ${renderGroup('Гласные', 'vowel', vowels, vowel)}
      </div>

      <input type="hidden" name="consonant" value="${escapeHtml(consonant)}" ${disabledAttr}>
      <input type="hidden" name="vowel" value="${escapeHtml(vowel)}" ${disabledAttr}>
    </div>`;
}

function alphabetCourseSelectBuildLetter(button) {
  const form = button.closest('form'), role = button.dataset.role, letter = button.dataset.letter;
  if (!form || !['consonant', 'vowel'].includes(role) || !letter || button.disabled) return;
  const input = form.querySelector(`input[name="${role}"]`);
  if (!input) return;
  input.value = input.value === letter ? '' : letter;
  alphabetCourseUpdateSyllableBuilder(form);
}

function alphabetCourseUpdateSyllableBuilder(form) {
  if (!form) return;
  const consonantInput = form.querySelector('input[name="consonant"]');
  const vowelInput = form.querySelector('input[name="vowel"]');
  const block = form.querySelector('.alphabet-syllable-block');
  if (!consonantInput || !vowelInput || !block) return;

  const consonant = consonantInput.value, vowel = vowelInput.value;
  const syllable = consonant && vowel ? alphabetCourseComposeSyllable(consonant, vowel) : '';

  block.dataset.layout = alphabetCourseGetVowelLayout(vowel || 'ㅏ');

  const consonantSlot = block.querySelector('.consonant-slot');
  const vowelSlot = block.querySelector('.vowel-slot');

  consonantSlot.textContent = consonant || '·';
  vowelSlot.textContent = vowel || '·';
  consonantSlot.classList.toggle('filled', Boolean(consonant));
  vowelSlot.classList.toggle('filled', Boolean(vowel));

  form.querySelectorAll('.alphabet-syllable-tile').forEach(tile => {
    const selected = tile.dataset.letter === (tile.dataset.role === 'consonant' ? consonant : vowel);
    tile.classList.toggle('is-selected', selected);
    tile.setAttribute('aria-pressed', String(selected));
  });

  form.querySelectorAll('.alphabet-syllable-pool-group').forEach(group => {
    const selected = group.dataset.roleGroup === 'consonant' ? consonant : vowel;
    group.classList.toggle('is-complete', Boolean(selected));
    const status = group.querySelector('.alphabet-syllable-pool-status');
    if (status) status.textContent = selected ? 'Выбрана' : 'Выбери одну';
  });

  const stage = form.querySelector('.alphabet-syllable-builder-stage');
  const hint = form.querySelector('.alphabet-syllable-builder-hint');
  const reset = form.querySelector('.alphabet-syllable-reset');

  if (stage) stage.classList.toggle('is-ready', Boolean(syllable));

  if (hint) {
    hint.textContent = syllable
      ? 'Слог собран. Можно проверить ответ.'
      : consonant || vowel
        ? `${consonant ? 'Согласная' : 'Гласная'} выбрана. Добавь вторую букву.`
        : 'Выбери одну согласную и одну гласную.';
  }

  if (reset) reset.disabled = !consonant && !vowel;
}

function alphabetCourseResetBuildLetter(button) {
  const form = button.closest('form');
  if (!form || button.disabled) return;
  const consonantInput = form.querySelector('input[name="consonant"]');
  const vowelInput = form.querySelector('input[name="vowel"]');
  if (!consonantInput || !vowelInput) return;
  consonantInput.value = '';
  vowelInput.value = '';
  alphabetCourseUpdateSyllableBuilder(form);
}

// ============ MATCHING: НОРМАЛИЗАЦИЯ ОТВЕТОВ ============
function alphabetCourseNormalizeMatches(matches, pairCount) {
  const result = [], usedLeft = new Set();

  (Array.isArray(matches) ? matches : []).forEach(item => {
    const legacy = typeof item === 'number' || typeof item === 'string';
    const left = legacy ? Number(item) : Number(item?.left);
    const right = legacy ? left : Number(item?.right);

    if (!Number.isInteger(left) || !Number.isInteger(right) || left < 0 || right < 0 || left >= pairCount || right >= pairCount || usedLeft.has(left)) return;

    usedLeft.add(left);
    result.push({ left, right });
  });

  return result.sort((a, b) => a.left - b.left);
}

// ============ MATCHING: СОЕДИНЯЕМ ПАРЫ ============
function alphabetCourseRenderMatching(task, savedAnswers = {}, disabled = '') {
  const pairs = Array.isArray(task.pairs) ? task.pairs : [];
  const matchedPairs = alphabetCourseNormalizeMatches(savedAnswers.matches, pairs.length);
  const matchedLeft = new Set(matchedPairs.map(match => match.left));
  const matchedRight = new Set(matchedPairs.map(match => match.right));
  const customOrder = task.rightOrder;
  const validOrder = Array.isArray(customOrder) && customOrder.length === pairs.length && new Set(customOrder).size === pairs.length && customOrder.every(index => Number.isInteger(index) && index >= 0 && index < pairs.length);
  const rightOrder = validOrder ? customOrder : pairs.map((_, index) => pairs.length - index - 1);
  const percentage = pairs.length ? Math.round(matchedLeft.size / pairs.length * 100) : 0;

  const renderItem = (side, index, value) => {
    const done = side === 'left' ? matchedLeft.has(index) : matchedRight.has(index);
    const text = String(value ?? '');
    const isKorean = /^[ㄱ-ㅎㅏ-ㅣ가-힣]$/u.test(text.trim());
    const matchData = side === 'left' ? `data-match-answer="${escapeHtml(String(pairs[index].right ?? ''))}"` : `data-match-value="${escapeHtml(text)}"`;

    return `
      <button type="button" class="alphabet-match-item ${done ? 'is-matched' : ''} ${isKorean ? 'is-korean' : ''}" data-side="${side}" data-pair-index="${index}" ${matchData} aria-label="${escapeHtml(`${side === 'left' ? 'Левый элемент' : 'Правый элемент'}: ${text}`)}" aria-pressed="${side === 'left' && done}" onclick="alphabetCourseSelectMatchItem(this)" ${disabled || (side === 'left' && done) ? 'disabled' : ''}>
        <span class="alphabet-match-item-dot" aria-hidden="true"></span>
        <span class="alphabet-match-item-text">${escapeHtml(text)}</span>
        <span class="alphabet-match-item-state" aria-hidden="true">${done ? '✓' : ''}</span>
      </button>`;
  };

  return `
    <div class="alphabet-match-exercise ${matchedLeft.size === pairs.length ? 'is-complete' : ''}">
      <div class="alphabet-match-progress">
        <div class="alphabet-match-progress-heading">
          <div class="alphabet-match-progress-copy">
            <strong><span class="alphabet-match-progress-count">${matchedLeft.size}</span><span class="alphabet-match-progress-total"> / ${pairs.length}</span></strong>
            <span class="alphabet-match-progress-label">ПАР НАЙДЕНО</span>
          </div>
          <span class="alphabet-match-progress-percent">${percentage}%</span>
        </div>
        <div class="alphabet-match-progress-track">
          <div class="alphabet-match-progress-fill" style="width:${percentage}%"></div>
        </div>
      </div>

      <div class="alphabet-match-board">
        <svg class="alphabet-match-connections" aria-hidden="true" focusable="false" preserveAspectRatio="none">
          <defs>
            <linearGradient id="alphabetMatchLineGradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#A993FF"/>
              <stop offset="100%" stop-color="#75CFB2"/>
            </linearGradient>
          </defs>
        </svg>

        <div class="alphabet-match-column" data-side="left">
          <div class="alphabet-match-column-heading">
            <span class="alphabet-match-column-label">ПЕРВАЯ КОЛОНКА</span>
            <span class="alphabet-match-column-index">01</span>
          </div>
          ${pairs.map((pair, index) => renderItem('left', index, pair.left)).join('')}
        </div>

        <div class="alphabet-match-column" data-side="right">
          <div class="alphabet-match-column-heading">
            <span class="alphabet-match-column-label">ВТОРАЯ КОЛОНКА</span>
            <span class="alphabet-match-column-index">02</span>
          </div>
          ${rightOrder.map(index => renderItem('right', index, pairs[index].right)).join('')}
        </div>
      </div>

      <div class="alphabet-match-hint" data-state="${matchedLeft.size === pairs.length ? 'complete' : 'ready'}" role="status" aria-live="polite">
        <span class="alphabet-match-hint-icon">↔</span>
        <span class="alphabet-match-hint-text">${matchedLeft.size === pairs.length ? 'Все пары найдены! Теперь можно проверить ответ.' : 'Выбери элемент в одной колонке, а затем найди его пару в другой.'}</span>
      </div>

      <input type="hidden" name="matches" value="${escapeHtml(JSON.stringify(matchedPairs))}" ${disabled}>
    </div>`;
}

function alphabetCourseSelectMatchItem(button) {
  const form = button.closest('form');
  const input = form?.querySelector('[name="matches"]');

  if (!form || !input || button.disabled || form.dataset.matchBusy === 'true') return;

  const index = Number(button.dataset.pairIndex);
  const side = button.dataset.side;

  if (!Number.isInteger(index) || !['left', 'right'].includes(side)) return;

  let rawMatches = [];
  try {
    rawMatches = JSON.parse(input.value || '[]');
  } catch (error) {}

  const pairCount = form.querySelectorAll('[data-side="left"][data-pair-index]').length;
  let matched = alphabetCourseNormalizeMatches(rawMatches, pairCount);
  const matchedLeft = matched.map(match => match.left);

  if (side === 'left' && matchedLeft.includes(index)) return;

  const key = side === 'left' ? 'matchLeft' : 'matchRight';

  if (button.classList.contains('is-selected')) {
    button.classList.remove('is-selected');
    button.setAttribute('aria-pressed', 'false');
    delete form.dataset[key];
    alphabetCourseUpdateMatchingProgress(form, matchedLeft);
    return;
  }

  form.querySelectorAll(`[data-side="${side}"].is-selected`).forEach(item => {
    item.classList.remove('is-selected');
    item.setAttribute('aria-pressed', 'false');
  });

  button.classList.add('is-selected');
  button.setAttribute('aria-pressed', 'true');
  form.dataset[key] = String(index);

  const leftIndex = form.dataset.matchLeft;
  const rightIndex = form.dataset.matchRight;

  alphabetCourseUpdateMatchingProgress(form, matchedLeft);

  if (leftIndex === undefined || rightIndex === undefined) return;

  const leftButton = form.querySelector(`[data-side="left"][data-pair-index="${leftIndex}"]`);
  const rightButton = form.querySelector(`[data-side="right"][data-pair-index="${rightIndex}"]`);

  if (!leftButton || !rightButton) return;

  if (leftButton.dataset.matchAnswer === rightButton.dataset.matchValue) {
    matched = alphabetCourseNormalizeMatches([...matched, { left: Number(leftIndex), right: Number(rightIndex) }], pairCount);
    input.value = JSON.stringify(matched);

    leftButton.classList.remove('is-selected', 'is-mismatch');
    leftButton.classList.add('is-matched');
    leftButton.setAttribute('aria-pressed', 'true');
    leftButton.disabled = true;

    rightButton.classList.remove('is-selected', 'is-mismatch');
    rightButton.classList.add('is-matched');
    rightButton.setAttribute('aria-pressed', 'false');

    delete form.dataset.matchLeft;
    delete form.dataset.matchRight;

    const updatedLeft = matched.map(match => match.left);
    alphabetCourseUpdateMatchingProgress(form, updatedLeft);
    alphabetCourseUpdateMatchingConnections(form, true);
  } else {
    form.dataset.matchBusy = 'true';

    [leftButton, rightButton].forEach(item => item.classList.add('is-mismatch'));

    const hint = form.querySelector('.alphabet-match-hint');
    if (hint) {
      hint.dataset.state = 'error';
      const text = hint.querySelector('.alphabet-match-hint-text');
      if (text) text.textContent = 'Эти элементы не подходят друг к другу. Попробуй ещё раз.';
    }

    setTimeout(() => {
      if (!form.isConnected) return;

      [leftButton, rightButton].forEach(item => {
        item.classList.remove('is-selected', 'is-mismatch');
        item.setAttribute('aria-pressed', 'false');
      });

      delete form.dataset.matchLeft;
      delete form.dataset.matchRight;
      delete form.dataset.matchBusy;

      alphabetCourseUpdateMatchingProgress(form, matched.map(match => match.left));
    }, 550);
  }
}


// ============ MATCHING: ОБНОВЛЕНИЕ ПРОГРЕССА ============

function alphabetCourseUpdateMatchingProgress(form, matched) {
  if (!form) return;

  const exercise = form.querySelector('.alphabet-match-exercise');
  if (!exercise) return;

  const total = Number(exercise.dataset.total || form.querySelectorAll('.alphabet-match-item[data-side="left"]').length);
  const count = matched.length;
  const complete = total > 0 && count === total;
  const percentage = total ? Math.round(count / total * 100) : 0;

  const countElement = form.querySelector('.alphabet-match-progress-count');
  const percentElement = form.querySelector('.alphabet-match-progress-percent');
  const fill = form.querySelector('.alphabet-match-progress-fill');
  const hint = form.querySelector('.alphabet-match-hint');
  const hintText = hint?.querySelector('.alphabet-match-hint-text');

  if (countElement) countElement.textContent = count;
  if (percentElement) percentElement.textContent = `${percentage}%`;
  if (fill) fill.style.width = `${percentage}%`;

  exercise.classList.toggle('is-complete', complete);
  if (hint) hint.dataset.state = complete ? 'complete' : 'ready';

  if (hintText) {
    hintText.textContent = complete
      ? 'Все пары найдены! Теперь можно проверить ответ.'
      : form.dataset.matchLeft !== undefined || form.dataset.matchRight !== undefined
        ? 'Теперь найди соответствующий элемент в другой колонке.'
        : count
          ? 'Отлично! Продолжай соединять оставшиеся пары.'
          : 'Выбери элемент в одной колонке, а затем найди его пару в другой.';
  }
}

// ============ MATCHING: ПОСТОЯННЫЕ ЛИНИИ СОЕДИНЕНИЯ ============
function alphabetCourseUpdateMatchingConnections(form, animateNew = false) {
  if (!form) return;

  const board = form.querySelector('.alphabet-match-board');
  const svg = board?.querySelector('.alphabet-match-connections');
  const input = form.querySelector('[name="matches"]');

  if (!board || !svg || !input) return;

  let rawMatches = [];
  try {
    rawMatches = JSON.parse(input.value || '[]');
  } catch (error) {}

  const pairCount = form.querySelectorAll('[data-side="left"][data-pair-index]').length;
  const matches = alphabetCourseNormalizeMatches(rawMatches, pairCount);
  const matchedLeft = new Set(matches.map(match => match.left));

  const boardRect = board.getBoundingClientRect();
  if (!boardRect.width || !boardRect.height) return;

  const namespace = 'http://www.w3.org/2000/svg';
  svg.setAttribute('viewBox', `0 0 ${boardRect.width} ${boardRect.height}`);

  svg.querySelectorAll('g[data-match-connection]').forEach(group => {
    if (!matchedLeft.has(Number(group.dataset.matchConnection))) group.remove();
  });

  matches.forEach(({ left: leftIndex, right: rightIndex }) => {
    const left = board.querySelector(`[data-side="left"][data-pair-index="${leftIndex}"]`);
    const right = board.querySelector(`[data-side="right"][data-pair-index="${rightIndex}"]`);

    if (!left || !right) return;

    const leftRect = left.getBoundingClientRect();
    const rightRect = right.getBoundingClientRect();

    const x1 = leftRect.right - boardRect.left;
    const y1 = leftRect.top + leftRect.height / 2 - boardRect.top;
    const x2 = rightRect.left - boardRect.left;
    const y2 = rightRect.top + rightRect.height / 2 - boardRect.top;
    const middle = (x1 + x2) / 2;
    const pathData = `M ${x1} ${y1} C ${middle} ${y1}, ${middle} ${y2}, ${x2} ${y2}`;

    let group = svg.querySelector(`g[data-match-connection="${leftIndex}"]`);

    if (!group) {
      group = document.createElementNS(namespace, 'g');
      group.dataset.matchConnection = leftIndex;

      const path = document.createElementNS(namespace, 'path');
      path.setAttribute('class', `alphabet-match-connection${animateNew ? '' : ' is-static'}`);
      path.setAttribute('pathLength', '100');

      const startPoint = document.createElementNS(namespace, 'circle');
      startPoint.setAttribute('class', `alphabet-match-connection-point${animateNew ? '' : ' is-static'}`);
      startPoint.setAttribute('r', '3.5');

      const endPoint = document.createElementNS(namespace, 'circle');
      endPoint.setAttribute('class', `alphabet-match-connection-point${animateNew ? '' : ' is-static'}`);
      endPoint.setAttribute('r', '3.5');

      group.append(path, startPoint, endPoint);
      svg.appendChild(group);
    }

    const path = group.querySelector('path');
    const points = group.querySelectorAll('circle');

    path.setAttribute('d', pathData);
    points[0].setAttribute('cx', x1);
    points[0].setAttribute('cy', y1);
    points[1].setAttribute('cx', x2);
    points[1].setAttribute('cy', y2);
  });

  if (!window.__alphabetMatchResizeBound) {
    window.__alphabetMatchResizeBound = true;

    window.addEventListener('resize', () => {
      const currentForm = document.querySelector('.alphabet-match-board')?.closest('form');
      if (currentForm) alphabetCourseUpdateMatchingConnections(currentForm);
    }, { passive: true });
  }
}

// ============ MISSING LETTER: СОБИРАЕМ СЛОГ ============
function alphabetCourseGetSyllableParts(syllable) {
  const char = [...String(syllable || '')][0];
  if (!char) return null;

  const code = char.charCodeAt(0) - 0xAC00;
  if (code < 0 || code > 11171) return null;

  const initials = ['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
  const vowels = ['ㅏ','ㅐ','ㅑ','ㅒ','ㅓ','ㅔ','ㅕ','ㅖ','ㅗ','ㅘ','ㅙ','ㅚ','ㅛ','ㅜ','ㅝ','ㅞ','ㅟ','ㅠ','ㅡ','ㅢ','ㅣ'];
  const batchims = ['','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];

  const initialIndex = Math.floor(code / (21 * 28));
  const vowelIndex = Math.floor((code % (21 * 28)) / 28);
  const batchimIndex = code % 28;

  return {
    consonant: initials[initialIndex],
    vowel: vowels[vowelIndex],
    batchim: batchims[batchimIndex]
  };
}

function alphabetCourseComposeSyllableWithBatchim(baseSyllable, batchim) {
  const parts = alphabetCourseGetSyllableParts(baseSyllable);
  if (!parts || !batchim) return '';

  const initials = ['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
  const vowels = ['ㅏ','ㅐ','ㅑ','ㅒ','ㅓ','ㅔ','ㅕ','ㅖ','ㅗ','ㅘ','ㅙ','ㅚ','ㅛ','ㅜ','ㅝ','ㅞ','ㅟ','ㅠ','ㅡ','ㅢ','ㅣ'];
  const batchims = ['','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];

  const initialIndex = initials.indexOf(parts.consonant);
  const vowelIndex = vowels.indexOf(parts.vowel);
  const batchimIndex = batchims.indexOf(batchim);

  if (initialIndex < 0 || vowelIndex < 0 || batchimIndex <= 0) return '';

  return String.fromCharCode(0xAC00 + (initialIndex * 21 + vowelIndex) * 28 + batchimIndex);
}

function alphabetCourseGetMissingLetterResult(builder, answer) {
  if (!answer) return '';

  if (builder.dataset.mode === 'batchim') {
    return alphabetCourseComposeSyllableWithBatchim(builder.dataset.base, answer);
  }

  return alphabetCourseComposeSyllable(answer, builder.dataset.vowel);
}

function alphabetCourseRenderMissingLetter(task, savedAnswers = {}, disabled = '', checked = false, isCorrect = false) {
  const answer = savedAnswers.answer || '';
  const mode = task.base ? 'batchim' : 'initial';
  const baseParts = mode === 'batchim' ? alphabetCourseGetSyllableParts(task.base) : null;

  const consonant = mode === 'batchim' ? baseParts?.consonant || '' : answer;
  const vowel = mode === 'batchim' ? baseParts?.vowel || '' : task.vowel || '';
  const batchim = mode === 'batchim' ? answer : '';
  const layout = alphabetCourseGetVowelLayout(vowel || 'ㅏ');
  const syllable = mode === 'batchim'
    ? alphabetCourseComposeSyllableWithBatchim(task.base, answer)
    : alphabetCourseComposeSyllable(answer, vowel);

  const controlsDisabled = Boolean(disabled || checked);
  const disabledAttr = controlsDisabled ? 'disabled' : '';

  const renderSlot = (role, value) => `
    <span class="alphabet-missing-syllable-slot ${role}-slot ${value ? 'filled' : ''}">
      ${escapeHtml(value || '·')}
    </span>`;

  const block = checked
    ? `<div class="alphabet-missing-syllable ${mode === 'batchim' ? 'has-batchim' : ''} is-assembled ${isCorrect ? 'is-correct' : 'is-review'}" data-layout="${layout}">
        <span class="alphabet-missing-syllable-slot consonant-slot filled">${escapeHtml(consonant)}</span>
        <span class="alphabet-missing-syllable-slot vowel-slot filled">${escapeHtml(vowel)}</span>
        ${mode === 'batchim' ? `<span class="alphabet-missing-syllable-slot batchim-slot filled">${escapeHtml(batchim)}</span>` : ''}
        <span class="alphabet-missing-assembled-value" aria-label="Получившийся слог ${escapeHtml(syllable)}">${escapeHtml(syllable)}</span>
      </div>`
    : `<div class="alphabet-missing-syllable ${mode === 'batchim' ? 'has-batchim' : ''}" data-layout="${layout}">
        ${renderSlot('consonant', consonant)}
        ${renderSlot('vowel', vowel)}
        ${mode === 'batchim' ? renderSlot('batchim', batchim) : ''}
      </div>`;

  const hint = checked
    ? (mode === 'batchim' ? `${task.base} + ${answer} = ${syllable}` : `${answer} + ${vowel} = ${syllable}`)
    : answer
      ? 'Буква добавлена. Проверь получившийся слог.'
      : mode === 'batchim'
        ? 'Выбери конечную согласную — 받침.'
        : 'Выбери начальную согласную.';

  const letters = [...new Set(task.letters || [])];

  return `
    <div class="alphabet-missing-builder ${checked ? 'is-checked' : ''}" data-mode="${mode}" data-base="${escapeHtml(task.base || '')}" data-vowel="${escapeHtml(task.vowel || '')}">
      <div class="alphabet-missing-stage ${checked ? `is-checked ${isCorrect ? 'is-correct' : 'is-review'}` : ''}">
        <div class="alphabet-missing-header">
          <span class="alphabet-missing-label">${checked ? 'ПОЛУЧИВШИЙСЯ СЛОГ' : 'ВОССТАНОВИ СЛОГ'}</span>
          <span class="alphabet-missing-position">${mode === 'batchim' ? '받침 · КОНЕЧНАЯ' : 'НАЧАЛЬНАЯ СОГЛАСНАЯ'}</span>
        </div>

        <div class="alphabet-missing-pattern">
          <span>СХЕМА</span>
          <strong>${escapeHtml(task.pattern)}</strong>
        </div>

        <div class="alphabet-missing-workspace">
          ${block}
        </div>

        <div class="alphabet-missing-footer">
          <span class="alphabet-missing-hint" aria-live="polite">${hint}</span>
          ${checked ? '' : `<button type="button" class="alphabet-missing-reset" onclick="alphabetCourseResetMissingLetter(this)" ${answer ? '' : 'disabled'}>Сбросить</button>`}
        </div>
      </div>

      <div class="alphabet-missing-choices">
        <div class="alphabet-missing-choices-heading">
          <span>ВЫБЕРИ БУКВУ</span>
          <small>${letters.length} вариантов</small>
        </div>

        <div class="alphabet-missing-tiles">
          ${letters.map(letter => {
            const selected = answer === letter;
            return `<button type="button" class="alphabet-missing-tile ${selected ? 'is-selected' : ''}" data-letter="${escapeHtml(letter)}" aria-pressed="${selected}" onclick="alphabetCourseSelectMissingLetter(this)" ${disabledAttr}>${escapeHtml(letter)}<span class="alphabet-missing-tile-check">✓</span></button>`;
          }).join('')}
        </div>
      </div>

      <input type="hidden" name="answer" value="${escapeHtml(answer)}" ${disabledAttr}>
    </div>`;
}


function alphabetCourseSelectMissingLetter(button) {
  const form = button.closest('form');
  const input = form?.querySelector('[name="answer"]');

  if (!form || !input || button.disabled) return;

  const letter = button.dataset.letter;
  if (!letter) return;

  input.value = input.value === letter ? '' : letter;

  form.querySelectorAll('.alphabet-missing-tile').forEach(tile => {
    const selected = tile.dataset.letter === input.value;
    tile.classList.toggle('is-selected', selected);
    tile.setAttribute('aria-pressed', String(selected));
  });

  alphabetCourseUpdateMissingLetterBuilder(form);
}


function alphabetCourseUpdateMissingLetterBuilder(form) {
  if (!form) return;

  const builder = form.querySelector('.alphabet-missing-builder');
  const input = form.querySelector('[name="answer"]');

  if (!builder || !input) return;

  const mode = builder.dataset.mode;
  const answer = input.value;
  const baseParts = mode === 'batchim' ? alphabetCourseGetSyllableParts(builder.dataset.base) : null;

  const consonant = mode === 'batchim' ? baseParts?.consonant || '' : answer;
  const vowel = mode === 'batchim' ? baseParts?.vowel || '' : builder.dataset.vowel;
  const batchim = mode === 'batchim' ? answer : '';

  const block = builder.querySelector('.alphabet-missing-syllable');
  if (!block) return;

  const consonantSlot = block.querySelector('.consonant-slot');
  const vowelSlot = block.querySelector('.vowel-slot');
  const batchimSlot = block.querySelector('.batchim-slot');

  if (consonantSlot) {
    consonantSlot.textContent = consonant || '·';
    consonantSlot.classList.toggle('filled', Boolean(consonant));
  }

  if (vowelSlot) {
    vowelSlot.textContent = vowel || '·';
    vowelSlot.classList.toggle('filled', Boolean(vowel));
  }

  if (batchimSlot) {
    batchimSlot.textContent = batchim || '·';
    batchimSlot.classList.toggle('filled', Boolean(batchim));
  }

  block.classList.toggle('is-ready', Boolean(answer));

  const hint = builder.querySelector('.alphabet-missing-hint');
  const reset = builder.querySelector('.alphabet-missing-reset');

  if (hint) {
    hint.textContent = answer
      ? 'Буква добавлена. Проверь получившийся слог.'
      : mode === 'batchim'
        ? 'Выбери конечную согласную — 받침.'
        : 'Выбери начальную согласную.';
  }

  if (reset) reset.disabled = !answer;
}


function alphabetCourseResetMissingLetter(button) {
  const form = button.closest('form');
  const input = form?.querySelector('[name="answer"]');

  if (!form || !input || button.disabled) return;

  input.value = '';
  form.querySelectorAll('.alphabet-missing-tile').forEach(tile => {
    tile.classList.remove('is-selected');
    tile.setAttribute('aria-pressed', 'false');
  });

  alphabetCourseUpdateMissingLetterBuilder(form);
}

// ============ SEQUENCE BUILDER: СОБИРАЕМ СЛОВО ============
function alphabetCourseRenderSequenceBuilder(task, savedAnswers = {}, disabled = '', checked = false, isCorrect = false) {
  const tiles = Array.isArray(task.tiles) ? task.tiles : [];
  const correct = Array.isArray(task.correct) ? task.correct : [];
  const total = correct.length;
  const locked = Boolean(disabled || checked);

  let sequence = Array.isArray(savedAnswers.sequence) ? savedAnswers.sequence : [];
  sequence = sequence.filter((index, position) => Number.isInteger(index) && index >= 0 && index < tiles.length && sequence.indexOf(index) === position).slice(0, total);

  const values = sequence.map(index => tiles[index]);
  const word = values.join('');
  const correctWord = correct.join('');
  const percentage = total ? Math.round(values.length / total * 100) : 0;

  const renderPool = () => `
    <div class="alphabet-sequence-pool">
      ${tiles.map((tile, index) => {
        const used = sequence.includes(index);
        return `
          <button type="button" class="alphabet-sequence-tile ${used ? 'is-used' : ''}" data-index="${index}" data-value="${escapeHtml(tile)}" aria-pressed="${used}" onclick="alphabetCourseSelectSequenceTile(this)" ${locked || used ? 'disabled' : ''}>
            <span class="alphabet-sequence-tile-letter">${escapeHtml(tile)}</span>
            <span class="alphabet-sequence-tile-check">${used ? '✓' : '+'}</span>
          </button>`;
      }).join('')}
    </div>`;

  const renderSlots = () => Array.from({ length: total }, (_, position) => {
    const tileIndex = sequence[position];

    if (Number.isInteger(tileIndex)) {
      return `
        <div class="alphabet-sequence-slot is-filled" data-position="${position}">
          <button type="button" class="alphabet-sequence-slot-remove" data-position="${position}" aria-label="Убрать слог ${escapeHtml(tiles[tileIndex])}" onclick="alphabetCourseRemoveSequenceTile(this)" ${locked ? 'disabled' : ''}>
            <span>${escapeHtml(tiles[tileIndex])}</span><i>×</i>
          </button>
          <div class="alphabet-sequence-slot-tools">
            <button type="button" aria-label="Переместить влево" onclick="alphabetCourseMoveSequenceTile(this,-1)" data-position="${position}" ${locked || position === 0 ? 'disabled' : ''}>←</button>
            <button type="button" aria-label="Переместить вправо" onclick="alphabetCourseMoveSequenceTile(this,1)" data-position="${position}" ${locked || position === sequence.length - 1 ? 'disabled' : ''}>→</button>
          </div>
        </div>`;
    }

    return `
      <div class="alphabet-sequence-slot is-empty" data-position="${position}">
        <span class="alphabet-sequence-slot-placeholder">
          <small>${String(position + 1).padStart(2, '0')}</small>
          <strong>+</strong>
        </span>
      </div>`;
  }).join('');

  const resultBlock = checked
    ? `
      <div class="alphabet-sequence-result ${isCorrect ? 'is-correct' : 'is-review'}">
        <span class="alphabet-sequence-result-label">СОБРАННОЕ СЛОВО</span>
        <div class="alphabet-sequence-result-word">${escapeHtml(word)}</div>
        <span class="alphabet-sequence-result-breakdown">${values.map(escapeHtml).join(' + ')}</span>
        ${!isCorrect ? `<div class="alphabet-sequence-correct-answer"><span>Правильный порядок</span><strong>${escapeHtml(correctWord)}</strong><small>${correct.map(escapeHtml).join(' + ')}</small></div>` : `<span class="alphabet-sequence-result-caption">Слово собрано правильно!</span>`}
      </div>`
    : `
      <div class="alphabet-sequence-composition ${word ? 'is-active' : ''}">
        <span class="alphabet-sequence-composition-label">ТВОЁ СЛОВО</span>
        <strong class="alphabet-sequence-composition-word">${escapeHtml(word || '·')}</strong>
        <span class="alphabet-sequence-composition-parts">${values.length ? values.map(escapeHtml).join(' · ') : 'Слоги появятся здесь'}</span>
      </div>`;

  return `
    <div class="alphabet-sequence-builder ${checked ? 'is-checked' : ''}" data-total="${total}" data-locked="${locked}">
      <div class="alphabet-sequence-stage ${checked ? 'is-checked' : ''}">
        ${checked
          ? resultBlock
          : `
            <div class="alphabet-sequence-header">
              <div>
                <span class="alphabet-sequence-label">КОНСТРУКТОР СЛОВА</span>
                <strong class="alphabet-sequence-progress-count">${values.length}<span> / ${total}</span></strong>
              </div>
              <span class="alphabet-sequence-progress-label">СЛОГОВ ДОБАВЛЕНО</span>
            </div>

            <div class="alphabet-sequence-progress-track">
              <div class="alphabet-sequence-progress-fill" style="width:${percentage}%"></div>
            </div>

            <div class="alphabet-sequence-answer">
              ${renderSlots()}
            </div>

            ${resultBlock}`}

        <div class="alphabet-sequence-footer">
          <span class="alphabet-sequence-hint">${checked ? 'Последовательность зафиксирована.' : values.length === total ? 'Слово собрано. Проверь порядок слогов.' : values.length ? 'Продолжай добавлять слоги или поменяй их местами.' : 'Нажимай на слоги в нужной последовательности.'}</span>
          ${!checked ? `<button type="button" class="alphabet-sequence-reset" onclick="alphabetCourseResetSequence(this)" ${values.length ? '' : 'disabled'}>Сбросить</button>` : ''}
        </div>
      </div>

      ${checked ? '' : `
        <div class="alphabet-sequence-choices">
          <div class="alphabet-sequence-choices-heading">
            <span>ВЫБЕРИ СЛОГИ</span>
            <small>${tiles.length} вариантов</small>
          </div>
          ${renderPool()}
        </div>`}

      <input type="hidden" name="sequence" value="${escapeHtml(JSON.stringify(sequence))}" ${locked ? 'disabled' : ''}>
    </div>`;
}


// ============ SEQUENCE BUILDER: ОБНОВЛЕНИЕ ============
function alphabetCourseUpdateSequenceBuilder(form, sequence) {
  if (!form) return;

  const builder = form.querySelector('.alphabet-sequence-builder');
  const input = builder?.querySelector('[name="sequence"]');
  if (!builder || !input || builder.dataset.locked === 'true') return;

  const total = Number(builder.dataset.total);
  const pool = [...builder.querySelectorAll('.alphabet-sequence-tile')];

  sequence = sequence.filter((index, position) => Number.isInteger(index) && pool.some(tile => Number(tile.dataset.index) === index) && sequence.indexOf(index) === position).slice(0, total);
  input.value = JSON.stringify(sequence);

  const slots = builder.querySelectorAll('.alphabet-sequence-slot');

  slots.forEach((slot, position) => {
    const tileIndex = sequence[position];
    const tile = Number.isInteger(tileIndex) ? pool.find(item => Number(item.dataset.index) === tileIndex) : null;

    slot.classList.toggle('is-filled', Boolean(tile));
    slot.classList.toggle('is-empty', !tile);

    if (tile) {
      slot.innerHTML = `
        <button type="button" class="alphabet-sequence-slot-remove" data-position="${position}" aria-label="Убрать слог ${escapeHtml(tile.dataset.value)}" onclick="alphabetCourseRemoveSequenceTile(this)">
          <span>${escapeHtml(tile.dataset.value)}</span><i>×</i>
        </button>
        <div class="alphabet-sequence-slot-tools">
          <button type="button" aria-label="Переместить влево" onclick="alphabetCourseMoveSequenceTile(this,-1)" data-position="${position}" ${position === 0 ? 'disabled' : ''}>←</button>
          <button type="button" aria-label="Переместить вправо" onclick="alphabetCourseMoveSequenceTile(this,1)" data-position="${position}" ${position === sequence.length - 1 ? 'disabled' : ''}>→</button>
        </div>`;
    } else {
      slot.innerHTML = `
        <span class="alphabet-sequence-slot-placeholder">
          <small>${String(position + 1).padStart(2, '0')}</small>
          <strong>+</strong>
        </span>`;
    }
  });

  pool.forEach(tile => {
    const used = sequence.includes(Number(tile.dataset.index));
    tile.classList.toggle('is-used', used);
    tile.setAttribute('aria-pressed', String(used));
    tile.disabled = used;
    const mark = tile.querySelector('.alphabet-sequence-tile-check');
    if (mark) mark.textContent = used ? '✓' : '+';
  });

  const values = sequence.map(index => pool.find(tile => Number(tile.dataset.index) === index)?.dataset.value || '');
  const word = values.join('');
  const complete = sequence.length === total;
  const percentage = total ? Math.round(sequence.length / total * 100) : 0;

  const preview = builder.querySelector('.alphabet-sequence-composition-word');
  const parts = builder.querySelector('.alphabet-sequence-composition-parts');
  const composition = builder.querySelector('.alphabet-sequence-composition');

  if (preview) preview.textContent = word || '·';
  if (parts) parts.textContent = values.length ? values.join(' · ') : 'Слоги появятся здесь';
  if (composition) composition.classList.toggle('is-active', Boolean(word));

  const counter = builder.querySelector('.alphabet-sequence-progress-count');
  if (counter) counter.innerHTML = `${sequence.length}<span> / ${total}</span>`;

  const progress = builder.querySelector('.alphabet-sequence-progress-fill');
  if (progress) progress.style.width = `${percentage}%`;

  const hint = builder.querySelector('.alphabet-sequence-hint');
  if (hint) {
    hint.textContent = complete
      ? 'Слово собрано. Проверь порядок слогов.'
      : sequence.length
        ? 'Продолжай добавлять слоги или поменяй их местами.'
        : 'Нажимай на слоги в нужной последовательности.';
  }

  const reset = builder.querySelector('.alphabet-sequence-reset');
  if (reset) reset.disabled = sequence.length === 0;
}


// ============ SEQUENCE BUILDER: ВЫБОР СЛОГА ============
function alphabetCourseSelectSequenceTile(button) {
  const form = button.closest('form');
  const input = form?.querySelector('[name="sequence"]');

  if (!form || !input || button.disabled) return;

  let sequence = [];
  try {
    sequence = JSON.parse(input.value || '[]');
  } catch (error) {}

  const index = Number(button.dataset.index);
  const total = Number(form.querySelector('.alphabet-sequence-builder')?.dataset.total);

  if (!Number.isInteger(index) || sequence.includes(index) || sequence.length >= total) return;

  sequence.push(index);
  alphabetCourseUpdateSequenceBuilder(form, sequence);
}


// ============ SEQUENCE BUILDER: УДАЛЕНИЕ СЛОГА ============
function alphabetCourseRemoveSequenceTile(button) {
  const form = button.closest('form');
  const input = form?.querySelector('[name="sequence"]');

  if (!form || !input || button.disabled) return;

  let sequence = [];
  try {
    sequence = JSON.parse(input.value || '[]');
  } catch (error) {}

  const position = Number(button.dataset.position);
  if (!Number.isInteger(position) || position < 0 || position >= sequence.length) return;

  sequence.splice(position, 1);
  alphabetCourseUpdateSequenceBuilder(form, sequence);
}


// ============ SEQUENCE BUILDER: ПЕРЕСТАНОВКА ============
function alphabetCourseMoveSequenceTile(button, direction) {
  const form = button.closest('form');
  const input = form?.querySelector('[name="sequence"]');

  if (!form || !input || button.disabled) return;

  let sequence = [];
  try {
    sequence = JSON.parse(input.value || '[]');
  } catch (error) {}

  const position = Number(button.dataset.position);
  const target = position + Number(direction);

  if (!Number.isInteger(position) || target < 0 || target >= sequence.length) return;

  [sequence[position], sequence[target]] = [sequence[target], sequence[position]];
  alphabetCourseUpdateSequenceBuilder(form, sequence);
}


// ============ SEQUENCE BUILDER: ПОЛНЫЙ СБРОС ============
function alphabetCourseResetSequence(button) {
  const form = button.closest('form');
  if (!form || button.disabled) return;

  alphabetCourseUpdateSequenceBuilder(form, []);
}

// ============ WORD TAP: НАХОДИМ СЛОГ В СЛОВЕ ============
function alphabetCourseRenderWordTap(task, savedAnswers = {}, disabled = '', checked = false, isCorrect = false) {
  const syllables = Array.isArray(task.wordSyllables) ? task.wordSyllables : [];
  const rawAnswer = savedAnswers.answer;
  const selected = rawAnswer === '' || rawAnswer == null ? -1 : Number(rawAnswer);
  const selectedIndex = Number.isInteger(selected) && selected >= 0 && selected < syllables.length ? selected : -1;
  const correctIndex = Number(task.correct);
  const validCorrectIndex = Number.isInteger(correctIndex) && correctIndex >= 0 && correctIndex < syllables.length ? correctIndex : -1;
  const controlsDisabled = Boolean(disabled || checked);
  const disabledAttr = controlsDisabled ? 'disabled' : '';

  const tiles = syllables.map((syllable, index) => {
    const isSelected = selectedIndex === index;
    const isAnswer = checked && !isCorrect && validCorrectIndex === index;
    const state = checked
      ? isSelected
        ? isCorrect ? 'is-correct' : 'is-wrong'
        : isAnswer ? 'is-answer' : ''
      : isSelected ? 'is-selected' : '';

    return `
      <button type="button" class="alphabet-word-tap-tile ${state}" data-index="${index}" data-syllable="${escapeHtml(syllable)}" aria-label="Слог ${index + 1}: ${escapeHtml(syllable)}. Выбрать и прослушать" aria-pressed="${isSelected}" onclick="alphabetCourseSelectWordSyllable(this)" ${disabledAttr}>
        <span class="alphabet-word-tap-number">${String(index + 1).padStart(2, '0')}</span>
        <span class="alphabet-word-tap-syllable">${escapeHtml(syllable)}</span>
        <span class="alphabet-word-tap-play" aria-hidden="true">▶</span>
      </button>`;
  }).join('');

  const hint = checked
    ? isCorrect
      ? 'Нужный слог найден!'
      : validCorrectIndex >= 0
        ? `Правильный слог выделен: ${syllables[validCorrectIndex]}`
        : 'Ответ проверен.'
    : selectedIndex >= 0
      ? `Выбран слог №${selectedIndex + 1}. Можно изменить выбор.`
      : 'Нажми на нужный слог внутри слова. При выборе его можно прослушать.';

  return `
    <div class="alphabet-word-tap ${checked ? 'is-checked' : ''}">
      <div class="alphabet-word-tap-card">
        <div class="alphabet-word-tap-header">
          <span class="alphabet-word-tap-label">НАЙДИ НУЖНЫЙ СЛОГ</span>
          <span class="alphabet-word-tap-count">${syllables.length} ${syllables.length === 1 ? 'СЛОГ' : 'СЛОГА'}</span>
        </div>

        <div class="alphabet-word-tap-blocks" role="group" aria-label="Слоги слова">
          ${tiles}
        </div>

        <div class="alphabet-word-tap-status ${checked ? isCorrect ? 'is-correct' : 'is-review' : ''}" role="status" aria-live="polite">
          <span class="alphabet-word-tap-status-icon">${checked ? isCorrect ? '✓' : '!' : '↗'}</span>
          <span class="alphabet-word-tap-hint">${hint}</span>
        </div>
      </div>

      <input type="hidden" name="answer" value="${selectedIndex >= 0 ? selectedIndex : ''}" ${disabledAttr}>
    </div>`;
}


function alphabetCourseSelectWordSyllable(button) {
  const form = button.closest('form');
  const input = form?.querySelector('[name="answer"]');

  if (!form || !input || button.disabled) return;

  const index = Number(button.dataset.index);
  if (!Number.isInteger(index)) return;

  const isDeselecting = Number(input.value) === index;
  input.value = isDeselecting ? '' : String(index);

  form.querySelectorAll('.alphabet-word-tap-tile').forEach(tile => {
    const selected = tile === button && !isDeselecting;
    tile.classList.toggle('is-selected', selected);
    tile.setAttribute('aria-pressed', String(selected));
  });

  const hint = form.querySelector('.alphabet-word-tap-hint');
  if (hint) {
    hint.textContent = isDeselecting
      ? 'Выбор снят. Нажми на нужный слог.'
      : `Выбран слог №${index + 1}. Можно изменить выбор.`;
  }

  if (!isDeselecting) {
    alphabetCoursePlayRecordedTaskAudio(button.dataset.syllable);
  }
}

// ============ ANSWER CHECKING ============
function alphabetCourseCheckTask(task, form) {
  const formData = new FormData(form), answers = {};
  let correct = 0, total = 0;

  if (['choice', 'sound-choice', 'letter-sound', 'sound-compare', 'audio-set-choice', 'word-tap'].includes(task.type)) {
    const raw = formData.get('answer'), answer = raw === null || raw === '' ? -1 : Number(raw);
    answers.answer = answer;
    total = 1;
    correct = answer === task.correct ? 1 : 0;
  }

  if (task.type === 'missing-letter') {
    const answer = String(formData.get('answer') || '');
    answers.answer = answer;
    total = 1;
    correct = answer === task.correct ? 1 : 0;
  }

  if (task.type === 'syllable-build') {
    const consonant = formData.get('consonant') || '';
    const vowel = formData.get('vowel') || '';
    answers.consonant = consonant;
    answers.vowel = vowel;
    total = 1;
    correct = consonant === task.correct.consonant && vowel === task.correct.vowel ? 1 : 0;
  }

  if (task.type === 'matching') {
  let rawMatches = [];
  try { rawMatches = JSON.parse(formData.get('matches') || '[]'); } catch (error) {}

  const matches = alphabetCourseNormalizeMatches(rawMatches, task.pairs.length);
  answers.matches = matches;
  total = task.pairs.length;

  const validMatches = matches.filter(({ left, right }) => task.pairs[left].right === task.pairs[right].right);
  correct = new Set(validMatches.map(match => match.left)).size;
}

  if (task.type === 'sequence-build') {
    let sequence = [];
    try { sequence = JSON.parse(formData.get('sequence') || '[]'); } catch (error) {}
    answers.sequence = sequence;
    const values = sequence.map(index => task.tiles[index]);
    total = 1;
    correct = values.length === task.correct.length && values.every((value, index) => value === task.correct[index]) ? 1 : 0;
  }

  if (task.type === 'select') task.fields.forEach(field => {
    const raw = formData.get(field.id), answer = raw === null || raw === '' ? -1 : Number(raw);
    answers[field.id] = answer;
    total++;
    if (answer === field.correct) correct++;
  });

  if (task.type === 'text') task.fields.forEach(field => {
    const answer = alphabetCourseNormalizeText(formData.get(field.id));
    answers[field.id] = answer;
    total++;
    if (answer === field.correct) correct++;
  });

  return { answers, correct, total };
}

// ============ TASK RENDERER ============
function alphabetCourseRenderTask(task, savedAnswer, isLast, context = 'lesson') {
  const savedAnswers = savedAnswer?.answers || {}, disabled = savedAnswer?.checked ? 'disabled' : '';
  let fieldsHTML = '';

  const renderOptions = (className) => `<div class="${className}">${task.options.map((option, index) => `<label class="alphabet-task-option"><input type="radio" name="answer" value="${index}" ${savedAnswers.answer === index ? 'checked' : ''} ${disabled} required><span>${escapeHtml(option)}</span></label>`).join('')}</div>`;

  if (task.type === 'choice') fieldsHTML = renderOptions('alphabet-task-options');
  if (task.type === 'sound-choice') fieldsHTML = renderOptions('alphabet-task-options alphabet-sound-choice-options');
  if (task.type === 'sound-compare') fieldsHTML = renderOptions('alphabet-task-options alphabet-sound-compare-options');
  if (['letter-sound', 'audio-set-choice'].includes(task.type)) fieldsHTML = `<input type="hidden" name="answer" value="${savedAnswers.answer ?? ''}" ${disabled}>`;
  if (task.type === 'syllable-build') fieldsHTML = alphabetCourseRenderSyllableBuilder(task, savedAnswers, disabled, Boolean(savedAnswer?.checked), savedAnswer?.correct === savedAnswer?.total);
  if (task.type === 'matching') fieldsHTML = alphabetCourseRenderMatching(task, savedAnswers, disabled);
  if (task.type === 'missing-letter') fieldsHTML = alphabetCourseRenderMissingLetter(task, savedAnswers, disabled, Boolean(savedAnswer?.checked), savedAnswer?.correct === savedAnswer?.total);
  if (task.type === 'sequence-build') fieldsHTML = alphabetCourseRenderSequenceBuilder(task, savedAnswers, disabled, Boolean(savedAnswer?.checked), savedAnswer?.correct === savedAnswer?.total);
  if (task.type === 'word-tap') fieldsHTML = alphabetCourseRenderWordTap(task, savedAnswers, disabled, Boolean(savedAnswer?.checked), savedAnswer?.correct === savedAnswer?.total);

  if (task.type === 'select') {
    alphabetCourseInstallSelectCloseHandler();
    fieldsHTML = `<div class="alphabet-task-fields">${task.fields.map(field => {
      const index = Number.isInteger(savedAnswers[field.id]) ? savedAnswers[field.id] : -1;
      const label = index >= 0 ? field.options[index] : 'Выбери вариант...';
      return `<div class="alphabet-task-field"><span>${escapeHtml(field.label)}</span><div class="alphabet-custom-select"><input type="hidden" name="${escapeHtml(field.id)}" value="${index >= 0 ? index : ''}" ${disabled}><button type="button" class="alphabet-custom-select-trigger" aria-haspopup="listbox" aria-expanded="false" onclick="alphabetCourseToggleSelect(this)" ${disabled}><span class="alphabet-custom-select-value ${index >= 0 ? 'selected' : 'placeholder'}">${escapeHtml(label)}</span><span class="alphabet-custom-select-arrow"></span></button><div class="alphabet-custom-select-menu" role="listbox">${field.options.map((option, i) => `<button type="button" class="alphabet-custom-select-option ${index === i ? 'selected' : ''}" role="option" aria-selected="${index === i}" data-value="${i}" onclick="alphabetCourseChooseSelect(this)">${escapeHtml(option)}</button>`).join('')}</div></div></div>`;
    }).join('')}</div>`;
  }

  if (task.type === 'text') {
    fieldsHTML = `<div class="alphabet-task-fields">${task.fields.map(field => `<label class="alphabet-task-field"><span class="alphabet-task-word">${escapeHtml(field.label)}</span><input type="text" name="${field.id}" placeholder="Например: 한+국" value="${escapeHtml(savedAnswers[field.id] || '')}" ${disabled}></label>`).join('')}</div>`;
  }

  const isCorrect = Boolean(savedAnswer?.checked && savedAnswer.correct === savedAnswer.total);

  const correctTitles = {
    'choice': 'Верно!',
    'sound-choice': 'Отлично услышано!',
    'sound-compare': 'Звук определён правильно!',
    'letter-sound': 'Именно этот слог!',
    'audio-set-choice': 'Отличное восприятие на слух!',
    'syllable-build': 'Слог собран правильно!',
    'matching': 'Все пары найдены!',
    'missing-letter': 'Слог восстановлен!',
    'sequence-build': 'Слово собрано правильно!',
    'word-tap': 'Нужный слог найден!',
    'select': 'Все ответы верны!',
    'text': 'Ответ верный!'
  };

  const incorrectTitles = {
    'choice': 'Попробуем ещё раз?',
    'sound-choice': 'Послушай ещё раз',
    'sound-compare': 'Обрати внимание на звучание',
    'letter-sound': 'Проверь начальный звук',
    'audio-set-choice': 'Попробуй различить звуки',
    'syllable-build': 'Проверь сочетание букв',
    'matching': 'Некоторые пары не совпали',
    'missing-letter': 'Нужна другая буква',
    'sequence-build': 'Проверь порядок слогов',
    'word-tap': 'Посмотри на правильный слог',
    'select': 'Проверь свои ответы',
    'text': 'Посмотри правильный вариант'
  };

  const feedback = savedAnswer?.checked ? `
    <div class="alphabet-answer-feedback ${isCorrect ? 'is-correct' : 'is-incorrect'}" role="status" aria-live="polite">
      <div class="alphabet-answer-feedback-icon">${isCorrect ? '✓' : '↻'}</div>
      <div class="alphabet-answer-feedback-content">
        <span class="alphabet-answer-feedback-label">${isCorrect ? 'ОТЛИЧНЫЙ РЕЗУЛЬТАТ' : 'РАЗБЕРЁМ ОТВЕТ'}</span>
        <strong>${isCorrect ? correctTitles[task.type] || 'Верно!' : incorrectTitles[task.type] || 'Попробуем ещё раз?'}</strong>
        <p>${escapeHtml(task.explanation || (isCorrect ? 'Ответ принят.' : 'Обрати внимание на правильный вариант.'))}</p>
      </div>
    </div>
  ` : '';

  const submitHandler = context === 'stage' ? 'alphabetCourseSubmitStageTask(event)' : 'alphabetCourseSubmitTask(event)';
  const nextHandler = context === 'stage' ? 'alphabetCourseNextStageTask()' : 'alphabetCourseNextTask()';

  const action = savedAnswer?.checked
    ? `<button type="button" class="alphabet-course-continue" onclick="${nextHandler}">${isLast ? 'Посмотреть результат' : 'Следующее задание'} <span>→</span></button>`
    : `<button type="submit" class="alphabet-course-continue">Проверить ответ <span>→</span></button>`;

  return `<form class="alphabet-task-form" onsubmit="${submitHandler}">${fieldsHTML}${feedback}<div class="alphabet-task-actions">${action}</div></form>`;
}

// ============ KOREAN LAB FEEDBACK SOUNDS ============
function alphabetCoursePlayFeedbackSound(isCorrect) {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    const audio = window.alphabetFeedbackAudioContext || (window.alphabetFeedbackAudioContext = new AudioContextClass());

    const compressor = audio.createDynamicsCompressor();
    compressor.threshold.value = -16;
    compressor.knee.value = 18;
    compressor.ratio.value = 4;
    compressor.attack.value = 0.003;
    compressor.release.value = 0.15;
    compressor.connect(audio.destination);

    const playTone = (frequency, delay, duration, volume, type = 'sine') => {
      const oscillator = audio.createOscillator();
      const filter = audio.createBiquadFilter();
      const gain = audio.createGain();

      const start = audio.currentTime + delay;

      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, start);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(type === 'triangle' ? 3200 : 4200, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      oscillator.connect(filter);
      filter.connect(gain);
      gain.connect(compressor);

      oscillator.start(start);
      oscillator.stop(start + duration + 0.03);
    };

    const play = () => {
      if (isCorrect) {
        // Мягкий двухнотный сигнал подтверждения
        playTone(587.33, 0, 0.12, 0.11, 'sine');
        playTone(783.99, 0.09, 0.17, 0.09, 'sine');
      } else {
        // Мягкий низкий сигнал ошибки
        playTone(392, 0, 0.17, 0.19, 'triangle');
        playTone(311.13, 0.13, 0.22, 0.18, 'sine');
      }
    };

    if (audio.state === 'suspended') {
      audio.resume().then(play).catch(() => {});
    } else {
      play();
    }
  } catch (error) {
    // Звуковые эффекты не должны мешать работе практики.
  }
}

// ============ TASK QUESTION MEDIA ============
function alphabetCourseSelectAudioOption(button) {
  const card = button.closest('.alphabet-task-card'), form = card?.querySelector('.alphabet-task-form'), input = form?.querySelector('input[name="answer"]');
  if (!input || button.disabled) return;
  input.value = button.dataset.index;
  card.querySelectorAll('.alphabet-audio-choice-option').forEach(option => { const selected = option === button; option.classList.toggle('is-selected', selected); option.setAttribute('aria-pressed', String(selected)); });
  alphabetCoursePlayRecordedTaskAudio(button.dataset.audio);
}

function alphabetCourseRenderTaskMedia(task, savedAnswer = null, disabled = false) {
  let media = '';
  const isDisabled = disabled || Boolean(savedAnswer?.checked);
  const selectedAnswer = savedAnswer?.answers?.answer;
  if (task.letter) media += `<div class="alphabet-task-audio"><strong class="alphabet-task-prompt-letter">${escapeHtml(task.letter)}</strong></div>`;
  if (task.audio) media += `<div class="alphabet-task-audio alphabet-audio-single"><span class="alphabet-audio-single-label">ПРОСЛУШАЙ ЗАПИСЬ</span><button type="button" class="alphabet-audio-player" aria-label="Прослушать запись" onclick="alphabetCoursePlayRecordedTaskAudio('${task.audio}')">▶</button></div>`;
  if (task.audioPairs) media += `<div class="alphabet-task-audio alphabet-audio-compare">${task.audioPairs.map((audio, index) => `<button type="button" class="alphabet-audio-compare-card" aria-label="Прослушать запись ${index === 0 ? 'А' : 'Б'}" onclick="alphabetCoursePlayRecordedTaskAudio('${audio}')"><span class="alphabet-audio-compare-letter">${index === 0 ? 'А' : 'Б'}</span><span class="alphabet-audio-compare-play">▶</span><span class="alphabet-audio-compare-label">ЗАПИСЬ</span></button>`).join('')}</div>`;
  const audioOptions = task.audioOptions || task.audioSet;
  if (audioOptions?.length) media += `<div class="alphabet-audio-choice-grid">${audioOptions.map((audio, index) => { const selected = selectedAnswer !== undefined && selectedAnswer !== '' && Number(selectedAnswer) === index; return `<button type="button" class="alphabet-audio-choice-option ${selected ? 'is-selected' : ''}" data-index="${index}" data-audio="${escapeHtml(audio)}" aria-pressed="${selected}" aria-label="Прослушать запись ${index + 1}" onclick="alphabetCourseSelectAudioOption(this)" ${isDisabled ? 'disabled' : ''}><span class="alphabet-audio-choice-number">${String(index + 1).padStart(2, '0')}</span><span class="alphabet-audio-choice-play">▶</span><span class="alphabet-audio-choice-label">ЗАПИСЬ</span></button>`; }).join('')}</div>`;
  return media;
}

function alphabetCourseGetTaskEyebrow(task, current, total) {
  if (['sound-choice', 'sound-compare', 'audio-set-choice'].includes(task.type)) return 'ТРЕНИРОВКА НА СЛУХ';
  if (task.type === 'letter-sound') return 'БУКВА И ЗВУЧАНИЕ';
  if (task.type === 'syllable-build') return 'СОБИРАЕМ СЛОГ';
  if (task.type === 'matching') return 'СОЕДИНЯЕМ ПАРЫ';
  if (task.type === 'missing-letter') return 'ВОССТАНАВЛИВАЕМ СЛОГ';
  if (task.type === 'sequence-build') return 'СОБИРАЕМ СЛОВО';
  if (task.type === 'word-tap') return 'НАХОДИМ СЛОГ В СЛОВЕ';
  if (current === total - 1) return 'ИТОГОВАЯ ПРОВЕРКА';
  return 'ПРАКТИЧЕСКОЕ ЗАДАНИЕ';
}

// ============ PRACTICE PAGE ============
function alphabetCourseRenderPractice(lessonId, mode = 'normal') {
  const app = document.getElementById('app'), lesson = alphabetCourseGetLesson(lessonId), tasks = alphabetCourseGetTasks(lessonId);
  if (!lesson) return alphabetCourseRenderNotFound();
  if (!tasks) return alphabetCourseRenderPlaceholder(lesson);
  alphabetCourseActiveLessonId = Number(lessonId);
  const replay = mode === 'replay', expanded = mode === 'expanded';
  if (replay || expanded) { if (alphabetCourseGetStatus(lessonId) !== 'completed') return alphabetCourseNavigate(`#/alphabet/lesson/${lessonId}/practice`); alphabetCoursePracticeMode = mode; }
  else { if (alphabetCourseGetStatus(lessonId) === 'completed') return alphabetCourseNavigate(`#/alphabet/lesson/${lessonId}/result`); alphabetCoursePracticeMode = 'normal'; alphabetCourseSetStatus(lessonId, 'in_progress'); }
  const practice = alphabetCourseGetActivePracticeData(lessonId), current = Math.min(Math.max(0, practice.current || 0), tasks.length - 1), task = tasks[current], savedAnswer = practice.answers?.[task.id];
  const completedTasks = tasks.filter(item => practice.answers?.[item.id]?.checked).length, percentage = Math.round(completedTasks / tasks.length * 100);
  const exitHref = replay || expanded ? '#/alphabet' : `#/alphabet/lesson/${lessonId}`, exitLabel = replay || expanded ? 'К программе' : 'К презентации', modeLabel = replay ? 'ПОВТОРНЫЙ ТЕСТ' : expanded ? 'ДОПОЛНИТЕЛЬНАЯ ПРАКТИКА' : 'ПРАКТИКА';
  app.innerHTML = `<div class="alphabet-course-page alphabet-lesson-page alphabet-immersive-page alphabet-practice-page"><div class="alphabet-immersive-topbar"><a class="alphabet-immersive-exit" href="${exitHref}"><span>←</span> ${exitLabel}</a><div class="alphabet-immersive-mode"><span></span> ${modeLabel}</div></div><main class="alphabet-immersive-main"><div class="alphabet-practice-progress"><div class="alphabet-practice-progress-top"><span>ЗАДАНИЕ ${String(current + 1).padStart(2, '0')} ИЗ ${tasks.length}</span><strong>${percentage}%</strong></div><div class="alphabet-course-progress-track"><div class="alphabet-course-progress-fill" style="width:${percentage}%"></div></div></div><section class="alphabet-task-card"><div class="alphabet-task-heading"><span class="alphabet-task-number">${String(task.displayNumber ?? task.id).padStart(2, '0')}</span><div><span class="alphabet-course-eyebrow">${alphabetCourseGetTaskEyebrow(task, current, tasks.length)}</span><h2>${escapeHtml(task.title)}</h2></div></div><p class="alphabet-task-description">${escapeHtml(task.description)}</p><div class="alphabet-task-question">${escapeHtml(task.question || '')}${alphabetCourseRenderTaskMedia(task, savedAnswer, Boolean(savedAnswer?.checked))}</div>${alphabetCourseRenderTask(task, savedAnswer, current === tasks.length - 1)}</section></main></div>`;
  if (task.type === 'matching') alphabetCourseUpdateMatchingConnections(app.querySelector('.alphabet-task-form'));
}

// ============ CUSTOM SELECT ============
function alphabetCourseInstallSelectCloseHandler() { if (document.documentElement.dataset.alphabetSelectHandler === 'true') return; document.addEventListener('click', alphabetCourseCloseSelects); document.documentElement.dataset.alphabetSelectHandler = 'true'; }
function alphabetCourseCloseSelects(event) { if (event.target.closest('.alphabet-custom-select')) return; document.querySelectorAll('.alphabet-custom-select.open').forEach(select => { select.classList.remove('open'); select.querySelector('.alphabet-custom-select-trigger')?.setAttribute('aria-expanded', 'false'); }); }
function alphabetCourseToggleSelect(button) { const wrapper = button.closest('.alphabet-custom-select'); if (!wrapper) return; const shouldOpen = !wrapper.classList.contains('open'); document.querySelectorAll('.alphabet-custom-select.open').forEach(select => { select.classList.remove('open'); select.querySelector('.alphabet-custom-select-trigger')?.setAttribute('aria-expanded', 'false'); }); if (shouldOpen) { wrapper.classList.add('open'); button.setAttribute('aria-expanded', 'true'); } }
function alphabetCourseChooseSelect(optionButton) { const wrapper = optionButton.closest('.alphabet-custom-select'); if (!wrapper) return; const hidden = wrapper.querySelector('input[type="hidden"]'), trigger = wrapper.querySelector('.alphabet-custom-select-trigger'), value = trigger?.querySelector('.alphabet-custom-select-value'); if (!hidden || !trigger || !value) return; hidden.value = optionButton.dataset.value; value.textContent = optionButton.textContent.trim(); value.classList.remove('placeholder'); value.classList.add('selected'); wrapper.querySelectorAll('.alphabet-custom-select-option').forEach(option => { const selected = option === optionButton; option.classList.toggle('selected', selected); option.setAttribute('aria-selected', String(selected)); }); wrapper.classList.remove('open'); trigger.setAttribute('aria-expanded', 'false'); }

// ============ ANSWER HANDLING ============
function alphabetCourseSubmitTask(event) {
  event.preventDefault();
  const lessonId = alphabetCourseActiveLessonId, tasks = alphabetCourseGetTasks(lessonId), practice = alphabetCourseGetActivePracticeData(lessonId), current = practice.current || 0, task = tasks?.[current];
  if (!task || practice.answers?.[task.id]?.checked) return;
  const formData = new FormData(event.target);
  if (['choice', 'sound-choice', 'letter-sound', 'sound-compare', 'audio-set-choice'].includes(task.type) && (formData.get('answer') === null || formData.get('answer') === '')) return;
  if (task.type === 'syllable-build' && (!formData.get('consonant') || !formData.get('vowel'))) return;
  if (task.type === 'matching' && JSON.parse(formData.get('matches') || '[]').length !== task.pairs.length) return;
  if (task.type === 'sequence-build' && JSON.parse(formData.get('sequence') || '[]').length !== task.correct.length) return;
  if (task.type === 'missing-letter' && !formData.get('answer')) return;
  if (task.type === 'word-tap' && (formData.get('answer') === null || formData.get('answer') === '')) return;
  const result = alphabetCourseCheckTask(task, event.target);
  alphabetCoursePlayFeedbackSound(result.correct === result.total);
  practice.answers = practice.answers || {};
  practice.answers[task.id] = { ...result, checked: true };
  alphabetCourseSaveActivePracticeData(lessonId, practice);
  alphabetCourseRenderPractice(lessonId, alphabetCoursePracticeMode);
}

function alphabetCourseNextTask() {
  const lessonId = alphabetCourseActiveLessonId, tasks = alphabetCourseGetTasks(lessonId), practice = alphabetCourseGetActivePracticeData(lessonId), current = practice.current || 0, mode = alphabetCoursePracticeMode;
  if (!tasks || !practice.answers?.[tasks[current]?.id]?.checked) return;
  if (current >= tasks.length - 1) { if (mode === 'replay') return alphabetCourseNavigate(`#/alphabet/lesson/${lessonId}/replay-result`); return alphabetCourseCompleteLesson(lessonId); }
  practice.current = current + 1;
  alphabetCourseSaveActivePracticeData(lessonId, practice);
  alphabetCourseRenderPractice(lessonId, mode);
}

// ============ RESULT HELPERS ============
function alphabetCourseGetResult(lessonId, mode = 'normal') {
  const practice = mode === 'replay' ? alphabetCourseGetReplayPracticeData(lessonId) : alphabetCourseGetPracticeData(lessonId), tasks = alphabetCourseGetTasks(lessonId) || [], answers = practice.answers || {};
  let correct = 0, total = 0;
  tasks.forEach(task => { const answer = answers[task.id]; if (!answer?.checked) return; correct += answer.correct || 0; total += answer.total || 0; });
  return { correct, total, completedTasks: tasks.filter(task => answers[task.id]?.checked).length, totalTasks: tasks.length, percentage: total ? Math.round(correct / total * 100) : 0 };
}

// ============ LESSON COMPLETION ============
function alphabetCourseCompleteLesson(lessonId) {
  lessonId = Number(lessonId);
  const tasks = alphabetCourseGetTasks(lessonId) || [], result = alphabetCourseGetResult(lessonId), lesson = alphabetCourseGetLesson(lessonId);
  if (!lesson || !tasks.length || result.completedTasks < tasks.length) return alphabetCourseNavigate(`#/alphabet/lesson/${lessonId}/practice`);
  if (alphabetCourseGetStatus(lessonId) !== 'completed') { Progress.addXP(ALPHABET_LESSON_PREVIEWS[lessonId]?.xp || 10); alphabetCourseSetStatus(lessonId, 'completed', { completedAt: new Date().toISOString(), result }); }
  alphabetCourseNavigate(`#/alphabet/lesson/${lessonId}/result`);
}

// ============ REPLAY RESULT ============
function alphabetCourseRenderReplayResult(lessonId) {
  lessonId = Number(lessonId);
  const lesson = alphabetCourseGetLesson(lessonId), tasks = alphabetCourseGetTasks(lessonId);
  if (!lesson) return alphabetCourseRenderNotFound();
  if (!tasks) return alphabetCourseRenderPlaceholder(lesson);
  const result = alphabetCourseGetResult(lessonId, 'replay');
  if (result.completedTasks < tasks.length) return alphabetCourseNavigate(`#/alphabet/lesson/${lessonId}/replay`);
  const app = document.getElementById('app'), percentage = result.percentage, success = percentage >= 80;
  app.innerHTML = `<div class="alphabet-course-page alphabet-result-page"><div class="alphabet-result-card"><div class="alphabet-result-icon">${success ? '✦' : '↻'}</div><span class="alphabet-course-eyebrow">ПОВТОРНЫЙ ТЕСТ · УРОК ${String(lessonId).padStart(2, '0')}</span><h1>${success ? 'Отличная работа!' : 'Есть что повторить'}</h1><p>${success ? 'Повторная проверка пройдена отлично.' : 'Повтори материал и попробуй ещё раз.'}</p><div class="alphabet-result-score"><strong>${result.correct} / ${result.total}</strong><span>ПРАВИЛЬНЫХ ОТВЕТОВ</span></div><div class="alphabet-result-progress"><div style="width:${percentage}%"></div></div><div class="alphabet-result-details"><div><strong>${percentage}%</strong><span>ТОЧНОСТЬ</span></div><div><strong>${result.correct}</strong><span>ПРАВИЛЬНЫХ</span></div><div><strong>${result.completedTasks}/${result.totalTasks}</strong><span>ЗАДАНИЙ</span></div></div><div class="alphabet-result-actions"><button type="button" class="alphabet-course-continue" onclick="alphabetCourseStartReplay(${lessonId})">Повторить тест <span>↻</span></button><a class="alphabet-result-back" href="#/alphabet">К программе</a></div></div></div>`;
}

// ============ LESSON RESULT ============
function alphabetCourseRenderResult(lessonId) {
  lessonId = Number(lessonId);
  const lesson = alphabetCourseGetLesson(lessonId), tasks = alphabetCourseGetTasks(lessonId);
  if (!lesson) return alphabetCourseRenderNotFound();
  if (!tasks) return alphabetCourseRenderPlaceholder(lesson);
  const result = alphabetCourseGetResult(lessonId);
  if (result.completedTasks < tasks.length) { if (alphabetCourseGetStatus(lessonId) === 'completed') return alphabetCourseStartExpandedPractice(lessonId); return alphabetCourseNavigate(`#/alphabet/lesson/${lessonId}/practice`); }

  const app = document.getElementById('app'), xp = ALPHABET_LESSON_PREVIEWS[lessonId]?.xp || 10, nextLesson = alphabetCourseGetLesson(lessonId + 1), percentage = result.percentage, success = percentage >= 80;

  app.innerHTML = `<div class="alphabet-course-page alphabet-result-page">
    <div class="alphabet-result-card">
      <div class="alphabet-result-icon">${success ? '✦' : '✓'}</div>
      <span class="alphabet-course-eyebrow">УРОК ${String(lessonId).padStart(2, '0')} · ЗАВЕРШЁН</span>
      <h1>${success ? 'Отличная работа!' : 'Урок завершён!'}</h1>
      <p>${escapeHtml(lesson.title)} — ${success ? 'задания выполнены отлично.' : 'результаты сохранены. Продолжай тренироваться!'}</p>
      <div class="alphabet-result-score">
        <strong>${result.correct} / ${result.total}</strong>
        <span>ПРАВИЛЬНЫХ ОТВЕТОВ</span>
      </div>
      <div class="alphabet-result-progress">
        <div style="width:${percentage}%"></div>
      </div>
      <div class="alphabet-result-details">
        <div><strong>${percentage}%</strong><span>ТОЧНОСТЬ</span></div>
        <div><strong>${result.correct}</strong><span>ПРАВИЛЬНЫХ</span></div>
        <div><strong>${result.completedTasks}/${result.totalTasks}</strong><span>ЗАДАНИЙ</span></div>
      </div>
      <div class="alphabet-result-xp">✦ +${xp} XP</div>
      <div class="alphabet-result-actions">
        <button type="button" class="alphabet-course-continue" onclick="alphabetCourseStartReplay(${lessonId})">Повторить тест без XP <span>↻</span></button>
        ${nextLesson ? `<a class="alphabet-result-back" href="#/alphabet/lesson/${nextLesson.id}/preview">Следующий урок →</a>` : ''}
        <a class="alphabet-result-back" href="#/alphabet">Вернуться к программе</a>
      </div>
    </div>
  </div>`;
}