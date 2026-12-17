// ============ ALPHABET LESSON ENGINE ============

let alphabetLesson = {
  lives: 5,
  current: 0,
  total: 10,
  selected: null,
  questions: [],
  taskTypes: ['sound', 'trace', 'build']
};

// Определение типа задания
function getAlphabetTaskType() {
  return alphabetLesson.tasks[alphabetLesson.current].type;
}

// Запуск урока
function startAlphabetLesson() {
  const allIds = (window.ALPHABET_GROUPS || [])
    .flatMap(group => group.ids);

  const letters = allIds
    .map(id => {
      const word = window.VOCABULARY[id];
      if (!word) return null;

      return {
        id,
        ko: word.ko,
        rom: word.rom || '',
        progress: Progress.getAlphabetProgress(id)
      };
    })
    .filter(Boolean);

  // Только буквы с подготовленными траекториями
  const supportedLetters = letters.filter(letter =>
    window.ALPHABET_STROKES?.[letter.id]
  );

  // Разделяем согласные и гласные
  const consonants = supportedLetters.filter(letter =>
    letter.id.startsWith('c_')
  );

  const vowels = supportedLetters.filter(letter =>
    letter.id.startsWith('v_') ||
    letter.id.startsWith('d_')
  );

  // Перемешиваем буквы
  consonants.sort(() => Math.random() - 0.5);
  vowels.sort(() => Math.random() - 0.5);

  // Отбираем ещё не знакомые буквы
  const newConsonants = consonants.filter(letter =>
    !Progress.hasKnownAlphabetLetter(letter.id)
  );

  const newVowels = vowels.filter(letter =>
    !Progress.hasKnownAlphabetLetter(letter.id)
  );

  // Выбираем 4–5 новых букв
  const selectedLetters = [];

  const newCount = Math.min(
    5,
    newConsonants.length + newVowels.length
  );

  // Стараемся чередовать согласные и гласные
  while (selectedLetters.length < newCount) {
    if (
      newConsonants.length &&
      selectedLetters.length < newCount
    ) {
      selectedLetters.push(newConsonants.shift());
    }

    if (
      newVowels.length &&
      selectedLetters.length < newCount
    ) {
      selectedLetters.push(newVowels.shift());
    }

    if (!newConsonants.length && !newVowels.length) break;
  }

  // Если новых букв осталось мало, пока используем знакомые
  // (позже добавим отдельный режим повторения)
  if (selectedLetters.length === 0) {
    selectedLetters.push(
      ...consonants.slice(0, 3),
      ...vowels.slice(0, 2)
    );
  }

  // Формируем последовательность заданий
  const tasks = [];

  selectedLetters.forEach(letter => {
    tasks.push({
      type: 'sound',
      target: letter
    });

    tasks.push({
      type: 'trace',
      target: letter
    });

    // Сохраняем знакомство с буквой
    Progress.markAlphabetLetterKnown(letter.id);
  });

  // Настраиваем урок
  alphabetLesson = {
    lives: 5,
    current: 0,
    total: tasks.length,
    selected: null,
    questions: selectedLetters,
    tasks: tasks,
    taskTypes: ['sound', 'trace']
  };

  renderAlphabetLesson();
}


// Отрисовка экрана урока
function renderAlphabetLesson() {
  let screen = document.getElementById('alphabet-lesson-screen');

  if (!screen) {
    screen = document.createElement('div');
    screen.id = 'alphabet-lesson-screen';
    document.body.appendChild(screen);
  }

  const progress = Math.round(
    alphabetLesson.current / alphabetLesson.total * 100
  );

  screen.innerHTML = `
    <div class="alphabet-lesson">

      <header class="alphabet-lesson-header">

        <button class="alphabet-exit" id="alphabet-exit">
          ✕
        </button>

        <div class="alphabet-lesson-progress">
          <div class="alphabet-lesson-progress-fill"
               style="width:${progress}%">
          </div>
        </div>

        <div class="alphabet-lives">
          ❤️ ${alphabetLesson.lives}
        </div>

      </header>

      <main class="alphabet-lesson-content">

        <div class="alphabet-question">
          <h2>Какой это звук?</h2>
          <p>Послушайте и выберите правильную букву.</p>

          <button class="alphabet-audio" id="alphabet-audio">
            🔊
          </button>

          <div class="alphabet-answers" id="alphabet-answers">
          </div>
        </div>

      </main>

      <footer class="alphabet-lesson-footer">

        <button class="alphabet-skip" id="alphabet-skip">
          Пропустить
        </button>

        <button class="alphabet-check" id="alphabet-check" disabled>
          Проверить
        </button>

      </footer>

    </div>
  `;

  renderAlphabetTask();
  bindAlphabetLessonButtons();
}

