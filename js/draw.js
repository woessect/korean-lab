const STROKE_DATA = {
  'ㅣ': { rule:'1 штрих: сверху вниз', strokes:[[[130,55],[130,205]]] },
  'ㅡ': { rule:'1 штрих: слева направо', strokes:[[[55,130],[205,130]]] },
  'ㅏ': { rule:'2 штриха: вертикаль вниз, затем короткая вправо', strokes:[[[110,55],[110,205]], [[110,130],[175,130]]] },
  'ㅓ': { rule:'2 штриха: короткая слева направо, затем вертикаль вниз', strokes:[[[85,130],[150,130]], [[150,55],[150,205]]] },
  'ㅑ': { rule:'3 штриха: вертикаль вниз, затем две короткие вправо (сверху вниз)', strokes:[[[95,55],[95,205]], [[95,100],[170,100]], [[95,150],[170,150]]] },
  'ㅕ': { rule:'3 штриха: две короткие вправо, затем вертикаль вниз', strokes:[[[85,100],[155,100]], [[85,150],[155,150]], [[155,55],[155,205]]] },
  'ㅗ': { rule:'2 штриха: короткая вниз, затем горизонталь слева направо', strokes:[[[130,55],[130,125]], [[55,125],[205,125]]] },
  'ㅛ': { rule:'3 штриха: две короткие вниз, затем горизонталь слева направо', strokes:[[[100,55],[100,125]], [[160,55],[160,125]], [[55,125],[205,125]]] },
  'ㅜ': { rule:'2 штриха: горизонталь слева направо, затем короткая вниз', strokes:[[[55,125],[205,125]], [[130,125],[130,205]]] },
  'ㅠ': { rule:'3 штриха: горизонталь, затем две короткие вниз', strokes:[[[55,125],[205,125]], [[100,125],[100,205]], [[160,125],[160,205]]] },
  'ㅐ': { rule:'3 штриха: ㅏ, затем вертикаль ㅣ справа', strokes:[[[90,55],[90,205]], [[90,130],[145,130]], [[160,55],[160,205]]] },
  'ㅔ': { rule:'3 штриха: короткая вправо, затем две вертикали', strokes:[[[65,130],[125,130]], [[125,55],[125,205]], [[170,55],[170,205]]] },
  'ㅒ': { rule:'4 штриха: ㅑ, затем вертикаль ㅣ справа', strokes:[[[75,55],[75,205]], [[75,100],[130,100]], [[75,150],[130,150]], [[155,55],[155,205]]] },
  'ㅖ': { rule:'4 штриха: ㅕ, затем вертикаль ㅣ справа', strokes:[[[65,100],[125,100]], [[65,150],[125,150]], [[125,55],[125,205]], [[170,55],[170,205]]] },
  'ㅘ': { rule:'4 штриха: ㅗ слева + ㅏ справа', strokes:[[[90,55],[90,120]], [[50,120],[155,120]], [[155,55],[155,205]], [[155,150],[200,150]]] },
  'ㅙ': { rule:'5 штрихов: ㅗ + ㅐ', strokes:[[[75,55],[75,115]], [[45,115],[140,115]], [[140,55],[140,205]], [[140,135],[170,135]], [[182,55],[182,205]]] },
  'ㅚ': { rule:'3 штриха: ㅗ + ㅣ', strokes:[[[100,55],[100,125]], [[50,125],[170,125]], [[170,55],[170,205]]] },
  'ㅝ': { rule:'4 штриха: ㅜ + ㅓ', strokes:[[[50,120],[145,120]], [[100,120],[100,200]], [[185,55],[185,205]], [[145,155],[185,155]]] },
  'ㅞ': { rule:'5 штрихов: ㅜ + ㅔ', strokes:[[[45,115],[125,115]], [[85,115],[85,195]], [[135,135],[165,135]], [[165,55],[165,205]], [[195,55],[195,205]]] },
  'ㅟ': { rule:'3 штриха: ㅜ + ㅣ', strokes:[[[50,125],[170,125]], [[110,125],[110,205]], [[170,55],[170,205]]] },
  'ㅢ': { rule:'2 штриха: ㅡ, затем ㅣ', strokes:[[[55,135],[165,135]], [[165,55],[165,205]]] },

  'ㄱ': { rule:'1 штрих: вправо, затем вниз', strokes:[[[80,75],[185,75],[185,195]]] },
  'ㄴ': { rule:'1 штрих: вниз, затем вправо', strokes:[[[85,75],[85,185],[185,185]]] },
  'ㄷ': { rule:'3 штриха: верх вправо, левая вертикаль вниз, низ вправо', strokes:[[[80,80],[185,80]], [[80,80],[80,190]], [[80,190],[185,190]]] },
  'ㄹ': { rule:'3 штриха: зигзаг сверху вниз', strokes:[[[70,75],[185,75],[185,130]], [[185,130],[70,130],[70,185]], [[70,185],[185,185]]] },
  'ㅁ': { rule:'3 штриха: левая вниз, верх+правая вниз, низ вправо', strokes:[[[75,80],[75,185]], [[75,80],[185,80],[185,185]], [[75,185],[185,185]]] },
  'ㅂ': { rule:'4 штриха: левая вниз, правая вниз, середина вправо, низ вправо', strokes:[[[85,75],[85,190]], [[175,75],[175,190]], [[85,130],[175,130]], [[85,190],[175,190]]] },
  'ㅅ': { rule:'2 штриха: левая наклонная вниз-влево, правая вниз-вправо', strokes:[[[130,75],[80,195]], [[130,75],[180,195]]] },
  'ㅇ': { rule:'1 штрих: круг по часовой стрелке сверху', strokes:[circlePoints(130,135,55,0,Math.PI*2)] },
  'ㅈ': { rule:'3 штриха: верх вправо, затем две наклонные', strokes:[[[75,80],[185,80]], [[130,80],[80,195]], [[130,80],[180,195]]] },
  'ㅎ': { rule:'3 штриха: короткая вниз, горизонталь вправо, круг', strokes:[[[130,50],[130,75]], [[85,88],[175,88]], circlePoints(130,155,42,0,Math.PI*2)] },
  'ㅋ': { rule:'2 штриха: ㄱ, затем короткая середина вправо', strokes:[[[80,75],[185,75],[185,195]], [[90,135],[160,135]]] },
  'ㅌ': { rule:'4 штриха: верх, левая вниз, середина, низ', strokes:[[[80,80],[185,80]], [[80,80],[80,195]], [[80,135],[170,135]], [[80,195],[185,195]]] },
  'ㅍ': { rule:'4 штриха: верх и низ вправо, затем две вертикали сверху вниз', strokes:[[[65,85],[195,85]], [[65,185],[195,185]], [[105,85],[105,185]], [[155,85],[155,185]]] },
  'ㅊ': { rule:'4 штриха: короткая вниз, горизонталь, две наклонные', strokes:[[[130,50],[130,80]], [[75,95],[185,95]], [[130,95],[80,205]], [[130,95],[180,205]]] },

  'ㄲ': { rule:'2 штриха: два ㄱ рядом', strokes:[[[60,75],[115,75],[115,195]], [[140,75],[195,75],[195,195]]] },
  'ㄸ': { rule:'6 штрихов: два ㄷ рядом', strokes:[[[60,80],[115,80]], [[60,80],[60,190]], [[60,190],[115,190]], [[140,80],[195,80]], [[140,80],[140,190]], [[140,190],[195,190]]] },
  'ㅃ': { rule:'8 штрихов: два ㅂ рядом', strokes:[[[55,75],[55,190]], [[115,75],[115,190]], [[55,130],[115,130]], [[55,190],[115,190]], [[140,75],[140,190]], [[200,75],[200,190]], [[140,130],[200,130]], [[140,190],[200,190]]] },
  'ㅆ': { rule:'4 штриха: два ㅅ рядом', strokes:[[[85,75],[55,195]], [[85,75],[115,195]], [[175,75],[145,195]], [[175,75],[205,195]]] },
  'ㅉ': { rule:'6 штрихов: два ㅈ рядом', strokes:[[[55,80],[120,80]], [[88,80],[55,195]], [[88,80],[120,195]], [[145,80],[210,80]], [[178,80],[145,195]], [[178,80],[210,195]]] }
};

