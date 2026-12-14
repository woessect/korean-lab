// ============ PROGRESS ============
const STORAGE_KEY = 'korean-progress-v1';
const DEFAULT = {
  wordsLearned: [], lessonsCompleted: [], exercisesCompleted: [],
  customWords: [], packsStudied: []
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return {
      ...DEFAULT, ...parsed,
      exercisesCompleted: parsed.exercisesCompleted || [],
      packsStudied: parsed.packsStudied || []
    };
  } catch { return { ...DEFAULT }; }
}
let state = loadState();
function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }

const Progress = {
  get: () => state,
  isLessonComplete: (id) => state.lessonsCompleted.includes(id),
  isWordLearned: (id) => state.wordsLearned.includes(id),
  isPackStudied: (id) => state.packsStudied.includes(id),
  markLessonComplete(id) {
    if (!state.lessonsCompleted.includes(id)) { state.lessonsCompleted.push(id); saveState(); }
  },
  markWordLearned(id) {
    if (id && !state.wordsLearned.includes(id)) { state.wordsLearned.push(id); saveState(); }
  },
  markPackStudied(id) {
    if (id && !state.packsStudied.includes(id)) { state.packsStudied.push(id); saveState(); }
  },
  markExerciseComplete(id) {
    if (id && !state.exercisesCompleted.includes(id)) { state.exercisesCompleted.push(id); saveState(); }
  },
  addCustomWord(w) {
    state.customWords.push({ ...w, id: 'custom-' + Date.now() }); saveState();
  },
  reset() { state = { ...DEFAULT }; saveState(); }
};
function markExerciseDone(id) { Progress.markExerciseComplete(id); }

// ============ TTS & SPEECH ============
function speak(text, lang = 'ko-KR') {
  if (!window.speechSynthesis) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang; u.rate = 0.88;
  speechSynthesis.speak(u);
}

function listenSpeech(koText, onResult) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    alert('Распознавание речи работает в Chrome / Edge. Пока можно просто послушать эталон и отметить вручную.');
    onResult(null);
    return;
  }
  const rec = new SR();
  rec.lang = 'ko-KR';
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  rec.onresult = (e) => {
    const said = e.results[0][0].transcript.trim();
    onResult(said);
  };
  rec.onerror = () => onResult(null);
  try { rec.start(); } catch { onResult(null); }
}

// ============ HELPERS ============
function isLetterWord(id) {
  const w = window.VOCABULARY?.[id];
  return !!(w && w.isLetter);
}

function lessonRealWordIds(lessonId) {
  const lesson = window.LESSONS?.[lessonId];
  if (!lesson) return [];
  const ids = [];
  lesson.steps.forEach(step => {
    if (step.type === 'vocab' && Array.isArray(step.words)) {
      step.words.forEach(wid => {
        if (wid && !isLetterWord(wid) && window.VOCABULARY?.[wid]) ids.push(wid);
      });
    }
  });
  return [...new Set(ids)];
}

function lessonHasRealWords(lessonId) {
  return lessonRealWordIds(lessonId).length > 0;
}

// ============ EXERCISES ============
function renderMCQ(ex, container) {
  const div = document.createElement('div');
  div.className = 'exercise';
  div.innerHTML = `<h3>${ex.question}</h3>`;
  ex.options.forEach((opt, i) => {
    const b = document.createElement('button');
    b.className = 'exercise-option';
    b.textContent = opt;
    b.onclick = () => {
      div.querySelectorAll('.exercise-option').forEach(x => x.disabled = true);
      if (i === ex.correct) {
        b.classList.add('correct');
        if (ex._exId) Progress.markExerciseComplete(ex._exId);
      } else {
        b.classList.add('wrong');
        div.querySelectorAll('.exercise-option')[ex.correct].classList.add('correct');
      }
    };
    div.appendChild(b);
  });
  container.appendChild(div);
}

function renderText(ex, container) {
  const div = document.createElement('div');
  div.className = 'exercise';
  div.innerHTML = `
    <h3>${ex.question}</h3>
    ${ex.hint ? `<p class="transcription-hint">${ex.hint}</p>` : ''}
    <input class="exercise-input" placeholder="Ваш ответ...">
    <div style="margin-top:0.75rem; display:flex; gap:0.5rem;">
      <button class="btn" data-act="check">Проверить</button>
      <button class="btn ghost" data-act="show">Показать ответ</button>
    </div>
    <div class="result" style="margin-top:0.75rem;"></div>`;
  const input = div.querySelector('input');
  const res = div.querySelector('.result');
  div.querySelector('[data-act="check"]').onclick = () => {
    const v = input.value.trim().toLowerCase();
    const accepted = (ex.accept || [ex.answer]).map(a => a.toLowerCase());
    if (accepted.includes(v)) {
      res.innerHTML = '<span style="color:var(--success)">✓ Правильно!</span>';
      if (ex._exId) Progress.markExerciseComplete(ex._exId);
    } else {
      res.innerHTML = '<span style="color:var(--error)">✗ Попробуйте ещё раз</span>';
    }
  };
  div.querySelector('[data-act="show"]').onclick = () => {
    res.innerHTML = `<span>Ответ: <b>${ex.answer}</b></span>`;
    if (ex._exId) Progress.markExerciseComplete(ex._exId);
  };
  container.appendChild(div);
}

function renderSelf(ex, container) {
  const div = document.createElement('div');
  div.className = 'exercise';
  div.innerHTML = `
    <h3>${ex.question}</h3>
    <p>${ex.prompt}</p>
    <textarea class="exercise-input" rows="3" placeholder="Ваш ответ..."></textarea>
    <div style="margin-top:0.75rem;">
      <button class="btn ghost" data-act="reveal">Показать эталон</button>
    </div>
    <div class="reference" style="display:none; margin-top:0.75rem; padding:1rem; background:var(--panel-soft); border-radius:10px;"></div>`;
  const ref = div.querySelector('.reference');
  div.querySelector('[data-act="reveal"]').onclick = () => {
    ref.style.display = 'block';
    ref.innerHTML = `<p><b>Эталон:</b> ${ex.reference}</p>
      <p style="margin-top:0.5rem;">Вы справились?</p>
      <div style="display:flex; gap:0.5rem; margin-top:0.5rem;">
        <button class="btn" data-yn="yes">✓ Да</button>
        <button class="btn ghost" data-yn="no">✗ Нет</button>
      </div>`;
    ref.querySelector('[data-yn="yes"]').onclick = () => {
      ref.innerHTML = '<span style="color:var(--success)">✓ Отлично!</span>';
      if (ex._exId) Progress.markExerciseComplete(ex._exId);
    };
    ref.querySelector('[data-yn="no"]').onclick = () => ref.innerHTML = '<span style="color:var(--text-muted)">Повторите позже.</span>';
  };
  container.appendChild(div);
}

