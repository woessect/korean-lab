function renderPracticeResult(container, opts) {
  const { emoji, title, subtitle, actions } = opts;

  container.innerHTML = `
    <div class="card" style="text-align:center;padding:34px 24px;">
      <div style="font-size:3rem;margin-bottom:8px;">${emoji}</div>
      <h2>${title}</h2>
      <p style="color:var(--text-muted);margin:8px 0 18px;">${subtitle}</p>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
        <button class="btn" id="res-repeat">🔄 Повторить</button>
        <button class="btn ghost" id="res-other-pack">📚 Другой урок</button>
        <button class="btn ghost" id="res-other-mode">🎮 Другие режимы</button>
      </div>
    </div>`;

  container.querySelector('#res-repeat').onclick = actions.repeat;
  container.querySelector('#res-other-pack').onclick = actions.otherPack;
  container.querySelector('#res-other-mode').onclick = actions.otherMode;

  if (typeof window.renderRightRail === 'function') window.renderRightRail();
}

function startPracticeCards(container, words, actions) {
  container.innerHTML = `
    <div class="card">
      <p style="color:var(--text-muted);margin-bottom:14px;">Переворачивай карточки, чтобы увидеть перевод. Когда закончишь — нажми «Завершить».</p>
      <div class="vocab-grid" id="pr-cards-grid"></div>
      <div style="margin-top:16px;">
        <button class="btn" id="pr-cards-done">✓ Завершить просмотр</button>
      </div>
    </div>`;

  const grid = document.getElementById('pr-cards-grid');

  words.forEach(w => {
    const card = document.createElement('div');
    card.className = 'flip-card';
    card.innerHTML = `
      <div class="flip-card-inner">
        <div class="flip-card-front">
          <div class="korean">${w.ko}</div>
          ${window.showRomaja() && w.rom ? `<div class="transcription-hint">${w.rom}</div>` : ''}
        </div>
        <div class="flip-card-back"><div>${w.ru}</div></div>
      </div>`;

    card.onclick = () => card.classList.toggle('flipped');
    grid.appendChild(card);
  });

  document.getElementById('pr-cards-done').onclick = () => {
    window.recordSessionStats('cards', words.length, words.length);
    renderPracticeResult(container, {
      emoji: '🃏',
      title: 'Карточки пройдены',
      subtitle: `Просмотрено ${words.length} слов. Прогресс сохранён.`,
      actions
    });
  };
}

function startMatchingGame(container, allWords, actions) {
  const pairs = shuffleArr(allWords).slice(0, Math.min(5, allWords.length));

  if (pairs.length < 2) {
    container.innerHTML = '<div class="card"><p>Для игры нужно хотя бы 2 слова.</p></div>';
    return;
  }

  let selectedKo = null, selectedRu = null;
  let matched = 0, attempts = 0, busy = false;

  const left = shuffleArr(pairs);
  const right = shuffleArr(pairs);

  container.innerHTML = `
    <div class="card">
      <p style="color:var(--text-muted);margin-bottom:8px;">Нажми корейское слово, затем его перевод.</p>
      <div class="match-board">
        <div class="match-col" id="match-left"></div>
        <div class="match-col" id="match-right"></div>
      </div>
    </div>`;

  const leftCol = document.getElementById('match-left');
  const rightCol = document.getElementById('match-right');

  left.forEach(w => {
    const btn = document.createElement('button');
    btn.className = 'match-btn';
    btn.dataset.id = w.id;
    btn.textContent = w.ko;
    btn.onclick = () => selectTile('ko', btn);
    leftCol.appendChild(btn);
  });

  right.forEach(w => {
    const btn = document.createElement('button');
    btn.className = 'match-btn';
    btn.dataset.id = w.id;
    btn.textContent = w.ru;
    btn.onclick = () => selectTile('ru', btn);
    rightCol.appendChild(btn);
  });

  function selectTile(side, btn) {
    if (busy || btn.classList.contains('matched')) return;

    if (side === 'ko') {
      selectedKo?.classList.remove('selected');
      selectedKo = btn;
    } else {
      selectedRu?.classList.remove('selected');
      selectedRu = btn;
    }

    btn.classList.add('selected');

    if (selectedKo && selectedRu) checkPair();
  }

  function checkPair() {
    attempts++;

    const a = selectedKo, b = selectedRu;
    selectedKo = null;
    selectedRu = null;

    if (a.dataset.id === b.dataset.id) {
      a.classList.remove('selected');
      b.classList.remove('selected');
      a.classList.add('matched');
      b.classList.add('matched');
      a.disabled = true;
      b.disabled = true;
      matched++;

      if (matched === pairs.length) finishMatching();
      return;
    }

    busy = true;
    a.classList.remove('selected');
    b.classList.remove('selected');
    a.classList.add('wrong');
    b.classList.add('wrong');

    setTimeout(() => {
      a.classList.remove('wrong');
      b.classList.remove('wrong');
      busy = false;
    }, 550);
  }

  function finishMatching() {
    const score = Math.max(0, Math.min(100, Math.round(pairs.length / Math.max(1, attempts) * 100)));

    window.recordSessionStats('matching', score, 100);
    renderPracticeResult(container, {
      emoji: '🎉',
      title: 'Все пары найдены!',
      subtitle: `Попыток: ${attempts} · Точность: ${score}%`,
      actions
    });
  }
}

