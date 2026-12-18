let cabinetLevel = 'all';

function viewProgress(levelParam) {
  const app = document.getElementById('app');
  if (levelParam) cabinetLevel = levelParam;
  const levelTabs = [{ id:'all', title:'Все' }, ...window.CURRICULUM.levels.map(l => ({ id:l.id, title:l.title }))];
  const selectedLevelObj = window.CURRICULUM.levels.find(l => l.id === cabinetLevel);
  const s = computeStats(cabinetLevel);
  const headerTitle = selectedLevelObj ? `${selectedLevelObj.title} · ${s.totalLessons ? s.progressPct + '% завершён' : 'Нет данных'}` : `Общий прогресс · ${s.progressPct}% завершён`;
  const nextId = nextLessonId(cabinetLevel), nextLesson = window.LESSONS?.[nextId];
  const nextHref = nextId ? (lessonHasRealWords(nextId) && !Progress.isPackStudied('lesson:' + nextId) ? `#/vocab-study/lesson/${nextId}` : `#/lesson/${nextId}`) : '#/course';
  const pct = (d,t) => t ? Math.round((d/t)*100) : 0;
  const cards = [
    { title:'Грамматика', done:s.doneGrammar, total:s.totalGrammar, mins:Math.max(0,(s.totalGrammar-s.doneGrammar)*6) },
    { title:'Лексика', done:s.doneWords, total:s.totalWords, mins:Math.max(0,(s.totalWords-s.doneWords)*1.5) },
    { title:'Темы', done:s.doneTopics, total:s.totalTopics, mins:Math.max(0,(s.totalTopics-s.doneTopics)*10) },
    { title:'Упражнения', done:s.doneExercises, total:s.totalExercises, mins:Math.max(0,(s.totalExercises-s.doneExercises)*2) }
  ];
  const cardsHtml = cards.map(c => {
    const p = pct(c.done,c.total), noData = c.total === 0;
    return `<div class="dash-card"><div class="dash-card-head"><div class="dash-card-title">${c.title}</div><div class="dash-time">🕒 ${formatMinutes(c.mins)}</div></div>
      <div class="dash-percent">${noData ? 'Нет данных' : p + '% пройдено'}</div>
      <div class="dash-bar"><div class="dash-bar-fill" style="width:${noData ? 0 : p}%"></div></div>
      <div class="dash-total">Всего: ${c.total}</div></div>`;
  }).join('');
  const stats = state.stats, avgScore = stats.sessions ? Math.round(stats.scoreSum / stats.sessions) : 0;
  const modeLabels = { cards:['🃏','Карточки'], quiz:['❓','Квиз'], writing:['⌨️','Письмо'], listening:['🔊','Аудирование'], matching:['🔗','Соединение'], anagram:['🔀','Анаграмма'], vocab:['📚','Изучение слов'], speech:['🎤','Произношение'], lesson_quiz:['📝','Проверка урока'] };
  const activityRows = Object.entries(stats.modes || {}).map(([key,m]) => {
    const [icon,label] = modeLabels[key] || ['⭐', key];
    const avg = m.sessions ? Math.round(m.scoreSum / m.sessions) : 0;
    return `<div class="activity-row"><div class="a-icon">${icon}</div><div class="a-main">
      <div class="a-title"><span>${label}</span><span class="a-pct">${avg}%</span></div>
      <div class="dash-bar" style="margin-bottom:4px;"><div class="dash-bar-fill" style="width:${avg}%"></div></div>
      <div class="a-meta">${m.sessions} сессий · лучший ${m.best || 0}%</div></div></div>`;
  }).join('');
  app.innerHTML = `<h1>Прогресс</h1>
    <div class="level-tabs" id="level-tabs">${levelTabs.map(t => `<button class="level-tab ${t.id === cabinetLevel ? 'active' : ''}" data-lvl="${t.id}">${t.title}</button>`).join('')}</div>
    <div class="dash-top-row" style="margin-bottom:8px;"><h2 style="margin:0;">${headerTitle}</h2><div class="dash-time">🕒 ${formatMinutes(s.totalRemMin)}</div></div>
    <div class="dash-bar" style="height:12px; margin-bottom:18px;"><div class="dash-bar-fill" style="width:${s.totalLessons ? s.progressPct : 0}%"></div></div>
    <div class="dash-grid">${cardsHtml}</div>
    <div class="card" style="margin-top:18px;"><h3>Продолжить обучение</h3>
      <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap; margin-top:8px;">
        <p style="color:var(--text-muted); font-size:0.92rem; margin:0;">${nextLesson ? nextLesson.title : 'Все уроки этого уровня пройдены!'}</p>
        <a class="btn" href="${nextHref}">${nextId ? 'Начать →' : 'Посмотреть курсы'}</a>
      </div></div>
    <div class="card"><h2>Статистика практики</h2>
      <div class="stat-grid" style="margin-bottom:14px;">
        <div class="stat"><div class="value">${stats.sessions || 0}</div><div class="label">Сессий</div></div>
        <div class="stat"><div class="value">${avgScore}%</div><div class="label">Средний балл</div></div>
        <div class="stat"><div class="value">${stats.streak || 0} дн.</div><div class="label">Серия</div></div>
        <div class="stat"><div class="value">${stats.bestScore || 0}%</div><div class="label">Лучший балл</div></div>
      </div>
      <div class="activity-list">${activityRows || '<p style="color:var(--text-muted);">Пока нет пройденных тренировок.</p>'}</div>
      <div style="margin-top:12px;"><a class="btn ghost" href="#/streak">Подробнее о серии →</a></div>
    </div>`;
  app.querySelectorAll('.level-tab').forEach(btn => btn.onclick = () => { cabinetLevel = btn.dataset.lvl; viewProgress(); });
  renderRightRail();
}