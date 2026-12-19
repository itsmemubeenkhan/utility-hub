/* Pure Cuba Carnet de Identidad helpers (no DOM, so they run
   in both browser and node). The carnet number has 11 digits:
   - Digits 1 to 6: birth date as YYMMDD.
   - Digit 7: century of birth. 9 means the 1800s (19th
     century), 0 to 5 the 1900s (20th century) and 6 to 8 the
     2000s (21st century), per the majority of sources
     (Cubadebate explainers and LookupTax). One 2023 Cubadebate
     piece instead puts 0 to 4 in the 1900s and 5 to 8 in the
     2000s, so a century digit of 5 is decoded as the 1900s
     here but always carries a warning showing the alternative
     2000s year. Any digit 0 to 9 is structurally possible in
     position 7.
   - Digits 8 and 9: a sequential number from 00 to 99 that
     prevents duplicates for people born the same day.
   - Digit 10: sex. Even means male, odd means female, and 0
     counts as even.
   - Digit 11: a control digit. Its algorithm is NOT public
     (Cubadebate states this explicitly), so this tool is
     format and structure only and never claims to verify the
     control digit. A pass means correctly formed, never that
     the document exists or is registered.
   Spaces, hyphens or dots are accepted as separators; letters
   or any other characters are rejected. These numbers are
   personal data, so only check one you are entitled to
   handle. */

export const CU_FORMATS = [
  {
    code: '86120501247',
    en: 'Carnet number: 11 digits, for example 86120501247 (a format example only; its control digit is not verified)',
    es: 'Número de carné: 11 dígitos, por ejemplo 86120501247 (solo un ejemplo de formato; su dígito de control no se verifica)',
  },
  {
    code: 'YYMMDD',
    en: 'Digits 1 to 6: birth date as year, month and day (861205 is 5 December of year 86)',
    es: 'Dígitos 1 a 6: fecha de nacimiento como año, mes y día (861205 es el 5 de diciembre del año 86)',
  },
  {
    code: 'Digit 7',
    en: 'Century of birth: 9 is the 1800s, 0 to 5 the 1900s and 6 to 8 the 2000s (some sources put 5 in the 2000s pool)',
    es: 'Siglo de nacimiento: 9 es el siglo XIX, del 0 al 5 el siglo XX y del 6 al 8 el siglo XXI (algunas fuentes ponen el 5 en el grupo del siglo XXI)',
  },
  {
    code: 'Digits 8-9',
    en: 'Sequential number from 00 to 99, assigned to avoid duplicates among people born the same day',
    es: 'Número secuencial del 00 al 99, asignado para evitar duplicados entre personas nacidas el mismo día',
  },
  {
    code: 'Digit 10',
    en: 'Sex: even means male and odd means female, and 0 counts as even',
    es: 'Sexo: par significa masculino e impar significa femenino, y el 0 cuenta como par',
  },
  {
    code: 'Digit 11',
    en: 'Control digit: its algorithm is not public, so it cannot be verified here; this is a format check only',
    es: 'Dígito de control: su algoritmo no es público, así que no se puede verificar aquí; esto es solo una comprobación de formato',
  },
];

export const SAMPLE_CU_CARNETS = [
  { kind: 'xx', value: '86120501247' },
  { kind: 'xxi', value: '15062063458' },
  { kind: 'digit5', value: '54031551246' },
  { kind: 'xix', value: '99123191234' },
];

