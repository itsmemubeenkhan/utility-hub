/* Pure South Africa SARS tax number helpers (no DOM, so they
   run in both browser and node). SARS issues several
   10-character reference numbers and the first character
   tells the type: an income tax reference number (the TIN)
   starts 0, 1, 2 or 3 for an individual or trust and 9 for a
   company or close corporation, a VAT registration number
   starts 4, a PAYE reference number starts 7, an SDL
   reference starts with the letter L and a UIF reference
   starts with the letter U, each followed by 9 digits. The
   10th character is a modulus-10 (Luhn-style) check digit
   over the first 9: double the digits at odd positions
   counting from the left (1, 3, 5, 7, 9), subtract 9 from
   any result over 9, sum all 9 processed digits, and the
   check digit is (10 - sum % 10) % 10. For PAYE, SDL and
   UIF the first character is read as 4 before computing.
   Worked examples from SARS documentation and guides that
   pass: income tax 0001339050 and 0667056642, VAT
   4123456784, PAYE 7230767891, SDL L230767891 and UIF
   U230767891. The SARS info-sheet example 0123456789 does
   not pass, because its expected check digit is 2. First
   digits 5, 6 and 8 are not assigned to any of these SARS
   reference types. Passing the check digit proves the
   number is well formed and typo-free, never that SARS
   issued it, that it is active, or that it belongs to
   anyone. SARS does not disclose tax numbers to third
   parties; compliance status is checked with a TCS PIN on
   eFiling and VAT vendors with the SARS VAT Vendor Search.
   A CIPC company registration number (YYYY/NNNNNN/NN) and
   the 13-digit South African ID number are different
   numbers. A tax number is personal data, so only check one
   you are entitled to handle. */

export const ZA_TYPES = {
  'income-individual': {
    en: 'Income tax reference number (individual or trust)',
    es: 'Número de referencia de impuesto sobre la renta (persona o fideicomiso)',
  },
  'income-company': {
    en: 'Income tax reference number (company or close corporation)',
    es: 'Número de referencia de impuesto sobre la renta (empresa o sociedad cerrada)',
  },
  vat: {
    en: 'VAT registration number',
    es: 'Número de registro de IVA (VAT)',
  },
  paye: {
    en: 'PAYE reference number',
    es: 'Número de referencia PAYE',
  },
  sdl: {
    en: 'SDL reference number',
    es: 'Número de referencia SDL',
  },
  uif: {
    en: 'UIF reference number',
    es: 'Número de referencia UIF',
  },
};

export const ZA_FORMATS = [
  {
    code: '0 / 1 / 2 / 3 + 9 digits',
    en: 'Income tax reference number (the TIN) for an individual or trust, for example the SARS documentation example 0001339050. The 10th digit is the check digit.',
    es: 'Número de referencia de impuesto sobre la renta (el TIN) para una persona o fideicomiso, por ejemplo el ejemplo de la documentación de SARS 0001339050. El décimo dígito es el dígito de control.',
  },
  {
    code: '9 + 9 digits',
    en: 'Income tax reference number for a company or close corporation, for example the illustrative 9234567890. A CIPC company registration number (YYYY/NNNNNN/NN) is a different number.',
    es: 'Número de referencia de impuesto sobre la renta para una empresa o sociedad cerrada, por ejemplo el ilustrativo 9234567890. El número de registro de empresa CIPC (YYYY/NNNNNN/NN) es un número distinto.',
  },
  {
    code: '4 + 9 digits',
    en: 'VAT registration number, for example the illustrative 4123456784. Check a vendor with the SARS VAT Vendor Search.',
    es: 'Número de registro de IVA (VAT), por ejemplo el ilustrativo 4123456784. Comprueba un proveedor con la búsqueda de proveedores VAT de SARS.',
  },
  {
    code: '7 + 9 digits',
    en: 'PAYE reference number, for example 7230767891. For the check digit calculation the leading 7 is read as 4.',
    es: 'Número de referencia PAYE, por ejemplo 7230767891. Para el cálculo del dígito de control el 7 inicial se lee como 4.',
  },
  {
    code: 'L + 9 digits',
    en: 'SDL (Skills Development Levy) reference number, for example L230767891. For the check digit calculation the L is read as 4.',
    es: 'Número de referencia SDL (Skills Development Levy), por ejemplo L230767891. Para el cálculo del dígito de control la L se lee como 4.',
  },
  {
    code: 'U + 9 digits',
    en: 'UIF (Unemployment Insurance Fund) reference number, for example U230767891. For the check digit calculation the U is read as 4.',
    es: 'Número de referencia UIF (Unemployment Insurance Fund), por ejemplo U230767891. Para el cálculo del dígito de control la U se lee como 4.',
  },
  {
    code: '5 / 6 / 8 + 9 digits',
    en: 'Wrong example: first digits 5, 6 and 8 are not assigned to any of these SARS reference types, so a number starting with one of them is invalid here. Letters other than a leading L or U are also invalid.',
    es: 'Ejemplo incorrecto: los primeros dígitos 5, 6 y 8 no están asignados a ninguno de estos tipos de referencia de SARS, así que un número que empieza con uno de ellos es inválido aquí. Las letras distintas de una L o U inicial también son inválidas.',
  },
  {
    code: '0123456789',
    en: 'Wrong example: this SARS info-sheet example fails the check digit, because the expected check digit is 2, not 9. A passing check digit proves good form only, never that SARS issued the number.',
    es: 'Ejemplo incorrecto: este ejemplo de una hoja informativa de SARS no pasa el dígito de control, porque el dígito de control esperado es 2, no 9. Un dígito de control correcto prueba solo buena formación, nunca que SARS haya emitido el número.',
  },
];

