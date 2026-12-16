// ============ ALPHABET LESSON ENGINE ============

let alphabetLesson = {
  lives: 5,
  current: 0,
  total: 10,
  selected: null,
  questions: []
};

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

  letters.sort((a, b) => a.progress - b.progress);

  if (letters.length < 4) return;

  // Выбираем буквы для урока
  const selectedLetters = letters.slice(0, 5);

  alphabetLesson = {
    lives: 5,
    current: 0,
    total: 10,
    selected: null,
    questions: selectedLetters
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

  renderAlphabetQuestion();
  bindAlphabetLessonButtons();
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

  document.getElementById('alphabet-audio').onclick = () => {
    speak(alphabetLesson.target.ko);
  };

  document.getElementById('alphabet-skip').onclick = () => {
    nextAlphabetQuestion();
  };

  document.getElementById('alphabet-check').onclick = () => {
    checkAlphabetAnswer();
  };
}


// Проверка ответа
function checkAlphabetAnswer() {
  if (!alphabetLesson.selected) return;

  if (alphabetLesson.selected === alphabetLesson.target.id) {
    alphabetLesson.current++;
  } else {
    alphabetLesson.lives--;
  }

  if (alphabetLesson.lives <= 0) {
    closeAlphabetLesson();
    return;
  }

  if (alphabetLesson.current >= alphabetLesson.total) {
    closeAlphabetLesson();
    return;
  }

  renderAlphabetLesson();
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