// Отрисовка задания нужного типа
function renderAlphabetTask() {
  const type = getAlphabetTaskType();

  switch (type) {
    case 'sound':
      renderAlphabetQuestion();
      break;

    case 'trace':
      renderAlphabetTraceTask();
      break;

    case 'build':
      renderAlphabetBuildTask();
      break;

    case 'choose':
      renderAlphabetChooseTask();
      break;

    case 'pairs':
      renderAlphabetPairsTask();
      break;
  }
}

// ============ TRACE TASK ============

function renderAlphabetTraceTask() {
  const question = document.querySelector('.alphabet-question');

  const target = alphabetLesson.tasks[alphabetLesson.current].target;

  console.log('Текущий номер:', alphabetLesson.current);
  console.log('Тип задания:', getAlphabetTaskType());
  console.log('Буквы урока:', alphabetLesson.questions);
  console.log('Выбранная буква:', target);

  alphabetLesson.target = target;
  alphabetLesson.selected = null;
  alphabetLesson.answered = false;
  alphabetLesson.isCorrect = false;

  // Проверяем, есть ли траектория для этой буквы
  const letterData = window.ALPHABET_STROKES?.[target.id];

  if (!letterData) {
    renderAlphabetQuestion();
    return;
  }

  question.innerHTML = `
    <h2>Обведите символ</h2>

    <p>Напишите букву: <strong>${target.rom}</strong></p>

    <div class="trace-layout">
      <div class="trace-work">
        <canvas
          id="trace-canvas"
          width="400"
          height="400">
        </canvas>
      </div>
    </div>
  `;

  initAlphabetTracing(letterData);
}

