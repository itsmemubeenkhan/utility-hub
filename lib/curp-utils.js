/* Pure CURP helpers (no DOM, so they run in both browser and node).
   CURP (Clave Única de Registro de Población) is the Mexican
   18-character identity key issued by RENAPO: 4 letters from the
   surnames and first name, 6 digits of birthdate YYMMDD, 1 sex
   character (H/M/X), 2 letters of birth-state code, 3 internal
   consonants, 1 generation character, and 1 check digit.
   Check digit: alphabet "0123456789ABCDEFGHIJKLMNÑOPQRSTUVWXYZ"
   (digits 0-9, A=10 through N=23, Ñ=24, O=25 through Z=36);
   weights 18 down to 2 over the first 17 characters, left to right;
   check digit = (10 - (sum mod 10)) mod 10, and it must equal
   character 18. The generation character is a digit 0-9 for people
   born 1900-1999 and a letter A-Z for people born 2000 or later.
   A valid check digit proves the CURP is well-formed only, never
   that the person exists: only RENAPO can confirm that.
   Verified (node, 2026-12-05):
     BOXW310820HNERXN09 -> valid, weighted sum 2551, check 9
     GOME850101MDFRRL06 -> valid, weighted sum 2144, check 6 */

export const CURP_ALPHABET = '0123456789ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';

/* RENAPO birth-state codes. DF is the legacy Distrito Federal code,
   still accepted on older CURPs; NE is for people born abroad. */
export const CURP_STATES = {
  AS: { en: 'Aguascalientes', es: 'Aguascalientes' },
  BC: { en: 'Baja California', es: 'Baja California' },
  BS: { en: 'Baja California Sur', es: 'Baja California Sur' },
  CC: { en: 'Campeche', es: 'Campeche' },
  CL: { en: 'Coahuila', es: 'Coahuila' },
  CM: { en: 'Mexico City', es: 'Ciudad de México' },
  CS: { en: 'Chiapas', es: 'Chiapas' },
  CH: { en: 'Chihuahua', es: 'Chihuahua' },
  DF: { en: 'Federal District (legacy)', es: 'Distrito Federal (legado)' },
  DG: { en: 'Durango', es: 'Durango' },
  GR: { en: 'Guerrero', es: 'Guerrero' },
  GT: { en: 'Guanajuato', es: 'Guanajuato' },
  HG: { en: 'Hidalgo', es: 'Hidalgo' },
  JC: { en: 'Jalisco', es: 'Jalisco' },
  MC: { en: 'México', es: 'México' },
  MN: { en: 'Michoacán', es: 'Michoacán' },
  MS: { en: 'Morelos', es: 'Morelos' },
  NE: { en: 'Born Abroad', es: 'Nacido en el Extranjero' },
  NT: { en: 'Nayarit', es: 'Nayarit' },
  NL: { en: 'Nuevo León', es: 'Nuevo León' },
  OC: { en: 'Oaxaca', es: 'Oaxaca' },
  PL: { en: 'Puebla', es: 'Puebla' },
  QT: { en: 'Querétaro', es: 'Querétaro' },
  QR: { en: 'Quintana Roo', es: 'Quintana Roo' },
  SP: { en: 'San Luis Potosí', es: 'San Luis Potosí' },
  SL: { en: 'Sinaloa', es: 'Sinaloa' },
  SR: { en: 'Sonora', es: 'Sonora' },
  TC: { en: 'Tabasco', es: 'Tabasco' },
  TL: { en: 'Tlaxcala', es: 'Tlaxcala' },
  TS: { en: 'Tamaulipas', es: 'Tamaulipas' },
  VZ: { en: 'Veracruz', es: 'Veracruz' },
  YN: { en: 'Yucatán', es: 'Yucatán' },
  ZS: { en: 'Zacatecas', es: 'Zacatecas' },
};

export const CURP_SEX_LABELS = {
  H: { en: 'Male', es: 'Hombre' },
  M: { en: 'Female', es: 'Mujer' },
  X: { en: 'Non-binary', es: 'No binario' },
};

export const SAMPLE_CURPS = [
  'BOXW310820HNERXN09',
  'GOME850101MDFRRL06',
];

