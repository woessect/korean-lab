window.CURRICULUM = {
  levels: []
};

window.GRAMMAR_INDEX = [
  // ========== 1급 · MODULE 1 ==========

  {
    id: 'g-eun-neun',
    level: 1,
    ko: '은 / 는',
    rom: 'eun / neun',
    meaning: 'Используется для выделения главного слова в предложении.',
    desc: '받침 O ⇒ 은 | 받침 X ⇒ 는',
    examples: [
      {
        ko: '저는 박민수예요.',
        rom: 'jeoneun Bak Minsu-yeyo.',
        ru: 'Я Пак Минсу.'
      },
      {
        ko: '제 이름은 김민준이에요.',
        rom: 'je ireumeun Gim Minjun-ieyo.',
        ru: 'Меня зовут Ким Минджун.'
      }
    ]
  },

  {
    id: 'g-ieyo',
    level: 1,
    ko: '이에요 / 예요',
    rom: 'ieyo / yeyo',
    meaning: 'Используется в конце предложения.',
    desc: '받침 O ⇒ 이에요 | 받침 X ⇒ 예요',
    examples: [
      {
        ko: '그 사람은 학생이에요.',
        rom: 'geu sarameun haksaeng-ieyo.',
        ru: 'Этот человек — студент.'
      },
      {
        ko: '그 사람은 의사예요?',
        rom: 'geu sarameun uisa-yeyo?',
        ru: 'Этот человек — врач?'
      }
    ]
  },

  {
    id: 'g-i-ga',
    level: 1,
    ko: '이 / 가',
    rom: 'i / ga',
    meaning: 'Используется в предложении в качестве подлежащего.',
    desc: '받침 O ⇒ 이 | 받침 X ⇒ 가',
    examples: [
      {
        ko: '제 가방이 어디에 있어요?',
        rom: 'je gabangi eodie isseoyo?',
        ru: 'Где моя сумка?'
      },
      {
        ko: '방에 의자가 없어요.',
        rom: 'bange uijaga eopseoyo.',
        ru: 'В комнате нет стула.'
      }
    ]
  },

  {
    id: 'g-e-location',
    level: 1,
    ko: '에',
    rom: 'e',
    meaning: 'Указывает на местоположение, отвечает на вопрос «где?».',
    desc: 'Прибавляется вне зависимости от последнего слога.',
    examples: [
      {
        ko: '선생님이 학교에 있어요.',
        rom: 'seonsaengnimi hakgyoe isseoyo.',
        ru: 'Учитель находится в школе.'
      },
      {
        ko: '사무실에 사람이 없어요.',
        rom: 'samusire sarami eopseoyo.',
        ru: 'В офисе нет людей.'
      }
    ]
  },

  {
    id: 'g-do',
    level: 1,
    ko: '도',
    rom: 'do',
    meaning: 'Переводится как «также, тоже».',
    desc: 'Частицу -도 можно использовать после других окончаний.',
    examples: [
      {
        ko: '집 근처에 병원이 있어요. 마트도 있어요.',
        rom: 'jip geuncheoe byeongwoni isseoyo. mateudo isseoyo.',
        ru: 'Рядом с домом есть больница. Супермаркет тоже есть.'
      },
      {
        ko: '한국에도 친구가 있어요?',
        rom: 'hangugedo chinguga isseoyo?',
        ru: 'В Корее тоже есть друзья?'
      }
    ]
  },

  {
    id: 'g-ayo-eoyo',
    level: 1,
    ko: '아요 / 어요',
    rom: 'ayo / eoyo',
    meaning: 'Используется для выражения настоящего времени.',
    desc: 'Если основа глагола или прилагательного оканчивается на ㅏ / ㅗ (светлые гласные), добавляется 아요, на все остальные гласные (тёмные гласные) — 어요.',
    examples: [
      {
        ko: '선물을 받아요.',
        rom: 'seonmureul badayo.',
        ru: 'Получаю подарок.'
      },
      {
        ko: '친구가 우리 집에 자주 와요.',
        rom: 'chinguga uri jibe jaju wayo.',
        ru: 'Друг часто приходит к нам домой.'
      },
      {
        ko: '밥을 먹어요.',
        rom: 'babeul meogeoyo.',
        ru: 'Ем.'
      },
      {
        ko: '선생님을 기다려요.',
        rom: 'seonsaengnimeul gidaryeoyo.',
        ru: 'Жду учителя.'
      },
      {
        ko: '저는 공부해요.',
        rom: 'jeoneun gongbuhaeyo.',
        ru: 'Я учусь.'
      }
    ]
  },

  {
    id: 'g-eul-reul',
    level: 1,
    ko: '을 / 를',
    rom: 'eul / reul',
    meaning: 'Соответствует винительному падежу русского языка (кого? что?).',
    desc: '받침 O ⇒ 을 | 받침 X ⇒ 를',
    examples: [
      {
        ko: '저는 노래를 들어요.',
        rom: 'jeoneun noraereul deureoyo.',
        ru: 'Я слушаю песню.'
      },
      {
        ko: '친구는 물을 마셔요.',
        rom: 'chinguneun mureul masyeoyo.',
        ru: 'Друг пьёт воду.'
      }
    ]
  },

  {
    id: 'g-e-direction',
    level: 1,
    ko: '에',
    rom: 'e',
    meaning: 'Указывает на направление, отвечает на вопрос «куда?».',
    desc: 'Прибавляется вне зависимости от последнего слога.',
    examples: [
      {
        ko: '학교에 가요.',
        rom: 'hakgyoe gayo.',
        ru: 'Иду в школу.'
      },
      {
        ko: '집에 와요.',
        rom: 'jibe wayo.',
        ru: 'Прихожу домой.'
      }
    ]
  },

  {
    id: 'g-an',
    level: 1,
    ko: '안',
    rom: 'an',
    meaning: 'Используется в отрицательных предложениях, переводится как «не».',
    desc: 'Ставится перед глаголом или прилагательным.',
    examples: [
      {
        ko: '영어를 안 배워요.',
        rom: 'yeongeoreul an baewoyo.',
        ru: 'Я не учу английский язык.'
      },
      {
        ko: '요즘 공부 안 해요.',
        rom: 'yojeum gongbu an haeyo.',
        ru: 'В последнее время я не занимаюсь.'
      },
      {
        ko: '저는 안 피곤해요.',
        rom: 'jeoneun an pigonhaeyo.',
        ru: 'Я не устаю.'
      },
      {
        ko: '친구는 커피를 안 좋아해요.',
        rom: 'chinguneun keopireul an joahaeyo.',
        ru: 'Друг не любит кофе.'
      }
    ]
  },

  {
    id: 'g-eseo',
    level: 1,
    ko: '에서',
    rom: 'eseo',
    meaning: 'Переводится на русский «в, на, из», отвечает на вопросы «где?» или «откуда?».',
    desc: 'Прибавляется вне зависимости от последнего слога.',
    examples: [
      {
        ko: '집에서 숙제를 해요.',
        rom: 'jibeseo sukjereul haeyo.',
        ru: 'Я делаю домашнее задание дома.'
      },
      {
        ko: '친구가 러시아에서 와요.',
        rom: 'chinguga reosiaeseo wayo.',
        ru: 'Друг приезжает из России.'
      }
    ]
  },

  {
    id: 'g-e-time',
    level: 1,
    ko: '에',
    rom: 'e',
    meaning: 'Указывает на время, отвечает на вопрос «когда?».',
    desc: 'Прибавляется вне зависимости от последнего слога.\nИсключение: НЕ добавляется к таким словам, как 그저께, 어제, 오늘, 내일, 모레.',
    examples: [
      {
        ko: '저녁에 한국어를 배워요.',
        rom: 'jeonyeoge hangugeoreul baewoyo.',
        ru: 'Вечером я учу корейский язык.'
      },
      {
        ko: '여름에 눈이 와요.',
        rom: 'yeoreume nuni wayo.',
        ru: 'Летом идёт снег.'
      }
    ]
  },

  {
    id: 'g-past',
    level: 1,
    ko: '았어요 / 었어요',
    rom: 'asseoyo / eosseoyo',
    meaning: 'Используется для выражения прошедшего времени.',
    desc: 'Если основа глагола или прилагательного оканчивается на ㅏ / ㅗ (светлые гласные), добавляется 았어요, на все остальные гласные (тёмные гласные) — 었어요.',
    examples: [
      {
        ko: '어제 저녁에 책을 읽었어요.',
        rom: 'eoje jeonyeoge chaegeul ilgeosseoyo.',
        ru: 'Вчера вечером я читал(а) книгу.'
      },
      {
        ko: '김치를 안 좋아했어요.',
        rom: 'gimchireul an joahaesseoyo.',
        ru: 'Я не любил(а) кимчи.'
      },
      {
        ko: '언제 친구를 만났어요?',
        rom: 'eonje chingureul mannasseoyo?',
        ru: 'Когда ты встретил(а) друга?'
      }
    ]
  },

  // ========== 1급 · MODULE 2 ==========

  {
    id: 'g-euro',
    level: 1,
    ko: '(으)로',
    rom: '(eu)ro',
    meaning: 'Указывает на направление; отвечает на вопрос «куда?». Соответствует творительному падежу русского языка (кем? чем?).',
    desc: '받침 O ⇒ 으로 | 받침 X ⇒ 로',
    examples: [
      { ko: '집으로 가요.', rom: 'jibeuro gayo.', ru: 'Иду домой.' },
      { ko: '그 의자는 나무로 만들었어요.', rom: 'geu uijaneun namuro mandeureosseoyo.', ru: 'Этот стул сделан из дерева.' },
      { ko: '숙초에 자동차로 가요.', rom: 'sukchoe jadongcharo gayo.', ru: 'Еду в Сокчхо на машине.' }
    ]
  },

  {
    id: 'g-buteo-kkaji',
    level: 1,
    ko: '부터 / 까지',
    rom: 'buteo / kkaji',
    meaning: 'Используется, когда говорят о промежутке времени. Переводится как «с ... до / по ...».',
    desc: 'Прибавляется вне зависимости от последнего слога.',
    examples: [
      { ko: '월요일부터 금요일까지 일해요.', rom: 'woryoilbuteo geumyoilkkaji ilhaeyo.', ru: 'Работаю с понедельника по пятницу.' },
      { ko: '며칠부터 며칠까지 한국에 있어요?', rom: 'myeochilbuteo myeochilkkaji hanguge isseoyo?', ru: 'С какого по какое число ты будешь в Корее?' },
      { ko: '오늘부터 한국어를 배워요.', rom: 'oneulbuteo hangugeoreul baewoyo.', ru: 'С сегодняшнего дня учу корейский язык.' }
    ]
  },

  {
    id: 'g-eseo-kkaji',
    level: 1,
    ko: '에서 / 까지',
    rom: 'eseo / kkaji',
    meaning: 'Используется, когда говорят о расстоянии. Переводится как «от / из ... до ...».',
    desc: 'Прибавляется вне зависимости от последнего слога.',
    examples: [
      { ko: '학교에서 집까지 버스로 왔어요.', rom: 'hakgyoeseo jipkkaji beoseuro wasseoyo.', ru: 'Я приехал(а) на автобусе от школы до дома.' },
      { ko: '카자흐스탄에서 왔어요.', rom: 'kajaheseutaneseo wasseoyo.', ru: 'Я приехал(а) из Казахстана.' },
      { ko: '보통 헬스장까지 오래 안 걸려요.', rom: 'botong helseujangkkaji orae an geollyeoyo.', ru: 'Обычно дорога до спортзала занимает немного времени.' }
    ]
  },

  {
    id: 'g-seyo',
    level: 1,
    ko: '(으)세요',
    rom: '(eu)seyo',
    meaning: 'Повелительное наклонение: приказ, побуждение, совет, просьба. Переводится как «сделайте что-либо».',
    desc: '받침 O ⇒ 으세요 | 받침 X ⇒ 세요',
    examples: [
      { ko: '집에 가세요.', rom: 'jibe gaseyo.', ru: 'Идите домой.' },
      { ko: '여기서 기다리세요.', rom: 'yeogiseo gidariseyo.', ru: 'Подождите здесь.' },
      { ko: '저기에 앉으세요.', rom: 'jeogie anjeuseyo.', ru: 'Садитесь туда.' }
    ]
  },

  {
    id: 'g-ege-hante',
    level: 1,
    ko: '에게 / 한테',
    rom: 'ege / hante',
    meaning: 'Соответствует дательному падежу русского языка (кому?). 에게 используется в письменной речи. 한테 используется в разговорной речи.',
    desc: '',
    examples: [
      { ko: '엄마에게 말하세요.', rom: 'eomm aege malhaseyo.', ru: 'Скажите маме.' },
      { ko: '마리나한테 선물을 줬어요?', rom: 'Marinahante seonmureul jwosseoyo?', ru: 'Ты подарил(а) Марине подарок?' },
      { ko: '방금 형한테 전화했어요.', rom: 'banggeum hyeonghante jeonhwahaesseoyo.', ru: 'Я только что позвонил(а) старшему брату.' }
    ]
  },

  {
    id: 'g-egeseo-hanteseo',
    level: 1,
    ko: '에게서 / 한테서',
    rom: 'egeseo / hanteseo',
    meaning: 'Отвечает на вопрос «от кого?». 에게서 используется в письменной речи. 한테서 используется в разговорной речи.',
    desc: '',
    examples: [
      { ko: '친구에게서 선물을 받았어요.', rom: 'chinguegeseo seonmureul badasseoyo.', ru: 'Я получил(а) подарок от друга.' },
      { ko: '민수한테서 들었어요.', rom: 'Minsuhanteseo deureosseoyo.', ru: 'Я услышал(а) это от Минсу.' }
    ]
  },

  {
    id: 'g-hago',
    level: 1,
    ko: '하고',
    rom: 'hago',
    meaning: 'Используется для перечисления двух и более предметов. Соответствует союзу «и».',
    desc: 'Прибавляется вне зависимости от последнего слога.',
    examples: [
      { ko: '오늘하고 내일은 집에서 쉬어요.', rom: 'oneulhago naeireun jibeseo swieoyo.', ru: 'Сегодня и завтра я отдыхаю дома.' },
      { ko: '저는 라면하고 김밥을 좋아해요.', rom: 'jeoneun ramyeonhago gimbabeul joahaeyo.', ru: 'Я люблю рамён и кимпаб.' },
      { ko: '지난주 토요일하고 일요일에 일했어요.', rom: 'jinanju toyoilhago iryoire ilhaesseoyo.', ru: 'Я работал(а) в прошлую субботу и воскресенье.' }
    ]
  },

  {
    id: 'g-ji-anta',
    level: 1,
    ko: '지 않다',
    rom: 'ji anta',
    meaning: 'Отрицательная форма: действие или состояние + 지 않다. Переводится как «не».',
    desc: 'Прибавляется вне зависимости от последнего слога.',
    examples: [
      { ko: '어제 병원에 가지 않았어요.', rom: 'eoje byeongwone gaji anasseoyo.', ru: 'Вчера я не ходил(а) в больницу.' },
      { ko: '요즘에 바쁘지 않아요.', rom: 'yojeume bappeuji anayo.', ru: 'В последнее время я не занят(а).' },
      { ko: '이번 여름은 덥지 않아요.', rom: 'ibeon yeoreumeun deopji anayo.', ru: 'Этим летом не жарко.' }
    ]
  },

  {
    id: 'g-go',
    level: 1,
    ko: '고',
    rom: 'go',
    meaning: 'Используется для перечисления двух и более действий или состояний.',
    desc: 'Последовательность действий — переводится «потом, затем». Противопоставление — соответствует союзу «а, и». Прибавляется вне зависимости от последнего слога.',
    examples: [
      { ko: '점심을 먹고 직장에 가요.', rom: 'jeomsimeul meokgo jikjange gayo.', ru: 'Обедаю, а потом иду на работу.' },
      { ko: '저는 청소하고 엄마는 요리해요.', rom: 'jeoneun cheongsohago eommaneun yorihaeyo.', ru: 'Я убираюсь, а мама готовит.' },
      { ko: '이번 주말에 집에서 영화를 보고 책을 읽었어요.', rom: 'ibeon jumare jibeseo yeonghwareul bogo chaegeul ilgeosseoyo.', ru: 'В эти выходные я смотрел(а) фильм дома и читал(а) книгу.' },
      { ko: '한국어는 어렵고 재미없어요.', rom: 'hangugeoneun eoryeopgo jaemieopseoyo.', ru: 'Корейский язык сложный и неинтересный.' }
    ]
  },

  {
    id: 'g-a-eo-juda',
    level: 1,
    ko: '아 / 어 주다',
    rom: 'a / eo juda',
    meaning: 'В корейском языке нет слова «пожалуйста», поэтому вежливую просьбу можно выразить с помощью этой грамматики.',
    desc: 'Если в последнем слоге основы глагола стоит ㅏ / ㅗ, прибавляем 아 주다, если другие гласные — 어 주다.',
    examples: [
      { ko: '제 말을 들어 주세요.', rom: 'je mareul deureo juseyo.', ru: 'Пожалуйста, выслушайте меня.' },
      { ko: '병원까지 가 주세요.', rom: 'byeongwonkkaji ga juseyo.', ru: 'Пожалуйста, довезите до больницы.' },
      { ko: '내년에 부모님에게 자동차를 사 줄 거예요.', rom: 'naenyeone bumonimege jadongchareul sa jul geoyeyo.', ru: 'В следующем году я куплю родителям машину.' },
      { ko: '언니가 밥을 만들어 주고 숙제도 도와 줬어요.', rom: 'eonniga babeul mandeureo jugo sukjedo dowa jwosseoyo.', ru: 'Старшая сестра приготовила мне еду и помогла с домашним заданием.' }
    ]
  },

  {
    id: 'g-ui',
    level: 1,
    ko: '의',
    rom: 'ui',
    meaning: 'Используется для обозначения принадлежности. Отвечает на вопросы «чей, чья, чьё» и т. д.',
    desc: 'Прибавляется вне зависимости от последнего слога.',
    examples: [
      { ko: '한국의 바다.', rom: 'hanguge bada.', ru: 'Море Кореи.' },
      { ko: '오늘은 언니의 생일이에요.', rom: 'oneureun eonniui saengirieyo.', ru: 'Сегодня день рождения старшей сестры.' },
      { ko: '누구의 핸드폰이에요?', rom: 'nuguui haendeupon-ieyo?', ru: 'Чей это телефон?' }
    ]
  },

  {
    id: 'g-ji-malda',
    level: 1,
    ko: '지 말다',
    rom: 'ji malda',
    meaning: 'Используется для выражения отрицания в повелительных и побудительных предложениях. Переводится как «не делайте что-либо».',
    desc: 'Прибавляется вне зависимости от последнего слога.',
    examples: [
      { ko: '아프지 말아요.', rom: 'apeuji marayo.', ru: 'Не болейте.' },
      { ko: '택시를 타지 마요.', rom: 'taeksireul taji mayo.', ru: 'Не садитесь в такси.' },
      { ko: '오늘은 직장에 가지 마세요.', rom: 'oneureun jikjange gaji maseyo.', ru: 'Сегодня не ходите на работу.' }
    ]
  },

  // ========== 1급 · MODULE 3 ==========

  {
    id: 'g-eul-geoyeyo',
    level: 1,
    ko: '(으)ㄹ 거예요',
    rom: '(eu)l geoyeyo',
    meaning: 'Используется для обозначения будущего времени.',
    desc: '받침 O ⇒ 을 거예요 | 받침 X ⇒ ㄹ 거예요',
    examples: [
      { ko: '제 친구는 내일 여행을 갈 거예요.', rom: 'je chinguneun naeil yeohaengeul gal geoyeyo.', ru: 'Мой друг завтра отправится в путешествие.' },
      { ko: '오늘 점심에 라면하고 김밥을 먹을 거예요.', rom: 'oneul jeomsime ramyeonhago gimbabeul meogeul geoyeyo.', ru: 'Сегодня на обед я буду есть рамён и кимпаб.' }
    ]
  },

  {
    id: 'g-il-geoyeyo',
    level: 1,
    ko: '일 거예요',
    rom: 'il geoyeyo',
    meaning: 'Используется для обозначения предположения. Присоединяется к существительным.',
    desc: 'Прибавляется вне зависимости от последнего слога.',
    examples: [
      { ko: '민수는 의사일 거예요.', rom: 'Minsuneun uisa-il geoyeyo.', ru: 'Наверное, Минсу — врач.' },
      { ko: '그 사람은 학생일 거예요.', rom: 'geu sarameun haksaeng-il geoyeyo.', ru: 'Наверное, этот человек — студент.' }
    ]
  },

  {
    id: 'g-eureo-gada',
    level: 1,
    ko: '(으)러 가다 / 오다 / 다니다',
    rom: '(eu)reo gada / oda / danida',
    meaning: 'Используется для указания цели. Во второй части предложения обязательно должен стоять глагол движения.',
    desc: '받침 O ⇒ 으러 | 받침 X ⇒ 러',
    examples: [
      { ko: '밥을 먹으러 가요.', rom: 'babeul meogeureo gayo.', ru: 'Иду поесть.' },
      { ko: '작년에 한국어를 배우러 학원을 다녔어요.', rom: 'jangnyeone hangugeoreul baeureo hagwoneul danyeosseoyo.', ru: 'В прошлом году я ходил(а) на курсы, чтобы учить корейский язык.' },
      { ko: '매일 아침에 커피를 마시러 와요.', rom: 'maeil achime keopireul masireo wayo.', ru: 'Каждое утро прихожу выпить кофе.' }
    ]
  },

  {
    id: 'g-go-sipda',
    level: 1,
    ko: '고 싶다 / 싶어 하다',
    rom: 'go sipda / sipeo hada',
    meaning: 'Используется для выражения желания.',
    desc: 'Прибавляется вне зависимости от последнего слога. В 3-м лице употребляется форма 고 싶어 하다.',
    examples: [
      { ko: '저는 유럽에 가고 싶어요.', rom: 'jeoneun yureobe gago sipeoyo.', ru: 'Я хочу поехать в Европу.' },
      { ko: '디마가 해물을 먹고 싶어 해요.', rom: 'Dimaga haemureul meokgo sipeo haeyo.', ru: 'Дима хочет есть морепродукты.' }
    ]
  },

  {
    id: 'g-boda',
    level: 1,
    ko: '보다',
    rom: 'boda',
    meaning: 'Используется для сравнения двух объектов. Переводится как «чем...».',
    desc: 'Прибавляется вне зависимости от последнего слога.',
    examples: [
      { ko: '러시아 음식은 한국 음식보다 (더) 맛있어요.', rom: 'reosia eumsigeun hanguk eumsikboda (deo) masisseoyo.', ru: 'Русская еда вкуснее корейской.' },
      { ko: '오늘은 어제보다 (더) 더워요.', rom: 'oneureun eojeboda (deo) deowoyo.', ru: 'Сегодня жарче, чем вчера.' }
    ]
  },

  {
    id: 'g-e-daeheseo',
    level: 1,
    ko: '에 대해(서) / 에 대한',
    rom: 'e daehae(seo) / e daehan',
    meaning: 'Переводится как «о, об, про кого / что».',
    desc: 'Перед глаголами используется 에 대해(서). Перед существительными используется 에 대한. Прибавляется к слову вне зависимости от последнего слога.',
    examples: [
      { ko: '친구에 대해(서) 다 알아요.', rom: 'chingu-e daehae(seo) da arayo.', ru: 'Я всё знаю о друге.' },
      { ko: '한국 문화에 대한 뉴스를 봤어요.', rom: 'hanguk munhwa-e daehan nyuseureul bwasseoyo.', ru: 'Я посмотрел(а) новости о корейской культуре.' }
    ]
  },

  {
    id: 'g-wa-gwa-gachi',
    level: 1,
    ko: '하고 / 와 / 과 같이 / 함께',
    rom: 'hago / wa / gwa gachi / hamkke',
    meaning: 'Переводится как «и, с». Можно использовать со словами 같이 / 함께, которые имеют значение «вместе».',
    desc: '받침 O ⇒ 과 | 받침 X ⇒ 와',
    examples: [
      { ko: '남자친구와 같이 살아요.', rom: 'namjachinguwa gachi sarayo.', ru: 'Я живу вместе с парнем.' },
      { ko: '가족과 같이 여행을 갔어요.', rom: 'gajokgwa gachi yeohaengeul gasseoyo.', ru: 'Я ездил(а) в путешествие вместе с семьёй.' },
      { ko: '저는 야채와 과일을 샀어요.', rom: 'jeoneun yachaewa gwair-eul sasseoyo.', ru: 'Я купил(а) овощи и фрукты.' },
      { ko: '치킨과 맥주를 주문했어요.', rom: 'chikigwa maekjureul jumunhaesseoyo.', ru: 'Я заказал(а) курицу и пиво.' }
    ]
  },

  {
    id: 'g-eulkkayo',
    level: 1,
    ko: '(으)ㄹ까요?',
    rom: '(eu)lkkayo?',
    meaning: 'Используется только в вопросительных предложениях, когда хотим узнать мнение собеседника.',
    desc: '받침 O ⇒ 을까요? | 받침 X ⇒ ㄹ까요?',
    examples: [
      { ko: '오늘 어디서 만날까요?', rom: 'oneul eodiseo mannalkkayo?', ru: 'Где встретимся сегодня?' },
      { ko: '여기서 사진을 찍을까요?', rom: 'yeogiseo sajineul jjigeulkkayo?', ru: 'Может, сфотографируемся здесь?' }
    ]
  },

  {
    id: 'g-eupsida',
    level: 1,
    ko: '(으)ㅂ시다',
    rom: '(eu)psida',
    meaning: 'Переводится на русский «давайте сделаем».',
    desc: '받침 O ⇒ 읍시다 | 받침 X ⇒ ㅂ시다',
    examples: [
      { ko: '우리 오늘 점심을 같이 먹읍시다!', rom: 'uri oneul jeomsimeul gachi meogeupsida!', ru: 'Давайте сегодня вместе пообедаем!' },
      { ko: '커피 한잔 합시다!', rom: 'keopi hanjan hapsida!', ru: 'Давайте выпьем кофе!' }
    ]
  },

  // ========== 1급 · MODULE 4 ==========

  {
    id: 'g-man',
    level: 1,
    ko: '만',
    rom: 'man',
    meaning: 'Переводится на русский как «только / всего лишь».',
    desc: 'Присоединяется к слову вне зависимости от того, на какой слог оно заканчивается.',
    examples: [
      { ko: '마트에서 사과만 샀어요.', rom: 'mateueseo sagwaman sasseoyo.', ru: 'В супермаркете я купил(а) только яблоки.' },
      { ko: '아침에 물만 마셨어요.', rom: 'achime mulman masyeosseoyo.', ru: 'Утром я пил(а) только воду.' }
    ]
  },

  {
    id: 'g-myeon',
    level: 1,
    ko: '(으)면',
    rom: '(eu)myeon',
    meaning: 'Переводится на русский как «если».',
    desc: '받침 O ⇒ 으면 | 받침 X ⇒ 면 | 받침 ㄹ ⇒ 면',
    examples: [
      { ko: '문제가 있으면 연락해 주세요.', rom: 'munjega isseumyeon yeollakhae juseyo.', ru: 'Если возникнет проблема, пожалуйста, свяжитесь со мной.' },
      { ko: '피곤하면 집에 빨리 가세요.', rom: 'pigonhamyeon jibe ppalli gaseyo.', ru: 'Если устали, скорее идите домой.' },
      { ko: '돈을 많이 벌면 뭐 하고 싶어요?', rom: 'doneul mani beolmyeon mwo hago sipeoyo?', ru: 'Если бы ты много зарабатывал(а), что бы хотел(а) делать?' }
    ]
  },

  {
    id: 'g-myeon-joketda',
    level: 1,
    ko: '(으)면 좋겠다',
    rom: '(eu)myeon joketda',
    meaning: 'Используется для выражения желания или надежды. Переводится на русский как «хотелось бы... / желаю, чтобы... / надеюсь...».',
    desc: '받침 O ⇒ 으면 좋겠다 | 받침 X ⇒ 면 좋겠다 | 받침 ㄹ ⇒ 면 좋겠다',
    examples: [
      { ko: '우리 가족이 항상 건강하면 좋겠어요.', rom: 'uri gajogi hangsang geonganghamyeon jokesseoyo.', ru: 'Хотелось бы, чтобы моя семья всегда была здорова.' },
      { ko: '오늘 해물을 먹으면 좋겠어요.', rom: 'oneul haemureul meogeumyeon jokesseoyo.', ru: 'Хотелось бы сегодня поесть морепродукты.' },
      { ko: '돈을 많이 벌면 좋겠어요.', rom: 'doneul mani beolmyeon jokesseoyo.', ru: 'Хотелось бы много зарабатывать.' }
    ]
  },

  {
    id: 'g-jiyo',
    level: 1,
    ko: '지요',
    rom: 'jiyo',
    meaning: 'Переводится на русский как «не так ли / ведь / же».',
    desc: 'Присоединяется к слову вне зависимости от того, на какой слог оно заканчивается. Сокращённая форма — 죠.',
    examples: [
      { ko: '내일 서울에 가지요?', rom: 'naeil seoure gajiyo?', ru: 'Завтра ведь поедешь в Сеул?' },
      { ko: '날씨가 좋지요?', rom: 'nalssiga jochiyo?', ru: 'Погода хорошая, не так ли?' },
      { ko: '점심을 벌써 먹었지요?', rom: 'jeomsimeul beolsseo meogeotjiyo?', ru: 'Ты ведь уже пообедал(а)?' },
      { ko: '주말에 쉴 거지요?', rom: 'jumare swil geojiyo?', ru: 'На выходных ведь будешь отдыхать?' }
    ]
  },

  {
    id: 'g-ina',
    level: 1,
    ko: '(이)나',
    rom: '(i)na',
    meaning: 'Переводится на русский как «или / либо». Присоединяется только к существительным.',
    desc: '받침 O ⇒ 이나 | 받침 X ⇒ 나',
    examples: [
      { ko: '사과나 바나나를 살까요?', rom: 'sagwana bananareul salkkayo?', ru: 'Может, купим яблоки или бананы?' },
      { ko: '아들이나 딸이 있어요?', rom: 'adeurina ttari isseoyo?', ru: 'У вас есть сын или дочь?' }
    ]
  },

  {
    id: 'g-geona',
    level: 1,
    ko: '거나',
    rom: 'geona',
    meaning: 'Переводится на русский как «или / либо». Присоединяется к глаголу и прилагательному.',
    desc: 'Присоединяется к слову вне зависимости от того, на какой слог оно заканчивается.',
    examples: [
      { ko: '저는 주말에 운동하거나 책을 읽어요.', rom: 'jeoneun jumare undonghageona chaegeul ilgeoyo.', ru: 'По выходным я занимаюсь спортом или читаю книги.' },
      { ko: '우리 저녁을 먹거나 영화 보러 갈까요?', rom: 'uri jeonyeogeul meokgeona yeonghwa boreo galkkayo?', ru: 'Может, поужинаем или пойдём смотреть фильм?' }
    ]
  },

  {
    id: 'g-mot',
    level: 1,
    ko: '못',
    rom: 'mot',
    meaning: 'Переводится на русский как «не могу сделать что-либо». Используется только с глаголами.',
    desc: 'С глаголами на 하다 ставится перед словом 하다.',
    examples: [
      { ko: '오늘 못 만날 거예요.', rom: 'oneul mot mannal geoyeyo.', ru: 'Сегодня я не смогу встретиться.' },
      { ko: '저는 수영을 못 해요.', rom: 'jeoneun suyeongeul mot haeyo.', ru: 'Я не умею плавать.' }
    ]
  },

  {
    id: 'g-aseo-eoseo',
    level: 1,
    ko: '아서 / 어서',
    rom: 'aseo / eoseo',
    meaning: 'Имеет два значения: причина и последовательность. Переводится на русский как «поэтому».',
    desc: 'Если основа глагола или прилагательного оканчивается на ㅏ / ㅗ (светлые гласные), добавляется 아서, на все остальные гласные (тёмные гласные) — 어서.',
    examples: [
      { ko: '배가 아파서 병원에 갔어요.', rom: 'baega apaseo byeongwone gasseoyo.', ru: 'У меня болел живот, поэтому я пошёл/пошла в больницу.' },
      { ko: '일요일에 쉬어서 서울에 갈 거예요.', rom: 'iryoire swieoseo seoure gal geoyeyo.', ru: 'В воскресенье я отдыхаю, поэтому поеду в Сеул.' },
      { ko: '저는 공부를 많이 해서 지금 돈을 많이 벌어요.', rom: 'jeoneun gongbureul mani haeseo jigeum doneul mani beoreoyo.', ru: 'Я много учился/училась, поэтому сейчас хорошо зарабатываю.' },
      { ko: '집에 와서 밥을 먹었어요.', rom: 'jibe waseo babeul meogeosseoyo.', ru: 'Я пришёл/пришла домой и поел(а).' },
      { ko: '사진을 찍어서 보내 주세요.', rom: 'sajineul jjigeoseo bonae juseyo.', ru: 'Сфотографируйте и отправьте, пожалуйста.' },
      { ko: '전화해서 말해 주세요.', rom: 'jeonhwahaeseo malhae juseyo.', ru: 'Позвоните и скажите, пожалуйста.' }
    ]
  },

  {
    id: 'g-ji-mot-hada',
    level: 1,
    ko: '지 못 하다',
    rom: 'ji mot hada',
    meaning: 'Переводится на русский как «не могу сделать что-либо». Используется в формальном стиле речи.',
    desc: 'Присоединяется к слову вне зависимости от того, на какой слог оно заканчивается.',
    examples: [
      { ko: '오늘 만나지 못 해요.', rom: 'oneul mannaji mot haeyo.', ru: 'Сегодня я не могу встретиться.' },
      { ko: '다시 한번 말해 주세요. 듣지 못 했어요.', rom: 'dasi hanbeon malhae juseyo. deutji mot haesseoyo.', ru: 'Повторите ещё раз, пожалуйста. Я не расслышал(а).' }
    ]
  },

  {
    id: 'g-eunikka',
    level: 1,
    ko: '(으)니까',
    rom: '(eu)nikka',
    meaning: 'Используется для выражения причины. Переводится на русский как «поэтому / так как / из-за того, что».',
    desc: '받침 O ⇒ 으니까 | 받침 X ⇒ 니까. С существительными используется форма (이)니까.',
    examples: [
      { ko: '비가 오니까 우산을 가지고 가세요.', rom: 'biga onikka usaneul gajigo gaseyo.', ru: 'Идёт дождь, поэтому возьмите зонт.' },
      { ko: '내일 시험이 있으니까 공부합시다!', rom: 'naeil siheomi isseunikka gongbuhapsida!', ru: 'Завтра экзамен, поэтому давайте заниматься!' },
      { ko: '수업 시간이니까 떠들지 마세요.', rom: 'sueop sigan-inikka tteodeulji maseyo.', ru: 'Сейчас идёт урок, поэтому не шумите.' },
      { ko: '숙제니까 집에서 하세요.', rom: 'sukjenikka jibeseo haseyo.', ru: 'Это домашнее задание, поэтому делайте его дома.' }
    ]
  },

  {
    id: 'g-gi-silta',
    level: 1,
    ko: '기 싫다',
    rom: 'gi silta',
    meaning: 'Используется, чтобы выразить нежелание что-либо делать. Переводится на русский как «не хочу».',
    desc: 'Присоединяется к слову вне зависимости от того, на какой слог оно заканчивается. В 3-м лице употребляется 기 싫어하다.',
    examples: [
      { ko: '밖에 추우니까 나가기 싫어요.', rom: 'bakke chuunikka nagagi sireoyo.', ru: 'На улице холодно, поэтому не хочется выходить.' },
      { ko: '지금 차가 막히니까 운전하기 싫어요.', rom: 'jigeum chaga makhinikka unjeonhagi sireoyo.', ru: 'Сейчас пробки, поэтому не хочется вести машину.' },
      { ko: '남동생이 주사를 맞기 싫어할 거예요.', rom: 'namdongsaengi jusareul matgi sireohal geoyeyo.', ru: 'Младший брат, наверное, не захочет делать укол.' }
    ]
  },

]