// ============ STATS ============
function formatMinutes(mins) {
  mins = Math.round(mins);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h > 0 && m > 0) return `≈ ${h} ч ${m} мин`;
  if (h > 0) return `≈ ${h} ч`;
  return `≈ ${m} мин`;
}

function getLevelLessons(level) {
  const ids = [];
  level.blocks.forEach(b => b.lessons.forEach(id => ids.push(id)));
  return [...new Set(ids)];
}

function computeStats(levelId = 'all') {
  const levels = window.CURRICULUM.levels.filter(l => levelId === 'all' || l.id === levelId);
  const blocks = [];
  const allLessonIds = [];
  levels.forEach(lvl => {
    lvl.blocks.forEach(blk => {
      blocks.push({ ...blk, levelId: lvl.id });
      blk.lessons.forEach(id => allLessonIds.push(id));
    });
  });
  const uniqueLessonIds = [...new Set(allLessonIds)];

  const courseWords = new Set();
  const allExerciseIds = [];
  const grammarByLesson = {};

  uniqueLessonIds.forEach(lid => {
    const lesson = window.LESSONS?.[lid];
    if (!lesson) return;
    let gCount = 0;
    lesson.steps.forEach((step, sIdx) => {
      if (step.type === 'grammar') gCount++;
      else if (step.type === 'vocab' && Array.isArray(step.words)) {
        step.words.forEach(w => {
          if (!isLetterWord(w)) courseWords.add(w);
        });
      } else if (step.type === 'practice' && Array.isArray(step.exercises)) {
        step.exercises.forEach((_, eIdx) => allExerciseIds.push(`${lid}:e:${sIdx}:${eIdx}`));
      }
    });
    grammarByLesson[lid] = gCount;
  });

  const completedLessonsSet = new Set(state.lessonsCompleted.filter(id => uniqueLessonIds.includes(id)));
  const learnedWordsSet = new Set(state.wordsLearned.filter(id => courseWords.has(id)));
  const completedExercisesSet = new Set(state.exercisesCompleted.filter(id => allExerciseIds.includes(id)));

  let totalGrammar = 0, doneGrammar = 0;
  uniqueLessonIds.forEach(lid => {
    const g = grammarByLesson[lid] || 0;
    totalGrammar += g;
    if (completedLessonsSet.has(lid)) doneGrammar += g;
  });

  const totalWords = courseWords.size;
  const doneWords = learnedWordsSet.size;
  const totalTopics = blocks.length;
  const doneTopics = blocks.filter(b => b.lessons.length > 0 && b.lessons.every(id => completedLessonsSet.has(id))).length;
  const totalExercises = allExerciseIds.length;
  const doneExercises = completedExercisesSet.size;
  const totalLessons = uniqueLessonIds.length;
  const doneLessons = completedLessonsSet.size;

  const progressPct = totalLessons ? Math.round((doneLessons / totalLessons) * 100) : 0;

  const remGrammar = (totalGrammar - doneGrammar) * 6;
  const remWords = (totalWords - doneWords) * 1.5;
  const remTopics = (totalTopics - doneTopics) * 10;
  const remEx = (totalExercises - doneExercises) * 2;
  const totalRemMin = Math.max(0, remGrammar + remWords + remTopics + remEx);

  const parts = [];
  if (totalGrammar) parts.push(doneGrammar / totalGrammar);
  if (totalWords) parts.push(doneWords / totalWords);
  if (totalTopics) parts.push(doneTopics / totalTopics);
  if (totalExercises) parts.push(doneExercises / totalExercises);
  const overallPct = parts.length ? Math.round((parts.reduce((a, b) => a + b, 0) / parts.length) * 100) : progressPct;

  return {
    totalGrammar, doneGrammar, totalWords, doneWords, totalTopics, doneTopics,
    totalExercises, doneExercises, totalLessons, doneLessons,
    progressPct, overallPct, totalRemMin
  };
}

function nextLessonId(levelId = 'all') {
  const levels = window.CURRICULUM.levels.filter(l => levelId === 'all' || l.id === levelId);
  for (const lvl of levels) {
    for (const blk of lvl.blocks) {
      for (const id of blk.lessons) {
        if (!Progress.isLessonComplete(id) && window.LESSONS?.[id]) return id;
      }
    }
  }
  for (const lvl of window.CURRICULUM.levels) {
    for (const blk of lvl.blocks) {
      for (const id of blk.lessons) {
        if (window.LESSONS?.[id]) return id;
      }
    }
  }
  return '0-00';
}

// ============ VOCAB STUDY TRAINER ============
function buildPackFromLesson(lessonId) {
  const lesson = window.LESSONS?.[lessonId];
  if (!lesson) return [];
  return lessonRealWordIds(lessonId).map(id => ({ id, ...window.VOCABULARY[id] }));
}

function getPackById(packId) {
  if (packId === 'custom') {
    return state.customWords.map(w => ({ ...w }));
  }
  if (packId.startsWith('lesson:')) {
    const lid = packId.slice('lesson:'.length);
    return buildPackFromLesson(lid);
  }
  if (packId === 'all') {
    const allIds = [];
    window.CURRICULUM.levels.forEach(l => {
      l.blocks.forEach(b => b.lessons.forEach(lid => {
        lessonRealWordIds(lid).forEach(w => allIds.push(w));
      }));
    });
    return [...new Set(allIds)].map(id => ({ id, ...window.VOCABULARY[id] }));
  }
  return [];
}

