// ============ PROGRESS ============
const STORAGE_KEY = 'korean-progress-v1';
const DEFAULT = { wordsLearned: [], lessonsCompleted: [], exercisesCompleted: [], customWords: [] };

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return {
      ...DEFAULT,
      ...parsed,
      exercisesCompleted: parsed.exercisesCompleted || []
    };
  } catch { return { ...DEFAULT }; }
}
let state = loadState();
function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }

const Progress = {
  get: () => state,
  isLessonComplete: (id) => state.lessonsCompleted.includes(id),
  isWordLearned: (id) => state.wordsLearned.includes(id),
  isExerciseComplete: (id) => state.exercisesCompleted.includes(id),
  markLessonComplete(id) {
    if (!state.lessonsCompleted.includes(id)) { state.lessonsCompleted.push(id); saveState(); }
  },
  markWordLearned(id) {
    if (!state.wordsLearned.includes(id)) { state.wordsLearned.push(id); saveState(); }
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

// ============ TTS ============
function speak(text, lang = 'ko-KR') {
  if (!window.speechSynthesis) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang; u.rate = 0.9;
  speechSynthesis.speak(u);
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

function computeStats() {
  const allLessonIds = [];
  const blocks = [];
  window.CURRICULUM.levels.forEach(lvl => {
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
      if (step.type === 'grammar') {
        gCount++;
      } else if (step.type === 'vocab' && Array.isArray(step.words)) {
        step.words.forEach(w => courseWords.add(w));
      } else if (step.type === 'practice' && Array.isArray(step.exercises)) {
        step.exercises.forEach((_, eIdx) => {
          allExerciseIds.push(`${lid}:e:${sIdx}:${eIdx}`);
        });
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

  let currentLevelName = 'Курс';
  let currentLevelProgress = 0;
  for (const lvl of window.CURRICULUM.levels) {
    const ids = [];
    lvl.blocks.forEach(b => ids.push(...b.lessons));
    const uniq = [...new Set(ids)];
    if (uniq.length === 0) continue;
    const done = uniq.filter(id => completedLessonsSet.has(id)).length;
    const pct = Math.round((done / uniq.length) * 100);
    currentLevelName = lvl.title;
    currentLevelProgress = pct;
    if (pct < 100) break;
  }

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
  const overallPct = parts.length ? Math.round((parts.reduce((a, b) => a + b, 0) / parts.length) * 100) : 0;

  return {
    totalGrammar, doneGrammar, totalWords, doneWords, totalTopics, doneTopics,
    totalExercises, doneExercises, totalLessons, doneLessons,
    currentLevelName, currentLevelProgress, overallPct, totalRemMin
  };
}

function nextLessonId() {
  for (const lvl of window.CURRICULUM.levels) {
    for (const blk of lvl.blocks) {
      for (const id of blk.lessons) {
        if (!Progress.isLessonComplete(id) && window.LESSONS?.[id]) return id;
      }
    }
  }
  return '0-00';
}

// ============ VIEWS ============
function viewHome() {
  const app = document.getElementById('app');
  const s = computeStats();
  const nextId = nextLessonId();
  const nextLesson = window.LESSONS?.[nextId];
  const wordsArr = Object.entries(window.VOCABULARY || {}).filter(([id]) => !Progress.isWordLearned(id));
  const dailyWord = wordsArr.length ? wordsArr[0][1] : { ko: '안녕하세요', ru: 'здравствуйте', rom: 'annyeonghaseyo' };

  app.innerHTML = `
    <div class="welcome-row">
      <div>
        <h1 style="margin-bottom:2px;">Добро пожаловать 👋</h1>
        <p style="color:var(--text-muted);">Твой курс корейского: хангыль → грамматика → TOPIK</p>
      </div>
      <span class="badge">${s.currentLevelName}</span>
    </div>

    <div class="hero-banner">
      <div>
        <div style="font-size:0.8rem; letter-spacing:1px; opacity:0.8;">ТЕКУЩИЙ ПРОГРЕСС</div>
        <h2>Продолжить обучение</h2>
        <p>${nextLesson ? nextLesson.title : 'Все уроки пройдены!'}</p>
        <div style="margin-top:16px;">
          <a class="btn" href="#/lesson/${nextId}" style="background:#fff; color:#10294a;">${nextLesson ? 'Продолжить →' : 'Повторить'}</a>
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
          <div class="q-desc">Карточки и свои слова</div>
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
        <button class="btn ghost" onclick="speak('${dailyWord.ko.replace(/'/g, "\\'")}')">🔊 Произнести</button>
      </div>
    </div>
  `;

  renderRightRail();
}

function viewCourse() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <h1>Корейский с нуля</h1>
    <p style="color:var(--text-muted); margin-bottom:18px;">Выбирай уровень и урок. Пройденные отмечаются зелёным.</p>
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
        const a = document.createElement('a');
        a.href = `#/lesson/${id}`;
        a.className = 'lesson-card' + (done ? ' done' : '');
        a.innerHTML = `
          <div class="l-top">
            <span class="l-num">${num}</span>
            <span class="badge ${done ? 'done' : ''}">${done ? '✓ Пройдено' : 'Не пройдено'}</span>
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
  app.innerHTML = `
    <a href="#/course" style="color:var(--text-muted); text-decoration:none;">← Все уроки</a>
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
      card.innerHTML = '<h3>Слова</h3>';
      const grid = document.createElement('div');
      grid.className = 'vocab-grid';
      step.words.forEach(wid => {
        const w = window.VOCABULARY[wid];
        if (!w) return;
        lessonWords.push(wid);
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
          Progress.markWordLearned(wid);
        };
        grid.appendChild(fc);
      });
      const hint = document.createElement('p');
      hint.className = 'transcription-hint';
      hint.style.marginTop = '10px';
      hint.textContent = 'Нажми на карточку — перевернётся перевод. Слово засчитается как изученное.';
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
  const learned = new Set(state.wordsLearned);
  const custom = state.customWords;

  app.innerHTML = `
    <h1>Мой словарь</h1>
    <div class="card"><div class="stat-grid">
      <div class="stat"><div class="value">${learned.size}</div><div class="label">Слов из уроков</div></div>
      <div class="stat"><div class="value">${custom.length}</div><div class="label">Своих слов</div></div>
    </div></div>`;

  const sec1 = document.createElement('div');
  sec1.className = 'card';
  sec1.innerHTML = '<h2>Слова из уроков</h2>';
  const grid1 = document.createElement('div');
  grid1.className = 'vocab-grid';
  if (learned.size === 0) grid1.innerHTML = '<p style="color:var(--text-muted)">Начни урок, чтобы собрать слова.</p>';
  learned.forEach(id => {
    const w = window.VOCABULARY[id];
    if (!w) return;
    grid1.appendChild(makeFlipCard(w));
  });
  sec1.appendChild(grid1);
  app.appendChild(sec1);

  const sec2 = document.createElement('div');
  sec2.className = 'card';
  sec2.innerHTML = `
    <h2>Мои слова</h2>
    <div style="display:flex; gap:0.5rem; flex-wrap:wrap; margin-bottom:1rem;">
      <input class="exercise-input" id="new-ko" placeholder="Корейское слово" style="flex:1; min-width:120px;">
      <input class="exercise-input" id="new-ru" placeholder="Перевод" style="flex:1; min-width:120px;">
      <button class="btn" id="add-btn">Добавить</button>
    </div>`;
  const grid2 = document.createElement('div');
  grid2.className = 'vocab-grid';
  custom.forEach(w => grid2.appendChild(makeFlipCard(w)));
  sec2.appendChild(grid2);
  sec2.querySelector('#add-btn').onclick = () => {
    const ko = sec2.querySelector('#new-ko').value.trim();
    const ru = sec2.querySelector('#new-ru').value.trim();
    if (!ko || !ru) return;
    Progress.addCustomWord({ ko, ru });
    viewDictionary();
  };
  app.appendChild(sec2);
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

function viewProgress() {
  const app = document.getElementById('app');
  const s = computeStats();

  function pct(done, total) { return total ? Math.round((done / total) * 100) : 0; }
  const cards = [
    { title: 'Грамматика', done: s.doneGrammar, total: s.totalGrammar, mins: Math.max(0, (s.totalGrammar - s.doneGrammar) * 6) },
    { title: 'Лексика', done: s.doneWords, total: s.totalWords, mins: Math.max(0, (s.totalWords - s.doneWords) * 1.5) },
    { title: 'Темы', done: s.doneTopics, total: s.totalTopics, mins: Math.max(0, (s.totalTopics - s.doneTopics) * 10) },
    { title: 'Упражнения', done: s.doneExercises, total: s.totalExercises, mins: Math.max(0, (s.totalExercises - s.doneExercises) * 2) }
  ];

  const cardsHtml = cards.map(c => {
    const p = pct(c.done, c.total);
    return `
      <div class="dash-card">
        <div class="dash-card-head">
          <div class="dash-card-title">${c.title}</div>
          <div class="dash-time">🕒 ${formatMinutes(c.mins)}</div>
        </div>
        <div class="dash-percent">${p}% пройдено</div>
        <div class="dash-bar"><div class="dash-bar-fill" style="width:${p}%"></div></div>
        <div class="dash-total">Всего: ${c.total}</div>
      </div>`;
  }).join('');

  app.innerHTML = `
    <h1>Мой кабинет</h1>
    <div class="dash-top-row" style="margin-bottom:8px;">
      <h2 style="margin:0;">${s.currentLevelName} завершён на ${s.currentLevelProgress}%</h2>
      <div class="dash-time">🕒 ${formatMinutes(s.totalRemMin)}</div>
    </div>
    <div class="dash-bar" style="height:12px; margin-bottom:18px;">
      <div class="dash-bar-fill" style="width:${s.currentLevelProgress}%"></div>
    </div>
    <div class="dash-grid">${cardsHtml}</div>
    <div class="card" style="margin-top:18px;">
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
    </div>
    <p style="color:var(--text-muted); font-size:0.88rem; margin-top:12px;">
      Общий прогресс курса: ${s.overallPct}% · Уроки: ${s.doneLessons}/${s.totalLessons}
    </p>`;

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
    <p style="color:var(--text-muted); margin-bottom:16px;">Подготовка к экзамену TOPIK I и II. Здесь будут тренировочные задания по лексике, грамматике и чтению.</p>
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
    const ex = { ...q, _exId: `topik:demo:${i}` };
    renderMCQ(ex, quiz);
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
        <p style="color:var(--text-muted); font-size:0.9rem;">Две системы счёта: исконно корейские (1–99) и сино-корейские (0–100+). Используются для времени, возраста и цен.</p>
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
  const s = computeStats();
  const daily = Object.values(window.VOCABULARY || {})[Math.floor(Math.random() * Math.max(1, Object.keys(window.VOCABULARY || {}).length))] || { ko: '안녕하세요', ru: 'здравствуйте' };
  rail.innerHTML = `
    <div class="promo-card">
      <h4>🎯 Решай TOPIK</h4>
      <p>Готовься к экзамену: лексика, грамматика, чтение.</p>
      <a class="btn" href="#/topik" style="width:100%;">Перейти →</a>
    </div>
    <div class="promo-card">
      <h4>📌 Тема дня</h4>
      <div style="font-size:1.4rem; font-weight:800;">${daily.ko}</div>
      <p style="margin-bottom:6px;">${daily.ru}</p>
    </div>
    <div class="promo-card">
      <h4>📊 Твой прогресс</h4>
      <p>Пройдено уроков: ${s.doneLessons}/${s.totalLessons}<br>Слов: ${s.doneWords}/${s.totalWords}</p>
      <a class="btn ghost" href="#/progress" style="width:100%;">Открыть кабинет</a>
    </div>`;
}

// ============ ROUTER ============
function route() {
  const hash = location.hash.slice(1) || '/';
  const parts = hash.split('/').filter(Boolean);
  const [view, param] = parts;
  document.querySelectorAll('.side-nav a').forEach(a =>
    a.classList.toggle('active', a.dataset.route === '/' + parts.join('/')));
  const app = document.getElementById('app');
  app.innerHTML = '';
  if (!view) viewHome();
  else if (view === 'course') viewCourse();
  else if (view === 'lesson') viewLesson(param);
  else if (view === 'grammar') viewGrammar();
  else if (view === 'dictionary') viewDictionary();
  else if (view === 'progress') viewProgress();
  else if (view === 'topik') viewTopik();
  else if (view === 'references') viewReferences();
  else app.innerHTML = '<p>Страница не найдена. <a href="#/">На главную</a></p>';
  window.scrollTo(0, 0);
}

// ============ THEME ============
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

window.addEventListener('hashchange', route);
window.addEventListener('DOMContentLoaded', () => { initTheme(); route(); });