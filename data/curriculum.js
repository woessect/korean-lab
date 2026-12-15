window.CURRICULUM = {
  levels: [
    {
      id: 'level-0',
      title: '0급',
      description: 'Хангыль: алфавит, принципы написания и первые слоги',
      blocks: [
        {
          id: 'block-0a',
          title: 'Блок 1. Введение',
          lessons: ['0-00']
        },
        {
          id: 'block-0b',
          title: 'Блок 2. Простые гласные',
          lessons: ['0-01', '0-02', '0-03']
        },
        {
          id: 'block-0c',
          title: 'Блок 3. Дифтонги',
          lessons: ['0-04', '0-05']
        },
        {
          id: 'block-0d',
          title: 'Блок 4. Согласные',
          lessons: ['0-06', '0-07', '0-08', '0-09']
        },
        {
          id: 'block-0e',
          title: 'Блок 5. Слоги, слова и правила чтения',
          lessons: ['0-10', '0-11', '0-12', '0-13']
        }
      ]
    }
  ]
};

window.GRAMMAR_INDEX = [
  {
    id: 'g-ieyo',
    level: 1,
    ko: '이에요 / 예요',
    rom: 'ieyo / yeyo',
    meaning: 'Связка «быть / являться» в вежливой форме',
    desc: 'После согласной — 이에요, после гласной — 예요.',
    examples: [
      { ko: '학생이에요.', rom: 'haksaeng-ieyo.', ru: 'Я студент.' },
      { ko: '의사예요.', rom: 'uisa-yeyo.', ru: 'Я врач.' }
    ]
  },
  {
    id: 'g-eun-neun',
    level: 1,
    ko: '은 / 는',
    rom: 'eun / neun',
    meaning: 'Частица темы',
    desc: 'Выделяет тему предложения: после согласной — 은, после гласной — 는.',
    examples: [
      { ko: '저는 학생이에요.', rom: 'jeo-neun haksaeng-ieyo.', ru: 'Я (что касается меня) студент.' },
      { ko: '물은 있어요.', rom: 'mul-eun isseoyo.', ru: 'Вода есть.' }
    ]
  },
  {
    id: 'g-i-ga',
    level: 1,
    ko: '이 / 가',
    rom: 'i / ga',
    meaning: 'Частица подлежащего',
    desc: 'Показывает, кто или что выполняет действие: после согласной — 이, после гласной — 가.',
    examples: [
      { ko: '친구가 와요.', rom: 'chingu-ga wayo.', ru: 'Друг приходит.' },
      { ko: '책이 있어요.', rom: 'chaek-i isseoyo.', ru: 'Книга есть.' }
    ]
  },
  {
    id: 'g-eul-reul',
    level: 1,
    ko: '을 / 를',
    rom: 'eul / reul',
    meaning: 'Частица прямого дополнения',
    desc: 'Отмечает объект действия: после согласной — 을, после гласной — 를.',
    examples: [
      { ko: '물을 마셔요.', rom: 'mul-eul masyeoyo.', ru: 'Пью воду.' },
      { ko: '커피를 마셔요.', rom: 'keopi-reul masyeoyo.', ru: 'Пью кофе.' }
    ]
  },
  {
    id: 'g-ipnida',
    level: 1,
    ko: '입니다 / 입니까?',
    rom: 'ipnida / ipnikka?',
    meaning: 'Официально-вежливая связка и вопрос',
    desc: 'Утверждение «является» и вопрос «является ли?».',
    examples: [
      { ko: '학생입니다.', rom: 'haksaeng-ipnida.', ru: 'Являюсь студентом.' },
      { ko: '학생입니까?', rom: 'haksaeng-ipnikka?', ru: 'Вы студент?' }
    ]
  },
  {
    id: 'g-anida',
    level: 1,
    ko: '이/가 아닙니다',
    rom: 'i/ga animnida',
    meaning: 'Отрицание «не является»',
    desc: 'Официально-вежливое отрицание именного сказуемого.',
    examples: [
      { ko: '학생이 아닙니다.', rom: 'haksaeng-i animnida.', ru: 'Я не студент.' }
    ]
  }
];