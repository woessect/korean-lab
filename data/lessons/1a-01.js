window.LESSONS = window.LESSONS || {};
window.LESSONS['1a-01'] = {
  id: '1a-01',
  title: 'Простые гласные ㅏ ㅓ ㅗ ㅜ ㅣ',
  description: 'Первые 5 гласных хангыля',
  transcription: true,
  steps: [
    { type: 'explain', title: 'Что такое хангыль',
      content: '<p>Хангыль — корейская письменность. Слоги складываются: согласная + гласная. Сегодня — первые гласные.</p>' },
    { type: 'explain', title: 'Гласные',
      content: '<p><b>ㅏ</b> = а, <b>ㅓ</b> = о (открытое), <b>ㅗ</b> = о, <b>ㅜ</b> = у, <b>ㅣ</b> = и</p>' },
    { type: 'vocab', words: ['a', 'eo', 'o', 'u', 'i'] },
    { type: 'practice', exercises: [
      { type: 'mcq', question: 'Как читается ㅏ?',
        options: ['а', 'о', 'у', 'и'], correct: 0 },
      { type: 'mcq', question: 'Как читается ㅜ?',
        options: ['а', 'о', 'у', 'и'], correct: 2 },
      { type: 'mcq', question: 'Как читается ㅣ?',
        options: ['а', 'о', 'у', 'и'], correct: 3 }
    ]}
  ]
};