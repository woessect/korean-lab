if (typeof window.showRomaja !== 'function') window.showRomaja = () => true;
if (typeof window.recordSessionStats !== 'function') window.recordSessionStats = () => {};
if (typeof window.isLetterWord !== 'function') window.isLetterWord = (id) => !!(window.VOCABULARY?.[id]?.isLetter);
if (typeof window.lessonRealWordIds !== 'function') {
  window.lessonRealWordIds = (lessonId) => {
    const lesson = window.LESSONS?.[lessonId]; if (!lesson) return [];
    const ids = [];
    lesson.steps.forEach(step => { if (step.type === 'vocab' && Array.isArray(step.words)) step.words.forEach(wid => { if (wid && !window.isLetterWord(wid) && window.VOCABULARY?.[wid]) ids.push(wid); }); });
    return [...new Set(ids)];
  };
}
if (typeof window.getAllRealWordEntries !== 'function') {
  window.getAllRealWordEntries = () => {
    const out = [];
    Object.entries(window.VOCABULARY || {}).forEach(([id,w]) => { if (!w.isLetter) out.push({ id, ...w }); });
    const st = (typeof Progress !== 'undefined' ? Progress.get() : { customWords: [] });
    (st.customWords || []).forEach(w => out.push(w));
    return out;
  };
}

