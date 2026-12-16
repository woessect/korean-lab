window.ALPHABET_GROUPS = [
  {
    title: 'Простые гласные (10)',
    ids: [
      'v_i', 'v_eu', 'v_a', 'v_eo', 'v_ya',
      'v_yeo', 'v_o', 'v_yo', 'v_u', 'v_yu'
    ]
  },
  {
    title: 'Дифтонги (11)',
    ids: [
      'd_ae', 'd_e', 'd_yae', 'd_ye', 'd_wa',
      'd_wae', 'd_oe', 'd_wo', 'd_we', 'd_wi', 'd_ui'
    ]
  },
  {
    title: 'Простые согласные (10)',
    ids: [
      'c_g', 'c_n', 'c_d', 'c_r', 'c_m',
      'c_b', 'c_s', 'c_ng', 'c_j', 'c_h'
    ]
  },
  {
    title: 'Придыхательные согласные (4)',
    description: 'Эти звуки произносятся на выдохе.',
    ids: ['c_k', 'c_t', 'c_p', 'c_ch']
  },
  {
    title: 'Сильные согласные (5)',
    description: 'Эти звуки произносятся с большим нажимом.',
    ids: ['c_kk', 'c_tt', 'c_pp', 'c_ss', 'c_jj']
  }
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

    // ==========================================
  // LEVEL 0 — УНИКАЛЬНЫЙ СЛОВАРЬ
  // ==========================================

  // 0-03 — Первые слова с гласными и ㅇ
  w_child: {
    ko:'아이',
    ru:'ребёнок',
    rom:'ai',
    name:'аи',
    lessonId:'0-03',
    usage:'neutral',
    tip:'Обычное слово для обозначения ребёнка.'
  },

  w_cucumber: {
    ko:'오이',
    ru:'огурец',
    rom:'oi',
    name:'ои',
    lessonId:'0-03',
    usage:'neutral'
  },

  w_milk: {
    ko:'우유',
    ru:'молоко',
    rom:'uyu',
    name:'ую',
    lessonId:'0-03',
    usage:'neutral'
  },

  w_fox: {
    ko:'여우',
    ru:'лиса',
    rom:'yeou',
    name:'ёу',
    lessonId:'0-03',
    usage:'neutral'
  },

  w_reason: {
    ko:'이유',
    ru:'причина',
    rom:'iyu',
    name:'ию',
    lessonId:'0-03',
    usage:'neutral'
  },

  // 0-06 — Первые согласные
  w_i: {
    ko:'나',
    ru:'я',
    rom:'na',
    name:'на',
    lessonId:'0-06',
    usage:'informal',
    tip:'Неформальное местоимение «я». Используется с друзьями, близкими и младшими. В вежливой речи обычно используют 저.'
  },

  w_you: {
    ko:'너',
    ru:'ты',
    rom:'neo',
    name:'но',
    lessonId:'0-06',
    usage:'informal',
    tip:'Неформальное «ты». Используется между близкими людьми и при обращении к младшим. По отношению к незнакомым или старшим может звучать грубо. В корейской речи часто обращаются по имени или должности.'
  },

  w_tree: {
    ko:'나무',
    ru:'дерево',
    rom:'namu',
    name:'наму',
    lessonId:'0-06',
    usage:'neutral'
  },

  w_sea: {
    ko:'바다',
    ru:'море',
    rom:'bada',
    name:'пада',
    lessonId:'0-06',
    usage:'neutral'
  },

  w_head: {
    ko:'머리',
    ru:'голова; волосы',
    rom:'meori',
    name:'мори',
    lessonId:'0-06',
    usage:'neutral'
  },

  // 0-07 — Базовые согласные
  w_cow: {
    ko:'소',
    ru:'корова',
    rom:'so',
    name:'со',
    lessonId:'0-07',
    usage:'neutral'
  },

  w_lion: {
    ko:'사자',
    ru:'лев',
    rom:'saja',
    name:'саджа',
    lessonId:'0-07',
    usage:'neutral'
  },

  w_map: {
    ko:'지도',
    ru:'карта',
    rom:'jido',
    name:'чидо',
    lessonId:'0-07',
    usage:'neutral'
  },

  w_hat: {
    ko:'모자',
    ru:'шапка; головной убор',
    rom:'moja',
    name:'моджа',
    lessonId:'0-07',
    usage:'neutral'
  },

  w_sleep: {
    ko:'자다',
    ru:'спать',
    rom:'jada',
    name:'чада',
    lessonId:'0-07',
    usage:'neutral',
    wordType:'verb'
  },

  // 0-08 — Придыхательные согласные
  w_nose: {
    ko:'코',
    ru:'нос',
    rom:'ko',
    name:'кхо',
    lessonId:'0-08',
    usage:'neutral'
  },

  w_car_tea: {
    ko:'차',
    ru:'машина; чай',
    rom:'cha',
    name:'чха',
    lessonId:'0-08',
    usage:'neutral',
    tip:'Слово имеет несколько значений. Значение определяется контекстом.'
  },

  w_grapes: {
    ko:'포도',
    ru:'виноград',
    rom:'podo',
    name:'пходо',
    lessonId:'0-08',
    usage:'neutral'
  },

  w_tomato: {
    ko:'토마토',
    ru:'помидор',
    rom:'tomato',
    name:'тхоматхо',
    lessonId:'0-08',
    usage:'neutral'
  },

  w_coffee: {
    ko:'커피',
    ru:'кофе',
    rom:'keopi',
    name:'кхопхи',
    lessonId:'0-08',
    usage:'neutral'
  },

  // 0-09 — Удвоенные согласные
  w_dad: {
    ko:'아빠',
    ru:'папа',
    rom:'appa',
    name:'аппа',
    lessonId:'0-09',
    usage:'informal',
    tip:'Обычное семейное обращение к папе. Тёплое и привычное в семье, но не используется как официальное обращение.'
  },

  w_oppa: {
    ko:'오빠',
    ru:'старший брат',
    rom:'oppa',
    name:'оппа',
    lessonId:'0-09',
    usage:'informal',
    tip:'Так женщина обращается к старшему брату. Также может использоваться по отношению к близкому старшему мужчине. Не является универсальным обращением к любому мужчине.'
  },

  w_strawberry: {
    ko:'딸기',
    ru:'клубника',
    rom:'ttalgi',
    name:'ттальги',
    lessonId:'0-09',
    usage:'neutral'
  },

  w_tail: {
    ko:'꼬리',
    ru:'хвост',
    rom:'kkori',
    name:'ккори',
    lessonId:'0-09',
    usage:'neutral'
  },

  w_write: {
    ko:'쓰다',
    ru:'писать; использовать',
    rom:'sseuda',
    name:'ссыда',
    lessonId:'0-09',
    usage:'neutral',
    wordType:'verb',
    tip:'Глагол имеет несколько значений: писать, использовать, быть горьким. Значение определяется контекстом.'
  },

  // 0-10 — Слоги и патчим
  w_house: {
    ko:'집',
    ru:'дом',
    rom:'jip',
    name:'чип',
    lessonId:'0-10',
    usage:'neutral'
  },

  w_rice: {
    ko:'밥',
    ru:'рис; еда; приём пищи',
    rom:'bap',
    name:'пап',
    lessonId:'0-10',
    usage:'neutral',
    tip:'Может обозначать приготовленный рис или еду в целом.'
  },

  water: {
    ko:'물',
    ru:'вода',
    rom:'mul',
    name:'муль',
    lessonId:'0-10',
    usage:'neutral'
  },

  w_door: {
    ko:'문',
    ru:'дверь',
    rom:'mun',
    name:'мун',
    lessonId:'0-10',
    usage:'neutral'
  },

  w_hand: {
    ko:'손',
    ru:'рука; кисть',
    rom:'son',
    name:'сон',
    lessonId:'0-10',
    usage:'neutral'
  },

  // 0-11 — Первые слова для чтения
  rw_bag: {
    ko:'가방',
    ru:'сумка; портфель',
    rom:'gabang',
    name:'кабан',
    lessonId:'0-11',
    usage:'neutral'
  },

  rw_person: {
    ko:'사람',
    ru:'человек',
    rom:'saram',
    name:'сарам',
    lessonId:'0-11',
    usage:'neutral'
  },

  rw_father: {
    ko:'아버지',
    ru:'отец',
    rom:'abeoji',
    name:'абоджи',
    lessonId:'0-11',
    usage:'neutral',
    tip:'Нейтральное и уважительное слово для обозначения отца. В семье также используется как обращение.'
  },

  rw_mother: {
    ko:'어머니',
    ru:'мать',
    rom:'eomeoni',
    name:'омони',
    lessonId:'0-11',
    usage:'neutral',
    tip:'Нейтральное и уважительное слово для обозначения матери. В семье также используется как обращение.'
  },

  rw_friend: {
    ko:'친구',
    ru:'друг',
    rom:'chingu',
    name:'чингу',
    lessonId:'0-11',
    usage:'neutral'
  },

  // 0-12 — Двойные патчимы
  w_read: {
    ko:'읽다',
    ru:'читать',
    rom:'iktta',
    name:'иктта',
    lessonId:'0-12',
    usage:'neutral',
    wordType:'verb',
    tip:'В словарной форме читается [익따]. Здесь ㄺ перед ㄷ читается как ㄱ, а следующий согласный становится напряжённым.'
  },

  w_not_exist: {
    ko:'없다',
    ru:'не существовать; не иметь',
    rom:'eoptta',
    name:'оптта',
    lessonId:'0-12',
    usage:'neutral',
    wordType:'adjective',
    tip:'Антоним 있다. В словарной форме произносится [업따].'
  },

  w_sit: {
    ko:'앉다',
    ru:'сидеть',
    rom:'antta',
    name:'антта',
    lessonId:'0-12',
    usage:'neutral',
    wordType:'verb',
    tip:'В словарной форме произносится [안따].'
  },

  w_many: {
    ko:'많다',
    ru:'быть многочисленным; быть в большом количестве',
    rom:'manta',
    name:'манта',
    lessonId:'0-12',
    usage:'neutral',
    wordType:'adjective',
    tip:'В словарной форме произносится [만타].'
  },

  w_chicken: {
    ko:'닭',
    ru:'курица',
    rom:'dak',
    name:'так',
    lessonId:'0-12',
    usage:'neutral',
    tip:'Двойной патчим ㄺ в конце слова произносится как ㄱ.'
  },

  // 0-13 — Изменения звуков
  w_together: {
    ko:'같이',
    ru:'вместе',
    rom:'gachi',
    name:'качи',
    lessonId:'0-13',
    usage:'neutral',
    tip:'Произносится [가치]. ㅌ перед 이 изменяется в ㅊ.'
  },

  w_good: {
    ko:'좋다',
    ru:'хороший; быть хорошим',
    rom:'jota',
    name:'чота',
    lessonId:'0-13',
    usage:'neutral',
    wordType:'adjective',
    tip:'Произносится [조타]: ㅎ вызывает придыхание следующего ㄷ.'
  },

  w_speak: {
    ko:'말하다',
    ru:'говорить',
    rom:'malhada',
    name:'марада',
    lessonId:'0-13',
    usage:'neutral',
    wordType:'verb',
    tip:'Произносится [마라다]: ㄹ переходит к следующему слогу перед ㅎ.'
  },

  w_work: {
    ko:'일하다',
    ru:'работать',
    rom:'ilhada',
    name:'ирада',
    lessonId:'0-13',
    usage:'neutral',
    wordType:'verb',
    tip:'Произносится [이라다]: ㄹ переходит к следующему слогу перед ㅎ.'
  },

  w_korean_speech: {
    ko:'한국말',
    ru:'корейская речь; корейский язык',
    rom:'hangungmal',
    name:'хангунмаль',
    lessonId:'0-13',
    usage:'neutral',
    tip:'Произносится [한궁말]: ㄱ перед ㅁ изменяется в носовой звук ㅇ.'
  }
};