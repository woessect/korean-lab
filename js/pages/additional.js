// ============ TOPIK ============
function viewTopik() {
  document.getElementById('app').innerHTML = `
    <h1>TOPIK</h1>
    <p style="color:var(--text-muted);margin-bottom:16px;">Подготовка к экзамену TOPIK I и II.</p>
    <div class="card">
      <h2>Пробные вопросы (демо)</h2>
      <div id="topik-quiz"></div>
    </div>`;

  const quiz = document.getElementById('topik-quiz');
  const questions = [
    { question:'Что означает 안녕하세요?', options:['Спасибо','Здравствуйте','До свидания','Извините'], correct:1 },
    { question:'Выберите правильную частицу: 저___ 학생이에요.', options:['은','는','이','를'], correct:1 },
    { question:'Как переводится 물?', options:['Вода','Еда','Дом','Книга'], correct:0 }
  ];

  questions.forEach((q, i) => renderMCQ({ ...q, _exId:`topik:demo:${i}` }, quiz));
  renderRightRail();
}

// ============ REFERENCES ============

function viewReferences() {
  document.getElementById('app').innerHTML = `
    <h1>Справочники</h1>
    <p style="color:var(--text-muted);margin-bottom:16px;">Шпаргалки по ключевым темам.</p>
    <div class="quick-grid">
      <div class="card" style="margin-bottom:0;">
        <h3>🔢 Корейские числа</h3>
        <p style="color:var(--text-muted);font-size:.9rem;">Две системы счёта: исконно корейские (1–99) и сино-корейские (0–100+).</p>
      </div>
      <div class="card" style="margin-bottom:0;">
        <h3>🔠 Счётные слова</h3>
        <p style="color:var(--text-muted);font-size:.9rem;">개 (штуки), 명 (люди), 마리 (животные), 권 (книги), 잔 (чашки).</p>
      </div>
      <div class="card" style="margin-bottom:0;">
        <h3>🔀 Неправильные глаголы</h3>
        <p style="color:var(--text-muted);font-size:.9rem;">Группы ㅂ, ㄷ, ㅅ, 르 и др.</p>
      </div>
    </div>`;

  renderRightRail();
}