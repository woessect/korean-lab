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

function getAlphabetSyllableRom(consonant, vowel) {
  const consonantRom = {
    c_g: 'g',
    c_n: 'n',
    c_d: 'd',
    c_r: 'r',
    c_m: 'm',
    c_b: 'b',
    c_s: 's',
    c_ng: '',
    c_j: 'j',
    c_h: 'h',
    c_k: 'k',
    c_t: 't',
    c_p: 'p',
    c_ch: 'ch',
    c_kk: 'kk',
    c_tt: 'tt',
    c_pp: 'pp',
    c_ss: 'ss',
    c_jj: 'jj'
  };

  return (consonantRom[consonant.id] ?? consonant.rom) + vowel.rom;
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

  // Разделяем простые согласные и простые гласные
// Сохраняем исходный порядок из ALPHABET_GROUPS

const simpleConsonants = supportedLetters.filter(letter =>
  ['c_g', 'c_n', 'c_d', 'c_r', 'c_m',
   'c_b', 'c_s', 'c_ng', 'c_j', 'c_h'].includes(letter.id)
);

const simpleVowels = supportedLetters.filter(letter =>
  letter.id.startsWith('v_') || letter.id.startsWith('d_')
);

// Определяем номер урока
const lessonNumber = Progress.getAlphabetLessonNumber();
const isReviewLesson = lessonNumber % 2 === 1;

console.log('Номер урока:', lessonNumber);
console.log('Это урок повторения:', isReviewLesson);

// Получаем все буквы алфавита
const allLetters = getAllAlphabetLetters();

// Разделяем согласные и гласные
const allConsonants = allLetters.filter(letter =>
  letter.id.startsWith('c_')
);

const allVowels = allLetters.filter(letter =>
  letter.id.startsWith('v_') || letter.id.startsWith('d_')
);

// Получаем ещё не изученные буквы
const newConsonants = allConsonants.filter(letter =>
  !Progress.hasKnownAlphabetLetter(letter.id)
);

const newVowels = allVowels.filter(letter =>
  !Progress.hasKnownAlphabetLetter(letter.id)
);

// Получаем уже знакомые буквы
const knownConsonants = allConsonants.filter(letter =>
  Progress.hasKnownAlphabetLetter(letter.id)
);

const knownVowels = allVowels.filter(letter =>
  Progress.hasKnownAlphabetLetter(letter.id)
);

// Выбираем знакомые буквы с учётом прогресса
function pickLettersByProgress(letters, count) {
  const available = [...letters];
  const selected = [];

  while (selected.length < count && available.length > 0) {
    const weighted = available.map(letter => {
      const progress = letter.progress;

      let weight;

      if (progress <= 30) {
        weight = 4;
      } else if (progress <= 60) {
        weight = 2;
      } else if (progress < 100) {
        weight = 1;
      } else {
        weight = 0.25;
      }

      return { letter, weight };
    });

    const totalWeight = weighted.reduce(
      (sum, item) => sum + item.weight,
      0
    );

    let random = Math.random() * totalWeight;

    const chosen = weighted.find(item => {
      random -= item.weight;
      return random <= 0;
    });

    if (!chosen) break;

    selected.push(chosen.letter);

    const index = available.findIndex(
      letter => letter.id === chosen.letter.id
    );

    available.splice(index, 1);
  }

  return selected;
}

// Определяем количество новых и повторяемых букв
let newCount = 0;
let reviewCount = 0;

// Урок повторения
if (isReviewLesson) {
  reviewCount = 6;
} else {
  // Первый урок — 6 новых букв.
  // Последующие — 4 новые и 2 на повторение.
  newCount = lessonNumber === 0 ? 6 : 4;
  reviewCount = lessonNumber === 0 ? 0 : 2;
}

// Если новые буквы закончились — урок становится повторением
const availableNewCount = newConsonants.length + newVowels.length;

if (!isReviewLesson && availableNewCount === 0) {
  newCount = 0;
  reviewCount = 6;
}

// Выбираем новые буквы
const selectedNewConsonants = newConsonants.slice(
  0,
  Math.ceil(newCount / 2)
);

const selectedNewVowels = newVowels.slice(
  0,
  Math.floor(newCount / 2)
);

// Выбираем знакомые буквы для повторения
const selectedKnownConsonants = pickLettersByProgress(
  knownConsonants,
  Math.ceil(reviewCount / 2)
);

const selectedKnownVowels = pickLettersByProgress(
  knownVowels,
  Math.floor(reviewCount / 2)
);

// Объединяем новые буквы и повторение
const lessonConsonants = [
  ...selectedNewConsonants,
  ...selectedKnownConsonants
];

const lessonVowels = [
  ...selectedNewVowels,
  ...selectedKnownVowels
];

// Чередуем согласные и гласные
let selectedLetters = [];

const max = Math.max(
  lessonConsonants.length,
  lessonVowels.length
);

for (let i = 0; i < max; i++) {
  if (lessonConsonants[i]) {
    selectedLetters.push(lessonConsonants[i]);
  }

  if (lessonVowels[i]) {
    selectedLetters.push(lessonVowels[i]);
  }
}

console.log('Буквы текущего урока:', selectedLetters);

// Формируем последовательность заданий
const tasks = [];

// Все доступные буквы без повторений
const availableLetters = [
  ...getKnownAlphabetLetters(),
  ...selectedLetters
].filter((letter, index, array) =>
  array.findIndex(item => item.id === letter.id) === index
);

// Новые буквы текущего урока
const newLetters = isReviewLesson
  ? []
  : selectedLetters.filter(letter =>
      !Progress.hasKnownAlphabetLetter(letter.id)
    );

// Получаем согласные и гласные
const consonants = availableLetters.filter(letter =>
  letter.id.startsWith('c_')
);

const vowels = availableLetters.filter(letter =>
  letter.id.startsWith('v_') || letter.id.startsWith('d_')
);

// Формируем все возможные слоги
const syllables = [];

consonants.forEach(consonant => {
  vowels.forEach(vowel => {
    const text = composeHangulSyllable(
      consonant.id,
      vowel.id
    );

    if (text) {
      syllables.push({
        consonant,
        vowel,
        text,
        rom: getAlphabetSyllableRom(consonant, vowel)
      });
    }
  });
});

// Сохраняем слоги
alphabetLesson.syllables = syllables;


// ------------------------------------
// Обязательные задания на новые буквы
// ------------------------------------

if (!isReviewLesson) {

  // Разбиваем новые буквы на пары
  const letterPairs = [];

  for (let i = 0; i < newLetters.length; i += 2) {
    letterPairs.push(newLetters.slice(i, i + 2));
  }

  letterPairs.forEach(pair => {

    // Сначала звук, затем обведение каждой буквы
    pair.forEach(letter => {
      tasks.push({
        type: 'sound',
        target: letter
      });

      tasks.push({
        type: 'trace',
        target: letter
      });
    });

    // После пары букв — сборка слога
    const consonant = pair.find(letter =>
      letter.id.startsWith('c_')
    );

    const vowel = pair.find(letter =>
      letter.id.startsWith('v_') || letter.id.startsWith('d_')
    );

    if (consonant && vowel) {
      const syllable = composeHangulSyllable(
        consonant.id,
        vowel.id
      );

      if (syllable) {
        tasks.push({
          type: 'build',
          target: {
            consonant,
            vowel,
            syllable
          }
        });
      }
    }
  });
}


// ------------------------------------
// Генерируем дополнительные задания
// ------------------------------------

// Выбор правильного символа
const chooseTasks = [...syllables]
  .sort(() => Math.random() - 0.5)
  .slice(0, 4)
  .map(item => ({
    type: 'choose',
    target: {
      text: item.text,
      rom: item.rom
    }
  }));

// Сборка слогов
const buildTasks = [...syllables]
  .sort(() => Math.random() - 0.5)
  .slice(0, 4)
  .map(item => ({
    type: 'build',
    target: {
      consonant: item.consonant,
      vowel: item.vowel,
      syllable: item.text
    }
  }));

// Аудирование
const listenTasks = [...syllables]
  .sort(() => Math.random() - 0.5)
  .slice(0, 4)
  .map(item => ({
    type: 'listen',
    target: {
      text: item.text,
      rom: item.rom
    }
  }));

// Сочетания из двух слогов для чтения
const readItems = [];

for (let i = 0; i < syllables.length; i++) {
  for (let j = 0; j < syllables.length; j++) {
    const first = syllables[i];
    const second = syllables[j];

    readItems.push({
      text: first.text + second.text,
      rom: first.rom + ' ' + second.rom
    });
  }
}

// Как это читается?
const readTasks = [...readItems]
  .sort(() => Math.random() - 0.5)
  .slice(0, 4)
  .map(item => ({
    type: 'read',
    target: item
  }));

// Найдите пары
const pairsTasks = syllables.length >= 4
  ? [{
      type: 'pairs',
      target: {
        syllables: [...syllables]
          .sort(() => Math.random() - 0.5)
          .slice(0, 4)
      }
    }]
  : [];


// ------------------------------------
// Задания для повторения
// ------------------------------------

const soundTasks = selectedLetters.map(letter => ({
  type: 'sound',
  target: letter
}));

const traceTasks = selectedLetters.map(letter => ({
  type: 'trace',
  target: letter
}));


// Все дополнительные задания
const mixedTasks = [
  ...soundTasks,
  ...traceTasks,
  ...chooseTasks,
  ...buildTasks,
  ...listenTasks,
  ...readTasks,
  ...pairsTasks
];


// ------------------------------------
// Собираем итоговый урок
// ------------------------------------

const lessonSize = isReviewLesson ? 20 : 25;

// Перемешиваем дополнительные задания
mixedTasks.sort(() => Math.random() - 0.5);

// Для нового урока первые задания уже обязательные.
// Для повторения сначала берём по одному заданию каждого типа.
if (isReviewLesson) {

  const requiredTypes = [
    'sound',
    'trace',
    'build',
    'choose',
    'listen',
    'read',
    'pairs'
  ];

  requiredTypes.forEach(type => {
    const index = mixedTasks.findIndex(task =>
      task.type === type
    );

    if (index !== -1) {
      tasks.push(mixedTasks.splice(index, 1)[0]);
    }
  });

} else {

  // В новом уроке обязательные sound, trace и build
  // уже находятся в tasks.
  // Добавляем по одному заданию остальных типов.
  const requiredTypes = [
    'choose',
    'listen',
    'read',
    'pairs'
  ];

  requiredTypes.forEach(type => {
    const index = mixedTasks.findIndex(task =>
      task.type === type
    );

    if (index !== -1) {
      tasks.push(mixedTasks.splice(index, 1)[0]);
    }
  });
}

// Перемешиваем оставшиеся задания
mixedTasks.sort(() => Math.random() - 0.5);

// Дополняем урок до нужного количества
tasks.push(
  ...mixedTasks.slice(0, Math.max(0, lessonSize - tasks.length))
);

// Итоговый список
const finalTasks = tasks.slice(0, lessonSize);

  // Настраиваем урок
  alphabetLesson = {
  lives: 5,
current: 0,
total: finalTasks.length,

// Время начала урока
startedAt: Date.now(),
  selected: null,
  questions: selectedLetters,
  availableLetters: availableLetters,
  tasks: finalTasks,
  syllables: syllables,
  readItems: readItems,

  newLetters: isReviewLesson ? [] : selectedLetters.filter(letter =>
    !Progress.hasKnownAlphabetLetter(letter.id)
  ),

  // Временная статистика освоения букв за урок
  letterStats: {},

  // Результат завершения урока
passed: false,

// Временная серия ответов внутри урока
correctAnswerStreak: Progress.getCorrectAnswerStreak(),
lessonHadMistake: false,

// Статистика текущего урока
correctAnswers: 0,
wrongAnswers: 0,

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

  // Распределение прогресса: первые два задания дают больший прирост
function getLessonProgress(step) {
  const total = alphabetLesson.total;

  if (step <= 0) return 0;
  if (step === 1) return 15;
  if (step === 2) return 30;

  return 30 + (step - 2) / (total - 2) * 70;
}

const progress = Math.round(
  getLessonProgress(alphabetLesson.current)
);

const previousProgress = Math.round(
  getLessonProgress(
    Math.max(0, alphabetLesson.current - 1)
  )
);

  screen.innerHTML = `
    <div class="alphabet-lesson">

      <header class="alphabet-lesson-header">

        <button class="alphabet-exit" id="alphabet-exit">
  ✕
</button>

<div class="alphabet-progress-wrapper">

  <div class="alphabet-correct-streak"
       id="alphabet-correct-streak"
       style="display:none;">
    ${Progress.getCorrectAnswerStreak()} ПРАВИЛЬНЫХ ОТВЕТОВ ПОДРЯД
  </div>

  <div class="alphabet-lesson-progress">
    <div class="alphabet-lesson-progress-fill"
         style="width:${previousProgress}%">
    </div>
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

    const progressFill = screen.querySelector(
  '.alphabet-lesson-progress-fill'
);

// Восстанавливаем уже достигнутый прогресс без повторной анимации
progressFill.style.transition = 'none';
progressFill.style.width = `${progress}%`;

requestAnimationFrame(() => {
  progressFill.style.transition =
    'width 0.8s cubic-bezier(0.22, 1, 0.36, 1)';
});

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
    case 'listen':
      renderAlphabetListenTask();
      break;
    case 'pairs':
      renderAlphabetPairsTask();
      break;
    case 'read':
      renderAlphabetReadTask();
      break;
    case 'pairs':
      renderAlphabetPairsTask();
      break;
  }
}

// Формирование корейского слога из согласной и гласной
function composeHangulSyllable(consonantId, vowelId) {
  const consonants = {
    c_g: 0,
    c_kk: 1,
    c_n: 2,
    c_d: 3,
    c_tt: 4,
    c_r: 5,
    c_m: 6,
    c_b: 7,
    c_pp: 8,
    c_s: 9,
    c_ss: 10,
    c_ng: 11,
    c_j: 12,
    c_jj: 13,
    c_ch: 14,
    c_k: 15,
    c_t: 16,
    c_p: 17,
    c_h: 18
  };

  const vowels = {
    v_a: 0,
    d_ae: 1,
    v_ya: 2,
    d_yae: 3,
    v_eo: 4,
    d_e: 5,
    v_yeo: 6,
    d_ye: 7,
    v_o: 8,
    d_wa: 9,
    d_wae: 10,
    d_oe: 11,
    v_yo: 12,
    v_u: 13,
    d_wo: 14,
    d_we: 15,
    d_wi: 16,
    v_yu: 17,
    v_eu: 18,
    d_ui: 19,
    v_i: 20
  };

  const initial = consonants[consonantId];
  const medial = vowels[vowelId];

  if (initial === undefined || medial === undefined) {
    return null;
  }

  return String.fromCharCode(
    0xAC00 + (initial * 21 + medial) * 28
  );
}

// Получаем все знакомые буквы для заданий
function getKnownAlphabetLetters() {
  const allIds = (window.ALPHABET_GROUPS || [])
    .flatMap(group => group.ids);

  return allIds
    .filter(id => Progress.hasKnownAlphabetLetter(id))
    .map(id => {
      const word = window.VOCABULARY[id];
      if (!word) return null;

      return {
        id,
        ko: word.ko,
        rom: word.rom || ''
      };
    })
    .filter(Boolean);
}

// Получаем все доступные буквы алфавита
function getAllAlphabetLetters() {
  const allIds = (window.ALPHABET_GROUPS || [])
    .flatMap(group => group.ids);

  return allIds
    .map(id => {
      const word = window.VOCABULARY[id];
      if (!word || !window.ALPHABET_STROKES?.[id]) return null;

      return {
        id,
        ko: word.ko,
        rom: word.rom || '',
        progress: Progress.getAlphabetProgress(id)
      };
    })
    .filter(Boolean);
}

// Формируем варианты корейских слогов
function generateKnownSyllables() {
  const letters = getKnownAlphabetLetters();

  const consonants = letters.filter(letter =>
    letter.id.startsWith('c_')
  );

  const vowels = letters.filter(letter =>
    letter.id.startsWith('v_') || letter.id.startsWith('d_')
  );

  const syllables = [];

  consonants.forEach(consonant => {
    vowels.forEach(vowel => {
      const syllable = composeHangulSyllable(
        consonant.id,
        vowel.id
      );

      if (syllable) {
        syllables.push({
          text: syllable,
          rom: consonant.rom + vowel.rom
        });
      }
    });
  });

  return syllables;
}

// Задание: выбрать правильный символ
function renderAlphabetChooseTask() {
  const question = document.querySelector('.alphabet-question');
  const target = alphabetLesson.tasks[alphabetLesson.current].target;

  alphabetLesson.target = target;
  alphabetLesson.selected = null;
  alphabetLesson.answered = false;
  alphabetLesson.isCorrect = false;

  // Получаем слоги, подготовленные для текущего урока
  const syllables = alphabetLesson.syllables || [];

  // Три неправильных варианта
  const wrongOptions = syllables
    .filter(item => item.text !== target.text)
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);

  // Четыре варианта ответа
  const options = [target, ...wrongOptions]
    .sort(() => Math.random() - 0.5);

  question.innerHTML = `
<h2>Выберите правильный символ для «${target.rom}»</h2>

    <div class="alphabet-choose-options">
      ${options.map((item, index) => `
        <button
          class="alphabet-choose-option"
          data-id="${item.text}">
          <span>${item.text}</span>
          <span class="alphabet-answer-number">
            ${index + 1}
          </span>
        </button>
      `).join('')}
    </div>
  `;

  // Выбор ответа
  question.querySelectorAll('.alphabet-choose-option')
    .forEach(button => {
      button.onclick = () => {
        if (alphabetLesson.answered) return;

        alphabetLesson.selected = button.dataset.id;

        question.querySelectorAll('.alphabet-choose-option')
          .forEach(item => item.classList.remove('selected'));

        button.classList.add('selected');

        document.getElementById('alphabet-check').disabled = false;
      };
    });

  document.getElementById('alphabet-check').disabled = true;
}

// Задание: Что вы услышали?
function renderAlphabetListenTask() {
  const question = document.querySelector('.alphabet-question');
  const target = alphabetLesson.tasks[alphabetLesson.current].target;

  alphabetLesson.target = target;
  alphabetLesson.selected = null;
  alphabetLesson.answered = false;
  alphabetLesson.isCorrect = false;

  const wrongOptions = alphabetLesson.syllables
    .filter(item => item.text !== target.text)
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);

  const options = [target, ...wrongOptions]
    .sort(() => Math.random() - 0.5);

  question.innerHTML = `
    <h2>Что вы услышали?</h2>

    <div class="alphabet-listen-prompt">
      <button class="alphabet-symbol-audio" id="alphabet-listen-audio">
        🔊
      </button>
    </div>

    <div class="alphabet-choose-options">
      ${options.map((item, index) => `
        <button
          class="alphabet-choose-option"
          data-id="${item.text}">
          <span>${item.text}</span>
          <span class="alphabet-answer-number">${index + 1}</span>
        </button>
      `).join('')}
    </div>
  `;

  document.getElementById('alphabet-listen-audio').onclick = () => {
    speak(target.text);
  };

  question.querySelectorAll('.alphabet-choose-option')
    .forEach(button => {
      button.onclick = () => {
        if (alphabetLesson.answered) return;

        alphabetLesson.selected = button.dataset.id;

        question.querySelectorAll('.alphabet-choose-option')
          .forEach(item => item.classList.remove('selected'));

        button.classList.add('selected');

        document.getElementById('alphabet-check').disabled = false;
      };
    });

  document.getElementById('alphabet-check').disabled = true;

  // Автоматическое воспроизведение
  console.log('Слог для озвучки:', target.text);
  console.log('Варианты ответа:', options.map(item => item.text));

  speak(target.text);
}

// Задание: Как это читается?
function renderAlphabetReadTask() {
  const question = document.querySelector('.alphabet-question');
  const target = alphabetLesson.tasks[alphabetLesson.current].target;

  alphabetLesson.target = target;
  alphabetLesson.selected = null;
  alphabetLesson.answered = false;
  alphabetLesson.isCorrect = false;

  const wrongOptions = alphabetLesson.readItems
    .filter(item => item.rom !== target.rom)
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);

  const options = [target, ...wrongOptions]
    .sort(() => Math.random() - 0.5);

  question.innerHTML = `
    <h2>Как это читается?</h2>

    <div class="alphabet-read-prompt">
      ${target.text}
    </div>

    <div class="alphabet-choose-options alphabet-read-options">
      ${options.map((item, index) => `
        <button
          class="alphabet-choose-option"
          data-id="${item.rom}">
          <span>${item.rom}</span>
          <span class="alphabet-answer-number">
            ${index + 1}
          </span>
        </button>
      `).join('')}
    </div>
  `;

  question.querySelectorAll('.alphabet-choose-option')
    .forEach(button => {
      button.onclick = () => {
        if (alphabetLesson.answered) return;

        alphabetLesson.selected = button.dataset.id;

        question.querySelectorAll('.alphabet-choose-option')
          .forEach(item => item.classList.remove('selected'));

        button.classList.add('selected');

        document.getElementById('alphabet-check').disabled = false;
      };
    });

  document.getElementById('alphabet-check').disabled = true;
}

function vowelPositionForBuild(target) {
  const horizontalVowels = [
    'v_eu', 'v_o', 'v_yo', 'v_u', 'v_yu'
  ];

  return horizontalVowels.includes(target.vowel.id)
    ? 'bottom'
    : 'right';
}

// Задание: собрать корейский слог
function renderAlphabetBuildTask() {
  const question = document.querySelector('.alphabet-question');
  const target = alphabetLesson.tasks[alphabetLesson.current].target;

  alphabetLesson.target = target;
  alphabetLesson.buildSelection = {
    consonant: null,
    vowel: null
  };
  alphabetLesson.selected = null;
  alphabetLesson.answered = false;
  alphabetLesson.isCorrect = false;

  const availableLetters = alphabetLesson.availableLetters ||
    alphabetLesson.questions;

  const consonants = availableLetters.filter(letter =>
    letter.id.startsWith('c_')
  );

  const vowels = availableLetters.filter(letter =>
  letter.id.startsWith('v_') || letter.id.startsWith('d_')
  );

  // Две случайные неправильные согласные
  const wrongConsonants = consonants
    .filter(letter => letter.id !== target.consonant.id)
    .sort(() => Math.random() - 0.5)
    .slice(0, 2);

  // Две случайные неправильные гласные
  const wrongVowels = vowels
    .filter(letter => letter.id !== target.vowel.id)
    .sort(() => Math.random() - 0.5)
    .slice(0, 2);

  // По три варианта в каждой группе
  const consonantOptions = [
    target.consonant,
    ...wrongConsonants
  ].sort(() => Math.random() - 0.5);

  const vowelOptions = [
    target.vowel,
    ...wrongVowels
  ].sort(() => Math.random() - 0.5);

  // Определяем расположение гласной
  const horizontalVowels = [
    'v_eu', 'v_o', 'v_yo', 'v_u', 'v_yu'
  ];

  const isDiphthong = target.vowel.id.startsWith('d_');

const rightDiphthongs = ['d_ye', 'd_yae', 'd_e', 'd_ae'];

const vowelPosition = isDiphthong
  ? rightDiphthongs.includes(target.vowel.id)
    ? 'right'
    : 'diphthong'
  : horizontalVowels.includes(target.vowel.id)
    ? 'bottom'
    : 'right';

  question.innerHTML = `
    <h2>Соберите символ</h2>

    <div class="alphabet-build-prompt">
      <button class="alphabet-build-audio" id="alphabet-build-audio">
        🔊
      </button>
      <span>${getAlphabetSyllableRom(target.consonant, target.vowel)}</span>
    </div>

    <div class="alphabet-build-area">
      <div class="alphabet-build-character ${vowelPosition}">
        <div class="alphabet-build-slot" id="build-consonant"> </div>
        <div class="alphabet-build-slot" id="build-vowel"> </div>
      </div>
    </div>

    <div class="alphabet-build-choices">
      <div class="alphabet-build-options">
        ${consonantOptions.map((letter, index) => `
          <button
            class="alphabet-build-option alphabet-answer"
            data-id="${letter.id}"
            data-type="consonant">
            <span class="alphabet-answer-number">${index + 1}</span>
            <span>${letter.ko}</span>
          </button>
        `).join('')}
      </div>

      <div class="alphabet-build-options">
        ${vowelOptions.map((letter, index) => `
          <button
            class="alphabet-build-option alphabet-answer"
            data-id="${letter.id}"
            data-type="vowel">
            <span class="alphabet-answer-number">${index + 4}</span>
            <span>${letter.ko}</span>
          </button>
        `).join('')}
      </div>
    </div>
  `;

  // Озвучивание слога
  document.getElementById('alphabet-build-audio').onclick = () => {
    speak(target.syllable);
  };

  // Выбор букв
  question.querySelectorAll('.alphabet-build-option').forEach(button => {
    button.onclick = () => {
      if (alphabetLesson.answered) return;

      const id = button.dataset.id;
      const type = button.dataset.type;

      alphabetLesson.buildSelection[type] = id;

      question.querySelectorAll(
        `.alphabet-build-option[data-type="${type}"]`
      ).forEach(item => {
        item.classList.remove('selected');
      });

      button.classList.add('selected');

      const letter = availableLetters.find(item =>
        item.id === id
      );

      document.getElementById(
        type === 'consonant'
          ? 'build-consonant'
          : 'build-vowel'
      ).textContent = letter.ko;

      const { consonant, vowel } = alphabetLesson.buildSelection;

      alphabetLesson.selected =
        consonant && vowel
          ? `${consonant}|${vowel}`
          : null;

      document.getElementById('alphabet-check').disabled =
        !(consonant && vowel);
    };
  });

  document.getElementById('alphabet-check').disabled = true;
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
  console.log('INIT TRACING ВЫЗВАНА');
  console.log('INIT TRACING ВЫЗВАНА', letterData);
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

  // Режим дорисовывания
  let isCompletionMode = false;
  let missingStrokeIndices = [];
  let completedMissingStrokes = [];

  // Попытки написания буквы
  let attemptsLeft = 3;
  let failedAttempts = 0;

  // Обработка неудачной попытки написания
function failTracingAttempt() {
  failedAttempts++;
  attemptsLeft--;

  // Сбрасываем всю букву, а не только текущий штрих
  // В обычном режиме начинаем букву заново.
// В режиме дорисовывания остаёмся на текущем пропущенном штрихе.
if (!isCompletionMode) {
  currentStroke = 0;
}
  drawing = false;
  userPoints = [];
  lastProgress = 0;
  maxProgress = 0;

  drawGuide();

  // Три попытки закончились
  if (attemptsLeft <= 0) {
    completed = true;
    alphabetLesson.selected = '__tracing_failed__';
    alphabetLesson.tracingAttemptsUsed = 3;

    // Передаём управление общей проверке задания
    checkAlphabetAnswer();
  }
}

  const tolerance = 0.075;

  const drawingProgress =
  Number(Progress.getAlphabetDrawingProgress(alphabetLesson.target.id)) || 0;

  // Режим ведения кружка
const guidedMode = drawingProgress <= 40;
const showStartMarker = drawingProgress <= 60;

// Случайное задание на дорисовывание
if (letterData.strokes.length > 1) {

  // Прогресс 41–60%: один пропущенный штрих
  if (
    drawingProgress >= 41 &&
    drawingProgress <= 60 &&
    Math.random() < 0.20
  ) {
    isCompletionMode = true;

    const indices = letterData.strokes.map((_, index) => index);
    const randomIndex = Math.floor(Math.random() * indices.length);

    missingStrokeIndices = [indices[randomIndex]];
  }

  // Прогресс 61–80%: один или два пропущенных штриха
  else if (
    drawingProgress >= 61 &&
    drawingProgress <= 80 &&
    Math.random() < 0.25
  ) {
    isCompletionMode = true;

    const indices = letterData.strokes.map((_, index) => index);
    indices.sort(() => Math.random() - 0.5);

    const maxMissingCount = Math.min(2, letterData.strokes.length - 1);

    const missingCount = maxMissingCount === 1
      ? 1
      : (Math.random() < 0.5 ? 1 : 2);

    missingStrokeIndices = indices
      .slice(0, missingCount)
      .sort((a, b) => a - b);
  }

  if (isCompletionMode) {
    currentStroke = missingStrokeIndices[0];

    console.log('Включён режим дорисовывания');
    console.log('Пропущенные штрихи:', missingStrokeIndices);
  }
}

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

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

// Отрисовка буквы и выполненных штрихов
function drawGuide() {
  ctx.clearRect(0, 0, size, size);

  const progress = drawingProgress;

 // Режим дорисовывания нескольких штрихов
if (isCompletionMode) {
  console.log(
    'РЕЖИМ ДОРИСОВЫВАНИЯ',
    missingStrokeIndices,
    letterData.strokes.length
  );

  letterData.strokes.forEach((stroke, index) => {

    // Рисуем все штрихи, которые не нужно дорисовывать
    if (!missingStrokeIndices.includes(index)) {
      const points = stroke.points.map(getCanvasPoint);

      ctx.beginPath();

      points.forEach((point, i) => {
        if (i === 0) {
          ctx.moveTo(point.x, point.y);
        } else {
          ctx.lineTo(point.x, point.y);
        }
      });

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
  });

  // Показываем все дорисованные учеником штрихи
completedMissingStrokes.forEach(strokePoints => {
  if (strokePoints.length >= 2) {
    ctx.beginPath();

    ctx.moveTo(
      strokePoints[0].x,
      strokePoints[0].y
    );

    strokePoints.slice(1).forEach(point => {
      ctx.lineTo(point.x, point.y);
    });

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
});

  drawUserLine();
  return;
}

  // Уровни подсказок
  const showFullContour = progress <= 20;
  const showCurrentContour = progress > 20 && progress <= 40;
  const showDashedGuide = progress > 40 && progress <= 60;
  const showOutline = progress > 60 && progress <= 80;
  const showArrows = progress <= 60;

  // Четвёртый уровень: контур буквы без подсказок
if (progress > 60 && progress <= 80) {

  // Показываем серый контур всей буквы
  letterData.strokes.forEach(stroke => {
    const points = stroke.points.map(getCanvasPoint);

    ctx.beginPath();

    points.forEach((point, i) => {
      if (i === 0) {
        ctx.moveTo(point.x, point.y);
      } else {
        ctx.lineTo(point.x, point.y);
      }
    });

    ctx.strokeStyle = 'rgba(128, 128, 128, 0.35)';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  });

  // Показываем самостоятельно нарисованные штрихи
  letterData.strokes.forEach((stroke, index) => {
    if (index >= currentStroke) return;

    const points = stroke.points.map(getCanvasPoint);

    ctx.beginPath();

    points.forEach((point, i) => {
      if (i === 0) {
        ctx.moveTo(point.x, point.y);
      } else {
        ctx.lineTo(point.x, point.y);
      }
    });

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  });

  drawUserLine();
  return;
}

// Пятый уровень: самостоятельное написание без подсказок
if (progress > 80) {

  // Показываем уже завершённые штрихи
  letterData.strokes.forEach((stroke, index) => {
    if (index >= currentStroke) return;

    const points = stroke.points.map(getCanvasPoint);

    ctx.beginPath();

    points.forEach((point, i) => {
      if (i === 0) {
        ctx.moveTo(point.x, point.y);
      } else {
        ctx.lineTo(point.x, point.y);
      }
    });

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  });

  drawUserLine();
  return;
}

  letterData.strokes.forEach((stroke, index) => {

if (index < currentStroke) {
  ctx.strokeStyle = '#ffffff';
}

    // Первый уровень: вся буква
    else if (showFullContour) {
      ctx.strokeStyle = index === currentStroke
        ? 'rgba(128, 128, 128, 0.45)'
        : 'rgba(128, 128, 128, 0.18)';
    }

    // Второй уровень: только текущий штрих
    else if (showCurrentContour && index === currentStroke) {
      ctx.strokeStyle = 'rgba(128, 128, 128, 0.45)';
    }

    // Четвёртый уровень: контур всей буквы
    else if (showOutline) {
      ctx.strokeStyle = 'rgba(128, 128, 128, 0.35)';
    }

    // Третий уровень: пунктирная траектория всей буквы
    else if (showDashedGuide) {
      ctx.strokeStyle = 'rgba(128, 128, 128, 0.45)';
      ctx.setLineDash([6, 8]);
    }

    // На остальных уровнях фоновые контуры скрыты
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
    ctx.setLineDash([]);
  });

  // Подсказки направления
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

  // Пунктир показываем только на первых трёх уровнях
  if (drawingProgress <= 60) {
  ctx.strokeStyle = '#4385d7';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.setLineDash([7, 7]);
  ctx.stroke();

  ctx.setLineDash([]);
  }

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

// Маркер начала штриха на первых трёх уровнях
if (drawingProgress <= 60) {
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
  if (showStartMarker) {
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
  failTracingAttempt();
  return;
  }

  // Проверяем направление движения
  if (result.progress < maxProgress - 0.04) {
  failTracingAttempt();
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
    failTracingAttempt();
    return;
    }

    // Штрих выполнен
    if (!isCompletionMode) {
    currentStroke++;
  }

  // Сохраняем дорисованный штрих
if (isCompletionMode && userPoints.length >= 2) {
  completedMissingStrokes.push(
    userPoints.map(point => ({
      x: point.x,
      y: point.y
    }))
  );

  // Ищем следующий пропущенный штрих
  const nextMissingStroke = missingStrokeIndices.find(
    index => index > currentStroke
  );

  if (nextMissingStroke !== undefined) {
  currentStroke = nextMissingStroke;

  // Подготавливаемся к следующему штриху
  lastProgress = 0;
  maxProgress = 0;
  } else {
    // Все пропущенные штрихи дорисованы
    completed = true;

    alphabetLesson.tracingAttemptsUsed = failedAttempts + 1;
    alphabetLesson.selected = alphabetLesson.target.id;

    const checkButton = document.getElementById('alphabet-check');
    if (checkButton) checkButton.disabled = false;
  }
}

userPoints = [];

if (!isCompletionMode && currentStroke >= letterData.strokes.length) {
  completed = true;

  // Сохраняем количество использованных попыток
  alphabetLesson.tracingAttemptsUsed = failedAttempts + 1;

  alphabetLesson.selected = alphabetLesson.target.id;

  const checkButton = document.getElementById('alphabet-check');
  if (checkButton) checkButton.disabled = false;
}

    drawGuide();
  };

  canvas.onpointercancel = () => {
  drawing = false;
  userPoints = [];
  drawGuide();
  };
}

// ============ ОЗВУЧКА СОГЛАСНЫХ АЛФАВИТА ============
function speakAlphabetTarget(ko) {
  const consonantSounds = {
    'ㄱ': '그',
    'ㄴ': '느',
    'ㄷ': '드',
    'ㄹ': '르',
    'ㅁ': '므',
    'ㅂ': '브',
    'ㅅ': '스',
    'ㅇ': '',
    'ㅈ': '즈',
    'ㅊ': '츠',
    'ㅋ': '크',
    'ㅌ': '트',
    'ㅍ': '프',
    'ㅎ': '흐',
    'ㄲ': '끄',
    'ㄸ': '뜨',
    'ㅃ': '쁘',
    'ㅆ': '쓰',
    'ㅉ': '쯔'
  };

  const text = consonantSounds[ko] ?? ko;

  if (text) speak(text);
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
  speakAlphabetTarget(target.ko);
  };

  // Автоматическое воспроизведение
  speakAlphabetTarget(target.ko);
}


// Кнопки урока
function bindAlphabetLessonButtons() {
  document.getElementById('alphabet-exit').onclick = () => {
    closeAlphabetLesson();
  };

  const audioButton = document.getElementById('alphabet-audio');

  if (audioButton) {
    audioButton.onclick = () => {
      speakAlphabetTarget(alphabetLesson.target.ko);
    };
  }

  document.getElementById('alphabet-skip').onclick = () => {
    nextAlphabetQuestion();
  };

  document.getElementById('alphabet-check').onclick = () => {
    checkAlphabetAnswer();
  };
}

// Учитываем результат ответа по каждой букве
function recordAlphabetAnswer(letterIds, correct) {
  if (!Array.isArray(letterIds)) {
    letterIds = [letterIds];
  }

  letterIds = [...new Set(letterIds.filter(Boolean))];

  letterIds.forEach(id => {
    if (!alphabetLesson.letterStats[id]) {
      alphabetLesson.letterStats[id] = {
        correct: 0,
        wrong: 0
      };
    }

    if (correct) {
      alphabetLesson.letterStats[id].correct++;
    } else {
      alphabetLesson.letterStats[id].wrong++;
    }
  });
}

function checkAlphabetAnswer() {
  if (!alphabetLesson.selected || alphabetLesson.answered) return;

  alphabetLesson.answered = true;

  const type = getAlphabetTaskType();
  const target = alphabetLesson.target;

if (type === 'build') {
  const correctAnswer =
    `${target.consonant.id}|${target.vowel.id}`;

  alphabetLesson.isCorrect =
    alphabetLesson.selected === correctAnswer;

    } else if (type === 'listen') {
  alphabetLesson.isCorrect =
    alphabetLesson.selected === target.text;

    } else if (type === 'read') {
  alphabetLesson.isCorrect =
    alphabetLesson.selected === target.rom;

} else if (type === 'choose') {
  alphabetLesson.isCorrect =
    alphabetLesson.selected === target.text;

} else {
    alphabetLesson.isCorrect =
      alphabetLesson.selected === target.id;
  }

  // Определяем буквы, участвующие в задании
let letterIds = [];

if (type === 'build') {
  letterIds = [
    target.consonant.id,
    target.vowel.id
  ];

} else if (
  type === 'sound' ||
  type === 'trace'
) {
  letterIds = [target.id];

} else if (
  type === 'choose' ||
  type === 'listen'
) {
  const syllable = alphabetLesson.syllables.find(
    item => item.text === target.text
  );

  if (syllable) {
    letterIds = [
      syllable.consonant.id,
      syllable.vowel.id
    ];
  }

} else if (type === 'read') {
  const characters = [...target.text];

  characters.forEach(character => {
    const syllable = alphabetLesson.syllables.find(
      item => item.text === character
    );

    if (syllable) {
      letterIds.push(
        syllable.consonant.id,
        syllable.vowel.id
      );
    }
  });
}

// Записываем результат по участвующим буквам
recordAlphabetAnswer(letterIds, alphabetLesson.isCorrect);

// Временно считаем серию и результаты ответов внутри урока
if (alphabetLesson.isCorrect) {
  alphabetLesson.correctAnswerStreak++;
  alphabetLesson.correctAnswers++;
} else {
  alphabetLesson.correctAnswerStreak = 0;
  alphabetLesson.lessonHadMistake = true;
  alphabetLesson.wrongAnswers++;
}

// Обновляем отображение серии и анимацию прогресса
const streakLabel = document.getElementById('alphabet-correct-streak');
const streak = alphabetLesson.correctAnswerStreak;

const progress = document.querySelector('.alphabet-lesson-progress');
const fill = document.querySelector('.alphabet-lesson-progress-fill');

if (progress && fill) {
  const total = alphabetLesson.total;

  const getProgress = step => {
    if (step <= 0) return 0;
    if (step === 1) return 15;
    if (step === 2) return 30;

    return 30 + (step - 2) / (total - 2) * 70;
  };

  // Текущий и следующий уровни заполнения
  const startProgress =
    getProgress(alphabetLesson.current);

  const targetProgress =
    getProgress(alphabetLesson.current + 1);

  // Сначала устанавливаем начальное положение без анимации
  fill.style.transition = 'none';
  fill.style.width = `${startProgress}%`;

  // Показываем серию только после двух правильных ответов
  const showStreak =
    alphabetLesson.isCorrect &&
    streak >= 2 &&
    alphabetLesson.current >= 1;

  if (streakLabel) {
    if (showStreak) {
      streakLabel.textContent =
        `${streak} ВЕРНЫХ ОТВЕТОВ ПОДРЯД`;

      streakLabel.style.display = 'block';
      streakLabel.style.visibility = 'hidden';
      streakLabel.style.opacity = '0';
      streakLabel.style.transition = 'none';

      const trackWidth = progress.offsetWidth;
      const labelWidth = streakLabel.offsetWidth;

      const getCenter = percent => {
  const center = trackWidth * (percent / 100) / 2;

  return Math.max(
    labelWidth / 2,
    Math.min(center, trackWidth - labelWidth / 2)
  );
};

      streakLabel.style.left =
        `${getCenter(startProgress)}px`;

      // Запускаем анимацию одновременно с полосой
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          fill.style.transition =
            'width 0.8s cubic-bezier(0.22, 1, 0.36, 1)';

          streakLabel.style.transition =
            'left 0.8s cubic-bezier(0.22, 1, 0.36, 1)';
          streakLabel.style.visibility = 'visible';
          streakLabel.style.opacity = '1';

          fill.style.width = `${targetProgress}%`;

          streakLabel.style.left =
            `${getCenter(targetProgress)}px`;
        });
      });

    } else {
      streakLabel.style.display = 'none';

      requestAnimationFrame(() => {
        fill.style.transition =
          'width 0.8s cubic-bezier(0.22, 1, 0.36, 1)';

        fill.style.width = `${targetProgress}%`;
      });
    }
  }
}

// Обновляем скрытый прогресс написания буквы
if (type === 'trace') {
  const currentProgress =
    Progress.getAlphabetDrawingProgress(target.id);

  let change = -3;

  if (alphabetLesson.isCorrect) {
    const attempts = alphabetLesson.tracingAttemptsUsed || 1;

    if (attempts === 1) change = 5;
    else if (attempts === 2) change = 3;
    else change = 1;
  }

  Progress.setAlphabetDrawingProgress(
    target.id,
    currentProgress + change
  );
}

if (!alphabetLesson.isCorrect) {
  alphabetLesson.lives--;
}

renderAlphabetFeedback();

}

function renderAlphabetFeedback() {
  const footer = document.querySelector('.alphabet-lesson-footer');
  const correct = alphabetLesson.isCorrect;
  const target = alphabetLesson.target;
  const type = getAlphabetTaskType();

if (type === 'build') {
  if (correct) {
    const character = document.querySelector(
      '.alphabet-build-character'
    );

    const consonantSlot = document.getElementById('build-consonant');
    const vowelSlot = document.getElementById('build-vowel');

    character?.classList.add('correct');

    consonantSlot?.classList.add('build-letter-joined');
    vowelSlot?.classList.add('build-letter-joined');
  }
} else if (type === 'choose' || type === 'listen' || type === 'read') {
  const options = document.querySelectorAll('.alphabet-choose-option');

  // Запрещаем менять ответ после проверки
  options.forEach(button => {
    button.disabled = true;
  });

  // Находим выбранную и правильную карточки
  const selectedButton = document.querySelector(
    `.alphabet-choose-option[data-id="${alphabetLesson.selected}"]`
  );

  const correctButton = document.querySelector(
    `.alphabet-choose-option[data-id="${target.text}"]`
  );

  if (correct) {
    selectedButton?.classList.add('correct');
} else {
  selectedButton?.classList.add('wrong');
}

} else {
  const options = document.querySelectorAll('.alphabet-answer');

  options.forEach(button => {
    button.disabled = true;
  });

  const selectedButton = document.querySelector(
    `.alphabet-answer[data-id="${alphabetLesson.selected}"]`
  );

  if (correct) {
    selectedButton?.classList.add('correct');
  } else {
    selectedButton?.classList.add('wrong');
  }
}

const correctAnswer = type === 'build'
  ? `${target.syllable} (${getAlphabetSyllableRom(target.consonant, target.vowel)})`
  : type === 'choose' || type === 'listen'
    ? target.text
    : type === 'read'
      ? target.rom
      : target.rom;

    // Показываем результат сборки
if (type === 'build') {
  const question = document.querySelector('.alphabet-question');
  const area = question.querySelector('.alphabet-build-area');

  if (correct) {
    area.innerHTML = `
      <div class="alphabet-build-character ${vowelPositionForBuild(target)} correct">
        <div class="alphabet-build-completed">
          ${target.syllable}
        </div>
      </div>
    `;
  } else {
    const consonantId = alphabetLesson.buildSelection.consonant;
    const vowelId = alphabetLesson.buildSelection.vowel;

    const consonant = alphabetLesson.questions.find(
      letter => letter.id === consonantId
    );

    const vowel = alphabetLesson.questions.find(
      letter => letter.id === vowelId
    );

    area.innerHTML = `
      <div class="alphabet-build-character ${vowelPositionForBuild(target)} build-wrong">
        <div class="alphabet-build-slot build-bounce-left">
          ${consonant ? consonant.ko : ''}
        </div>
        <div class="alphabet-build-slot build-bounce-right">
          ${vowel ? vowel.ko : ''}
        </div>
      </div>
    `;
  }

  question.querySelectorAll('.alphabet-build-option').forEach(button => {
    button.disabled = true;
  });
}

  footer.innerHTML = `
    <div class="alphabet-feedback ${
      correct ? 'feedback-correct' : 'feedback-wrong'
    }">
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
                ${correctAnswer}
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
    const streakLabel = document.getElementById('alphabet-correct-streak');

    if (streakLabel) {
      streakLabel.style.display = 'none';
    }

    if (alphabetLesson.lives <= 0) {
      closeAlphabetLesson();
      return;
    }

    nextAlphabetQuestion();
  };
}

