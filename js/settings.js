function viewSettings() {
  const app = document.getElementById('app');

  const totalXP = Progress.getXP();
let currentLevel = 1, xpIntoLevel = totalXP, xpForNextLevel = 110;

while (xpIntoLevel >= xpForNextLevel && currentLevel < 100) {
  xpIntoLevel -= xpForNextLevel;
  currentLevel++;
  xpForNextLevel = 100 + currentLevel * 10;
}

const xpPercent = currentLevel >= 100 ? 100 : Math.round(xpIntoLevel / xpForNextLevel * 100);

  app.innerHTML = `
  <div class="home-topbar-row"><section class="home-topbar"><div class="home-profile"><div class="home-profile-avatar"><span class="home-avatar-person">👤</span></div><div class="home-profile-name"><span>Гость</span><span class="home-profile-arrow">⌄</span></div><div class="home-level-capsule"><div class="home-level-badge"><img src="images/icon-rank-star.png" class="home-rank-star" alt=""><span>Уровень ${currentLevel}</span><span class="home-rank-name">Стажёр</span></div><div class="home-xp-bar"><div class="home-xp-fill" style="width:${xpPercent}%"></div></div><div class="home-xp-value">${xpIntoLevel} / ${xpForNextLevel} XP</div></div></div></section><div class="home-top-actions"><button type="button" class="home-notifications" aria-label="Уведомления"><img src="images/icon-notification.png" class="home-notification-icon" alt=""><img src="images/icon-notification-new.png" class="home-notification-icon home-notification-icon-new" alt=""></button></div></div>
    <div class="settings-page">
      <h1>Настройки</h1>
      <p class="settings-description">Настрой Korean Lab под себя.</p>

      <div class="settings-grid">

        <section class="settings-card" id="settings-speech">
  <div id="speech-slot"></div>
</section>

        <section class="settings-card" id="settings-transcription">
          <h2>Транскрипция</h2>
          <p>Настрой отображение романизации корейских слов.</p>
          <div class="settings-row">
            <div><strong>Показывать романизацию</strong><span>Транскрипция под корейским текстом</span></div>
            <button class="settings-toggle" id="set-romaja" type="button" aria-pressed="${showRomaja()}"><span></span></button>
          </div>
          <div class="settings-example"><span>안녕하세요</span><small>annyeonghaseyo</small><span>Здравствуйте</span></div>
        </section>

        <section class="settings-card" id="settings-notifications">
          <h2>Уведомления</h2>
          <p>Управляй напоминаниями о занятиях.</p>
          <div class="settings-row"><div><strong>Уведомления</strong><span>Разрешить уведомления</span></div><button class="settings-toggle" type="button"><span></span></button></div>
          <div class="settings-row"><div><strong>Напоминание о занятиях</strong><span>Не забывай заниматься корейским</span></div><button class="settings-toggle" type="button"><span></span></button></div>
          <div class="settings-row"><div><strong>Время напоминания</strong><span>Выбери удобное время</span></div><input type="time" value="19:00"></div>
        </section>

        <section class="settings-card" id="settings-learning">
          <h2>Дополнительные настройки</h2>
          <div class="settings-row"><div><strong>Автопереход</strong><span>Переходить к следующему заданию</span></div><button class="settings-toggle" type="button"><span></span></button></div>
          <div class="settings-row"><div><strong>Показывать подсказки</strong><span>Помощь во время выполнения заданий</span></div><button class="settings-toggle" type="button"><span></span></button></div>
          <div class="settings-row"><div><strong>Показывать перевод</strong><span>Отображать перевод заданий</span></div><button class="settings-toggle" type="button"><span></span></button></div>
        </section>

        <section class="settings-card" id="settings-sounds">
          <h2>Звуки</h2>
          <div class="settings-row"><div><strong>Правильный ответ</strong><span>Звук при правильном выполнении</span></div><button class="settings-toggle" type="button"><span></span></button></div>
          <div class="settings-row"><div><strong>Неправильный ответ</strong><span>Звук при ошибке</span></div><button class="settings-toggle" type="button"><span></span></button></div>
        </section>

        <section class="settings-card" id="settings-progress">
          <h2>Сохранение прогресса</h2>
          <p>Прогресс хранится в этом браузере. Его можно перенести на другое устройство.</p>
          <div class="settings-actions">
            <button class="btn ghost" id="export-btn">⬇ Скачать прогресс</button>
            <label class="btn ghost" style="cursor:pointer;">⬆ Загрузить прогресс<input type="file" id="import-input" accept="application/json" style="display:none;"></label>
            <button class="btn ghost" id="reset-btn" style="color:var(--error);border-color:var(--error);">Сбросить прогресс</button>
          </div>
        </section>

        <section class="settings-tip">
          <strong>Совет Пёри</strong>
          <p>Настрой приложение так, чтобы занятия корейским языком были комфортными и приносили удовольствие!</p>
        </section>

      </div>
    </div>`;

  const slot = document.getElementById('speech-slot');
  if (slot && typeof renderSpeechSettingsCard === 'function') {
    slot.innerHTML = renderSpeechSettingsCard();
    if (typeof bindSpeechSettings === 'function') bindSpeechSettings();
  }

  const romajaBtn = document.getElementById('set-romaja');
if (romajaBtn) {
  romajaBtn.classList.toggle('active', showRomaja());
  romajaBtn.setAttribute('aria-pressed', String(showRomaja()));
  romajaBtn.onclick = () => toggleRomaja();
}

  document.getElementById('reset-btn').onclick = () => {
    if (confirm('Удалить весь прогресс?')) { Progress.reset(); viewSettings(); }
  };

  document.getElementById('export-btn').onclick = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type:'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'korean-progress.json';
    a.click();
  };

  document.getElementById('import-input').onchange = e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        state = loadStateFrom(JSON.parse(reader.result));
        saveState();
        viewSettings();
      } catch { alert('Не удалось прочитать файл.'); }
    };
    reader.readAsText(file);
  };

  renderRightRail();
}

