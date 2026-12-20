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

    <!-- Профиль и уровень -->
<section class="home-topbar">

  <div class="home-profile">

    <!-- Аватар -->
    <div class="home-profile-avatar">
  <span class="home-avatar-person">👤</span>
</div>

    <!-- Имя пользователя -->
    <div class="home-profile-name">
  <span>Гость</span>
  <span class="home-profile-arrow">⌄</span>
</div>

    <!-- Прогресс уровня -->
    <div class="home-level-capsule">

      <!-- Номер уровня -->
      <div class="home-level-badge">
  <img
  src="images/icon-rank-star.png"
  class="home-rank-star"
  alt=""
>
  <span>Уровень ${currentLevel}</span>
  <span class="home-rank-name">Стажёр</span>
</div>

      <!-- Шкала XP -->
      <div class="home-xp-bar">
        <div
          class="home-xp-fill"
          style="width: ${xpPercent}%"
        ></div>
      </div>

      <!-- Количество XP -->
      <div class="home-xp-value">
      ${xpIntoLevel} / ${xpForNextLevel} XP
    </div>

        </div>

      </div>

    </section>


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
  <img src="images/byeori-bg-light.png"
       class="home-namsan-tower home-namsan-light" alt="">

  <img src="images/byeori-bg-dark.png"
       class="home-namsan-tower home-namsan-dark" alt="">

<!-- Второе облако — позади Пёри -->
<img src="images/byeori-cloud-home-light2.png"
     class="home-cloud home-cloud-back home-cloud-light"
     alt="">

<img src="images/byeori-cloud-home-dark2.png"
     class="home-cloud home-cloud-back home-cloud-dark"
     alt="">

  <!-- Облако -->
  <img src="images/byeori-cloud-home-light.png"
       class="home-cloud home-cloud-light" alt="">

  <img src="images/byeori-cloud-home-dark.png"
       class="home-cloud home-cloud-dark" alt="">

  <!-- Пёри -->
  <img src="images/byeori-home.png"
       class="home-byeori-character" alt="별이">

</div>

    </section>


    <!-- Учебные разделы -->
    <section class="home-sections">

      <div class="home-section-heading">
      <h2>Разделы обучения</h2>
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

}