function viewVocabStudy(packId) {
  const app = document.getElementById('app');
  const words = getPackById(packId);
  if (!words.length) {
    app.innerHTML = '<div class="card"><p>В этой подборке пока нет слов.</p><a class="btn" href="#/dictionary">К словарю</a></div>';
    return;
  }

  let stage = 'cards'; // 'cards' | 'test' | 'done'
  const isLessonPack = packId.startsWith('lesson:');
  const lessonId = isLessonPack ? packId.slice('lesson:'.length) : null;
  const lessonObj = lessonId ? window.LESSONS?.[lessonId] : null;
  const packTitle = isLessonPack
    ? (lessonObj ? `Слова к уроку: ${lessonObj.title}` : 'Изучение слов')
    : packId === 'custom' ? 'Мои слова' : 'Все слова курса';

  function render() {
    if (stage === 'cards') renderCardsStage();
    else if (stage === 'test') renderTestStage();
    else renderDoneStage();
    renderRightRail();
  }

  function renderCardsStage() {
    app.innerHTML = `
      <div style="margin-bottom:10px;">
        <a href="${isLessonPack ? '#/course' : '#/dictionary'}" style="color:var(--text-muted); font-size:0.9rem;">← Назад</a>
      </div>
      <h1>${packTitle}</h1>
      <div class="study-step-bar">
        <span class="study-step active">1. Карточки</span>
        <span>→</span>
        <span class="study-step">2. Проверка</span>
      </div>
      <div class="card">
        <p style="color:var(--text-muted); margin-bottom:14px;">
          Нажимай на карточку, чтобы перевернуть и увидеть перевод. Кнопка 🔊 озвучивает слово. Когда запомнишь — переходи к проверке.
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
            ${w.rom ? `<div class="transcription-hint">${w.rom}</div>` : ''}
          </div>
          <div class="flip-card-back"><div>${w.ru}</div></div>
        </div>`;
      fc.onclick = () => fc.classList.toggle('flipped');
      grid.appendChild(fc);
    });
    document.getElementById('to-test-btn').onclick = () => { stage = 'test'; render(); };
  }

  function getDistractorsRu(current, count = 3) {
    const pool = Object.entries(window.VOCABULARY || {})
      .filter(([id, w]) => !w.isLetter && w.ru !== current.ru)
      .map(([, w]) => w.ru);
    const uniq = [...new Set(pool)].sort(() => Math.random() - 0.5);
    return uniq.slice(0, count);
  }

  function getDistractorsKo(current, count = 3) {
    const pool = Object.entries(window.VOCABULARY || {})
      .filter(([id, w]) => !w.isLetter && w.ko !== current.ko)
      .map(([, w]) => w.ko);
    const uniq = [...new Set(pool)].sort(() => Math.random() - 0.5);
    return uniq.slice(0, count);
  }

  function renderTestStage() {
    app.innerHTML = `
      <div style="margin-bottom:10px;">
        <a href="${isLessonPack ? '#/course' : '#/dictionary'}" style="color:var(--text-muted); font-size:0.9rem;">← Назад</a>
      </div>
      <h1>${packTitle}</h1>
      <div class="study-step-bar">
        <span class="study-step">1. Карточки</span>
        <span>→</span>
        <span class="study-step active">2. Проверка</span>
      </div>
      <div id="test-wrap"></div>`;
    const wrap = document.getElementById('test-wrap');

    let correctCount = 0;
    let totalChecks = 0;

    words.forEach((w, idx) => {
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = `<h3>${idx + 1}. Проверка слова</h3>`;

      // 1) MCQ
      const optsRu = [w.ru, ...getDistractorsRu(w, 3)].sort(() => Math.random() - 0.5);
      const correctRuIdx = optsRu.indexOf(w.ru);
      const mcqEx = {
        type: 'mcq',
        question: `Что означает «${w.ko}»${w.rom ? ` (${w.rom})` : ''}?`,
        options: optsRu,
        correct: correctRuIdx
      };
      const mcqWrap = document.createElement('div');
      renderMCQ(mcqEx, mcqWrap);
      mcqWrap.querySelectorAll('.exercise-option').forEach((b, i) => {
        const oldClick = b.onclick;
        b.onclick = () => {
          if (i === correctRuIdx) correctCount++;
          totalChecks++;
          oldClick();
        };
      });
      card.appendChild(mcqWrap);

      // 2) Аудирование на слух
      const audioEx = document.createElement('div');
      audioEx.className = 'exercise';
      const listenOpts = [w.ko, ...getDistractorsKo(w, 3)].sort(() => Math.random() - 0.5);
      const listenCorrect = listenOpts.indexOf(w.ko);
      audioEx.innerHTML = `
        <h3>🎧 Послушай и выбери, что ты услышал(а)</h3>
        <div style="margin-bottom:10px;">
          <button class="btn ghost" data-play>🔊 Проиграть слово</button>
        </div>
      `;
      listenOpts.forEach((opt, i) => {
        const b = document.createElement('button');
        b.className = 'exercise-option';
        b.textContent = opt;
        b.onclick = () => {
          audioEx.querySelectorAll('.exercise-option').forEach(x => x.disabled = true);
          if (i === listenCorrect) { b.classList.add('correct'); correctCount++; }
          else {
            b.classList.add('wrong');
            audioEx.querySelectorAll('.exercise-option')[listenCorrect].classList.add('correct');
          }
          totalChecks++;
        };
        audioEx.appendChild(b);
      });
      audioEx.querySelector('[data-play]').onclick = () => speak(w.ko);
      card.appendChild(audioEx);

      // 3) Написание по-корейски
      const writeEx = {
        type: 'text',
        question: `Напиши по-корейски: «${w.ru}»`,
        hint: w.rom ? `Подсказка: ${w.rom}` : '',
        answer: w.ko,
        accept: [w.ko]
      };
      const writeWrap = document.createElement('div');
      renderText(writeEx, writeWrap);
      const checkBtn = writeWrap.querySelector('[data-act="check"]');
      const oldCheck = checkBtn.onclick;
      checkBtn.onclick = () => {
        const val = writeWrap.querySelector('input').value.trim();
        if (val && val.toLowerCase() === w.ko.toLowerCase()) { correctCount++; }
        totalChecks++;
        oldCheck();
      };
      card.appendChild(writeWrap);

      // 4) Произношение / самостоятельная проверка
      const speakEx = document.createElement('div');
      speakEx.className = 'exercise';
      speakEx.innerHTML = `
        <h3>🎤 Произношение: скажи «${w.ko}» (${w.ru})</h3>
        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:8px;">
          <button class="btn ghost" data-ref>🔊 Эталон</button>
          <button class="btn" data-rec>🎤 Сказать в микрофон</button>
        </div>
        <div class="speak-res" style="color:var(--text-muted);"></div>`;
      const resEl = speakEx.querySelector('.speak-res');
      speakEx.querySelector('[data-ref]').onclick = () => speak(w.ko);
      speakEx.querySelector('[data-rec]').onclick = () => {
        resEl.textContent = 'Слушаю...';
        listenSpeech(w.ko, (said) => {
          if (!said) {
            resEl.innerHTML = 'Не удалось распознать. Попробуй ещё раз или нажми «Эталон».';
          } else if (said.replace(/\s+/g, '') === w.ko.replace(/\s+/g, '')) {
            resEl.innerHTML = `<span style="color:var(--success)">✓ Распознано: ${said} — отлично!</span>`;
          } else {
            resEl.innerHTML = `Распознано: «${said}». Эталон: «${w.ko}». Попробуй ещё раз!`;
          }
        });
      };
      card.appendChild(speakEx);

      wrap.appendChild(card);
    });

    const finishCard = document.createElement('div');
    finishCard.className = 'card';
    finishCard.innerHTML = `
      <h3>Завершить изучение слов</h3>
      <p style="color:var(--text-muted); margin-bottom:12px;">
        После завершения все слова из этой подборки будут засчитаны как изученные.
      </p>
      <button class="btn" id="finish-study-btn">✓ Завершить и перейти дальше</button>`;
    finishCard.querySelector('#finish-study-btn').onclick = () => {
      words.forEach(w => { if (w.id) Progress.markWordLearned(w.id); });
      Progress.markPackStudied(packId);
      stage = 'done';
      render();
    };
    wrap.appendChild(finishCard);
  }

  function renderDoneStage() {
    app.innerHTML = `
      <div class="card" style="text-align:center; padding:36px 24px;">
        <div style="font-size:3rem; margin-bottom:10px;">🎉</div>
        <h1>Слова изучены!</h1>
        <p style="color:var(--text-muted); margin:8px 0 20px;">
          Все ${words.length} слов(а) из подборки добавлены в твой словарь и засчитаны в прогресс.
        </p>
        <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
          ${isLessonPack
            ? `<a class="btn" href="#/lesson/${lessonId}">Перейти к уроку →</a>`
            : `<a class="btn" href="#/dictionary">Вернуться в словарь</a>`}
          <a class="btn ghost" href="#/course">К списку уроков</a>
        </div>
      </div>`;
  }

  render();
}

