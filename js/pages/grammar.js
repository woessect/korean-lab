function viewGrammar() {
  const app = document.getElementById('app');
  const list = window.GRAMMAR_INDEX || [];

  app.innerHTML = `
    <h1>Грамматика</h1>
    <p style="color:var(--text-muted);margin-bottom:14px;">Выбери грамматику, чтобы посмотреть объяснение и примеры.</p>
    <div class="filter-row">
      <input class="exercise-input" id="g-search" placeholder="Найти грамматику (например, 은/는)" style="flex:1;min-width:200px;">
      <select class="exercise-input" id="g-level" style="max-width:140px;">
        <option value="all">Все 급</option>
        <option value="1">1급</option>
        <option value="2">2급</option>
        <option value="3">3급</option>
        <option value="4">4급</option>
        <option value="5">5급</option>
        <option value="6">6급</option>
      </select>
    </div>
    <div class="grammar-grid" id="g-grid"></div>`;

  const grid = document.getElementById('g-grid');
  const search = document.getElementById('g-search');
  const levelSel = document.getElementById('g-level');

  function renderList() {
    const q = search.value.trim().toLowerCase();
    const lvl = levelSel.value;
    const romaja = showRomaja();

    grid.innerHTML = '';

    list.filter(g =>
      (!q || g.ko.toLowerCase().includes(q) ||
        g.meaning.toLowerCase().includes(q) ||
        (g.rom || '').toLowerCase().includes(q)) &&
      (lvl === 'all' || String(g.level) === lvl)
    ).forEach(g => {
      const card = document.createElement('div');
      card.className = 'grammar-card';

      card.innerHTML = `
        <div class="badge" style="margin-bottom:6px;">${g.level}급</div>
        <div class="g-ko">${g.ko}</div>
        ${romaja && g.rom ? `<div class="g-rom">${g.rom}</div>` : ''}
        <div class="g-meaning">${g.meaning}</div>
        <div class="g-desc">${g.desc}</div>`;

      card.onclick = () => showGrammarModal(g);
      grid.appendChild(card);
    });

    if (!grid.children.length) {
      grid.innerHTML = '<p style="color:var(--text-muted);">Ничего не найдено.</p>';
    }
  }

  search.oninput = renderList;
  levelSel.onchange = renderList;
  renderList();
  renderRightRail();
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