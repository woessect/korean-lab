function viewVocabStudy(packId) {
  if (typeof renderVocabStudyWizard === 'function') return renderVocabStudyWizard(packId);
  document.getElementById('app').innerHTML = '<div class="card"><p>Тренажёр слов загружается...</p></div>';
}

// ============ ROUTER ============

function route() {
  const hash = location.hash.slice(1) || '/';
  const parts = hash.split('/').filter(Boolean);
  const [view, a1, a2] = parts;
  const full = '/' + parts.join('/');
  // Специальная сетка для страницы уроков
  const shell = document.querySelector('.app-shell');

shell?.classList.toggle('course-page', view === 'course');

shell?.classList.toggle('no-right-rail', ['course', 'lesson', 'settings', 'grammar', 'dictionary'].includes(view));

  document.querySelectorAll('.side-nav a').forEach(a => {
    const r = a.dataset.route;
    a.classList.toggle('active', full === r || (r !== '/' && full.startsWith(r)));
  });

  const app = document.getElementById('app');
  app.innerHTML = '';

  if (!view) viewHome();
  else if (view === 'course') viewCourse();
  else if (view === 'alphabet') viewAlphabetPage();
  else if (view === 'lesson') viewLesson(a1);
  else if (view === 'lesson-quiz') viewLessonQuiz(a1);
  else if (view === 'vocab-study') {
    const packId = a1 === 'lesson' && a2 ? `lesson:${a2}` : (a1 || 'all') + (a2 ? '/' + a2 : '');
    viewVocabStudy(packId);
  }
  else if (view === 'practice') { if (typeof viewPractice === 'function') viewPractice(); }
  else if (view === 'grammar') viewGrammar();
  else if (view === 'dictionary') viewDictionary();
  else if (view === 'progress') viewProgress(a1);
  else if (view === 'settings') viewSettings();
  else if (view === 'streak') viewStreak();
  else if (view === 'topik') viewTopik();
  else if (view === 'references') viewReferences();
  else app.innerHTML = '<p>Страница не найдена. <a href="#/">На главную</a></p>';

  window.scrollTo(0, 0);
}

document.addEventListener('click', e => {
  const link = e.target.closest('a[href="#/practice"]');
  if (!link) return;

  if (location.hash === '#/practice' || location.hash === '#/practice/') {
    e.preventDefault();
    if (typeof window.viewPractice === 'function') {
      window.viewPractice();
      window.scrollTo(0, 0);
    }
  }
});

function hideLoader() {
  const loader = document.getElementById('loader');

  setTimeout(() => {
    if (!loader) return;

    loader.classList.add('hidden');
    setTimeout(() => loader.remove(), 500);
  }, 3000);
}

let previousHash = location.hash || '#/';
let exitWarningOpen = false;

function showLessonExitModal(lessonId, attemptedHash) {
  const overlay = document.createElement('div');
  overlay.className = 'lesson-exit-overlay';
  overlay.innerHTML = `
    <div class="lesson-exit-modal">
      <h2>Постойте! Куда же вы?</h2>
      <img src="images/byeori-sad.png" class="byeori-image byeori-sad" alt="Грустный 별이">
      <p>Если вы закончите урок сейчас, результат этого занятия не сохранится.</p>
      <div class="lesson-exit-actions">
        <button class="btn lesson-exit-continue">Продолжить обучение</button>
        <button class="lesson-exit-confirm">Выйти</button>
      </div>
    </div>`;

  document.body.appendChild(overlay);

  overlay.querySelector('.lesson-exit-continue').onclick = () => {
    overlay.remove();
    exitWarningOpen = false;
  };

  overlay.querySelector('.lesson-exit-confirm').onclick = () => {
    window.lessonExitState[lessonId] = false;
    overlay.remove();
    exitWarningOpen = false;
    location.hash = attemptedHash;
  };
}

window.addEventListener('hashchange', () => {
  const currentHash = location.hash || '#/';
  const previousMatch = previousHash.match(/^#\/lesson(?:-quiz)?\/([^/]+)/);
  const currentMatch = currentHash.match(/^#\/lesson(?:-quiz)?\/([^/]+)/);
  const sameLesson = previousMatch && currentMatch && previousMatch[1] === currentMatch[1];
  const leavingLesson = previousMatch && !sameLesson;
  const lessonId = previousMatch?.[1];

  if (leavingLesson && lessonId && window.lessonExitState?.[lessonId] &&
      !Progress.isLessonComplete(lessonId) && !exitWarningOpen) {
    exitWarningOpen = true;
    const attemptedHash = currentHash;
    location.hash = previousHash;
    setTimeout(() => showLessonExitModal(lessonId, attemptedHash), 0);
    return;
  }

  previousHash = currentHash;
  route();
});

window.addEventListener('DOMContentLoaded', () => {
  initLoaderImages();
  initTheme();
  route();
  hideLoader();
});

// Защита изображений Пёри от копирования и перетаскивания

document.addEventListener('contextmenu', event => {
  if (event.target.closest('.byeori-image')) event.preventDefault();
});

document.addEventListener('dragstart', event => {
  if (event.target.closest('.byeori-image')) event.preventDefault();
});