// Инициализация области обведения
function initAlphabetTracing(letterData) {
  const canvas = document.getElementById('trace-canvas');
  const ctx = canvas.getContext('2d');

  const size = 400;
  const padding = 40;

  let currentStroke = 0;
  let drawing = false;
  let demonstrating = false;
  let completed = false;
  let lastProgress = 0;
  let maxProgress = 0;
  let userPoints = [];

  const tolerance = 0.075;

  // Режим ведения кружка для новых букв
const guidedMode =
  (Number(alphabetLesson.target.progress) || 0) <= 30;

// Определяем границы буквы
const allPoints = letterData.strokes.flatMap(stroke => stroke.points);

const minX = Math.min(...allPoints.map(point => point[0]));
const maxX = Math.max(...allPoints.map(point => point[0]));
const minY = Math.min(...allPoints.map(point => point[1]));
const maxY = Math.max(...allPoints.map(point => point[1]));

const letterWidth = maxX - minX;
const letterHeight = maxY - minY;

// Центр буквы
const centerX = (minX + maxX) / 2;
const centerY = (minY + maxY) / 2;

// Единый размер для всех букв
const targetSize = 0.82;
const scale = targetSize / Math.max(letterWidth, letterHeight, 0.0001);

// Перевод координат буквы в координаты canvas
function getCanvasPoint(point) {
  const normalizedX = 0.5 + (point[0] - centerX) * scale;
  const normalizedY = 0.5 + (point[1] - centerY) * scale;

  return {
    x: padding + normalizedX * (size - padding * 2),
    y: padding + normalizedY * (size - padding * 2)
  };
}

  // Координаты мыши
  function getPoint(event) {
    const rect = canvas.getBoundingClientRect();

    return {
      x: (event.clientX - rect.left) * size / rect.width,
      y: (event.clientY - rect.top) * size / rect.height
    };
  }

  // Расстояние между двумя точками
  function distance(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  // Отображение линии, которую рисует ученик
function drawUserLine() {
  if (userPoints.length < 2) return;

  ctx.beginPath();
  ctx.moveTo(userPoints[0].x, userPoints[0].y);

  userPoints.slice(1).forEach(point => {
    ctx.lineTo(point.x, point.y);
  });

  ctx.strokeStyle = '#4385d7';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

// Отрисовка буквы и выполненных штрихов
function drawGuide() {
  ctx.clearRect(0, 0, size, size);

  const progress = Number(alphabetLesson.target.progress) || 0;

  const showContour = progress <= 30;
  const showArrows = progress <= 70;

  letterData.strokes.forEach((stroke, index) => {

if (index < currentStroke) {
  ctx.strokeStyle = '#ffffff';
}

    // Контур текущего штриха
    else if (index === currentStroke && showContour) {
      ctx.strokeStyle = 'rgba(128, 128, 128, 0.35)';
    }

    // Контуры следующих штрихов — бледные
    else if (showContour) {
      ctx.strokeStyle = 'rgba(128, 128, 128, 0.18)';
    }

    // При скрытом контуре показываем только выполненные штрихи
    else {
      return;
    }

    const points = stroke.points.map(getCanvasPoint);

    ctx.beginPath();

    points.forEach((point, i) => {
      if (i === 0) {
        ctx.moveTo(point.x, point.y);
      } else {
        ctx.lineTo(point.x, point.y);
      }
    });

    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  });

  // Стрелка только для текущего штриха
  if (showArrows) {
    drawStrokeArrows();
  }
  
  drawUserLine();

}

// Пунктир и стрелка направления текущего штриха
function drawStrokeArrows() {
  const stroke = letterData.strokes[currentStroke];

  if (!stroke || !stroke.points || stroke.points.length < 2) return;

  const points = stroke.points.map(getCanvasPoint);

  // Рассчитываем длину всего пути
  const lengths = [];
  let totalLength = 0;

  for (let i = 0; i < points.length - 1; i++) {
    const length = distance(points[i], points[i + 1]);
    lengths.push(length);
    totalLength += length;
  }

  if (totalLength === 0) return;

  ctx.save();

  // Положение стрелки — ближе к концу штриха
  const arrowPosition = totalLength * 0.95;

  // Пунктир заканчивается перед стрелкой
  const dashEnd = arrowPosition - 10;

  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);

  let passed = 0;

  for (let i = 0; i < lengths.length; i++) {
    if (passed >= dashEnd) break;

    const start = points[i];
    const end = points[i + 1];
    const segmentLength = lengths[i];

    const remaining = dashEnd - passed;
    const t = Math.min(remaining / segmentLength, 1);

    ctx.lineTo(
      start.x + (end.x - start.x) * t,
      start.y + (end.y - start.y) * t
    );

    passed += segmentLength;
  }

  ctx.strokeStyle = '#4385d7';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.setLineDash([7, 7]);
  ctx.stroke();

  ctx.setLineDash([]);

  // Находим положение и направление стрелки
  let passedLength = 0;
  let arrowPoint = null;
  let angle = 0;

  for (let i = 0; i < lengths.length; i++) {
    const segmentLength = lengths[i];

    if (passedLength + segmentLength >= arrowPosition) {
      const t = (arrowPosition - passedLength) / segmentLength;

      const start = points[i];
      const end = points[i + 1];

      arrowPoint = {
        x: start.x + (end.x - start.x) * t,
        y: start.y + (end.y - start.y) * t
      };

      angle = Math.atan2(
        end.y - start.y,
        end.x - start.x
      );

      break;
    }

    passedLength += segmentLength;
  }

// Зелёная стрелка, направленная вдоль линии
if (arrowPoint) {
  const arrowLength = 16;
  const headLength = 7;

  const startX = arrowPoint.x - Math.cos(angle) * arrowLength;
  const startY = arrowPoint.y - Math.sin(angle) * arrowLength;

  const endX = arrowPoint.x;
  const endY = arrowPoint.y;

  ctx.beginPath();

  ctx.moveTo(startX, startY);
  ctx.lineTo(endX, endY);

  ctx.moveTo(
    endX - headLength * Math.cos(angle - Math.PI / 5),
    endY - headLength * Math.sin(angle - Math.PI / 5)
  );

  ctx.lineTo(endX, endY);

  ctx.lineTo(
    endX - headLength * Math.cos(angle + Math.PI / 5),
    endY - headLength * Math.sin(angle + Math.PI / 5)
  );

  ctx.strokeStyle = '#4385d7';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

// Управляемый круглый маркер начала штриха
if (guidedMode) {
  const start = points[0];
  const next = points[1];

  const startAngle = Math.atan2(
    next.y - start.y,
    next.x - start.x
  );

  let circleX = start.x;
  let circleY = start.y;

  let markerAngle = startAngle;

  // Перемещаем кружок вслед за учеником
  if (drawing && userPoints.length > 0) {
    const marker = userPoints[userPoints.length - 1];

    circleX = marker.x;
    circleY = marker.y;

    if (userPoints.length > 1) {
      const previous = userPoints[userPoints.length - 2];

      markerAngle = Math.atan2(
        marker.y - previous.y,
        marker.x - previous.x
      );
    }
  }

  // Голубой круг
  ctx.beginPath();
  ctx.arc(circleX, circleY, 17, 0, Math.PI * 2);

  ctx.fillStyle = '#65b5f5';
  ctx.fill();

  // Лёгкий контур
  ctx.strokeStyle = '#4385d7';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Объёмная чёрная стрелка
  ctx.save();

  ctx.translate(circleX, circleY);
  ctx.rotate(markerAngle);

  ctx.beginPath();

  // Основа стрелки
  ctx.moveTo(-7, 0);
  ctx.lineTo(7, 0);

  // Наконечник
  ctx.lineTo(2, -5);
  ctx.moveTo(7, 0);
  ctx.lineTo(2, 5);

  ctx.strokeStyle = '#20242b';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();

  ctx.restore();
}

}

// Проверка положения точки на траектории
function getPathProgress(point, stroke) {
  const points = stroke.points.map(getCanvasPoint);

  let bestDistance = Infinity;
  let bestProgress = 0;
  let bestPoint = null;
  let totalLength = 0;

  const lengths = [];

  for (let i = 0; i < points.length - 1; i++) {
    const length = distance(points[i], points[i + 1]);
    lengths.push(length);
    totalLength += length;
  }

  let passedLength = 0;

  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];

    const dx = b.x - a.x;
    const dy = b.y - a.y;

    const lengthSquared = dx * dx + dy * dy;

    let t = (
      (point.x - a.x) * dx +
      (point.y - a.y) * dy
    ) / lengthSquared;

    t = Math.max(0, Math.min(1, t));

    const projection = {
      x: a.x + t * dx,
      y: a.y + t * dy
    };

    const d = distance(point, projection);

    const progress = (
      passedLength + t * lengths[i]
    ) / totalLength;

    const progressDifference = progress - lastProgress;

    if (
      d < bestDistance &&
      progressDifference >= -0.02 &&
      progressDifference <= 0.20
    ) {
      bestDistance = d;
      bestProgress = progress;
      bestPoint = projection;
    }

    passedLength += lengths[i];
  }

  return {
    distance: bestDistance,
    progress: bestProgress,
    point: bestPoint
  };
}

  // Начальная отрисовка
  drawGuide();

canvas.onpointerdown = event => {
  console.log('Нажатие зарегистрировано', getPoint(event));
console.log('Режим ведения:', guidedMode);
  if (completed || drawing || demonstrating) return;

  const stroke = letterData.strokes[currentStroke];
  const point = getPoint(event);
  const start = getCanvasPoint(stroke.points[0]);

  // В режиме обучения нажимаем на кружок в начале линии
  if (guidedMode) {
    if (distance(point, start) > 40) return;
  } else {
    if (distance(point, start) > size * tolerance) {
      return;
    }
  }

  drawing = true;
  lastProgress = 0;
  maxProgress = 0;

  userPoints = [start];

  canvas.setPointerCapture(event.pointerId);

  drawGuide();
};

canvas.onpointermove = event => {
  if (!drawing || completed) return;

  const point = getPoint(event);
  const stroke = letterData.strokes[currentStroke];

  const result = getPathProgress(point, stroke);

  // Проверяем отклонение от линии
  if (result.distance > size * tolerance) {
    drawing = false;
    userPoints = [];
    drawGuide();
    return;
  }

  // Проверяем направление движения
  if (result.progress < maxProgress - 0.04) {
    drawing = false;
    userPoints = [];
    drawGuide();
    return;
  }

  lastProgress = result.progress;
  maxProgress = Math.max(maxProgress, result.progress);

  // В режиме обучения кружок удерживается на линии
  const tracePoint = guidedMode && result.point
    ? result.point
    : point;

  userPoints.push(tracePoint);

  drawGuide();
};

  canvas.onpointerup = () => {
    if (!drawing) return;

    drawing = false;

    const stroke = letterData.strokes[currentStroke];

    const end = getCanvasPoint(
      stroke.points[stroke.points.length - 1]
    );

    const lastPoint = userPoints[userPoints.length - 1];

    // Проверяем завершение штриха
    const successful =
      maxProgress >= 0.90 &&
      lastPoint &&
      distance(lastPoint, end) <= size * tolerance;

    if (!successful) {
      userPoints = [];
      drawGuide();
      return;
    }

    // Штрих выполнен
    currentStroke++;
    userPoints = [];

    if (currentStroke >= letterData.strokes.length) {
      completed = true;

      alphabetLesson.selected = alphabetLesson.target.id;

      const checkButton = document.getElementById('alphabet-check');

      if (checkButton) {
        checkButton.disabled = false;
      }
    }

    drawGuide();
  };

  canvas.onpointercancel = () => {
    drawing = false;
    userPoints = [];
    drawGuide();
  };
}

