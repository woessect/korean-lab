// Интерактивное рисование букв с порядком штрихов (сверху вниз, слева направо)
const STROKE_DATA = {
  'ㅇ': {
    rule: '1 штрих: по часовой стрелке, начиная сверху',
    strokes: [
      { points: circlePoints(130, 130, 65, 0, Math.PI * 2), label: 'По часовой стрелке сверху' }
    ]
  },
  'ㅡ': {
    rule: '1 штрих: слева направо',
    strokes: [
      { points: [[60, 130], [200, 130]], label: 'Слева направо' }
    ]
  },
  'ㅣ': {
    rule: '1 штрих: сверху вниз',
    strokes: [
      { points: [[130, 60], [130, 200]], label: 'Сверху вниз' }
    ]
  },
  'ㅁ': {
    rule: '3 штриха: 1) левая вертикаль вниз, 2) верх + правая вертикаль вниз, 3) нижняя горизонталь вправо',
    strokes: [
      { points: [[80, 80], [80, 180]], label: 'Слева сверху вниз' },
      { points: [[80, 80], [180, 80], [180, 180]], label: 'Сверху вправо и вниз' },
      { points: [[80, 180], [180, 180]], label: 'Снизу слева направо' }
    ]
  },
  'ㄴ': {
    rule: '1 штрих: сверху вниз, затем вправо',
    strokes: [
      { points: [[85, 75], [85, 180], [185, 180]], label: 'Вниз, затем вправо' }
    ]
  },
  'ㅏ': {
    rule: '2 штриха: 1) длинная вертикаль сверху вниз, 2) короткая черта вправо',
    strokes: [
      { points: [[115, 60], [115, 200]], label: 'Вертикаль сверху вниз' },
      { points: [[115, 130], [175, 130]], label: 'Короткая вправо' }
    ]
  },
  'ㅓ': {
    rule: '2 штриха: 1) короткая черта слева направо, 2) длинная вертикаль сверху вниз',
    strokes: [
      { points: [[85, 130], [145, 130]], label: 'Короткая вправо' },
      { points: [[145, 60], [145, 200]], label: 'Вертикаль сверху вниз' }
    ]
  },
  'ㅗ': {
    rule: '2 штриха: 1) короткая вертикаль вниз, 2) горизонталь слева направо',
    strokes: [
      { points: [[130, 65], [130, 135]], label: 'Короткая вниз' },
      { points: [[60, 135], [200, 135]], label: 'Горизонталь слева направо' }
    ]
  },
  'ㅜ': {
    rule: '2 штриха: 1) горизонталь слева направо, 2) короткая вертикаль вниз',
    strokes: [
      { points: [[60, 125], [200, 125]], label: 'Горизонталь слева направо' },
      { points: [[130, 125], [130, 195]], label: 'Короткая вниз' }
    ]
  }
};

function circlePoints(cx, cy, r, startAngle, endAngle, steps = 36) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const a = startAngle + (endAngle - startAngle) * (i / steps);
    pts.push([cx + Math.cos(a - Math.PI / 2) * r, cy + Math.sin(a - Math.PI / 2) * r]);
  }
  return pts;
}

