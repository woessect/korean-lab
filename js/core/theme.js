// ============ THEME, SETTINGS & LOADER ============
function toggleRomaja() {
  const st = Progress.get();
  st.settings.showRomaja = !(st.settings.showRomaja !== false);
  saveState(); updateSettingsUI(); route();
}
function updateSettingsUI() {
  const rBtn = document.getElementById('romaja-toggle');
  if (rBtn) rBtn.textContent = showRomaja() ? '🔤 Транскрипция: Вкл' : '🔤 Транскрипция: Выкл';
}
function initTheme() {
  const saved = localStorage.getItem('korean-theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
  const btn = document.getElementById('theme-toggle');
  const updateLabel = (t) => { if (btn) btn.textContent = t === 'dark' ? '☀️ Светлая тема' : '🌙 Тёмная тема'; };
  updateLabel(saved);
  if (btn) btn.onclick = () => {
    const cur = document.documentElement.getAttribute('data-theme');
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('korean-theme', next);
    updateLabel(next);
  };
  const rBtn = document.getElementById('romaja-toggle');
  if (rBtn) rBtn.onclick = () => toggleRomaja();
  updateSettingsUI();
}