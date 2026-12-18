// ============ VIEWS ============
function viewHome() {
  const app = document.getElementById('app');
  const s = computeStats('all');
  const nextId = nextLessonId('all');
  const nextLesson = window.LESSONS?.[nextId];
  const realEntries = getAllRealWordEntries();
  const dailyWord = realEntries[0] || { ko:'안녕하세요', ru:'здравствуйте' };

  const nextHref = nextId
  ? (lessonHasRealWords(nextId) && !Progress.isPackStudied('lesson:' + nextId)
      ? `#/vocab-study/lesson/${nextId}`
      : `#/lesson/${nextId}`)
  : '#/course';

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
          <a class="btn" href="${nextHref}" style="background:#fff; color:#1a2352;">
          ${nextLesson ? 'Продолжить →' : 'Посмотреть курсы'}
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
          <div class="q-desc">Хангыль и 0급–6급</div>
        </a>

        <a class="quick-card" href="#/practice">
          <div class="q-title">🎮 Практика слов</div>
          <div class="q-desc">6 режимов тренировки</div>
        </a>

        <a class="quick-card" href="#/grammar">
          <div class="q-title">📖 Грамматика</div>
          <div class="q-desc">Схемы и примеры</div>
        </a>

        <a class="quick-card" href="#/dictionary">
          <div class="q-title">🗂 Мой словарь</div>
          <div class="q-desc">Карточки и наборы</div>
        </a>
      </div>
    </div>

    <div class="card">
      <h2>Тема дня</h2>
      <div style="display:flex; align-items:center; justify-content:space-between; gap:16px; flex-wrap:wrap;">
        <div>
          <div style="font-size:1.6rem; font-weight:800;">${dailyWord.ko}</div>
          ${showRomaja() && dailyWord.rom ? `<div class="transcription-hint">${dailyWord.rom}</div>` : ''}
          <div style="color:var(--text-muted);">${dailyWord.ru}</div>
        </div>
        <button class="btn ghost" id="speak-daily">🔊 Произнести</button>
      </div>
    </div>
  `;

  document.getElementById('speak-daily').onclick = () => speak(dailyWord.ko);

  renderRightRail();
}