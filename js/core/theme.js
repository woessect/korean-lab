// ============ THEME, SETTINGS & LOADER ============

function toggleRomaja() {
  const st = Progress.get();
  if (!st.settings) st.settings = {};

  st.settings.showRomaja = !(st.settings.showRomaja !== false);
  saveState();

  updateSettingsUI();
  route();
}

function updateSettingsUI() {
  const enabled = showRomaja();

  // Старая кнопка
  const rBtn = document.getElementById('romaja-toggle');

  if (rBtn) {
    rBtn.textContent = enabled
      ? '🔤 Транскрипция: Вкл'
      : '🔤 Транскрипция: Выкл';
  }

  // Переключатель в настройках
  const settingsBtn = document.getElementById('set-romaja');

  if (settingsBtn) {
    settingsBtn.classList.toggle('active', enabled);
    settingsBtn.setAttribute('aria-pressed', String(enabled));
  }
}

// ===== THEME =====
function initTheme() {
  // Всегда используем только тёмную тему
  document.documentElement.setAttribute('data-theme', 'dark');
  localStorage.removeItem('korean-theme');

  const rBtn = document.getElementById('romaja-toggle');
  if (rBtn) rBtn.onclick = () => toggleRomaja();

  updateSettingsUI();
}

// ===== LOADER IMAGES =====
function initLoaderImages() {
  const loader = document.getElementById('loader');
  if (!loader) return;

  const theme = 'dark';
  const isMobile = window.matchMedia('(max-width: 768px)').matches;

  const background = loader.querySelector('.loader-bg-image');
  const byeori = loader.querySelector('.loader-byeori');
  const paw = loader.querySelector('.loader-paw');

  const images = [];

  if (background) {
    background.src = `images/loader-bg-${theme}-${isMobile ? 'mobile' : 'pc'}.png`;
    images.push(background);
  }

  if (byeori) {
    byeori.src = `images/loader-byeori-${theme}.png`;
    images.push(byeori);
  }

  if (paw) {
    paw.src = 'images/loader-paw-pink.png';
    images.push(paw);
  }

  // Ждём загрузки изображений
  const imagePromises = images.map(img => {
  if (img.complete && img.naturalWidth > 0) {
    img.style.visibility = 'visible';
    return Promise.resolve();
  }

  return new Promise(resolve => {
    img.onload = () => {
      img.style.visibility = 'visible';
      resolve();
    };

    img.onerror = () => {
      img.style.visibility = 'hidden';
      resolve();
    };
  });
});

  // Ждём загрузки шрифтов
  const fontPromises = [
    document.fonts.load('900 38px "Nunito"'),
    document.fonts.load('700 21px "Nunito"'),
    document.fonts.load('400 29px "Hi Melody"')
  ];

  Promise.all([
    ...imagePromises,
    ...fontPromises
  ]).then(() => {
    loader.classList.remove('loader-pending');
  });
}