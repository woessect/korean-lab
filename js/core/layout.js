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
  <h2 class="home-progress-title">
  <img src="images/icon-stats.png" alt="">
  <span>Твой прогресс</span>
</h2>

  <div class="home-progress-main">

    <div class="home-progress-ring" style="--progress: ${s.overallPct}%">
      <div class="home-progress-ring-inner">
        <img src="images/icon-rank-star.png" alt="" class="home-progress-center-star">
<strong>${s.overallPct}%</strong>
      </div>
    </div>

    <div class="home-progress-rank">
  <div>
    <strong>Алфавит</strong>
    <span>Текущий раздел</span>
  </div>
</div>

  </div>

  <p class="home-progress-message">
  ${getDailyMotivationQuote()}
</p>
</section>


<!-- Сегодняшние задания -->
<section class="home-today">

  <h2 class="home-today-heading">
  <img src="images/icon-today-tasks.png" alt="">
  <span>Сегодняшние задания</span>
</h2>

  <div class="home-today-grid">

    <div class="home-today-card">
      <div class="home-today-icon">
        <img src="images/icon-section-alphabet.png" alt="">
      </div>

      <div class="home-today-info">
        <h3>Алфавитный тренажёр</h3>
        <span>◷ 5 минут</span>
      </div>

      <a href="#/alphabet" class="home-today-button">
        <img src="images/icon-play.png" alt="">
        <span>Начать</span>
      </a>
    </div>

    <div class="home-today-card">
      <div class="home-today-icon">
        <img src="images/icon-section-vocabulary.png" alt="">
      </div>

      <div class="home-today-info">
        <h3>Повторение слов</h3>
        <span>◷ 10 минут</span>
      </div>

      <a href="#/dictionary" class="home-today-button">
        <img src="images/icon-play.png" alt="">
        <span>Начать</span>
      </a>
    </div>

    <div class="home-today-card">
      <div class="home-today-icon">
        <img src="images/icon-section-grammar.png" alt="">
      </div>

      <div class="home-today-info">
        <h3>Грамматическая практика</h3>
        <span>◷ 10 минут</span>
      </div>

      <a href="#/grammar" class="home-today-button">
        <img src="images/icon-play.png" alt="">
        <span>Начать</span>
      </a>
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

