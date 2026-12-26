// ============ ALPHABET COURSE V2 PROGRESS ============
const ALPHABET_COURSE_STORAGE_KEY = 'korean-alphabet-course-v2';
function alphabetCourseLoadState() {
  try { const saved = JSON.parse(localStorage.getItem(ALPHABET_COURSE_STORAGE_KEY)); if (saved && saved.version === 2 && saved.lessons) return saved; }
  catch (error) { console.warn('Не удалось загрузить прогресс алфавита:', error); }
  return { version: 2, lessons: {} };
}
let alphabetCourseState = alphabetCourseLoadState();
function alphabetCourseSaveState() { localStorage.setItem(ALPHABET_COURSE_STORAGE_KEY, JSON.stringify(alphabetCourseState)); }
function alphabetCourseGetLessonState(id) { return alphabetCourseState.lessons[String(id)] || { status: 'not_started', practice: { current: 0, answers: {} } }; }
function alphabetCourseGetProgress() { const lessons = alphabetCourseGetAllLessons(), completed = lessons.filter(lesson => alphabetCourseGetStatus(lesson.id) === 'completed').length; return { completed, total: lessons.length, percentage: lessons.length ? Math.round(completed / lessons.length * 100) : 0 }; }

// ============ COURSE HELPERS ============
function alphabetCourseGetAllLessons() { return ALPHABET_COURSE_STAGES.flatMap(stage => stage.lessons); }
function alphabetCourseGetStatus(id) { return alphabetCourseGetLessonState(id).status; }
function alphabetCourseGetStatusLabel(status) { return ({ completed: 'Пройден', in_progress: 'В процессе', not_started: 'Не начат' })[status] || 'Не начат'; }
function alphabetCourseGetNextLesson() { const lessons = alphabetCourseGetAllLessons(); return lessons.find(lesson => alphabetCourseGetStatus(lesson.id) === 'in_progress') || lessons.find(lesson => alphabetCourseGetStatus(lesson.id) !== 'completed') || lessons[0]; }
function alphabetCourseSetStatus(id, status, extra = {}) { const current = alphabetCourseGetLessonState(id); if (current.status === 'completed' && status !== 'completed') return; alphabetCourseState.lessons[String(id)] = { ...current, ...extra, status }; alphabetCourseSaveState(); }
function alphabetCourseGetLesson(id) { return alphabetCourseGetAllLessons().find(item => item.id === Number(id)); }
function alphabetCourseNavigate(path) { location.hash = path; }

// ============ AUDIO ============
function alphabetCourseSpeak(text, voice = 'ko-KR-SunHiNeural') { if (typeof speak === 'function') speak(text, 'ko-KR', { voice, forceNormal: true }); }
window.speakAlphabetTarget = function(ko) { const file = `alphabet/hyejin-normal/hyejin-normal-${ko}.mp3`; const audio = new Audio(`https://korean-lab-audio.igisiver.workers.dev/?file=${encodeURIComponent(file)}`); audio.play().catch(error => console.warn(`Не удалось воспроизвести букву ${ko}:`, error)); };
function alphabetCoursePlayAudio(value) { const text = String(value || '').trim(); if (!text) return; if (/^[ㄱ-ㅎㅏ-ㅣ]$/u.test(text)) return speakAlphabetTarget(text); alphabetCourseSpeak(text); }
function alphabetCourseAudioButton(text, variant = 'inline', recorded = false) { const player = recorded ? 'speakAlphabetTarget' : 'alphabetCoursePlayAudio'; return `<button type="button" class="alphabet-audio-word alphabet-audio-word-${variant}" title="Прослушать ${text}" aria-label="Прослушать ${text}" onclick="${player}('${text}')">${text}</button>`; }
function alphabetCoursePlayRecordedTaskAudio(value) { alphabetCoursePlayAudio(value); }

// ============ COMMON SCREENS ============
function alphabetCourseRenderNotFound() { document.getElementById('app').innerHTML = `<div class="alphabet-course-page"><div class="alphabet-course-empty"><h2>Урок не найден</h2><a href="#/alphabet">Вернуться к программе</a></div></div>`; }
function alphabetCourseRenderPlaceholder(lesson) { const number = String(lesson.id).padStart(2, '0'); document.getElementById('app').innerHTML = `<div class="alphabet-course-page"><a class="alphabet-course-back" href="#/alphabet">← Вернуться к программе</a><section class="alphabet-course-lesson-placeholder"><span class="alphabet-course-eyebrow">УРОК ${number}</span><h1>${escapeHtml(lesson.title)}</h1><p>Материалы этого урока пока готовятся.</p></section></div>`; }

// ============ LESSON CARDS ============
function alphabetCourseRenderLesson(lesson) { const status = alphabetCourseGetStatus(lesson.id), number = String(lesson.id).padStart(2, '0'); return `<a class="alphabet-course-lesson" href="#/alphabet/lesson/${lesson.id}/preview" data-status="${status}"><span class="alphabet-course-lesson-number">${number}</span><span class="alphabet-course-lesson-info"><span class="alphabet-course-lesson-label">УРОК ${number}</span><span class="alphabet-course-lesson-title">${escapeHtml(lesson.title)}</span></span><span class="alphabet-course-lesson-status"><span class="alphabet-course-status-dot"></span><span>${alphabetCourseGetStatusLabel(status)}</span></span><span class="alphabet-course-lesson-arrow">›</span></a>`; }
function alphabetCourseRenderStage(stage) { const completed = stage.lessons.filter(lesson => alphabetCourseGetStatus(lesson.id) === 'completed').length, total = stage.lessons.length, percentage = total ? Math.round(completed / total * 100) : 0; return `<section class="alphabet-course-stage" data-stage="${stage.id}"><div class="alphabet-course-stage-header"><div class="alphabet-course-stage-number">${String(stage.id).padStart(2, '0')}</div><div class="alphabet-course-stage-heading"><span class="alphabet-course-stage-label">ЭТАП ${stage.id} · ${total} УРОКОВ</span><h2>${escapeHtml(stage.title)}</h2><p>${escapeHtml(stage.description)}</p></div><div class="alphabet-course-stage-progress"><span>${completed} / ${total}</span><div class="alphabet-course-progress-track"><div class="alphabet-course-progress-fill" style="width:${percentage}%"></div></div><small>${percentage}%</small></div></div><div class="alphabet-course-lesson-list">${stage.lessons.map(alphabetCourseRenderLesson).join('')}</div></section>`; }

