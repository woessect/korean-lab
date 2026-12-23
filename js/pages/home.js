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

  // Данные для правой колонки главной
  const homeStats = computeStats('all');

  const homeProgress = homeStats.overallPct;
  const homeLessonPercent = homeStats.totalLessons
    ? Math.round(homeStats.doneLessons / homeStats.totalLessons * 100)
    : 0;

  const homeWordPercent = homeStats.totalWords
    ? Math.round(homeStats.doneWords / homeStats.totalWords * 100)
    : 0;

  app.innerHTML = `
    <!-- Профиль и уровень -->
    <div class="home-topbar-row home-page-topbar-row">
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

    <div class="home-dashboard-layout">
  <div class="home-main-column">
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

        <!-- Нижняя часть главной -->
    <div class="home-lower-area">

      <div class="home-left-column">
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
              <div class="home-section-image"><img src="images/icon-section-beginner.png" alt=""></div>
              <h3>Корейский с нуля</h3>
            </a>

            <a href="#/alphabet" class="home-section-card">
              <div class="home-section-image"><img src="images/icon-section-alphabet.png" alt=""></div>
              <h3>Алфавит</h3>
            </a>

            <a href="#/grammar" class="home-section-card">
              <div class="home-section-image"><img src="images/icon-section-grammar.png" alt=""></div>
              <h3>Грамматика</h3>
            </a>

            <a href="#/dictionary" class="home-section-card">
              <div class="home-section-image"><img src="images/icon-section-vocabulary.png" alt=""></div>
              <h3>Словарь</h3>
            </a>

            <a href="#/practice" class="home-section-card">
              <div class="home-section-image"><img src="images/icon-section-practice.png" alt=""></div>
              <h3>Практика</h3>
            </a>

            <a href="#/practice" class="home-section-card">
              <div class="home-section-image"><img src="images/icon-section-listening.png" alt=""></div>
              <h3>Аудирование</h3>
            </a>

            <a href="#/progress" class="home-section-card">
              <div class="home-section-image"><img src="images/icon-section-statistics.png" alt=""></div>
              <h3>Статистика</h3>
            </a>

            <a href="#/progress" class="home-section-card">
              <div class="home-section-image"><img src="images/icon-section-achievements.png" alt=""></div>
              <h3>Достижения</h3>
            </a>
          </div>
        </section>

        <section class="home-music">
          <div class="home-music-byeori">
            <img src="images/home-music-byeori.png" alt="">
          </div>
          <div class="home-music-quote">
            <h2>Учись, играй<br>и достигай новых вершин! 💜</h2>
          </div>
                </section>
      </div>
    </div>
  </div>

  <!-- Правая колонка -->
  <aside class="home-right-column">
  <section class="home-progress">
          <h2 class="home-progress-title">
            <img src="images/icon-stats.png" alt="">
            <span>Мой прогресс</span>
          </h2>

          <div class="home-progress-main">
            <div class="home-progress-ring" style="--progress:${homeProgress}%">
              <div class="home-progress-ring-inner">
                <strong>${homeProgress}%</strong>
                <span>завершено</span>
              </div>
            </div>

            <div class="home-progress-rank">
              <div>
                <strong>Уровень ${currentLevel}</strong>
                <span>Стажёр</span>
              </div>
            </div>
          </div>

          <div class="home-progress-content">
            <div>
              <strong>Уроки</strong>
              <span>${homeStats.doneLessons} / ${homeStats.totalLessons}</span>
            </div>
            <div>
              <strong>Слова</strong>
              <span>${homeStats.doneWords} / ${homeStats.totalWords}</span>
            </div>
          </div>

          <p class="home-progress-message">
            Продолжай заниматься — впереди ещё много интересного!
          </p>
        </section>

        <!-- Ежедневные задания -->
        <section class="home-today">
          <h2 class="home-today-heading">
            <img src="images/icon-today-tasks.png" alt="">
            <span>Сегодняшние задания</span>
          </h2>

          <div class="home-today-grid">

            <div class="home-today-item">
              <div class="home-today-info">
                <h3>Алфавитный тренажёр</h3>
                <span>Повтори корейские буквы · 10 минут</span>
              </div>
              <a href="#/alphabet" class="home-today-button">
                <span>Начать</span>
                <img src="images/icon-arrow-right.png" alt="">
              </a>
            </div>

            <div class="home-today-item">
              <div class="home-today-info">
                <h3>Продолжи обучение</h3>
                <span>Изучи следующий материал</span>
              </div>
              <a href="${nextHref}" class="home-today-button">
                <span>Начать</span>
                <img src="images/icon-arrow-right.png" alt="">
              </a>
            </div>

          </div>
        </section>

      </aside>
    </div>
  `;

  window.setHomeNotificationState = hasUnread => {
  const notificationBtn = document.querySelector('.home-notifications');
  if (!notificationBtn) return;

  notificationBtn.classList.toggle('has-unread', hasUnread);
  notificationBtn.querySelector('.home-notification-icon').style.display = hasUnread ? 'none' : 'block';
  notificationBtn.querySelector('.home-notification-icon-new').style.display = hasUnread ? 'block' : 'none';
};

window.setHomeNotificationState(false);

}