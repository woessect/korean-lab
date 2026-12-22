// ============ УРОК И СОДЕРЖАНИЕ УРОКА СПРАВА ============
function viewLesson(lessonId) {
  window.activeLessonId = lessonId;
  window.lessonExitState ||= {};
  window.lessonExitState[lessonId] ??= false;

  // Собираем корейские фразы для предварительной загрузки
const preloadTexts = [];

const lessonForPreload = window.LESSONS?.[lessonId];

if (lessonForPreload) {
  lessonForPreload.steps?.forEach(step => {
    if (step.type === 'vocab') {
      step.words?.forEach(wid => {
        const word = window.VOCABULARY?.[wid];
        if (word?.ko && !word.isLetter) preloadTexts.push(word.ko);
      });
    }

    if (step.type === 'grammar') {
      step.examples?.forEach(ex => {
        if (ex.ko) preloadTexts.push(ex.ko);
      });
    }

    if (step.type === 'explain' && step.content) {
      const temp = document.createElement('div');
      temp.innerHTML = step.content;

      temp.querySelectorAll('[data-speak]').forEach(btn => {
        if (btn.dataset.speak) preloadTexts.push(btn.dataset.speak);
      });
    }
  });

  // Запускаем загрузку в фоне, не задерживая открытие урока
  preloadSpeechTexts(preloadTexts);
}

  const app = document.getElementById('app');
  const lesson = window.LESSONS?.[lessonId];

  if (!lesson) {
    app.innerHTML = '<p>Урок не найден. <a href="#/course">К списку уроков</a></p>';
    renderRightRail();
    return;
  }

  const hasWords = lessonHasRealWords(lessonId);
  const romAllowed = showRomaja();
  const quizCount = buildLessonQuizQuestions(lesson).length;
  const levelLabel = getLessonLevelLabel(lessonId);

  app.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
      <a href="#/course" style="color:var(--text-muted);text-decoration:none;">← Все уроки</a>
      ${hasWords ? `
        <a class="btn ghost" href="#/vocab-study/lesson/${lessonId}"
           onclick="window.forceVocabReview = true;"
           style="padding:6px 12px;font-size:.85rem;">
          🗂 ${Progress.isPackStudied('lesson:' + lessonId) ? 'Повторить слова урока' : 'Изучить слова урока'}
        </a>` : ''}
    </div>

    <div style="display:flex;align-items:center;gap:10px;margin-top:8px;flex-wrap:wrap;">
      <h1 style="margin:0;">${lesson.title}</h1>
      ${levelLabel ? `<span class="badge">${levelLabel}</span>` : ''}
    </div>

    <p style="color:var(--text-muted);margin:8px 0 16px;">${lesson.description || ''}</p>
    <div id="content"></div>`;

  const content = document.getElementById('content');

  const usageLabels = {
    polite: 'Вежливое',
    informal: 'Неформальное',
    colloquial: 'Разговорное',
    rude: 'Грубое'
  };

  lesson.steps.forEach((step, sIdx) => {
    if (step.type === 'practice') return;

    const card = document.createElement('div');
    card.className = 'card';
    card.id = 'lesson-sec-' + sIdx;

    if (step.type === 'explain') {
      card.innerHTML = `<h3>${step.title || ''}</h3><div>${step.content}</div>`;

    } else if (step.type === 'alphabet') {
      card.innerHTML = `
        <h3>Весь алфавит хангыля (40 символов)</h3>
        <p style="color:var(--text-muted);margin-bottom:12px;">Нажми на букву, чтобы услышать произношение.</p>
        ${renderAlphabetOverview()}`;

    } else if (step.type === 'vocab') {
      card.innerHTML = '<h3>Буквы и слова</h3>';

      const grid = document.createElement('div');
      grid.className = 'vocab-grid';

      step.words.forEach(wid => {
        const w = window.VOCABULARY[wid];
        if (!w) return;

        const fc = document.createElement('div');
        fc.className = 'flip-card';

        const usageBadge = usageLabels[w.usage]
          ? `<div class="usage-badge usage-${w.usage}">${usageLabels[w.usage]}</div>`
          : '';

        fc.innerHTML = `
          <div class="flip-card-inner">
            <div class="flip-card-front">
              <button class="speak-btn" data-audio
                style="position:absolute;top:6px;right:6px;margin:0;">🔊</button>
              <div class="korean">${w.ko}</div>
              ${usageBadge}
            </div>
            <div class="flip-card-back">
              <div>${w.ru}</div>
              ${w.name ? `<div style="font-size:.78rem;opacity:.85;margin-top:4px;">${w.name}</div>` : ''}
            </div>
          </div>`;

        fc.onclick = e => {
          if (e.target.closest('[data-audio]')) {
            e.stopPropagation();
            speak(w.ko);
            return;
          }

          fc.classList.toggle('flipped');
          if (!w.isLetter) Progress.markWordLearned(wid);
        };

        grid.appendChild(fc);
      });

      const hint = document.createElement('p');
      hint.className = 'transcription-hint';
      hint.style.marginTop = '10px';
      hint.textContent = 'Нажми на карточку — перевернётся перевод/смысл. Буквы алфавита не попадают в словарь.';

      card.append(grid, hint);

    } else if (step.type === 'grammar') {
      card.innerHTML = `<h3>${step.title}</h3>`;

      const box = document.createElement('div');
      box.className = 'grammar-box';
      box.innerHTML = step.content;
      card.appendChild(box);

      (step.examples || []).forEach(ex => {
        const example = document.createElement('div');
        example.className = 'example';

        example.innerHTML = `
          <div class="ko">${ex.ko} <button class="speak-btn" data-audio>🔊</button></div>
          ${romAllowed && ex.rom ? `<div class="rom">${ex.rom}</div>` : ''}
          <div class="ru">${ex.ru}</div>`;

        example.querySelector('[data-audio]').onclick = () => speak(ex.ko);
        card.appendChild(example);
      });
    }

    card.querySelectorAll('[data-speak]').forEach(btn => {
      btn.onclick = () => speak(btn.dataset.speak);
    });

    content.appendChild(card);
  });

  if (quizCount > 0) {
    const quizCard = document.createElement('div');
    quizCard.className = 'card';
    quizCard.id = 'lesson-quiz-card';

    quizCard.innerHTML = `
      <h3>Проверка по уроку</h3>
      <p style="color:var(--text-muted);margin-bottom:14px;">
        Тест открывается в отдельном окне по одному вопросу на экран (как в практике). После завершения урок засчитается как пройденный.
      </p>
      <a class="btn" href="#/lesson-quiz/${lessonId}">→ Перейти к проверке (${quizCount} вопр.)</a>`;

    content.appendChild(quizCard);
  } else {
    const btn = document.createElement('button');
    btn.className = 'btn';
    btn.textContent = '✓ Завершить урок';

    btn.onclick = () => {
      Progress.markLessonComplete(lessonId);
      lessonRealWordIds(lessonId).forEach(w => Progress.markWordLearned(w));
      location.hash = '#/course';
    };

    content.appendChild(btn);
  }

  renderLessonRightRail(lesson, lessonId);
}

// ============ СОДЕРЖАНИЕ УРОКА ============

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
      explainItems.push({
        title: step.title || 'Объяснение',
        sub: stripHtml(step.content).slice(0, 54),
        sid
      });

    } else if (step.type === 'alphabet') {
      explainItems.push({
        title: 'Таблица алфавита (40 символов)',
        sub: 'Все буквы с озвучкой',
        sid
      });

    } else if (step.type === 'grammar') {
      grammarItems.push({
        title: step.title || 'Грамматика',
        sub: stripHtml(step.content).slice(0, 54),
        sid
      });

    } else if (step.type === 'vocab' && Array.isArray(step.words)) {
      step.words.forEach(wid => {
        const w = window.VOCABULARY[wid];
        if (w) vocabItems.push({
          ko: w.ko,
          ru: w.ru,
          isLetter: !!w.isLetter,
          sid
        });
      });

    } else if (step.type === 'trace') {
      traceItems.push({
        title: step.question || 'Пропись',
        letters: step.letters || [],
        sid
      });

    } else if (step.type === 'practice' && Array.isArray(step.exercises)) {
      step.exercises.forEach(ex => {
        if (ex.type !== 'trace') practiceCount++;
      });
    }
  });

  const sections = [];

  if (grammarItems.length) {
    sections.push({
      id: 'grammar',
      title: 'Грамматика',
      count: grammarItems.length,
      items: grammarItems,
      open: tocOpenState[lessonId + ':grammar'] ?? true
    });
  }

  if (explainItems.length) {
    sections.push({
      id: 'explain',
      title: 'Теория',
      count: explainItems.length,
      items: explainItems,
      open: tocOpenState[lessonId + ':explain'] ?? true
    });
  }

  if (vocabItems.length) {
    sections.push({
      id: 'vocab',
      title: 'Лексика',
      count: vocabItems.length,
      items: vocabItems,
      open: tocOpenState[lessonId + ':vocab'] ?? (vocabItems.length <= 10)
    });
  }

  if (traceItems.length) {
    sections.push({
      id: 'trace',
      title: 'Прописи',
      count: traceItems.reduce((sum, item) => sum + item.letters.length, 0),
      items: traceItems,
      open: tocOpenState[lessonId + ':trace'] ?? true
    });
  }

  if (practiceCount > 0) {
    sections.push({
      id: 'practice',
      title: 'Практика',
      count: practiceCount,
      locked: true,
      open: tocOpenState[lessonId + ':practice'] ?? true
    });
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
      return sec.items.map(item => `
        <div class="toc-item" data-scroll="${item.sid}">
          <span class="toc-item-main">${item.ko}</span>
          <span class="toc-item-sub">${item.ru}</span>
        </div>`).join('');
    }

    if (sec.id === 'trace') {
      return sec.items.map(item => `
        <div class="toc-item" data-scroll="${item.sid}">
          <span class="toc-item-main">${item.title}</span>
          <span class="toc-item-sub">${item.letters.join(' ')}</span>
        </div>`).join('');
    }

    return sec.items.map(item => `
      <div class="toc-item" data-scroll="${item.sid}">
        <span class="toc-item-main">${item.title}</span>
        ${item.sub ? `<span class="toc-item-sub">${item.sub}</span>` : ''}
      </div>`).join('');
  }

  rail.innerHTML = `
    <div class="promo-card toc-card">
      <div class="toc-head">
        <div>
          <h4 style="margin-bottom:2px;">Содержание урока</h4>
          <div style="font-size:.82rem;color:var(--text-muted);">${levelLabel ? levelLabel + ' · ' : ''}${lesson.title}</div>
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
            <div class="toc-list">${renderTocItems(sec)}</div>
          </div>`).join('')}
      </div>

      ${practiceCount > 0 ? `<a class="btn" href="#/lesson-quiz/${lessonId}" style="width:100%;margin-top:12px;">📝 Перейти к проверке →</a>` : ''}
    </div>`;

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
      const target = document.getElementById(item.dataset.scroll);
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

// ============ ПРОВЕРКА ПО УРОКУ ============

function viewLessonQuiz(lessonId) {
  window.activeLessonId = lessonId;

  const app = document.getElementById('app');
  const lesson = window.LESSONS?.[lessonId];

  if (!lesson) {
    app.innerHTML = '<p>Урок не найден. <a href="#/course">К списку уроков</a></p>';
    return;
  }

  const questions = buildLessonQuizQuestions(lesson);

  if (!questions.length) {
    Progress.markLessonComplete(lessonId);
    app.innerHTML = `
      <div class="card">
        <p>В этом уроке нет тестовых вопросов — урок засчитан.</p>
        <a class="btn" href="#/course">К урокам</a>
      </div>`;
    renderRightRail();
    return;
  }

  app.innerHTML = '<div id="lesson-quiz-stage"></div>';

  runQuizWizard({
    container: document.getElementById('lesson-quiz-stage'),
    questions,
    title: `Проверка: ${lesson.title}`,
    subtitle: `${questions.length} вопр. · после завершения урок будет засчитан`,
    backHref: `#/lesson/${lessonId}`,
    lessonId,
    lessonQuiz: true,

    onFinish: (correct, total) => {
      Progress.markLessonComplete(lessonId);
      lessonRealWordIds(lessonId).forEach(w => Progress.markWordLearned(w));
      questions.forEach(q => {
        if (q._exId) Progress.markExerciseComplete(q._exId);
      });
      recordSessionStats('lesson_quiz', correct, total);
    }
  });
}