function renderTrace(ex, container) {
  const div = document.createElement('div');
  div.className = 'exercise';

  const letters = (ex.letters && ex.letters.length) ? ex.letters : ['ㅇ', 'ㅡ', 'ㅣ', 'ㅁ', 'ㄴ'];
  let current = 0;
  let drawing = false;

  div.innerHTML = `
    <h3>${ex.question}</h3>
    ${ex.hint ? `<p class="transcription-hint">${ex.hint}</p>` : ''}
    <div class="trace-tabs"></div>
    <div class="trace-rule" style="margin-bottom:0.6rem; padding:0.6rem 0.8rem; background:var(--bg); border-radius:8px; font-size:0.95rem;"></div>
    <div class="trace-wrap">
      <canvas width="260" height="260" class="trace-canvas"></canvas>
    </div>
    <div style="display:flex; gap:0.5rem; margin-top:0.75rem; flex-wrap:wrap;">
      <button class="btn" data-act="play">▶ Показать порядок</button>
      <button class="btn ghost" data-act="clear">Очистить</button>
      <button class="btn ghost" data-act="done">Готово ✓</button>
    </div>
    <div class="trace-status" style="margin-top:0.5rem; color:var(--text-muted);"></div>
  `;

  const canvas = div.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const tabs = div.querySelector('.trace-tabs');
  const ruleBox = div.querySelector('.trace-rule');
  const status = div.querySelector('.trace-status');

  let animTimer = null;

  function getLetterData(ch) {
    return STROKE_DATA[ch] || null;
  }

  function drawStaticGuide(ch) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.font = 'bold 170px "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(140, 140, 140, 0.25)';
    ctx.fillText(ch, canvas.width / 2, canvas.height / 2 + 8);
    ctx.restore();
  }

  function drawStrokePolyline(points, color, lineWidth, progress = 1) {
    if (!points || points.length < 2) return;
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const totalSegments = points.length - 1;
    const maxFloat = totalSegments * progress;
    const fullSegs = Math.floor(maxFloat);
    const frac = maxFloat - fullSegs;

    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i <= fullSegs && i < points.length; i++) {
      ctx.lineTo(points[i][0], points[i][1]);
    }
    if (fullSegs < totalSegments && frac > 0) {
      const p1 = points[fullSegs];
      const p2 = points[fullSegs + 1];
      ctx.lineTo(p1[0] + (p2[0] - p1[0]) * frac, p1[1] + (p2[1] - p1[1]) * frac);
    }
    ctx.stroke();
  }

  function drawGuideWithNumbers(ch) {
    drawStaticGuide(ch);
    const data = getLetterData(ch);
    if (!data) return;
    data.strokes.forEach((st, idx) => {
      const start = st.points[0];
      // Номер штриха
      ctx.beginPath();
      ctx.arc(start[0] - 18, start[1] - 18, 11, 0, Math.PI * 2);
      ctx.fillStyle = '#e05a3a';
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(idx + 1), start[0] - 18, start[1] - 17);
      // Стрелка/направление в конце
      const end = st.points[st.points.length - 1];
      ctx.beginPath();
      ctx.arc(end[0], end[1], 4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(224, 90, 58, 0.7)';
      ctx.fill();
    });
  }

  function animateStrokes(ch) {
    if (animTimer) { clearInterval(animTimer); animTimer = null; }
    const data = getLetterData(ch);
    if (!data) { drawStaticGuide(ch); return; }

    let strokeIdx = 0;
    let progress = 0;

    function frame() {
      drawStaticGuide(ch);
      // Уже завершённые штрихи — бледно-оранжевые
      for (let i = 0; i < strokeIdx; i++) {
        drawStrokePolyline(data.strokes[i].points, 'rgba(224, 90, 58, 0.45)', 10, 1);
      }
      // Текущий штрих
      const cur = data.strokes[strokeIdx];
      drawStrokePolyline(cur.points, '#e05a3a', 12, progress);

      // Номер текущего штриха
      const start = cur.points[0];
      ctx.beginPath();
      ctx.arc(start[0] - 18, start[1] - 18, 12, 0, Math.PI * 2);
      ctx.fillStyle = '#e05a3a';
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(strokeIdx + 1), start[0] - 18, start[1] - 17);

      progress += 0.06;
      if (progress >= 1) {
        progress = 0;
        strokeIdx++;
        if (strokeIdx >= data.strokes.length) {
          clearInterval(animTimer);
          animTimer = null;
          setTimeout(() => {
            if (!drawing) drawGuideWithNumbers(ch);
          }, 600);
          return;
        }
      }
    }
    animTimer = setInterval(frame, 35);
  }

  function updateRule() {
    const ch = letters[current];
    const data = getLetterData(ch);
    ruleBox.innerHTML = data
      ? `<b>Буква ${ch}</b> — ${data.rule}<br><span style="color:var(--text-muted); font-size:0.85rem;">Общее правило хангыля: сверху вниз, слева направо.</span>`
      : `<b>Буква ${ch}</b> — обводи по контуру (сверху вниз, слева направо).`;
  }

  function renderTabs() {
    tabs.innerHTML = '';
    letters.forEach((ch, i) => {
      const b = document.createElement('button');
      b.className = 'trace-tab' + (i === current ? ' active' : '');
      b.textContent = ch;
      b.onclick = () => {
        current = i;
        status.textContent = '';
        renderTabs();
        updateRule();
        animateStrokes(ch);
      };
      tabs.appendChild(b);
    });
  }

  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (animTimer) { clearInterval(animTimer); animTimer = null; drawGuideWithNumbers(letters[current]); }
    drawing = true;
    canvas.setPointerCapture(e.pointerId);
    const p = getPos(e);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#e05a3a';
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!drawing) return;
    const p = getPos(e);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  });

  function stopDrawing() {
    if (!drawing) return;
    drawing = false;
    ctx.closePath();
  }
  canvas.addEventListener('pointerup', stopDrawing);
  canvas.addEventListener('pointercancel', stopDrawing);

  div.querySelector('[data-act="play"]').onclick = () => {
    status.textContent = '';
    animateStrokes(letters[current]);
  };

  div.querySelector('[data-act="clear"]').onclick = () => {
    if (animTimer) { clearInterval(animTimer); animTimer = null; }
    drawGuideWithNumbers(letters[current]);
    status.textContent = '';
  };

  div.querySelector('[data-act="done"]').onclick = () => {
    if (typeof markExerciseDone === 'function' && ex._exId) markExerciseDone(ex._exId);
    if (current < letters.length - 1) {
      current++;
      renderTabs();
      updateRule();
      animateStrokes(letters[current]);
      status.textContent = 'Хорошо! Теперь следующая буква.';
    } else {
      status.innerHTML = '<span style="color:var(--success)">✓ Отлично! Все буквы обведены.</span>';
    }
  };

  renderTabs();
  updateRule();
  container.appendChild(div);
  setTimeout(() => animateStrokes(letters[current]), 200);
}