function shuffleArr(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function normKo(s) { return String(s || '').toLowerCase().replace(/[\s.,!?~"'()]/g, ''); }

function getPracticeWords(packId) {
  const st = Progress.get();
  if (packId === 'custom') return (st.customWords || []).map(w => ({ ...w }));
  if (packId === 'custom_unassigned') return (st.customWords || []).filter(w => !w.packId).map(w => ({ ...w }));
  if (packId.startsWith('custompack:')) {
    const pid = packId.slice('custompack:'.length);
    return (st.customWords || []).filter(w => w.packId === pid).map(w => ({ ...w }));
  }
  if (packId === 'all') {
    const ids = [];
    window.CURRICULUM.levels.forEach(l => l.blocks.forEach(b => b.lessons.forEach(lid => window.lessonRealWordIds(lid).forEach(id => ids.push(id)))));
    const course = [...new Set(ids)].map(id => ({ id, ...window.VOCABULARY[id] })).filter(w => w.ko && w.ru);
    const custom = (st.customWords || []).map(w => ({ ...w }));
    const seen = new Set(course.map(w => w.id));
    custom.forEach(w => { if (!seen.has(w.id)) course.push(w); });
    return course;
  }
  if (packId.startsWith('lesson:')) {
    const lid = packId.slice('lesson:'.length);
    return window.lessonRealWordIds(lid).map(id => ({ id, ...window.VOCABULARY[id] })).filter(w => w.ko && w.ru);
  }
  return [];
}

// ============ ТОЛЬКО ИЗУЧЕННЫЕ СЛОВА ДЛЯ ПРАКТИКИ ============
function getLearnedPracticeWords(packId) {
  const st = Progress.get();
  const learnedIds = new Set(st.wordsLearned || []);

  return getPracticeWords(packId).filter(w => {
    // Пользовательские слова доступны для практики
    if (st.customWords?.some(cw => cw.id === w.id)) {
      return true;
    }

    // Буквы не включаем в практику слов
    if (window.isLetterWord(w.id)) {
      return false;
    }

    // Остальные слова должны быть изучены
    return learnedIds.has(w.id);
  });
}

function hasAnyLearnedWords() {
  const st = Progress.get();
  const learned = (st.wordsLearned || []).filter(id => !window.isLetterWord(id) && (window.VOCABULARY?.[id] || (st.customWords || []).some(w => w.id === id)));
  return learned.length > 0 || (st.customWords || []).length > 0;
}

function pickDistractors(target, field, count = 3) {
  const pool = window.getAllRealWordEntries().filter(w => w[field] && w[field] !== target[field]).map(w => w[field]);
  const uniq = [...new Set(pool)].sort(() => Math.random() - 0.5);
  const fallback = field === 'ru' ? ['вода','дом','книга','да'] : ['물','집','책','네'];
  for (const f of fallback) { if (uniq.length >= count) break; if (f !== target[field] && !uniq.includes(f)) uniq.push(f); }
  return uniq.slice(0, count);
}

function makeQuestion(word, type) {
  if (type === 'mcq_ru') {
    const opts = shuffleArr([word.ru, ...pickDistractors(word, 'ru', 3)]);
    return {
      type: 'mcq',
      word,
      prompt: `Что означает «${word.ko}»?`,
      options: opts,
      correctIndex: opts.indexOf(word.ru),
      answerText: word.ru
    };
  }

  if (type === 'mcq_ko') {
    const opts = shuffleArr([word.ko, ...pickDistractors(word, 'ko', 3)]);
    return {
      type: 'mcq',
      word,
      prompt: `Как будет по-корейски «${word.ru}»?`,
      options: opts,
      correctIndex: opts.indexOf(word.ko),
      answerText: word.ko
    };
  }

  if (type === 'listening') {
    const opts = shuffleArr([word.ru, ...pickDistractors(word, 'ru', 3)]);
    return {
      type: 'listening',
      word,
      prompt: '🎧 Послушай слово и выбери перевод',
      options: opts,
      correctIndex: opts.indexOf(word.ru),
      answerText: word.ru
    };
  }

  if (type === 'writing') {
    return {
      type: 'writing',
      word,
      prompt: `Напиши по-корейски: «${word.ru}»`,
      answer: word.ko
    };
  }

  return {
    type: 'speech',
    word,
    prompt: `Произнеси слово «${word.ko}»`,
    answer: word.ko
  };
}

function buildQuestionQueue(words, forcedMode = null) {
  if (!words.length) return [];

  const queue = [];

  if (forcedMode === 'quiz') {
    words.forEach(w => {
      queue.push(
        makeQuestion(w, Math.random() > 0.5 ? 'mcq_ru' : 'mcq_ko')
      );
    });

  } else if (forcedMode === 'writing') {
    words.forEach(w => queue.push(makeQuestion(w, 'writing')));

  } else if (forcedMode === 'listening') {
    words.forEach(w => queue.push(makeQuestion(w, 'listening')));

  } else {
    // Для изучения слов используем только 4 проверяемых типа заданий
    const types = ['mcq_ru', 'listening', 'writing', 'mcq_ko'];

    words.forEach((w, index) => {
      queue.push(makeQuestion(w, types[index % types.length]));
    });
  }

  return shuffleArr(queue);
}

// ============ КОРЕЙСКАЯ ЭКРАННАЯ КЛАВИАТУРА ============

function composeHangul(raw) {
  const initials = [
    'ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ',
    'ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'
  ];

  const vowels = [
    'ㅏ','ㅐ','ㅑ','ㅒ','ㅓ','ㅔ','ㅕ','ㅖ','ㅗ',
    'ㅘ','ㅙ','ㅚ','ㅛ','ㅜ','ㅝ','ㅞ','ㅟ','ㅠ','ㅡ','ㅢ','ㅣ'
  ];

  const finals = [
    '', 'ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ',
    'ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ',
    'ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'
  ];

  const initialDouble = {
    'ㄱㄱ':'ㄲ',
    'ㄷㄷ':'ㄸ',
    'ㅂㅂ':'ㅃ',
    'ㅅㅅ':'ㅆ',
    'ㅈㅈ':'ㅉ'
  };

  const vowelDouble = {
    'ㅗㅏ':'ㅘ',
    'ㅗㅐ':'ㅙ',
    'ㅗㅣ':'ㅚ',
    'ㅜㅓ':'ㅝ',
    'ㅜㅔ':'ㅞ',
    'ㅜㅣ':'ㅟ',
    'ㅡㅣ':'ㅢ',
    'ㅏㅣ':'ㅐ',
    'ㅓㅣ':'ㅔ',
    'ㅑㅣ':'ㅒ',
    'ㅕㅣ':'ㅖ'
  };

  const finalDouble = {
    'ㄱㅅ':'ㄳ',
    'ㄴㅈ':'ㄵ',
    'ㄴㅎ':'ㄶ',
    'ㄹㄱ':'ㄺ',
    'ㄹㅁ':'ㄻ',
    'ㄹㅂ':'ㄼ',
    'ㄹㅅ':'ㄽ',
    'ㄹㅌ':'ㄾ',
    'ㄹㅍ':'ㄿ',
    'ㄹㅎ':'ㅀ',
    'ㅂㅅ':'ㅄ'
  };

  const chars = Array.from(raw);
  let result = '';
  let i = 0;

  while (i < chars.length) {
    let first = chars[i];

    // Если символ — не начальная согласная, оставляем его отдельно
    if (!initials.includes(first)) {
      result += first;
      i++;
      continue;
    }

    // Проверяем двойную начальную согласную
    if (
      i + 2 < chars.length &&
      initialDouble[first + chars[i + 1]] &&
      vowels.includes(chars[i + 2])
    ) {
      first = initialDouble[first + chars[i + 1]];
      i++;
    }

    const initialIndex = initials.indexOf(first);

    if (i + 1 >= chars.length || !vowels.includes(chars[i + 1])) {
      result += first;
      i++;
      continue;
    }

    // Собираем гласную
    let vowel = chars[i + 1];
    i += 2;

    if (
      i < chars.length &&
      vowelDouble[vowel + chars[i]]
    ) {
      vowel = vowelDouble[vowel + chars[i]];
      i++;
    }

    const vowelIndex = vowels.indexOf(vowel);

    // Проверяем конечную согласную (받침)
    let final = '';

    if (
      i < chars.length &&
      finals.includes(chars[i]) &&
      chars[i] !== ''
    ) {
      const current = chars[i];

      // Если после согласной идёт гласная,
      // согласная становится началом следующего слога
      if (!(i + 1 < chars.length && vowels.includes(chars[i + 1]))) {
        final = current;
        i++;

        // Проверяем двойной патчим
        if (
          i < chars.length &&
          finalDouble[final + chars[i]] &&
          !(i + 1 < chars.length && vowels.includes(chars[i + 1]))
        ) {
          final = finalDouble[final + chars[i]];
          i++;
        }
      }
    }

    const finalIndex = finals.indexOf(final);

    result += String.fromCharCode(
      0xAC00 + (initialIndex * 21 + vowelIndex) * 28 + finalIndex
    );
  }

  return result;
}


// Стандартная корейская раскладка 두벌식
const KOREAN_KEYBOARD = [
  [
    { key:'q', normal:'ㅂ', shift:'ㅃ' },
    { key:'w', normal:'ㅈ', shift:'ㅉ' },
    { key:'e', normal:'ㄷ', shift:'ㄸ' },
    { key:'r', normal:'ㄱ', shift:'ㄲ' },
    { key:'t', normal:'ㅅ', shift:'ㅆ' },
    { key:'y', normal:'ㅛ', shift:'ㅛ' },
    { key:'u', normal:'ㅕ', shift:'ㅕ' },
    { key:'i', normal:'ㅑ', shift:'ㅑ' },
    { key:'o', normal:'ㅐ', shift:'ㅒ' },
    { key:'p', normal:'ㅔ', shift:'ㅖ' }
  ],
  [
    { key:'a', normal:'ㅁ' },
    { key:'s', normal:'ㄴ' },
    { key:'d', normal:'ㅇ' },
    { key:'f', normal:'ㄹ' },
    { key:'g', normal:'ㅎ' },
    { key:'h', normal:'ㅗ' },
    { key:'j', normal:'ㅓ' },
    { key:'k', normal:'ㅏ' },
    { key:'l', normal:'ㅣ' }
  ],
  [
    { key:'z', normal:'ㅋ' },
    { key:'x', normal:'ㅌ' },
    { key:'c', normal:'ㅊ' },
    { key:'v', normal:'ㅍ' },
    { key:'b', normal:'ㅠ' },
    { key:'n', normal:'ㅜ' },
    { key:'m', normal:'ㅡ' }
  ]
];

// ============ ПОШАГОВЫЙ КВИЗ ============
function runQuizWizard(opts) {
  const { container, questions, title, subtitle, hideBack, onFinish, lessonId, practiceActions, lessonQuiz } = opts;
  let idx = 0, correct = 0, answered = false;

  function render() {
    if (idx >= questions.length) { finish(); return; }
    const q = questions[idx]; answered = false;
    container.innerHTML = `
      ${hideBack ? '' : `<div style="margin-bottom:12px;"><a href="${opts.backHref || '#/course'}" style="color:var(--text-muted); font-size:0.9rem;">← Назад</a></div>`}
      ${opts.hideTitle ? '' : `<h1>${title}</h1>`}
      ${subtitle && !lessonQuiz ? `<p style="color:var(--text-muted); margin-bottom:12px;">${subtitle}</p>` : ''}
      <div class="quiz-top"><span>Вопрос ${idx + 1} из ${questions.length}</span><span class="quiz-score">Правильно: ${correct}</span></div>
      <div class="dash-bar" style="margin-bottom:16px;"><div class="dash-bar-fill" style="width:${Math.round((idx / questions.length) * 100)}%"></div></div>
      <div class="quiz-card" id="quiz-card"></div>`;
    const card = document.getElementById('quiz-card');

    if (q.type === 'mcq' || q.type === 'listening') {
      card.innerHTML = `<div class="quiz-prompt">${q.prompt}</div>`;
      if (q.type === 'listening') card.innerHTML += `<div style="margin-bottom:14px;"><button class="btn ghost" id="q-play">🔊 Прослушать ещё раз</button></div>`;
      q.options.forEach((opt, i) => {
        const b = document.createElement('button'); b.className = 'exercise-option'; b.textContent = opt;
        b.onclick = () => {
          if (answered) return; answered = true;
          card.querySelectorAll('.exercise-option').forEach(x => x.disabled = true);
          const ok = i === q.correctIndex;
          if (ok) { b.classList.add('correct'); correct++; }
          else { b.classList.add('wrong'); card.querySelectorAll('.exercise-option')[q.correctIndex].classList.add('correct'); }
          showFeedback(card, ok, q);
        };
        card.appendChild(b);
      });
      if (q.type === 'listening') {
        card.querySelector('#q-play').onclick = () => speak(q.word.ko);
        setTimeout(() => speak(q.word.ko), 250);
      }
    }
    else if (q.type === 'writing') {
  const accepted = q.word ? [q.word.ko] : (q.accept || [q.answer]);
  const hintText = q.word
    ? (window.showRomaja() && q.word.rom ? `Подсказка: ${q.word.rom}` : '')
    : (q.hint || '');

  card.innerHTML = `
    <div class="quiz-prompt">${q.prompt}</div>

    ${hintText
      ? `<div class="transcription-hint" style="margin-bottom:10px;">${hintText}</div>`
      : ''}

    <input
      class="exercise-input"
      id="q-input"
      placeholder="Введите по-корейски..."
      autocomplete="off"
      autocapitalize="off"
      spellcheck="false"
    >

    <div class="korean-keyboard" id="korean-keyboard"
      style="margin-top:14px; padding:12px; background:var(--panel-soft); border-radius:12px;">

      <div style="font-size:0.85rem; color:var(--text-muted); margin-bottom:10px;">
        Корейская клавиатура · 두벌식
      </div>

      <div id="keyboard-keys"></div>

<div style="
  display:grid;
  grid-template-columns: 82px minmax(100px, 1fr) 52px 52px;
  gap:8px;
  margin-top:10px;
  align-items:stretch;
">

  <button type="button" class="btn ghost" id="keyboard-shift"
    style="padding:8px 4px; min-height:42px; font-size:0.9rem;"
    title="Переключить Shift">
    ⇧ Shift
  </button>

  <button type="button" class="btn ghost" id="keyboard-space"
    style="padding:8px; min-height:42px;">
    Пробел
  </button>

  <button type="button" class="btn ghost" id="keyboard-backspace"
    style="padding:8px; min-height:42px; font-size:1.15rem;"
    title="Удалить последний символ">
    ⌫
  </button>

  <button type="button" class="btn ghost" id="keyboard-clear"
    style="padding:8px; min-height:42px; font-size:1.15rem;"
    title="Очистить поле">
    ✕
  </button>

</div>

      <p style="font-size:0.78rem; color:var(--text-muted); margin:10px 0 0;">
        Можно нажимать кнопки или использовать физическую корейскую раскладку.
      </p>
    </div>

     <div class="quiz-actions" style="display:flex; justify-content:flex-end; width:100%;">
     <button class="btn" id="q-check">Проверить</button>
     </div>
  `;

  const input = card.querySelector('#q-input');
  const checkBtn = card.querySelector('#q-check');
  const keyboard = card.querySelector('#keyboard-keys');

  const shiftBtn = card.querySelector('#keyboard-shift');

shiftBtn.onclick = () => {
  if (answered) return;

  shiftActive = !shiftActive;

  shiftBtn.style.background = shiftActive
    ? 'var(--accent-soft)'
    : 'var(--panel-soft)';

  shiftBtn.style.borderColor = shiftActive
    ? 'var(--accent)'
    : 'var(--border)';

  shiftBtn.setAttribute('aria-pressed', shiftActive);

  keyboard.querySelectorAll('button[data-normal]').forEach(btn => {
    btn.textContent = shiftActive && btn.dataset.shift
      ? btn.dataset.shift
      : btn.dataset.normal;
  });
};

  // Храним отдельные буквы, из которых собираются слоги
  let rawInput = '';
  let shiftActive = false;

  function updateInput() {
    input.value = composeHangul(rawInput);
    input.focus();
  }

  function addJamo(jamo) {
    if (answered) return;
    rawInput += jamo;
    updateInput();
  }

  // Создаём кнопки корейской клавиатуры
  KOREAN_KEYBOARD.forEach(row => {
    const rowEl = document.createElement('div');

    rowEl.style.cssText = `
      display:flex;
      justify-content:center;
      gap:5px;
      margin-bottom:6px;
    `;

    row.forEach(item => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = item.normal;

      btn.dataset.normal = item.normal;
      btn.dataset.shift = item.shift || '';

      btn.style.cssText = `
        flex:1;
        min-width:0;
        min-height:42px;
        border:1px solid var(--border);
        border-radius:7px;
        background:var(--panel);
        color:var(--text);
        font-size:1.15rem;
        font-weight:600;
        cursor:pointer;
      `;

      btn.title = item.key.toUpperCase();

      btn.onclick = () => {
        const jamo = shiftActive && item.shift
          ? item.shift
          : item.normal;

        addJamo(jamo);
      };

      rowEl.appendChild(btn);
    });

    keyboard.appendChild(rowEl);
  });

  // Удаление последнего символа
  card.querySelector('#keyboard-backspace').onclick = () => {
    if (answered) return;
    rawInput = Array.from(rawInput).slice(0, -1).join('');
    updateInput();
  };

  // Пробел
  card.querySelector('#keyboard-space').onclick = () => {
    if (answered) return;
    rawInput += ' ';
    updateInput();
  };

  // Очистка
  card.querySelector('#keyboard-clear').onclick = () => {
    if (answered) return;
    rawInput = '';
    updateInput();
  };

  // Если ученик использует физическую корейскую раскладку,
  // синхронизируем её с полем ввода
  input.addEventListener('input', () => {
    rawInput = input.value;
  });

  function check() {
    if (answered) return;

    answered = true;

    const v = normKo(input.value);
    const ok = accepted.some(a => normKo(a) === v);

    if (ok) correct++;

    input.disabled = true;
    checkBtn.disabled = true;

    card.querySelectorAll('#keyboard-keys button, #korean-keyboard button')
      .forEach(btn => btn.disabled = true);

    showFeedback(card, ok, {
      ...q,
      answerText: q.word ? q.word.ko : q.answer
    });
  }

  checkBtn.onclick = check;

  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') check();
  });

  setTimeout(() => input.focus(), 100);
}
    else if (q.type === 'speech') {
      card.innerHTML = `
        <div class="quiz-prompt">${q.prompt}</div>
        <div class="quiz-big-word">${q.word.ko}</div>
        ${window.showRomaja() && q.word.rom ? `<div class="transcription-hint" style="text-align:center; margin-bottom:10px;">${q.word.rom}</div>` : ''}
        <div style="text-align:center; color:var(--text-muted); margin-bottom:14px;">${q.word.ru}</div>
        <div class="quiz-actions">
          <button class="btn ghost" id="q-ref">🔊 Эталон</button>
          <button class="btn" id="q-mic">🎤 Сказать в микрофон</button>
          <button class="btn ghost" id="q-self">✓ Я произнёс(ла)</button>
        </div><div id="q-speech-res" style="margin-top:12px; color:var(--text-muted);"></div>`;
      const res = card.querySelector('#q-speech-res');
      card.querySelector('#q-ref').onclick = () => speak(q.word.ko);
      card.querySelector('#q-mic').onclick = () => {
        res.textContent = 'Слушаю...';
        listenSpeech((said) => {
          if (!said) { res.textContent = 'Не удалось распознать. Попробуй ещё раз или нажми «Я произнёс(ла)».'; return; }
          const ok = normKo(said) === normKo(q.word.ko) || normKo(said).includes(normKo(q.word.ko));
          res.innerHTML = ok ? `<span style="color:var(--success)">✓ Распознано: ${said} — отлично!</span>` : `Распознано: «${said}». Эталон: «${q.word.ko}». Попробуй ещё раз.`;
          if (ok && !answered) { answered = true; correct++; showFeedback(card, true, { ...q, answerText:q.word.ko }); }
        });
      };
      card.querySelector('#q-self').onclick = () => { if (answered) return; answered = true; correct++; showFeedback(card, true, { ...q, answerText:q.word.ko }); };
      setTimeout(() => speak(q.word.ko), 250);
    }
    else if (q.type === 'self') {
      card.innerHTML = `
        <div class="quiz-prompt">${q.prompt}</div>
        ${q.subPrompt ? `<p style="margin:10px 0; color:var(--text-muted);">${q.subPrompt}</p>` : ''}
        <textarea class="exercise-input" rows="4" placeholder="Ваш ответ..."></textarea>
        <div class="quiz-actions"><button class="btn ghost" id="q-reveal">Показать эталон</button></div>
        <div id="q-ref-box" style="display:none; margin-top:12px; padding:12px; background:var(--panel-soft); border-radius:10px;"></div>`;
      const refBox = card.querySelector('#q-ref-box');
      card.querySelector('#q-reveal').onclick = () => {
        refBox.style.display = 'block';
        refBox.innerHTML = `<p><b>Эталон:</b> ${q.reference || ''}</p>
          <p style="margin-top:8px;">Получилось справиться?</p>
          <div style="display:flex; gap:8px; margin-top:8px; flex-wrap:wrap;">
            <button class="btn" id="q-self-yes">✓ Да, справился(ась)</button>
            <button class="btn ghost" id="q-self-no">✗ Пока нет</button>
          </div>`;
        refBox.querySelector('#q-self-yes').onclick = () => { if (answered) return; answered = true; correct++; idx++; render(); };
        refBox.querySelector('#q-self-no').onclick = () => { if (answered) return; answered = true; idx++; render(); };
      };
    }
  }

  function showFeedback(card, ok, q) {
    const existing = card.querySelector('.quiz-feedback'); if (existing) existing.remove();
    const fb = document.createElement('div'); fb.className = 'quiz-feedback ' + (ok ? 'correct' : 'wrong');
    let right = '';
    if (q.word) right = `${q.word.ko} — ${q.word.ru}`;
    else if (q.answerText) right = q.answerText;
    else if (q.options && typeof q.correctIndex === 'number') right = q.options[q.correctIndex];
    fb.innerHTML = `<span>${ok ? '✓ Верно!' : '✗ Не совсем. Правильно: ' + right}</span>`;
    const nextBtn = document.createElement('button'); nextBtn.className = 'btn';
    nextBtn.textContent = idx + 1 >= questions.length ? 'К результату →' : 'Далее →';
    nextBtn.onclick = () => { idx++; render(); };
    fb.appendChild(nextBtn); card.appendChild(fb);
  }

  function finish() {
    const total = questions.length, pct = total ? Math.round((correct / total) * 100) : 0;
    if (onFinish) onFinish(correct, total);
    if (lessonQuiz) {
      container.innerHTML = `<div class="card" style="text-align:center; padding:34px 24px;">
        <div style="font-size:3rem; margin-bottom:8px;">${pct >= 80 ? '🎉' : '💪'}</div>
        <h1>Проверка: ${pct}%</h1>
        <p style="color:var(--text-muted); margin:8px 0 18px;">Правильно: ${correct} из ${total}. Урок засчитан как пройденный!</p>
        <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
          <a class="btn" href="#/lesson/${lessonId}">← Вернуться к уроку</a>
          <a class="btn ghost" href="#/course">📚 К списку уроков</a>
          <button class="btn ghost" id="q-restart">🔄 Пройти ещё раз</button>
        </div></div>`;
      const restart = container.querySelector('#q-restart');
      if (restart) restart.onclick = () => { idx = 0; correct = 0; render(); };
    } else if (practiceActions) {
      container.innerHTML = `<div class="card" style="text-align:center; padding:34px 24px;">
        <div style="font-size:3rem; margin-bottom:8px;">${pct >= 80 ? '🎉' : '💪'}</div>
        <h1>Результат: ${pct}%</h1>
        <p style="color:var(--text-muted); margin:8px 0 18px;">Правильно: ${correct} из ${total}. Прогресс сохранён.</p>
        <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
          <button class="btn" id="q-repeat">🔄 Повторить</button>
          <button class="btn ghost" id="q-other-pack">📚 Другой урок</button>
          <button class="btn ghost" id="q-other-mode">🎮 Другие режимы</button>
        </div></div>`;
      container.querySelector('#q-repeat').onclick = practiceActions.repeat;
      container.querySelector('#q-other-pack').onclick = practiceActions.otherPack;
      container.querySelector('#q-other-mode').onclick = practiceActions.otherMode;
    } else {
      container.innerHTML = `<div class="card" style="text-align:center; padding:34px 24px;">
        <div style="font-size:3rem; margin-bottom:8px;">${pct >= 80 ? '🎉' : '💪'}</div>
        <h1>Результат: ${pct}%</h1>
        <p style="color:var(--text-muted); margin:8px 0 18px;">Правильно: ${correct} из ${total}. Прогресс сохранён.</p>
        <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
          ${lessonId ? `<a class="btn" href="#/lesson/${lessonId}">Перейти к уроку →</a>` : ''}
          <a class="btn ghost" href="${opts.backHref || '#/course'}">Назад</a>
          <button class="btn ghost" id="q-restart">Пройти ещё раз</button>
        </div></div>`;
      const restart = container.querySelector('#q-restart');
      if (restart) restart.onclick = () => { idx = 0; correct = 0; render(); };
    }
    if (typeof window.renderRightRail === 'function') window.renderRightRail();
  }
  render();
}

// ============ ТРЕНАЖЁР ПЕРЕД УРОКОМ ============
function renderVocabStudyWizard(packId) {
  const app = document.getElementById('app');
  const forceVocabReview = window.forceVocabReview === true;
  window.forceVocabReview = false;

  // Приводим ID урока к единому формату
  if (packId.startsWith('lesson/')) {
    packId = 'lesson:' + packId.slice('lesson/'.length);
  }

  const isLessonPack = packId.startsWith('lesson:');

  const lessonId = isLessonPack
    ? packId.slice('lesson:'.length)
    : null;

  const lessonObj = lessonId
    ? window.LESSONS?.[lessonId]
    : null;

  // Определяем уровень урока
  const levelIndex = isLessonPack
    ? window.CURRICULUM.levels.findIndex(l =>
        l.blocks.some(b => b.lessons.includes(lessonId))
      )
    : -1;

  const words = getPracticeWords(packId);

  // Если у урока нет слов — сразу открываем урок
  if (isLessonPack && !words.length) {
    window.location.hash = `#/lesson/${lessonId}`;
    return;
  }

  // Пустые пользовательские наборы
  if (!words.length) {
    app.innerHTML = `
      <div class="card">
        <p>В этом наборе пока нет слов.</p>
        <a class="btn" href="#/dictionary">К словарю</a>
      </div>
    `;
    return;
  }

  const st = Progress.get();

  let packTitle = 'Изучение слов';

  if (isLessonPack) {
    packTitle = lessonObj
      ? `Слова к уроку: ${levelIndex >= 0 ? levelIndex + '급 · ' : ''}${lessonObj.title}`
      : 'Изучение слов';

  } else if (packId === 'custom') {
    packTitle = 'Мои слова';

  } else if (packId === 'custom_unassigned') {
    packTitle = 'Мои слова (без набора)';

  } else if (packId.startsWith('custompack:')) {
    const pid = packId.slice('custompack:'.length);
    const cp = (st.customPacks || []).find(p => p.id === pid);
    packTitle = cp ? `Набор слов: ${cp.title}` : 'Набор слов';

  } else if (packId === 'all') {
    packTitle = 'Все слова курса';
  }

  const backHref = isLessonPack ? '#/course' : '#/dictionary';

  app.innerHTML = `
    <div style="margin-bottom:10px;">
      <a href="${backHref}" style="color:var(--text-muted); font-size:0.9rem;">
        ← Назад
      </a>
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

  stage.innerHTML = `
    <div class="card">
      <p style="color:var(--text-muted); margin-bottom:14px;">
        Нажимай на карточку, чтобы перевернуть перевод.
        Когда запомнишь — переходи к проверке.
      </p>

      <div class="vocab-grid" id="cards-grid"></div>

      <div style="margin-top:18px; display:flex; gap:10px; flex-wrap:wrap;">
        <button class="btn" id="to-test-btn">
          Я запомнил(а) → К проверке
        </button>
      </div>
    </div>
  `;

  const grid = document.getElementById('cards-grid');

    const usageLabels = {
    polite: 'Вежливое',
    informal: 'Неформальное',
    colloquial: 'Разговорное',
    rude: 'Грубое'
  };

  words.forEach(w => {
    const fc = document.createElement('div');
    fc.className = 'flip-card';

    const usageBadge = usageLabels[w.usage]
      ? `<div class="usage-badge usage-${w.usage}">
          ${usageLabels[w.usage]}
        </div>`
      : '';

    fc.innerHTML = `
      <div class="flip-card-inner">
        <div class="flip-card-front">
          <div class="korean">${w.ko}</div>

          ${window.showRomaja() && w.rom
            ? `<div class="transcription-hint">${w.rom}</div>`
            : ''}

          ${usageBadge}
        </div>

        <div class="flip-card-back">
          <div>${w.ru}</div>
        </div>
      </div>
    `;

    fc.onclick = () => fc.classList.toggle('flipped');
    grid.appendChild(fc);
  });

  document.getElementById('to-test-btn').onclick = () => {
    document.getElementById('st-1').classList.remove('active');
    document.getElementById('st-2').classList.add('active');

    const questions = buildQuestionQueue(words, null);

    runQuizWizard({
     container: stage,
     questions,
     title: `${packTitle} — проверка`,
     backHref,
     lessonId,
     mode: 'vocab',
     hideBack: true,
     hideTitle: true,

      onFinish: (correct, total) => {
        const passed = total > 0 && (correct / total) >= 0.8;

        if (passed) {
          words.forEach(w => {
            if (w.id) Progress.markWordLearned(w.id);
          });

          Progress.markPackStudied(packId);
        }

        window.recordSessionStats('vocab', correct, total);
      }
    });
  };

  if (typeof window.renderRightRail === 'function') {
    window.renderRightRail();
  }
}

// ============ ПРАКТИКА СЛОВ ============
let practiceMode = null, practicePack = null;
const PRACTICE_MODES = [
  { id:'cards', icon:'🃏', title:'Карточки', desc:'Переворачивайте карточки для перевода' },
  { id:'quiz', icon:'❓', title:'Квиз', desc:'Выберите правильный перевод' },
  { id:'writing', icon:'⌨️', title:'Письмо', desc:'Печатайте слово на корейской клавиатуре' },
  { id:'listening', icon:'🔊', title:'Аудирование', desc:'Прослушайте и выберите перевод' },
  { id:'matching', icon:'🔗', title:'Соединение', desc:'Соедините корейские слова с переводом' },
  { id:'anagram', icon:'🔀', title:'Анаграмма', desc:'Составьте слово из слогов' }
];

function buildPracticePacks() {
  const st = Progress.get();

  const packs = [];

  // Все изученные слова курса и пользовательские слова
  const allWords = getLearnedPracticeWords('all');

  if (allWords.length) {
    packs.push({
      id: 'all',
      title: 'Все слова курса',
      meta: `${allWords.length} изученных слов`
    });
  }

  // Уроки — только если в них есть изученные слова
  window.CURRICULUM.levels.forEach((lvl, lIdx) => {
    lvl.blocks.forEach(blk => {
      blk.lessons.forEach(lid => {
        const words = getLearnedPracticeWords('lesson:' + lid);

        if (words.length) {
          const lesson = window.LESSONS?.[lid];

          packs.push({
            id: 'lesson:' + lid,
            title: `${lIdx}급 · ${lesson ? lesson.title : lid}`,
            meta: `${lvl.title} · ${words.length} изученных слов`
          });
        }
      });
    });
  });

  // Пользовательские наборы
  const customWords = st.customWords || [];
  const customPacks = st.customPacks || [];

  customPacks.forEach(pack => {
    const count = customWords.filter(w => w.packId === pack.id).length;

    if (count > 0) {
      packs.push({
        id: 'custompack:' + pack.id,
        title: '📦 ' + pack.title,
        meta: `${count} слов`
      });
    }
  });

  const unassigned = customWords.filter(w => !w.packId).length;

  if (unassigned > 0) {
    packs.push({
      id: 'custom_unassigned',
      title: 'Мои слова (без набора)',
      meta: `${unassigned} слов`
    });
  }

  if (customWords.length > 0) {
    packs.push({
      id: 'custom',
      title: 'Все мои слова',
      meta: `${customWords.length} слов`
    });
  }

  return packs;
}

function viewPractice() {
  practiceMode = null;
  practicePack = null;
  renderPracticeRoot();
}
window.viewPractice = viewPractice;

function renderPracticeRoot() {
  const app = document.getElementById('app'); app.innerHTML = '';
  if (!hasAnyLearnedWords()) {
    app.innerHTML = `<div class="card" style="text-align:center; padding:38px 24px;">
      <div style="font-size:3rem; margin-bottom:10px;">📭</div>
      <h1>Слова ещё не изучены</h1>
      <p style="color:var(--text-muted); margin:10px auto 22px; max-width:480px;">Чтобы открыть режимы практики, сначала выучи хотя бы одно слово в уроке или добавь свои слова в разделе «Мой словарь».</p>
      <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
        <a class="btn" href="#/course">📚 К урокам</a><a class="btn ghost" href="#/dictionary">🗂 В словарь</a>
      </div></div>`;
    if (typeof window.renderRightRail === 'function') window.renderRightRail();
    return;
  }
  if (!practiceMode) {
    app.innerHTML = `<div class="practice-hero"><span class="ph-tag">한국어 · PRACTICE</span><h1>Учим корейский вместе</h1><p>Выбирай активность — и прокачивай знания каждый день.</p></div>
      <div class="card"><h2>Практика слов</h2><p style="color:var(--text-muted); margin-bottom:14px;">Выбери режим, затем урок или набор слов.</p><div class="mode-grid" id="modes-grid"></div></div>`;
    const grid = document.getElementById('modes-grid');
    PRACTICE_MODES.forEach(m => {
      const d = document.createElement('div'); d.className = 'mode-card';
      d.innerHTML = `<div class="m-icon">${m.icon}</div><div class="m-title">${m.title}</div><div class="m-desc">${m.desc}</div>`;
      d.onclick = () => { practiceMode = m.id; practicePack = null; renderPracticeRoot(); window.scrollTo(0,0); };
      grid.appendChild(d);
    });
    if (typeof window.renderRightRail === 'function') window.renderRightRail();
    return;
  }
  const modeObj = PRACTICE_MODES.find(m => m.id === practiceMode);
  if (!practicePack) {
    const packs = buildPracticePacks();
    app.innerHTML = `<div style="margin-bottom:12px;"><button class="btn ghost" id="back-to-modes" style="padding:6px 12px; font-size:0.88rem;">← К режимам</button></div>
      <div class="card"><div style="display:flex; align-items:center; gap:12px; margin-bottom:6px;"><div class="m-icon" style="margin:0;">${modeObj.icon}</div>
      <h1 style="margin:0; font-size:1.6rem;">${modeObj.title}: выбери урок или набор</h1></div>
      <p style="color:var(--text-muted); margin-bottom:16px;">${modeObj.desc}</p><div class="pack-list" id="practice-packs"></div></div>`;
    document.getElementById('back-to-modes').onclick = () => { practiceMode = null; practicePack = null; renderPracticeRoot(); window.scrollTo(0,0); };
    const list = document.getElementById('practice-packs');
    packs.forEach(p => {
      const words = getLearnedPracticeWords(p.id);
      if (!words.length) return;
      const div = document.createElement('div'); div.className = 'pack-card'; div.style.cursor = 'pointer';
      div.innerHTML = `<div style="display:flex; justify-content:space-between; align-items:start; gap:10px;">
        <div><div class="pack-title">${p.title}</div><div class="pack-meta">${p.meta || `${words.length} слов`}</div></div>
        <span class="badge">${words.length} слов</span></div>
        <div style="margin-top:6px;"><span class="btn" style="padding:6px 12px; font-size:0.85rem;">Начать →</span></div>`;
      div.onclick = () => { practicePack = p.id; renderPracticeRoot(); window.scrollTo(0,0); };
      list.appendChild(div);
    });
    if (typeof window.renderRightRail === 'function') window.renderRightRail();
    return;
  }
  const words = getLearnedPracticeWords(practicePack);
  const packObj = buildPracticePacks().find(p => p.id === practicePack);
  const packTitle = packObj ? packObj.title : 'Набор слов';
  if (!words.length) {
    app.innerHTML = `<div class="card"><p>В этом наборе нет слов.</p><button class="btn" id="empty-back">← Выбрать другой урок</button></div>`;
    document.getElementById('empty-back').onclick = () => { practicePack = null; renderPracticeRoot(); };
    return;
  }
  const actions = {
    repeat: () => { renderPracticeRoot(); window.scrollTo(0,0); },
    otherPack: () => { practicePack = null; renderPracticeRoot(); window.scrollTo(0,0); },
    otherMode: () => { practiceMode = null; practicePack = null; renderPracticeRoot(); window.scrollTo(0,0); }
  };
  app.innerHTML = `<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:14px;">
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button class="btn ghost" id="top-other-pack" style="padding:6px 12px; font-size:0.85rem;">← Другой урок</button>
        <button class="btn ghost" id="top-other-mode" style="padding:6px 12px; font-size:0.85rem;">🎮 К режимам</button>
      </div>
      <button class="btn ghost" id="top-repeat" style="padding:6px 12px; font-size:0.85rem;">🔄 Заново</button>
    </div>
    <div style="display:flex; align-items:center; gap:10px; margin-bottom:14px; flex-wrap:wrap;">
      <div class="m-icon" style="margin:0;">${modeObj.icon}</div>
      <div><h1 style="margin:0; font-size:1.55rem;">${modeObj.title}</h1>
      <div style="color:var(--text-muted); font-size:0.9rem;">${packTitle} · ${words.length} слов</div></div>
    </div>
    <div id="practice-game-container"></div>`;
  document.getElementById('top-other-pack').onclick = actions.otherPack;
  document.getElementById('top-other-mode').onclick = actions.otherMode;
  document.getElementById('top-repeat').onclick = actions.repeat;
  const gameContainer = document.getElementById('practice-game-container');
  if (practiceMode === 'cards') startPracticeCards(gameContainer, words, actions);
  else if (practiceMode === 'matching') startMatchingGame(gameContainer, words, actions);
  else if (practiceMode === 'anagram') startAnagramGame(gameContainer, words, actions);
  else {
    const forced = practiceMode === 'quiz' ? 'quiz' : practiceMode;
    const questions = buildQuestionQueue(words, forced);
    runQuizWizard({ container: gameContainer, questions, title:'', hideBack:true, mode:practiceMode, practiceActions:actions, onFinish:(c,t) => window.recordSessionStats(practiceMode, c, t) });
  }
  if (typeof window.renderRightRail === 'function') window.renderRightRail();
}

function renderPracticeResult(container, opts) {
  const { emoji, title, subtitle, actions } = opts;
  container.innerHTML = `<div class="card" style="text-align:center; padding:34px 24px;">
    <div style="font-size:3rem; margin-bottom:8px;">${emoji}</div><h2>${title}</h2>
    <p style="color:var(--text-muted); margin:8px 0 18px;">${subtitle}</p>
    <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
      <button class="btn" id="res-repeat">🔄 Повторить</button>
      <button class="btn ghost" id="res-other-pack">📚 Другой урок</button>
      <button class="btn ghost" id="res-other-mode">🎮 Другие режимы</button>
    </div></div>`;
  container.querySelector('#res-repeat').onclick = actions.repeat;
  container.querySelector('#res-other-pack').onclick = actions.otherPack;
  container.querySelector('#res-other-mode').onclick = actions.otherMode;
  if (typeof window.renderRightRail === 'function') window.renderRightRail();
}
function startPracticeCards(container, words, actions) {
  container.innerHTML = `<div class="card"><p style="color:var(--text-muted); margin-bottom:14px;">Переворачивай карточки, чтобы увидеть перевод. Когда закончишь — нажми «Завершить».</p>
    <div class="vocab-grid" id="pr-cards-grid"></div><div style="margin-top:16px;"><button class="btn" id="pr-cards-done">✓ Завершить просмотр</button></div></div>`;
  const g = document.getElementById('pr-cards-grid');
  words.forEach(w => {
    const fc = document.createElement('div'); fc.className = 'flip-card';
    fc.innerHTML = `<div class="flip-card-inner"><div class="flip-card-front"><div class="korean">${w.ko}</div>
      ${window.showRomaja() && w.rom ? `<div class="transcription-hint">${w.rom}</div>` : ''}</div>
      <div class="flip-card-back"><div>${w.ru}</div></div></div>`;
    fc.onclick = () => fc.classList.toggle('flipped'); g.appendChild(fc);
  });
  document.getElementById('pr-cards-done').onclick = () => {
    window.recordSessionStats('cards', words.length, words.length);
    renderPracticeResult(container, { emoji:'🃏', title:'Карточки пройдены', subtitle:`Просмотрено ${words.length} слов. Прогресс сохранён.`, actions });
  };
}
function startMatchingGame(container, allWords, actions) {
  const pairs = shuffleArr(allWords).slice(0, Math.min(5, allWords.length));
  if (pairs.length < 2) { container.innerHTML = '<div class="card"><p>Для игры нужно хотя бы 2 слова.</p></div>'; return; }
  let selectedKo = null, selectedRu = null, matched = 0, attempts = 0, busy = false;
  const left = shuffleArr(pairs), right = shuffleArr(pairs);
  container.innerHTML = `<div class="card"><p style="color:var(--text-muted); margin-bottom:8px;">Нажми корейское слово, затем его перевод.</p>
    <div class="match-board"><div class="match-col" id="match-left"></div><div class="match-col" id="match-right"></div></div></div>`;
  const leftCol = document.getElementById('match-left'), rightCol = document.getElementById('match-right');
  left.forEach(w => { const b = document.createElement('button'); b.className='match-btn'; b.dataset.id=w.id; b.textContent=w.ko; b.onclick=()=>selectTile('ko',b); leftCol.appendChild(b); });
  right.forEach(w => { const b = document.createElement('button'); b.className='match-btn'; b.dataset.id=w.id; b.textContent=w.ru; b.onclick=()=>selectTile('ru',b); rightCol.appendChild(b); });
  function selectTile(side, btn) {
    if (busy || btn.classList.contains('matched')) return;
    if (side === 'ko') { if (selectedKo) selectedKo.classList.remove('selected'); selectedKo = btn; btn.classList.add('selected'); }
    else { if (selectedRu) selectedRu.classList.remove('selected'); selectedRu = btn; btn.classList.add('selected'); }
    if (selectedKo && selectedRu) checkPair();
  }
  function checkPair() {
    attempts++; const a = selectedKo, b = selectedRu; selectedKo = null; selectedRu = null;
    if (a.dataset.id === b.dataset.id) {
      a.classList.remove('selected'); b.classList.remove('selected'); a.classList.add('matched'); b.classList.add('matched'); a.disabled = true; b.disabled = true; matched++;
      if (matched === pairs.length) finishMatching();
    } else {
      busy = true; a.classList.remove('selected'); b.classList.remove('selected'); a.classList.add('wrong'); b.classList.add('wrong');
      setTimeout(() => { a.classList.remove('wrong'); b.classList.remove('wrong'); busy = false; }, 550);
    }
  }
  function finishMatching() {
    const score = Math.max(0, Math.min(100, Math.round((pairs.length / Math.max(1, attempts)) * 100)));
    window.recordSessionStats('matching', score, 100);
    renderPracticeResult(container, { emoji:'🎉', title:'Все пары найдены!', subtitle:`Попыток: ${attempts} · Точность: ${score}%`, actions });
  }
}
function startAnagramGame(container, allWords, actions) {
  const words = shuffleArr(allWords).slice(0, Math.min(6, allWords.length));
  let idx = 0, correct = 0, tiles = [], selected = [], checked = false;
  function renderWord() {
    if (idx >= words.length) {
      const pct = words.length ? Math.round((correct / words.length) * 100) : 0;
      window.recordSessionStats('anagram', correct, words.length);
      renderPracticeResult(container, { emoji:'🎉', title:'Анаграмма пройдена!', subtitle:`Правильно: ${correct} из ${words.length} (${pct}%)`, actions });
      return;
    }
    const w = words[idx], chars = [...w.ko].filter(ch => ch.trim() !== '');
    checked = false; selected = [];
    tiles = shuffleArr(chars.map((ch, i) => ({ id:i, ch, used:false })));
    container.innerHTML = `<div class="card">
      <div class="quiz-top"><span>Слово ${idx + 1} из ${words.length}</span><span class="quiz-score">Верно: ${correct}</span></div>
      <div class="dash-bar" style="margin-bottom:14px;"><div class="dash-bar-fill" style="width:${Math.round((idx / words.length) * 100)}%"></div></div>
      <h2>🔀 Составьте слово: «${w.ru}»</h2>
      ${window.showRomaja() && w.rom ? `<div class="transcription-hint">${w.rom}</div>` : ''}
      <div style="margin:8px 0;"><button class="btn ghost" id="ana-play">🔊 Прослушать</button></div>
      <div class="anagram-answer" id="ana-answer"></div><div class="anagram-tiles" id="ana-tiles"></div>
      <div class="quiz-actions"><button class="btn ghost" id="ana-back">← Убрать букву</button><button class="btn ghost" id="ana-reset">Сбросить</button></div>
      <div id="ana-fb" style="margin-top:12px;"></div></div>`;
    document.getElementById('ana-play').onclick = () => speak(w.ko);
    document.getElementById('ana-back').onclick = () => { if (checked) return; const last = selected.pop(); if (last) { last.used = false; renderTiles(); } };
    document.getElementById('ana-reset').onclick = () => { if (checked) return; selected.forEach(t => t.used = false); selected = []; renderTiles(); };
    renderTiles();
  }
  function renderTiles() {
    const answerEl = document.getElementById('ana-answer'), tilesEl = document.getElementById('ana-tiles');
    const w = words[idx], charsLen = [...w.ko].filter(ch => ch.trim() !== '').length;
    answerEl.textContent = selected.map(t => t.ch).join('') || '...';
    tilesEl.innerHTML = '';
    tiles.forEach(t => {
      const b = document.createElement('button'); b.className = 'tile-btn'; b.textContent = t.ch; b.disabled = t.used || checked;
      b.onclick = () => { if (checked || t.used) return; t.used = true; selected.push(t); renderTiles(); if (selected.length === charsLen) checkAnswer(); };
      tilesEl.appendChild(b);
    });
  }
  function checkAnswer() {
    const w = words[idx]; checked = true;
    const built = selected.map(t => t.ch).join(''), ok = normKo(built) === normKo(w.ko);
    const fb = document.getElementById('ana-fb');
    if (ok) {
      correct++; fb.innerHTML = `<div class="quiz-feedback correct"><span>✓ Правильно! ${w.ko}</span></div>`;
      const next = document.createElement('button'); next.className = 'btn'; next.style.marginTop = '10px';
      next.textContent = idx + 1 >= words.length ? 'К результату →' : 'Далее →';
      next.onclick = () => { idx++; renderWord(); }; fb.appendChild(next);
    } else {
      fb.innerHTML = `<div class="quiz-feedback wrong"><span>✗ Получилось «${built}», а нужно «${w.ko}»</span></div>`;
      const retry = document.createElement('button'); retry.className = 'btn ghost'; retry.style.marginTop = '10px'; retry.textContent = 'Попробовать снова';
      retry.onclick = () => { checked = false; selected = []; const chars = [...w.ko].filter(ch => ch.trim() !== ''); tiles = shuffleArr(chars.map((ch,i)=>({id:i,ch,used:false}))); document.getElementById('ana-fb').innerHTML=''; renderTiles(); };
      fb.appendChild(retry);
    }
    renderTiles();
  }
  renderWord();
}

// ============ ФОЛБЭК МАРШРУТА #/practice ============
function patchPracticeRoute() {
  const hash = location.hash.slice(1) || '/';
  const parts = hash.split('/').filter(Boolean);
  if (parts[0] !== 'practice') return;
  const app = document.getElementById('app'); if (!app) return;
  const html = app.innerHTML.trim();
  if (!html || html.includes('Страница не найдена')) {
    document.querySelectorAll('.side-nav a').forEach(a => a.classList.toggle('active', a.dataset.route === '/practice'));
    viewPractice(); window.scrollTo(0, 0);
  }
}
window.addEventListener('hashchange', patchPracticeRoute);
window.addEventListener('DOMContentLoaded', () => setTimeout(patchPracticeRoute, 60));