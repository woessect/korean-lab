// ============ НАСТРОЙКИ ОЗВУЧКИ ============
function renderSpeechSettingsCard() {
  const st = Progress.get();
  if (!st.settings) st.settings = {};
  const rate = Number(st.settings.speechRate ?? 0.8);
  const pause = Math.max(0, Math.min(300, Number(st.settings.syllablePause ?? 150)));
  const voiceId = st.settings.speechVoice || 'ko-KR-SunHiNeural';

  const voiceOptions = KOREAN_VOICES.map(v =>
    `<option value="${v.id}" ${v.id === voiceId ? 'selected' : ''}>${escapeHtml(v.name)}</option>`
  ).join('');

  const rateBtns = [
    { v: 0.6, label: '0.6x медленно' },
    { v: 0.8, label: '0.8x обычно' },
    { v: 1.0, label: '1.0x обычно+' },
    { v: 1.2, label: '1.2x быстро' }
  ].map(r => `<button type="button" class="btn ${Math.abs(rate - r.v) < 0.05 ? '' : 'ghost'}" data-rate="${r.v}" style="padding:6px 12px; font-size:0.85rem;">${r.label}</button>`).join('');

  const pauseBtns = [0, 50, 100, 150, 200, 300].map(p =>
    `<button type="button" class="btn ${Math.abs(pause - p) < 25 ? '' : 'ghost'}" data-pause="${p}" style="padding:6px 12px; font-size:0.85rem;">${p} мс</button>`
  ).join('');

  return `
    <div class="card" id="speech-settings-card">
      <h3>Настройки озвучки (голос, скорость, пауза)</h3>
      <p style="color:var(--text-muted); font-size:0.9rem; margin-bottom:12px;">
        Используются живые нейронные голоса Microsoft Edge TTS. Если в задании несколько слогов через пробел (например, «가 냐 더 며 비»), они читаются по одному с паузой.
      </p>
      <div style="display:flex; flex-direction:column; gap:12px;">
        <div>
          <div style="font-weight:600; font-size:0.92rem; margin-bottom:6px;">Голос:</div>
          <select class="exercise-input" id="speech-voice-select" style="max-width:420px;">${voiceOptions}</select>
        </div>
        <div>
          <div style="font-weight:600; font-size:0.92rem; margin-bottom:6px;">Скорость речи:</div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            ${rateBtns}
            <span id="speech-rate-val" style="color:var(--text-muted); font-size:0.88rem; margin-left:4px;">${rate.toFixed(1)}x</span>
          </div>
        </div>
        <div>
          <div style="font-weight:600; font-size:0.92rem; margin-bottom:6px;">Пауза между слогами / буквами (максимум 300 мс):</div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            ${pauseBtns}
            <span id="speech-pause-val" style="color:var(--text-muted); font-size:0.88rem; margin-left:4px;">${pause} мс</span>
          </div>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn" id="speech-test-list">🔊 Проверить слоги: 가 냐 더 며 비</button>
          <button type="button" class="btn ghost" id="speech-test-phrase">🔊 Проверить фразу: 안녕하세요</button>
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
  if (voiceSel) {
    voiceSel.onchange = () => {
      st.settings.speechVoice = voiceSel.value;
      saveState();
      ttsCache.clear();
      speak('안녕하세요');
    };
  }

  card.querySelectorAll('[data-rate]').forEach(btn => {
    btn.onclick = () => {
      st.settings.speechRate = Number(btn.dataset.rate);
      saveState();
      card.querySelectorAll('[data-rate]').forEach(b => {
        b.classList.toggle('ghost', Math.abs(st.settings.speechRate - Number(b.dataset.rate)) >= 0.05);
      });
      const val = card.querySelector('#speech-rate-val');
      if (val) val.textContent = st.settings.speechRate.toFixed(1) + 'x';
    };
  });

  card.querySelectorAll('[data-pause]').forEach(btn => {
    btn.onclick = () => {
      st.settings.syllablePause = Number(btn.dataset.pause);
      saveState();
      card.querySelectorAll('[data-pause]').forEach(b => {
        b.classList.toggle('ghost', Math.abs(st.settings.syllablePause - Number(b.dataset.pause)) >= 25);
      });
      const val = card.querySelector('#speech-pause-val');
      if (val) val.textContent = st.settings.syllablePause + ' мс';
    };
  });

  const testListBtn = card.querySelector('#speech-test-list');
  if (testListBtn) testListBtn.onclick = () => speak('가 냐 더 며 비');

  const testPhraseBtn = card.querySelector('#speech-test-phrase');
  if (testPhraseBtn) testPhraseBtn.onclick = () => speak('안녕하세요', 'ko-KR', { forceNormal: true });
}