// ============ VIEWS ============
function viewHome() {
  const app = document.getElementById('app');
  const s = computeStats('all');
  const nextId = nextLessonId('all');
  const nextLesson = window.LESSONS?.[nextId];
  const realWordKeys = Object.keys(window.VOCABULARY || {}).filter(id => !isLetterWord(id));
  const dailyWord = window.VOCABULARY[realWordKeys[0]] || { ko: '안녕하세요', ru: 'здравствуйте', rom: 'annyeonghaseyo' };

  app.innerHTML = `
    <div class="welcome-row">
      <div>
        <h1 style="margin-bottom:2px;">Добро пожаловать 👋</h1>
        <p style="color:var(--text-muted);">Твой курс корейского: хангыль → грамматика → TOPIK</p>
      </div>
      <span class="badge">Курс</span>
    </div>

    <div class="hero-banner">
      <div>
        <div style="font-size:0.8rem; letter-spacing:1px; opacity:0.8;">ТЕКУЩИЙ ПРОГРЕСС</div>
        <h2>Продолжить обучение</h2>
        <p>${nextLesson ? nextLesson.title : 'Все уроки пройдены!'}</p>
        <div style="margin-top:16px;">
          <a class="btn" href="${lessonHasRealWords(nextId) && !Progress.isPackStudied('lesson:' + nextId) ? '#/vocab-study/lesson/' + nextId : '#/lesson/' + nextId}" style="background:#fff; color:#1a2352;">
            ${nextLesson ? 'Продолжить →' : 'Повторить'}
          </a>
        </div>
      </div>
      <div>
        <div class="hero-stat">${s.doneWords} / ${s.totalWords}</div>
        <div style="opacity:0.8; font-size:0.9rem;">изучено слов</div>
        <div style="margin-top:12px; font-size:0.85rem; opacity:0.85;">
          Уроки: ${s.doneLessons}/${s.totalLessons} · Прогресс: ${s.overallPct}%
        </div>
      </div>
    </div>

    <div class="card">
      <h2>Быстрые разделы</h2>
      <div class="quick-grid">
        <a class="quick-card" href="#/course">
          <div class="q-title">📚 Уроки</div>
          <div class="q-desc">Хангыль и уровни 1–6</div>
        </a>
        <a class="quick-card" href="#/grammar">
          <div class="q-title">📖 Грамматика</div>
          <div class="q-desc">Схемы и примеры</div>
        </a>
        <a class="quick-card" href="#/dictionary">
          <div class="q-title">🗂 Мой словарь</div>
          <div class="q-desc">Карточки и подборки</div>
        </a>
        <a class="quick-card" href="#/topik">
          <div class="q-title">🎯 TOPIK</div>
          <div class="q-desc">Подготовка к экзамену</div>
        </a>
      </div>
    </div>

    <div class="card">
      <h2>Тема дня</h2>
      <div style="display:flex; align-items:center; justify-content:space-between; gap:16px; flex-wrap:wrap;">
        <div>
          <div style="font-size:1.6rem; font-weight:800;">${dailyWord.ko}</div>
          ${dailyWord.rom ? `<div class="transcription-hint">${dailyWord.rom}</div>` : ''}
          <div style="color:var(--text-muted);">${dailyWord.ru}</div>
        </div>
        <button class="btn ghost" id="speak-daily">🔊 Произнести</button>
      </div>
    </div>
  `;
  document.getElementById('speak-daily').onclick = () => speak(dailyWord.ko);
  renderRightRail();
}