// ============ COURSE OVERVIEW ============
function alphabetCourseRenderOverview() {
  const app = document.getElementById('app'), progress = alphabetCourseGetProgress(), nextLesson = alphabetCourseGetNextLesson(), totalXP = Progress.getXP();
  let currentLevel = 1, xpIntoLevel = totalXP, xpForNextLevel = 110;
  while (xpIntoLevel >= xpForNextLevel && currentLevel < 100) { xpIntoLevel -= xpForNextLevel; currentLevel++; xpForNextLevel = 100 + currentLevel * 10; }
  const xpPercent = currentLevel >= 100 ? 100 : Math.round(xpIntoLevel / xpForNextLevel * 100);
  app.innerHTML = `<div class="home-topbar-row"><section class="home-topbar"><div class="home-profile"><div class="home-profile-avatar"><span class="home-avatar-person">👤</span></div><div class="home-profile-name"><span>Гость</span><span class="home-profile-arrow">⌄</span></div><div class="home-level-capsule"><div class="home-level-badge"><img src="images/icon-rank-star.png" class="home-rank-star" alt=""><span>Уровень ${currentLevel}</span><span class="home-rank-name">Стажёр</span></div><div class="home-xp-bar"><div class="home-xp-fill" style="width:${xpPercent}%"></div></div><div class="home-xp-value">${xpIntoLevel} / ${xpForNextLevel} XP</div></div></div></section><div class="home-top-actions"><button type="button" class="home-notifications" aria-label="Уведомления"><img src="images/icon-notification.png" class="home-notification-icon" alt=""><img src="images/icon-notification-new.png" class="home-notification-icon home-notification-icon-new" alt=""></button></div></div><div class="alphabet-course-page"><header class="alphabet-course-hero"><div class="alphabet-course-hero-copy"><span class="alphabet-course-eyebrow">КУРС КОРЕЙСКОГО АЛФАВИТА</span><h1>한글 — Хангыль и правила чтения</h1><p>От первых букв до уверенного чтения корейских слов. Последовательно изучай теорию, выполняй задания и открывай новые темы.</p><a class="alphabet-course-continue" href="#/alphabet/lesson/${nextLesson.id}/preview">${progress.completed ? 'Продолжить обучение' : 'Начать обучение'}<span>→</span></a></div><div class="alphabet-course-overall"><span class="alphabet-course-overall-label">ОБЩИЙ ПРОГРЕСС</span><div class="alphabet-course-overall-count"><strong>${progress.completed}</strong><span>/ ${progress.total} уроков</span></div><div class="alphabet-course-progress-track"><div class="alphabet-course-progress-fill" style="width:${progress.percentage}%"></div></div><span class="alphabet-course-overall-percent">${progress.percentage}% завершено</span></div></header><div class="alphabet-course-section-heading"><div><span class="alphabet-course-eyebrow">ТВОЙ УЧЕБНЫЙ ПУТЬ</span><h2>Программа обучения</h2></div><span class="alphabet-course-total">${ALPHABET_COURSE_STAGES.length} этапа · ${progress.total} уроков</span></div><div class="alphabet-course-stages">${ALPHABET_COURSE_STAGES.map(alphabetCourseRenderStage).join('')}</div></div>`;
}

