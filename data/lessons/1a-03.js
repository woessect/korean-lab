window.LESSONS = window.LESSONS || {};
window.LESSONS['1a-03'] = {
  id: '1a-03',
  title: 'Первые слова',
  description: 'Привет, спасибо, вода, да, нет',
  transcription: true,
  steps: [
    { type: 'vocab', words: ['hello', 'thanks', 'water', 'yes', 'no'] },
    { type: 'practice', exercises: [
      { type: 'mcq', question: 'Как переводится 안녕하세요?',
        options: ['спасибо', 'здравствуйте', 'вода', 'да'], correct: 1 },
      { type: 'text', question: 'Напишите "спасибо" по-корейски:',
        answer: '감사합니다', accept: ['감사합니다', '감사'] },
      { type: 'self', question: 'Составьте своё предложение',
        prompt: 'Используйте слова: 안녕하세요, 감사합니다, 물, 네, 아니요',
        reference: 'Например: 안녕하세요, 물 주세요 (здравствуйте, дайте воды)' }
    ]}
  ]
};