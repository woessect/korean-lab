// ============ КОРЕЙСКАЯ ЭКРАННАЯ КЛАВИАТУРА ============
function composeHangul(raw) {
  const initials = [
    'ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ',
    'ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'
  ];

  const vowels = [
    'ㅏ','ㅐ','ㅑ','ㅒ','ㅓ','ㅔ','ㅕ','ㅖ','ㅗ',
    'ㅘ','ㅙ','ㅚ','ㅛ','ㅜ','ㅝ','ㅞ','ㅟ','ㅠ','ㅡ','ㅢ','ㅣ'
  ];

  const finals = [
    '', 'ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ',
    'ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ',
    'ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'
  ];

  const initialDouble = {
    'ㄱㄱ':'ㄲ',
    'ㄷㄷ':'ㄸ',
    'ㅂㅂ':'ㅃ',
    'ㅅㅅ':'ㅆ',
    'ㅈㅈ':'ㅉ'
  };

  const vowelDouble = {
    'ㅗㅏ':'ㅘ',
    'ㅗㅐ':'ㅙ',
    'ㅗㅣ':'ㅚ',
    'ㅜㅓ':'ㅝ',
    'ㅜㅔ':'ㅞ',
    'ㅜㅣ':'ㅟ',
    'ㅡㅣ':'ㅢ',
    'ㅏㅣ':'ㅐ',
    'ㅓㅣ':'ㅔ',
    'ㅑㅣ':'ㅒ',
    'ㅕㅣ':'ㅖ'
  };

  const finalDouble = {
    'ㄱㅅ':'ㄳ',
    'ㄴㅈ':'ㄵ',
    'ㄴㅎ':'ㄶ',
    'ㄹㄱ':'ㄺ',
    'ㄹㅁ':'ㄻ',
    'ㄹㅂ':'ㄼ',
    'ㄹㅅ':'ㄽ',
    'ㄹㅌ':'ㄾ',
    'ㄹㅍ':'ㄿ',
    'ㄹㅎ':'ㅀ',
    'ㅂㅅ':'ㅄ'
  };

  const chars = Array.from(raw);
  let result = '';
  let i = 0;

  while (i < chars.length) {
    let first = chars[i];

    // Если символ — не начальная согласная, оставляем его отдельно
    if (!initials.includes(first)) {
      result += first;
      i++;
      continue;
    }

    // Проверяем двойную начальную согласную
    if (
      i + 2 < chars.length &&
      initialDouble[first + chars[i + 1]] &&
      vowels.includes(chars[i + 2])
    ) {
      first = initialDouble[first + chars[i + 1]];
      i++;
    }

    const initialIndex = initials.indexOf(first);

    if (i + 1 >= chars.length || !vowels.includes(chars[i + 1])) {
      result += first;
      i++;
      continue;
    }

    // Собираем гласную
    let vowel = chars[i + 1];
    i += 2;

    if (
      i < chars.length &&
      vowelDouble[vowel + chars[i]]
    ) {
      vowel = vowelDouble[vowel + chars[i]];
      i++;
    }

    const vowelIndex = vowels.indexOf(vowel);

    // Проверяем конечную согласную (받침)
    let final = '';

    if (
      i < chars.length &&
      finals.includes(chars[i]) &&
      chars[i] !== ''
    ) {
      const current = chars[i];

      // Если после согласной идёт гласная,
      // согласная становится началом следующего слога
      if (!(i + 1 < chars.length && vowels.includes(chars[i + 1]))) {
        final = current;
        i++;

        // Проверяем двойной патчим
        if (
          i < chars.length &&
          finalDouble[final + chars[i]] &&
          !(i + 1 < chars.length && vowels.includes(chars[i + 1]))
        ) {
          final = finalDouble[final + chars[i]];
          i++;
        }
      }
    }

    const finalIndex = finals.indexOf(final);

    result += String.fromCharCode(
      0xAC00 + (initialIndex * 21 + vowelIndex) * 28 + finalIndex
    );
  }

  return result;
}

// Стандартная корейская раскладка 두벌식
const KOREAN_KEYBOARD = [
  [
    { key:'q', normal:'ㅂ', shift:'ㅃ' },
    { key:'w', normal:'ㅈ', shift:'ㅉ' },
    { key:'e', normal:'ㄷ', shift:'ㄸ' },
    { key:'r', normal:'ㄱ', shift:'ㄲ' },
    { key:'t', normal:'ㅅ', shift:'ㅆ' },
    { key:'y', normal:'ㅛ', shift:'ㅛ' },
    { key:'u', normal:'ㅕ', shift:'ㅕ' },
    { key:'i', normal:'ㅑ', shift:'ㅑ' },
    { key:'o', normal:'ㅐ', shift:'ㅒ' },
    { key:'p', normal:'ㅔ', shift:'ㅖ' }
  ],
  [
    { key:'a', normal:'ㅁ' },
    { key:'s', normal:'ㄴ' },
    { key:'d', normal:'ㅇ' },
    { key:'f', normal:'ㄹ' },
    { key:'g', normal:'ㅎ' },
    { key:'h', normal:'ㅗ' },
    { key:'j', normal:'ㅓ' },
    { key:'k', normal:'ㅏ' },
    { key:'l', normal:'ㅣ' }
  ],
  [
    { key:'z', normal:'ㅋ' },
    { key:'x', normal:'ㅌ' },
    { key:'c', normal:'ㅊ' },
    { key:'v', normal:'ㅍ' },
    { key:'b', normal:'ㅠ' },
    { key:'n', normal:'ㅜ' },
    { key:'m', normal:'ㅡ' }
  ]
];