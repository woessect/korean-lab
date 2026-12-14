window.CURRICULUM = {
  levels: [
    {
      id: 'level-0',
      title: 'Уровень 0 — Хангыль',
      description: 'Алфавит, принципы написания и первые слоги',
      blocks: [
        { id: 'block-0a', title: 'Блок 1. Знакомство с алфавитом', lessons: ['0-00', '1a-01'] },
        { id: 'block-0b', title: 'Блок 2. Согласные и слоги', lessons: ['1a-02'] }
      ]
    },
    {
      id: 'level-1',
      title: 'Уровень 1 — Основы',
      description: 'Первые слова и грамматика (после освоения хангыля)',
      blocks: [
        { id: 'block-1a', title: 'Блок 1. Первые слова', lessons: ['1a-03'] }
      ]
    }
  ]
};
window.CURRICULUM = {
  levels: [
    {
      id: 'level-0',
      title: 'Уровень 0 — Хангыль',
      description: 'Алфавит, принципы написания и первые слоги',
      blocks: [
        { id: 'block-0a', title: 'Блок 1. Знакомство с алфавитом', lessons: ['0-00', '1a-01'] },
        { id: 'block-0b', title: 'Блок 2. Согласные и слоги', lessons: ['1a-02'] }
      ]
    },
    {
      id: 'level-1',
      title: 'Уровень 1 — Основы',
      description: 'Первые слова и грамматика (после освоения хангыля)',
      blocks: [
        { id: 'block-1a', title: 'Блок 1. Первые слова', lessons: ['1a-03'] }
      ]
    }
  ]
};

// Стартовые грамматики (потом будем пополнять из Korean Grammar in Use)
window.GRAMMAR_INDEX = [
  {
    id: 'g-ieyo',
    level: 1,
    ko: '이에요 / 예요',
    rom: 'ieyo / yeyo',
    meaning: 'Связка «быть / являться» в вежливой форме',
    desc: 'Используется в разговорно-вежливой речи: после согласной — 이에요, после гласной — 예요.',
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
  }
];