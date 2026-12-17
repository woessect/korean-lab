// ============ ALPHABET LESSON ENGINE ============

let alphabetLesson = {
  lives: 5,
  current: 0,
  total: 10,
  selected: null,
  questions: [],
  taskTypes: ['sound']
};

// Определение типа задания
function getAlphabetTaskType() {
  const types = alphabetLesson.taskTypes;
  return types[alphabetLesson.current % types.length];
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

// Выбираем только буквы, для которых подготовлены траектории
const supportedLetters = letters.filter(letter =>
  window.ALPHABET_STROKES?.[letter.id]
);

// Разделяем согласные и гласные
const consonants = supportedLetters
  .filter(letter => letter.id.startsWith('c_'));

const vowels = supportedLetters
  .filter(letter => letter.id.startsWith('v_'));

// Перемешиваем буквы
consonants.sort(() => Math.random() - 0.5);
vowels.sort(() => Math.random() - 0.5);

// Выбираем 3 согласные и 2 гласные
const selectedLetters = [
  ...consonants.slice(0, 3),
  ...vowels.slice(0, 2)
];

// Перемешиваем выбранные буквы
selectedLetters.sort(() => Math.random() - 0.5);

// Настраиваем урок
alphabetLesson = {
  lives: 5,
  current: 0,
  total: selectedLetters.length * 2,
  selected: null,
  questions: selectedLetters,
  taskTypes: ['trace', 'sound']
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

  const letters = alphabetLesson.questions;
  const target = letters[
    alphabetLesson.current % letters.length
  ];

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

  // Перевод координат буквы в координаты canvas
  function getCanvasPoint(point) {
    return {
      x: padding + point[0] * (size - padding * 2),
      y: padding + point[1] * (size - padding * 2)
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

// Отрисовка буквы и выполненных штрихов
function drawGuide() {
  ctx.clearRect(0, 0, size, size);

  const progress = Number(alphabetLesson.target.progress) || 0;

  const showContour = progress <= 30;
  const showArrows = progress <= 70;

  letterData.strokes.forEach((stroke, index) => {
    // Уже выполненные штрихи всегда остаются зелёными
    if (index < currentStroke) {
      ctx.strokeStyle = '#269b55';
    }
    // Серый контур показываем только при прогрессе до 30%
    else if (showContour && index === currentStroke) {
      ctx.strokeStyle = '#c5cad7';
    }
    else if (showContour) {
      ctx.strokeStyle = '#e8eaf0';
    }
    // Невыполненные штрихи при скрытом контуре не рисуем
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

  // Стрелки показываем до 70%
  if (showArrows) {
    drawStrokeArrows();
  }

  // Сохраняем текущую линию ученика при перерисовке
  drawUserLine();
}

function drawStrokeArrows() {
  letterData.strokes.forEach((stroke, index) => {
    // Не показываем стрелки и номера уже выполненных штрихов
    if (index < currentStroke) return;

    const points = stroke.points.map(getCanvasPoint);
    if (points.length < 2) return;

    const start = points[0];
    const next = points[1];

    const dx = next.x - start.x;
    const dy = next.y - start.y;
    const angle = Math.atan2(dy, dx);

    const offset = 32;
    const arrowX = start.x - Math.cos(angle) * offset;
    const arrowY = start.y - Math.sin(angle) * offset;

    const length = 18;
    const head = 5;

    const endX = arrowX + Math.cos(angle) * length;
    const endY = arrowY + Math.sin(angle) * length;

    ctx.save();

    // Стрелка
    ctx.strokeStyle = '#8993a8';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.moveTo(arrowX, arrowY);
    ctx.lineTo(endX, endY);

    ctx.moveTo(
      endX - head * Math.cos(angle - Math.PI / 5),
      endY - head * Math.sin(angle - Math.PI / 5)
    );
    ctx.lineTo(endX, endY);
    ctx.lineTo(
      endX - head * Math.cos(angle + Math.PI / 5),
      endY - head * Math.sin(angle + Math.PI / 5)
    );

    ctx.stroke();

    // Номер шага рядом со стрелкой
    const numberX = arrowX + Math.sin(angle) * 15;
    const numberY = arrowY - Math.cos(angle) * 15;

    ctx.fillStyle = '#8993a8';
    ctx.font = 'bold 13px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(index + 1, numberX, numberY);

    ctx.restore();
  });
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

// Демонстрация написания буквы
function animateLetterWriting() {
  demonstrating = true;

  let strokeIndex = 0;

  function animateStroke() {
    if (strokeIndex >= letterData.strokes.length) {
      drawGuide();
      demonstrating = false;
      return;
    }

    const stroke = letterData.strokes[strokeIndex];
    const points = stroke.points.map(getCanvasPoint);

    let progress = 0;

    function drawFrame() {
      drawGuide();

      // Сохраняем предыдущие штрихи зелёными
      for (let i = 0; i < strokeIndex; i++) {
        const previousPoints = letterData.strokes[i].points
          .map(getCanvasPoint);

        ctx.beginPath();
        ctx.moveTo(previousPoints[0].x, previousPoints[0].y);

        previousPoints.slice(1).forEach(point => {
          ctx.lineTo(point.x, point.y);
        });

        ctx.strokeStyle = '#269b55';
        ctx.lineWidth = 9;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();
      }

      // Плавно прорисовываем текущий штрих
      const totalSegments = points.length - 1;
      const currentPosition = progress * totalSegments;
      const completedSegments = Math.floor(currentPosition);
      const segmentProgress = currentPosition - completedSegments;

      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);

      for (let i = 1; i <= completedSegments && i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y);
      }

      if (completedSegments < totalSegments) {
        const start = points[completedSegments];
        const end = points[completedSegments + 1];

        ctx.lineTo(
          start.x + (end.x - start.x) * segmentProgress,
          start.y + (end.y - start.y) * segmentProgress
        );
      }

      ctx.strokeStyle = '#269b55';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();

      progress += 0.008;

      if (progress < 1) {
        requestAnimationFrame(drawFrame);
      } else {
        strokeIndex++;
        setTimeout(animateStroke, 450);
      }
    }

    drawFrame();
  }

  animateStroke();
}

  // Проверка положения точки на траектории
function getPathProgress(point, stroke) {
  const points = stroke.points.map(getCanvasPoint);

  let bestDistance = Infinity;
  let bestProgress = 0;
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

// Последний участок круга доступен только
// когда ученик прошёл не менее 85% окружности
const progressDifference = progress - lastProgress;

// Не разрешаем перескакивать через большую часть круга
if (
  d < bestDistance &&
  progressDifference >= -0.02 &&
  progressDifference <= 0.08
) {
  bestDistance = d;
  bestProgress = progress;
}

    passedLength += lengths[i];
  }

  return {
    distance: bestDistance,
    progress: bestProgress
  };
}

  // Начальная отрисовка
  drawGuide();

  // Демонстрация только при первом знакомстве с буквой
  if (alphabetLesson.target.progress === 0) {
    animateLetterWriting();
  }

  canvas.onpointerdown = event => {
    if (completed || drawing || demonstrating) return;

    const stroke = letterData.strokes[currentStroke];
    const point = getPoint(event);
    const start = getCanvasPoint(stroke.points[0]);

    // Проверяем начало штриха
    if (distance(point, start) > size * tolerance) {
      return;
    }

    drawing = true;
    lastProgress = 0;
    maxProgress = 0;
    userPoints = [point];

    canvas.setPointerCapture(event.pointerId);

    drawGuide();
  };

  canvas.onpointermove = event => {
    if (!drawing || completed) return;

    const point = getPoint(event);
    const stroke = letterData.strokes[currentStroke];

    const result = getPathProgress(point, stroke);

    // Проверяем, не отклонился ли ученик от линии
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

    userPoints.push(point);

    drawGuide();
    drawUserLine();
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

  const letters = alphabetLesson.questions;
  const target = letters[
    alphabetLesson.current % letters.length
  ];

  alphabetLesson.target = target;
  alphabetLesson.selected = null;
  alphabetLesson.answered = false;
  alphabetLesson.isCorrect = false;

  // Один правильный и два случайных неправильных варианта
  const wrongOptions = letters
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