function viewGrammar() {
  const app = document.getElementById('app');
  const list = window.GRAMMAR_INDEX || [];

  // Рассчитываем уровень и прогресс XP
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

    <div class="grammar-header"><h1>Грамматика</h1><p>Изучай корейскую грамматику, разбирай правила и закрепляй знания.</p></div>

    <div class="grammar-tabs"><button class="grammar-tab active" type="button" data-tab="study">Изучение</button><button class="grammar-tab" type="button" data-tab="trainer">Тренажёр</button></div>
    
    <div class="grammar-tab-content" id="grammar-study-view"><div class="grammar-layout"><main class="grammar-main"><section class="grammar-review-banner"><div class="grammar-review-info"><h2>Пора повторить грамматику?</h2><p>Освежи знания и вспомни уже изученные правила.</p></div><button class="grammar-review-button" type="button" disabled>Начать тренировку</button></section><section class="grammar-catalog"><div class="grammar-catalog-heading"><h2>Темы грамматики</h2><div class="grammar-filters"><input class="exercise-input" id="g-search" placeholder="Поиск по грамматике..."><select class="exercise-input" id="g-level"><option value="all">Все уровни</option><option value="1">1급</option><option value="2">2급</option><option value="3">3급</option><option value="4">4급</option><option value="5">5급</option><option value="6">6급</option></select></div></div><div class="grammar-grid" id="g-grid"></div><button class="grammar-show-all" id="g-show-all" type="button">Показать все грамматики</button></section></main><aside class="grammar-sidebar"><section class="grammar-progress-card"><h3>Прогресс грамматики</h3><div class="grammar-progress-total"><span>Всего тем</span><strong>${list.length}</strong></div><div class="grammar-progress-item"><div class="grammar-progress-label"><span>Изучено тем</span><strong>—</strong></div><div class="grammar-progress-bar"><div style="width:0%"></div></div></div><div class="grammar-progress-item"><div class="grammar-progress-label"><span>Практика</span><strong>—</strong></div><div class="grammar-progress-bar"><div style="width:0%"></div></div></div><div class="grammar-progress-tests"><span>Результаты тестов</span><strong>—</strong></div></section><section class="grammar-byeori-tip"><div class="grammar-byeori-tip-heading"><span>별이</span><h3>Совет от Пёри</h3></div><p>Не пытайся запомнить все правила сразу. Изучай грамматику постепенно и обязательно возвращайся к пройденным темам!</p></section></aside></div></div>
    
    <div class="grammar-tab-content" id="grammar-trainer-view" style="display:none;"><section class="grammar-trainer-banner"><div class="grammar-trainer-banner-info"><h2>Тренажёр грамматики</h2><p>Проверь свои знания и закрепи изученный материал.</p><button class="grammar-trainer-start" type="button">Начать тренировку</button></div><div class="grammar-trainer-mascot"></div></section><section class="grammar-trainer-modes"><h2>Выбери режим тренировки</h2><div class="grammar-trainer-modes-grid"><button class="grammar-trainer-mode active" data-mode="random" type="button"><h3>Случайная тренировка</h3><p>Случайные задания по грамматике</p></button><button class="grammar-trainer-mode" data-mode="level" type="button"><h3>По уровню</h3><p>Тренировка грамматики выбранного уровня</p></button><button class="grammar-trainer-mode" data-mode="choose" type="button"><h3>Выбрать грамматику</h3><p>Самостоятельно выбери темы</p></button><button class="grammar-trainer-mode" data-mode="mistakes" type="button"><h3>Работа над ошибками</h3><p>Повтори темы, в которых ошибался</p></button></div></section><div class="grammar-trainer-bottom"><section class="grammar-trainer-stats"><h2>Твоя статистика</h2><div class="grammar-trainer-stats-grid"><div class="grammar-trainer-stat"><span>Общий прогресс</span><strong>0%</strong></div><div class="grammar-trainer-stat"><span>Изучено тем</span><strong>0 / ${list.length}</strong></div><div class="grammar-trainer-stat"><span>Тренировок</span><strong>0</strong></div><div class="grammar-trainer-stat"><span>Серия занятий</span><strong>0 дней</strong></div></div></section><div class="grammar-trainer-tip"><strong>Совет Пёри</strong><p>Регулярно повторяй грамматику, чтобы лучше запоминать правила!</p></div></div></div>
  `;

  const grammarTabs = document.querySelectorAll('.grammar-tab'); grammarTabs.forEach(tab => { tab.addEventListener('click', () => { grammarTabs.forEach(item => item.classList.toggle('active', item === tab)); const isTrainer = tab.dataset.tab === 'trainer'; document.getElementById('grammar-study-view').style.display = isTrainer ? 'none' : ''; document.getElementById('grammar-trainer-view').style.display = isTrainer ? '' : 'none'; }); });
  const grid = document.getElementById('g-grid');
  const search = document.getElementById('g-search');
  const levelSel = document.getElementById('g-level');
  const showAllBtn = document.getElementById('g-show-all');
  const trainerModes = document.querySelectorAll('.grammar-trainer-mode'); trainerModes.forEach(mode => { mode.addEventListener('click', () => { trainerModes.forEach(item => item.classList.toggle('active', item === mode)); }); });

  let showAll = false;

  function renderList() {
    const q = search.value.trim().toLowerCase();
    const lvl = levelSel.value;
    const romaja = showRomaja();

    const filtered = list.filter(g =>
      (!q ||
        g.ko.toLowerCase().includes(q) ||
        g.meaning.toLowerCase().includes(q) ||
        (g.rom || '').toLowerCase().includes(q)
      ) &&
      (lvl === 'all' || String(g.level) === lvl)
    );

    const visible = showAll || q || lvl !== 'all'
      ? filtered
      : filtered.slice(0, 6);

    grid.innerHTML = '';

    visible.forEach(g => {
      const card = document.createElement('div');
      card.className = 'grammar-card';

      card.innerHTML = `
        <div class="badge">${g.level}급</div>
        <div class="g-ko">${g.ko}</div>
        ${romaja && g.rom ? `<div class="g-rom">${g.rom}</div>` : ''}
        <div class="g-meaning">${g.meaning}</div>
        <span class="grammar-card-arrow">→</span>
      `;

      card.onclick = () => showGrammarModal(g);
      grid.appendChild(card);
    });

    if (!grid.children.length) {
      grid.innerHTML = '<p>Ничего не найдено.</p>';
    }

    showAllBtn.style.display =
      filtered.length > 6 && !q && lvl === 'all' ? '' : 'none';

    showAllBtn.textContent = showAll
      ? 'Свернуть'
      : 'Показать все грамматики';
  }

  search.oninput = () => {
    showAll = false;
    renderList();
  };

  levelSel.onchange = () => {
    showAll = false;
    renderList();
  };

  showAllBtn.onclick = () => {
    showAll = !showAll;
    renderList();
  };

  renderList();
}

function showGrammarModal(g) {
  const back = document.createElement('div');
  const romaja = showRomaja();

  back.className = 'modal-backdrop';
  back.innerHTML = `
    <div class="modal-box">
      <div class="badge" style="margin-bottom:8px;">${g.level}급 · Грамматика</div>
      <h2 style="font-size:1.7rem;">${g.ko}</h2>
      ${romaja && g.rom ? `<div class="transcription-hint">${g.rom}</div>` : ''}
      <p style="font-weight:700;margin:12px 0 6px;">${g.meaning}</p>
      <p style="color:var(--text-muted);margin-bottom:14px;">${g.desc}</p>
      <h3>Примеры</h3>
      ${(g.examples || []).map(ex => `
        <div class="example">
          <div class="ko">${ex.ko} <button class="speak-btn" data-ko="${ex.ko}">🔊</button></div>
          ${romaja && ex.rom ? `<div class="rom">${ex.rom}</div>` : ''}
          <div class="ru">${ex.ru}</div>
        </div>`).join('')}
      <div style="margin-top:16px;text-align:right;">
        <button class="btn" data-close>Закрыть</button>
      </div>
    </div>`;

  back.onclick = e => {
    if (e.target === back || e.target.hasAttribute('data-close')) back.remove();
  };

  back.querySelectorAll('[data-ko]').forEach(btn => {
    btn.onclick = () => speak(btn.dataset.ko);
  });

  document.body.appendChild(back);
}