/* Pure RFC helpers (no DOM, so they run in both browser and node).
   RFC (Registro Federal de Contribuyentes) is the Mexican tax ID
   issued by the SAT: 13 characters for a persona física (person)
   and 12 for a persona moral (company). Structure: name letters
   (4 for física, 3 for moral), birthdate or incorporation date as
   YYMMDD, a 2-character homoclave assigned by the SAT, and a check
   digit. Check digit: value table 0-9 = 0-9, A = 10 through N = 23,
   & = 24, O = 25 through Z = 36, space = 37, Ñ = 38; weights 13
   down to 2 over the 12 characters before the check digit. A
   persona moral pads ONE leading space, so its 11 characters
   become 12, then the same weights apply. Remainder r = sum mod 11:
   r = 0 gives digit 0, r = 1 gives digit A, otherwise digit 11 - r.
   NOTE: this table differs from the CURP table (CURP has no & and
   Ñ = 24). Do not reuse the CURP table here.
   A valid check digit proves the RFC is well-formed only, never
   that it is registered or active with the SAT: only the SAT's own
   lookup confirms registration. The homoclave is assigned by the
   SAT and cannot be computed, so only the check digit is recomputed.
   Verified (node, 2026-12-06):
     GODE561231GR8 -> física, sum 1026, rem 3, check 8
     GARC800101HD9 -> física, sum 915, rem 2, check 9
     MAB9307148T4  -> moral, space-padded sum 1217, rem 7, check 4
     EKU9003173C9  -> moral, space-padded sum 1344, rem 2, check 9
     XAXX010101000 -> generic public RFC: algorithm asks 4, SAT wrote 0
     XEXX010101000 -> generic foreign-resident RFC: algorithm satisfied */

export const RFC_ALPHABET = '0123456789ABCDEFGHIJKLMN&OPQRSTUVWXYZ Ñ';

export const GENERIC_RFCS = {
  XAXX010101000: {
    en: 'Generic public RFC published by the SAT for invoices to the general public. The algorithm asks for check digit 4, but the SAT assigned 0, so it is accepted as issued.',
    es: 'RFC genérico público publicado por el SAT para facturas al público en general. El algoritmo pide el dígito de control 4, pero el SAT asignó 0, así que se acepta tal como se emitió.',
  },
  XEXX010101000: {
    en: 'Generic RFC for foreign residents without a Mexican tax ID. It satisfies the check-digit algorithm.',
    es: 'RFC genérico para residentes en el extranjero sin identificación fiscal mexicana. Cumple con el algoritmo del dígito de control.',
  },
};

export const SAMPLE_RFCS = [
  'GODE561231GR8',
  'GARC800101HD9',
  'MAB9307148T4',
  'EKU9003173C9',
  'XAXX010101000',
  'XEXX010101000',
];

/* Strip spaces and hyphens, the separators people paste with, and
   uppercase, since RFCs are case-insensitive. Note: an internal
   space is only the moral padding used inside the calculation, never
   part of what the user types. */
export function cleanRfc(input) {
  return String(input == null ? '' : input).replace(/[\s-]/g, '').toUpperCase();
}

export function charValue(ch) {
  return RFC_ALPHABET.indexOf(ch);
}

export function expectedDigitFromRemainder(r) {
  if (r === 0) return '0';
  if (r === 1) return 'A';
  return String(11 - r);
}

/* One weighted step per character: { position, char, value, weight,
   product }. The 12 characters are the prefix as fed to the
   algorithm: for a moral RFC the first character is the padded
   space, shown as a blank. */
export function weightedSteps(prefix12) {
  const steps = [];
  for (let i = 0; i < 12; i += 1) {
    const ch = prefix12[i];
    const value = charValue(ch);
    const weight = 13 - i;
    steps.push({ position: i + 1, char: ch, value, weight, product: value * weight });
  }
  return steps;
}

export function weightedSum(prefix12) {
  return weightedSteps(prefix12).reduce((a, s) => a + s.product, 0);
}

/* Pad a moral prefix with one leading space; a física prefix is
   used as-is. Returns the 12 characters fed to the algorithm. */
export function padPrefix(prefix, type) {
  return type === 'moral' ? ' ' + prefix : prefix;
}

/* Compute the check digit for a prefix: 11 characters for a moral
   RFC (3 letters + date + 2 homoclave characters) or 12 for a
   física RFC (4 letters + date + 2 homoclave characters).
   Returns { type, checkDigit, sum, remainder, steps, paddedPrefix }
   or { error }. */
export function computeCheckDigit(prefix) {
  const clean = cleanRfc(prefix);
  if (!clean) return { error: 'Enter the RFC without its check digit: 11 characters for a company, 12 for a person.' };
  if (clean.length !== 11 && clean.length !== 12) {
    return { error: 'Enter 11 characters for a company or 12 for a person: you entered ' + clean.length + '.' };
  }
  const type = clean.length === 11 ? 'moral' : 'fisica';
  for (const ch of clean) {
    if (charValue(ch) < 0) {
      return { error: 'Character "' + ch + '" is not in the RFC alphabet (digits, letters A to Z including Ñ, and &).' };
    }
  }
  const padded = padPrefix(clean, type);
  const steps = weightedSteps(padded);
  const sum = steps.reduce((a, s) => a + s.product, 0);
  const remainder = sum % 11;
  return { type, checkDigit: expectedDigitFromRemainder(remainder), sum, remainder, steps, paddedPrefix: padded };
}

