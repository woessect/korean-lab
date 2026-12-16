function renderRightRail() {
  const rail = document.getElementById('right-rail'); if (!rail) return;
  const s = computeStats('all'), stats = state.stats;
  const avgScore = stats.sessions ? Math.round(stats.scoreSum / stats.sessions) : 0;
  const realEntries = getAllRealWordEntries();
  const daily = realEntries[0] || { ko:'안녕하세요', ru:'здравствуйте', rom:'annyeonghaseyo' };

  const path = (location.hash || '#/').replace(/^#\/?/, '');
  const isProgressPage = path === 'progress' || path.startsWith('progress/');
  const isPracticePage = path === 'practice' || path.startsWith('practice/');
  const isStreakPage = path === 'streak';

  rail.innerHTML = `
    <a href="#/streak" class="promo-card streak-card" style="display:block; text-decoration:none; color:inherit; ${isStreakPage ? 'pointer-events:none;' : ''}">
      <div class="streak-top"><div class="streak-flame">🔥</div><div><div class="streak-num">${stats.streak || 0}</div><div class="streak-label">Серия дней</div></div></div>
      <div class="streak-avg-row"><span>Средний балл</span><b>${avgScore}%</b></div>
      <div class="dash-bar"><div class="dash-bar-fill" style="width:${avgScore}%"></div></div>
      <div class="week-dots">${['П','В','С','Ч','П','С','В'].map((d,i) => `<div class="week-dot ${stats.week?.[i] ? 'active' : ''}"><span></span>${d}</div>`).join('')}</div>
      ${isStreakPage ? '' : '<div style="margin-top:8px; font-size:0.85rem; opacity:0.8;">Подробнее о серии →</div>'}
    </a>
    ${isPracticePage ? '' : `<div class="promo-card"><h4>🎮 Практика слов</h4><p>Карточки, квиз, письмо, аудирование, пары и анаграмма.</p><a class="btn" href="#/practice" style="width:100%;">Начать практику →</a></div>`}
    <div class="promo-card"><h4>📌 Слово дня</h4><div style="font-size:1.4rem; font-weight:800;">${daily.ko}</div>${showRomaja() && daily.rom ? `<div class="transcription-hint">${daily.rom}</div>` : ''}<p style="margin-bottom:6px;">${daily.ru}</p></div>
    ${isProgressPage ? '' : `<div class="promo-card"><h4>📊 Твой прогресс</h4><p>Уроки: ${s.doneLessons}/${s.totalLessons}<br>Слова: ${s.doneWords}/${s.totalWords}</p><a class="btn ghost" href="#/progress" style="width:100%;">Открыть прогресс</a></div>`}
  `;
}