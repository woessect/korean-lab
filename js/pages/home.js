// ============ VIEWS ============
function viewHome() {
  const app = document.getElementById('app');
  
    const nextId = nextLessonId('all');

  const nextHref = nextId
    ? lessonHasRealWords(nextId) && !Progress.isPackStudied('lesson:' + nextId)
      ? `#/vocab-study/lesson/${nextId}`
      : `#/lesson/${nextId}`
    : '#/course';

  // Рассчитываем уровень и прогресс XP
  const totalXP = Progress.getXP();
  let currentLevel = 1, xpIntoLevel = totalXP, xpForNextLevel = 110;

  while (xpIntoLevel >= xpForNextLevel && currentLevel < 100) {
    xpIntoLevel -= xpForNextLevel;
    currentLevel++;
    xpForNextLevel = 100 + currentLevel * 10;
  }

  const xpPercent = currentLevel >= 100
    ? 100
    : Math.round(xpIntoLevel / xpForNextLevel * 100);

  app.innerHTML = `
    <!-- Профиль и уровень -->
    <div class="home-topbar-row">
    <section class="home-topbar">
      <div class="home-profile">
        <div class="home-profile-avatar">
          <span class="home-avatar-person">👤</span>
        </div>

        <div class="home-profile-name">
          <span>Гость</span>
          <span class="home-profile-arrow">⌄</span>
        </div>

        <div class="home-level-capsule">
          <div class="home-level-badge">
            <img src="images/icon-rank-star.png" class="home-rank-star" alt="">
            <span>Уровень ${currentLevel}</span>
            <span class="home-rank-name">Стажёр</span>
          </div>

          <div class="home-xp-bar">
            <div class="home-xp-fill" style="width:${xpPercent}%"></div>
          </div>

          <div class="home-xp-value">
            ${xpIntoLevel} / ${xpForNextLevel} XP
          </div>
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

    <!-- Продолжить обучение и Пёри -->
    <section class="home-hero-layout">
      <div class="home-continue">
        <div class="home-continue-content">
          <h1>안녕하세요!</h1>
          <p>Готов(а) продолжить изучение корейского языка?</p>

          <a href="${nextHref}" class="home-continue-link">
            <img src="images/icon-play.png" class="continue-icon-play" alt="">
            <span>Продолжить обучение</span>
            <img src="images/icon-arrow-right.png" class="continue-icon-arrow" alt="">
          </a>
        </div>
      </div>

      <div class="home-byeori-hero">
        <!-- Башня Намсан -->
        <img src="images/byeori-bg-light.png" class="home-namsan-tower home-namsan-light" alt="">
        <img src="images/byeori-bg-dark.png" class="home-namsan-tower home-namsan-dark" alt="">

        <!-- Второе облако — позади Пёри -->
        <img src="images/byeori-cloud-home-light2.png" class="home-cloud home-cloud-back home-cloud-light" alt="">
        <img src="images/byeori-cloud-home-dark2.png" class="home-cloud home-cloud-back home-cloud-dark" alt="">

        <!-- Облако -->
        <img src="images/byeori-cloud-home-light.png" class="home-cloud home-cloud-light" alt="">
        <img src="images/byeori-cloud-home-dark.png" class="home-cloud home-cloud-dark" alt="">

        <!-- Пёри -->
        <img src="images/byeori-home.png" class="home-byeori-character" alt="별이">
      </div>
    </section>

    <!-- Учебные разделы -->
    <div class="home-lower-area">
      <section class="home-sections">
        <div class="home-section-heading">
          <h2>
            <img src="images/icon-section-star.png" alt="">
            <span>Разделы обучения</span>
          </h2>

          <span class="home-section-all">
            Все разделы
            <img src="images/icon-arrow-right.png" alt="">
          </span>
        </div>

        <div class="home-section-grid">
          <a href="#/course" class="home-section-card">
            <div class="home-section-image">
              <img src="images/icon-section-beginner.png" alt="">
            </div>
            <h3>Корейский с нуля</h3>
          </a>

          <a href="#/alphabet" class="home-section-card">
            <div class="home-section-image">
              <img src="images/icon-section-alphabet.png" alt="">
            </div>
            <h3>Алфавит</h3>
          </a>

          <a href="#/grammar" class="home-section-card">
            <div class="home-section-image">
              <img src="images/icon-section-grammar.png" alt="">
            </div>
            <h3>Грамматика</h3>
          </a>

          <a href="#/dictionary" class="home-section-card">
            <div class="home-section-image">
              <img src="images/icon-section-vocabulary.png" alt="">
            </div>
            <h3>Словарь</h3>
          </a>

          <a href="#/practice" class="home-section-card">
            <div class="home-section-image">
              <img src="images/icon-section-practice.png" alt="">
            </div>
            <h3>Практика</h3>
          </a>

          <a href="#/practice" class="home-section-card">
            <div class="home-section-image">
              <img src="images/icon-section-listening.png" alt="">
            </div>
            <h3>Аудирование</h3>
          </a>

          <a href="#/progress" class="home-section-card">
            <div class="home-section-image">
              <img src="images/icon-section-statistics.png" alt="">
            </div>
            <h3>Статистика</h3>
          </a>

          <a href="#/progress" class="home-section-card">
            <div class="home-section-image">
              <img src="images/icon-section-achievements.png" alt="">
            </div>
            <h3>Достижения</h3>
          </a>
        </div>
      </section>

      <!-- Музыкальная карточка -->
      <section class="home-music">
        <div class="home-music-byeori">
          <img src="images/home-music-byeori.png" alt="">
        </div>

        <div class="home-music-quote">
          <h2>Учись, играй<br>и достигай новых вершин! 💜</h2>
        </div>
      </section>
    </div>
  `;

  renderRightRail();
}