function viewCourse() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <h1>Корейский с нуля</h1>
    <p style="color:var(--text-muted); margin-bottom:18px;">Выбирай уровень и урок. Перед уроками со словами сначала откроется тренажёр слов.</p>
    <div id="levels-wrap"></div>`;
  const wrap = document.getElementById('levels-wrap');

  let counter = 1;
  window.CURRICULUM.levels.forEach(level => {
    const sec = document.createElement('div');
    sec.className = 'level-section';
    sec.innerHTML = `<div class="level-head"><h2>${level.title}</h2>
      <span style="color:var(--text-muted); font-size:0.88rem;">${level.description || ''}</span></div>`;
    const grid = document.createElement('div');
    grid.className = 'lesson-grid';

    level.blocks.forEach(block => {
      block.lessons.forEach(id => {
        const l = window.LESSONS?.[id];
        if (!l) return;
        const done = Progress.isLessonComplete(id);
        const num = String(counter++).padStart(2, '0');
        const hasWords = lessonHasRealWords(id);
        const packStudied = Progress.isPackStudied('lesson:' + id);
        const needPreStudy = hasWords && !packStudied;
        const href = needPreStudy ? `#/vocab-study/lesson/${id}` : `#/lesson/${id}`;

        const a = document.createElement('a');
        a.href = href;
        a.className = 'lesson-card' + (done ? ' done' : '');
        a.innerHTML = `
          ${l.image ? `<img class="l-img" src="${l.image}" alt="">` : ''}
          <div class="l-top">
            <span class="l-num">${num}</span>
            <span class="badge ${done ? 'done' : ''}">${done ? '✓ Пройдено' : (needPreStudy ? 'Слова →' : 'Не пройдено')}</span>
          </div>
          <div class="l-title">${l.title}</div>
          <div class="l-desc">${l.description || ''}</div>`;
        grid.appendChild(a);
      });
    });
    sec.appendChild(grid);
    wrap.appendChild(sec);
  });
  renderRightRail();
}