// Следующее задание
function nextAlphabetQuestion() {
    // Отмечаем, что ученик перешёл к следующему заданию
  alphabetLesson.completedAtLeastOne = true;
  alphabetLesson.current++;

  if (alphabetLesson.current >= alphabetLesson.total) {

    // Урок успешно завершён
    alphabetLesson.passed = true;

    // Рассчитываем время прохождения урока
alphabetLesson.duration = Math.floor(
  (Date.now() - alphabetLesson.startedAt) / 1000
);

    // Сохраняем серию только после успешного завершения урока
Progress.setCorrectAnswerStreak(
  alphabetLesson.correctAnswerStreak
);

    // Отмечаем все буквы текущего урока как знакомые
alphabetLesson.questions.forEach(letter => {
  Progress.markAlphabetLetterKnown(letter.id);
});

    // Сохраняем прогресс каждой буквы
    Object.entries(alphabetLesson.letterStats).forEach(
      ([id, stats]) => {

        const total = stats.correct + stats.wrong;

        if (total === 0) return;

        // Максимальный прирост за урок — 5%
        const increase = (stats.correct / total) * 5;

        const currentProgress = Progress.getAlphabetProgress(id);

        Progress.setAlphabetProgress(
          id,
          Math.min(100, currentProgress + increase)
        );
      }
    );

    // Записываем завершённое занятие в общую статистику
window.recordSessionStats(
  'alphabet',
  alphabetLesson.correctAnswers,
  alphabetLesson.correctAnswers + alphabetLesson.wrongAnswers
);

Progress.completeAlphabetLesson();

// Формируем результаты завершённого урока
const totalAnswers =
  alphabetLesson.correctAnswers + alphabetLesson.wrongAnswers;

const lessonResult = {
  correct: alphabetLesson.correctAnswers,
  total: totalAnswers,
  percentage: totalAnswers > 0
    ? Math.round((alphabetLesson.correctAnswers / totalAnswers) * 100)
    : 100,
  duration: alphabetLesson.duration,
  perfect: !alphabetLesson.lessonHadMistake,
  xp: 0
};

// Начисляем опыт за завершённый урок
const baseXP = 10;
const perfectBonus = alphabetLesson.lessonHadMistake
  ? 0
  : Math.round(baseXP * 0.25);

lessonResult.xp = baseXP + perfectBonus;

Progress.addXP(lessonResult.xp);

// Сохраняем результат для экрана завершения
alphabetLesson.result = lessonResult;

showAlphabetCompletion();
return;

  }

  renderAlphabetLesson();
}