export const SAMPLE_ZA_NUMBERS = [
  { kind: 'individual', value: '0001339050' },
  { kind: 'company', value: '9234567890' },
  { kind: 'vat', value: '4123456784' },
  { kind: 'paye', value: '7230767891' },
  { kind: 'sdl', value: 'L230767891' },
  { kind: 'uif', value: 'U230767891' },
  { kind: 'invalidCheck', value: '0123456789' },
];

const MSG = {
  en: {
    empty: 'Enter a South Africa SARS tax number, for example the SARS documentation example 0001339050 for income tax or 4123456784 for VAT.',
    badChars:
      'This entry contains characters a SARS reference number never uses. A SARS number is exactly 10 characters: 10 digits, or the letter L or U followed by 9 digits, for example 0001339050 or L230767891.',
    badLength:
      'This has {n} characters after spaces and hyphens are removed. A SARS reference number is exactly 10 characters, so this is {dir}.',
    tooShort: 'too short',
    tooLong: 'too long',
    unassignedFirst:
      'The first digit here is "{c}", but first digits 5, 6 and 8 are not assigned to any SARS reference type. Income tax starts 0, 1, 2, 3 or 9, VAT starts 4, PAYE starts 7, SDL starts with L and UIF starts with U.',
    badFirstLetter:
      'The first character here is "{c}", but the only letters a SARS reference number starts with are L for SDL and U for UIF. Every other SARS reference number is 10 digits.',
    badDigits:
      'Characters 2 to 10 here are "{d}", but they must all be digits: after the first character come exactly 9 digits, and the last of them is the check digit.',
    placeholder:
      'This is a placeholder pattern (all digits the same), not a real number. Recheck the number as issued.',
    checkMismatch:
      'The check digit here is {actual}, but the modulus-10 calculation over the first 9 characters expects {expected}. One of the digits was probably mistyped, so recheck the number as issued.',
    incomplete:
      'This is only the first 9 characters, so the check digit is missing. The completing check digit is {expected}, giving {completed}. Treat this as a warning, not a valid number: confirm the full 10 characters as issued.',
    recheck: 'Recheck the number as issued by SARS.',
    checkNote:
      'The 10th character is a modulus-10 (Luhn-style) check digit over the first 9, and it matches: expected {expected}, actual {actual}.',
    note:
      'Well formed only: passing the check digit proves the number is typo-free, never that SARS issued it, that it is active, or that it belongs to the person presenting it. SARS does not disclose tax numbers to third parties. Compliance status is checked with a TCS PIN on eFiling, and VAT vendors with the SARS VAT Vendor Search.',
    kindLabels: {
      'income-individual': 'SARS income tax number (individual or trust)',
      'income-company': 'SARS income tax number (company or close corporation)',
      vat: 'SARS VAT registration number',
      paye: 'SARS PAYE reference number',
      sdl: 'SARS SDL reference number',
      uif: 'SARS UIF reference number',
    },
    meanings: {
      'income-individual': 'First digit 0, 1, 2 or 3: income tax reference number (the TIN) for an individual or trust.',
      'income-company': 'First digit 9: income tax reference number for a company or close corporation. The CIPC company registration number (YYYY/NNNNNN/NN) is a different number.',
      vat: 'First digit 4: VAT registration number.',
      paye: 'First digit 7: PAYE reference number. The 7 is read as 4 in the check digit calculation.',
      sdl: 'First letter L: SDL reference number. The L is read as 4 in the check digit calculation.',
      uif: 'First letter U: UIF reference number. The U is read as 4 in the check digit calculation.',
    },
    holders: {
      'income-individual': 'Individual or trust',
      'income-company': 'Company or close corporation',
      vat: 'VAT vendor',
      paye: 'PAYE employer',
      sdl: 'SDL employer',
      uif: 'UIF employer',
    },
  },
  es: {
    empty: 'Escribe un número tributario SARS de Sudáfrica, por ejemplo el ejemplo de la documentación de SARS 0001339050 para impuesto sobre la renta o 4123456784 para VAT.',
    badChars:
      'Esta entrada contiene caracteres que un número de referencia SARS nunca usa. Un número SARS tiene exactamente 10 caracteres: 10 dígitos, o la letra L o U seguida de 9 dígitos, por ejemplo 0001339050 o L230767891.',
    badLength:
      'Esto tiene {n} caracteres después de quitar espacios y guiones. Un número de referencia SARS tiene exactamente 10 caracteres, así que esto es {dir}.',
    tooShort: 'demasiado corto',
    tooLong: 'demasiado largo',
    unassignedFirst:
      'El primer dígito aquí es "{c}", pero los primeros dígitos 5, 6 y 8 no están asignados a ningún tipo de referencia SARS. El impuesto sobre la renta empieza con 0, 1, 2, 3 o 9, el VAT empieza con 4, PAYE empieza con 7, SDL empieza con L y UIF empieza con U.',
    badFirstLetter:
      'El primer carácter aquí es "{c}", pero las únicas letras con las que empieza un número de referencia SARS son L para SDL y U para UIF. Todo otro número de referencia SARS tiene 10 dígitos.',
    badDigits:
      'Los caracteres 2 a 10 aquí son "{d}", pero deben ser todos dígitos: después del primer carácter van exactamente 9 dígitos, y el último de ellos es el dígito de control.',
    placeholder:
      'Este es un patrón de relleno (todos los dígitos iguales), no un número real. Verifica el número tal como fue emitido.',
    checkMismatch:
      'El dígito de control aquí es {actual}, pero el cálculo módulo 10 sobre los primeros 9 caracteres espera {expected}. Probablemente un dígito se tecleó mal, así que verifica el número tal como fue emitido.',
    incomplete:
      'Esto es solo los primeros 9 caracteres, así que falta el dígito de control. El dígito de control que lo completa es {expected}, lo que da {completed}. Trátalo como una advertencia, no como un número válido: confirma los 10 caracteres completos tal como fueron emitidos.',
    recheck: 'Verifica el número tal como lo emitió SARS.',
    checkNote:
      'El décimo carácter es un dígito de control módulo 10 (estilo Luhn) sobre los primeros 9, y coincide: esperado {expected}, real {actual}.',
    note:
      'Solo buena formación: pasar el dígito de control prueba que el número no tiene errores de tecleo, nunca que SARS lo haya emitido, que esté activo o que pertenezca a la persona que lo presenta. SARS no revela números tributarios a terceros. El estado de cumplimiento se comprueba con un PIN TCS en eFiling, y los proveedores VAT con la búsqueda de proveedores VAT de SARS.',
    kindLabels: {
      'income-individual': 'Número SARS de impuesto sobre la renta (persona o fideicomiso)',
      'income-company': 'Número SARS de impuesto sobre la renta (empresa o sociedad cerrada)',
      vat: 'Número SARS de registro VAT',
      paye: 'Número de referencia SARS PAYE',
      sdl: 'Número de referencia SARS SDL',
      uif: 'Número de referencia SARS UIF',
    },
    meanings: {
      'income-individual': 'Primer dígito 0, 1, 2 o 3: número de referencia de impuesto sobre la renta (el TIN) para una persona o fideicomiso.',
      'income-company': 'Primer dígito 9: número de referencia de impuesto sobre la renta para una empresa o sociedad cerrada. El número de registro de empresa CIPC (YYYY/NNNNNN/NN) es un número distinto.',
      vat: 'Primer dígito 4: número de registro VAT.',
      paye: 'Primer dígito 7: número de referencia PAYE. El 7 se lee como 4 en el cálculo del dígito de control.',
      sdl: 'Primera letra L: número de referencia SDL. La L se lee como 4 en el cálculo del dígito de control.',
      uif: 'Primera letra U: número de referencia UIF. La U se lee como 4 en el cálculo del dígito de control.',
    },
    holders: {
      'income-individual': 'Persona o fideicomiso',
      'income-company': 'Empresa o sociedad cerrada',
      vat: 'Proveedor VAT',
      paye: 'Empleador PAYE',
      sdl: 'Empleador SDL',
      uif: 'Empleador UIF',
    },
  },
};