function viewLesson(lessonId) {
  const app = document.getElementById('app');
  const lesson = window.LESSONS?.[lessonId];
  if (!lesson) {
    app.innerHTML = '<p>Урок не найден. <a href="#/course">К списку уроков</a></p>';
    return;
  }
  const hasWords = lessonHasRealWords(lessonId);

  app.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
      <a href="#/course" style="color:var(--text-muted); text-decoration:none;">← Все уроки</a>
      ${hasWords ? `<a class="btn ghost" href="#/vocab-study/lesson/${lessonId}" style="padding:6px 12px; font-size:0.85rem;">🗂 Повторить слова урока</a>` : ''}
    </div>
    <h1 style="margin-top:8px;">${lesson.title}</h1>
    <p style="color:var(--text-muted); margin-bottom:16px;">${lesson.description || ''}</p>
    <div id="content"></div>`;
  const content = document.getElementById('content');
  const lessonWords = [];
  const lessonExerciseIds = [];

  lesson.steps.forEach((step, sIdx) => {
    const card = document.createElement('div');
    card.className = 'card';

    if (step.type === 'explain') {
      card.innerHTML = `<h3>${step.title || ''}</h3><div>${step.content}</div>`;
    }
    else if (step.type === 'vocab') {
      card.innerHTML = '<h3>Слова и буквы</h3>';
      const grid = document.createElement('div');
      grid.className = 'vocab-grid';
      step.words.forEach(wid => {
        const w = window.VOCABULARY[wid];
        if (!w) return;
        if (!w.isLetter) lessonWords.push(wid);
        const fc = document.createElement('div');
        fc.className = 'flip-card';
        fc.innerHTML = `
          <div class="flip-card-inner">
            <div class="flip-card-front">
              <div class="korean">${w.ko}</div>
              ${lesson.transcription && w.rom ? `<div class="transcription-hint">${w.rom}</div>` : ''}
            </div>
            <div class="flip-card-back"><div>${w.ru}</div></div>
          </div>`;
        fc.onclick = (e) => {
          if (e.target.closest('[data-audio]')) { e.stopPropagation(); speak(w.ko); return; }
          fc.classList.toggle('flipped');
          if (!w.isLetter) Progress.markWordLearned(wid);
        };
        grid.appendChild(fc);
      });
      const hint = document.createElement('p');
      hint.className = 'transcription-hint';
      hint.style.marginTop = '10px';
      hint.textContent = 'Нажми на карточку — перевернётся перевод. Буквы алфавита не попадают в словарь.';
      card.appendChild(grid);
      card.appendChild(hint);
    }
    else if (step.type === 'grammar') {
      card.innerHTML = `<h3>${step.title}</h3>`;
      const box = document.createElement('div');
      box.className = 'grammar-box';
      box.innerHTML = step.content;
      card.appendChild(box);
      (step.examples || []).forEach(ex => {
        const e = document.createElement('div');
        e.className = 'example';
        e.innerHTML = `
          <div class="ko">${ex.ko} <button class="speak-btn" data-audio>🔊</button></div>
          ${lesson.transcription && ex.rom ? `<div class="rom">${ex.rom}</div>` : ''}
          <div class="ru">${ex.ru}</div>`;
        e.querySelector('[data-audio]').onclick = () => speak(ex.ko);
        card.appendChild(e);
      });
    }
    else if (step.type === 'practice') {
      card.innerHTML = '<h3>Практика</h3>';
      step.exercises.forEach((ex, eIdx) => {
        ex._exId = `${lessonId}:e:${sIdx}:${eIdx}`;
        lessonExerciseIds.push(ex._exId);
        if (ex.type === 'mcq') renderMCQ(ex, card);
        else if (ex.type === 'text') renderText(ex, card);
        else if (ex.type === 'self') renderSelf(ex, card);
        else if (ex.type === 'trace') renderTrace(ex, card);
      });
    }
    content.appendChild(card);
  });

  const btn = document.createElement('button');
  btn.className = 'btn';
  btn.textContent = '✓ Завершить урок';
  btn.onclick = () => {
    Progress.markLessonComplete(lessonId);
    lessonWords.forEach(w => Progress.markWordLearned(w));
    lessonExerciseIds.forEach(id => Progress.markExerciseComplete(id));
    location.hash = '#/course';
  };
  content.appendChild(btn);
}

function viewGrammar() {
  const app = document.getElementById('app');
  const list = window.GRAMMAR_INDEX || [];

  app.innerHTML = `
    <h1>Грамматика</h1>
    <p style="color:var(--text-muted); margin-bottom:14px;">Выбери грамматику, чтобы посмотреть объяснение и примеры.</p>
    <div class="filter-row">
      <input class="exercise-input" id="g-search" placeholder="Найти грамматику (например, 은/는)" style="flex:1; min-width:200px;">
      <select class="exercise-input" id="g-level" style="max-width:140px;">
        <option value="all">Все уровни</option>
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
    grid.innerHTML = '';
    list.filter(g => {
      const matchQ = !q || g.ko.toLowerCase().includes(q) || g.meaning.toLowerCase().includes(q) || (g.rom || '').toLowerCase().includes(q);
      const matchL = lvl === 'all' || String(g.level) === lvl;
      return matchQ && matchL;
    }).forEach(g => {
      const card = document.createElement('div');
      card.className = 'grammar-card';
      card.innerHTML = `
        <div class="badge" style="margin-bottom:6px;">${g.level}급</div>
        <div class="g-ko">${g.ko}</div>
        <div class="g-rom">${g.rom || ''}</div>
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
  back.className = 'modal-backdrop';
  back.innerHTML = `
    <div class="modal-box">
      <div class="badge" style="margin-bottom:8px;">${g.level}급 · Грамматика</div>
      <h2 style="font-size:1.7rem;">${g.ko}</h2>
      <div class="transcription-hint">${g.rom || ''}</div>
      <p style="font-weight:700; margin:12px 0 6px;">${g.meaning}</p>
      <p style="color:var(--text-muted); margin-bottom:14px;">${g.desc}</p>
      <h3>Примеры</h3>
      ${(g.examples || []).map(ex => `
        <div class="example">
          <div class="ko">${ex.ko} <button class="speak-btn" data-ko="${ex.ko}">🔊</button></div>
          ${ex.rom ? `<div class="rom">${ex.rom}</div>` : ''}
          <div class="ru">${ex.ru}</div>
        </div>`).join('')}
      <div style="margin-top:16px; text-align:right;">
        <button class="btn" data-close>Закрыть</button>
      </div>
    </div>`;
  back.onclick = (e) => { if (e.target === back || e.target.hasAttribute('data-close')) back.remove(); };
  back.querySelectorAll('[data-ko]').forEach(b => b.onclick = () => speak(b.dataset.ko));
  document.body.appendChild(back);
}

function viewDictionary() {
  const app = document.getElementById('app');
  // Собираем паки по урокам (только настоящие слова, без букв)
  const packs = [];
  window.CURRICULUM.levels.forEach(lvl => {
    lvl.blocks.forEach(blk => {
      blk.lessons.forEach(lid => {
        const ids = lessonRealWordIds(lid);
        if (ids.length) {
          const lesson = window.LESSONS?.[lid];
          const learnedCount = ids.filter(id => state.wordsLearned.includes(id)).length;
          packs.push({
            packId: 'lesson:' + lid,
            lessonId: lid,
            title: lesson ? lesson.title : lid,
            levelTitle: lvl.title,
            total: ids.length,
            learned: learnedCount
          });
        }
      });
    });
  });

  const courseWordIds = new Set();
  packs.forEach(p => lessonRealWordIds(p.lessonId).forEach(id => courseWordIds.add(id)));
  const learnedFromCourse = [...courseWordIds].filter(id => state.wordsLearned.includes(id)).length;
  const customCount = state.customWords.length;

  app.innerHTML = `
    <h1>Мой словарь</h1>
    <div class="card"><div class="stat-grid">
      <div class="stat"><div class="value">${learnedFromCourse}/${courseWordIds.size}</div><div class="label">Слов из уроков изучено</div></div>
      <div class="stat"><div class="value">${customCount}</div><div class="label">Своих слов</div></div>
    </div></div>

    <div class="card">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:14px;">
        <h2 style="margin:0;">Подборки слов по урокам</h2>
        <a class="btn" href="#/vocab-study/all">Изучить все слова</a>
      </div>
      <div class="pack-list" id="packs-list"></div>
    </div>

    <div class="card">
      <h2>Свои слова</h2>
      <div style="display:flex; gap:0.5rem; flex-wrap:wrap; margin-bottom:1rem;">
        <input class="exercise-input" id="new-ko" placeholder="Корейское слово" style="flex:1; min-width:120px;">
        <input class="exercise-input" id="new-ru" placeholder="Перевод" style="flex:1; min-width:120px;">
        <button class="btn" id="add-btn">Добавить</button>
      </div>
      ${customCount ? `<div style="margin-bottom:12px;"><a class="btn ghost" href="#/vocab-study/custom">Повторить свои слова</a></div>` : ''}
      <div class="vocab-grid" id="custom-grid"></div>
    </div>`;

  const packsList = document.getElementById('packs-list');
  if (!packs.length) {
    packsList.innerHTML = '<p style="color:var(--text-muted);">Пока нет подборок со словами.</p>';
  } else {
    packs.forEach(p => {
      const pct = p.total ? Math.round((p.learned / p.total) * 100) : 0;
      const div = document.createElement('div');
      div.className = 'pack-card';
      div.innerHTML = `
        <div class="pack-title">${p.title}</div>
        <div class="pack-meta">${p.levelTitle} · изучено ${p.learned} из ${p.total}</div>
        <div class="dash-bar"><div class="dash-bar-fill" style="width:${pct}%"></div></div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:4px;">
          <a class="btn" href="#/vocab-study/${p.packId}" style="padding:6px 12px; font-size:0.85rem;">${p.learned > 0 ? 'Повторить' : 'Изучить'}</a>
          <a class="btn ghost" href="#/lesson/${p.lessonId}" style="padding:6px 12px; font-size:0.85rem;">К уроку</a>
        </div>`;
      packsList.appendChild(div);
    });
  }

  const customGrid = document.getElementById('custom-grid');
  state.customWords.forEach(w => customGrid.appendChild(makeFlipCard(w)));

  document.getElementById('add-btn').onclick = () => {
    const ko = document.getElementById('new-ko').value.trim();
    const ru = document.getElementById('new-ru').value.trim();
    if (!ko || !ru) return;
    Progress.addCustomWord({ ko, ru });
    viewDictionary();
  };
  renderRightRail();
}

function makeFlipCard(w) {
  const fc = document.createElement('div');
  fc.className = 'flip-card';
  fc.innerHTML = `
    <div class="flip-card-inner">
      <div class="flip-card-front"><div class="korean">${w.ko}</div></div>
      <div class="flip-card-back"><div>${w.ru}</div></div>
    </div>`;
  fc.onclick = () => fc.classList.toggle('flipped');
  return fc;
}

let cabinetLevel = 'all';

function viewProgress(levelParam) {
  const app = document.getElementById('app');
  if (levelParam) cabinetLevel = levelParam;

  const levelTabs = [
    { id: 'all', title: 'Все уровни' },
    ...window.CURRICULUM.levels.map(l => ({ id: l.id, title: l.title }))
  ];

  const selectedLevelObj = window.CURRICULUM.levels.find(l => l.id === cabinetLevel);
  const s = computeStats(cabinetLevel);
  const headerTitle = selectedLevelObj
    ? `${selectedLevelObj.title} · ${s.totalLessons ? s.progressPct + '% завершён' : 'Нет данных'}`
    : `Общий прогресс · ${s.progressPct}% завершён`;

  const nextId = nextLessonId(cabinetLevel);
  const nextLesson = window.LESSONS?.[nextId];
  const nextHref = lessonHasRealWords(nextId) && !Progress.isPackStudied('lesson:' + nextId)
    ? `#/vocab-study/lesson/${nextId}` : `#/lesson/${nextId}`;

  function pct(done, total) { return total ? Math.round((done / total) * 100) : 0; }
  const cards = [
    { title: 'Грамматика', done: s.doneGrammar, total: s.totalGrammar, mins: Math.max(0, (s.totalGrammar - s.doneGrammar) * 6) },
    { title: 'Лексика', done: s.doneWords, total: s.totalWords, mins: Math.max(0, (s.totalWords - s.doneWords) * 1.5) },
    { title: 'Темы', done: s.doneTopics, total: s.totalTopics, mins: Math.max(0, (s.totalTopics - s.doneTopics) * 10) },
    { title: 'Упражнения', done: s.doneExercises, total: s.totalExercises, mins: Math.max(0, (s.totalExercises - s.doneExercises) * 2) }
  ];

  const cardsHtml = cards.map(c => {
    const p = pct(c.done, c.total);
    const noData = c.total === 0;
    return `
      <div class="dash-card">
        <div class="dash-card-head">
          <div class="dash-card-title">${c.title}</div>
          <div class="dash-time">🕒 ${formatMinutes(c.mins)}</div>
        </div>
        <div class="dash-percent">${noData ? 'Нет данных' : p + '% пройдено'}</div>
        <div class="dash-bar"><div class="dash-bar-fill" style="width:${noData ? 0 : p}%"></div></div>
        <div class="dash-total">Всего: ${c.total}</div>
      </div>`;
  }).join('');

  app.innerHTML = `
    <h1>Мой кабинет</h1>
    <div class="level-tabs" id="level-tabs">
      ${levelTabs.map(t => `<button class="level-tab ${t.id === cabinetLevel ? 'active' : ''}" data-lvl="${t.id}">${t.title}</button>`).join('')}
    </div>

    <div class="dash-top-row" style="margin-bottom:8px;">
      <h2 style="margin:0;">${headerTitle}</h2>
      <div class="dash-time">🕒 ${formatMinutes(s.totalRemMin)}</div>
    </div>
    <div class="dash-bar" style="height:12px; margin-bottom:18px;">
      <div class="dash-bar-fill" style="width:${s.totalLessons ? s.progressPct : 0}%"></div>
    </div>

    <div class="dash-grid">${cardsHtml}</div>

    <div class="card" style="margin-top:18px;">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap;">
        <div>
          <h3 style="margin:0 0 4px;">Продолжить обучение</h3>
          <p style="color:var(--text-muted); font-size:0.9rem; margin:0;">
            ${nextLesson ? nextLesson.title : 'Все уроки этого уровня пройдены!'}
          </p>
        </div>
        <a class="btn" href="${nextHref}">Начать →</a>
      </div>
    </div>

    <div class="card">
      <h3>Сохранение прогресса</h3>
      <p style="color:var(--text-muted); font-size:0.9rem; margin-bottom:12px;">
        Прогресс хранится в этом браузере. Чтобы перенести его на другое устройство, скачай файл и загрузи там.
      </p>
      <div style="display:flex; gap:10px; flex-wrap:wrap;">
        <button class="btn ghost" id="export-btn">⬇ Скачать прогресс</button>
        <label class="btn ghost" style="cursor:pointer;">
          ⬆ Загрузить прогресс
          <input type="file" id="import-input" accept="application/json" style="display:none;">
        </label>
        <button class="btn ghost" id="reset-btn" style="color:var(--error); border-color:var(--error);">Сбросить прогресс</button>
      </div>
    </div>`;

  app.querySelectorAll('.level-tab').forEach(btn => {
    btn.onclick = () => { cabinetLevel = btn.dataset.lvl; viewProgress(); };
  });

  app.querySelector('#reset-btn').onclick = () => {
    if (confirm('Удалить весь прогресс?')) { Progress.reset(); viewProgress(); }
  };
  app.querySelector('#export-btn').onclick = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'korean-progress.json';
    a.click();
  };
  app.querySelector('#import-input').onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        state = { ...DEFAULT, ...data };
        saveState();
        viewProgress();
      } catch { alert('Не удалось прочитать файл.'); }
    };
    reader.readAsText(file);
  };
  renderRightRail();
}