const MSG = {
  en: {
    empty: 'Enter a Cuba carnet number, for example 86120501247 (11 digits).',
    letters:
      'This entry contains letters or other characters. A Cuba carnet number is 11 digits only, with spaces, hyphens or dots as separators, for example 86120501247.',
    badLength:
      'This has {n} digits. A Cuba carnet number is exactly 11 digits: birth date YYMMDD, a century digit, a 2-digit sequential, a sex digit and a control digit. Recheck the number as printed.',
    placeholder:
      'This is a placeholder pattern (all digits the same), not a real carnet number. Recheck the number as printed.',
    badDate:
      'The first 6 digits, {yymmdd}, do not form a real calendar date in the resolved century: {date} does not exist (check the month, the day, and leap years for the full year). Recheck the number as printed.',
    futureDate:
      'The decoded birth date, {date}, is in the future, so this cannot be a carnet number issued to a person already born. Recheck the number as printed.',
    digit5:
      'Century digit 5 is ambiguous: most sources put 0 to 5 in the 1900s, so this decodes as born {date}, but one 2023 Cubadebate explainer puts 5 to 8 in the 2000s, which would make the birth date {alt}. Recheck the number as printed.',
    digit5FutureAlt:
      'Century digit 5 is ambiguous: most sources put 0 to 5 in the 1900s, so this decodes as born {date}, but one 2023 Cubadebate explainer puts 5 to 8 in the 2000s, which would give {alt}, a date still in the future. The 1900s reading is the plausible one here.',
    oldAge:
      'The decoded birth date, {date}, gives an age of {age}, above the oldest verified human lifespan. Historical numbers can exist in theory, but recheck the number as printed.',
    note:
      'Format and structure only: the control digit algorithm is not public, so it is shown but never verified here. A pass means correctly formed, never that the document exists, is registered, or belongs to a holder.',
    kind: 'Carnet de Identidad (Cuba)',
    male: 'Male',
    female: 'Female',
    century19: '19th century (1800s)',
    century20: '20th century (1900s)',
    century21: '21st century (2000s)',
  },
  es: {
    empty: 'Escribe un número de carné de Cuba, por ejemplo 86120501247 (11 dígitos).',
    letters:
      'Esta entrada contiene letras u otros caracteres. Un número de carné de Cuba tiene solo 11 dígitos, con espacios, guiones o puntos como separadores, por ejemplo 86120501247.',
    badLength:
      'Esto tiene {n} dígitos. Un número de carné de Cuba tiene exactamente 11 dígitos: fecha de nacimiento AAMMDD, un dígito de siglo, un secuencial de 2 dígitos, un dígito de sexo y un dígito de control. Verifica el número tal como está impreso.',
    placeholder:
      'Esto es un patrón de relleno (todos los dígitos iguales), no un número de carné real. Verifica el número tal como está impreso.',
    badDate:
      'Los primeros 6 dígitos, {yymmdd}, no forman una fecha real del calendario en el siglo resuelto: {date} no existe (revisa el mes, el día y los años bisiestos del año completo). Verifica el número tal como está impreso.',
    futureDate:
      'La fecha de nacimiento decodificada, {date}, está en el futuro, así que no puede ser un número de carné emitido a una persona ya nacida. Verifica el número tal como está impreso.',
    digit5:
      'El dígito de siglo 5 es ambiguo: la mayoría de las fuentes ponen del 0 al 5 en el siglo XX, así que esto se decodifica como nacido el {date}, pero un explicador de Cubadebate de 2023 pone del 5 al 8 en el siglo XXI, lo que daría la fecha de nacimiento {alt}. Verifica el número tal como está impreso.',
    digit5FutureAlt:
      'El dígito de siglo 5 es ambiguo: la mayoría de las fuentes ponen del 0 al 5 en el siglo XX, así que esto se decodifica como nacido el {date}, pero un explicador de Cubadebate de 2023 pone del 5 al 8 en el siglo XXI, lo que daría {alt}, una fecha todavía en el futuro. La lectura del siglo XX es la plausible aquí.',
    oldAge:
      'La fecha de nacimiento decodificada, {date}, da una edad de {age}, por encima de la vida humana verificada más larga. Los números históricos pueden existir en teoría, pero verifica el número tal como está impreso.',
    note:
      'Solo formato y estructura: el algoritmo del dígito de control no es público, así que se muestra pero nunca se verifica aquí. Un aprobado significa bien formado, nunca que el documento exista, esté registrado, ni que pertenezca a un titular.',
    kind: 'Carné de Identidad (Cuba)',
    male: 'Masculino',
    female: 'Femenino',
    century19: 'Siglo XIX (1800s)',
    century20: 'Siglo XX (1900s)',
    century21: 'Siglo XXI (2000s)',
  },
};

function fill(template, vars) {
  let out = template;
  for (const key of Object.keys(vars)) out = out.split('{' + key + '}').join(String(vars[key]));
  return out;
}