function startAnagramGame(container, allWords, actions) {
  const words = shuffleArr(allWords).slice(0, Math.min(6, allWords.length));
  let idx = 0, correct = 0, tiles = [], selected = [], checked = false;

  function renderWord() {
    if (idx >= words.length) {
      const pct = words.length ? Math.round(correct / words.length * 100) : 0;

      window.recordSessionStats('anagram', correct, words.length);
      renderPracticeResult(container, {
        emoji: '🎉',
        title: 'Анаграмма пройдена!',
        subtitle: `Правильно: ${correct} из ${words.length} (${pct}%)`,
        actions
      });
      return;
    }

    const w = words[idx];
    const chars = [...w.ko].filter(ch => ch.trim() !== '');

    checked = false;
    selected = [];
    tiles = shuffleArr(chars.map((ch, i) => ({ id: i, ch, used: false })));

    container.innerHTML = `
      <div class="card">
        <div class="quiz-top">
          <span>Слово ${idx + 1} из ${words.length}</span>
          <span class="quiz-score">Верно: ${correct}</span>
        </div>
        <div class="dash-bar" style="margin-bottom:14px;">
          <div class="dash-bar-fill" style="width:${Math.round(idx / words.length * 100)}%"></div>
        </div>
        <h2>🔀 Составьте слово: «${w.ru}»</h2>
        ${window.showRomaja() && w.rom ? `<div class="transcription-hint">${w.rom}</div>` : ''}
        <div style="margin:8px 0;">
          <button class="btn ghost" id="ana-play">🔊 Прослушать</button>
        </div>
        <div class="anagram-answer" id="ana-answer"></div>
        <div class="anagram-tiles" id="ana-tiles"></div>
        <div class="quiz-actions">
          <button class="btn ghost" id="ana-back">← Убрать букву</button>
          <button class="btn ghost" id="ana-reset">Сбросить</button>
        </div>
        <div id="ana-fb" style="margin-top:12px;"></div>
      </div>`;

    document.getElementById('ana-play').onclick = () => speak(w.ko);

    document.getElementById('ana-back').onclick = () => {
      if (checked) return;
      const last = selected.pop();

      if (last) {
        last.used = false;
        renderTiles();
      }
    };

    document.getElementById('ana-reset').onclick = () => {
      if (checked) return;
      selected.forEach(t => t.used = false);
      selected = [];
      renderTiles();
    };

    renderTiles();
  }

  function renderTiles() {
    const answerEl = document.getElementById('ana-answer');
    const tilesEl = document.getElementById('ana-tiles');
    const charsLen = [...words[idx].ko].filter(ch => ch.trim() !== '').length;

    answerEl.textContent = selected.map(t => t.ch).join('') || '...';
    tilesEl.innerHTML = '';

    tiles.forEach(t => {
      const btn = document.createElement('button');
      btn.className = 'tile-btn';
      btn.textContent = t.ch;
      btn.disabled = t.used || checked;

      btn.onclick = () => {
        if (checked || t.used) return;

        t.used = true;
        selected.push(t);
        renderTiles();

        if (selected.length === charsLen) checkAnswer();
      };

      tilesEl.appendChild(btn);
    });
  }

  function checkAnswer() {
    const w = words[idx];
    const built = selected.map(t => t.ch).join('');
    const ok = normKo(built) === normKo(w.ko);
    const feedback = document.getElementById('ana-fb');

    checked = true;

    if (ok) {
      correct++;
      feedback.innerHTML = `<div class="quiz-feedback correct"><span>✓ Правильно! ${w.ko}</span></div>`;

      const next = document.createElement('button');
      next.className = 'btn';
      next.style.marginTop = '10px';
      next.textContent = idx + 1 >= words.length ? 'К результату →' : 'Далее →';
      next.onclick = () => {
        idx++;
        renderWord();
      };

      feedback.appendChild(next);
    } else {
      feedback.innerHTML = `<div class="quiz-feedback wrong"><span>✗ Получилось «${built}», а нужно «${w.ko}»</span></div>`;

      const retry = document.createElement('button');
      retry.className = 'btn ghost';
      retry.style.marginTop = '10px';
      retry.textContent = 'Попробовать снова';

      retry.onclick = () => {
        checked = false;
        selected = [];
        tiles = shuffleArr([...w.ko].filter(ch => ch.trim() !== '').map((ch, i) => ({
          id: i,
          ch,
          used: false
        })));

        feedback.innerHTML = '';
        renderTiles();
      };

      feedback.appendChild(retry);
    }

    renderTiles();
  }

  renderWord();
}