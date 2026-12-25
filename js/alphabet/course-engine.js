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
function alphabetCourseGetTheory(lessonId) { return ({ 1: ALPHABET_LESSON_1_THEORY, 2: ALPHABET_LESSON_2_THEORY, 3: ALPHABET_LESSON_3_THEORY, 4: ALPHABET_LESSON_4_THEORY })[Number(lessonId)] || null; }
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
function alphabetCourseGetTasks(lessonId) { return ({ 1: ALPHABET_LESSON_1_TASKS, 2: ALPHABET_LESSON_2_TASKS, 3: ALPHABET_LESSON_3_TASKS, 4: ALPHABET_LESSON_4_TASKS })[Number(lessonId)] || null; }
function alphabetCourseGetPracticeData(lessonId) { return alphabetCourseGetLessonState(lessonId).practice || { current: 0, answers: {} }; }

// ============ PRACTICE MODES ============
let alphabetCoursePracticeMode = 'normal';
let alphabetCourseActiveLessonId = 1;
let alphabetCourseReplayPractice = {};
function alphabetCourseGetReplayPracticeData(lessonId) { return alphabetCourseReplayPractice[lessonId] || { current: 0, answers: {} }; }
function alphabetCourseGetActivePracticeData(lessonId) { return alphabetCoursePracticeMode === 'replay' ? alphabetCourseGetReplayPracticeData(lessonId) : alphabetCourseGetPracticeData(lessonId); }
function alphabetCourseSaveActivePracticeData(lessonId, practice) { if (alphabetCoursePracticeMode === 'replay') { alphabetCourseReplayPractice[lessonId] = practice; return; } alphabetCourseSetStatus(lessonId, alphabetCoursePracticeMode === 'expanded' ? 'completed' : 'in_progress', { practice }); }
function alphabetCourseStartReplay(lessonId = alphabetCourseActiveLessonId) { alphabetCourseActiveLessonId = Number(lessonId); alphabetCoursePracticeMode = 'replay'; alphabetCourseReplayPractice[lessonId] = { current: 0, answers: {} }; alphabetCourseNavigate(`#/alphabet/lesson/${lessonId}/replay`); }
function alphabetCourseStartExpandedPractice(lessonId) { lessonId = Number(lessonId); const tasks = alphabetCourseGetTasks(lessonId) || [], previous = alphabetCourseGetPracticeData(lessonId), answers = { ...(previous.answers || {}) }, current = tasks.findIndex(task => !answers[task.id]?.checked); if (current < 0) return alphabetCourseNavigate(`#/alphabet/lesson/${lessonId}/result`); alphabetCourseActiveLessonId = lessonId; alphabetCoursePracticeMode = 'expanded'; alphabetCourseSetStatus(lessonId, 'completed', { practice: { ...previous, current, answers } }); alphabetCourseNavigate(`#/alphabet/lesson/${lessonId}/expanded`); }
function alphabetCourseNormalizeText(value) { return String(value || '').trim().replace(/\s+/g, ''); }

