// ============ ПОШАГОВЫЙ КВИЗ ============
function runQuizWizard(opts) {
  const {
    container, questions, title, subtitle, hideBack,
    onFinish, lessonId, practiceActions, lessonQuiz
  } = opts;

  let idx = 0, correct = 0, answered = false;

  function updateAnswerStreak(isCorrect) {
    Progress.recordAnswer(isCorrect);
  }

  function render() {
    if (idx >= questions.length) {
      finish();
      return;
    }

    const q = questions[idx];
    answered = false;

    container.innerHTML = `
      ${hideBack ? '' : `<div style="margin-bottom:12px;"><a href="${opts.backHref || '#/course'}" style="color:var(--text-muted);font-size:.9rem;">← Назад</a></div>`}
      ${opts.hideTitle ? '' : `<h1>${title}</h1>`}
      ${subtitle && !lessonQuiz ? `<p style="color:var(--text-muted);margin-bottom:12px;">${subtitle}</p>` : ''}
      <div class="quiz-top">
        <span>Вопрос ${idx + 1} из ${questions.length}</span>
        <span class="quiz-score">Правильно: ${correct}</span>
      </div>
      <div style="display:flex;justify-content:center;align-items:center;gap:7px;margin:0 0 12px;font-weight:600;color:var(--text);">
        🔥 <span>${Progress.getCorrectAnswerStreak()} правильных ответов подряд</span>
      </div>
      <div class="dash-bar" style="margin-bottom:16px;">
        <div class="dash-bar-fill" style="width:${Math.round(idx / questions.length * 100)}%"></div>
      </div>
      <div class="quiz-card" id="quiz-card"></div>`;

    const card = container.querySelector('#quiz-card');

    if (q.type === 'mcq' || q.type === 'listening') {
      renderChoiceQuestion(card, q);
    } else if (q.type === 'writing') {
      renderWritingQuestion(card, q);
    } else if (q.type === 'speech') {
      renderSpeechQuestion(card, q);
    } else if (q.type === 'self') {
      renderSelfQuestion(card, q);
    }
  }

  // ===== ВЫБОР ОТВЕТА =====
  function renderChoiceQuestion(card, q) {
    card.innerHTML = `<div class="quiz-prompt">${q.prompt}</div>`;

    if (q.type === 'listening') {
      card.innerHTML += `<div style="margin-bottom:14px;"><button class="btn ghost" id="q-play">🔊 Прослушать ещё раз</button></div>`;
    }

    q.options.forEach((opt, i) => {
      const button = document.createElement('button');
      button.className = 'exercise-option';
      button.textContent = opt;

      button.onclick = () => {
        if (answered) return;
        answered = true;

        card.querySelectorAll('.exercise-option').forEach(item => {
          item.disabled = true;
        });

        const ok = i === q.correctIndex;
        updateAnswerStreak(ok);

        if (ok) {
          button.classList.add('correct');
          correct++;
        } else {
          button.classList.add('wrong');
          card.querySelectorAll('.exercise-option')[q.correctIndex].classList.add('correct');
        }

        showFeedback(card, ok, q);
      };

      card.appendChild(button);
    });

    if (q.type === 'listening') {
      card.querySelector('#q-play').onclick = () => speak(q.word.ko);
      setTimeout(() => speak(q.word.ko), 250);
    }
  }

  // ===== ПИСЬМЕННОЕ ЗАДАНИЕ =====
  function renderWritingQuestion(card, q) {
    const accepted = q.word ? [q.word.ko] : (q.accept || [q.answer]);
    const hintText = q.word
      ? (window.showRomaja() && q.word.rom ? `Подсказка: ${q.word.rom}` : '')
      : (q.hint || '');

    card.innerHTML = `
      <div class="quiz-prompt">${q.prompt}</div>
      ${hintText ? `<div class="transcription-hint" style="margin-bottom:10px;">${hintText}</div>` : ''}
      <input class="exercise-input" id="q-input" placeholder="Введите по-корейски..." autocomplete="off" autocapitalize="off" spellcheck="false">
      <div class="korean-keyboard" id="korean-keyboard" style="margin-top:14px;padding:12px;background:var(--panel-soft);border-radius:12px;">
        <div style="font-size:.85rem;color:var(--text-muted);margin-bottom:10px;">Корейская клавиатура · 두벌식</div>
        <div id="keyboard-keys"></div>
        <div style="display:grid;grid-template-columns:82px minmax(100px,1fr) 52px 52px;gap:8px;margin-top:10px;align-items:stretch;">
          <button type="button" class="btn ghost" id="keyboard-shift" style="padding:8px 4px;min-height:42px;font-size:.9rem;" title="Переключить Shift">⇧ Shift</button>
          <button type="button" class="btn ghost" id="keyboard-space" style="padding:8px;min-height:42px;">Пробел</button>
          <button type="button" class="btn ghost" id="keyboard-backspace" style="padding:8px;min-height:42px;font-size:1.15rem;" title="Удалить последний символ">⌫</button>
          <button type="button" class="btn ghost" id="keyboard-clear" style="padding:8px;min-height:42px;font-size:1.15rem;" title="Очистить поле">✕</button>
        </div>
        <p style="font-size:.78rem;color:var(--text-muted);margin:10px 0 0;">Можно нажимать кнопки или использовать физическую корейскую раскладку.</p>
      </div>
      <div class="quiz-actions" style="display:flex;justify-content:flex-end;width:100%;">
        <button class="btn" id="q-check">Проверить</button>
      </div>`;

    const input = card.querySelector('#q-input');
    const checkBtn = card.querySelector('#q-check');
    const keyboard = card.querySelector('#keyboard-keys');
    const shiftBtn = card.querySelector('#keyboard-shift');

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

    shiftBtn.onclick = () => {
      if (answered) return;

      shiftActive = !shiftActive;
      shiftBtn.style.background = shiftActive ? 'var(--accent-soft)' : 'var(--panel-soft)';
      shiftBtn.style.borderColor = shiftActive ? 'var(--accent)' : 'var(--border)';
      shiftBtn.setAttribute('aria-pressed', shiftActive);

      keyboard.querySelectorAll('button[data-normal]').forEach(button => {
        button.textContent = shiftActive && button.dataset.shift
          ? button.dataset.shift
          : button.dataset.normal;
      });
    };

    KOREAN_KEYBOARD.forEach(row => {
      const rowEl = document.createElement('div');
      rowEl.style.cssText = 'display:flex;justify-content:center;gap:5px;margin-bottom:6px;';

      row.forEach(item => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = item.normal;
        button.dataset.normal = item.normal;
        button.dataset.shift = item.shift || '';
        button.title = item.key.toUpperCase();
        button.style.cssText = `
          flex:1;min-width:0;min-height:42px;
          border:1px solid var(--border);
          border-radius:7px;background:var(--panel);
          color:var(--text);font-size:1.15rem;
          font-weight:600;cursor:pointer;
        `;

        button.onclick = () => {
          addJamo(shiftActive && item.shift ? item.shift : item.normal);
        };

        rowEl.appendChild(button);
      });

      keyboard.appendChild(rowEl);
    });

    card.querySelector('#keyboard-backspace').onclick = () => {
      if (answered) return;
      rawInput = Array.from(rawInput).slice(0, -1).join('');
      updateInput();
    };

    card.querySelector('#keyboard-space').onclick = () => {
      if (answered) return;
      rawInput += ' ';
      updateInput();
    };

    card.querySelector('#keyboard-clear').onclick = () => {
      if (answered) return;
      rawInput = '';
      updateInput();
    };

    input.addEventListener('input', () => {
      rawInput = input.value;
    });

    function check() {
      if (answered) return;
      answered = true;

      const value = normKo(input.value);
      const ok = accepted.some(answer => normKo(answer) === value);
      updateAnswerStreak(ok);

      if (ok) correct++;

      input.disabled = true;
      checkBtn.disabled = true;

      card.querySelectorAll('#keyboard-keys button, #korean-keyboard button').forEach(button => {
        button.disabled = true;
      });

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

  // ===== ПРОИЗНОШЕНИЕ =====
  function renderSpeechQuestion(card, q) {
    card.innerHTML = `
      <div class="quiz-prompt">${q.prompt}</div>
      <div class="quiz-big-word">${q.word.ko}</div>
      ${window.showRomaja() && q.word.rom ? `<div class="transcription-hint" style="text-align:center;margin-bottom:10px;">${q.word.rom}</div>` : ''}
      <div style="text-align:center;color:var(--text-muted);margin-bottom:14px;">${q.word.ru}</div>
      <div class="quiz-actions">
        <button class="btn ghost" id="q-ref">🔊 Эталон</button>
        <button class="btn" id="q-mic">🎤 Сказать в микрофон</button>
        <button class="btn ghost" id="q-self">✓ Я произнёс(ла)</button>
      </div>
      <div id="q-speech-res" style="margin-top:12px;color:var(--text-muted);"></div>`;

    const res = card.querySelector('#q-speech-res');

    card.querySelector('#q-ref').onclick = () => speak(q.word.ko);

    card.querySelector('#q-mic').onclick = () => {
      res.textContent = 'Слушаю...';

      listenSpeech(said => {
        if (!said) {
          res.textContent = 'Не удалось распознать. Попробуй ещё раз или нажми «Я произнёс(ла)».';
          return;
        }

        const normalized = normKo(said);
        const ok = normalized === normKo(q.word.ko) || normalized.includes(normKo(q.word.ko));

        res.innerHTML = ok
          ? `<span style="color:var(--success)">✓ Распознано: ${said} — отлично!</span>`
          : `Распознано: «${said}». Эталон: «${q.word.ko}». Попробуй ещё раз.`;

        if (ok && !answered) {
          answered = true;
          correct++;
          updateAnswerStreak(true);
          showFeedback(card, true, { ...q, answerText: q.word.ko });
        }
      });
    };

    card.querySelector('#q-self').onclick = () => {
      if (answered) return;
      answered = true;
      correct++;
      updateAnswerStreak(true);
      showFeedback(card, true, { ...q, answerText: q.word.ko });
    };

    setTimeout(() => speak(q.word.ko), 250);
  }

  // ===== САМОПРОВЕРКА =====
  function renderSelfQuestion(card, q) {
    card.innerHTML = `
      <div class="quiz-prompt">${q.prompt}</div>
      ${q.subPrompt ? `<p style="margin:10px 0;color:var(--text-muted);">${q.subPrompt}</p>` : ''}
      <textarea class="exercise-input" rows="4" placeholder="Ваш ответ..."></textarea>
      <div class="quiz-actions"><button class="btn ghost" id="q-reveal">Показать эталон</button></div>
      <div id="q-ref-box" style="display:none;margin-top:12px;padding:12px;background:var(--panel-soft);border-radius:10px;"></div>`;

    const refBox = card.querySelector('#q-ref-box');

    card.querySelector('#q-reveal').onclick = () => {
      refBox.style.display = 'block';
      refBox.innerHTML = `
        <p><b>Эталон:</b> ${q.reference || ''}</p>
        <p style="margin-top:8px;">Получилось справиться?</p>
        <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;">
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

  // ===== ОБРАТНАЯ СВЯЗЬ =====
  function showFeedback(card, ok, q) {
    card.querySelector('.quiz-feedback')?.remove();

    const feedback = document.createElement('div');
    feedback.className = `quiz-feedback ${ok ? 'correct' : 'wrong'}`;

    let right = '';
    if (q.word) right = `${q.word.ko} — ${q.word.ru}`;
    else if (q.answerText) right = q.answerText;
    else if (q.options && typeof q.correctIndex === 'number') {
      right = q.options[q.correctIndex];
    }

    const text = document.createElement('span');
    text.textContent = ok ? '✓ Верно!' : `✗ Не совсем. Правильно: ${right}`;

    const nextBtn = document.createElement('button');
    nextBtn.className = 'btn';
    nextBtn.textContent = idx + 1 >= questions.length ? 'К результату →' : 'Далее →';

    nextBtn.onclick = () => {
      if (lessonQuiz && lessonId) {
        window.lessonExitState = window.lessonExitState || {};
        window.lessonExitState[lessonId] = true;
      }

      idx++;
      render();
    };

    feedback.append(text, nextBtn);
    card.appendChild(feedback);
  }

  // ===== РЕЗУЛЬТАТ =====
  function finish() {
    const total = questions.length;
    const pct = total ? Math.round(correct / total * 100) : 0;

    if (onFinish) onFinish(correct, total);

    const resultHeading = lessonQuiz ? `Проверка: ${pct}%` : `Результат: ${pct}%`;
    const resultText = `Правильно: ${correct} из ${total}.${lessonQuiz ? ' Урок засчитан как пройденный!' : ' Прогресс сохранён.'}`;

    if (lessonQuiz) {
      renderResult(`
        <a class="btn" href="#/lesson/${lessonId}">← Вернуться к уроку</a>
        <a class="btn ghost" href="#/course">📚 К списку уроков</a>
        <button class="btn ghost" id="q-restart">🔄 Пройти ещё раз</button>
      `, resultHeading, resultText, true);

      bindRestart();
    } else if (practiceActions) {
      renderResult(`
        <button class="btn" id="q-repeat">🔄 Повторить</button>
        <button class="btn ghost" id="q-other-pack">📚 Другой урок</button>
        <button class="btn ghost" id="q-other-mode">🎮 Другие режимы</button>
      `, resultHeading, resultText);

      container.querySelector('#q-repeat').onclick = practiceActions.repeat;
      container.querySelector('#q-other-pack').onclick = practiceActions.otherPack;
      container.querySelector('#q-other-mode').onclick = practiceActions.otherMode;
    } else {
      renderResult(`
        ${lessonId ? `<a class="btn" href="#/lesson/${lessonId}">Перейти к уроку →</a>` : ''}
        <a class="btn ghost" href="${opts.backHref || '#/course'}">Назад</a>
        <button class="btn ghost" id="q-restart">Пройти ещё раз</button>
      `, resultHeading, resultText);

      bindRestart();
    }

    if (typeof window.renderRightRail === 'function') {
      window.renderRightRail();
    }
  }

  function renderResult(buttons, heading, description, lesson = false) {
    container.innerHTML = `
      <div class="card" style="text-align:center;padding:34px 24px;">
        <div style="font-size:3rem;margin-bottom:8px;">${correct / (questions.length || 1) >= .8 ? '🎉' : '💪'}</div>
        <h1>${heading}</h1>
        <p style="color:var(--text-muted);margin:8px 0 18px;">${description}</p>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">${buttons}</div>
      </div>`;
  }

  function bindRestart() {
    const restart = container.querySelector('#q-restart');
    if (restart) {
      restart.onclick = () => {
        idx = 0;
        correct = 0;
        render();
      };
    }
  }

  render();
}