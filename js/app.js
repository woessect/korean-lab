// ============ PROGRESS ============
const STORAGE_KEY = 'korean-progress-v1';
const DEFAULT = { wordsLearned: [], lessonsCompleted: [], customWords: [] };

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...DEFAULT, ...JSON.parse(raw) } : { ...DEFAULT };
  } catch { return { ...DEFAULT }; }
}
let state = loadState();
function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }

const Progress = {
  get: () => state,
  isLessonComplete: (id) => state.lessonsCompleted.includes(id),
  isWordLearned: (id) => state.wordsLearned.includes(id),
  markLessonComplete(id) {
    if (!state.lessonsCompleted.includes(id)) { state.lessonsCompleted.push(id); saveState(); }
  },
  markWordLearned(id) {
    if (!state.wordsLearned.includes(id)) { state.wordsLearned.push(id); saveState(); }
  },
  addCustomWord(w) {
    state.customWords.push({ ...w, id: 'custom-' + Date.now() }); saveState();
  },
  reset() { state = { ...DEFAULT }; saveState(); }
};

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
      if (i === ex.correct) b.classList.add('correct');
      else {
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
    res.innerHTML = accepted.includes(v)
      ? '<span style="color:var(--success)">✓ Правильно!</span>'
      : '<span style="color:var(--error)">✗ Попробуйте ещё раз</span>';
  };
  div.querySelector('[data-act="show"]').onclick = () => {
    res.innerHTML = `<span>Ответ: <b>${ex.answer}</b></span>`;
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
    ref.querySelector('[data-yn="yes"]').onclick = () => ref.innerHTML = '<span style="color:var(--success)">✓ Отлично!</span>';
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

  lesson.steps.forEach(step => {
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
      step.exercises.forEach(ex => {
        if (ex.type === 'mcq') renderMCQ(ex, card);
        else if (ex.type === 'text') renderText(ex, card);
        else if (ex.type === 'self') renderSelf(ex, card);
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

function viewProgress() {
  const app = document.getElementById('app');
  const totalLessons = window.CURRICULUM.levels.reduce((s, l) =>
    s + l.blocks.reduce((x, b) => x + b.lessons.length, 0), 0);
  const totalWords = Object.keys(window.VOCABULARY).length;
  const lp = totalLessons ? (state.lessonsCompleted.length / totalLessons * 100) : 0;
  const wp = totalWords ? (state.wordsLearned.length / totalWords * 100) : 0;

  app.innerHTML = `
    <h1>Прогресс</h1>
    <div class="card">
      <h3>Уроки (${state.lessonsCompleted.length}/${totalLessons})</h3>
      <div class="progress-bar"><div class="progress-bar-fill" style="width:${lp}%"></div></div>
      <h3 style="margin-top:1.5rem;">Слова (${state.wordsLearned.length}/${totalWords})</h3>
      <div class="progress-bar"><div class="progress-bar-fill" style="width:${wp}%"></div></div>
    </div>
    <button class="btn ghost" id="reset-btn">Сбросить прогресс</button>`;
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