// ============ SYLLABLE BUILDER ============
function alphabetCourseComposeSyllable(consonant, vowel) { const consonants = ['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'], vowels = ['ㅏ','ㅐ','ㅑ','ㅒ','ㅓ','ㅔ','ㅕ','ㅖ','ㅗ','ㅘ','ㅙ','ㅚ','ㅛ','ㅜ','ㅝ','ㅞ','ㅟ','ㅠ','ㅡ','ㅢ','ㅣ']; const initialIndex = consonants.indexOf(consonant), vowelIndex = vowels.indexOf(vowel); if (initialIndex < 0 || vowelIndex < 0) return ''; return String.fromCharCode(0xAC00 + (initialIndex * 21 + vowelIndex) * 28); }
function alphabetCourseGetJamoRole(letter) { if ('ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'.includes(letter)) return 'consonant'; if ('ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'.includes(letter)) return 'vowel'; return ''; }
function alphabetCourseGetVowelLayout(vowel) { return 'ㅏㅐㅑㅒㅓㅔㅕㅖㅣ'.includes(vowel) ? 'vertical' : 'horizontal'; }
function alphabetCourseRenderSyllableBuilder(task, savedAnswers = {}, disabled = '') {
  const letters = task.letters || [...(task.consonants || []), ...(task.vowels || []).slice(0, 4)], consonant = savedAnswers.consonant || '', vowel = savedAnswers.vowel || '', layout = alphabetCourseGetVowelLayout(vowel || 'ㅏ');
  return `<div class="alphabet-syllable-builder"><div class="alphabet-syllable-builder-stage"><span class="alphabet-syllable-builder-label">ТВОЙ СЛОГ</span><div class="alphabet-syllable-block" data-layout="${layout}" data-syllable="${consonant && vowel ? alphabetCourseComposeSyllable(consonant, vowel) : ''}"><span class="alphabet-syllable-slot consonant-slot ${consonant ? 'filled' : ''}">${consonant || '·'}</span><span class="alphabet-syllable-slot vowel-slot ${vowel ? 'filled' : ''}">${vowel || '·'}</span></div><span class="alphabet-syllable-builder-hint">Выбери согласную и гласную</span></div><div class="alphabet-syllable-pool">${letters.map(letter => { const role = alphabetCourseGetJamoRole(letter), selected = savedAnswers[role] === letter; return `<button type="button" class="alphabet-syllable-tile ${selected ? 'is-selected' : ''}" data-letter="${letter}" data-role="${role}" aria-pressed="${selected}" onclick="alphabetCourseSelectBuildLetter(this)" ${disabled}>${letter}</button>`; }).join('')}</div><input type="hidden" name="consonant" value="${consonant}" ${disabled}><input type="hidden" name="vowel" value="${vowel}" ${disabled}></div>`;
}
function alphabetCourseSelectBuildLetter(button) {
  const form = button.closest('form'), role = button.dataset.role, letter = button.dataset.letter;
  if (!form || !role || !letter || button.disabled) return;
  const input = form.querySelector(`input[name="${role}"]`);
  if (!input) return;
  input.value = input.value === letter ? '' : letter;
  const consonant = form.querySelector('[name="consonant"]').value, vowel = form.querySelector('[name="vowel"]').value;
  form.querySelectorAll('.alphabet-syllable-tile').forEach(tile => { const selected = tile.dataset.letter === (tile.dataset.role === 'consonant' ? consonant : vowel); tile.classList.toggle('is-selected', selected); tile.setAttribute('aria-pressed', String(selected)); });
  const block = form.querySelector('.alphabet-syllable-block');
  block.dataset.layout = alphabetCourseGetVowelLayout(vowel || 'ㅏ');
  block.dataset.syllable = consonant && vowel ? alphabetCourseComposeSyllable(consonant, vowel) : '';
  const consonantSlot = block.querySelector('.consonant-slot'), vowelSlot = block.querySelector('.vowel-slot');
  consonantSlot.textContent = consonant || '·'; vowelSlot.textContent = vowel || '·';
  consonantSlot.classList.toggle('filled', Boolean(consonant)); vowelSlot.classList.toggle('filled', Boolean(vowel));
}

// ============ ANSWER CHECKING ============
function alphabetCourseCheckTask(task, form) {
  const formData = new FormData(form), answers = {};
  let correct = 0, total = 0;
  if (['choice', 'sound-choice', 'letter-sound', 'sound-compare', 'audio-set-choice'].includes(task.type)) { const raw = formData.get('answer'), answer = raw === null || raw === '' ? -1 : Number(raw); answers.answer = answer; total = 1; correct = answer === task.correct ? 1 : 0; }
  if (task.type === 'syllable-build') { const consonant = formData.get('consonant') || '', vowel = formData.get('vowel') || ''; answers.consonant = consonant; answers.vowel = vowel; total = 2; if (consonant === task.correct.consonant) correct++; if (vowel === task.correct.vowel) correct++; }
  if (task.type === 'select') task.fields.forEach(field => { const raw = formData.get(field.id), answer = raw === null || raw === '' ? -1 : Number(raw); answers[field.id] = answer; total++; if (answer === field.correct) correct++; });
  if (task.type === 'text') task.fields.forEach(field => { const answer = alphabetCourseNormalizeText(formData.get(field.id)); answers[field.id] = answer; total++; if (answer === field.correct) correct++; });
  return { answers, correct, total };
}