/* Strip spaces and hyphens, the separators people paste with, and
   uppercase, since CURPs are case-insensitive. */
export function cleanCurp(input) {
  return String(input == null ? '' : input).replace(/[\s-]/g, '').toUpperCase();
}

export function charValue(ch) {
  return CURP_ALPHABET.indexOf(ch);
}

/* One weighted step per character: { position, char, value, weight, product }. */
export function weightedSteps(chars17) {
  const steps = [];
  for (let i = 0; i < 17; i += 1) {
    const ch = chars17[i];
    const value = charValue(ch);
    const weight = 18 - i;
    steps.push({ position: i + 1, char: ch, value, weight, product: value * weight });
  }
  return steps;
}

export function weightedSum(chars17) {
  return weightedSteps(chars17).reduce((a, s) => a + s.product, 0);
}

/* Compute the check digit for the first 17 characters.
   Returns { checkDigit, sum, steps } or { error }. */
export function computeCheckDigit(chars17) {
  const clean = cleanCurp(chars17);
  if (!clean) return { error: 'Enter the first 17 characters of the CURP.' };
  if (clean.length !== 17) {
    return { error: 'Enter exactly 17 characters: you entered ' + clean.length + '.' };
  }
  for (const ch of clean) {
    if (charValue(ch) < 0) {
      return { error: 'Character "' + ch + '" is not in the CURP alphabet (digits and letters A to Z, including Ñ).' };
    }
  }
  const steps = weightedSteps(clean);
  const sum = steps.reduce((a, s) => a + s.product, 0);
  return { checkDigit: (10 - (sum % 10)) % 10, sum, steps };
}

/* Split a clean 18-character CURP into its seven fields. */
export function splitCurp(chars18) {
  return {
    initials: chars18.slice(0, 4),
    birthdatePart: chars18.slice(4, 10),
    sex: chars18[10],
    stateCode: chars18.slice(11, 13),
    consonants: chars18.slice(13, 16),
    generationChar: chars18[16],
    checkDigit: Number(chars18[17]),
  };
}

export function stateNameFor(code, lang = 'en') {
  const entry = CURP_STATES[code];
  if (!entry) return null;
  return entry[lang] || entry.en;
}

export function sexLabelFor(sex, lang = 'en') {
  const entry = CURP_SEX_LABELS[sex];
  if (!entry) return null;
  return entry[lang] || entry.en;
}

