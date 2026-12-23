// ============ DICTIONARY ============

let dictTab = 'words';
let dictView = 'list';
let dictSearch = '';
let dictLevel = 'all';
let dictFilter = 'all';
let dictPage = 1;
let dictEditId = null;
const DICT_PAGE_SIZE = 20;

// ============ HELPERS ============

function dictEscape(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[c]);
}

function dictArg(value) {
  return encodeURIComponent(String(value ?? ''));
}

function dictGetWords() {
  const st = Progress.get();
  const courseWords = (window.DICTIONARY_WORDS || []).filter(w => !w.isLetter);
  const customWords = st.customWords || [];

  return [
    ...courseWords.map(w => ({ ...w, source: 'course' })),
    ...customWords.map(w => ({ ...w, source: 'custom' }))
  ];
}

function dictIsFavorite(id) {
  return Progress.isWordFavorite(id);
}

// ============ FILTERS ============

function dictGetFilteredWords() {
  let words = dictGetWords();

  if (dictSearch.trim()) {
    const q = dictSearch.toLowerCase().trim();
    words = words.filter(w =>
      [w.ko, w.rom, w.ru].some(v => String(v || '').toLowerCase().includes(q))
    );
  }

  if (dictLevel !== 'all') {
    words = words.filter(w => String(w.level || '') === dictLevel);
  }

  if (dictFilter === 'favorites') words = words.filter(w => dictIsFavorite(w.id));
  if (dictFilter === 'custom') words = words.filter(w => w.source === 'custom');
  if (dictFilter === 'course') words = words.filter(w => w.source === 'course');

  return words.sort((a, b) => String(a.ko || '').localeCompare(String(b.ko || ''), 'ko'));
}

// ============ MAIN PAGE ============

function viewDictionary() {
  dictTab = 'words';
  dictPage = 1;
  dictRender();
}

function dictRender() {
  const app = document.getElementById('app');
  if (!app) return;

  const words = dictGetWords();
  const favorites = words.filter(w => dictIsFavorite(w.id)).length;
  const custom = words.filter(w => w.source === 'custom').length;

  app.innerHTML = `
    <div class="page-header">
      <h1>Словарь</h1>
      <p style="color:var(--text-muted);">Все изучаемые и добавленные тобой слова в одном месте.</p>
    </div>

    <div class="dict-tabs">
      <button class="dict-tab ${dictTab === 'words' ? 'active' : ''}" onclick="dictSwitchTab('words')">Слова</button>
      <button class="dict-tab ${dictTab === 'practice' ? 'active' : ''}" onclick="dictSwitchTab('practice')">Практика</button>
    </div>

    ${dictTab === 'words' ? dictRenderWordsPage(words, favorites, custom) : dictRenderPractice()}
  `;
}

// ============ WORDS PAGE ============