function fill(template, vars) {
  let out = template;
  for (const key of Object.keys(vars)) out = out.split('{' + key + '}').join(String(vars[key]));
  return out;
}

function baseResult(extra = {}) {
  return {
    valid: false,
    status: 'invalid',
    kind: null,
    kindLabel: null,
    prefix: null,
    prefixMeaning: null,
    holderType: null,
    serial: null,
    serialLength: null,
    checkChar: null,
    checkDigit: null,
    expectedCheckDigit: null,
    actualCheckDigit: null,
    completedNumber: null,
    canonical: null,
    formatted: null,
    compact: null,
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

/* Modulus-10 (Luhn-style) check digit over the first 9
   characters of a SARS reference number. Double the digits
   at odd positions counting from the left (1, 3, 5, 7, 9),
   subtract 9 from any result over 9, sum all 9 processed
   digits, and the check digit is (10 - sum % 10) % 10. A
   leading 7 (PAYE), L (SDL) or U (UIF) is read as 4. */
export function computeZaCheckDigit(first9) {
  const s = String(first9 == null ? '' : first9).trim().toUpperCase();
  if (!/^[0-9LU]\d{8}$/.test(s)) return null;
  const digits = ('7LU'.includes(s[0]) ? '4' : s[0]) + s.slice(1);
  let sum = 0;
  for (let i = 0; i < 9; i += 1) {
    let d = Number(digits[i]);
    if (i % 2 === 0) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return String((10 - (sum % 10)) % 10);
}

function kindForFirst(first) {
  if ('0123'.includes(first)) return 'income-individual';
  if (first === '9') return 'income-company';
  if (first === '4') return 'vat';
  if (first === '7') return 'paye';
  if (first === 'L') return 'sdl';
  if (first === 'U') return 'uif';
  return null;
}

function fieldsFor(compact, kind, m, lang) {
  return {
    kind,
    kindLabel: m.kindLabels[kind],
    prefix: compact[0],
    prefixMeaning: m.meanings[kind],
    holderType: m.holders[kind],
    typeLabel: ZA_TYPES[kind][lang] || ZA_TYPES[kind].en,
    serial: compact.slice(1, 9),
    serialLength: compact.slice(1, 9).length,
    compact,
  };
}

/* Validate a South Africa SARS reference number: exactly 10
   characters, type from the first character, modulus-10
   check digit last. Spaces and hyphens are stripped and
   lowercase L or U is accepted. A 9-character entry with a
   known type returns a warning with the completing check
   digit. Every structural problem found is named. */
export function validateZaSars(input, lang = 'en') {
  const m = MSG[lang] || MSG.en;
  const raw = String(input == null ? '' : input).trim().toUpperCase();
  if (!raw) return invalid('empty', m.empty);
  if (!/^[A-Z0-9 \-]+$/.test(raw)) return invalid('bad-chars', m.badChars);

  const compact = raw.replace(/[\s-]+/g, '');
  if (!compact) return invalid('empty', m.empty);

  const first = compact[0];
  const kind = kindForFirst(first);

  /* Incomplete: first 9 characters only. */
  if (compact.length === 9 && kind && /^\d{8}$/.test(compact.slice(1))) {
    const expected = computeZaCheckDigit(compact);
    const completed = compact + expected;
    return baseResult({
      ...fieldsFor(completed, kind, m, lang),
      checkChar: expected,
      checkDigit: expected,
      expectedCheckDigit: expected,
      actualCheckDigit: null,
      completedNumber: completed,
      canonical: completed,
      formatted: completed,
      compact,
      status: 'warning',
      valid: false,
      codes: ['incomplete'],
      warnings: [fill(m.incomplete, { expected, completed })],
      notes: [m.note],
    });
  }

  if (compact.length === 10 && kind && /^\d{9}$/.test(compact.slice(1))) {
    const expected = computeZaCheckDigit(compact.slice(0, 9));
    const actual = compact[9];
    const fields = {
      ...fieldsFor(compact, kind, m, lang),
      checkChar: actual,
      checkDigit: actual,
      expectedCheckDigit: expected,
      actualCheckDigit: actual,
      completedNumber: compact,
      canonical: compact,
      formatted: compact,
    };
    if (/^(\d)\1{9}$/.test(compact) || /^[LU](\d)\1{8}$/.test(compact)) {
      return baseResult({ ...fields, codes: ['placeholder'], errorCode: 'placeholder', error: m.placeholder });
    }
    if (expected !== actual) {
      return baseResult({
        ...fields,
        codes: ['check-digit'],
        errorCode: 'check-digit',
        error: fill(m.checkMismatch, { expected, actual }) + ' ' + m.recheck,
      });
    }
    return baseResult({
      ...fields,
      notes: [fill(m.checkNote, { expected, actual }), m.note],
      status: 'valid',
      valid: true,
    });
  }

  const issues = [];
  if (compact.length !== 10) {
    issues.push({
      code: 'bad-length',
      text: fill(m.badLength, {
        n: compact.length,
        dir: compact.length < 10 ? m.tooShort : m.tooLong,
      }),
    });
  }
  if (!kind) {
    if ('568'.includes(first)) {
      issues.push({ code: 'unassigned-first-digit', text: fill(m.unassignedFirst, { c: first }) });
    } else if (/[A-Z]/.test(first)) {
      issues.push({ code: 'bad-first-letter', text: fill(m.badFirstLetter, { c: first }) });
    }
  }
  if (compact.length === 10 && !/^\d{9}$/.test(compact.slice(1))) {
    issues.push({ code: 'bad-digit-block', text: fill(m.badDigits, { d: compact.slice(1) }) });
  }
  if (!issues.length) {
    issues.push({ code: 'bad-format', text: m.badChars });
  }
  return baseResult({
    compact,
    codes: issues.map((i) => i.code),
    errorCode: issues[0].code,
    error: issues.map((i) => i.text).join(' ') + ' ' + m.recheck,
  });
}

/* Parse is the same check: validating already decodes the
   type, holder kind and check digit. */
export const parseZaSars = validateZaSars;

/* Validate many numbers, one per line, up to 100 lines.
   Returns { rows, validCount, warningCount, invalidCount,
   truncated } where each row is { input, ...validateZaSars }
   (blank lines skipped). */
export function bulkValidateZaSars(text, lang = 'en') {
  const lines = String(text == null ? '' : text)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const truncated = lines.length > 100;
  const rows = lines
    .slice(0, 100)
    .map((line) => ({ input: line, ...validateZaSars(line, lang) }));
  return {
    rows,
    validCount: rows.filter((r) => r.status === 'valid').length,
    warningCount: rows.filter((r) => r.status === 'warning').length,
    invalidCount: rows.filter((r) => r.status === 'invalid').length,
    truncated,
  };
}
