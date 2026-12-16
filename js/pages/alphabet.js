// ============ ALPHABET OVERVIEW ============
function renderAlphabetOverview() {
  const groups = window.ALPHABET_GROUPS || [];
  return groups.map(g => {
    const tiles = g.ids.map(id => {
      const w = window.VOCABULARY[id]; if (!w) return '';
      return `<div class="alpha-tile" data-speak="${w.ko}" title="${w.name || ''} · ${w.ru}">
        <div class="alpha-char">${w.ko}</div>
        <div class="alpha-ru">${w.ru}</div>
        ${w.name ? `<div class="alpha-name">${w.name}</div>` : ''}
      </div>`;
    }).join('');
    return `<div class="alphabet-group"><h3>${g.title}</h3><div class="alphabet-grid">${tiles}</div></div>`;
  }).join('');
}