function dictRenderWordsPage(allWords, favorites, custom) {
  const words = dictGetFilteredWords();
  const totalPages = Math.max(1, Math.ceil(words.length / DICT_PAGE_SIZE));
  dictPage = Math.min(dictPage, totalPages);

  const start = (dictPage - 1) * DICT_PAGE_SIZE;
  const pageWords = words.slice(start, start + DICT_PAGE_SIZE);
  const levels = [...new Set(allWords.map(w => w.level).filter(Boolean))].sort();

  return `
    <div class="dict-page-stats">
      <div class="dict-stat">
        <div class="dict-stat-label">Всего слов</div>
        <div class="dict-stat-value">${allWords.length}</div>
      </div>
      <div class="dict-stat">
        <div class="dict-stat-label">Избранное</div>
        <div class="dict-stat-value">${favorites}</div>
      </div>
      <div class="dict-stat">
        <div class="dict-stat-label">Мои слова</div>
        <div class="dict-stat-value">${custom}</div>
      </div>
    </div>

    <div class="dict-toolbar">
      <div class="dict-search-row">
        <input class="dict-search" type="text" value="${dictEscape(dictSearch)}" placeholder="Поиск по корейскому, переводу или ромадзи..." oninput="dictSearchWords(this.value)">
        <button class="btn" onclick="dictOpenForm()">＋ Добавить слово</button>
      </div>

      <div class="dict-filter-row">
        <select class="dict-select" onchange="dictSetLevel(this.value)">
          <option value="all">Все уровни</option>
          ${levels.map(l => `<option value="${dictEscape(l)}" ${String(l) === dictLevel ? 'selected' : ''}>${dictEscape(l)}</option>`).join('')}
        </select>

        <select class="dict-select" onchange="dictSetFilter(this.value)">
          <option value="all" ${dictFilter === 'all' ? 'selected' : ''}>Все слова</option>
          <option value="favorites" ${dictFilter === 'favorites' ? 'selected' : ''}>Избранное</option>
          <option value="course" ${dictFilter === 'course' ? 'selected' : ''}>Из курса</option>
          <option value="custom" ${dictFilter === 'custom' ? 'selected' : ''}>Мои слова</option>
        </select>

        <div class="dict-view-switch">
          <button class="dict-view-btn ${dictView === 'list' ? 'active' : ''}" onclick="dictSetView('list')">Список</button>
          <button class="dict-view-btn ${dictView === 'table' ? 'active' : ''}" onclick="dictSetView('table')">Таблица</button>
        </div>
      </div>
    </div>

    <div class="dict-word-container">
      <div class="dict-word-header">
        <strong>Список слов</strong>
        <span class="dict-word-count">Найдено: ${words.length}</span>
      </div>

      ${pageWords.length
        ? (dictView === 'table' ? dictRenderTable(pageWords) : dictRenderList(pageWords))
        : `
          <div class="dict-empty">
            <div class="dict-empty-icon">📖</div>
            <div class="dict-empty-title">${allWords.length ? 'Слова не найдены' : 'Словарь пока пуст'}</div>
            <p class="dict-empty-text">${allWords.length ? 'Попробуй изменить поиск или фильтры.' : 'Слова из курса появятся здесь, когда мы добавим учебные материалы. Ты уже можешь добавлять свои.'}</p>
          </div>
        `
      }

      ${words.length > DICT_PAGE_SIZE ? dictRenderPagination(totalPages) : ''}
    </div>
  `;
}

// ============ LIST VIEW ============

function dictRenderList(words) {
  return `
    <div class="dict-word-list">
      ${words.map(w => `
        <div class="dict-word-row">
          <div class="dict-word-ko">${dictEscape(w.ko)}</div>
          <div class="dict-word-rom">${dictEscape(w.rom)}</div>
          <div class="dict-word-ru">${dictEscape(w.ru)}</div>
          <div class="dict-word-level">${dictEscape(w.level || '—')}</div>
          ${dictWordActions(w)}
        </div>
      `).join('')}
    </div>
  `;
}

// ============ TABLE VIEW ============

