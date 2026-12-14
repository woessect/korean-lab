window.LESSONS = window.LESSONS || {};
window.LESSONS['1a-02'] = {
  id: '1a-02',
  title: 'Простые согласные ㅁ ㄴ',
  description: 'Согласные м и н',
  transcription: true,
  steps: [
    { type: 'explain', title: 'Согласные',
      content: '<p><b>ㅁ</b> = м, <b>ㄴ</b> = н.</p>' },
    { type: 'vocab', words: ['m', 'n'] },
    { type: 'explain', title: 'Складываем слоги',
      content: '<p>ㅁ + ㅏ = 마 (ма)<br>ㄴ + ㅏ = 나 (на)</p>' },
    { type: 'practice', exercises: [
      { type: 'mcq', question: 'Что означает слог 나?',
        options: ['ма', 'на', 'мо', 'но'], correct: 1 },
      { type: 'text', question: 'Напишите хангылем: "ма"',
        answer: '마' }
    ]}
  ]
};