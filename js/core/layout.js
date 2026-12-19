function renderRightRail() {
  const rail = document.getElementById('right-rail'); if (!rail) return;
  const s = computeStats('all'), stats = state.stats;
  const avgScore = stats.sessions ? Math.round(stats.scoreSum / stats.sessions) : 0;
  const realEntries = getAllRealWordEntries();
  const daily = realEntries[0] || { ko:'안녕하세요', ru:'здравствуйте', rom:'annyeonghaseyo' };

  const path = (location.hash || '#/').replace(/^#\/?/, '');
  const isProgressPage = path === 'progress' || path.startsWith('progress/');
  const isPracticePage = path === 'practice' || path.startsWith('practice/');
  const isStreakPage = path === 'streak';

  // Главная страница
const isHomePage = path === '';

if (isHomePage) {
  rail.innerHTML = `

      <div class="home-top-actions">

  <button type="button" class="home-notifications" aria-label="Уведомления">
  <img
    src="images/icon-notification.png"
    class="home-notification-icon"
    alt=""
  >
  <img
    src="images/icon-notification-new.png"
    class="home-notification-icon home-notification-icon-new"
    alt=""
  >
</button>

  <button
  type="button"
  class="home-theme-toggle"
  aria-label="Переключить тему"
  aria-pressed="false"
>
  <span class="home-theme-thumb"></span>
  <span class="home-theme-icon">☀️</span>
  <span class="home-theme-icon">
  <img src="images/icon-moon.png" alt="">
</span>
</button>

</div>

    <!-- Прогресс -->
    <section class="home-progress">

      <h2>Мой прогресс</h2>

      <div class="home-progress-content">

        <div>
          <span>Уроки</span>
          <strong>${s.doneLessons}/${s.totalLessons}</strong>
        </div>

        <div>
          <span>Слова</span>
          <strong>${s.doneWords}/${s.totalWords}</strong>
        </div>

        <div>
          <span>Общий прогресс</span>
          <strong>${s.overallPct}%</strong>
        </div>

      </div>

    </section>


    <!-- Сегодняшние задания -->
    <section class="home-today">

      <h2>Сегодняшние задания</h2>

      <div class="home-today-grid">

        <div class="home-today-card">
          Задание 1
        </div>

        <div class="home-today-card">
          Задание 2
        </div>

      </div>

    </section>
  `;

  // Переключение состояния уведомлений
const notificationBtn = rail.querySelector('.home-notifications');

window.setHomeNotificationState = (hasUnread) => {
  notificationBtn.classList.toggle('has-unread', hasUnread);

  notificationBtn.querySelector('.home-notification-icon').style.display =
    hasUnread ? 'none' : 'block';

  notificationBtn.querySelector('.home-notification-icon-new').style.display =
    hasUnread ? 'block' : 'none';
};

window.setHomeNotificationState(false);

    const themeBtn = rail.querySelector('.home-theme-toggle');

const updateThemeIcon = () => {
  const current = document.documentElement.getAttribute('data-theme');
  themeBtn.setAttribute('aria-pressed', current === 'dark');
};

updateThemeIcon();

themeBtn.onclick = () => {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';

  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('korean-theme', next);

  updateThemeIcon();
};

  return;
}

  rail.innerHTML = `
    <a href="#/streak" class="promo-card streak-card" style="display:block; text-decoration:none; color:inherit; ${isStreakPage ? 'pointer-events:none;' : ''}">
      <div class="streak-top"><div class="streak-flame">🔥</div><div><div class="streak-num">${stats.streak || 0}</div><div class="streak-label">Серия дней</div></div></div>
      <div class="streak-avg-row"><span>Средний балл</span><b>${avgScore}%</b></div>
      <div class="dash-bar"><div class="dash-bar-fill" style="width:${avgScore}%"></div></div>
      <div class="week-dots">${['П','В','С','Ч','П','С','В'].map((d,i) => `<div class="week-dot ${stats.week?.[i] ? 'active' : ''}"><span></span>${d}</div>`).join('')}</div>
      ${isStreakPage ? '' : '<div style="margin-top:8px; font-size:0.85rem; opacity:0.8;">Подробнее о серии →</div>'}
    </a>
    ${isPracticePage ? '' : `<div class="promo-card"><h4>🎮 Практика слов</h4><p>Карточки, квиз, письмо, аудирование, пары и анаграмма.</p><a class="btn" href="#/practice" style="width:100%;">Начать практику →</a></div>`}
    <div class="promo-card"><h4>📌 Слово дня</h4><div style="font-size:1.4rem; font-weight:800;">${daily.ko}</div>${showRomaja() && daily.rom ? `<div class="transcription-hint">${daily.rom}</div>` : ''}<p style="margin-bottom:6px;">${daily.ru}</p></div>
    ${isProgressPage ? '' : `<div class="promo-card"><h4>📊 Твой прогресс</h4><p>Уроки: ${s.doneLessons}/${s.totalLessons}<br>Слова: ${s.doneWords}/${s.totalWords}</p><a class="btn ghost" href="#/progress" style="width:100%;">Открыть прогресс</a></div>`}
  `;
}