function dictRenderTable(words) {
  return `
    <div class="dict-table-wrap">
      <table class="dict-table">
        <thead>
          <tr>
            <th>Корейский</th>
            <th>Ромадзи</th>
            <th>Перевод</th>
            <th>Уровень</th>
            <th>Действия</th>
          </tr>
        </thead>
        <tbody>
          ${words.map(w => `
            <tr>
              <td><strong>${dictEscape(w.ko)}</strong></td>
              <td>${dictEscape(w.rom)}</td>
              <td>${dictEscape(w.ru)}</td>
              <td>${dictEscape(w.level || '—')}</td>
              <td>${dictWordActions(w)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

// ============ WORD ACTIONS ============

function dictWordActions(w) {
  const favorite = dictIsFavorite(w.id);
  const id = dictArg(w.id);

  return `
    <div class="dict-word-actions">
      <button class="dict-action-btn ${favorite ? 'favorite' : ''}" title="${favorite ? 'Убрать из избранного' : 'В избранное'}" onclick="dictToggleFavorite(decodeURIComponent('${id}'))">${favorite ? '★' : '☆'}</button>
      ${w.source === 'custom' ? `
        <button class="dict-action-btn" title="Редактировать" onclick="dictOpenForm(decodeURIComponent('${id}'))">✎</button>
        <button class="dict-action-btn" title="Удалить" onclick="dictDeleteWord(decodeURIComponent('${id}'))">×</button>
      ` : ''}
    </div>
  `;
}

// ============ PAGINATION ============

function dictRenderPagination(totalPages) {
  return `
    <div class="dict-pagination">
      <button class="btn ghost" onclick="dictChangePage(-1)" ${dictPage <= 1 ? 'disabled' : ''}>←</button>
      <span>${dictPage} / ${totalPages}</span>
      <button class="btn ghost" onclick="dictChangePage(1)" ${dictPage >= totalPages ? 'disabled' : ''}>→</button>
    </div>
  `;
}

// ============ CONTROLS ============

function dictSearchWords(value) {
  dictSearch = value;
  dictPage = 1;

  const app = document.getElementById('app');
  const input = app.querySelector('.dict-search');
  const pos = input?.selectionStart;

  dictRender();

  const newInput = app.querySelector('.dict-search');
  newInput?.focus();
  if (pos !== undefined) newInput?.setSelectionRange(pos, pos);
}

function dictSetLevel(value) {
  dictLevel = value;
  dictPage = 1;
  dictRender();
}

function dictSetFilter(value) {
  dictFilter = value;
  dictPage = 1;
  dictRender();
}

function dictSetView(value) {
  dictView = value;
  dictRender();
}

function dictChangePage(delta) {
  dictPage += delta;
  dictRender();
}

function dictSwitchTab(tab) {
  dictTab = tab;
  dictRender();
}

// ============ FAVORITES ============

function dictToggleFavorite(id) {
  Progress.toggleWordFavorite(id);
  dictRender();
}

// ============ DELETE WORD ============

function dictDeleteWord(id) {
  if (!confirm('Удалить это слово?')) return;
  Progress.deleteCustomWord(id);
  dictRender();
}

// ============ ADD / EDIT WORD ============

function dictOpenForm(id = null) {
  dictEditId = id;
  const word = id ? dictGetWords().find(w => String(w.id) === String(id)) : null;

  if (id && (!word || word.source !== 'custom')) return;

  document.getElementById('dict-word-modal')?.remove();

  const modal = document.createElement('div');
  modal.id = 'dict-word-modal';

  modal.innerHTML = `
    <div class="card" style="width:100%;max-width:480px;max-height:90vh;overflow:auto;">
      <h2>${word ? 'Редактировать слово' : 'Новое слово'}</h2>

      <form onsubmit="dictSaveWord(event)">
        <div class="add-word-grid">
          <label>Корейский
            <input class="dict-field" name="ko" required value="${dictEscape(word?.ko || '')}" placeholder="학교">
          </label>

          <label>Ромадзи
            <input class="dict-field" name="rom" value="${dictEscape(word?.rom || '')}" placeholder="hakgyo">
          </label>

          <label style="grid-column:span 2;">Перевод
            <input class="dict-field" name="ru" required value="${dictEscape(word?.ru || '')}" placeholder="школа">
          </label>

          <label>Уровень
            <input class="dict-field" name="level" value="${dictEscape(word?.level || '')}" placeholder="1급">
          </label>

          <label>Часть речи
            <input class="dict-field" name="type" value="${dictEscape(word?.type || '')}" placeholder="Существительное">
          </label>

          <label style="grid-column:span 2;">Пример на корейском
            <input class="dict-field" name="exampleKo" value="${dictEscape(word?.example?.ko || '')}" placeholder="학교에 가요.">
          </label>

          <label style="grid-column:span 2;">Перевод примера
            <input class="dict-field" name="exampleRu" value="${dictEscape(word?.example?.ru || '')}" placeholder="Я иду в школу.">
          </label>

          <button class="btn" type="submit">${word ? 'Сохранить' : 'Добавить слово'}</button>
          <button class="btn ghost" type="button" onclick="dictCloseForm()">Отмена</button>
        </div>
      </form>
    </div>
  `;

  modal.addEventListener('click', e => {
    if (e.target === modal) dictCloseForm();
  });

  document.body.appendChild(modal);
}

function dictSaveWord(event) {
  event.preventDefault();

  const data = new FormData(event.target);
  const ko = String(data.get('ko') || '').trim();
  const ru = String(data.get('ru') || '').trim();

  if (!ko || !ru) return;

  const word = {
    ko,
    rom: String(data.get('rom') || '').trim(),
    ru,
    level: String(data.get('level') || '').trim(),
    type: String(data.get('type') || '').trim(),
    example: {
      ko: String(data.get('exampleKo') || '').trim(),
      ru: String(data.get('exampleRu') || '').trim()
    }
  };

  if (dictEditId) {
    Progress.updateCustomWord(dictEditId, word);
  } else {
    Progress.addCustomWord(word);
  }

  dictCloseForm();
  dictRender();
}

function dictCloseForm() {
  document.getElementById('dict-word-modal')?.remove();
  dictEditId = null;
}

// ============ PRACTICE ============

function dictRenderPractice() {
  return `
    <div class="dict-word-container">
      <div class="dict-empty">
        <div class="dict-empty-icon">✏️</div>
        <div class="dict-empty-title">Практика слов</div>
        <p class="dict-empty-text">Здесь появятся упражнения для запоминания слов. Сначала подготовим список слов, а затем добавим тренировочные режимы.</p>
      </div>
    </div>
  `;
}