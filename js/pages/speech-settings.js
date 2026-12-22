// ============ НАСТРОЙКИ ОЗВУЧКИ ============

function renderSpeechSettingsCard() {
  const st = Progress.get();
  if (!st.settings) st.settings = {};

  const rate = Number(st.settings.speechRate ?? 0.8);
  const voiceId = st.settings.speechVoice || 'ko-KR-SunHiNeural';

  const voiceOptions = KOREAN_VOICES.map(v =>
    `<option value="${v.id}" ${v.id === voiceId ? 'selected' : ''}>${escapeHtml(v.name)}</option>`
  ).join('');

  return `
    <div class="settings-speech-content" id="speech-settings-card">

      <div class="speech-settings-left">
        <div class="speech-headphones-icon">🎧</div>
        <h3>Озвучка</h3>
        <p>Настрой голос и произношение корейских слов и фраз. Послушай, как звучит корейская речь.</p>
        <button type="button" class="speech-play-button" id="speech-test-phrase" aria-label="Прослушать пример">
          ▶
        </button>
        <span class="speech-play-caption">Прослушать пример</span>
      </div>

      <div class="speech-settings-right">

        <div class="speech-setting-group">
          <label for="speech-voice-select">Голос</label>
          <select class="exercise-input" id="speech-voice-select">
            ${voiceOptions}
          </select>
        </div>

        <div class="speech-setting-group">
          <div class="speech-setting-heading">
            <label for="speech-rate-slider">Скорость речи</label>
            <strong id="speech-rate-val">${rate.toFixed(1)}x</strong>
          </div>
          <div class="speech-rate-control">
            <button type="button" id="speech-rate-minus" aria-label="Медленнее">−</button>
            <input type="range" id="speech-rate-slider" min="0.5" max="1.5" step="0.1" value="${rate}">
            <button type="button" id="speech-rate-plus" aria-label="Быстрее">+</button>
          </div>
        </div>

        <div class="speech-setting-group">
          <label>Тембр голоса</label>
          <div class="speech-pitch-options">
            <button type="button" class="speech-pitch-option" data-pitch="low">Низкий</button>
            <button type="button" class="speech-pitch-option active" data-pitch="normal">Обычный</button>
            <button type="button" class="speech-pitch-option" data-pitch="high">Высокий</button>
          </div>
        </div>

      </div>
    </div>`;
}

function bindSpeechSettings() {
  const card = document.getElementById('speech-settings-card');
  if (!card) return;

  const st = Progress.get();
  if (!st.settings) st.settings = {};

  const voiceSel = card.querySelector('#speech-voice-select');
  const rateSlider = card.querySelector('#speech-rate-slider');
  const rateValue = card.querySelector('#speech-rate-val');
  const minusBtn = card.querySelector('#speech-rate-minus');
  const plusBtn = card.querySelector('#speech-rate-plus');

  if (voiceSel) {
    voiceSel.onchange = () => {
      st.settings.speechVoice = voiceSel.value;
      saveState();
      ttsCache.clear();
      speak('안녕하세요');
    };
  }

  function updateRate(value) {
    const rate = Math.max(0.5, Math.min(1.5, Math.round(value * 10) / 10));

    st.settings.speechRate = rate;
    saveState();

    if (rateSlider) rateSlider.value = rate;
    if (rateValue) rateValue.textContent = rate.toFixed(1) + 'x';
  }

  if (rateSlider) {
    rateSlider.oninput = () => updateRate(Number(rateSlider.value));
  }

  if (minusBtn) {
    minusBtn.onclick = () => updateRate(Number(rateSlider.value) - 0.1);
  }

  if (plusBtn) {
    plusBtn.onclick = () => updateRate(Number(rateSlider.value) + 0.1);
  }

  const testPhraseBtn = card.querySelector('#speech-test-phrase');
  if (testPhraseBtn) {
    testPhraseBtn.onclick = () => speak('안녕하세요', 'ko-KR', { forceNormal: true });
  }
}