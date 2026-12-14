// ============ ОБЩИЕ УТИЛИТЫ ============
function shuffleArr(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function normKo(s) {
  return String(s || '').toLowerCase().replace(/[\s.,!?~"'()]/g, '');
}

function getPracticeWords(packId) {
  const st = Progress.get();
  if (packId === 'custom') return st.customWords.map(w => ({ ...w }));
  if (packId === 'all') {
    const ids = [];
    window.CURRICULUM.levels.forEach(l => l.blocks.forEach(b => b.lessons.forEach(lid => {
      lessonRealWordIds(lid).forEach(id => ids.push(id));
    })));
    return [...new Set(ids)].map(id => ({ id, ...window.VOCABULARY[id] })).filter(w => w.ko && w.ru);
  }
  if (packId.startsWith('lesson:')) {
    const lid = packId.slice('lesson:'.length);
    return lessonRealWordIds(lid).map(id => ({ id, ...window.VOCABULARY[id] })).filter(w => w.ko && w.ru);
  }
  return [];
}

function pickDistractors(target, field, count = 3) {
  const pool = getAllRealWordEntries()
    .filter(w => w[field] && w[field] !== target[field])
    .map(w => w[field]);
  const uniq = [...new Set(pool)].sort(() => Math.random() - 0.5);
  const fallback = field === 'ru' ? ['вода', 'дом', 'книга', 'да'] : ['물', '집', '책', '네'];
  for (const f of fallback) {
    if (uniq.length >= count) break;
    if (f !== target[field] && !uniq.includes(f)) uniq.push(f);
  }
  return uniq.slice(0, count);
}

// ============ ГЕНЕРАЦИЯ ВОПРОСОВ ============
function makeQuestion(word, type) {
  if (type === 'mcq_ru') {
    const opts = shuffleArr([word.ru, ...pickDistractors(word, 'ru', 3)]);
    return {
      type: 'mcq', word, prompt: `Что означает «${word.ko}»?`,
      options: opts, correctIndex: opts.indexOf(word.ru),
      answerText: word.ru, autoSpeak: word.ko
    };
  }
  if (type === 'mcq_ko') {
    const opts = shuffleArr([word.ko, ...pickDistractors(word, 'ko', 3)]);
    return {
      type: 'mcq', word, prompt: `Как будет по-корейски «${word.ru}»?`,
      options: opts, correctIndex: opts.indexOf(word.ko),
      answerText: word.ko
    };
  }
  if (type === 'listening') {
    const opts = shuffleArr([word.ru, ...pickDistractors(word, 'ru', 3)]);
    return {
      type: 'listening', word, prompt: '🎧 Послушай слово и выбери перевод',
      options: opts, correctIndex: opts.indexOf(word.ru),
      answerText: word.ru, autoSpeak: word.ko
    };
  }
  if (type === 'writing') {
    return { type: 'writing', word, prompt: `Напиши по-корейски: «${word.ru}»`, answer: word.ko };
  }
  return { type: 'speech', word, prompt: `Произнеси слово «${word.ko}»`, answer: word.ko };
}

function buildQuestionQueue(words, forcedMode = null) {
  if (!words.length) return [];
  const queue = [];
  if (forcedMode === 'quiz') {
    words.forEach(w => queue.push(makeQuestion(w, Math.random() > 0.5 ? 'mcq_ru' : 'mcq_ko')));
  } else if (forcedMode === 'writing') {
    words.forEach(w => queue.push(makeQuestion(w, 'writing')));
  } else if (forcedMode === 'listening') {
    words.forEach(w => queue.push(makeQuestion(w, 'listening')));
  } else {
    // Смешанный режим (тренажёр перед уроком)
    const types = ['mcq_ru', 'listening', 'writing', 'mcq_ko', 'speech'];
    let tIdx = 0;
    words.forEach(w => {
      queue.push(makeQuestion(w, types[tIdx % types.length]));
      tIdx++;
    });
    if (words.length <= 8) {
      words.forEach(w => {
        const t = types[tIdx % types.length];
        tIdx++;
        queue.push(makeQuestion(w, t));
      });
    }
  }
  // Перемешиваем и стараемся не ставить одно слово подряд
  let shuffled = shuffleArr(queue);
  for (let i = 1; i < shuffled.length; i++) {
    if (shuffled[i].word.id === shuffled[i - 1].word.id && i + 1 < shuffled.length) {
      [shuffled[i], shuffled[i + 1]] = [shuffled[i + 1], shuffled[i]];
    }
  }
  return shuffled;
}

// ============ УНИВЕРСАЛЬНЫЙ ПОШАГОВЫЙ КВИЗ ============
// options: { container, questions, title, backHref, onFinish(correct, total), mode, markWords, packId, lessonId }
function runQuizWizard(opts) {
  const { container, questions, title, backHref, onFinish, mode } = opts;
  let idx = 0;
  let correct = 0;
  let answered = false;

  function render() {
    if (idx >= questions.length) {
      finish();
      return;
    }
    const q = questions[idx];
    answered = false;

    container.innerHTML = `
      <div style="margin-bottom:12px;">
        <a href="${backHref || '#/course'}" style="color:var(--text-muted); font-size:0.9rem;">← Назад</a>
      </div>
      <h1>${title}</h1>
      <div class="quiz-top">
        <span>Вопрос ${idx + 1} из ${questions.length}</span>
        <span class="quiz-score">Правильно: ${correct}</span>
      </div>
      <div class="dash-bar" style="margin-bottom:16px;">
        <div class="dash-bar-fill" style="width:${Math.round((idx / questions.length) * 100)}%"></div>
      </div>
      <div class="quiz-card" id="quiz-card"></div>
    `;

    const card = document.getElementById('quiz-card');

    if (q.type === 'mcq' || q.type === 'listening') {
      card.innerHTML = `<div class="quiz-prompt">${q.prompt}</div>`;
      if (q.type === 'listening') {
        card.innerHTML += `<div style="margin-bottom:14px;"><button class="btn ghost" id="q-play">🔊 Прослушать ещё раз</button></div>`;
      }
      q.options.forEach((opt, i) => {
        const b = document.createElement('button');
        b.className = 'exercise-option';
        b.textContent = opt;
        b.onclick = () => {
          if (answered) return;
          answered = true;
          card.querySelectorAll('.exercise-option').forEach(x => x.disabled = true);
          const ok = i === q.correctIndex;
          if (ok) { b.classList.add('correct'); correct++; }
          else {
            b.classList.add('wrong');
            card.querySelectorAll('.exercise-option')[q.correctIndex].classList.add('correct');
          }
          showFeedback(card, ok, q);
        };
        card.appendChild(b);
      });
      if (q.type === 'listening') {
        card.querySelector('#q-play').onclick = () => speak(q.word.ko);
        setTimeout(() => speak(q.word.ko), 250);
      }
      if (q.autoSpeak && q.type !== 'listening') {
        // при желании можно озвучить вручную
      }
    }
    else if (q.type === 'writing') {
      card.innerHTML = `
        <div class="quiz-prompt">${q.prompt}</div>
        ${showRomaja() && q.word.rom ? `<div class="transcription-hint" style="margin-bottom:10px;">Подсказка: ${q.word.rom}</div>` : ''}
        <input class="exercise-input" id="q-input" placeholder="Введите по-корейски..." autocomplete="off">
        <div class="quiz-actions">
          <button class="btn" id="q-check">Проверить</button>
        </div>`;
      const input = card.querySelector('#q-input');
      const checkBtn = card.querySelector('#q-check');
      function check() {
        if (answered) return;
        answered = true;
        const ok = normKo(input.value) === normKo(q.word.ko);
        if (ok) correct++;
        input.disabled = true;
        checkBtn.disabled = true;
        showFeedback(card, ok, { ...q, answerText: q.word.ko });
      }
      checkBtn.onclick = check;
      input.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
      setTimeout(() => input.focus(), 100);
    }
    else if (q.type === 'speech') {
      card.innerHTML = `
        <div class="quiz-prompt">${q.prompt}</div>
        <div class="quiz-big-word">${q.word.ko}</div>
        ${showRomaja() && q.word.rom ? `<div class="transcription-hint" style="text-align:center; margin-bottom:10px;">${q.word.rom}</div>` : ''}
        <div style="text-align:center; color:var(--text-muted); margin-bottom:14px;">${q.word.ru}</div>
        <div class="quiz-actions">
          <button class="btn ghost" id="q-ref">🔊 Эталон</button>
          <button class="btn" id="q-mic">🎤 Сказать в микрофон</button>
          <button class="btn ghost" id="q-self">✓ Я произнёс(ла)</button>
        </div>
        <div id="q-speech-res" style="margin-top:12px; color:var(--text-muted);"></div>`;
      const res = card.querySelector('#q-speech-res');
      card.querySelector('#q-ref').onclick = () => speak(q.word.ko);
      card.querySelector('#q-mic').onclick = () => {
        res.textContent = 'Слушаю...';
        listenSpeech((said) => {
          if (!said) {
            res.textContent = 'Не удалось распознать. Попробуй ещё раз или нажми «Я произнёс(ла)».';
            return;
          }
          const ok = normKo(said) === normKo(q.word.ko) || normKo(said).includes(normKo(q.word.ko));
          res.innerHTML = ok
            ? `<span style="color:var(--success)">✓ Распознано: ${said} — отлично!</span>`
            : `Распознано: «${said}». Эталон: «${q.word.ko}». Попробуй ещё раз.`;
          if (ok && !answered) {
            answered = true;
            correct++;
            showFeedback(card, true, { ...q, answerText: q.word.ko });
          }
        });
      };
      card.querySelector('#q-self').onclick = () => {
        if (answered) return;
        answered = true;
        correct++;
        showFeedback(card, true, { ...q, answerText: q.word.ko });
      };
      setTimeout(() => speak(q.word.ko), 250);
    }
  }

  function showFeedback(card, ok, q) {
    const existing = card.querySelector('.quiz-feedback');
    if (existing) existing.remove();
    const fb = document.createElement('div');
    fb.className = 'quiz-feedback ' + (ok ? 'correct' : 'wrong');
    const right = q.word.ko + ' — ' + q.word.ru;
    fb.innerHTML = `<span>${ok ? '✓ Верно!' : '✗ Не совсем. Правильно: ' + right}</span>`;
    const nextBtn = document.createElement('button');
    nextBtn.className = 'btn';
    nextBtn.textContent = idx + 1 >= questions.length ? 'К результату →' : 'Далее →';
    nextBtn.onclick = () => { idx++; render(); };
    fb.appendChild(nextBtn);
    card.appendChild(fb);
  }

  function finish() {
    const total = questions.length;
    const pct = total ? Math.round((correct / total) * 100) : 0;
    if (onFinish) onFinish(correct, total);
    container.innerHTML = `
      <div class="card" style="text-align:center; padding:34px 24px;">
        <div style="font-size:3rem; margin-bottom:8px;">${pct >= 80 ? '🎉' : '💪'}</div>
        <h1>Результат: ${pct}%</h1>
        <p style="color:var(--text-muted); margin:8px 0 18px;">
          Правильно: ${correct} из ${total}. Прогресс сохранён.
        </p>
        <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
          ${opts.lessonId ? `<a class="btn" href="#/lesson/${opts.lessonId}">Перейти к уроку →</a>` : ''}
          <a class="btn ghost" href="${backHref || '#/practice'}">Назад</a>
          <button class="btn ghost" id="q-restart">Пройти ещё раз</button>
        </div>
      </div>`;
    const restart = container.querySelector('#q-restart');
    if (restart) restart.onclick = () => {
      idx = 0; correct = 0;
      render();
    };
    renderRightRail();
  }

  render();
}

// ============ ТРЕНАЖЁР ПЕРЕД УРОКОМ (#/vocab-study/...) ============
function renderVocabStudyWizard(packId) {
  const app = document.getElementById('app');
  const words = getPracticeWords(packId);
  if (!words.length) {
    app.innerHTML = '<div class="card"><p>В этой подборке пока нет слов.</p><a class="btn" href="#/dictionary">К словарю</a></div>';
    return;
  }

  const isLessonPack = packId.startsWith('lesson:');
  const lessonId = isLessonPack ? packId.slice('lesson:'.length) : null;
  const lessonObj = lessonId ? window.LESSONS?.[lessonId] : null;
  const packTitle = isLessonPack
    ? (lessonObj ? `Слова к уроку: ${lessonObj.title}` : 'Изучение слов')
    : packId === 'custom' ? 'Мои слова' : 'Все слова курса';
  const backHref = isLessonPack ? '#/course' : '#/dictionary';

  app.innerHTML = `
    <div style="margin-bottom:10px;">
      <a href="${backHref}" style="color:var(--text-muted); font-size:0.9rem;">← Назад</a>
    </div>
    <h1>${packTitle}</h1>
    <div class="study-step-bar">
      <span class="study-step active" id="st-1">1. Карточки</span>
      <span>→</span>
      <span class="study-step" id="st-2">2. Проверка</span>
    </div>
    <div id="study-stage"></div>
  `;
  const stage = document.getElementById('study-stage');

  // Шаг 1: Карточки
  stage.innerHTML = `
    <div class="card">
      <p style="color:var(--text-muted); margin-bottom:14px;">
        Нажимай на карточку, чтобы перевернуть перевод. Кнопка 🔊 на карточке озвучит слово. Когда запомнишь — переходи к проверке.
      </p>
      <div class="vocab-grid" id="cards-grid"></div>
      <div style="margin-top:18px; display:flex; gap:10px; flex-wrap:wrap;">
        <button class="btn" id="to-test-btn">Я запомнил(а) → К проверке</button>
        ${isLessonPack ? `<a class="btn ghost" href="#/lesson/${lessonId}">Пропустить и перейти к уроку</a>` : ''}
      </div>
    </div>`;

  const grid = document.getElementById('cards-grid');
  words.forEach(w => {
    const fc = document.createElement('div');
    fc.className = 'flip-card';
    fc.innerHTML = `
      <div class="flip-card-inner">
        <div class="flip-card-front">
          <div class="korean">${w.ko}</div>
          ${showRomaja() && w.rom ? `<div class="transcription-hint">${w.rom}</div>` : ''}
        </div>
        <div class="flip-card-back"><div>${w.ru}</div></div>
      </div>`;
    fc.onclick = () => fc.classList.toggle('flipped');
    grid.appendChild(fc);
  });

  document.getElementById('to-test-btn').onclick = () => {
    document.getElementById('st-1').classList.remove('active');
    document.getElementById('st-2').classList.add('active');
    const questions = buildQuestionQueue(words, null); // смешанный режим
    runQuizWizard({
      container: stage,
      questions,
      title: `${packTitle} — проверка`,
      backHref,
      lessonId,
      mode: 'vocab',
      onFinish: (correct, total) => {
        words.forEach(w => { if (w.id) Progress.markWordLearned(w.id); });
        Progress.markPackStudied(packId);
        recordSessionStats('vocab', correct, total);
      }
    });
  };
  renderRightRail();
}

// ============ ХАБ «ПРАКТИКА СЛОВ» (в стиле Hango) ============
let practiceSelectedPack = 'all';
let practiceStageMode = null;

function buildPracticePacks() {
  const packs = [{ id: 'all', title: 'Все слова курса' }];
  window.CURRICULUM.levels.forEach(lvl => {
    lvl.blocks.forEach(blk => {
      blk.lessons.forEach(lid => {
        const ids = lessonRealWordIds(lid);
        if (ids.length) {
          const lesson = window.LESSONS?.[lid];
          packs.push({ id: 'lesson:' + lid, title: (lesson ? lesson.title : lid) + ` (${ids.length})` });
        }
      });
    });
  });
  const st = Progress.get();
  if (st.customWords.length) packs.push({ id: 'custom', title: `Мои слова (${st.customWords.length})` });
  return packs;
}

function viewPractice() {
  const app = document.getElementById('app');
  practiceStageMode = null;

  app.innerHTML = `
    <div class="practice-hero">
      <span class="ph-tag">한국어 · PRACTICE</span>
      <h1>Учим корейский вместе</h1>
      <p>Выбирай набор слов и активность — и прокачивай знания каждый день.</p>
    </div>

    <div class="card">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:12px;">
        <h2 style="margin:0;">Практика слов</h2>
        <select class="exercise-input" id="pack-select" style="max-width:320px;"></select>
      </div>
      <div class="mode-grid" id="modes-grid"></div>
    </div>
    <div id="practice-stage"></div>
  `;

  const sel = document.getElementById('pack-select');
  const packs = buildPracticePacks();
  if (!packs.find(p => p.id === practiceSelectedPack)) practiceSelectedPack = 'all';
  packs.forEach(p => {
    const o = document.createElement('option');
    o.value = p.id; o.textContent = p.title;
    if (p.id === practiceSelectedPack) o.selected = true;
    sel.appendChild(o);
  });
  sel.onchange = () => { practiceSelectedPack = sel.value; };

  const modes = [
    { id: 'cards', icon: '🃏', title: 'Карточки', desc: 'Переворачивайте карточки для перевода' },
    { id: 'quiz', icon: '❓', title: 'Квиз', desc: 'Выберите правильный перевод' },
    { id: 'writing', icon: '⌨️', title: 'Письмо', desc: 'Печатайте слово на корейской клавиатуре' },
    { id: 'listening', icon: '🔊', title: 'Аудирование', desc: 'Прослушайте и выберите перевод' },
    { id: 'matching', icon: '🔗', title: 'Соединение', desc: 'Соедините корейские слова с переводом' },
    { id: 'anagram', icon: '🔀', title: 'Анаграмма', desc: 'Составьте слово из слогов' }
  ];

  const grid = document.getElementById('modes-grid');
  modes.forEach(m => {
    const d = document.createElement('div');
    d.className = 'mode-card';
    d.innerHTML = `
      <div class="m-icon">${m.icon}</div>
      <div class="m-title">${m.title}</div>
      <div class="m-desc">${m.desc}</div>`;
    d.onclick = () => startPracticeMode(m.id);
    grid.appendChild(d);
  });

  renderRightRail();
}

function startPracticeMode(mode) {
  const stage = document.getElementById('practice-stage');
  const words = getPracticeWords(practiceSelectedPack);
  if (words.length < 1) {
    stage.innerHTML = '<div class="card"><p>В выбранном наборе нет слов.</p></div>';
    return;
  }
  const backBtnHtml = `<div style="margin-bottom:10px;"><button class="btn ghost" id="back-to-modes">← К активностям</button></div>`;
  stage.innerHTML = backBtnHtml + '<div id="mode-inner"></div>';
  document.getElementById('back-to-modes').onclick = () => {
    stage.innerHTML = '';
    window.scrollTo(0, 0);
  };
  const inner = document.getElementById('mode-inner');

  if (mode === 'cards') {
    inner.innerHTML = `
      <div class="card">
        <h2>🃏 Карточки</h2>
        <p style="color:var(--text-muted); margin-bottom:14px;">Переворачивай карточки. Когда закончишь — нажми «Завершить».</p>
        <div class="vocab-grid" id="pr-cards-grid"></div>
        <div style="margin-top:16px;">
          <button class="btn" id="pr-cards-done">✓ Завершить просмотр</button>
        </div>
      </div>`;
    const g = document.getElementById('pr-cards-grid');
    words.forEach(w => {
      const fc = document.createElement('div');
      fc.className = 'flip-card';
      fc.innerHTML = `
        <div class="flip-card-inner">
          <div class="flip-card-front">
            <div class="korean">${w.ko}</div>
            ${showRomaja() && w.rom ? `<div class="transcription-hint">${w.rom}</div>` : ''}
          </div>
          <div class="flip-card-back"><div>${w.ru}</div></div>
        </div>`;
      fc.onclick = () => fc.classList.toggle('flipped');
      g.appendChild(fc);
    });
    document.getElementById('pr-cards-done').onclick = () => {
      recordSessionStats('cards', words.length, words.length);
      inner.innerHTML = `<div class="card" style="text-align:center; padding:30px;"><h2>✓ Просмотр завершён</h2><p style="color:var(--text-muted); margin:8px 0 16px;">Серия и статистика обновлены.</p><button class="btn ghost" id="pr-again">К активностям</button></div>`;
      document.getElementById('pr-again').onclick = () => { stage.innerHTML = ''; };
      renderRightRail();
    };
    return;
  }

  if (mode === 'matching') {
    startMatchingGame(inner, words);
    return;
  }
  if (mode === 'anagram') {
    startAnagramGame(inner, words);
    return;
  }

  // quiz / writing / listening — один вопрос на экран
  const forced = mode === 'quiz' ? 'quiz' : mode;
  const labels = { quiz: '❓ Квиз', writing: '⌨️ Письмо', listening: '🔊 Аудирование' };
  const questions = buildQuestionQueue(words, forced);
  runQuizWizard({
    container: inner,
    questions,
    title: labels[mode] || 'Практика',
    backHref: '#/practice',
    mode,
    onFinish: (correct, total) => {
      recordSessionStats(mode, correct, total);
    }
  });
}

// ============ ИГРА «СОЕДИНЕНИЕ» (ПАРЫ) ============
function startMatchingGame(container, allWords) {
  const pairs = shuffleArr(allWords).slice(0, Math.min(5, allWords.length));
  if (pairs.length < 2) {
    container.innerHTML = '<div class="card"><p>Нужно хотя бы 2 слова для игры.</p></div>';
    return;
  }
  let selectedKo = null;
  let selectedRu = null;
  let matched = 0;
  let attempts = 0;
  let busy = false;

  const left = shuffleArr(pairs);
  const right = shuffleArr(pairs);

  container.innerHTML = `
    <div class="card">
      <h2>🔗 Соединение</h2>
      <p style="color:var(--text-muted); margin-bottom:8px;">Нажми корейское слово, затем его перевод.</p>
      <div class="match-board">
        <div class="match-col" id="match-left"></div>
        <div class="match-col" id="match-right"></div>
      </div>
    </div>`;
  const leftCol = document.getElementById('match-left');
  const rightCol = document.getElementById('match-right');

  left.forEach(w => {
    const b = document.createElement('button');
    b.className = 'match-btn';
    b.dataset.id = w.id;
    b.textContent = w.ko;
    b.onclick = () => selectTile('ko', b);
    leftCol.appendChild(b);
  });
  right.forEach(w => {
    const b = document.createElement('button');
    b.className = 'match-btn';
    b.dataset.id = w.id;
    b.textContent = w.ru;
    b.onclick = () => selectTile('ru', b);
    rightCol.appendChild(b);
  });

  function selectTile(side, btn) {
    if (busy || btn.classList.contains('matched')) return;
    if (side === 'ko') {
      if (selectedKo) selectedKo.classList.remove('selected');
      selectedKo = btn;
      btn.classList.add('selected');
    } else {
      if (selectedRu) selectedRu.classList.remove('selected');
      selectedRu = btn;
      btn.classList.add('selected');
    }
    if (selectedKo && selectedRu) checkPair();
  }

  function checkPair() {
    attempts++;
    const a = selectedKo, b = selectedRu;
    selectedKo = null; selectedRu = null;
    if (a.dataset.id === b.dataset.id) {
      a.classList.remove('selected'); b.classList.remove('selected');
      a.classList.add('matched'); b.classList.add('matched');
      a.disabled = true; b.disabled = true;
      matched++;
      if (matched === pairs.length) finishMatching();
    } else {
      busy = true;
      a.classList.remove('selected'); b.classList.remove('selected');
      a.classList.add('wrong'); b.classList.add('wrong');
      setTimeout(() => {
        a.classList.remove('wrong'); b.classList.remove('wrong');
        busy = false;
      }, 550);
    }
  }

  function finishMatching() {
    const score = Math.max(0, Math.min(100, Math.round((pairs.length / Math.max(1, attempts)) * 100)));
    recordSessionStats('matching', score, 100);
    container.innerHTML = `
      <div class="card" style="text-align:center; padding:30px;">
        <div style="font-size:3rem;">🎉</div>
        <h2>Все пары найдены!</h2>
        <p style="color:var(--text-muted); margin:8px 0 16px;">Попыток: ${attempts} · Точность: ${score}%</p>
        <a class="btn ghost" href="#/practice">К активностям</a>
      </div>`;
    renderRightRail();
  }
}

// ============ ИГРА «АНАГРАММА» ============
function startAnagramGame(container, allWords) {
  const words = shuffleArr(allWords).slice(0, Math.min(6, allWords.length));
  let idx = 0;
  let correct = 0;
  let tiles = [];
  let selected = [];
  let checked = false;

  function renderWord() {
    if (idx >= words.length) {
      const pct = words.length ? Math.round((correct / words.length) * 100) : 0;
      recordSessionStats('anagram', correct, words.length);
      container.innerHTML = `
        <div class="card" style="text-align:center; padding:30px;">
          <div style="font-size:3rem;">🎉</div>
          <h2>Анаграмма пройдена!</h2>
          <p style="color:var(--text-muted); margin:8px 0 16px;">Правильно: ${correct} из ${words.length} (${pct}%)</p>
          <a class="btn ghost" href="#/practice">К активностям</a>
        </div>`;
      renderRightRail();
      return;
    }
    const w = words[idx];
    checked = false;
    selected = [];
    tiles = shuffleArr([...w.ko].map((ch, i) => ({ id: i, ch, used: false })));

    container.innerHTML = `
      <div class="card">
        <div class="quiz-top">
          <span>Слово ${idx + 1} из ${words.length}</span>
          <span class="quiz-score">Верно: ${correct}</span>
        </div>
        <h2>🔀 Составьте слово: «${w.ru}»</h2>
        ${showRomaja() && w.rom ? `<div class="transcription-hint">${w.rom}</div>` : ''}
        <div style="margin:8px 0;"><button class="btn ghost" id="ana-play">🔊 Прослушать</button></div>
        <div class="anagram-answer" id="ana-answer"></div>
        <div class="anagram-tiles" id="ana-tiles"></div>
        <div class="quiz-actions">
          <button class="btn ghost" id="ana-back">← Убрать букву</button>
          <button class="btn ghost" id="ana-reset">Сбросить</button>
        </div>
        <div id="ana-fb" style="margin-top:12px;"></div>
      </div>`;
    document.getElementById('ana-play').onclick = () => speak(w.ko);
    renderTiles();
  }

  function renderTiles() {
    const w = words[idx];
    const answerEl = document.getElementById('ana-answer');
    const tilesEl = document.getElementById('ana-tiles');
    answerEl.textContent = selected.map(t => t.ch).join('') || '...';
    tilesEl.innerHTML = '';
    tiles.forEach(t => {
      const b = document.createElement('button');
      b.className = 'tile-btn';
      b.textContent = t.ch;
      b.disabled = t.used || checked;
      b.onclick = () => {
        if (checked || t.used) return;
        t.used = true;
        selected.push(t);
        renderTiles();
        if (selected.length === [...w.ko].length) checkAnswer();
      };
      tilesEl.appendChild(b);
    });
  }

  function checkAnswer() {
    const w = words[idx];
    checked = true;
    const built = selected.map(t => t.ch).join('');
    const ok = built === w.ko;
    const fb = document.getElementById('ana-fb');
    if (ok) {
      correct++;
      fb.innerHTML = `<div class="quiz-feedback correct"><span>✓ Правильно! ${w.ko}</span></div>`;
      const next = document.createElement('button');
      next.className = 'btn'; next.style.marginTop = '10px';
      next.textContent = idx + 1 >= words.length ? 'К результату →' : 'Далее →';
      next.onclick = () => { idx++; renderWord(); };
      fb.appendChild(next);
    } else {
      fb.innerHTML = `<div class="quiz-feedback wrong"><span>✗ Получилось «${built}», а нужно «${w.ko}»</span></div>`;
      const retry = document.createElement('button');
      retry.className = 'btn ghost'; retry.style.marginTop = '10px';
      retry.textContent = 'Попробовать снова';
      retry.onclick = () => {
        checked = false; selected = [];
        tiles = shuffleArr([...w.ko].map((ch, i) => ({ id: i, ch, used: false })));
        document.getElementById('ana-fb').innerHTML = '';
        renderTiles();
      };
      fb.appendChild(retry);
    }
    renderTiles();
  }

  document.addEventListener('click', function backHandler(e) {}, { once: true });
  renderWord();

  // Кнопки back/reset вешаем через делегирование контейнера, чтобы работали после перерисовок
  container.onclick = (e) => {
    if (e.target.id === 'ana-back' && !checked) {
      const last = selected.pop();
      if (last) { last.used = false; renderTiles(); }
    }
    if (e.target.id === 'ana-reset' && !checked) {
      selected.forEach(t => t.used = false);
      selected = [];
      renderTiles();
    }
  };
}