// Переход к экрану завершения урока
function showAlphabetCompletion() {
  const screen = document.getElementById('alphabet-lesson-screen');

  if (!screen || !alphabetLesson.result) return;

  const result = alphabetLesson.result;

  const perfectMessages = [
    {
      title: 'Идеальный урок!',
      subtitle: 'Ни одной ошибки! Вы проделали потрясающую работу!'
    },
    {
      title: 'Безупречно!',
      subtitle: 'Ваша внимательность и старания принесли отличный результат!'
    },
    {
      title: 'Просто великолепно!',
      subtitle: 'Вы справились со всеми заданиями без единой ошибки!'
    }
  ];

  const completeMessages = [
    {
      title: 'Отличная работа!',
      subtitle: 'Каждый пройденный урок делает вас сильнее.'
    },
    {
      title: 'Вы молодец!',
      subtitle: 'Не всё получилось с первого раза? Ничего страшного!'
    },
    {
      title: 'Ещё один шаг вперёд!',
      subtitle: 'Именно так и строится настоящее мастерство.'
    },
    {
      title: 'Так держать!',
      subtitle: 'Вы становитесь ближе к своей цели с каждым занятием.'
    },
    {
      title: 'Прекрасный прогресс!',
      subtitle: 'Ошибки помогают нам учиться и становиться лучше.'
    },
    {
      title: 'Вы справились!',
      subtitle: 'Главное — не останавливаться на достигнутом!'
    }
  ];

  const messages = result.perfect
    ? perfectMessages
    : completeMessages;

  const message = messages[
    Math.floor(Math.random() * messages.length)
  ];

  screen.innerHTML = `
    <div class="alphabet-completion-screen ${result.perfect ? 'is-perfect' : 'is-complete'}">

      ${result.perfect ? `
        <img
          src="images/byeori-perfect.webp.png"
          class="byeori-image byeori-perfect"
          alt="별이 радуется завершению урока"
        >
      ` : ''}

      <h1>${message.title}</h1>

      <p>${message.subtitle}</p>

      <div class="alphabet-completion-preview">
        <div class="completion-preview-value">
          ${result.percentage}%
        </div>
        <div class="completion-preview-label">
          Точность ответов
        </div>
      </div>

      <button class="btn alphabet-completion-next">
        Посмотреть результаты
      </button>

    </div>
  `;

  screen.querySelector('.alphabet-completion-next').onclick = () => {
    showAlphabetResults();
  };
}