// ============ TASK RENDERER ============
function alphabetCourseRenderTask(task, savedAnswer, isLast) {
  const savedAnswers = savedAnswer?.answers || {}, disabled = savedAnswer?.checked ? 'disabled' : '';
  let fieldsHTML = '';
  if (['choice', 'sound-choice', 'sound-compare'].includes(task.type)) fieldsHTML = `<div class="alphabet-task-options">${task.options.map((option, index) => `<label class="alphabet-task-option"><input type="radio" name="answer" value="${index}" ${savedAnswers.answer === index ? 'checked' : ''} ${disabled} required><span>${escapeHtml(option)}</span></label>`).join('')}</div>`;
  if (task.type === 'letter-sound') fieldsHTML = `<div class="alphabet-audio-options">${task.audioOptions.map((option, index) => `<label class="alphabet-audio-option ${savedAnswers.answer === index ? 'selected' : ''}"><input type="radio" name="answer" value="${index}" ${savedAnswers.answer === index ? 'checked' : ''} ${disabled} required><span class="alphabet-audio-option-number">${String(index + 1).padStart(2, '0')}</span><button type="button" class="alphabet-audio-option-play" aria-label="Прослушать вариант ${index + 1}" onclick="event.preventDefault();event.stopPropagation();alphabetCoursePlayRecordedTaskAudio('${option}')">▶</button></label>`).join('')}</div>`;
  if (task.type === 'syllable-build') fieldsHTML = alphabetCourseRenderSyllableBuilder(task, savedAnswers, disabled);
  if (task.type === 'audio-set-choice') fieldsHTML = `<input type="hidden" name="answer" value="${savedAnswers.answer ?? ''}" ${disabled}>`;
  if (task.type === 'select') {
    alphabetCourseInstallSelectCloseHandler();
    fieldsHTML = `<div class="alphabet-task-fields">${task.fields.map(field => { const index = Number.isInteger(savedAnswers[field.id]) ? savedAnswers[field.id] : -1, label = index >= 0 ? field.options[index] : 'Выбери вариант...'; return `<div class="alphabet-task-field"><span>${escapeHtml(field.label)}</span><div class="alphabet-custom-select"><input type="hidden" name="${escapeHtml(field.id)}" value="${index >= 0 ? index : ''}" ${disabled}><button type="button" class="alphabet-custom-select-trigger" aria-haspopup="listbox" aria-expanded="false" onclick="alphabetCourseToggleSelect(this)" ${disabled}><span class="alphabet-custom-select-value ${index >= 0 ? 'selected' : 'placeholder'}">${escapeHtml(label)}</span><span class="alphabet-custom-select-arrow"></span></button><div class="alphabet-custom-select-menu" role="listbox">${field.options.map((option, i) => `<button type="button" class="alphabet-custom-select-option ${index === i ? 'selected' : ''}" role="option" aria-selected="${index === i}" data-value="${i}" onclick="alphabetCourseChooseSelect(this)">${escapeHtml(option)}</button>`).join('')}</div></div></div>`; }).join('')}</div>`;
  }
  if (task.type === 'text') fieldsHTML = `<div class="alphabet-task-fields">${task.fields.map(field => `<label class="alphabet-task-field"><span class="alphabet-task-word">${escapeHtml(field.label)}</span><input type="text" name="${field.id}" placeholder="Например: 한+국" value="${escapeHtml(savedAnswers[field.id] || '')}" ${disabled}></label>`).join('')}</div>`;
  const feedback = savedAnswer?.checked ? `<div class="alphabet-task-feedback ${savedAnswer.correct === savedAnswer.total ? 'success' : 'review'}"><strong>${savedAnswer.correct} из ${savedAnswer.total} правильно</strong><p>${escapeHtml(task.explanation)}</p></div>` : '';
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
function alphabetCourseGetTaskEyebrow(task, current, total) { if (['sound-choice', 'sound-compare', 'audio-set-choice'].includes(task.type)) return 'ТРЕНИРОВКА НА СЛУХ'; if (task.type === 'letter-sound') return 'БУКВА И ЗВУЧАНИЕ'; if (task.type === 'syllable-build') return 'СОБИРАЕМ СЛОГ'; if (current === total - 1) return 'ИТОГОВАЯ ПРОВЕРКА'; return 'ПРАКТИЧЕСКОЕ ЗАДАНИЕ'; }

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