function viewTopik() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <h1>TOPIK</h1>
    <p style="color:var(--text-muted); margin-bottom:16px;">Подготовка к экзамену TOPIK I и II. Тренировочные задания по лексике, грамматике и чтению.</p>
    <div class="card">
      <h2>Пробные вопросы (демо)</h2>
      <div id="topik-quiz"></div>
    </div>`;
  const quiz = document.getElementById('topik-quiz');
  [
    { question: 'Что означает 안녕하세요?', options: ['Спасибо', 'Здравствуйте', 'До свидания', 'Извините'], correct: 1 },
    { question: 'Выберите правильную частицу: 저___ 학생이에요.', options: ['은', '는', '이', '를'], correct: 1 },
    { question: 'Как переводится 물?', options: ['Вода', 'Еда', 'Дом', 'Книга'], correct: 0 }
  ].forEach((q, i) => {
    renderMCQ({ ...q, _exId: `topik:demo:${i}` }, quiz);
  });
  renderRightRail();
}

function viewReferences() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <h1>Справочники</h1>
    <p style="color:var(--text-muted); margin-bottom:16px;">Шпаргалки по ключевым темам.</p>
    <div class="quick-grid">
      <div class="card" style="margin-bottom:0;">
        <h3>🔢 Корейские числа</h3>
        <p style="color:var(--text-muted); font-size:0.9rem;">Две системы счёта: исконно корейские (1–99) и сино-корейские (0–100+).</p>
      </div>
      <div class="card" style="margin-bottom:0;">
        <h3>🔠 Счётные слова</h3>
        <p style="color:var(--text-muted); font-size:0.9rem;">개 (штуки), 명 (люди), 마리 (животные), 권 (книги), 잔 (чашки).</p>
      </div>
      <div class="card" style="margin-bottom:0;">
        <h3>🔀 Неправильные глаголы</h3>
        <p style="color:var(--text-muted); font-size:0.9rem;">Группы ㅂ, ㄷ, ㅅ, 르 и др. Меняют основу перед окончаниями.</p>
      </div>
    </div>`;
  renderRightRail();
}

