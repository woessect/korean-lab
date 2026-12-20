// ============ ALPHABET OVERVIEW ============
function renderAlphabetOverview() {
  const groups = window.ALPHABET_GROUPS || [];

  const names = {
    // Простые гласные
    v_i: '이',
    v_eu: '으',
    v_a: '아',
    v_eo: '어',
    v_ya: '야',
    v_yeo: '여',
    v_o: '오',
    v_yo: '요',
    v_u: '우',
    v_yu: '유',

    // Дифтонги
    d_ae: '애',
    d_e: '에',
    d_yae: '얘',
    d_ye: '예',
    d_wa: '와',
    d_wae: '왜',
    d_oe: '외',
    d_wo: '워',
    d_we: '웨',
    d_wi: '위',
    d_ui: '의',

    // Простые согласные
    c_g: '기역',
    c_n: '니은',
    c_d: '디귿',
    c_r: '리을',
    c_m: '미음',
    c_b: '비읍',
    c_s: '시옷',
    c_ng: '이응',
    c_j: '지읒',
    c_h: '히읗',

    // Придыхательные согласные
    c_k: '키읔',
    c_t: '티읕',
    c_p: '피읖',
    c_ch: '치읓',

    // Сильные согласные
    c_kk: '쌍기역',
    c_tt: '쌍디귿',
    c_pp: '쌍비읍',
    c_ss: '쌍시옷',
    c_jj: '쌍지읒'
  };

  return groups.map(g => {
    const tiles = g.ids.map(id => {
      const w = window.VOCABULARY[id];
      if (!w) return '';

    const progress = Progress.getAlphabetProgress(id);

    return `
     <div class="alpha-tile" data-speak="${w.ko}" title="Прослушать ${w.ko}">
       <div class="alpha-char">${w.ko}</div>
       <div class="alpha-rom">${w.rom || ''}</div>
       <div class="alpha-name">${names[id] || ''}</div>

       <div class="alpha-progress">
        <div class="alpha-progress-bar">
          <div class="alpha-progress-fill" style="width: ${progress}%"></div>
        </div>
      </div>
     </div>
   `;
    }).join('');

    return `
      <div class="alphabet-group">
      <h3>${g.title}</h3>
      ${g.description ? `<p class="alphabet-description">${g.description}</p>` : ''}
      <div class="alphabet-grid">${tiles}</div>
      </div>
    `;
  }).join('');
}

// ============ ALPHABET PAGE ============
function viewAlphabetPage() {
  const app = document.getElementById('app');

    Progress.setLastOpenedSection('alphabet');

  app.innerHTML = `
    <div class="card">
      <h1>Давайте изучать хангыль! 🔤</h1>
      <p style="color:var(--text-muted);">
        Познакомьтесь с основной системой письма в корейском языке.
      </p>

      <button class="btn" id="start-alphabet">
        Изучить алфавит
      </button>
    </div>

    <div class="card alphabet-catalog">
      ${renderAlphabetOverview()}
    </div>
  `;

  app.querySelectorAll('[data-speak]').forEach(tile => {
    tile.onclick = () => speak(tile.dataset.speak);
  });
  document.getElementById('start-alphabet').onclick = startAlphabetLesson;
}