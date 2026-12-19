// ============ VIEWS ============
function viewHome() {
  const app = document.getElementById('app');

  const s = computeStats('all');
  const nextId = nextLessonId('all');
  const nextLesson = window.LESSONS?.[nextId];

  const nextHref = nextId
    ? (lessonHasRealWords(nextId) && !Progress.isPackStudied('lesson:' + nextId)
        ? `#/vocab-study/lesson/${nextId}`
        : `#/lesson/${nextId}`)
    : '#/course';

      // Рассчитываем уровень и прогресс XP
  const totalXP = Progress.getXP();

  let currentLevel = 1;
  let xpIntoLevel = totalXP;
  let xpForNextLevel = 110;

  while (xpIntoLevel >= xpForNextLevel && currentLevel < 100) {
    xpIntoLevel -= xpForNextLevel;
    currentLevel++;
    xpForNextLevel = 100 + currentLevel * 10;
  }

  const xpPercent = currentLevel >= 100
    ? 100
    : Math.round((xpIntoLevel / xpForNextLevel) * 100);

  app.innerHTML = `

    <!-- Профиль и опыт -->
    <section class="home-topbar">
      <div class="home-profile">

        <div class="home-profile-avatar">👤</div>

        <div class="home-profile-info">
          <h2>Мой профиль</h2>
          <div class="home-profile-level">
            ⭐ Уровень ${currentLevel}
          </div>
        </div>

        <div class="home-xp">

          <div class="home-xp-label">
            Опыт: ${xpIntoLevel} / ${xpForNextLevel} XP
          </div>

          <div class="home-xp-bar">
            <div
              class="home-xp-fill"
              style="width: ${xpPercent}%"
            ></div>
          </div>

        </div>

      </div>
    </section>


    <!-- Продолжить обучение и Пёри -->
    <section class="home-hero-layout">

      <div class="home-continue">
        <div class="home-continue-content">

          <span class="home-section-label">ТВОЁ ОБУЧЕНИЕ</span>

          <h1>Продолжить обучение</h1>

          <p>
            ${nextLesson ? nextLesson.title : 'Все уроки пройдены!'}
          </p>

          <a href="${nextHref}" class="home-continue-link">
            Продолжить →
          </a>

        </div>
      </div>


      <div class="home-byeori-hero">
        <div class="home-byeori-placeholder">
          Место для Пёри
        </div>
      </div>

    </section>


    <!-- Учебные разделы -->
    <section class="home-sections">

      <div class="home-section-heading">
        <span class="home-section-label">ИЗУЧАЙ КОРЕЙСКИЙ</span>
        <h2>Мои разделы</h2>
      </div>

      <div class="home-section-grid">

        <a href="#/course" class="home-section-card">
          Корейский с нуля
        </a>

        <a href="#/alphabet" class="home-section-card">
          Алфавит
        </a>

        <a href="#/grammar" class="home-section-card">
          Грамматика
        </a>

        <a href="#/dictionary" class="home-section-card">
          Словарь
        </a>

        <a href="#/practice" class="home-section-card">
          Практика
        </a>

        <a href="#/practice" class="home-section-card">
          Аудирование
        </a>

        <a href="#/progress" class="home-section-card">
          Статистика
        </a>

        <a href="#/progress" class="home-section-card">
          Достижения
        </a>

      </div>

    </section>


    <!-- Музыкальная карточка -->
    <section class="home-music">

      <div class="home-music-byeori">
        Место для Пёри с наушниками
      </div>

      <div class="home-music-quote">
        <h2>Небольшой шаг каждый день — большой путь к мечте.</h2>
        <p>Ты обязательно справишься!</p>
      </div>

    </section>

  `;

    renderRightRail();

  // Растягиваем музыкальную карточку на две колонки
  const musicCard = app.querySelector('.home-music');
  const shell = document.querySelector('.app-shell');

  if (musicCard && shell) {
    shell.appendChild(musicCard);
  }
}