function isLeapYear(year) {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

function daysInMonth(year, month) {
  return [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
}

/* Turn YYMMDD into a full date. An RFC carries no century marker,
   so years up to 26 decode to 2000 and later, older years to 1900.
   Returns { year, month, day, date } with date as YYYY-MM-DD,
   or { error }. */
export function parseRfcDate(yyMMdd) {
  const yy = Number(yyMMdd.slice(0, 2));
  const month = Number(yyMMdd.slice(2, 4));
  const day = Number(yyMMdd.slice(4, 6));
  const year = yy <= 26 ? 2000 + yy : 1900 + yy;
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
    date:
      String(year) + '-' + String(month).padStart(2, '0') + '-' + String(day).padStart(2, '0'),
  };
}

/* Split a clean RFC into its fields. type is 'fisica' (13 chars)
   or 'moral' (12 chars). */
export function splitRfc(clean) {
  if (clean.length === 13) {
    return {
      type: 'fisica',
      nameLetters: clean.slice(0, 4),
      datePart: clean.slice(4, 10),
      homoclave: clean.slice(10, 12),
      checkDigit: clean[12],
      prefix: clean.slice(0, 12),
    };
  }
  return {
    type: 'moral',
    nameLetters: clean.slice(0, 3),
    datePart: clean.slice(3, 9),
    homoclave: clean.slice(9, 11),
    checkDigit: clean[11],
    prefix: clean.slice(0, 11),
  };
}

/* Validate a full RFC (12 or 13 characters). Returns a result
   object: { valid, rfc, type, nameLetters, datePart, date,
   homoclave, checkDigit, expectedCheckDigit, sum, remainder,
   steps, generic } on a well-formed input, or { valid: false,
   error, ... } with whatever fields could still be decoded (the
   date is included when it parses, so a wrong check digit never
   hides the decoded facts). The two generic SAT RFCs are
   recognised explicitly and never marked invalid. */
export function validateRfc(input, lang = 'en') {
  const clean = cleanRfc(input);
  if (!clean) {
    return { valid: false, error: 'Enter a 12- or 13-character RFC, for example GODE561231GR8.' };
  }
  if (clean.length !== 12 && clean.length !== 13) {
    return {
      valid: false,
      error: 'An RFC has 12 characters for a company or 13 for a person: you entered ' + clean.length + '.',
    };
  }
  for (const ch of clean) {
    if (charValue(ch) < 0) {
      return {
        valid: false,
        error: 'Character "' + ch + '" is not in the RFC alphabet (digits, letters A to Z including Ñ, and &).',
      };
    }
  }
  const parts = splitRfc(clean);
  const decoded = { rfc: clean, type: parts.type, nameLetters: parts.nameLetters };

  if (!/^[A-ZÑ&]+$/.test(parts.nameLetters)) {
    return { valid: false, error: 'The name letters must be letters (A to Z, Ñ, or &).', ...decoded };
  }
  if (!/^[0-9]{6}$/.test(parts.datePart)) {
    return {
      valid: false,
      error: 'The date part must be 6 digits: YYMMDD.',
      ...decoded,
    };
  }
  const parsed = parseRfcDate(parts.datePart);
  if (parsed.error) {
    return { valid: false, error: parsed.error, ...decoded };
  }
  decoded.datePart = parts.datePart;
  decoded.date = parsed.date;

  if (!/^[0-9A-ZÑ]{2}$/.test(parts.homoclave)) {
    return {
      valid: false,
      error: 'The homoclave (2 characters before the check digit) must be letters or digits.',
      ...decoded,
    };
  }
  decoded.homoclave = parts.homoclave;

  if (!/[0-9A]/.test(parts.checkDigit)) {
    return {
      valid: false,
      error: 'The last character must be a digit or the letter A (the check digit).',
      ...decoded,
    };
  }
  decoded.checkDigit = parts.checkDigit;

  const computed = computeCheckDigit(parts.prefix);
  const result = {
    valid: computed.checkDigit === parts.checkDigit,
    ...decoded,
    expectedCheckDigit: computed.checkDigit,
    sum: computed.sum,
    remainder: computed.remainder,
    steps: computed.steps,
  };

  const generic = GENERIC_RFCS[clean];
  if (generic) {
    result.generic = generic[lang] || generic.en;
    if (!result.valid) {
      /* XAXX010101000: the algorithm asks for 4, but the SAT
         assigned 0 when it published this generic RFC, so it is
         accepted as issued and never marked invalid. */
      result.valid = true;
      result.genericMismatch = true;
    }
  }

  if (!result.valid) {
    result.error =
      'Check digit mismatch: the last character is ' +
      parts.checkDigit +
      ' but the weighted sum ' +
      computed.sum +
      ' (remainder ' +
      computed.remainder +
      ' when divided by 11) needs ' +
      computed.checkDigit +
      '.';
  }
  return result;
}

/* Validate many RFCs, one per line, up to 100 lines.
   Returns { rows, validCount, invalidCount, truncated } where each
   row is { input, ...validateRfc(input) } (blank lines skipped). */
export function bulkValidateRfc(text, lang = 'en') {
  const lines = String(text == null ? '' : text)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const truncated = lines.length > 100;
  const rows = lines.slice(0, 100).map((line) => ({ input: line, ...validateRfc(line, lang) }));
  return {
    rows,
    validCount: rows.filter((r) => r.valid).length,
    invalidCount: rows.filter((r) => !r.valid).length,
    truncated,
  };
}
