/* Pure Venezuela RIF helpers (no DOM, so they run in both browser
   and node). A RIF (Registro Único de Información Fiscal) is the
   tax ID the SENIAT (Servicio Nacional Integrado de Administración
   Aduanera y Tributaria) issues to every person and company doing
   business in Venezuela. It is written as a letter, eight digits
   and a check digit, for example J-30468971-3. The letter says who
   the holder is and carries a fixed value in the check sum:
   V = 4 (Venezuelan person), E = 8 (foreign person),
   J = 12 (company or legal entity), C = 12 (commune or community
   council), P = 16 (passport holder), G = 20 (government body).
   Any other letter is invalid. The check digit is modulo 11:
   multiply the eight digits by weights 3, 2, 7, 6, 5, 4, 3, 2,
   add the products and the letter value, take the remainder mod
   11; if the remainder is greater than 1 the digit is 11 minus
   the remainder, if it is 0 or 1 the digit is 0. A valid check
   digit proves the RIF is correctly formed only, never that it is
   registered or active with the SENIAT: only the SENIAT confirms
   registration. A RIF is personal data, so only check one you are
   entitled to handle.
   Verified (node, 2026-12-10) against published sources:
     J-30468971-3 -> letter 12 + digits (9+0+28+36+40+36+21+2=172)
       = 184, 184 mod 11 = 8, 11 - 8 = 3 (VALID)
     J-07013380-5 -> letter 12 + digits (0+14+0+6+15+12+24+0=71)
       = 83, 83 mod 11 = 6, 11 - 6 = 5 (VALID)
     J-30468971-4 -> expected 3, got 4 (invalid)
     V-10000002-0 -> letter 4 + digits (3+0+0+0+0+0+0+4=7) = 11,
       11 mod 11 = 0, digit 0 (r == 0 edge, constructed example,
       not a claimed-real RIF)
     V-10000008-0 -> letter 4 + digits (3+0+0+0+0+0+0+16=19) = 23,
       23 mod 11 = 1, digit 0 (r == 1 edge, constructed example,
       not a claimed-real RIF)
   The rule is confirmed by two independent sources that agree:
   the Spanish Wikipedia article on the Registro Único de
   Información Fiscal (letter values, weights 3,2,7,6,5,4,3,2,
   mod 11, remainder 0 or 1 gives check digit 0) and the
   tools.tnaado.ca RIF checker citing python-stdnum
   (stdnum/ve/rif.py). */

export const SAMPLE_VE_RIFS = ['J-30468971-3', 'J-07013380-5'];

export const RIF_LETTER_VALUES = { V: 4, E: 8, J: 12, C: 12, P: 16, G: 20 };

export const RIF_WEIGHTS = [3, 2, 7, 6, 5, 4, 3, 2];

/* Strip the separators people paste with (spaces and hyphens) and
   uppercase the letter, so j-30468971-3 and J304689713 agree. */
export function cleanVeRif(input) {
  return String(input == null ? '' : input)
    .trim()
    .replace(/[\s-]/g, '')
    .toUpperCase();
}

/* Holder kind from the letter: V Venezuelan person, E foreign
   person, J company or legal entity, C commune or community
   council, P passport holder, G government body. Any other letter
   returns null and is invalid. */
export function holderKind(letter) {
  const kinds = {
    V: 'venezuelan',
    E: 'foreign',
    J: 'company',
    C: 'commune',
    P: 'passport',
    G: 'government',
  };
  return kinds[letter] || null;
}

/* Check digit from a weighted sum: 11 - (sum mod 11) when the
   remainder is greater than 1, otherwise 0. Returns { digit, raw,
   remainder } where raw is 11 - remainder before the mapping. */
export function checkDigitFromSum(sum) {
  const remainder = sum % 11;
  const raw = 11 - remainder;
  const digit = remainder <= 1 ? 0 : raw;
  return { digit, raw, remainder };
}

/* One step per digit, in reading order (left to right): { position,
   digit, weight, product, runningSum }, where the weights are
   3, 2, 7, 6, 5, 4, 3, 2 and runningSum starts from the letter
   value, so the last runningSum is the full check sum. */
export function weightedSteps(letter, body) {
  const steps = [];
  let runningSum = RIF_LETTER_VALUES[letter] || 0;
  for (let i = 0; i < body.length; i += 1) {
    const weight = RIF_WEIGHTS[i];
    const digit = Number(body[i]);
    const product = digit * weight;
    runningSum += product;
    steps.push({ position: i + 1, digit, weight, product, runningSum });
  }
  return steps;
}

export function weightedSum(letter, body) {
  return weightedSteps(letter, body).reduce((_, s) => s.runningSum, RIF_LETTER_VALUES[letter] || 0);
}

function letterError(letter) {
  return (
    'Letter "' +
    letter +
    '" is not a RIF letter: the first character must be V, E, J, C, P or G.'
  );
}