// Экран подробных результатов
function showAlphabetResults() {
  const screen = document.getElementById('alphabet-lesson-screen');

  if (!screen || !alphabetLesson.result) return;

  const result = alphabetLesson.result;

  const minutes = Math.floor(result.duration / 60);
  const seconds = result.duration % 60;

  screen.innerHTML = `
    <div class="alphabet-results-screen">

      <h1>Ваш результат</h1>

      <p class="alphabet-results-subtitle">
        Посмотрите, чего вы достигли в этом занятии!
      </p>

      <div class="alphabet-results-grid">

        <div class="alphabet-result-card xp">
          <div class="alphabet-result-icon">⭐</div>
          <div class="alphabet-result-value">
            +${result.xp}
          </div>
          <div class="alphabet-result-label">
            Получено XP
          </div>
        </div>

        <div class="alphabet-result-card time">
          <div class="alphabet-result-icon">⏱️</div>
          <div class="alphabet-result-value">
            ${minutes}:${String(seconds).padStart(2, '0')}
          </div>
          <div class="alphabet-result-label">
            Время занятия
          </div>
        </div>

        <div class="alphabet-result-card accuracy">
          <div class="alphabet-result-icon">🎯</div>
          <div class="alphabet-result-value">
            ${result.percentage}%
          </div>
          <div class="alphabet-result-label">
            Точность
          </div>
        </div>

        <div class="alphabet-result-card answers">
          <div class="alphabet-result-icon">✓</div>
          <div class="alphabet-result-value">
            ${result.correct} / ${result.total}
          </div>
          <div class="alphabet-result-label">
            Правильных ответов
          </div>
        </div>

      </div>

      <button class="btn alphabet-results-claim">
        Забрать опыт
      </button>

    </div>
  `;

  screen.querySelector('.alphabet-results-claim').onclick = () => {
    closeAlphabetLesson(true);
  };
}

