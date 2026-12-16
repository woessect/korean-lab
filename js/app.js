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
  document.querySelectorAll('.side-nav a').forEach(a => {
    const r = a.dataset.route;
    a.classList.toggle('active', full === r || (r !== '/' && full.startsWith(r)));
  });
  const app = document.getElementById('app'); app.innerHTML = '';
  if (!view) viewHome();
  else if (view === 'course') viewCourse();
  else if (view === 'alphabet') viewAlphabetPage();
  else if (view === 'lesson') viewLesson(a1);
  else if (view === 'lesson-quiz') viewLessonQuiz(a1);
  else if (view === 'vocab-study') {
  const packId = a1 === 'lesson' && a2
    ? `lesson:${a2}`
    : (a1 || 'all') + (a2 ? '/' + a2 : '');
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

document.addEventListener('click', (e) => {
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
  const loader = document.getElementById('loader'); if (!loader) return;
  setTimeout(() => { loader.classList.add('hidden'); setTimeout(() => loader.remove(), 500); }, 850);
}

window.addEventListener('hashchange', route);
window.addEventListener('DOMContentLoaded', () => { initTheme(); route(); hideLoader(); });