function isLeapYear(year) {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

function daysInMonth(year, month) {
  return [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
}

/* Turn YYMMDD plus the generation character into a full date.
   A digit generation character means born 1900-1999, a letter
   means 2000 or later. Returns { year, month, day, birthdate }
   with birthdate as YYYY-MM-DD, or { error }. */
export function parseBirthdate(yyMMdd, generationChar) {
  const yy = Number(yyMMdd.slice(0, 2));
  const month = Number(yyMMdd.slice(2, 4));
  const day = Number(yyMMdd.slice(4, 6));
  const year = /[0-9]/.test(generationChar) ? 1900 + yy : 2000 + yy;
  if (month < 1 || month > 12) {
    return { error: 'Month ' + String(month).padStart(2, '0') + ' is not a real month.' };
  }
  if (day < 1 || day > daysInMonth(year, month)) {
    return {
      error:
        'Day ' +
        String(day).padStart(2, '0') +
        ' does not exist in ' +
        String(month).padStart(2, '0') +
        '/' +
        year +
        '.',
    };
  }
  return {
    year,
    month,
    day,
    birthdate:
      String(year) + '-' + String(month).padStart(2, '0') + '-' + String(day).padStart(2, '0'),
  };
}

export function ageFromBirthdate(birthdate) {
  const [year, month, day] = birthdate.split('-').map(Number);
  const today = new Date();
  let age = today.getFullYear() - year;
  if (
    today.getMonth() + 1 < month ||
    (today.getMonth() + 1 === month && today.getDate() < day)
  ) {
    age -= 1;
  }
  return age;
}

/* Validate a full 18-character CURP. Returns a result object:
   { valid, digits, initials, birthdate, sex, sexLabel, stateCode,
     stateName, consonants, generationChar, age, checkDigit,
     expectedCheckDigit, sum, steps } on a well-formed input, or
   { valid: false, error, ... } with whatever fields could still be
   decoded (birthdate included when the date parses, so a wrong
   check digit never hides the decoded facts). */
export function validateCurp(input, lang = 'en') {
  const clean = cleanCurp(input);
  if (!clean) {
    return { valid: false, error: 'Enter an 18-character CURP, for example BOXW310820HNERXN09.' };
  }
  if (clean.length !== 18) {
    return {
      valid: false,
      error: 'A CURP has exactly 18 characters: you entered ' + clean.length + '.',
    };
  }
  for (const ch of clean) {
    if (charValue(ch) < 0) {
      return {
        valid: false,
        error: 'Character "' + ch + '" is not in the CURP alphabet (digits and letters A to Z, including Ñ).',
      };
    }
  }
  const parts = splitCurp(clean);
  const decoded = { digits: clean, initials: parts.initials };

  if (!/^[A-ZÑ]{4}$/.test(parts.initials)) {
    return { valid: false, error: 'The first 4 characters must be letters.', ...decoded };
  }
  if (!/^[0-9]{6}$/.test(parts.birthdatePart)) {
    return {
      valid: false,
      error: 'Characters 5 to 10 must be digits: the birthdate YYMMDD.',
      ...decoded,
    };
  }
  const parsed = parseBirthdate(parts.birthdatePart, parts.generationChar);
  if (parsed.error) {
    return { valid: false, error: parsed.error, ...decoded };
  }
  decoded.birthdate = parsed.birthdate;
  decoded.age = ageFromBirthdate(parsed.birthdate);

  if (!CURP_SEX_LABELS[parts.sex]) {
    return {
      valid: false,
      error: 'Character 11 must be H, M or X (sex). You entered ' + parts.sex + '.',
      ...decoded,
    };
  }
  decoded.sex = parts.sex;
  decoded.sexLabel = sexLabelFor(parts.sex, lang);

  if (!CURP_STATES[parts.stateCode]) {
    return {
      valid: false,
      error: 'Unknown birth-state code ' + parts.stateCode + ': it is not in the RENAPO list.',
      ...decoded,
    };
  }
  decoded.stateCode = parts.stateCode;
  decoded.stateName = stateNameFor(parts.stateCode, lang);

  if (!/^[A-ZÑ]{3}$/.test(parts.consonants)) {
    return {
      valid: false,
      error: 'Characters 14 to 16 must be letters (the internal consonants).',
      ...decoded,
    };
  }
  decoded.consonants = parts.consonants;
  decoded.generationChar = parts.generationChar;

  if (!/[0-9]/.test(clean[17])) {
    return {
      valid: false,
      error: 'Character 18 must be a digit (the check digit).',
      ...decoded,
    };
  }
  decoded.checkDigit = parts.checkDigit;

  const computed = computeCheckDigit(clean.slice(0, 17));
  const result = {
    valid: computed.checkDigit === parts.checkDigit,
    ...decoded,
    expectedCheckDigit: computed.checkDigit,
    sum: computed.sum,
    steps: computed.steps,
  };
  if (!result.valid) {
    result.error =
      'Check digit mismatch: the 18th character is ' +
      parts.checkDigit +
      ' but the weighted sum ' +
      computed.sum +
      ' needs ' +
      computed.checkDigit +
      '.';
  }
  return result;
}

/* Validate many CURPs, one per line, up to 100 lines.
   Returns { rows, validCount, invalidCount, truncated } where each
   row is { input, ...validateCurp(input) } (blank lines skipped). */
export function bulkValidateCurp(text, lang = 'en') {
  const lines = String(text == null ? '' : text)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const truncated = lines.length > 100;
  const rows = lines.slice(0, 100).map((line) => ({ input: line, ...validateCurp(line, lang) }));
  return {
    rows,
    validCount: rows.filter((r) => r.valid).length,
    invalidCount: rows.filter((r) => !r.valid).length,
    truncated,
  };
}