/* Compute the check digit for a letter plus 8 digits (without the
   check digit), for example J-30468971. Returns { checkDigit,
   rawDigit, sum, digitSum, remainder, steps, letter, letterValue,
   body, holderKind, rif } or { error }. */
export function computeCheckDigit(input) {
  const clean = cleanVeRif(input);
  if (!clean) return { error: 'Enter the RIF without its check digit: the letter plus 8 digits, for example J-30468971.' };
  const letter = clean[0];
  if (!/[A-Z]/.test(letter)) {
    return { error: 'A RIF starts with a letter (V, E, J, C, P or G), then 8 digits: you entered "' + clean + '".' };
  }
  if (holderKind(letter) === null) return { error: letterError(letter) };
  const body = clean.slice(1);
  if (body.length !== 8) {
    return { error: 'Enter the letter plus exactly 8 digits to compute the check digit: you entered ' + body.length + ' digits.' };
  }
  for (let i = 0; i < body.length; i += 1) {
    const ch = body[i];
    if (!/[0-9]/.test(ch)) {
      return { error: 'Character "' + ch + '" at position ' + (i + 2) + ' is not a digit: after the letter a RIF has digits 0 to 9.' };
    }
  }
  const steps = weightedSteps(letter, body);
  const sum = steps[steps.length - 1].runningSum;
  const letterValue = RIF_LETTER_VALUES[letter];
  const { digit, raw, remainder } = checkDigitFromSum(sum);
  return {
    checkDigit: digit,
    rawDigit: raw,
    sum,
    digitSum: sum - letterValue,
    remainder,
    steps,
    letter,
    letterValue,
    body,
    holderKind: holderKind(letter),
    rif: letter + '-' + body + '-' + digit,
  };
}

/* Validate a full RIF (letter + 8 digits + check digit, dashes and
   spaces optional, letter case-insensitive). Returns a result
   object: { valid, rif, letter, letterValue, body, holderKind,
   checkDigit, expectedCheckDigit, rawDigit, sum, digitSum,
   remainder, steps } on a well-formed input, or { valid: false,
   error, ... } with whatever fields could still be decoded (the
   expected check digit is included when the base parses, so a
   wrong check digit never hides the working). */
export function validateVeRif(input, lang = 'en') {
  const clean = cleanVeRif(input);
  if (!clean) {
    return { valid: false, error: 'Enter a Venezuela RIF, for example ' + SAMPLE_VE_RIFS[0] + '.' };
  }
  const letter = clean[0];
  if (!/[A-Z]/.test(letter)) {
    return {
      valid: false,
      error: 'A RIF starts with a letter (V, E, J, C, P or G), then 8 digits and a check digit: you entered "' + clean + '".',
    };
  }
  if (holderKind(letter) === null) {
    return { valid: false, letter, error: letterError(letter) };
  }
  const rest = clean.slice(1);
  if (rest.length === 8) {
    return {
      valid: false,
      letter,
      holderKind: holderKind(letter),
      error: 'That is the letter plus 8 digits: the RIF is missing its check digit. Switch to check-digit mode to compute it.',
    };
  }
  if (rest.length !== 9) {
    return {
      valid: false,
      letter,
      holderKind: holderKind(letter),
      error: 'A Venezuela RIF is a letter plus 9 digits (8 digits and a check digit): you entered ' + rest.length + ' characters after the letter.',
    };
  }
  for (let i = 0; i < rest.length; i += 1) {
    const ch = rest[i];
    if (!/[0-9]/.test(ch)) {
      return {
        valid: false,
        letter,
        holderKind: holderKind(letter),
        error: 'Character "' + ch + '" at position ' + (i + 2) + ' is not a digit: after the letter a RIF has digits 0 to 9 plus hyphens.',
      };
    }
  }
  const body = rest.slice(0, 8);
  const computed = computeCheckDigit(letter + body);
  const checkDigit = Number(rest[8]);
  const result = {
    valid: computed.checkDigit === checkDigit,
    rif: letter + '-' + body + '-' + checkDigit,
    letter,
    letterValue: computed.letterValue,
    body,
    holderKind: computed.holderKind,
    checkDigit,
    expectedCheckDigit: computed.checkDigit,
    rawDigit: computed.rawDigit,
    sum: computed.sum,
    digitSum: computed.digitSum,
    remainder: computed.remainder,
    steps: computed.steps,
  };
  if (!result.valid) {
    result.error =
      'Check digit mismatch: the last digit is ' +
      checkDigit +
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

/* Validate many RIFs, one per line, up to 100 lines.
   Returns { rows, validCount, invalidCount, truncated } where each
   row is { input, ...validateVeRif(input, lang) } (blank lines
   skipped). */
export function bulkValidateVeRif(text, lang = 'en') {
  const lines = String(text == null ? '' : text)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const truncated = lines.length > 100;
  const rows = lines.slice(0, 100).map((line) => ({ input: line, ...validateVeRif(line, lang) }));
  return {
    rows,
    validCount: rows.filter((r) => r.valid).length,
    invalidCount: rows.filter((r) => !r.valid).length,
    truncated,
  };
}