function isLeap(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function daysInMonth(year, month) {
  return [31, isLeap(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1] || 0;
}

function isoDate(year, month, day) {
  const pad = (v) => String(v).padStart(2, '0');
  return year + '-' + pad(month) + '-' + pad(day);
}

/* Century base year for digit 7: 9 is the 1800s, 0 to 5 the
   1900s and 6 to 8 the 2000s (majority sources). */
export function centuryBaseYear(centuryDigit) {
  const d = Number(centuryDigit);
  if (d === 9) return 1800;
  if (d >= 6) return 2000;
  return 1900;
}

function baseResult(extra = {}) {
  return {
    valid: false,
    status: 'invalid',
    kind: null,
    kindLabel: null,
    digits: null,
    formatted: null,
    canonical: null,
    birthDate: null,
    age: null,
    centuryDigit: null,
    centuryLabel: null,
    sequential: null,
    sexDigit: null,
    sex: null,
    sexLabel: null,
    controlDigit: null,
    alternativeBirthDate: null,
    warnings: [],
    notes: [],
    codes: [],
    errorCode: null,
    error: null,
    ...extra,
  };
}

function invalid(code, error, extra = {}) {
  return baseResult({ codes: [code], errorCode: code, error, ...extra });
}

/* Validate a Cuba Carnet de Identidad number. Exactly 11
   digits after stripping spaces, hyphens and dots; letters
   are rejected. Digits 1 to 6 are the birth date YYMMDD and
   digit 7 resolves the century (9 = 1800s, 0 to 5 = 1900s,
   6 to 8 = 2000s), so leap years are judged on the full
   resolved year: 29 February 1900 is invalid, 29 February
   2000 is valid. Digit 7 equal to 5 always warns, because
   one source puts 5 in the 2000s pool; the alternative year
   is shown. A future birth date is invalid, an age above 122
   is a warning (historical numbers exist in theory). Digits
   8 and 9 are the sequential, digit 10 is sex (even male,
   odd female, 0 even) and digit 11 is a control digit whose
   algorithm is not public, so it is reported as unverifiable
   and never checked. valid is true only for status 'valid'.
   The optional now argument (a Date) exists for tests. */
export function validateCuCarnet(input, lang = 'en', now = new Date()) {
  const m = MSG[lang] || MSG.en;
  const text = String(input == null ? '' : input).trim();
  if (!text) return invalid('empty', m.empty);
  if (!/^[\d\s.\-]+$/.test(text)) return invalid('letters', m.letters);

  const digits = text.replace(/[\s.\-]/g, '');
  if (!digits) return invalid('empty', m.empty);
  if (digits.length !== 11) {
    return invalid('bad-length', fill(m.badLength, { n: digits.length }), { digits });
  }
  if (/^(\d)\1+$/.test(digits)) return invalid('placeholder', m.placeholder, { digits });

  const yy = Number(digits.slice(0, 2));
  const month = Number(digits.slice(2, 4));
  const day = Number(digits.slice(4, 6));
  const centuryDigit = digits[6];
  const sequential = digits.slice(7, 9);
  const sexDigit = digits[9];
  const controlDigit = digits[10];
  const baseYear = centuryBaseYear(centuryDigit);
  const year = baseYear + yy;
  const birthDate = isoDate(year, month, day);
  const sex = Number(sexDigit) % 2 === 0 ? 'male' : 'female';
  const centuryLabel =
    baseYear === 1800 ? m.century19 : baseYear === 2000 ? m.century21 : m.century20;

  const fields = {
    kind: 'carnet',
    kindLabel: m.kind,
    digits,
    formatted: digits,
    canonical: digits,
    birthDate,
    centuryDigit,
    centuryLabel,
    sequential,
    sexDigit,
    sex,
    sexLabel: sex === 'male' ? m.male : m.female,
    controlDigit,
    notes: [m.note],
  };

  const dateReal = month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth(year, month);
  if (!dateReal) {
    return baseResult({
      ...fields,
      status: 'invalid',
      codes: ['bad-date'],
      errorCode: 'bad-date',
      error: fill(m.badDate, { yymmdd: digits.slice(0, 6), date: birthDate }),
    });
  }

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const born = new Date(year, month - 1, day);
  const warnings = [];
  const codes = [];

  let alternativeBirthDate = null;
  if (centuryDigit === '5') {
    const altYear = 2000 + yy;
    alternativeBirthDate = isoDate(altYear, month, day);
    const altFuture = new Date(altYear, month - 1, day) > today;
    warnings.push(
      fill(altFuture ? m.digit5FutureAlt : m.digit5, { date: birthDate, alt: alternativeBirthDate }),
    );
    codes.push('century-digit-5-ambiguous');
  }

  if (born > today) {
    /* Defensive: with the majority century mapping the primary
       reading is never the future one for digit 5, but if a
       future primary ever had a past alternative, warn rather
       than reject outright. */
    const altPast =
      alternativeBirthDate &&
      new Date(
        Number(alternativeBirthDate.slice(0, 4)),
        Number(alternativeBirthDate.slice(5, 7)) - 1,
        Number(alternativeBirthDate.slice(8, 10)),
      ) <= today;
    if (!altPast) {
      return baseResult({
        ...fields,
        alternativeBirthDate,
        warnings,
        status: 'invalid',
        codes: [...codes, 'future-date'],
        errorCode: 'future-date',
        error: fill(m.futureDate, { date: birthDate }),
      });
    }
  }

  let age = today.getFullYear() - year;
  const birthdayPassed =
    today.getMonth() > month - 1 ||
    (today.getMonth() === month - 1 && today.getDate() >= day);
  if (!birthdayPassed) age -= 1;

  if (age > 122) {
    warnings.push(fill(m.oldAge, { date: birthDate, age }));
    codes.push('implausible-age');
  }

  const status = warnings.length ? 'warning' : 'valid';
  return baseResult({
    ...fields,
    age,
    alternativeBirthDate,
    warnings,
    codes,
    status,
    valid: status === 'valid',
  });
}

/* Parse is the same check: validating already decodes the
   birth date, century, sequential, sex and control digit. */
export const parseCuCarnet = validateCuCarnet;

/* Validate many numbers, one per line, up to 100 lines.
   Returns { rows, validCount, warningCount, invalidCount,
   truncated } where each row is { input, ...validateCuCarnet }
   (blank lines skipped). */
export function bulkValidateCuCarnet(text, lang = 'en', now = new Date()) {
  const lines = String(text == null ? '' : text)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const truncated = lines.length > 100;
  const rows = lines
    .slice(0, 100)
    .map((line) => ({ input: line, ...validateCuCarnet(line, lang, now) }));
  return {
    rows,
    validCount: rows.filter((r) => r.status === 'valid').length,
    warningCount: rows.filter((r) => r.status === 'warning').length,
    invalidCount: rows.filter((r) => r.status === 'invalid').length,
    truncated,
  };
}
