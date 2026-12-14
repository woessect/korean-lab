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

function markExerciseDone(id) {
  Progress.markExerciseComplete(id);
}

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
    <div class="reference" style="display:none; margin-top:0.75rem; padding:1rem; background:var(--bg); border-radius:8px;"></div>`;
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

// ============ VIEWS ============
function viewHome() {
  const app = document.getElementById('app');
  app.innerHTML = '<h1>Курс корейского языка</h1>';
  window.CURRICULUM.levels.forEach(level => {
    const el = document.createElement('div');
    el.className = 'card';
    el.innerHTML = `<div class="level-header"><div><h2>${level.title}</h2>
      <p style="color:var(--text-muted)">${level.description || ''}</p></div></div>`;
    level.blocks.forEach(block => {
      const b = document.createElement('div');
      b.className = 'block';
      b.innerHTML = `<h3>${block.title}</h3>`;
      block.lessons.forEach(id => {
        const l = window.LESSONS?.[id];
        if (!l) return;
        const done = Progress.isLessonComplete(id);
        const a = document.createElement('a');
        a.className = 'lesson-row' + (done ? ' done' : '');
        a.href = `#/lesson/${id}`;
        a.innerHTML = `<span>${l.title}</span>
          <span class="status">${done ? '✓ Пройдено' : 'Начать →'}</span>`;
        b.appendChild(a);
      });
      el.appendChild(b);
    });
    app.appendChild(el);
  });
}