// ============ LESSON PREVIEW ============
function alphabetCourseClosePreview() { alphabetCourseNavigate('#/alphabet'); }
function alphabetCourseRenderPreview(lessonId) {
  const app = document.getElementById('app'), lesson = alphabetCourseGetLesson(lessonId);
  if (!lesson) return alphabetCourseRenderNotFound();
  const preview = ALPHABET_LESSON_PREVIEWS[lessonId], visual = ALPHABET_LESSON_VISUALS[lessonId] || { label: '한글', letters: ['ㄱ', 'ㅏ', '가'], caption: 'КОРЕЙСКИЙ АЛФАВИТ' };
  const stage = ALPHABET_COURSE_STAGES.find(item => item.lessons.some(entry => entry.id === lesson.id)), ready = Boolean(preview), status = alphabetCourseGetStatus(lessonId), number = String(lesson.id).padStart(2, '0');
  app.insertAdjacentHTML('beforeend', `<div class="alphabet-preview-overlay" id="alphabet-course-preview" onclick="alphabetCourseClosePreview()"><section class="alphabet-preview-modal" role="dialog" aria-modal="true" aria-labelledby="alphabet-preview-title" onclick="event.stopPropagation()"><button type="button" class="alphabet-preview-close" aria-label="Закрыть" onclick="alphabetCourseClosePreview()">×</button><div class="alphabet-preview-visual"><span class="alphabet-preview-visual-label">${escapeHtml(visual.label)}</span><span class="alphabet-preview-number">УРОК ${number}</span><div class="alphabet-preview-visual-letters">${visual.letters.map(letter => `<span>${escapeHtml(letter)}</span>`).join('')}</div><small>${escapeHtml(visual.caption)}</small></div><div class="alphabet-preview-content"><span class="alphabet-course-eyebrow">ЭТАП ${stage.id} · УРОК ${number}</span><h2 id="alphabet-preview-title">${escapeHtml(lesson.title)}</h2><p class="alphabet-preview-description">${ready ? escapeHtml(preview.description) : 'Подробное содержание этого урока пока готовится.'}</p>${ready ? `<div class="alphabet-preview-section alphabet-preview-topics"><h3>Что изучим</h3><ul>${preview.topics.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul></div><div class="alphabet-preview-section alphabet-preview-outcomes"><h3>Чему научимся</h3><ul>${preview.outcomes.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul></div><div class="alphabet-preview-reward"><span>✦</span><div><strong>Награда за урок</strong><small>Опыт за успешное завершение</small></div><b>+${preview.xp} XP</b></div><a class="alphabet-preview-start" href="#/alphabet/lesson/${lesson.id}/theory">${status === 'in_progress' ? 'Продолжить урок' : status === 'completed' ? 'Повторить урок' : 'Начать урок'} <span>→</span></a>` : `<div class="alphabet-preview-coming">Материалы урока будут добавлены по мере разработки курса.</div><button type="button" class="alphabet-preview-start" disabled>Урок готовится</button>`}</div></section></div>`);
}

// ============ THEORY AUDIO BOARD ============
function alphabetCourseRenderTheoryAudioBoard(title, items, hint = '', columnsOverride = null) { const columns = columnsOverride || (items.length === 1 ? 1 : items.length >= 5 ? 3 : 2); return `<div class="alphabet-theory-audio-board"><div class="alphabet-theory-audio-board-heading"><span>${title}</span><small>АУДИОПРИМЕРЫ</small></div><div class="alphabet-theory-audio-board-grid" style="--audio-columns:${columns}">${items.map(([audio, label]) => `<button type="button" onclick="alphabetCoursePlayAudio('${audio}')" aria-label="Прослушать ${audio}"><strong>${escapeHtml(audio)}</strong><span>${escapeHtml(label)}</span><i>▶</i></button>`).join('')}</div>${hint ? `<p class="alphabet-theory-audio-board-hint">${hint}</p>` : ''}</div>`; }

// ============ THEORY PAGE ============
let alphabetCourseTheorySlide = 0;
function alphabetCourseGetTheory(lessonId) { return ({ 1: ALPHABET_LESSON_1_THEORY, 2: ALPHABET_LESSON_2_THEORY, 3: ALPHABET_LESSON_3_THEORY, 4: ALPHABET_LESSON_4_THEORY, 5: ALPHABET_LESSON_5_THEORY })[Number(lessonId)] || null; }
function alphabetCourseTheoryChangeSlide(lessonId, direction) { const theory = alphabetCourseGetTheory(lessonId); if (!theory) return; alphabetCourseTheorySlide = Math.max(0, Math.min(theory.length - 1, alphabetCourseTheorySlide + direction)); alphabetCourseRenderTheory(lessonId, alphabetCourseTheorySlide); }
function alphabetCourseRenderTheory(lessonId, slideIndex = 0) {
  const app = document.getElementById('app'), lesson = alphabetCourseGetLesson(lessonId), theory = alphabetCourseGetTheory(lessonId);
  if (!lesson) return alphabetCourseRenderNotFound();
  if (!theory) return alphabetCourseRenderPlaceholder(lesson);
  if (alphabetCourseGetStatus(lessonId) !== 'completed') alphabetCourseSetStatus(lessonId, 'in_progress');
  const total = theory.length;
  alphabetCourseTheorySlide = Math.max(0, Math.min(total - 1, slideIndex));
  const index = alphabetCourseTheorySlide, section = theory[index], percentage = Math.round((index + 1) / total * 100);
  app.innerHTML = `<div class="alphabet-course-page alphabet-lesson-page alphabet-theory-page alphabet-immersive-page alphabet-theory-editorial-page"><div class="alphabet-immersive-topbar"><a class="alphabet-immersive-exit" href="#/alphabet"><span>←</span> К программе</a><div class="alphabet-immersive-mode"><span></span> ПРЕЗЕНТАЦИЯ</div></div><main class="alphabet-immersive-main"><section class="alphabet-theory-presentation alphabet-theory-presentation-editorial" data-lesson="${lessonId}" data-slide="${index}"><div class="alphabet-theory-presentation-top"><span>СЛАЙД ${String(index + 1).padStart(2, '0')} ИЗ ${total}</span><strong>${percentage}%</strong></div><div class="alphabet-theory-presentation-progress"><div class="alphabet-theory-presentation-progress-fill" style="width:${percentage}%"></div></div><div class="alphabet-theory-slide-layout"><div class="alphabet-theory-slide-copy"><span class="alphabet-theory-eyebrow">${section.eyebrow}</span><h2>${section.title}</h2><div class="alphabet-theory-lead">${section.lead}</div><div class="alphabet-theory-slide-content">${section.content}</div></div><div class="alphabet-theory-visual">${section.visual}</div></div><div class="alphabet-theory-presentation-controls"><button type="button" class="alphabet-theory-slide-button" onclick="alphabetCourseTheoryChangeSlide(${lessonId},-1)" ${index === 0 ? 'disabled' : ''}>← Назад</button>${index === total - 1 ? `<button type="button" class="alphabet-theory-slide-button primary" onclick="alphabetCourseNavigate('#/alphabet/lesson/${lessonId}/practice')">Перейти к практике →</button>` : `<button type="button" class="alphabet-theory-slide-button primary" onclick="alphabetCourseTheoryChangeSlide(${lessonId},1)">Далее →</button>`}</div></section></main></div>`;
}

// ============ PRACTICE DATA HELPERS ============
function alphabetCourseGetTasks(lessonId) { return ({ 1: ALPHABET_LESSON_1_TASKS, 2: ALPHABET_LESSON_2_TASKS, 3: ALPHABET_LESSON_3_TASKS, 4: ALPHABET_LESSON_4_TASKS, 5: ALPHABET_LESSON_5_TASKS })[Number(lessonId)] || null; }

const ALPHABET_LESSON_PRACTICE_VERSIONS = { 1: 2, 2: 2, 3: 2, 4: 2, 5: 2 };

function alphabetCourseGetPracticeData(lessonId) { const state = alphabetCourseGetLessonState(lessonId), version = ALPHABET_LESSON_PRACTICE_VERSIONS[lessonId] || 1; if (state.practiceVersion !== version) return { current: 0, answers: {} }; return state.practice || { current: 0, answers: {} }; }

// ============ PRACTICE MODES ============
let alphabetCoursePracticeMode = 'normal';
let alphabetCourseActiveLessonId = 1;
let alphabetCourseReplayPractice = {};
function alphabetCourseGetReplayPracticeData(lessonId) { return alphabetCourseReplayPractice[lessonId] || { current: 0, answers: {} }; }
function alphabetCourseGetActivePracticeData(lessonId) { return alphabetCoursePracticeMode === 'replay' ? alphabetCourseGetReplayPracticeData(lessonId) : alphabetCourseGetPracticeData(lessonId); }
function alphabetCourseSaveActivePracticeData(lessonId, practice) { if (alphabetCoursePracticeMode === 'replay') { alphabetCourseReplayPractice[lessonId] = practice; return; } const version = ALPHABET_LESSON_PRACTICE_VERSIONS[lessonId] || 1; alphabetCourseSetStatus(lessonId, alphabetCoursePracticeMode === 'expanded' ? 'completed' : 'in_progress', { practice, practiceVersion: version }); }
function alphabetCourseStartReplay(lessonId = alphabetCourseActiveLessonId) { alphabetCourseActiveLessonId = Number(lessonId); alphabetCoursePracticeMode = 'replay'; alphabetCourseReplayPractice[lessonId] = { current: 0, answers: {} }; alphabetCourseNavigate(`#/alphabet/lesson/${lessonId}/replay`); }
function alphabetCourseStartExpandedPractice(lessonId) { lessonId = Number(lessonId); const tasks = alphabetCourseGetTasks(lessonId) || [], previous = alphabetCourseGetPracticeData(lessonId), answers = { ...(previous.answers || {}) }, current = tasks.findIndex(task => !answers[task.id]?.checked); if (current < 0) return alphabetCourseNavigate(`#/alphabet/lesson/${lessonId}/result`); alphabetCourseActiveLessonId = lessonId; alphabetCoursePracticeMode = 'expanded'; alphabetCourseSetStatus(lessonId, 'completed', { practice: { ...previous, current, answers } }); alphabetCourseNavigate(`#/alphabet/lesson/${lessonId}/expanded`); }
function alphabetCourseNormalizeText(value) { return String(value || '').trim().replace(/\s+/g, ''); }

// ============ SYLLABLE BUILDER ============
function alphabetCourseComposeSyllable(consonant, vowel) { const consonants = ['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'], vowels = ['ㅏ','ㅐ','ㅑ','ㅒ','ㅓ','ㅔ','ㅕ','ㅖ','ㅗ','ㅘ','ㅙ','ㅚ','ㅛ','ㅜ','ㅝ','ㅞ','ㅟ','ㅠ','ㅡ','ㅢ','ㅣ']; const initialIndex = consonants.indexOf(consonant), vowelIndex = vowels.indexOf(vowel); if (initialIndex < 0 || vowelIndex < 0) return ''; return String.fromCharCode(0xAC00 + (initialIndex * 21 + vowelIndex) * 28); }
function alphabetCourseGetJamoRole(letter) { if ('ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'.includes(letter)) return 'consonant'; if ('ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'.includes(letter)) return 'vowel'; return ''; }
function alphabetCourseGetVowelLayout(vowel) { return 'ㅏㅐㅑㅒㅓㅔㅕㅖㅣ'.includes(vowel) ? 'vertical' : 'horizontal'; }
// ============ INTERACTIVE SYLLABLE BUILDER ============
function alphabetCourseRenderSyllableBuilder(task, savedAnswers = {}, disabled = '', checked = false, isCorrect = false) {
  const letters = task.letters || [...(task.consonants || []), ...(task.vowels || []).slice(0, 4)];
  const consonants = [...new Set(letters.filter(letter => alphabetCourseGetJamoRole(letter) === 'consonant'))];
  const vowels = [...new Set(letters.filter(letter => alphabetCourseGetJamoRole(letter) === 'vowel'))];
  const consonant = consonants.includes(savedAnswers.consonant) ? savedAnswers.consonant : '';
  const vowel = vowels.includes(savedAnswers.vowel) ? savedAnswers.vowel : '';
  const layout = alphabetCourseGetVowelLayout(vowel || 'ㅏ');
  const syllable = consonant && vowel ? alphabetCourseComposeSyllable(consonant, vowel) : '';
  const controlsDisabled = Boolean(disabled || checked);
  const disabledAttr = controlsDisabled ? 'disabled' : '';

  const renderTile = (letter, role, selected) => `
    <button type="button" class="alphabet-syllable-tile ${selected ? 'is-selected' : ''}" data-letter="${escapeHtml(letter)}" data-role="${role}" aria-label="${role === 'consonant' ? 'Согласная' : 'Гласная'} ${escapeHtml(letter)}" aria-pressed="${selected}" onclick="alphabetCourseSelectBuildLetter(this)" ${disabledAttr}>
      <span class="alphabet-syllable-tile-letter">${escapeHtml(letter)}</span>
      <span class="alphabet-syllable-tile-check" aria-hidden="true">✓</span>
    </button>`;

  const renderGroup = (title, role, items, selected) => `
    <section class="alphabet-syllable-pool-group ${selected ? 'is-complete' : ''}" data-role-group="${role}">
      <div class="alphabet-syllable-pool-header">
        <div class="alphabet-syllable-pool-heading">
          <span class="alphabet-syllable-pool-step">${role === 'consonant' ? '01' : '02'}</span>
          <span class="alphabet-syllable-pool-title">${title}</span>
        </div>
        <span class="alphabet-syllable-pool-status">${selected ? 'Выбрана' : 'Выбери одну'}</span>
      </div>
      <div class="alphabet-syllable-pool">
        ${items.map(letter => renderTile(letter, role, selected === letter)).join('')}
      </div>
    </section>`;

  const block = checked
    ? `<div class="alphabet-syllable-block is-assembled ${isCorrect ? 'is-correct' : 'is-review'}" data-layout="${layout}">
        <span class="alphabet-syllable-slot consonant-slot filled">${escapeHtml(consonant)}</span>
        <span class="alphabet-syllable-slot vowel-slot filled">${escapeHtml(vowel)}</span>
        <span class="alphabet-syllable-assembled-value" aria-label="Слог ${escapeHtml(syllable)}">${escapeHtml(syllable)}</span>
      </div>`
    : `<div class="alphabet-syllable-block" data-layout="${layout}">
        <span class="alphabet-syllable-slot consonant-slot ${consonant ? 'filled' : ''}">${consonant || '·'}</span>
        <span class="alphabet-syllable-slot vowel-slot ${vowel ? 'filled' : ''}">${vowel || '·'}</span>
      </div>`;

  const hint = checked
    ? `${consonant} + ${vowel} = ${syllable}`
    : consonant && vowel
      ? 'Слог собран. Можно проверить ответ.'
      : consonant || vowel
        ? `${consonant ? 'Согласная' : 'Гласная'} выбрана. Добавь вторую букву.`
        : 'Выбери одну согласную и одну гласную.';

  return `
    <div class="alphabet-syllable-builder ${checked ? 'is-checked' : ''}">
      <div class="alphabet-syllable-builder-stage ${checked ? `is-checked ${isCorrect ? 'is-correct' : 'is-review'}` : ''}">
        <div class="alphabet-syllable-builder-header">
          <span class="alphabet-syllable-builder-label">${checked ? 'ПОЛУЧИВШИЙСЯ СЛОГ' : 'СОБЕРИ СЛОГ'}</span>
        </div>

        <div class="alphabet-syllable-builder-workspace">
          ${block}
        </div>

        <div class="alphabet-syllable-builder-footer">
          <span class="alphabet-syllable-builder-hint" aria-live="polite">${hint}</span>
          ${checked ? '' : `<button type="button" class="alphabet-syllable-reset" onclick="alphabetCourseResetBuildLetter(this)" ${consonant || vowel ? '' : 'disabled'}>Сбросить</button>`}
        </div>
      </div>

      <div class="alphabet-syllable-pools">
        ${renderGroup('Согласные', 'consonant', consonants, consonant)}
        ${renderGroup('Гласные', 'vowel', vowels, vowel)}
      </div>

      <input type="hidden" name="consonant" value="${escapeHtml(consonant)}" ${disabledAttr}>
      <input type="hidden" name="vowel" value="${escapeHtml(vowel)}" ${disabledAttr}>
    </div>`;
}

function alphabetCourseSelectBuildLetter(button) {
  const form = button.closest('form'), role = button.dataset.role, letter = button.dataset.letter;
  if (!form || !['consonant', 'vowel'].includes(role) || !letter || button.disabled) return;
  const input = form.querySelector(`input[name="${role}"]`);
  if (!input) return;
  input.value = input.value === letter ? '' : letter;
  alphabetCourseUpdateSyllableBuilder(form);
}

function alphabetCourseUpdateSyllableBuilder(form) {
  if (!form) return;
  const consonantInput = form.querySelector('input[name="consonant"]');
  const vowelInput = form.querySelector('input[name="vowel"]');
  const block = form.querySelector('.alphabet-syllable-block');
  if (!consonantInput || !vowelInput || !block) return;

  const consonant = consonantInput.value, vowel = vowelInput.value;
  const syllable = consonant && vowel ? alphabetCourseComposeSyllable(consonant, vowel) : '';

  block.dataset.layout = alphabetCourseGetVowelLayout(vowel || 'ㅏ');

  const consonantSlot = block.querySelector('.consonant-slot');
  const vowelSlot = block.querySelector('.vowel-slot');

  consonantSlot.textContent = consonant || '·';
  vowelSlot.textContent = vowel || '·';
  consonantSlot.classList.toggle('filled', Boolean(consonant));
  vowelSlot.classList.toggle('filled', Boolean(vowel));

  form.querySelectorAll('.alphabet-syllable-tile').forEach(tile => {
    const selected = tile.dataset.letter === (tile.dataset.role === 'consonant' ? consonant : vowel);
    tile.classList.toggle('is-selected', selected);
    tile.setAttribute('aria-pressed', String(selected));
  });

  form.querySelectorAll('.alphabet-syllable-pool-group').forEach(group => {
    const selected = group.dataset.roleGroup === 'consonant' ? consonant : vowel;
    group.classList.toggle('is-complete', Boolean(selected));
    const status = group.querySelector('.alphabet-syllable-pool-status');
    if (status) status.textContent = selected ? 'Выбрана' : 'Выбери одну';
  });

  const stage = form.querySelector('.alphabet-syllable-builder-stage');
  const hint = form.querySelector('.alphabet-syllable-builder-hint');
  const reset = form.querySelector('.alphabet-syllable-reset');

  if (stage) stage.classList.toggle('is-ready', Boolean(syllable));

  if (hint) {
    hint.textContent = syllable
      ? 'Слог собран. Можно проверить ответ.'
      : consonant || vowel
        ? `${consonant ? 'Согласная' : 'Гласная'} выбрана. Добавь вторую букву.`
        : 'Выбери одну согласную и одну гласную.';
  }

  if (reset) reset.disabled = !consonant && !vowel;
}

function alphabetCourseResetBuildLetter(button) {
  const form = button.closest('form');
  if (!form || button.disabled) return;
  const consonantInput = form.querySelector('input[name="consonant"]');
  const vowelInput = form.querySelector('input[name="vowel"]');
  if (!consonantInput || !vowelInput) return;
  consonantInput.value = '';
  vowelInput.value = '';
  alphabetCourseUpdateSyllableBuilder(form);
}

// ============ MATCHING: СОЕДИНЯЕМ ПАРЫ ============
function alphabetCourseRenderMatching(task, savedAnswers = {}, disabled = '') {
  const matched = new Set(savedAnswers.matches || []);
  const rightOrder = task.rightOrder || task.pairs.map((_, index) => index);
  const renderItem = (side, index, value) => {
    const done = matched.has(index);
    return `<button type="button" class="alphabet-match-item ${done ? 'is-matched' : ''}" data-side="${side}" data-pair-index="${index}" aria-pressed="false" onclick="alphabetCourseSelectMatchItem(this)" ${disabled || done ? 'disabled' : ''}>${escapeHtml(value)}</button>`;
  };
  return `<div class="alphabet-match-board"><div class="alphabet-match-column"><span class="alphabet-match-label">ПЕРВАЯ КОЛОНКА</span>${task.pairs.map((pair, index) => renderItem('left', index, pair.left)).join('')}</div><div class="alphabet-match-column"><span class="alphabet-match-label">ВТОРАЯ КОЛОНКА</span>${rightOrder.map(index => renderItem('right', index, task.pairs[index].right)).join('')}</div><input type="hidden" name="matches" value="${escapeHtml(JSON.stringify([...matched]))}" ${disabled}></div>`;
}

function alphabetCourseSelectMatchItem(button) {
  const form = button.closest('form'), input = form?.querySelector('[name="matches"]');
  if (!form || !input || button.disabled || form.dataset.matchBusy === 'true') return;
  let matched = [];
  try { matched = JSON.parse(input.value || '[]'); } catch (error) {}
  const index = Number(button.dataset.pairIndex), side = button.dataset.side;
  if (matched.includes(index)) return;
  const key = side === 'left' ? 'matchLeft' : 'matchRight';
  if (button.classList.contains('is-selected')) {
    button.classList.remove('is-selected');
    delete form.dataset[key];
    return;
  }
  form.querySelectorAll(`[data-side="${side}"].is-selected`).forEach(item => item.classList.remove('is-selected'));
  button.classList.add('is-selected');
  form.dataset[key] = String(index);
  const left = form.dataset.matchLeft, right = form.dataset.matchRight;
  if (left === undefined || right === undefined) return;
  const leftButton = form.querySelector(`[data-side="left"][data-pair-index="${left}"]`);
  const rightButton = form.querySelector(`[data-side="right"][data-pair-index="${right}"]`);
  if (left === right) {
    matched.push(index);
    input.value = JSON.stringify(matched);
    [leftButton, rightButton].forEach(item => { item?.classList.remove('is-selected'); item?.classList.add('is-matched'); if (item) item.disabled = true; });
    delete form.dataset.matchLeft;
    delete form.dataset.matchRight;
  } else {
    form.dataset.matchBusy = 'true';
    [leftButton, rightButton].forEach(item => item?.classList.add('is-mismatch'));
    setTimeout(() => {
      [leftButton, rightButton].forEach(item => item?.classList.remove('is-selected', 'is-mismatch'));
      delete form.dataset.matchLeft;
      delete form.dataset.matchRight;
      delete form.dataset.matchBusy;
    }, 500);
  }
}

// ============ MISSING LETTER: ВОССТАНАВЛИВАЕМ БУКВУ ============
function alphabetCourseRenderMissingLetter(task, savedAnswers = {}, disabled = '') {
  const answer = savedAnswers.answer || '', base = task.base || '', vowel = task.vowel || '';
  const result = answer ? (base ? `${base} + ${answer}` : alphabetCourseComposeSyllable(answer, vowel)) : '·';
  return `<div class="alphabet-missing-builder" data-base="${escapeHtml(base)}" data-vowel="${escapeHtml(vowel)}"><div class="alphabet-missing-pattern">${escapeHtml(task.pattern)}</div><div class="alphabet-missing-result"><span>ТВОЙ РЕЗУЛЬТАТ</span><strong>${escapeHtml(result)}</strong></div><div class="alphabet-missing-tiles">${task.letters.map(letter => `<button type="button" class="alphabet-missing-tile ${answer === letter ? 'is-selected' : ''}" data-letter="${letter}" aria-pressed="${answer === letter}" onclick="alphabetCourseSelectMissingLetter(this)" ${disabled}>${letter}</button>`).join('')}</div><input type="hidden" name="answer" value="${escapeHtml(answer)}" ${disabled}></div>`;
}

function alphabetCourseSelectMissingLetter(button) {
  const form = button.closest('form'), input = form?.querySelector('[name="answer"]'), builder = form?.querySelector('.alphabet-missing-builder');
  if (!form || !input || !builder || button.disabled) return;
  const letter = button.dataset.letter;
  input.value = input.value === letter ? '' : letter;
  form.querySelectorAll('.alphabet-missing-tile').forEach(tile => {
    const selected = tile.dataset.letter === input.value;
    tile.classList.toggle('is-selected', selected);
    tile.setAttribute('aria-pressed', String(selected));
  });
  const result = builder.querySelector('.alphabet-missing-result strong');
  result.textContent = input.value ? (builder.dataset.base ? `${builder.dataset.base} + ${input.value}` : alphabetCourseComposeSyllable(input.value, builder.dataset.vowel)) : '·';
}

// ============ SEQUENCE BUILDER: СОБИРАЕМ СЛОВО ============
function alphabetCourseRenderSequenceBuilder(task, savedAnswers = {}, disabled = '') {
  const sequence = Array.isArray(savedAnswers.sequence) ? savedAnswers.sequence : [];
  const slots = task.correct.map((_, position) => {
    const tileIndex = sequence[position];
    const value = Number.isInteger(tileIndex) ? task.tiles[tileIndex] : '';
    return `<div class="alphabet-sequence-slot">${value ? `<button type="button" data-position="${position}" onclick="alphabetCourseRemoveSequenceTile(this)" ${disabled}>${escapeHtml(value)} <span>×</span></button>` : '<span>+</span>'}</div>`;
  }).join('');
  return `<div class="alphabet-sequence-builder" data-locked="${Boolean(disabled)}"><div class="alphabet-sequence-answer">${slots}</div><span class="alphabet-sequence-hint">Нажимай на слоги в правильном порядке. Чтобы убрать слог, нажми на него сверху.</span><div class="alphabet-sequence-pool">${task.tiles.map((tile, index) => { const used = sequence.includes(index); return `<button type="button" class="alphabet-sequence-tile ${used ? 'is-used' : ''}" data-index="${index}" data-value="${escapeHtml(tile)}" aria-pressed="${used}" onclick="alphabetCourseSelectSequenceTile(this)" ${disabled || used ? 'disabled' : ''}>${escapeHtml(tile)}</button>`; }).join('')}</div><input type="hidden" name="sequence" value="${escapeHtml(JSON.stringify(sequence))}" ${disabled}></div>`;
}

function alphabetCourseUpdateSequenceBuilder(form, sequence) {
  const input = form.querySelector('[name="sequence"]'), locked = form.querySelector('.alphabet-sequence-builder')?.dataset.locked === 'true';
  if (!input) return;
  input.value = JSON.stringify(sequence);
  form.querySelectorAll('.alphabet-sequence-slot').forEach((slot, position) => {
    const tileIndex = sequence[position];
    const tile = Number.isInteger(tileIndex) ? form.querySelector(`.alphabet-sequence-tile[data-index="${tileIndex}"]`) : null;
    slot.innerHTML = tile ? `<button type="button" data-position="${position}" onclick="alphabetCourseRemoveSequenceTile(this)" ${locked ? 'disabled' : ''}>${escapeHtml(tile.dataset.value)} <span>×</span></button>` : '<span>+</span>';
  });
  form.querySelectorAll('.alphabet-sequence-tile').forEach(tile => {
    const used = sequence.includes(Number(tile.dataset.index));
    tile.classList.toggle('is-used', used);
    tile.setAttribute('aria-pressed', String(used));
    tile.disabled = locked || used;
  });
}

function alphabetCourseSelectSequenceTile(button) {
  const form = button.closest('form'), input = form?.querySelector('[name="sequence"]');
  if (!form || !input || button.disabled) return;
  const sequence = JSON.parse(input.value || '[]'), index = Number(button.dataset.index);
  if (sequence.includes(index)) return;
  if (sequence.length >= form.querySelectorAll('.alphabet-sequence-slot').length) return;
  sequence.push(index);
  alphabetCourseUpdateSequenceBuilder(form, sequence);
}

function alphabetCourseRemoveSequenceTile(button) {
  const form = button.closest('form'), input = form?.querySelector('[name="sequence"]');
  if (!form || !input || button.disabled) return;
  const sequence = JSON.parse(input.value || '[]');
  sequence.splice(Number(button.dataset.position), 1);
  alphabetCourseUpdateSequenceBuilder(form, sequence);
}

// ============ WORD TAP: НАХОДИМ СЛОГ В СЛОВЕ ============
function alphabetCourseRenderWordTap(task, savedAnswers = {}, disabled = '') {
  const answer = savedAnswers.answer ?? '';
  return `<div class="alphabet-word-tap"><div class="alphabet-word-tap-blocks">${task.wordSyllables.map((syllable, index) => `<button type="button" class="alphabet-word-tap-tile ${Number(answer) === index ? 'is-selected' : ''}" data-index="${index}" data-syllable="${syllable}" aria-pressed="${Number(answer) === index}" onclick="alphabetCourseSelectWordSyllable(this)" ${disabled}>${escapeHtml(syllable)}</button>`).join('')}</div><input type="hidden" name="answer" value="${answer}" ${disabled}></div>`;
}

function alphabetCourseSelectWordSyllable(button) {
  const form = button.closest('form'), input = form?.querySelector('[name="answer"]');
  if (!form || !input || button.disabled) return;
  input.value = button.dataset.index;
  form.querySelectorAll('.alphabet-word-tap-tile').forEach(tile => {
    const selected = tile === button;
    tile.classList.toggle('is-selected', selected);
    tile.setAttribute('aria-pressed', String(selected));
  });
  alphabetCoursePlayRecordedTaskAudio(button.dataset.syllable);
}

// ============ ANSWER CHECKING ============
function alphabetCourseCheckTask(task, form) {
  const formData = new FormData(form), answers = {};
  let correct = 0, total = 0;

  if (['choice', 'sound-choice', 'letter-sound', 'sound-compare', 'audio-set-choice', 'word-tap'].includes(task.type)) {
    const raw = formData.get('answer'), answer = raw === null || raw === '' ? -1 : Number(raw);
    answers.answer = answer;
    total = 1;
    correct = answer === task.correct ? 1 : 0;
  }

  if (task.type === 'missing-letter') {
    const answer = String(formData.get('answer') || '');
    answers.answer = answer;
    total = 1;
    correct = answer === task.correct ? 1 : 0;
  }

  if (task.type === 'syllable-build') {
    const consonant = formData.get('consonant') || '';
    const vowel = formData.get('vowel') || '';
    answers.consonant = consonant;
    answers.vowel = vowel;
    total = 1;
    correct = consonant === task.correct.consonant && vowel === task.correct.vowel ? 1 : 0;
  }

  if (task.type === 'matching') {
    let matches = [];
    try { matches = JSON.parse(formData.get('matches') || '[]'); } catch (error) {}
    answers.matches = matches;
    total = task.pairs.length;
    correct = new Set(matches).size;
  }

  if (task.type === 'sequence-build') {
    let sequence = [];
    try { sequence = JSON.parse(formData.get('sequence') || '[]'); } catch (error) {}
    answers.sequence = sequence;
    const values = sequence.map(index => task.tiles[index]);
    total = 1;
    correct = values.length === task.correct.length && values.every((value, index) => value === task.correct[index]) ? 1 : 0;
  }

  if (task.type === 'select') task.fields.forEach(field => {
    const raw = formData.get(field.id), answer = raw === null || raw === '' ? -1 : Number(raw);
    answers[field.id] = answer;
    total++;
    if (answer === field.correct) correct++;
  });

  if (task.type === 'text') task.fields.forEach(field => {
    const answer = alphabetCourseNormalizeText(formData.get(field.id));
    answers[field.id] = answer;
    total++;
    if (answer === field.correct) correct++;
  });

  return { answers, correct, total };
}

// ============ TASK RENDERER ============
function alphabetCourseRenderTask(task, savedAnswer, isLast) {
  const savedAnswers = savedAnswer?.answers || {}, disabled = savedAnswer?.checked ? 'disabled' : '';
  let fieldsHTML = '';
  if (['choice', 'sound-choice', 'sound-compare'].includes(task.type)) fieldsHTML = `<div class="alphabet-task-options">${task.options.map((option, index) => `<label class="alphabet-task-option"><input type="radio" name="answer" value="${index}" ${savedAnswers.answer === index ? 'checked' : ''} ${disabled} required><span>${escapeHtml(option)}</span></label>`).join('')}</div>`;
  if (task.type === 'letter-sound') fieldsHTML = `<div class="alphabet-audio-options">${task.audioOptions.map((option, index) => `<label class="alphabet-audio-option ${savedAnswers.answer === index ? 'selected' : ''}"><input type="radio" name="answer" value="${index}" ${savedAnswers.answer === index ? 'checked' : ''} ${disabled} required><span class="alphabet-audio-option-number">${String(index + 1).padStart(2, '0')}</span><button type="button" class="alphabet-audio-option-play" aria-label="Прослушать вариант ${index + 1}" onclick="event.preventDefault();event.stopPropagation();alphabetCoursePlayRecordedTaskAudio('${option}')">▶</button></label>`).join('')}</div>`;
  if (task.type === 'syllable-build') fieldsHTML = alphabetCourseRenderSyllableBuilder(task, savedAnswers, disabled, Boolean(savedAnswer?.checked), savedAnswer?.correct === savedAnswer?.total);
  if (task.type === 'audio-set-choice') fieldsHTML = `<input type="hidden" name="answer" value="${savedAnswers.answer ?? ''}" ${disabled}>`;
  if (task.type === 'matching') fieldsHTML = alphabetCourseRenderMatching(task, savedAnswers, disabled);
  if (task.type === 'missing-letter') fieldsHTML = alphabetCourseRenderMissingLetter(task, savedAnswers, disabled);
  if (task.type === 'sequence-build') fieldsHTML = alphabetCourseRenderSequenceBuilder(task, savedAnswers, disabled);
  if (task.type === 'word-tap') fieldsHTML = alphabetCourseRenderWordTap(task, savedAnswers, disabled);
  if (task.type === 'select') {
    alphabetCourseInstallSelectCloseHandler();
    fieldsHTML = `<div class="alphabet-task-fields">${task.fields.map(field => { const index = Number.isInteger(savedAnswers[field.id]) ? savedAnswers[field.id] : -1, label = index >= 0 ? field.options[index] : 'Выбери вариант...'; return `<div class="alphabet-task-field"><span>${escapeHtml(field.label)}</span><div class="alphabet-custom-select"><input type="hidden" name="${escapeHtml(field.id)}" value="${index >= 0 ? index : ''}" ${disabled}><button type="button" class="alphabet-custom-select-trigger" aria-haspopup="listbox" aria-expanded="false" onclick="alphabetCourseToggleSelect(this)" ${disabled}><span class="alphabet-custom-select-value ${index >= 0 ? 'selected' : 'placeholder'}">${escapeHtml(label)}</span><span class="alphabet-custom-select-arrow"></span></button><div class="alphabet-custom-select-menu" role="listbox">${field.options.map((option, i) => `<button type="button" class="alphabet-custom-select-option ${index === i ? 'selected' : ''}" role="option" aria-selected="${index === i}" data-value="${i}" onclick="alphabetCourseChooseSelect(this)">${escapeHtml(option)}</button>`).join('')}</div></div></div>`; }).join('')}</div>`;
  }
  if (task.type === 'text') fieldsHTML = `<div class="alphabet-task-fields">${task.fields.map(field => `<label class="alphabet-task-field"><span class="alphabet-task-word">${escapeHtml(field.label)}</span><input type="text" name="${field.id}" placeholder="Например: 한+국" value="${escapeHtml(savedAnswers[field.id] || '')}" ${disabled}></label>`).join('')}</div>`;
  const isCorrect = savedAnswer?.correct === savedAnswer?.total;
const feedbackTitle = task.type === 'syllable-build'
  ? (isCorrect ? 'Слог собран правильно!' : 'Проверь сочетание букв')
  : `${savedAnswer?.correct} из ${savedAnswer?.total} правильно`;
const feedback = savedAnswer?.checked ? `<div class="alphabet-task-feedback ${isCorrect ? 'success' : 'review'}"><strong>${feedbackTitle}</strong><p>${escapeHtml(task.explanation)}</p></div>` : '';
const action = savedAnswer?.checked ? `<button type="button" class="alphabet-course-continue" onclick="alphabetCourseNextTask()">${isLast ? 'Посмотреть результат' : 'Следующее задание'} <span>→</span></button>` : `<button type="submit" class="alphabet-course-continue">Проверить ответ <span>→</span></button>`;
  return `<form class="alphabet-task-form" onsubmit="alphabetCourseSubmitTask(event)">${fieldsHTML}${feedback}<div class="alphabet-task-actions">${action}</div></form>`;
}

// ============ TASK QUESTION MEDIA ============
function alphabetCourseSelectAudioOption(button) {
  const card = button.closest('.alphabet-task-card'), form = card?.querySelector('.alphabet-task-form'), input = form?.querySelector('input[name="answer"]');
  if (!input || button.disabled) return;
  input.value = button.dataset.index;
  card.querySelectorAll('.alphabet-audio-choice-option').forEach(option => { const selected = option === button; option.classList.toggle('is-selected', selected); option.setAttribute('aria-pressed', String(selected)); });
  alphabetCoursePlayRecordedTaskAudio(button.dataset.audio);
}

function alphabetCourseRenderTaskMedia(task, savedAnswer = null, disabled = false) {
  let media = '';
  if (task.letter) media += `<div class="alphabet-task-audio"><strong class="alphabet-task-prompt-letter">${escapeHtml(task.letter)}</strong></div>`;
  if (task.audio) media += `<div class="alphabet-task-audio"><button type="button" class="alphabet-audio-word alphabet-audio-word-large" aria-label="Прослушать слог" onclick="alphabetCoursePlayRecordedTaskAudio('${task.audio}')">▶</button></div>`;
  if (task.audioPairs) media += `<div class="alphabet-task-audio alphabet-task-audio-pair">${task.audioPairs.map((audio, index) => `<button type="button" class="alphabet-audio-word alphabet-audio-word-large" aria-label="Прослушать пример ${index === 0 ? 'А' : 'Б'}" onclick="alphabetCoursePlayRecordedTaskAudio('${audio}')">${index === 0 ? 'А' : 'Б'}</button>`).join('')}</div>`;
  if (task.audioSet) media += `<div class="alphabet-audio-choice-grid">${task.audioSet.map((audio, index) => { const selected = Number(savedAnswer?.answers?.answer) === index; return `<button type="button" class="alphabet-audio-choice-option ${selected ? 'is-selected' : ''}" data-index="${index}" data-audio="${audio}" aria-pressed="${selected}" onclick="alphabetCourseSelectAudioOption(this)" ${disabled || savedAnswer?.checked ? 'disabled' : ''}><span class="alphabet-audio-choice-number">${String(index + 1).padStart(2, '0')}</span><span class="alphabet-audio-choice-play">▶</span><span class="alphabet-audio-choice-label">Прослушать</span></button>`; }).join('')}</div>`;
  return media;
}

function alphabetCourseGetTaskEyebrow(task, current, total) {
  if (['sound-choice', 'sound-compare', 'audio-set-choice'].includes(task.type)) return 'ТРЕНИРОВКА НА СЛУХ';
  if (task.type === 'letter-sound') return 'БУКВА И ЗВУЧАНИЕ';
  if (task.type === 'syllable-build') return 'СОБИРАЕМ СЛОГ';
  if (task.type === 'matching') return 'СОЕДИНЯЕМ ПАРЫ';
  if (task.type === 'missing-letter') return 'ВОССТАНАВЛИВАЕМ СЛОГ';
  if (task.type === 'sequence-build') return 'СОБИРАЕМ СЛОВО';
  if (task.type === 'word-tap') return 'НАХОДИМ СЛОГ В СЛОВЕ';
  if (current === total - 1) return 'ИТОГОВАЯ ПРОВЕРКА';
  return 'ПРАКТИЧЕСКОЕ ЗАДАНИЕ';
}

// ============ PRACTICE PAGE ============
function alphabetCourseRenderPractice(lessonId, mode = 'normal') {
  const app = document.getElementById('app'), lesson = alphabetCourseGetLesson(lessonId), tasks = alphabetCourseGetTasks(lessonId);
  if (!lesson) return alphabetCourseRenderNotFound();
  if (!tasks) return alphabetCourseRenderPlaceholder(lesson);
  alphabetCourseActiveLessonId = Number(lessonId);
  const replay = mode === 'replay', expanded = mode === 'expanded';
  if (replay || expanded) { if (alphabetCourseGetStatus(lessonId) !== 'completed') return alphabetCourseNavigate(`#/alphabet/lesson/${lessonId}/practice`); alphabetCoursePracticeMode = mode; }
  else { if (alphabetCourseGetStatus(lessonId) === 'completed') return alphabetCourseNavigate(`#/alphabet/lesson/${lessonId}/result`); alphabetCoursePracticeMode = 'normal'; alphabetCourseSetStatus(lessonId, 'in_progress'); }
  const practice = alphabetCourseGetActivePracticeData(lessonId), current = Math.min(Math.max(0, practice.current || 0), tasks.length - 1), task = tasks[current], savedAnswer = practice.answers?.[task.id];
  const completedTasks = tasks.filter(item => practice.answers?.[item.id]?.checked).length, percentage = Math.round(completedTasks / tasks.length * 100);
  const exitHref = replay || expanded ? '#/alphabet' : `#/alphabet/lesson/${lessonId}`, exitLabel = replay || expanded ? 'К программе' : 'К презентации', modeLabel = replay ? 'ПОВТОРНЫЙ ТЕСТ' : expanded ? 'ДОПОЛНИТЕЛЬНАЯ ПРАКТИКА' : 'ПРАКТИКА';
  app.innerHTML = `<div class="alphabet-course-page alphabet-lesson-page alphabet-immersive-page alphabet-practice-page"><div class="alphabet-immersive-topbar"><a class="alphabet-immersive-exit" href="${exitHref}"><span>←</span> ${exitLabel}</a><div class="alphabet-immersive-mode"><span></span> ${modeLabel}</div></div><main class="alphabet-immersive-main"><div class="alphabet-practice-progress"><div class="alphabet-practice-progress-top"><span>ЗАДАНИЕ ${String(current + 1).padStart(2, '0')} ИЗ ${tasks.length}</span><strong>${percentage}%</strong></div><div class="alphabet-course-progress-track"><div class="alphabet-course-progress-fill" style="width:${percentage}%"></div></div></div><section class="alphabet-task-card"><div class="alphabet-task-heading"><span class="alphabet-task-number">${String(task.displayNumber ?? task.id).padStart(2, '0')}</span><div><span class="alphabet-course-eyebrow">${alphabetCourseGetTaskEyebrow(task, current, tasks.length)}</span><h2>${escapeHtml(task.title)}</h2></div></div><p class="alphabet-task-description">${escapeHtml(task.description)}</p><div class="alphabet-task-question">${escapeHtml(task.question || '')}${alphabetCourseRenderTaskMedia(task, savedAnswer, Boolean(savedAnswer?.checked))}</div>${alphabetCourseRenderTask(task, savedAnswer, current === tasks.length - 1)}</section></main></div>`;
}

// ============ CUSTOM SELECT ============
function alphabetCourseInstallSelectCloseHandler() { if (document.documentElement.dataset.alphabetSelectHandler === 'true') return; document.addEventListener('click', alphabetCourseCloseSelects); document.documentElement.dataset.alphabetSelectHandler = 'true'; }
function alphabetCourseCloseSelects(event) { if (event.target.closest('.alphabet-custom-select')) return; document.querySelectorAll('.alphabet-custom-select.open').forEach(select => { select.classList.remove('open'); select.querySelector('.alphabet-custom-select-trigger')?.setAttribute('aria-expanded', 'false'); }); }
function alphabetCourseToggleSelect(button) { const wrapper = button.closest('.alphabet-custom-select'); if (!wrapper) return; const shouldOpen = !wrapper.classList.contains('open'); document.querySelectorAll('.alphabet-custom-select.open').forEach(select => { select.classList.remove('open'); select.querySelector('.alphabet-custom-select-trigger')?.setAttribute('aria-expanded', 'false'); }); if (shouldOpen) { wrapper.classList.add('open'); button.setAttribute('aria-expanded', 'true'); } }
function alphabetCourseChooseSelect(optionButton) { const wrapper = optionButton.closest('.alphabet-custom-select'); if (!wrapper) return; const hidden = wrapper.querySelector('input[type="hidden"]'), trigger = wrapper.querySelector('.alphabet-custom-select-trigger'), value = trigger?.querySelector('.alphabet-custom-select-value'); if (!hidden || !trigger || !value) return; hidden.value = optionButton.dataset.value; value.textContent = optionButton.textContent.trim(); value.classList.remove('placeholder'); value.classList.add('selected'); wrapper.querySelectorAll('.alphabet-custom-select-option').forEach(option => { const selected = option === optionButton; option.classList.toggle('selected', selected); option.setAttribute('aria-selected', String(selected)); }); wrapper.classList.remove('open'); trigger.setAttribute('aria-expanded', 'false'); }

// ============ ANSWER HANDLING ============
function alphabetCourseSubmitTask(event) {
  event.preventDefault();
  const lessonId = alphabetCourseActiveLessonId, tasks = alphabetCourseGetTasks(lessonId), practice = alphabetCourseGetActivePracticeData(lessonId), current = practice.current || 0, task = tasks?.[current];
  if (!task || practice.answers?.[task.id]?.checked) return;
  const formData = new FormData(event.target);
  if (['choice', 'sound-choice', 'letter-sound', 'sound-compare', 'audio-set-choice'].includes(task.type) && (formData.get('answer') === null || formData.get('answer') === '')) return;
  if (task.type === 'syllable-build' && (!formData.get('consonant') || !formData.get('vowel'))) return;
  if (task.type === 'matching' && JSON.parse(formData.get('matches') || '[]').length !== task.pairs.length) return;
  if (task.type === 'sequence-build' && JSON.parse(formData.get('sequence') || '[]').length !== task.correct.length) return;
  if (task.type === 'missing-letter' && !formData.get('answer')) return;
  if (task.type === 'word-tap' && formData.get('answer') === null) return;
  const result = alphabetCourseCheckTask(task, event.target);
  practice.answers = practice.answers || {};
  practice.answers[task.id] = { ...result, checked: true };
  alphabetCourseSaveActivePracticeData(lessonId, practice);
  alphabetCourseRenderPractice(lessonId, alphabetCoursePracticeMode);
}

function alphabetCourseNextTask() {
  const lessonId = alphabetCourseActiveLessonId, tasks = alphabetCourseGetTasks(lessonId), practice = alphabetCourseGetActivePracticeData(lessonId), current = practice.current || 0, mode = alphabetCoursePracticeMode;
  if (!tasks || !practice.answers?.[tasks[current]?.id]?.checked) return;
  if (current >= tasks.length - 1) { if (mode === 'replay') return alphabetCourseNavigate(`#/alphabet/lesson/${lessonId}/replay-result`); return alphabetCourseCompleteLesson(lessonId); }
  practice.current = current + 1;
  alphabetCourseSaveActivePracticeData(lessonId, practice);
  alphabetCourseRenderPractice(lessonId, mode);
}

// ============ RESULT HELPERS ============
function alphabetCourseGetResult(lessonId, mode = 'normal') {
  const practice = mode === 'replay' ? alphabetCourseGetReplayPracticeData(lessonId) : alphabetCourseGetPracticeData(lessonId), tasks = alphabetCourseGetTasks(lessonId) || [], answers = practice.answers || {};
  let correct = 0, total = 0;
  tasks.forEach(task => { const answer = answers[task.id]; if (!answer?.checked) return; correct += answer.correct || 0; total += answer.total || 0; });
  return { correct, total, completedTasks: tasks.filter(task => answers[task.id]?.checked).length, totalTasks: tasks.length, percentage: total ? Math.round(correct / total * 100) : 0 };
}

// ============ LESSON COMPLETION ============
function alphabetCourseCompleteLesson(lessonId) {
  lessonId = Number(lessonId);
  const tasks = alphabetCourseGetTasks(lessonId) || [], result = alphabetCourseGetResult(lessonId), lesson = alphabetCourseGetLesson(lessonId);
  if (!lesson || !tasks.length || result.completedTasks < tasks.length) return alphabetCourseNavigate(`#/alphabet/lesson/${lessonId}/practice`);
  if (alphabetCourseGetStatus(lessonId) !== 'completed') { Progress.addXP(ALPHABET_LESSON_PREVIEWS[lessonId]?.xp || 10); alphabetCourseSetStatus(lessonId, 'completed', { completedAt: new Date().toISOString(), result }); }
  alphabetCourseNavigate(`#/alphabet/lesson/${lessonId}/result`);
}

// ============ REPLAY RESULT ============
function alphabetCourseRenderReplayResult(lessonId) {
  lessonId = Number(lessonId);
  const lesson = alphabetCourseGetLesson(lessonId), tasks = alphabetCourseGetTasks(lessonId);
  if (!lesson) return alphabetCourseRenderNotFound();
  if (!tasks) return alphabetCourseRenderPlaceholder(lesson);
  const result = alphabetCourseGetResult(lessonId, 'replay');
  if (result.completedTasks < tasks.length) return alphabetCourseNavigate(`#/alphabet/lesson/${lessonId}/replay`);
  const app = document.getElementById('app'), percentage = result.percentage, success = percentage >= 80;
  app.innerHTML = `<div class="alphabet-course-page alphabet-result-page"><div class="alphabet-result-card"><div class="alphabet-result-icon">${success ? '✦' : '↻'}</div><span class="alphabet-course-eyebrow">ПОВТОРНЫЙ ТЕСТ · УРОК ${String(lessonId).padStart(2, '0')}</span><h1>${success ? 'Отличная работа!' : 'Есть что повторить'}</h1><p>${success ? 'Повторная проверка пройдена отлично.' : 'Повтори материал и попробуй ещё раз.'}</p><div class="alphabet-result-score"><strong>${result.correct} / ${result.total}</strong><span>ПРАВИЛЬНЫХ ОТВЕТОВ</span></div><div class="alphabet-result-progress"><div style="width:${percentage}%"></div></div><div class="alphabet-result-details"><div><strong>${percentage}%</strong><span>ТОЧНОСТЬ</span></div><div><strong>${result.correct}</strong><span>ПРАВИЛЬНЫХ</span></div><div><strong>${result.completedTasks}/${result.totalTasks}</strong><span>ЗАДАНИЙ</span></div></div><div class="alphabet-result-actions"><button type="button" class="alphabet-course-continue" onclick="alphabetCourseStartReplay(${lessonId})">Повторить тест <span>↻</span></button><a class="alphabet-result-back" href="#/alphabet">К программе</a></div></div></div>`;
}

// ============ LESSON RESULT ============
function alphabetCourseRenderResult(lessonId) {
  lessonId = Number(lessonId);
  const lesson = alphabetCourseGetLesson(lessonId), tasks = alphabetCourseGetTasks(lessonId);
  if (!lesson) return alphabetCourseRenderNotFound();
  if (!tasks) return alphabetCourseRenderPlaceholder(lesson);
  const result = alphabetCourseGetResult(lessonId);
  if (result.completedTasks < tasks.length) { if (alphabetCourseGetStatus(lessonId) === 'completed') return alphabetCourseStartExpandedPractice(lessonId); return alphabetCourseNavigate(`#/alphabet/lesson/${lessonId}/practice`); }
  const app = document.getElementById('app'), xp = ALPHABET_LESSON_PREVIEWS[lessonId]?.xp || 10, nextLesson = alphabetCourseGetLesson(lessonId + 1), percentage = result.percentage, success = percentage >= 80;
  app.innerHTML = `<div class="alphabet-course-page alphabet-result-page"><div class="alphabet-result-card"><div class="alphabet-result-icon">${success ? '✦' : '✓'}</div><span class="alphabet-course-eyebrow">УРОК ${String(lessonId).padStart(2, '0')} · ЗАВЕРШЁН</span><h1>${success ? 'Отличная работа!' : 'Урок завершён!'}</h1><p>${escapeHtml(lesson.title)} — ${success ? 'задания выполнены отлично.' : 'результаты сохранены. Продолжай тренироваться!'}</p><div class="alphabet-result-score"><strong>${result.correct} / ${result.total}</strong><span>ПРАВИЛЬНЫХ ОТВЕТОВ</span></div><div class="alphabet-result-progress"><div style="width:${percentage}%"></div></div><div class="alphabet-result-details"><div><strong>${percentage}%</strong><span>ТОЧНОСТЬ</span></div><div><strong>${result.correct}</strong><span>ПРАВИЛЬНЫХ</span></div><div><strong>${result.completedTasks}/${result.totalTasks}</strong><span>ЗАДАНИЙ</span></div></div><div class="alphabet-result-xp">✦ +${xp} XP</div><div class="alphabet-result-actions"><button type="button" class="alphabet-course-continue" onclick="alphabetCourseStartReplay(${lessonId})">Повторить тест без XP <span>↻</span></button><a class="alphabet-result-back" href="${nextLesson ? `#/alphabet/lesson/${nextLesson.id}/preview` : '#/alphabet'}">${nextLesson ? 'Следующий урок →' : 'К программе →'}</a></div></div></div>`;
}