function renderRightRail() {
  const rail = document.getElementById('right-rail');
  if (!rail) return;
  const s = computeStats('all');
  const realKeys = Object.keys(window.VOCABULARY || {}).filter(id => !isLetterWord(id));
  const randomKey = realKeys[Math.floor(Math.random() * realKeys.length)] || 'hello';
  const daily = window.VOCABULARY[randomKey] || { ko: '안녕하세요', ru: 'здравствуйте' };

  rail.innerHTML = `
    <div class="promo-card">
      <h4>🔁 Повторить слова</h4>
      <p>Прогони карточки и тест по всем изученным словам или своим словам.</p>
      <a class="btn" href="#/dictionary" style="width:100%;">Открыть словарь →</a>
    </div>
    <div class="promo-card">
      <h4>🎯 Решай TOPIK</h4>
      <p>Готовься к экзамену: лексика, грамматика, чтение.</p>
      <a class="btn ghost" href="#/topik" style="width:100%;">Перейти →</a>
    </div>
    <div class="promo-card">
      <h4>📌 Слово дня</h4>
      <div style="font-size:1.4rem; font-weight:800;">${daily.ko}</div>
      <p style="margin-bottom:6px;">${daily.ru}</p>
    </div>
    <div class="promo-card">
      <h4>📊 Твой прогресс</h4>
      <p>Уроки: ${s.doneLessons}/${s.totalLessons}<br>Слова: ${s.doneWords}/${s.totalWords}</p>
      <a class="btn ghost" href="#/progress" style="width:100%;">Мой кабинет</a>
    </div>`;
}

// ============ ROUTER ============
function route() {
  const hash = location.hash.slice(1) || '/';
  const parts = hash.split('/').filter(Boolean);
  const [view, a1, a2] = parts;
  const full = '/' + parts.join('/');
  document.querySelectorAll('.side-nav a').forEach(a => {
    const r = a.dataset.route;
    a.classList.toggle('active', full === r || (r !== '/' && full.startsWith(r)));
  });
  const app = document.getElementById('app');
  app.innerHTML = '';
  if (!view) viewHome();
  else if (view === 'course') viewCourse();
  else if (view === 'lesson') viewLesson(a1);
  else if (view === 'vocab-study') viewVocabStudy((a1 || 'all') + (a2 ? '/' + a2 : ''));
  else if (view === 'grammar') viewGrammar();
  else if (view === 'dictionary') viewDictionary();
  else if (view === 'progress') viewProgress(a1);
  else if (view === 'topik') viewTopik();
  else if (view === 'references') viewReferences();
  else app.innerHTML = '<p>Страница не найдена. <a href="#/">На главную</a></p>';
  window.scrollTo(0, 0);
}

// ============ THEME & LOADER ============
function initTheme() {
  const saved = localStorage.getItem('korean-theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
  const btn = document.getElementById('theme-toggle');
  const updateLabel = (t) => { if (btn) btn.textContent = t === 'dark' ? '☀️ Светлая тема' : '🌙 Тёмная тема'; };
  updateLabel(saved);
  if (btn) {
    btn.onclick = () => {
      const cur = document.documentElement.getAttribute('data-theme');
      const next = cur === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('korean-theme', next);
      updateLabel(next);
    };
  }
}

function hideLoader() {
  const loader = document.getElementById('loader');
  if (!loader) return;
  setTimeout(() => {
    loader.classList.add('hidden');
    setTimeout(() => loader.remove(), 500);
  }, 850);
}

window.addEventListener('hashchange', route);
window.addEventListener('DOMContentLoaded', () => {
  initTheme();
  route();
  hideLoader();
});