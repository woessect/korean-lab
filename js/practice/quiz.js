// ============ ПОШАГОВЫЙ КВИЗ ============
function runQuizWizard(opts) {
  const { container, questions, title, subtitle, hideBack, onFinish, lessonId, practiceActions, lessonQuiz } = opts;
  let idx = 0, correct = 0, answered = false;

  // Учитываем ответ в общей серии
function updateAnswerStreak(isCorrect) {
  Progress.recordAnswer(isCorrect);
}

  function render() {
    if (idx >= questions.length) { finish(); return; }
    const q = questions[idx]; answered = false;
    container.innerHTML = `
      ${hideBack ? '' : `<div style="margin-bottom:12px;"><a href="${opts.backHref || '#/course'}" style="color:var(--text-muted); font-size:0.9rem;">← Назад</a></div>`}
      ${opts.hideTitle ? '' : `<h1>${title}</h1>`}
      ${subtitle && !lessonQuiz ? `<p style="color:var(--text-muted); margin-bottom:12px;">${subtitle}</p>` : ''}
      <div class="quiz-top">
  <span>Вопрос ${idx + 1} из ${questions.length}</span>
  <span class="quiz-score">Правильно: ${correct}</span>
</div>

<div style="
  display:flex;
  justify-content:center;
  align-items:center;
  gap:7px;
  margin: 0 0 12px;
  font-weight:600;
  color:var(--text);
">
  🔥
  <span>${Progress.getCorrectAnswerStreak()} правильных ответов подряд</span>
</div>

<div class="dash-bar" style="margin-bottom:16px;"><div class="dash-bar-fill" style="width:${Math.round((idx / questions.length) * 100)}%"></div></div>
      <div class="quiz-card" id="quiz-card"></div>`;
    const card = document.getElementById('quiz-card');

    if (q.type === 'mcq' || q.type === 'listening') {
      card.innerHTML = `<div class="quiz-prompt">${q.prompt}</div>`;
      if (q.type === 'listening') card.innerHTML += `<div style="margin-bottom:14px;"><button class="btn ghost" id="q-play">🔊 Прослушать ещё раз</button></div>`;
      q.options.forEach((opt, i) => {
        const b = document.createElement('button'); b.className = 'exercise-option'; b.textContent = opt;
        b.onclick = () => {
          if (answered) return; answered = true;
          card.querySelectorAll('.exercise-option').forEach(x => x.disabled = true);
          const ok = i === q.correctIndex;
          updateAnswerStreak(ok);
          if (ok) { b.classList.add('correct'); correct++; }
          else { b.classList.add('wrong'); card.querySelectorAll('.exercise-option')[q.correctIndex].classList.add('correct'); }
          showFeedback(card, ok, q);
        };
        card.appendChild(b);
      });
      if (q.type === 'listening') {
        card.querySelector('#q-play').onclick = () => speak(q.word.ko);
        setTimeout(() => speak(q.word.ko), 250);
      }
    }
    else if (q.type === 'writing') {
  const accepted = q.word ? [q.word.ko] : (q.accept || [q.answer]);
  const hintText = q.word
    ? (window.showRomaja() && q.word.rom ? `Подсказка: ${q.word.rom}` : '')
    : (q.hint || '');

  card.innerHTML = `
    <div class="quiz-prompt">${q.prompt}</div>

    ${hintText
      ? `<div class="transcription-hint" style="margin-bottom:10px;">${hintText}</div>`
      : ''}

    <input
      class="exercise-input"
      id="q-input"
      placeholder="Введите по-корейски..."
      autocomplete="off"
      autocapitalize="off"
      spellcheck="false"
    >

    <div class="korean-keyboard" id="korean-keyboard"
      style="margin-top:14px; padding:12px; background:var(--panel-soft); border-radius:12px;">

      <div style="font-size:0.85rem; color:var(--text-muted); margin-bottom:10px;">
        Корейская клавиатура · 두벌식
      </div>

      <div id="keyboard-keys"></div>

<div style="
  display:grid;
  grid-template-columns: 82px minmax(100px, 1fr) 52px 52px;
  gap:8px;
  margin-top:10px;
  align-items:stretch;
">

  <button type="button" class="btn ghost" id="keyboard-shift"
    style="padding:8px 4px; min-height:42px; font-size:0.9rem;"
    title="Переключить Shift">
    ⇧ Shift
  </button>

  <button type="button" class="btn ghost" id="keyboard-space"
    style="padding:8px; min-height:42px;">
    Пробел
  </button>

  <button type="button" class="btn ghost" id="keyboard-backspace"
    style="padding:8px; min-height:42px; font-size:1.15rem;"
    title="Удалить последний символ">
    ⌫
  </button>

  <button type="button" class="btn ghost" id="keyboard-clear"
    style="padding:8px; min-height:42px; font-size:1.15rem;"
    title="Очистить поле">
    ✕
  </button>

</div>

      <p style="font-size:0.78rem; color:var(--text-muted); margin:10px 0 0;">
        Можно нажимать кнопки или использовать физическую корейскую раскладку.
      </p>
    </div>

     <div class="quiz-actions" style="display:flex; justify-content:flex-end; width:100%;">
     <button class="btn" id="q-check">Проверить</button>
     </div>
  `;

  const input = card.querySelector('#q-input');
  const checkBtn = card.querySelector('#q-check');
  const keyboard = card.querySelector('#keyboard-keys');

  const shiftBtn = card.querySelector('#keyboard-shift');

shiftBtn.onclick = () => {
  if (answered) return;

  shiftActive = !shiftActive;

  shiftBtn.style.background = shiftActive
    ? 'var(--accent-soft)'
    : 'var(--panel-soft)';

  shiftBtn.style.borderColor = shiftActive
    ? 'var(--accent)'
    : 'var(--border)';

  shiftBtn.setAttribute('aria-pressed', shiftActive);

  keyboard.querySelectorAll('button[data-normal]').forEach(btn => {
    btn.textContent = shiftActive && btn.dataset.shift
      ? btn.dataset.shift
      : btn.dataset.normal;
  });
};

  // Храним отдельные буквы, из которых собираются слоги
  let rawInput = '';
  let shiftActive = false;

  function updateInput() {
    input.value = composeHangul(rawInput);
    input.focus();
  }

  function addJamo(jamo) {
    if (answered) return;
    rawInput += jamo;
    updateInput();
  }

  // Создаём кнопки корейской клавиатуры
  KOREAN_KEYBOARD.forEach(row => {
    const rowEl = document.createElement('div');

    rowEl.style.cssText = `
      display:flex;
      justify-content:center;
      gap:5px;
      margin-bottom:6px;
    `;

    row.forEach(item => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = item.normal;

      btn.dataset.normal = item.normal;
      btn.dataset.shift = item.shift || '';

      btn.style.cssText = `
        flex:1;
        min-width:0;
        min-height:42px;
        border:1px solid var(--border);
        border-radius:7px;
        background:var(--panel);
        color:var(--text);
        font-size:1.15rem;
        font-weight:600;
        cursor:pointer;
      `;

      btn.title = item.key.toUpperCase();

      btn.onclick = () => {
        const jamo = shiftActive && item.shift
          ? item.shift
          : item.normal;

        addJamo(jamo);
      };

      rowEl.appendChild(btn);
    });

    keyboard.appendChild(rowEl);
  });

  // Удаление последнего символа
  card.querySelector('#keyboard-backspace').onclick = () => {
    if (answered) return;
    rawInput = Array.from(rawInput).slice(0, -1).join('');
    updateInput();
  };

  // Пробел
  card.querySelector('#keyboard-space').onclick = () => {
    if (answered) return;
    rawInput += ' ';
    updateInput();
  };

  // Очистка
  card.querySelector('#keyboard-clear').onclick = () => {
    if (answered) return;
    rawInput = '';
    updateInput();
  };

  // Если ученик использует физическую корейскую раскладку,
  // синхронизируем её с полем ввода
  input.addEventListener('input', () => {
    rawInput = input.value;
  });

  function check() {
    if (answered) return;

    answered = true;

    const v = normKo(input.value);
    const ok = accepted.some(a => normKo(a) === v);
    updateAnswerStreak(ok);

    if (ok) correct++;

    input.disabled = true;
    checkBtn.disabled = true;

    card.querySelectorAll('#keyboard-keys button, #korean-keyboard button')
      .forEach(btn => btn.disabled = true);

    showFeedback(card, ok, {
      ...q,
      answerText: q.word ? q.word.ko : q.answer
    });
  }

  checkBtn.onclick = check;

  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') check();
  });

  setTimeout(() => input.focus(), 100);
}
    else if (q.type === 'speech') {
      card.innerHTML = `
        <div class="quiz-prompt">${q.prompt}</div>
        <div class="quiz-big-word">${q.word.ko}</div>
        ${window.showRomaja() && q.word.rom ? `<div class="transcription-hint" style="text-align:center; margin-bottom:10px;">${q.word.rom}</div>` : ''}
        <div style="text-align:center; color:var(--text-muted); margin-bottom:14px;">${q.word.ru}</div>
        <div class="quiz-actions">
          <button class="btn ghost" id="q-ref">🔊 Эталон</button>
          <button class="btn" id="q-mic">🎤 Сказать в микрофон</button>
          <button class="btn ghost" id="q-self">✓ Я произнёс(ла)</button>
        </div><div id="q-speech-res" style="margin-top:12px; color:var(--text-muted);"></div>`;
      const res = card.querySelector('#q-speech-res');
      card.querySelector('#q-ref').onclick = () => speak(q.word.ko);
      card.querySelector('#q-mic').onclick = () => {
        res.textContent = 'Слушаю...';
        listenSpeech((said) => {
          if (!said) { res.textContent = 'Не удалось распознать. Попробуй ещё раз или нажми «Я произнёс(ла)».'; return; }
          const ok = normKo(said) === normKo(q.word.ko) || normKo(said).includes(normKo(q.word.ko));
          res.innerHTML = ok ? `<span style="color:var(--success)">✓ Распознано: ${said} — отлично!</span>` : `Распознано: «${said}». Эталон: «${q.word.ko}». Попробуй ещё раз.`;
          if (ok && !answered) { answered = true; correct++; updateAnswerStreak(true); showFeedback(card, true, { ...q, answerText:q.word.ko }); }
        });
      };
      card.querySelector('#q-self').onclick = () => { if (answered) return; answered = true; correct++; updateAnswerStreak(true); showFeedback(card, true, { ...q, answerText:q.word.ko }); };
      setTimeout(() => speak(q.word.ko), 250);
    }
    else if (q.type === 'self') {
      card.innerHTML = `
        <div class="quiz-prompt">${q.prompt}</div>
        ${q.subPrompt ? `<p style="margin:10px 0; color:var(--text-muted);">${q.subPrompt}</p>` : ''}
        <textarea class="exercise-input" rows="4" placeholder="Ваш ответ..."></textarea>
        <div class="quiz-actions"><button class="btn ghost" id="q-reveal">Показать эталон</button></div>
        <div id="q-ref-box" style="display:none; margin-top:12px; padding:12px; background:var(--panel-soft); border-radius:10px;"></div>`;
      const refBox = card.querySelector('#q-ref-box');
      card.querySelector('#q-reveal').onclick = () => {
        refBox.style.display = 'block';
        refBox.innerHTML = `<p><b>Эталон:</b> ${q.reference || ''}</p>
          <p style="margin-top:8px;">Получилось справиться?</p>
          <div style="display:flex; gap:8px; margin-top:8px; flex-wrap:wrap;">
            <button class="btn" id="q-self-yes">✓ Да, справился(ась)</button>
            <button class="btn ghost" id="q-self-no">✗ Пока нет</button>
          </div>`;
        refBox.querySelector('#q-self-yes').onclick = () => {
  if (answered) return;
  answered = true;
  correct++;
  updateAnswerStreak(true);
  idx++;
  render();
};

refBox.querySelector('#q-self-no').onclick = () => {
  if (answered) return;
  answered = true;
  updateAnswerStreak(false);
  idx++;
  render();
};
      };
    }
  }

  function showFeedback(card, ok, q) {
    const existing = card.querySelector('.quiz-feedback'); if (existing) existing.remove();
    const fb = document.createElement('div'); fb.className = 'quiz-feedback ' + (ok ? 'correct' : 'wrong');
    let right = '';
    if (q.word) right = `${q.word.ko} — ${q.word.ru}`;
    else if (q.answerText) right = q.answerText;
    else if (q.options && typeof q.correctIndex === 'number') right = q.options[q.correctIndex];
    fb.innerHTML = `<span>${ok ? '✓ Верно!' : '✗ Не совсем. Правильно: ' + right}</span>`;
    const nextBtn = document.createElement('button'); nextBtn.className = 'btn';
    nextBtn.textContent = idx + 1 >= questions.length ? 'К результату →' : 'Далее →';
    nextBtn.onclick = () => {
  // Учитываем только задания итоговой проверки урока
  if (lessonQuiz && lessonId) {
    window.lessonExitState = window.lessonExitState || {};
    window.lessonExitState[lessonId] = true;
  }

  idx++;
  render();
};
    fb.appendChild(nextBtn); card.appendChild(fb);
  }

  function finish() {
    const total = questions.length, pct = total ? Math.round((correct / total) * 100) : 0;
    if (onFinish) onFinish(correct, total);
    if (lessonQuiz) {
      container.innerHTML = `<div class="card" style="text-align:center; padding:34px 24px;">
        <div style="font-size:3rem; margin-bottom:8px;">${pct >= 80 ? '🎉' : '💪'}</div>
        <h1>Проверка: ${pct}%</h1>
        <p style="color:var(--text-muted); margin:8px 0 18px;">Правильно: ${correct} из ${total}. Урок засчитан как пройденный!</p>
        <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
          <a class="btn" href="#/lesson/${lessonId}">← Вернуться к уроку</a>
          <a class="btn ghost" href="#/course">📚 К списку уроков</a>
          <button class="btn ghost" id="q-restart">🔄 Пройти ещё раз</button>
        </div></div>`;
      const restart = container.querySelector('#q-restart');
      if (restart) restart.onclick = () => { idx = 0; correct = 0; render(); };
    } else if (practiceActions) {
      container.innerHTML = `<div class="card" style="text-align:center; padding:34px 24px;">
        <div style="font-size:3rem; margin-bottom:8px;">${pct >= 80 ? '🎉' : '💪'}</div>
        <h1>Результат: ${pct}%</h1>
        <p style="color:var(--text-muted); margin:8px 0 18px;">Правильно: ${correct} из ${total}. Прогресс сохранён.</p>
        <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
          <button class="btn" id="q-repeat">🔄 Повторить</button>
          <button class="btn ghost" id="q-other-pack">📚 Другой урок</button>
          <button class="btn ghost" id="q-other-mode">🎮 Другие режимы</button>
        </div></div>`;
      container.querySelector('#q-repeat').onclick = practiceActions.repeat;
      container.querySelector('#q-other-pack').onclick = practiceActions.otherPack;
      container.querySelector('#q-other-mode').onclick = practiceActions.otherMode;
    } else {
      container.innerHTML = `<div class="card" style="text-align:center; padding:34px 24px;">
        <div style="font-size:3rem; margin-bottom:8px;">${pct >= 80 ? '🎉' : '💪'}</div>
        <h1>Результат: ${pct}%</h1>
        <p style="color:var(--text-muted); margin:8px 0 18px;">Правильно: ${correct} из ${total}. Прогресс сохранён.</p>
        <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
          ${lessonId ? `<a class="btn" href="#/lesson/${lessonId}">Перейти к уроку →</a>` : ''}
          <a class="btn ghost" href="${opts.backHref || '#/course'}">Назад</a>
          <button class="btn ghost" id="q-restart">Пройти ещё раз</button>
        </div></div>`;
      const restart = container.querySelector('#q-restart');
      if (restart) restart.onclick = () => { idx = 0; correct = 0; render(); };
    }
    if (typeof window.renderRightRail === 'function') window.renderRightRail();
  }
  render();
}