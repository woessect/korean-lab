// ============ COURSE PAGE ============

const COURSE_MODULES = [
  {
    id: 1,
    title: 'Приветствия и знакомство',
    description: 'Учимся приветствовать друг друга, знакомиться и говорить о себе.',
    icon: '💬',
    duration: '15–20 мин',
    difficulty: 'Базовый уровень',
    progress: 0
  },
  {
    id: 2,
    title: 'Базовая грамматика',
    description: 'Изучаем основные грамматические конструкции корейского языка.',
    icon: '📖',
    duration: '20–25 мин',
    difficulty: 'Базовый уровень',
    progress: 0
  },
  {
    id: 3,
    title: 'В повседневной жизни',
    description: 'Учимся использовать корейский язык в повседневных ситуациях.',
    icon: '🎧',
    duration: '20–25 мин',
    difficulty: 'Базовый уровень',
    progress: 0
  },
  {
    id: 4,
    title: 'Дела и планы',
    description: 'Учимся рассказывать о своих делах, планах и намерениях.',
    icon: '✏️',
    duration: '20–25 мин',
    difficulty: 'Базовый уровень',
    progress: 0
  }
];

let selectedCourseLevel = 1;
let selectedCourseModule = 1;


// ============ COURSE VIEW ============

function viewCourse() {
  const app = document.getElementById('app');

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
    <div class="course-page-content">

      <!-- ПРОФИЛЬ И УРОВЕНЬ -->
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

      <!-- PANORAMA -->
      <section class="course-hero">
        <div class="course-hero-content">
          <h1>Уроки</h1>
          <p>
            Изучай корейский постепенно<br>
            и достигай своих целей ♡
          </p>
        </div>
      </section>


      <!-- LEVEL SELECTOR -->
      <section class="course-level-selector">

        ${Array.from({ length: 6 }, (_, i) => {
          const level = i + 1;
          const locked = level !== 1;

          return `
            <button
              class="course-level-btn ${level === selectedCourseLevel ? 'active' : ''} ${locked ? 'locked' : ''}"
              data-level="${level}"
              ${locked ? 'disabled' : ''}
            >
              <span class="course-level-icon">
                ${locked ? '🔒' : '✦'}
              </span>

              <span class="course-level-number">
                ${level}
              </span>

              <span class="course-level-label">
                Уровень
              </span>
            </button>
          `;
        }).join('')}

      </section>


      <!-- LEVEL INFORMATION -->
      <section class="course-level-info">

        <div class="course-level-image">
          <span>🏯</span>
        </div>

        <div class="course-level-description">
          <span>Уровень ${selectedCourseLevel}</span>

          <h2>Основы корейского</h2>

          <p>
            Простые фразы, базовая грамматика и полезная лексика.
          </p>

          <div class="course-level-progress">
            <div class="course-progress-track">
              <div class="course-progress-fill" style="width:0%"></div>
            </div>
            <span>0%</span>
          </div>
        </div>

        <div class="course-level-status">
          <span class="course-status-icon">✓</span>
          <div>
            <strong>Твой путь начинается!</strong>
            <p>Всё впереди ♡</p>
          </div>
        </div>

      </section>


      <!-- MODULES -->
      <section class="course-modules-section">

        <h2 class="course-section-title">
          ✦ Модули уровня ${selectedCourseLevel}
        </h2>

        <div class="course-modules-grid">

          ${COURSE_MODULES.map(module => `
            <button
              class="course-module-card ${module.id === selectedCourseModule ? 'active' : ''}"
              data-module="${module.id}"
            >
              <span class="course-module-icon">
                ${module.icon}
              </span>

              <span class="course-module-content">
                <small>Модуль ${module.id}</small>
                <strong>${module.title}</strong>

                <span class="course-module-progress">
                  <span>
                    <i style="width:${module.progress}%"></i>
                  </span>
                  <small>${module.progress}%</small>
                </span>
              </span>

              <span class="course-module-arrow">➜</span>
            </button>
          `).join('')}

        </div>

      </section>


      <!-- SELECTED MODULE -->
      <section class="course-selected-module" id="course-selected-module">

        ${renderSelectedCourseModule()}

      </section>

    </div>
  `;

  initCoursePage();

  if (window.setHomeNotificationState) {
  window.setHomeNotificationState(false);
}

}


// ============ SELECTED MODULE ============

function renderSelectedCourseModule() {
  const module = COURSE_MODULES.find(
    item => item.id === selectedCourseModule
  );

  if (!module) return '';

  return `
    <div class="selected-module-image">
      🏯
    </div>

    <div class="selected-module-info">

      <span class="selected-module-badge">
        Модуль ${module.id}
      </span>

      <h2>${module.title}</h2>

      <p>${module.description}</p>

      <div class="selected-module-meta">
        <span>◷ ${module.duration}</span>
        <span>▥ ${module.difficulty}</span>
      </div>

    </div>

    <div class="selected-module-lessons">

      <h3>Что внутри модуля:</h3>

      <p class="selected-module-empty">
        Учебные материалы появятся здесь после наполнения модуля.
      </p>

    </div>

    <div class="selected-module-actions">

      <button class="course-continue-btn" disabled>
        ▶ Продолжить
      </button>

      <button class="course-all-lessons-btn" disabled>
        Посмотреть все уроки →
      </button>

    </div>
  `;
}


// ============ COURSE INTERACTIONS ============

function initCoursePage() {

  // Выбор уровня
  document.querySelectorAll('.course-level-btn').forEach(button => {
    button.addEventListener('click', () => {

      const level = Number(button.dataset.level);

      if (level !== 1) return;

      selectedCourseLevel = level;
      selectedCourseModule = 1;

      viewCourse();
    });
  });


  // Выбор модуля
  document.querySelectorAll('.course-module-card').forEach(button => {
    button.addEventListener('click', () => {

      selectedCourseModule = Number(button.dataset.module);

      document.querySelectorAll('.course-module-card').forEach(card => {
        card.classList.toggle(
          'active',
          Number(card.dataset.module) === selectedCourseModule
        );
      });

      document.getElementById('course-selected-module').innerHTML =
        renderSelectedCourseModule();

    });
  });

}