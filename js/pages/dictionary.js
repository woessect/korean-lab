let dictAddTab = 'word';
let dictSelectedSetId = '';
let dictLastError = '';

function viewDictionary() {
  const app = document.getElementById('app');
  const st = Progress.get();
  const customSets = st.customPacks || [];
  const customWords = st.customWords || [];

  const packsByLevel = [];

  window.CURRICULUM.levels.forEach((lvl, lIdx) => {
    const levelPacks = [];

    lvl.blocks.forEach(blk => blk.lessons.forEach(lid => {
      const lesson = window.LESSONS?.[lid];
      if (!lesson) return;

      const ids = lessonRealWordIds(lid);
      if (!ids.length) return;

      const learnedCount = ids.filter(id => st.wordsLearned.includes(id)).length;

      levelPacks.push({
        packId: 'lesson:' + lid,
        lessonId: lid,
        title: `${lIdx}급 · ${lesson.title}`,
        levelTitle: lvl.title,
        total: ids.length,
        learned: learnedCount
      });
    }));

    if (levelPacks.length) {
      packsByLevel.push({ levelNum: lIdx, lvl, packs: levelPacks });
    }
  });

  const courseWordIds = new Set();

  packsByLevel.forEach(group => {
    group.packs.forEach(pack => {
      lessonRealWordIds(pack.lessonId).forEach(id => courseWordIds.add(id));
    });
  });

  const learnedFromCourse = [...courseWordIds].filter(id => st.wordsLearned.includes(id)).length;

  app.innerHTML = `
    <h1>Мой словарь</h1>

    <div class="card">
      <div class="stat-grid">
        <div class="stat">
          <div class="value">${learnedFromCourse}/${courseWordIds.size}</div>
          <div class="label">Слов из уроков изучено</div>
        </div>
        <div class="stat">
          <div class="value">${customWords.length}</div>
          <div class="label">Своих слов</div>
        </div>
        <div class="stat">
          <div class="value">${customSets.length}</div>
          <div class="label">Моих наборов</div>
        </div>
      </div>
    </div>

    <div class="card">
      <h3 style="margin-bottom:8px;">📖 Как читать пометки у слов?</h3>
      <p style="color:var(--text-muted);font-size:.9rem;margin-bottom:14px;">
        Некоторые корейские слова имеют пометки, которые помогают понять,
        в каких ситуациях их лучше использовать.
      </p>

      <div style="display:grid;gap:12px;">
        <div>
          <span class="badge">Нейтральное</span>
          <p style="font-size:.88rem;color:var(--text-muted);margin:5px 0 0;">
            Обычное слово, которое подходит для большинства повседневных ситуаций.
          </p>
        </div>

        <div>
          <span class="badge">Вежливое</span>
          <p style="font-size:.88rem;color:var(--text-muted);margin:5px 0 0;">
            Вежливая форма, подходящая для общения с незнакомыми людьми,
            старшими и в официальных ситуациях.
          </p>
        </div>

        <div>
          <span class="badge">Неформальное</span>
          <p style="font-size:.88rem;color:var(--text-muted);margin:5px 0 0;">
            Используется в общении с друзьями, близкими и людьми, с которыми
            допустима неформальная речь. Само по себе не означает грубость.
          </p>
        </div>

        <div>
          <span class="badge">Разговорное</span>
          <p style="font-size:.88rem;color:var(--text-muted);margin:5px 0 0;">
            Часто встречается в повседневной устной речи.
          </p>
        </div>

        <div>
          <span class="badge" style="background:var(--error);color:white;">Грубое</span>
          <p style="font-size:.88rem;color:var(--text-muted);margin:5px 0 0;">
            Может звучать резко или невежливо. Следует избегать таких выражений
            при общении с незнакомыми людьми и старшими.
          </p>
        </div>
      </div>
    </div>

    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px;">
        <h2 style="margin:0;">Подборки слов по урокам</h2>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <a class="btn ghost" href="#/practice">🎮 Практика</a>
          <a class="btn" href="#/vocab-study/all">Изучить все слова</a>
        </div>
      </div>
      <div id="packs-list"></div>
    </div>

    <div class="card" id="my-words-unified">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
        <div>
          <h2 style="margin:0;">Мои слова и наборы</h2>
          <p style="color:var(--text-muted);font-size:.9rem;margin-top:4px;">
            Добавляй слова (в набор или без) и создавай свои наборы слов в одном месте.
          </p>
        </div>
        ${customWords.length ? '<a class="btn ghost" href="#/vocab-study/custom">Изучить все свои слова</a>' : ''}
      </div>

      <div class="dict-tabs">
        <button class="dict-tab ${dictAddTab === 'word' ? 'active' : ''}" data-dtab="word">➕ Добавить слово</button>
        <button class="dict-tab ${dictAddTab === 'set' ? 'active' : ''}" data-dtab="set">📦 Создать набор слов</button>
      </div>

      <div id="dict-form-area" style="margin-top:12px;"></div>
      <div class="dict-divider"></div>

      <div style="margin-bottom:16px;">
        <h3 style="margin-bottom:8px;">Мои наборы слов (${customSets.length})</h3>
        <div class="pack-list" id="custom-sets-list"></div>
      </div>

      <div>
        <h3 style="margin-bottom:8px;">Мои слова (${customWords.length})</h3>
        <div id="custom-words-list"></div>
      </div>
    </div>`;

  const packsList = document.getElementById('packs-list');

  if (!packsByLevel.length) {
    packsList.innerHTML = '<p style="color:var(--text-muted);">Пока нет подборок со словами.</p>';
  } else {
    packsByLevel.forEach(group => {
      const levelHeader = document.createElement('div');
      levelHeader.style.margin = '14px 0 8px';
      levelHeader.innerHTML = `<h3 style="margin:0;font-size:1.05rem;">${group.levelNum}급</h3>`;
      packsList.appendChild(levelHeader);

      const grid = document.createElement('div');
      grid.className = 'pack-list';

      group.packs.forEach(p => {
        const pct = p.total ? Math.round((p.learned / p.total) * 100) : 0;
        const div = document.createElement('div');
        div.className = 'pack-card';

        div.innerHTML = `
          <div class="pack-title">${p.title}</div>
          <div class="pack-meta">изучено ${p.learned} из ${p.total}</div>
          <div class="dash-bar">
            <div class="dash-bar-fill" style="width:${pct}%"></div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px;">
            <a class="btn" href="#/vocab-study/${p.packId}" style="padding:6px 12px;font-size:.85rem;">${p.learned > 0 ? 'Повторить' : 'Изучить'}</a>
            <a class="btn ghost" href="#/lesson/${p.lessonId}" style="padding:6px 12px;font-size:.85rem;">К уроку</a>
          </div>`;

        grid.appendChild(div);
      });

      packsList.appendChild(grid);
    });
  }

  function fillSetSelect(sel, selectedId, includeCreate) {
    let html = '<option value="">Без набора</option>';

    customSets.forEach(p => {
      html += `<option value="${p.id}" ${p.id === selectedId ? 'selected' : ''}>${escapeHtml(p.title)}</option>`;
    });

    if (includeCreate) {
      html += `<option value="__new__" ${selectedId === '__new__' ? 'selected' : ''}>➕ Создать новый набор…</option>`;
    }

    sel.innerHTML = html;
  }

  const formArea = document.getElementById('dict-form-area');

  function renderAddForm() {
    const errHtml = dictLastError
      ? `<div style="color:var(--error);font-size:.88rem;margin-top:8px;">${escapeHtml(dictLastError)}</div>`
      : '';

    if (dictAddTab === 'word') {
      formArea.innerHTML = `
        <div class="add-word-grid">
          <input class="exercise-input" id="new-ko" placeholder="Корейское слово (только хангыль, напр. 사과)" autocomplete="off">
          <input class="exercise-input" id="new-ru" placeholder="Перевод (по-русски)" autocomplete="off">
          <select class="exercise-input" id="new-pack-select"></select>
          <div id="inline-new-pack-wrap" style="display:none;">
            <input class="exercise-input" id="new-pack-inline" placeholder="Название нового набора" autocomplete="off">
          </div>
          <button class="btn" id="add-btn">Добавить слово</button>
        </div>
        ${errHtml}`;

      const sel = document.getElementById('new-pack-select');
      fillSetSelect(sel, dictSelectedSetId, true);

      const inlineWrap = document.getElementById('inline-new-pack-wrap');
      const syncInline = () => {
        inlineWrap.style.display = sel.value === '__new__' ? 'block' : 'none';
      };

      syncInline();

      sel.onchange = () => {
        dictSelectedSetId = sel.value;
        syncInline();
      };

      const HANGUL_RE = /^[\uAC00-\uD7AF\u1100-\u11FF\u3130-\u318F\s]+$/;

      document.getElementById('add-btn').onclick = () => {
        const koInput = document.getElementById('new-ko');
        const ruInput = document.getElementById('new-ru');
        const ko = koInput.value.trim();
        const ru = ruInput.value.trim();
        let packId = sel.value && sel.value !== '__new__' ? sel.value : null;

        dictLastError = '';

        if (!ko || !ru) {
          dictLastError = 'Заполни и корейское слово, и перевод.';
          renderAddForm();
          return;
        }

        if (!HANGUL_RE.test(ko)) {
          dictLastError = 'В поле корейского слова можно вводить только символы хангыля (без латиницы, кириллицы и цифр).';
          renderAddForm();
          return;
        }

        if (sel.value === '__new__') {
          const inlineInput = document.getElementById('new-pack-inline');
          const title = inlineInput ? inlineInput.value.trim() : '';

          if (!title) {
            dictLastError = 'Впиши название нового набора или выбери «Без набора».';
            renderAddForm();
            return;
          }

          const newSet = Progress.addCustomPack(title);
          packId = newSet.id;
        }

        Progress.addCustomWord({ ko, ru, packId });
        dictLastError = '';
        dictSelectedSetId = '';
        viewDictionary();
      };
    } else {
      formArea.innerHTML = `
        <div class="add-set-row">
          <input class="exercise-input" id="new-pack-title" placeholder="Название нового набора (например, Еда или Глаголы)" style="flex:1;min-width:200px;" autocomplete="off">
          <button class="btn" id="add-pack-btn">+ Создать набор</button>
        </div>
        ${errHtml}`;

      document.getElementById('add-pack-btn').onclick = () => {
        const input = document.getElementById('new-pack-title');
        const title = input.value.trim();

        if (!title) {
          dictLastError = 'Впиши название набора.';
          renderAddForm();
          return;
        }

        Progress.addCustomPack(title);
        dictLastError = '';
        viewDictionary();
      };
    }
  }

  formArea.parentElement.querySelectorAll('.dict-tab').forEach(btn => {
    btn.onclick = () => {
      dictAddTab = btn.dataset.dtab;
      dictLastError = '';

      formArea.parentElement.querySelectorAll('.dict-tab').forEach(b =>
        b.classList.toggle('active', b.dataset.dtab === dictAddTab)
      );

      renderAddForm();
    };
  });

  renderAddForm();

  const setsList = document.getElementById('custom-sets-list');

  if (!customSets.length) {
    setsList.innerHTML = '<p style="color:var(--text-muted);">Наборов пока нет. Создай первый на вкладке «Создать набор слов».</p>';
  } else {
    customSets.forEach(set => {
      const setWords = customWords.filter(w => w.packId === set.id);
      const div = document.createElement('div');
      div.className = 'pack-card';

      div.innerHTML = `
        <div class="pack-title">📦 ${escapeHtml(set.title)}</div>
        <div class="pack-meta">Набор слов · ${setWords.length} слов</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px;">
          ${setWords.length ? `<a class="btn" href="#/vocab-study/custompack:${set.id}" style="padding:6px 12px;font-size:.85rem;">Изучить</a>` : '<span class="badge">Пусто</span>'}
          <button class="btn ghost" data-del-set="${set.id}" style="padding:6px 12px;font-size:.85rem;color:var(--error);border-color:var(--error);">Удалить набор</button>
        </div>`;

      setsList.appendChild(div);
    });

    setsList.querySelectorAll('[data-del-set]').forEach(btn => {
      btn.onclick = () => {
        if (confirm('Удалить этот набор слов? Слова из него останутся в списке «Мои слова» без набора.')) {
          Progress.deleteCustomPack(btn.dataset.delSet);
          viewDictionary();
        }
      };
    });
  }

  const wordsList = document.getElementById('custom-words-list');

  if (!customWords.length) {
    wordsList.innerHTML = '<p style="color:var(--text-muted);">Ты ещё не добавил(а) свои слова.</p>';
  } else {
    customWords.forEach(w => {
      const row = document.createElement('div');
      row.className = 'pack-card';
      row.style.flexDirection = 'row';
      row.style.alignItems = 'center';
      row.style.justifyContent = 'space-between';
      row.style.flexWrap = 'wrap';
      row.style.gap = '10px';

      row.innerHTML = `
        <div style="min-width:140px;">
          <div style="font-size:1.25rem;font-weight:800;">${escapeHtml(w.ko)}</div>
          <div style="color:var(--text-muted);font-size:.92rem;">${escapeHtml(w.ru)}</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <select class="exercise-input" data-pack-for="${w.id}" style="max-width:180px;padding:6px 10px;"></select>
          <button class="btn ghost" data-del-word="${w.id}" style="padding:6px 10px;color:var(--error);border-color:var(--error);">🗑 Удалить</button>
        </div>`;

      const sel = row.querySelector('[data-pack-for]');
      fillSetSelect(sel, w.packId || '', false);

      sel.onchange = () => {
        Progress.updateCustomWordPack(w.id, sel.value || null);
        viewDictionary();
      };

      row.querySelector('[data-del-word]').onclick = () => {
        if (confirm(`Удалить слово «${w.ko}»?`)) {
          Progress.deleteCustomWord(w.id);
          viewDictionary();
        }
      };

      wordsList.appendChild(row);
    });
  }

  renderRightRail();
}