function viewStreak() {
  const app = document.getElementById('app'), stats = Progress.get().stats;
  const streak = stats.streak || 0, best = Math.max(stats.bestStreak || 0, streak);
  const short = ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
  const todayIdx = (new Date().getDay() + 6) % 7;
  const studiedToday = !!stats.week?.[todayIdx];
  let lastText = 'пока не было';

  if (stats.lastDate) {
    const [y, mo, d] = stats.lastDate.split('-').map(Number);
    lastText = new Date(y, mo - 1, d).toLocaleDateString('ru-RU', { day:'numeric', month:'long' });
  }

  const nextId = typeof nextLessonId === 'function' ? nextLessonId('all') : null;
  const nextHref = nextId
    ? typeof lessonHasRealWords === 'function' && lessonHasRealWords(nextId) && !Progress.isPackStudied('lesson:' + nextId)
      ? `#/vocab-study/lesson/${nextId}`
      : `#/lesson/${nextId}`
    : null;
  const continueButton = nextHref
    ? `<a class="btn" href="${nextHref}">Продолжить урок</a>`
    : `<span style="color:var(--text-muted);">Новые уроки скоро появятся</span>`;

  app.innerHTML = `
    <h1>Серия</h1>
    <p style="color:var(--text-muted);margin-bottom:16px;">Занимайся хотя бы раз в день — серия растёт. Если пропустить день, она начнётся заново.</p>
    <div class="stat-grid">
      <div class="stat"><div class="value">${streak}</div><div class="label">дней подряд</div></div>
      <div class="stat"><div class="value">${best}</div><div class="label">рекорд</div></div>
      <div class="stat"><div class="value">${stats.sessions || 0}</div><div class="label">занятий всего</div></div>
    </div>
    <div class="card">
      <div style="display:flex;align-items:center;gap:14px;margin-bottom:14px;">
        <div style="font-size:2.4rem;">🔥</div>
        <div>
          <div style="font-size:1.35rem;font-weight:800;">${streak ? streak + ' ' + dayWord(streak) + ' подряд' : 'Серия ещё не началась'}</div>
          <div style="color:var(--text-muted);">${studiedToday ? 'Сегодня занятие уже есть' : 'Сегодня ещё можно продлить серию'}</div>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px;">
        ${short.map((name, i) => {
          const on = !!stats.week?.[i], today = i === todayIdx;
          return `<div style="text-align:center;padding:12px 4px;border-radius:12px;background:${on ? 'var(--accent)' : 'var(--panel-soft)'};color:${on ? '#fff' : 'inherit'};${today ? 'outline:2px solid var(--accent);outline-offset:2px;' : ''}">
            <div style="font-size:.78rem;opacity:.85;">${name}</div>
            <div style="font-size:1.15rem;font-weight:700;margin-top:6px;">${on ? '✓' : '·'}</div>
          </div>`;
        }).join('')}
      </div>
      <p style="color:var(--text-muted);font-size:.9rem;margin:14px 0 0;">Последнее занятие: ${lastText}. Сегодняшний день обведён.</p>
    </div>
    <div class="card">
      <h3>Как держать серию</h3>
      <p style="color:var(--text-muted);margin:8px 0 14px;">Достаточно одного урока или одной тренировки в день. Рекорд не сбрасывается, даже если текущая серия прервётся.</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">${continueButton}<a class="btn ghost" href="#/practice">Практика слов</a></div>
    </div>`;
  renderRightRail();
}

function dayWord(n) {
  const n10 = n % 10, n100 = n % 100;
  if (n10 === 1 && n100 !== 11) return 'день';
  if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return 'дня';
  return 'дней';
}