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

  const updateLabel = (theme) => {
    if (btn) {
      btn.textContent = theme === 'dark'
        ? '☀️ Светлая тема'
        : '🌙 Тёмная тема';
    }
  };

  updateLabel(saved);

  if (btn) {
    btn.onclick = () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';

      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('korean-theme', next);

      updateLabel(next);
    };
  }

  const rBtn = document.getElementById('romaja-toggle');
  if (rBtn) rBtn.onclick = () => toggleRomaja();

  updateSettingsUI();
}

// ===== LOADER IMAGES =====
function initLoaderImages() {
  const loader = document.getElementById('loader');
  if (!loader) return;

  const theme = localStorage.getItem('korean-theme') || 'dark';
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
    paw.src = theme === 'dark' ? 'images/loader-paw-pink.png' : 'images/loader-paw-purple.png';
    images.push(paw);
  }

  // Ждём загрузки изображений
  const imagePromises = images.map(img => {
    if (img.complete && img.naturalWidth > 0) {
      return Promise.resolve();
    }

    return new Promise(resolve => {
      img.onload = resolve;
      img.onerror = resolve;
    });
  });

  // Ждём загрузки Nunito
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