// Закрытие урока
function closeAlphabetLesson(force = false) {

  // Если задание уже выполнено, но урок ещё не завершён
  if (
    !force &&
    alphabetLesson.completedAtLeastOne &&
    !alphabetLesson.passed
  ) {
    const overlay = document.createElement('div');
    overlay.className = 'lesson-exit-overlay';

    overlay.innerHTML = `
  <div class="lesson-exit-modal">
    <h2>Постойте! Куда же вы?</h2>

    <img
  src="images/byeori-sad.png"
  class="byeori-image byeori-sad"
  alt="Грустный 별이"
>

    <p>
      Если вы закончите урок сейчас, результат этого занятия не сохранится.
    </p>
        <div class="lesson-exit-actions">
          <button class="btn lesson-exit-continue">
            Продолжить обучение
          </button>
          <button class="btn lesson-exit-confirm">
            Выйти
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    const screen = document.getElementById('alphabet-lesson-screen');

console.log(
  'Экран тренажёра:',
  screen ? getComputedStyle(screen).zIndex : 'не найден'
);

console.log(
  'Родитель экрана:',
  screen?.parentElement,
  screen ? getComputedStyle(screen.parentElement).zIndex : 'не найден'
);

console.log(
  'Overlay выше экрана:',
  overlay.compareDocumentPosition(screen) & Node.DOCUMENT_POSITION_FOLLOWING
);

    console.log('HTML окна:', overlay.innerHTML);
console.log('Модальное окно найдено:', !!overlay.querySelector('.lesson-exit-modal'));
console.log('Цвет фона:', getComputedStyle(overlay).backgroundColor);

    console.log('Модальное окно добавлено:', overlay);
    console.log('Overlay на странице:', document.querySelectorAll('.lesson-exit-overlay').length);
    console.log('Z-index overlay:', getComputedStyle(overlay).zIndex);
    console.log('Положение overlay:', getComputedStyle(overlay).position);
    console.log('Видимость overlay:', getComputedStyle(overlay).display);
    console.log('Размер overlay:', overlay.getBoundingClientRect());

    overlay.querySelector('.lesson-exit-continue').onclick = () => {
      overlay.remove();
    };

    overlay.querySelector('.lesson-exit-confirm').onclick = () => {
      overlay.remove();
      closeAlphabetLesson(true);
    };

    return;
  }

  const screen = document.getElementById('alphabet-lesson-screen');

  if (screen) screen.remove();

  viewAlphabetPage();
}

// Задание: найти пары
function renderAlphabetPairsTask() {
  const question = document.querySelector('.alphabet-question');
  const target = alphabetLesson.tasks[alphabetLesson.current].target;

  alphabetLesson.target = target;
  alphabetLesson.answered = false;

  const pairs = target.syllables;

  const leftItems = pairs.map((item, index) => ({
    id: index,
    value: item.text
  })).sort(() => Math.random() - 0.5);

  const rightItems = pairs.map((item, index) => ({
    id: index,
    value: item.rom
  })).sort(() => Math.random() - 0.5);

  alphabetLesson.pairsState = {
    selected: null,
    matched: [],
    errors: 0
  };

  question.innerHTML = `
    <h2>Найдите пары</h2>

    <p>Соедините корейские слоги с их романизацией.</p>

    <div class="alphabet-pairs-columns">

      <div class="alphabet-pairs-column">
        ${leftItems.map(item => `
          <button
            class="alphabet-pair-card"
            data-id="${item.id}"
            data-side="left">
            ${item.value}
          </button>
        `).join('')}
      </div>

      <div class="alphabet-pairs-column">
        ${rightItems.map(item => `
          <button
            class="alphabet-pair-card"
            data-id="${item.id}"
            data-side="right">
            ${item.value}
          </button>
        `).join('')}
      </div>

    </div>
  `;

  question.querySelectorAll('.alphabet-pair-card').forEach(button => {
    button.onclick = () => {
      const state = alphabetLesson.pairsState;
      const id = Number(button.dataset.id);
      const side = button.dataset.side;

      if (
        button.disabled ||
        state.matched.includes(id)
      ) return;

      if (!state.selected) {
        state.selected = button;
        button.classList.add('selected');
        return;
      }

      const first = state.selected;

      if (first.dataset.side === side) {
        first.classList.remove('selected');
        state.selected = button;
        button.classList.add('selected');
        return;
      }

      const second = button;

      first.classList.remove('selected');
      state.selected = null;

      if (first.dataset.id === second.dataset.id) {
        first.classList.add('matched');
        second.classList.add('matched');

        first.disabled = true;
        second.disabled = true;

        state.matched.push(id);

        if (state.matched.length === pairs.length) {
          setTimeout(() => {
            alphabetLesson.answered = true;
            alphabetLesson.isCorrect = true;
            renderAlphabetPairsFeedback();
          }, 500);
        }

      } else {
        state.errors++;

        first.classList.add('wrong');
        second.classList.add('wrong');

        setTimeout(() => {
          first.classList.remove('wrong');
          second.classList.remove('wrong');
        }, 600);
      }
    };
  });

  document.getElementById('alphabet-check').disabled = true;
}

function renderAlphabetPairsFeedback() {
  const footer = document.querySelector('.alphabet-lesson-footer');

  const target = alphabetLesson.target;
  const correct = alphabetLesson.pairsState.errors === 0;

  // Получаем все буквы из слогов задания
  const letterIds = [];

  target.syllables.forEach(item => {
    letterIds.push(
      item.consonant.id,
      item.vowel.id
    );
  });

  // Учитываем результат по участвующим буквам
  recordAlphabetAnswer(letterIds, correct);

  // Сохраняем результат задания
  alphabetLesson.isCorrect = correct;

  footer.innerHTML = `
    <div class="alphabet-feedback ${
      correct ? 'feedback-correct' : 'feedback-wrong'
    }">
      <div class="alphabet-feedback-message">
        ${
          correct
            ? `
              <span class="feedback-icon">✓</span>
              <div class="feedback-text">Прекрасно! Все пары найдены!</div>
            `
            : `
              <span class="feedback-icon">✕</span>
              <div class="feedback-text">
                Есть ошибки. Продолжай тренироваться!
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