// Отрисовка задания
function renderAlphabetQuestion() {
  const question = document.querySelector('.alphabet-question');

  const target = alphabetLesson.tasks[alphabetLesson.current].target;

  alphabetLesson.target = target;
  alphabetLesson.selected = null;
  alphabetLesson.answered = false;
  alphabetLesson.isCorrect = false;

   // Один правильный и два случайных неправильных варианта
   const wrongOptions = alphabetLesson.questions
    .filter(letter => letter.id !== target.id)
    .sort(() => Math.random() - 0.5)
    .slice(0, 2);

  const options = [target, ...wrongOptions]
    .sort(() => Math.random() - 0.5);

  question.innerHTML = `
  <h2>Какой это звук?</h2>

  <p>Выберите правильную романизацию.</p>

  <div class="alphabet-task-layout">

    <div class="alphabet-symbol-card">
      <button class="alphabet-symbol-audio" id="alphabet-audio">
        🔊
      </button>

      <div class="alphabet-symbol">
        ${target.ko}
      </div>
    </div>

    <div class="alphabet-answers" id="alphabet-answers">
      ${options.map((letter, index) => `
        <button class="alphabet-answer" data-id="${letter.id}">
          <span class="alphabet-answer-number">${index + 1}</span>
          <span>${letter.rom}</span>
        </button>
      `).join('')}
    </div>

  </div>
  `;

  // Выбор ответа
  question.querySelectorAll('.alphabet-answer').forEach(button => {
    button.onclick = () => {
        if (alphabetLesson.answered) return;

      alphabetLesson.selected = button.dataset.id;

      question.querySelectorAll('.alphabet-answer')
        .forEach(item => item.classList.remove('selected'));

      button.classList.add('selected');

      document.getElementById('alphabet-check').disabled = false;
    };
  });

  // Повторное прослушивание
  document.getElementById('alphabet-audio').onclick = () => {
    speak(target.ko);
  };

  // Автоматическое воспроизведение
  speak(target.ko);
}