function viewLesson(lessonId) {
  const app = document.getElementById('app');
  const lesson = window.LESSONS?.[lessonId];
  if (!lesson) {
    app.innerHTML = '<p>Урок не найден. <a href="#/">На главную</a></p>';
    return;
  }
  app.innerHTML = `
    <a href="#/" style="color:var(--text-muted); text-decoration:none;">← Назад</a>
    <h1>${lesson.title}</h1>
    <p style="color:var(--text-muted); margin-bottom:1rem;">${lesson.description || ''}</p>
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
      const speakAll = document.createElement('p');
      speakAll.className = 'transcription-hint';
      speakAll.textContent = 'Нажмите на карточку — перевернётся перевод. Слово засчитается как изученное.';
      card.appendChild(grid);
      card.appendChild(speakAll);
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
    location.hash = '#/';
  };
  content.appendChild(btn);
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
  if (learned.size === 0) grid1.innerHTML = '<p style="color:var(--text-muted)">Начните урок, чтобы собрать слова.</p>';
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

// ============ DASHBOARD / PROGRESS ============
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
  const exercisesByLesson = {};
  const wordsByLesson = {};

  uniqueLessonIds.forEach(lid => {
    const lesson = window.LESSONS?.[lid];
    if (!lesson) return;
    let gCount = 0;
    let eIds = [];
    let wIds = [];
    lesson.steps.forEach((step, sIdx) => {
      if (step.type === 'grammar') {
        gCount++;
      } else if (step.type === 'vocab' && Array.isArray(step.words)) {
        step.words.forEach(w => { courseWords.add(w); wIds.push(w); });
      } else if (step.type === 'practice' && Array.isArray(step.exercises)) {
        step.exercises.forEach((_, eIdx) => {
          eIds.push(`${lid}:e:${sIdx}:${eIdx}`);
        });
      }
    });
    grammarByLesson[lid] = gCount;
    exercisesByLesson[lid] = eIds;
    wordsByLesson[lid] = wIds;
    allExerciseIds.push(...eIds);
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

  // Текущий уровень (первый не завершённый)
  let currentLevel = window.CURRICULUM.levels[window.CURRICULUM.levels.length - 1];
  let currentLevelProgress = 0;
  let currentLevelName = currentLevel ? currentLevel.title : 'Курс';

  for (const lvl of window.CURRICULUM.levels) {
    const ids = [];
    lvl.blocks.forEach(b => ids.push(...b.lessons));
    const uniq = [...new Set(ids)];
    if (uniq.length === 0) continue;
    const done = uniq.filter(id => completedLessonsSet.has(id)).length;
    const pct = Math.round((done / uniq.length) * 100);
    if (pct < 100) {
      currentLevel = lvl;
      currentLevelProgress = pct;
      currentLevelName = lvl.title;
      break;
    } else {
      currentLevelProgress = 100;
      currentLevelName = lvl.title;
    }
  }

  // Оценка оставшегося времени (мин)
  const remGrammar = (totalGrammar - doneGrammar) * 6;
  const remWords = (totalWords - doneWords) * 1.5;
  const remTopics = (totalTopics - doneTopics) * 10;
  const remEx = (totalExercises - doneExercises) * 2;
  const totalRemMin = Math.max(0, remGrammar + remWords + remTopics + remEx);

  const overallPct = (() => {
    const parts = [];
    if (totalGrammar) parts.push(doneGrammar / totalGrammar);
    if (totalWords) parts.push(doneWords / totalWords);
    if (totalTopics) parts.push(doneTopics / totalTopics);
    if (totalExercises) parts.push(doneExercises / totalExercises);
    if (!parts.length) return 0;
    return Math.round((parts.reduce((a, b) => a + b, 0) / parts.length) * 100);
  })();

  return {
    totalGrammar, doneGrammar,
    totalWords, doneWords,
    totalTopics, doneTopics,
    totalExercises, doneExercises,
    totalLessons, doneLessons,
    currentLevelName, currentLevelProgress,
    overallPct, totalRemMin
  };
}

function viewProgress() {
  const app = document.getElementById('app');
  const s = computeStats();

  function pct(done, total) {
    return total ? Math.round((done / total) * 100) : 0;
  }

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
        <div class="dash-percent-row">
          <div class="dash-percent">${p}% пройдено</div>
        </div>
        <div class="dash-bar"><div class="dash-bar-fill" style="width:${p}%"></div></div>
        <div class="dash-total">Всего: ${c.total}</div>
      </div>`;
  }).join('');

  app.innerHTML = `
    <div class="dash-header">
      <h1 style="margin-bottom:0.4rem;">Мой кабинет</h1>
      <div class="dash-top-row">
        <h2 style="margin:0;">${s.currentLevelName} завершён на ${s.currentLevelProgress}%</h2>
        <div class="dash-time">🕒 ${formatMinutes(s.totalRemMin)}</div>
      </div>
      <div class="dash-bar" style="height:10px; margin:0.75rem 0 1.25rem;">
        <div class="dash-bar-fill" style="width:${s.currentLevelProgress}%"></div>
      </div>
    </div>
    <div class="dash-grid">${cardsHtml}</div>
    <div style="margin-top:1.25rem; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:1rem;">
      <span style="color:var(--text-muted); font-size:0.9rem;">Общий прогресс курса: ${s.overallPct}% · Уроки: ${s.doneLessons}/${s.totalLessons}</span>
      <button class="btn ghost" id="reset-btn">Сбросить прогресс</button>
    </div>`;
  app.querySelector('#reset-btn').onclick = () => {
    if (confirm('Удалить весь прогресс?')) { Progress.reset(); viewProgress(); }
  };
}

// ============ ROUTER ============
function route() {
  const hash = location.hash.slice(1) || '/';
  const parts = hash.split('/').filter(Boolean);
  const [view, param] = parts;
  document.querySelectorAll('nav a').forEach(a =>
    a.classList.toggle('active', a.dataset.route === '/' + parts.join('/')));
  const app = document.getElementById('app');
  app.innerHTML = '';
  if (!view) viewHome();
  else if (view === 'lesson') viewLesson(param);
  else if (view === 'dictionary') viewDictionary();
  else if (view === 'progress') viewProgress();
  else app.innerHTML = '<p>Страница не найдена. <a href="#/">На главную</a></p>';
  window.scrollTo(0, 0);
}

// ============ THEME ============
function initTheme() {
  const saved = localStorage.getItem('korean-theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
  const btn = document.getElementById('theme-toggle');
  btn.textContent = saved === 'dark' ? '☀️' : '🌙';
  btn.onclick = () => {
    const cur = document.documentElement.getAttribute('data-theme');
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('korean-theme', next);
    btn.textContent = next === 'dark' ? '☀️' : '🌙';
  };
}

window.addEventListener('hashchange', route);
window.addEventListener('DOMContentLoaded', () => { initTheme(); route(); });