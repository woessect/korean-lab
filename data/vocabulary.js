window.ALPHABET_GROUPS = [
  { title: 'Простые гласные (10)', ids: ['v_i','v_eu','v_a','v_eo','v_ya','v_yeo','v_o','v_yo','v_u','v_yu'] },
  { title: 'Простые согласные (14)', ids: ['c_g','c_n','c_d','c_r','c_m','c_b','c_s','c_ng','c_j','c_h','c_k','c_t','c_p','c_ch'] },
  { title: 'Дифтонги (11)', ids: ['d_ae','d_e','d_yae','d_ye','d_wa','d_wae','d_oe','d_wo','d_we','d_wi','d_ui'] },
  { title: 'Удвоенные согласные (5)', ids: ['c_kk','c_tt','c_pp','c_ss','c_jj'] }
];

window.VOCABULARY = {
  // Простые гласные
  v_i: { ko:'ㅣ', ru:'и', rom:'i', name:'и', tip:'Простая вертикальная черта — звук «и».', isLetter:true },
  v_eu: { ko:'ㅡ', ru:'ы', rom:'eu', name:'ы', tip:'Горизонтальная черта — звук «ы».', isLetter:true },
  v_a: { ko:'ㅏ', ru:'а', rom:'a', name:'а', tip:'Более открытое «а», чем в русском.', isLetter:true },
  v_eo: { ko:'ㅓ', ru:'о (между о и э)', rom:'eo', name:'о', tip:'Губы как для «э», произнести «о».', isLetter:true },
  v_ya: { ko:'ㅑ', ru:'я', rom:'ya', name:'я', tip:'ㅏ с двумя короткими чертами.', isLetter:true },
  v_yeo: { ko:'ㅕ', ru:'ё (между ё и э)', rom:'yeo', name:'ё', tip:'Губы как для «э», произнести «ё».', isLetter:true },
  v_o: { ko:'ㅗ', ru:'о (между у и о)', rom:'o', name:'о', tip:'Губы как для «у», произнести «о».', isLetter:true },
  v_yo: { ko:'ㅛ', ru:'ё (между ю и ё)', rom:'yo', name:'ё', tip:'Губы как для «у», произнести «ё».', isLetter:true },
  v_u: { ko:'ㅜ', ru:'у', rom:'u', name:'у', tip:'Горизонтальная черта с короткой вниз.', isLetter:true },
  v_yu: { ko:'ㅠ', ru:'ю', rom:'yu', name:'ю', tip:'ㅜ с двумя короткими чертами.', isLetter:true },

  // Дифтонги
  d_ae: { ko:'ㅐ', ru:'э', rom:'ae', name:'э', tip:'ㅏ + ㅣ. В современном языке ㅐ и ㅔ звучат почти одинаково — как «э» в «лето».', isLetter:true },
  d_e: { ko:'ㅔ', ru:'е/э', rom:'e', name:'е', tip:'ㅓ + ㅣ. Почти совпадает с ㅐ.', isLetter:true },
  d_yae: { ko:'ㅒ', ru:'йэ', rom:'yae', name:'йэ', tip:'ㅑ + ㅣ.', isLetter:true },
  d_ye: { ko:'ㅖ', ru:'йе', rom:'ye', name:'йе', tip:'ㅕ + ㅣ.', isLetter:true },
  d_wa: { ko:'ㅘ', ru:'ва', rom:'wa', name:'ва', tip:'ㅗ + ㅏ. Начальный звук близок к английскому w.', isLetter:true },
  d_wae: { ko:'ㅙ', ru:'вэ', rom:'wae', name:'вэ', tip:'ㅗ + ㅐ.', isLetter:true },
  d_oe: { ko:'ㅚ', ru:'ве', rom:'oe', name:'ве', tip:'ㅗ + ㅣ.', isLetter:true },
  d_wo: { ko:'ㅝ', ru:'во', rom:'wo', name:'во', tip:'ㅜ + ㅓ.', isLetter:true },
  d_we: { ko:'ㅞ', ru:'ве', rom:'we', name:'ве', tip:'ㅜ + ㅔ.', isLetter:true },
  d_wi: { ko:'ㅟ', ru:'ви', rom:'wi', name:'ви', tip:'ㅜ + ㅣ.', isLetter:true },
  d_ui: { ko:'ㅢ', ru:'ый / и', rom:'ui', name:'ый', tip:'ㅡ + ㅣ. Обычно «ый», но после согласного в слоге читается как «и» (무늬 муни, 강의 канъый).', isLetter:true },

  // Простые согласные
  c_g: { ko:'ㄱ', ru:'к / г', rom:'g/k', name:'киёк', tip:'В начале и конце — «к», после звонкого или между гласными — «г».', isLetter:true },
  c_n: { ko:'ㄴ', ru:'н', rom:'n', name:'ниын', tip:'Звук «н».', isLetter:true },
  c_d: { ko:'ㄷ', ru:'т / д', rom:'d/t', name:'тигыт', tip:'В начале и конце — «т», после звонкого/между гласными — «д».', isLetter:true },
  c_r: { ko:'ㄹ', ru:'р / ль', rom:'r/l', name:'риыль', tip:'В начале и между гласными — «р», в конце или перед согласным — «ль».', isLetter:true },
  c_m: { ko:'ㅁ', ru:'м', rom:'m', name:'миым', tip:'Звук «м».', isLetter:true },
  c_b: { ko:'ㅂ', ru:'п / б', rom:'b/p', name:'пиып', tip:'В начале и конце — «п», после звонкого/между гласными — «б».', isLetter:true },
  c_s: { ko:'ㅅ', ru:'с', rom:'s', name:'сиот', tip:'Перед и, ё, ю, я произносится мягче — между «сь» и «щ».', isLetter:true },
  c_ng: { ko:'ㅇ', ru:'нг / не читается', rom:'ng', name:'иын', tip:'В начале слога не читается; в конце (патчим) — носовой «нг».', isLetter:true },
  c_j: { ko:'ㅈ', ru:'ч / дж', rom:'j', name:'чиыт', tip:'В начале — мягкое «ч», между гласными — мягкое «дж».', isLetter:true },
  c_h: { ko:'ㅎ', ru:'х', rom:'h', name:'хиыт', tip:'Слабый «х».', isLetter:true },
  c_k: { ko:'ㅋ', ru:'кх', rom:'k', name:'кхиёк', tip:'«к» с лёгким придыханием.', isLetter:true },
  c_t: { ko:'ㅌ', ru:'тх', rom:'t', name:'тхиыт', tip:'«т» с лёгким придыханием.', isLetter:true },
  c_p: { ko:'ㅍ', ru:'пх', rom:'p', name:'пхиып', tip:'«п» с лёгким придыханием.', isLetter:true },
  c_ch: { ko:'ㅊ', ru:'чх', rom:'ch', name:'чхиыт', tip:'«ч» с лёгким придыханием.', isLetter:true },

  // Удвоенные
  c_kk: { ko:'ㄲ', ru:'кк', rom:'kk', name:'ссан-киёк', tip:'Напряжённый звук «кк».', isLetter:true },
  c_tt: { ko:'ㄸ', ru:'тт', rom:'tt', name:'ссан-тигыт', tip:'Напряжённый звук «тт».', isLetter:true },
  c_pp: { ko:'ㅃ', ru:'пп', rom:'pp', name:'ссан-пиып', tip:'Напряжённый звук «пп».', isLetter:true },
  c_ss: { ko:'ㅆ', ru:'сс', rom:'ss', name:'ссан-сиот', tip:'Напряжённый звук «сс».', isLetter:true },
  c_jj: { ko:'ㅉ', ru:'чч', rom:'jj', name:'ссан-чиыт', tip:'Напряжённый звук «чч».', isLetter:true },

  // Первые слова (Уровень 1)
  hello:  { ko:'안녕하세요', ru:'здравствуйте', rom:'annyeonghaseyo' },
  thanks: { ko:'감사합니다', ru:'спасибо', rom:'gamsahamnida' },
  water:  { ko:'물', ru:'вода', rom:'mul' },
  yes:    { ko:'네', ru:'да', rom:'ne' },
  no:     { ko:'아니요', ru:'нет', rom:'aniyo' },

  // Слова для чтения (Уровень 0)
  rw_bag: { ko:'가방', ru:'сумка, портфель', rom:'kabang' },
  rw_person: { ko:'사람', ru:'человек', rom:'saram' },
  rw_between: { ko:'사이', ru:'между', rom:'sai' },
  rw_inside: { ko:'속', ru:'внутри', rom:'sok' },
  rw_father: { ko:'아버지', ru:'отец', rom:'abeoji' },
  rw_mother: { ko:'어머니', ru:'мать', rom:'eomeoni' },
  rw_sleep: { ko:'잠', ru:'сон', rom:'jam' },
  rw_do: { ko:'하다', ru:'делать', rom:'hada' },
  rw_crane: { ko:'학', ru:'журавль', rom:'hak' },
  rw_puppy: { ko:'강아지', ru:'щенок', rom:'gang-aji' },
  rw_cat: { ko:'고양이', ru:'кошка', rom:'goyangi' },
  rw_friend: { ko:'친구', ru:'друг', rom:'chingu' },
  rw_bread: { ko:'빵', ru:'хлеб', rom:'ppang' },
  rw_why: { ko:'왜', ru:'почему', rom:'wae' },
  rw_park: { ko:'공원', ru:'парк', rom:'gong-won' },
  rw_wine: { ko:'와인', ru:'вино', rom:'wain' },
  rw_kingdom: { ko:'왕국', ru:'королевство', rom:'wang-guk' }
};