function circlePoints(cx, cy, r, startAngle, endAngle, steps = 40) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const a = startAngle + (endAngle - startAngle) * (i / steps);
    pts.push([cx + Math.cos(a - Math.PI / 2) * r, cy + Math.sin(a - Math.PI / 2) * r]);
  }
  return pts;
}

function expandPolyline(points, step = 5) {
  const out = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [x1, y1] = points[i], [x2, y2] = points[i + 1];
    const dist = Math.hypot(x2 - x1, y2 - y1);
    const n = Math.max(1, Math.ceil(dist / step));
    for (let k = 0; k < n; k++) {
      const t = k / n;
      out.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]);
    }
  }
  if (points.length) out.push(points[points.length - 1]);
  return out;
}

function minDistSq(p, arr) {
  let min = Infinity;
  for (let i = 0; i < arr.length; i++) {
    const dx = p[0] - arr[i][0], dy = p[1] - arr[i][1];
    const d = dx * dx + dy * dy;
    if (d < min) min = d;
  }
  return min;
}

function renderTrace(ex, container) {
  const div = document.createElement('div');
  div.className = 'exercise';
  const letters = (ex.letters && ex.letters.length) ? ex.letters : ['ㅇ','ㅡ','ㅣ'];
  let current = 0, drawing = false, animTimer = null;
  let userPoints = [];
  const passed = new Set();

  div.innerHTML = `
    <h3>${ex.question || 'Обведи буквы по контуру'}</h3>
    ${ex.hint ? `<p class="transcription-hint">${ex.hint}</p>` : ''}
    <div class="trace-tabs"></div>
    <div class="trace-rule" style="margin-bottom:0.6rem; padding:0.6rem 0.8rem; background:var(--panel-soft); border-radius:8px; font-size:0.95rem;"></div>
    <div class="trace-wrap"><canvas width="260" height="260" class="trace-canvas"></canvas></div>
    <div style="display:flex; gap:0.5rem; margin-top:0.75rem; flex-wrap:wrap;">
      <button class="btn" data-act="play">▶ Показать порядок</button>
      <button class="btn ghost" data-act="clear">Очистить</button>
      <button class="btn" data-act="check">Проверить ✓</button>
    </div>
    <div class="trace-status" style="margin-top:0.6rem; color:var(--text-muted); line-height:1.5;"></div>`;

  const canvas = div.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const tabs = div.querySelector('.trace-tabs');
  const ruleBox = div.querySelector('.trace-rule');
  const status = div.querySelector('.trace-status');
  const strokeColor = '#8b5cf6';
  const guideColor = 'rgba(140,140,180,0.35)';

  function getData(ch) { return STROKE_DATA[ch] || null; }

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
    for (let i = 1; i <= fullSegs && i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
    if (fullSegs < totalSegments && frac > 0) {
      const p1 = points[fullSegs], p2 = points[fullSegs + 1];
      ctx.lineTo(p1[0] + (p2[0] - p1[0]) * frac, p1[1] + (p2[1] - p1[1]) * frac);
    }
    ctx.stroke();
  }

  function drawGuideWithNumbers(ch) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const data = getData(ch);
    if (!data) return;
    data.strokes.forEach(st => drawStrokePolyline(st, guideColor, 18, 1));
    data.strokes.forEach((st, idx) => {
      const start = st[0];
      ctx.beginPath();
      ctx.arc(start[0] - 16, start[1] - 16, 11, 0, Math.PI * 2);
      ctx.fillStyle = strokeColor;
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(idx + 1), start[0] - 16, start[1] - 15);
    });
  }

  function animateStrokes(ch) {
    if (animTimer) { clearInterval(animTimer); animTimer = null; }
    const data = getData(ch);
    if (!data) return;
    let strokeIdx = 0, progress = 0;
    function frame() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      data.strokes.forEach(st => drawStrokePolyline(st, 'rgba(140,140,180,0.22)', 18, 1));
      for (let i = 0; i < strokeIdx; i++) drawStrokePolyline(data.strokes[i], 'rgba(139,92,246,0.5)', 12, 1);
      const cur = data.strokes[strokeIdx];
      drawStrokePolyline(cur, strokeColor, 13, progress);
      const start = cur[0];
      ctx.beginPath(); ctx.arc(start[0]-16, start[1]-16, 12, 0, Math.PI*2);
      ctx.fillStyle = strokeColor; ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(strokeIdx + 1), start[0]-16, start[1]-15);
      progress += 0.09;
      if (progress >= 1) {
        progress = 0; strokeIdx++;
        if (strokeIdx >= data.strokes.length) {
          clearInterval(animTimer); animTimer = null;
          setTimeout(() => { if (!drawing) drawGuideWithNumbers(ch); }, 500);
        }
      }
    }
    animTimer = setInterval(frame, 30);
  }

  function updateRule() {
    const ch = letters[current];
    const data = getData(ch);
    ruleBox.innerHTML = data
      ? `<b>Буква ${ch}</b> — ${data.rule}<br><span style="color:var(--text-muted); font-size:0.85rem;">Общее правило: сверху вниз, слева направо.</span>`
      : `<b>Буква ${ch}</b> — обводи по контуру.`;
  }

  function renderTabs() {
    tabs.innerHTML = '';
    letters.forEach((ch, i) => {
      const b = document.createElement('button');
      b.className = 'trace-tab' + (i === current ? ' active' : '');
      b.textContent = ch;
      b.onclick = () => {
        current = i; userPoints = []; status.textContent = '';
        if (animTimer) { clearInterval(animTimer); animTimer = null; }
        renderTabs(); updateRule(); drawGuideWithNumbers(ch);
        setTimeout(() => animateStrokes(ch), 200);
      };
      tabs.appendChild(b);
    });
  }

  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    return { x: (e.clientX - rect.left) * (canvas.width / rect.width), y: (e.clientY - rect.top) * (canvas.height / rect.height) };
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (animTimer) { clearInterval(animTimer); animTimer = null; drawGuideWithNumbers(letters[current]); }
    drawing = true;
    canvas.setPointerCapture(e.pointerId);
    const p = getPos(e);
    userPoints.push([p.x, p.y]);
    ctx.beginPath(); ctx.moveTo(p.x, p.y);
    ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = strokeColor;
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drawing) return;
    const p = getPos(e);
    userPoints.push([p.x, p.y]);
    ctx.lineTo(p.x, p.y); ctx.stroke();
  });
  function stopDrawing() { if (!drawing) return; drawing = false; ctx.closePath(); }
  canvas.addEventListener('pointerup', stopDrawing);
  canvas.addEventListener('pointercancel', stopDrawing);

  function clearUser() {
    if (animTimer) { clearInterval(animTimer); animTimer = null; }
    userPoints = [];
    drawGuideWithNumbers(letters[current]);
    status.textContent = '';
  }

  function checkDrawing() {
    const ch = letters[current];
    const data = getData(ch);
    if (!data) {
      status.innerHTML = '<span style="color:var(--success)">✓ Принято!</span>';
      return;
    }
    if (userPoints.length < 12) {
      status.innerHTML = '<span style="color:var(--text-muted)">Сначала обведи букву по серому контуру, затем нажми «Проверить».</span>';
      return;
    }
    const targetDense = [];
    data.strokes.forEach(st => expandPolyline(st, 5).forEach(p => targetDense.push(p)));
    const uSample = userPoints.length > 350 ? userPoints.filter((_, i) => i % 2 === 0) : userPoints;
    const tSample = targetDense.filter((_, i) => i % 2 === 0);
    const tol = 34;
    let userIn = 0, sumDist = 0;
    uSample.forEach(p => {
      const d = Math.sqrt(minDistSq(p, targetDense));
      sumDist += d;
      if (d <= tol) userIn++;
    });
    const userRatio = userIn / uSample.length;
    const avgDist = sumDist / uSample.length;
    let covered = 0;
    tSample.forEach(p => { if (Math.sqrt(minDistSq(p, uSample)) <= tol) covered++; });
    const coverRatio = covered / tSample.length;
    const ok = userRatio >= 0.68 && coverRatio >= 0.62 && avgDist <= 34;

    if (ok) {
      passed.add(ch);
      status.innerHTML = `<span style="color:var(--success)">✓ Отлично! Буква ${ch} обведена по правильному контуру.</span>`;
      if (current < letters.length - 1) {
        const btn = document.createElement('button');
        btn.className = 'btn'; btn.style.marginLeft = '10px'; btn.textContent = 'Следующая буква →';
        btn.onclick = () => {
          current++; userPoints = []; status.textContent = '';
          renderTabs(); updateRule(); drawGuideWithNumbers(letters[current]);
          setTimeout(() => animateStrokes(letters[current]), 200);
        };
        status.appendChild(btn);
      } else {
        if (ex._exId && typeof markExerciseDone === 'function') markExerciseDone(ex._exId);
        status.innerHTML += ' Все буквы этого упражнения пройдены!';
      }
    } else {
      status.innerHTML = `<span style="color:var(--error)">✗ Рисунок не совпадает с контуром буквы ${ch}. Нажми «Очистить» и попробуй ещё раз — веди линию прямо по серому контуру.</span>`;
    }
  }

  div.querySelector('[data-act="play"]').onclick = () => { status.textContent = ''; animateStrokes(letters[current]); };
  div.querySelector('[data-act="clear"]').onclick = clearUser;
  div.querySelector('[data-act="check"]').onclick = checkDrawing;

  renderTabs(); updateRule();
  container.appendChild(div);
  setTimeout(() => animateStrokes(letters[current]), 200);
}