// Кнопки урока
function bindAlphabetLessonButtons() {
  document.getElementById('alphabet-exit').onclick = () => {
    closeAlphabetLesson();
  };

  const audioButton = document.getElementById('alphabet-audio');

  if (audioButton) {
    audioButton.onclick = () => {
      speak(alphabetLesson.target.ko);
    };
  }

  document.getElementById('alphabet-skip').onclick = () => {
    nextAlphabetQuestion();
  };

  document.getElementById('alphabet-check').onclick = () => {
    checkAlphabetAnswer();
  };
}


// Проверка ответа
function checkAlphabetAnswer() {
  if (!alphabetLesson.selected || alphabetLesson.answered) return;

  alphabetLesson.answered = true;

  alphabetLesson.isCorrect =
    alphabetLesson.selected === alphabetLesson.target.id;

  if (!alphabetLesson.isCorrect) {
    alphabetLesson.lives--;
  }

  renderAlphabetFeedback();
}

// Обратная связь после ответа
function renderAlphabetFeedback() {
  const footer = document.querySelector('.alphabet-lesson-footer');

  const correct = alphabetLesson.isCorrect;
  const target = alphabetLesson.target;

  // Подсветка правильного ответа
  if (correct) {
    const selectedButton = document.querySelector(
      `.alphabet-answer[data-id="${target.id}"]`
    );

    if (selectedButton) {
      selectedButton.classList.add('correct');
    }
  }

  footer.innerHTML = `
    <div class="alphabet-feedback ${correct ? 'feedback-correct' : 'feedback-wrong'}">

      <div class="alphabet-feedback-message">
        ${
          correct
            ? `
              <span class="feedback-icon">✓</span>
              <div class="feedback-text">Прекрасно!</div>
            `
            : `
              <span class="feedback-icon">✕</span>
              <div class="feedback-text">
                <strong>Правильный ответ:</strong>
                ${target.rom}
              </div>
            `
        }
      </div>

      <button class="alphabet-next" id="alphabet-next">
        Далее
      </button>

    </div>
  `;

  document.getElementById('alphabet-next').onclick = () => {
    if (alphabetLesson.lives <= 0) {
      closeAlphabetLesson();
      return;
    }

    nextAlphabetQuestion();
  };
}

// Следующее задание
function nextAlphabetQuestion() {
  alphabetLesson.current++;

  if (alphabetLesson.current >= alphabetLesson.total) {
    closeAlphabetLesson();
    return;
  }

  renderAlphabetLesson();
}


// Закрытие урока
function closeAlphabetLesson() {
  const screen = document.getElementById('alphabet-lesson-screen');

  if (screen) screen.remove();

  viewAlphabetPage();
}