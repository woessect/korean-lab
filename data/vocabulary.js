window.ALPHABET_GROUPS = [
  { title: 'Простые гласные (10)', ids: ['v_i', 'v_eu', 'v_a', 'v_eo', 'v_ya', 'v_yeo', 'v_o', 'v_yo', 'v_u', 'v_yu'] },
  { title: 'Дифтонги (11)', ids: ['d_ae', 'd_e', 'd_yae', 'd_ye', 'd_wa', 'd_wae', 'd_oe', 'd_wo', 'd_we', 'd_wi', 'd_ui'] },
  { title: 'Простые согласные (10)', ids: ['c_g', 'c_n', 'c_d', 'c_r', 'c_m', 'c_b', 'c_s', 'c_ng', 'c_j', 'c_h'] },
  { title: 'Придыхательные согласные (4)', description: 'Эти звуки произносятся на выдохе.', ids: ['c_k', 'c_t', 'c_p', 'c_ch'] },
  { title: 'Сильные согласные (5)', description: 'Эти звуки произносятся с большим нажимом.', ids: ['c_kk', 'c_tt', 'c_pp', 'c_ss', 'c_jj'] }
];

window.VOCABULARY = {
  // Простые гласные
  v_i: { ko:'ㅣ', ru:'и', rom:'i', tip:'Простая вертикальная черта — звук «и».', isLetter:true },
  v_eu: { ko:'ㅡ', ru:'ы', rom:'eu', tip:'Горизонтальная черта — звук «ы».', isLetter:true },
  v_a: { ko:'ㅏ', ru:'а', rom:'a', tip:'Более открытое «а», чем в русском.', isLetter:true },
  v_eo: { ko:'ㅓ', ru:'о (между о и э)', rom:'eo', tip:'Губы как для «э», произнести «о».', isLetter:true },
  v_ya: { ko:'ㅑ', ru:'я', rom:'ya', tip:'ㅏ с двумя короткими чертами.', isLetter:true },
  v_yeo: { ko:'ㅕ', ru:'ё (между ё и э)', rom:'yeo', tip:'Губы как для «э», произнести «ё».', isLetter:true },
  v_o: { ko:'ㅗ', ru:'о (между у и о)', rom:'o', tip:'Губы как для «у», произнести «о».', isLetter:true },
  v_yo: { ko:'ㅛ', ru:'ё (между ю и ё)', rom:'yo', tip:'Губы как для «у», произнести «ё».', isLetter:true },
  v_u: { ko:'ㅜ', ru:'у', rom:'u', tip:'Горизонтальная черта с короткой вниз.', isLetter:true },
  v_yu: { ko:'ㅠ', ru:'ю', rom:'yu', tip:'ㅜ с двумя короткими чертами.', isLetter:true },

  // Дифтонги
  d_ae: { ko:'ㅐ', ru:'э', rom:'ae', tip:'ㅏ + ㅣ. В современном языке ㅐ и ㅔ звучат почти одинаково — как «э» в «лето».', isLetter:true },
  d_e: { ko:'ㅔ', ru:'е/э', rom:'e', tip:'ㅓ + ㅣ. Почти совпадает с ㅐ.', isLetter:true },
  d_yae: { ko:'ㅒ', ru:'йэ', rom:'yae', tip:'ㅑ + ㅣ.', isLetter:true },
  d_ye: { ko:'ㅖ', ru:'йе', rom:'ye', tip:'ㅕ + ㅣ.', isLetter:true },
  d_wa: { ko:'ㅘ', ru:'ва', rom:'wa', tip:'ㅗ + ㅏ. Начальный звук близок к английскому w.', isLetter:true },
  d_wae: { ko:'ㅙ', ru:'вэ', rom:'wae', tip:'ㅗ + ㅐ.', isLetter:true },
  d_oe: { ko:'ㅚ', ru:'ве', rom:'oe', tip:'ㅗ + ㅣ.', isLetter:true },
  d_wo: { ko:'ㅝ', ru:'во', rom:'wo', tip:'ㅜ + ㅓ.', isLetter:true },
  d_we: { ko:'ㅞ', ru:'ве', rom:'we', tip:'ㅜ + ㅔ.', isLetter:true },
  d_wi: { ko:'ㅟ', ru:'ви', rom:'wi', tip:'ㅜ + ㅣ.', isLetter:true },
  d_ui: { ko:'ㅢ', ru:'ый / и', rom:'ui', tip:'ㅡ + ㅣ. Обычно «ый», но после согласного в слоге читается как «и» (무늬 муни, 강의 канъый).', isLetter:true },

  // Простые согласные
  c_g: { ko:'ㄱ', ru:'к / г', rom:'g/k', tip:'В начале и конце — «к», после звонкого или между гласными — «г».', isLetter:true },
  c_n: { ko:'ㄴ', ru:'н', rom:'n', tip:'Звук «н».', isLetter:true },
  c_d: { ko:'ㄷ', ru:'т / д', rom:'d/t', tip:'В начале и конце — «т», после звонкого/между гласными — «д».', isLetter:true },
  c_r: { ko:'ㄹ', ru:'р / ль', rom:'r/l', tip:'В начале и между гласными — «р», в конце или перед согласным — «ль».', isLetter:true },
  c_m: { ko:'ㅁ', ru:'м', rom:'m', tip:'Звук «м».', isLetter:true },
  c_b: { ko:'ㅂ', ru:'п / б', rom:'b/p', tip:'В начале и конце — «п», после звонкого/между гласными — «б».', isLetter:true },
  c_s: { ko:'ㅅ', ru:'с', rom:'s', tip:'Перед и, ё, ю, я произносится мягче — между «сь» и «щ».', isLetter:true },
  c_ng: { ko:'ㅇ', ru:'нг / не читается', rom:'ng', tip:'В начале слога не читается; в конце (патчим) — носовой «нг».', isLetter:true },
  c_j: { ko:'ㅈ', ru:'ч / дж', rom:'j', tip:'В начале — мягкое «ч», между гласными — мягкое «дж».', isLetter:true },
  c_h: { ko:'ㅎ', ru:'х', rom:'h', tip:'Слабый «х».', isLetter:true },
  c_k: { ko:'ㅋ', ru:'кх', rom:'k', tip:'«к» с лёгким придыханием.', isLetter:true },
  c_t: { ko:'ㅌ', ru:'тх', rom:'t', tip:'«т» с лёгким придыханием.', isLetter:true },
  c_p: { ko:'ㅍ', ru:'пх', rom:'p', tip:'«п» с лёгким придыханием.', isLetter:true },
  c_ch: { ko:'ㅊ', ru:'чх', rom:'ch', tip:'«ч» с лёгким придыханием.', isLetter:true },

  // Удвоенные согласные
  c_kk: { ko:'ㄲ', ru:'кк', rom:'kk', tip:'Напряжённый звук «кк».', isLetter:true },
  c_tt: { ko:'ㄸ', ru:'тт', rom:'tt', tip:'Напряжённый звук «тт».', isLetter:true },
  c_pp: { ko:'ㅃ', ru:'пп', rom:'pp', tip:'Напряжённый звук «пп».', isLetter:true },
  c_ss: { ko:'ㅆ', ru:'сс', rom:'ss', tip:'Напряжённый звук «сс».', isLetter:true },
  c_jj: { ko:'ㅉ', ru:'чч', rom:'jj', tip:'Напряжённый звук «чч».', isLetter:true }
};