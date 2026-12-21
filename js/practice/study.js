// ============ ТРЕНАЖЁР ПЕРЕД УРОКОМ ============
function renderVocabStudyWizard(packId) {
  const app = document.getElementById('app');
  const forceVocabReview = window.forceVocabReview === true;
  window.forceVocabReview = false;

  if (packId.startsWith('lesson/')) {
    packId = 'lesson:' + packId.slice(7);
  }

  const isLessonPack = packId.startsWith('lesson:');
  const lessonId = isLessonPack ? packId.slice(7) : null;
  const lessonObj = lessonId ? window.LESSONS?.[lessonId] : null;

  const levels = window.CURRICULUM.levels;
  const levelIndex = isLessonPack
    ? levels.findIndex(level => level.blocks.some(block => block.lessons.includes(lessonId)))
    : -1;

  const words = getPracticeWords(packId);

  if (isLessonPack && !words.length) {
    window.location.hash = `#/lesson/${lessonId}`;
    return;
  }

  if (!words.length) {
    app.innerHTML = `
      <div class="card">
        <p>В этом наборе пока нет слов.</p>
        <a class="btn" href="#/dictionary">К словарю</a>
      </div>`;
    return;
  }

  const st = Progress.get();
  let packTitle = 'Изучение слов';

  if (isLessonPack) {
    packTitle = lessonObj
      ? `Слова к уроку: ${levelIndex >= 0 ? levelIndex + 1 + '급 · ' : ''}${lessonObj.title}`
      : 'Изучение слов';
  } else if (packId === 'custom') {
    packTitle = 'Мои слова';
  } else if (packId === 'custom_unassigned') {
    packTitle = 'Мои слова (без набора)';
  } else if (packId.startsWith('custompack:')) {
    const pid = packId.slice(11);
    const pack = (st.customPacks || []).find(item => item.id === pid);
    packTitle = pack ? `Набор слов: ${pack.title}` : 'Набор слов';
  } else if (packId === 'all') {
    packTitle = 'Все слова курса';
  }

  const backHref = isLessonPack ? '#/course' : '#/dictionary';

  app.innerHTML = `
    <div style="margin-bottom:10px;">
      <a href="${backHref}" style="color:var(--text-muted);font-size:.9rem;">← Назад</a>
    </div>
    <h1>${packTitle}</h1>
    <div class="study-step-bar">
      <span class="study-step active" id="st-1">1. Карточки</span>
      <span>→</span>
      <span class="study-step" id="st-2">2. Проверка</span>
    </div>
    <div id="study-stage"></div>`;

  const stage = document.getElementById('study-stage');

  stage.innerHTML = `
    <div class="card">
      <p style="color:var(--text-muted);margin-bottom:14px;">
        Нажимай на карточку, чтобы перевернуть перевод.
        Когда запомнишь — переходи к проверке.
      </p>
      <div class="vocab-grid" id="cards-grid"></div>
      <div style="margin-top:18px;display:flex;gap:10px;flex-wrap:wrap;">
        <button class="btn" id="to-test-btn">Я запомнил(а) → К проверке</button>
      </div>
    </div>`;

  const grid = document.getElementById('cards-grid');

  const usageLabels = {
    polite: 'Вежливое',
    informal: 'Неформальное',
    colloquial: 'Разговорное',
    rude: 'Грубое'
  };

  words.forEach(word => {
    const card = document.createElement('div');
    card.className = 'flip-card';

    const usageBadge = usageLabels[word.usage]
      ? `<div class="usage-badge usage-${word.usage}">${usageLabels[word.usage]}</div>`
      : '';

    card.innerHTML = `
      <div class="flip-card-inner">
        <div class="flip-card-front">
          <div class="korean">${word.ko}</div>
          ${window.showRomaja() && word.rom
            ? `<div class="transcription-hint">${word.rom}</div>`
            : ''}
          ${usageBadge}
        </div>
        <div class="flip-card-back">
          <div>${word.ru}</div>
        </div>
      </div>`;

    card.onclick = () => card.classList.toggle('flipped');
    grid.appendChild(card);
  });

  document.getElementById('to-test-btn').onclick = () => {
    document.getElementById('st-1').classList.remove('active');
    document.getElementById('st-2').classList.add('active');

    const questions = buildQuestionQueue(words, null);

    runQuizWizard({
      container: stage,
      questions,
      title: `${packTitle} — проверка`,
      backHref,
      lessonId,
      mode: 'vocab',
      hideBack: true,
      hideTitle: true,

      onFinish: (correct, total) => {
        const passed = total > 0 && correct / total >= 0.8;

        if (passed) {
          words.forEach(word => {
            if (word.id) Progress.markWordLearned(word.id);
          });

          Progress.markPackStudied(packId);
        }

        window.recordSessionStats('vocab', correct, total);
      }
    });
  };

  if (typeof window.renderRightRail === 'function') {
    window.renderRightRail();
  }
}