// ============ DAILY MOTIVATION ============
function getDailyMotivationQuote() {
  const quotes = [
  // ✨ Мотивация и вера в себя
  'Каждый маленький шаг приближает тебя к мечте!',
  'Ты способен(на) на большее, чем тебе кажется.',
  'Не бойся начинать сначала — это тоже часть пути.',
  'Верь в себя, даже если результат пока не виден.',
  'Твоя история успеха начинается с сегодняшнего дня.',
  'Не жди идеального момента. Начни с того, что есть.',
  'У тебя получится. Просто дай себе время.',
  'Ты не обязан(а) знать всё, чтобы двигаться вперёд.',
  'Каждый новый день — ещё один шанс стать лучше.',
  'Не позволяй сомнениям остановить тебя на полпути.',
  'Ты уже сделал(а) первый шаг. Это немало!',
  'Будь горд(а) собой не только за результат, но и за старания.',
  'Твои мечты заслуживают того, чтобы за них бороться.',
  'Не недооценивай силу собственного старания.',
  'Однажды ты поблагодаришь себя за то, что не сдался(ась).',

  // 🌱 Маленькие шаги и постоянство
  'Даже пять минут учёбы имеют значение.',
  'Большие достижения начинаются с маленьких действий.',
  'Не обязательно спешить. Главное — продолжать.',
  'Маленький прогресс всё равно остаётся прогрессом.',
  'Постоянство важнее идеального расписания.',
  'Сегодняшние усилия станут завтрашними результатами.',
  'Каждый день понемногу — и однажды ты удивишься результату.',
  'Не сравнивай свой темп с чужим. У каждого свой путь.',
  'Даже самый длинный путь состоит из небольших шагов.',
  'Лучше немного сегодня, чем ничего в ожидании идеального дня.',
  'Не торопись. У тебя есть время научиться всему.',
  'Маленькие победы складываются в большие достижения.',
  'Продолжай двигаться, даже если шаги пока совсем небольшие.',
  'Регулярность превращает сложное в привычное.',
  'Не забывай замечать, как далеко ты уже продвинулся(ась).',

  // 📚 Учёба и корейский язык
  'Каждая выученная буква — начало чего-то нового.',
  'Каждое новое слово открывает тебе немного больше мира.',
  'Однажды корейская речь перестанет казаться такой сложной.',
  'Сегодня ты учишь слова, а завтра будешь использовать их в разговоре.',
  'Ошибки — естественная часть изучения нового языка.',
  'Не бойся забывать. Повторение помогает знаниям закрепиться.',
  'Каждое занятие делает тебя чуточку увереннее.',
  'Ты не просто учишь язык — ты открываешь новую культуру.',
  'Однажды ты сможешь понимать любимые корейские песни без перевода.',
  'Сначала незнакомые буквы, а потом целые разговоры!',
  'Не стремись выучить всё сразу. Наслаждайся процессом.',
  'Каждое новое грамматическое правило — ещё один ключ к языку.',
  'Даже сложная тема однажды станет понятной.',
  'Не забывай: каждый свободно говорящий когда-то тоже начинал с нуля.',
  'Продолжай учиться — впереди ещё столько интересного!',

  // 🌸 Мечты и будущее
  'Твоя мечта начинается с сегодняшнего маленького шага.',
  'Мечты становятся ближе, когда ты работаешь над ними.',
  'Представь, как приятно будет однажды увидеть результат своих стараний.',
  'Возможно, именно сегодня ты делаешь шаг к совершенно новой жизни.',
  'Будущее строится из решений, которые ты принимаешь сегодня.',
  'Не переставай мечтать о большем.',
  'Каждое новое знание приближает тебя к новым возможностям.',
  'Однажды незнакомые улицы Кореи могут стать частью твоей повседневности.',
  'Пусть твои мечты будут больше твоих сомнений.',
  'У каждого большого путешествия есть своя первая страница.',
  'То, что сегодня кажется далёким, однажды может стать реальностью.',
  'Продолжай создавать будущее, о котором мечтаешь.',
  'Твои старания сегодня — возможности завтрашнего дня.',
  'Мечтай смело, учись с интересом и не забывай радоваться пути.',
  'Однажды ты окажешься там, куда так долго стремился(ась).',

  // 💜 Поддержка и спокойствие
  'Не каждый день должен быть продуктивным. Иногда достаточно просто отдохнуть.',
  'Ты имеешь право учиться в собственном темпе.',
  'Не ругай себя за ошибки — поблагодари себя за попытку.',
  'Если сегодня не получилось, завтра можно попробовать снова.',
  'Не нужно быть идеальным, чтобы добиваться успеха.',
  'Отдых — тоже важная часть большого пути.',
  'Не превращай свою мечту в гонку. Наслаждайся дорогой.',
  'Ты не отстаёшь. Ты идёшь своим путём.',
  'Позволь себе не знать ответы на все вопросы.',
  'Даже трудные дни не отменяют твоих достижений.',
  'Будь к себе терпеливее. Ты учишься новому.',
  'Не забывай хвалить себя за то, что стараешься.',
  'Иногда лучший результат дня — это то, что ты не бросил(а).',
  'Не нужно начинать заново с понедельника. Можно начать прямо сейчас.',
  'Ты заслуживаешь гордиться своим прогрессом.',

  // ⭐ Вдохновение и новые открытия
  'Мир становится больше с каждым новым знанием.',
  'Любопытство — прекрасная причина продолжать учиться.',
  'Каждый день может принести маленькое открытие.',
  'Не бойся выходить за пределы того, что уже умеешь.',
  'Впереди ещё много слов, историй и удивительных открытий.',
  'Пусть интерес к новому никогда не заканчивается.',
  'Самые интересные путешествия иногда начинаются с одной буквы.',
  'Учись не только ради цели, но и ради удовольствия узнавать новое.',
  'Сегодняшнее любопытство может изменить твоё завтра.',
  'Продолжай открывать мир — буква за буквой, слово за словом.'
];

  const today = new Date();
  const dayNumber = Math.floor(
    Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / 86400000
  );

  return quotes[dayNumber % quotes.length];
}