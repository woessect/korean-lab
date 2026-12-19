// ============ VIEWS ============
function viewHome() {
  const app = document.getElementById('app');
  const s = computeStats('all');
  const nextId = nextLessonId('all');
  const nextLesson = window.LESSONS?.[nextId];
  const realEntries = getAllRealWordEntries();
  const dailyWord = realEntries[0] || {
    ko: '안녕하세요',
    ru: 'здравствуйте'
  };

  const nextHref = nextId
    ? (lessonHasRealWords(nextId) && !Progress.isPackStudied('lesson:' + nextId)
        ? `#/vocab-study/lesson/${nextId}`
        : `#/lesson/${nextId}`)
    : '#/course';

  app.innerHTML = `

    <div class="home-header">
      <div>
        <div class="home-eyebrow">KOREAN LAB</div>
        <h1>Добро пожаловать!</h1>
        <p>Твоё путешествие в мир корейского языка начинается здесь.</p>
      </div>
    </div>

    <section class="home-learning">

      <div class="home-learning-content">
        <span class="home-section-label">ТВОЁ ОБУЧЕНИЕ</span>

        <h2>Продолжим заниматься?</h2>

        <p class="home-next-lesson">
          ${nextLesson ? nextLesson.title : 'Все уроки пройдены!'}
        </p>

        <a class="home-continue-link" href="${nextHref}">
          ${nextLesson ? 'Продолжить обучение' : 'Посмотреть курсы'}
          <span>→</span>
        </a>
      </div>

      <div class="home-learning-stats">

        <div class="home-stat">
          <span class="home-stat-value">
            ${s.doneLessons}/${s.totalLessons}
          </span>
          <span class="home-stat-label">Завершено уроков</span>
        </div>

        <div class="home-stat">
          <span class="home-stat-value">
            ${s.doneWords}/${s.totalWords}
          </span>
          <span class="home-stat-label">Изучено слов</span>
        </div>

        <div class="home-stat">
          <span class="home-stat-value">
            ${s.overallPct}%
          </span>
          <span class="home-stat-label">Общий прогресс</span>
        </div>

      </div>

    </section>

    <section class="home-sections">

      <div class="home-section-heading">
        <div>
          <span class="home-section-label">ИЗУЧАЙ КОРЕЙСКИЙ</span>
          <h2>Мои разделы</h2>
        </div>
      </div>

      <div class="home-section-grid">

        <a class="home-section-card" href="#/course">
          <span class="home-card-number">01</span>
          <h3>Уроки</h3>
          <p>Изучай корейский шаг за шагом</p>
          <span class="home-card-arrow">→</span>
        </a>

        <a class="home-section-card" href="#/practice">
          <span class="home-card-number">02</span>
          <h3>Практика слов</h3>
          <p>Закрепляй новые слова и выражения</p>
          <span class="home-card-arrow">→</span>
        </a>

        <a class="home-section-card" href="#/grammar">
          <span class="home-card-number">03</span>
          <h3>Грамматика</h3>
          <p>Разбирай правила и примеры</p>
          <span class="home-card-arrow">→</span>
        </a>

        <a class="home-section-card" href="#/dictionary">
          <span class="home-card-number">04</span>
          <h3>Мой словарь</h3>
          <p>Собирай и повторяй изученные слова</p>
          <span class="home-card-arrow">→</span>
        </a>

      </div>

    </section>

    <section class="home-word-section">

      <div>
        <span class="home-section-label">КАЖДЫЙ ДЕНЬ НОВОЕ</span>
        <h2>Слово дня</h2>
      </div>

      <div class="home-word-content">
        <div>
          <div class="home-word-korean">${dailyWord.ko}</div>

          ${showRomaja() && dailyWord.rom
            ? `<div class="transcription-hint">${dailyWord.rom}</div>`
            : ''}

          <div class="home-word-translation">${dailyWord.ru}</div>
        </div>

        <button class="home-word-audio" id="speak-daily" type="button">
          Произнести
        </button>
      </div>

    </section>

  `;

  document.getElementById('speak-daily').onclick = () => {
    speak(dailyWord.ko);
  };

  renderRightRail();
}