// ============ VIEWS ============
function viewCourse() {
  const app = document.getElementById('app');
  app.innerHTML = `<h1>Корейский с нуля</h1>
    <p style="color:var(--text-muted); margin-bottom:18px;">Выбирай уровень и урок. Перед уроками со словами сначала откроется тренажёр слов.</p>
    <div id="levels-wrap"></div>`;
  const wrap = document.getElementById('levels-wrap');
  
  if (!window.CURRICULUM.levels.length) {
  wrap.innerHTML = `
    <div class="card" style="text-align:center; padding:40px 20px;">
      <div style="font-size:2.5rem; margin-bottom:12px;">📚</div>
      <h2>Новые уроки скоро появятся</h2>
      <p style="color:var(--text-muted); margin-top:10px;">
        Здесь будут собраны уроки корейского языка: грамматика, чтение, слова и диалоги.
      </p>
    </div>
  `;
  renderRightRail();
  return;
}

  let counter = 1;
  window.CURRICULUM.levels.forEach(level => {
    const sec = document.createElement('div'); sec.className = 'level-section';
    sec.innerHTML = `<div class="level-head"><h2>${level.title}</h2><span style="color:var(--text-muted); font-size:0.88rem;">${level.description || ''}</span></div>`;
    const grid = document.createElement('div'); grid.className = 'lesson-grid';
    level.blocks.forEach(block => {
      block.lessons.forEach(id => {
        const l = window.LESSONS?.[id]; if (!l) return;
        const done = Progress.isLessonComplete(id);
        const num = String(counter++).padStart(2, '0');
        const href = `#/lesson/${id}`;
        const a = document.createElement('a');
        a.href = href; a.className = 'lesson-card' + (done ? ' done' : '');
        a.innerHTML = `
          <div class="l-top"><span class="l-num">${num}</span>
          <span class="badge ${done ? 'done' : ''}">${done ? '✓ Пройдено' : 'Не пройдено'}</span></div>
          <div class="l-title">${l.title}</div><div class="l-desc">${l.description || ''}</div>`;
        grid.appendChild(a);
      });
    });
    sec.appendChild(grid); wrap.appendChild(sec);
  });
  renderRightRail();
}