function viewSettings() {
  const app = document.getElementById('app');
  const theme = document.documentElement.getAttribute('data-theme') || 'dark';
  app.innerHTML = `
    <h1>Настройки</h1>
    <div class="card">
      <h3>Внешний вид</h3>
      <p style="color:var(--text-muted); font-size:0.9rem; margin-bottom:12px;">Тема сайта и транскрипция. Романизация помогает на старте, но может мешать произношению.</p>
      <div style="display:flex; gap:10px; flex-wrap:wrap;">
        <button class="btn ghost" id="set-theme">${theme === 'dark' ? '☀️ Светлая тема' : '🌙 Тёмная тема'}</button>
        <button class="btn ghost" id="set-romaja">${showRomaja() ? '🔤 Транскрипция: вкл' : '🔤 Транскрипция: выкл'}</button>
      </div>
    </div>
    <div id="speech-slot"></div>
    <div class="card">
      <h3>Сохранение прогресса</h3>
      <p style="color:var(--text-muted); font-size:0.9rem; margin-bottom:12px;">Прогресс хранится в этом браузере. Чтобы перенести его на другое устройство, скачай файл и загрузи там.</p>
      <div style="display:flex; gap:10px; flex-wrap:wrap;">
        <button class="btn ghost" id="export-btn">⬇ Скачать прогресс</button>
        <label class="btn ghost" style="cursor:pointer;">⬆ Загрузить прогресс<input type="file" id="import-input" accept="application/json" style="display:none;"></label>
        <button class="btn ghost" id="reset-btn" style="color:var(--error); border-color:var(--error);">Сбросить прогресс</button>
      </div>
    </div>`;

  const slot = document.getElementById('speech-slot');
  if (slot && typeof renderSpeechSettingsCard === 'function') {
    slot.innerHTML = renderSpeechSettingsCard();
    if (typeof bindSpeechSettings === 'function') bindSpeechSettings();
  }

  document.getElementById('set-theme').onclick = () => {
    const cur = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('korean-theme', next);
    const sideBtn = document.getElementById('theme-toggle');
    if (sideBtn) sideBtn.textContent = next === 'dark' ? '☀️ Светлая тема' : '🌙 Тёмная тема';
    viewSettings();
  };
  document.getElementById('set-romaja').onclick = () => toggleRomaja();

  document.getElementById('reset-btn').onclick = () => {
    if (confirm('Удалить весь прогресс?')) { Progress.reset(); viewSettings(); }
  };
  document.getElementById('export-btn').onclick = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'korean-progress.json';
    a.click();
  };
  document.getElementById('import-input').onchange = (e) => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try { const data = JSON.parse(reader.result); state = loadStateFrom(data); saveState(); viewSettings(); }
      catch { alert('Не удалось прочитать файл.'); }
    };
    reader.readAsText(file);
  };
  renderRightRail();
}

function viewStreak() {
  const app = document.getElementById('app');
  const stats = Progress.get().stats;
  const streak = stats.streak || 0;
  const best = Math.max(stats.bestStreak || 0, streak);
  const short = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
  const todayIdx = (new Date().getDay() + 6) % 7;
  const studiedToday = !!stats.week?.[todayIdx];
  let lastText = 'пока не было';
  if (stats.lastDate) {
    const [y, mo, d] = stats.lastDate.split('-').map(Number);
    lastText = new Date(y, mo - 1, d).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
  }
  
  const nextId = typeof nextLessonId === 'function'
  ? nextLessonId('all')
  : null;

const nextHref = nextId
  ? (typeof lessonHasRealWords === 'function' && lessonHasRealWords(nextId) && !Progress.isPackStudied('lesson:' + nextId))
    ? `#/vocab-study/lesson/${nextId}`
    : `#/lesson/${nextId}`
  : null;

const continueButton = nextHref
  ? `<a class="btn" href="${nextHref}">Продолжить урок</a>`
  : `<span style="color:var(--text-muted);">Новые уроки скоро появятся</span>`;

  app.innerHTML = `
    <h1>Серия</h1>
    <p style="color:var(--text-muted); margin-bottom:16px;">Занимайся хотя бы раз в день — серия растёт. Если пропустить день, она начнётся заново.</p>
    <div class="stat-grid">
      <div class="stat"><div class="value">${streak}</div><div class="label">дней подряд</div></div>
      <div class="stat"><div class="value">${best}</div><div class="label">рекорд</div></div>
      <div class="stat"><div class="value">${stats.sessions || 0}</div><div class="label">занятий всего</div></div>
    </div>
    <div class="card">
      <div style="display:flex; align-items:center; gap:14px; margin-bottom:14px;">
        <div style="font-size:2.4rem;">🔥</div>
        <div>
          <div style="font-size:1.35rem; font-weight:800;">${streak ? streak + ' ' + dayWord(streak) + ' подряд' : 'Серия ещё не началась'}</div>
          <div style="color:var(--text-muted);">${studiedToday ? 'Сегодня занятие уже есть' : 'Сегодня ещё можно продлить серию'}</div>
        </div>
      </div>
      <div style="display:grid; grid-template-columns:repeat(7, minmax(0, 1fr)); gap:8px;">
        ${short.map((name, i) => {
          const on = !!stats.week?.[i];
          const today = i === todayIdx;
          return `<div style="text-align:center; padding:12px 4px; border-radius:12px; background:${on ? 'var(--accent)' : 'var(--panel-soft)'}; color:${on ? '#fff' : 'inherit'}; ${today ? 'outline:2px solid var(--accent); outline-offset:2px;' : ''}">
            <div style="font-size:0.78rem; opacity:0.85;">${name}</div>
            <div style="font-size:1.15rem; font-weight:700; margin-top:6px;">${on ? '✓' : '·'}</div>
          </div>`;
        }).join('')}
      </div>
      <p style="color:var(--text-muted); font-size:0.9rem; margin:14px 0 0;">Последнее занятие: ${lastText}. Сегодняшний день обведён.</p>
    </div>
    <div class="card">
      <h3>Как держать серию</h3>
      <p style="color:var(--text-muted); margin:8px 0 14px;">Достаточно одного урока или одной тренировки в день. Рекорд не сбрасывается, даже если текущая серия прервётся.</p>
      <div style="display:flex; gap:10px; flex-wrap:wrap;">
  ${continueButton}
  <a class="btn ghost" href="#/practice">Практика слов</a>
</div>
    </div>`;
  renderRightRail();
}

function dayWord(n) {
  const n10 = n % 10, n100 = n % 100;
  if (n10 === 1 && n100 !== 11) return 'день';
  if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return 'дня';
  return 'дней';
}