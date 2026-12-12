/* Pure Guatemala NIT helpers (no DOM, so they run in both browser
   and node). A NIT (Numero de Identificacion Tributaria) is the tax
   ID the SAT (Superintendencia de Administracion Tributaria) issues
   in Guatemala. It is a body of 1 to 12 digits plus one check
   character, written for example as 123465-K or 1234567-9: the check
   character is a digit 0 to 9 or the letter K. The check character
   is modulo 11: multiply the body digits by weights 2, 3, 4 and so
   on from right to left, add the products, and the check value is
   (11 - (sum mod 11)) mod 11, where 10 is written K and 0 is
   written 0. Input may carry spaces, hyphens or dots, and a
   lowercase k is accepted. The special code CF (also written C/F,
   for Consumidor Final) is accepted on invoices for final consumers
   who do not give a NIT: it is flagged distinctly, because it is
   not a NIT at all. Since October 2023 new individual NITs are
   formed from the first 9 digits of the CUI/DPI; older NITs remain
   valid, and the 13-digit CUI itself is a different number. A valid
   check character proves the NIT is correctly formed only, never
   that it is registered or active with the SAT: only the SAT portal
   consulta CUI/NIT confirms registry status. A NIT is personal
   data, so only check one you are entitled to handle.
   Verified vectors (node, 2026-12-12):
     123465-K -> weights from the right 2,3,4,5,6,7 give products
       10+18+16+15+12+7 = 78, 78 mod 11 = 1, (11 - 1) mod 11 = 10,
       written K (VALID)
     576937-K -> sum 166, 166 mod 11 = 1, check value 10, written K
       (VALID)
     1234567-9 -> sum 112, 112 mod 11 = 2, (11 - 2) mod 11 = 9
       (VALID)
     1000000-3 -> sum 8, 8 mod 11 = 8, (11 - 8) mod 11 = 3 (VALID)
     123456-0 -> sum 77, 77 mod 11 = 0, (11 - 0) mod 11 = 0, so the
       check character is 0 (constructed zero-check example)
     123465-9 -> expected K, so this one is invalid
   A random check character passes about 1 time in 11 (about 9.1
   percent) by luck. */

export const SAMPLE_GT_NITS = ['123465-K', '576937-K', '1234567-9', '1000000-3', 'CF'];

export const SAMPLE_INVALID_GT_NIT = '123465-9';

/* Strip the separators people paste with (spaces, hyphens, dots and
   the slash in C/F) and uppercase, so 123465-k, 123465K and
   123.465.K agree, and C/F becomes CF. */
export function cleanGtNit(input) {
  return String(input == null ? '' : input)
    .trim()
    .replace(/[\s.\-/]/g, '')
    .toUpperCase();
}

/* True when the cleaned input is the Consumidor Final special code. */
export function isConsumidorFinal(input) {
  return cleanGtNit(input) === 'CF';
}

/* Canonical written form: body, hyphen, check character, for example
   123465-K. The Consumidor Final code stays CF. */
export function formatGtNit(clean) {
  const d = String(clean || '');
  if (d === 'CF') return 'CF';
  if (d.length < 2) return d;
  return d.slice(0, -1) + '-' + d.slice(-1);
}

/* Check character from a weighted sum: value = (11 - (sum mod 11))
   mod 11, where 10 is written K and 0 is written 0. Returns
   { char, value, remainder }. */
export function checkCharFromSum(sum) {
  const remainder = ((sum % 11) + 11) % 11;
  const value = (11 - remainder) % 11;
  const char = value === 10 ? 'K' : String(value);
  return { char, value, remainder };
}

/* One step per body digit, in reading order:
   { position, digit, weight, product, runningSum }, with weights
   2, 3, 4 and so on from right to left, so the rightmost body digit
   always carries weight 2. */
export function weightedSteps(body) {
  const steps = [];
  let runningSum = 0;
  for (let i = 0; i < body.length; i += 1) {
    const weight = 2 + (body.length - 1 - i);
    const digit = Number(body[i]);
    const product = digit * weight;
    runningSum += product;
    steps.push({ position: i + 1, digit, weight, product, runningSum });
  }
  return steps;
}

export function weightedSum(body) {
  const steps = weightedSteps(body);
  return steps.length ? steps[steps.length - 1].runningSum : 0;
}

function bodyError(body) {
  for (let i = 0; i < body.length; i += 1) {
    const ch = body[i];
    if (!/[0-9]/.test(ch)) {
      return (
        'Character "' + ch + '" at position ' + (i + 1) +
        ' is not a digit: the body of a Guatemala NIT is digits only, and only the final check character can be the letter K.'
      );
    }
  }
  return null;
}

/* Compute the check character for a body of 1 to 12 digits (without
   the check character), for example 123465. Returns { checkChar,
   checkValue, sum, remainder, steps, body, nit } or { error, ... }. */
export function computeCheckChar(input) {
  const clean = cleanGtNit(input);
  if (!clean) {
    return { error: 'Enter the NIT body without its check character: 1 to 12 digits, for example 123465.' };
  }
  if (clean === 'CF') {
    return {
      error: 'CF (Consumidor Final) has no check character to compute: it is the special invoice code for final consumers, not a NIT.',
    };
  }
  const bad = bodyError(clean);
  if (bad) return { error: bad };
  if (clean.length > 12) {
    return {
      error:
        'Enter a body of 1 to 12 digits to compute the check character: you entered ' +
        clean.length + ' digits. A 13-digit number is probably a CUI/DPI, which is a different number from a NIT.',
    };
  }
  const steps = weightedSteps(clean);
  const sum = steps[steps.length - 1].runningSum;
  const { char, value, remainder } = checkCharFromSum(sum);
  return {
    checkChar: char,
    checkValue: value,
    sum,
    remainder,
    steps,
    body: clean,
    nit: formatGtNit(clean + char),
  };
}

/* Validate a full NIT (body of 1 to 12 digits plus a check character
   0 to 9 or K, spaces, hyphens and dots optional, lowercase k
   accepted), or the special Consumidor Final code CF / C/F. Returns
   a result object: { valid, nit, body, checkChar,
   expectedCheckChar, checkValue, sum, remainder, steps } on a
   well-formed input, { valid: true, special: 'CF', nit: 'CF',
   isConsumidorFinal: true } for the special code, or
   { valid: false, error, ... } with whatever fields could still be
   decoded, so a wrong check character never hides the working. */
export function validateGtNit(input, lang = 'en') {
  const clean = cleanGtNit(input);
  if (!clean) {
    return { valid: false, error: 'Enter a Guatemala NIT, for example ' + SAMPLE_GT_NITS[0] + ', or CF for Consumidor Final.' };
  }
  if (clean === 'CF') {
    return {
      valid: true,
      special: 'CF',
      isConsumidorFinal: true,
      nit: 'CF',
      body: '',
      checkChar: '',
      expectedCheckChar: '',
    };
  }
  if (clean.length < 2 || clean.length > 13) {
    return {
      valid: false,
      error:
        'A Guatemala NIT is a body of 1 to 12 digits plus one check character (2 to 13 characters in total): you entered ' +
        clean.length + ' characters. A 13-digit number with no check character is probably a CUI/DPI, which is a different number.',
    };
  }
  const body = clean.slice(0, -1);
  const checkChar = clean.slice(-1);
  if (!/[0-9K]/.test(checkChar)) {
    return {
      valid: false,
      nit: formatGtNit(clean),
      body,
      checkChar,
      error:
        'The final character "' + checkChar + '" cannot be a check character: it must be a digit from 0 to 9 or the letter K.',
    };
  }
  const bad = bodyError(body);
  if (bad) return { valid: false, nit: formatGtNit(clean), body, checkChar, error: bad };
  const computed = computeCheckChar(body);
  const result = {
    valid: computed.checkChar === checkChar,
    nit: formatGtNit(clean),
    body,
    checkChar,
    expectedCheckChar: computed.checkChar,
    checkValue: computed.checkValue,
    sum: computed.sum,
    remainder: computed.remainder,
    steps: computed.steps,
  };
  if (!result.valid) {
    result.error =
      'Check character mismatch: the last character is ' + checkChar +
      ' but the weighted sum ' + computed.sum +
      ' needs ' + computed.checkChar + ' because (11 - (' + computed.sum +
      ' mod 11)) mod 11 = ' + computed.checkValue +
      (computed.checkValue === 10 ? ', which is written K.' : '.');
  }
  return result;
}

/* Validate many NITs, one per line, up to 100 lines.
   Returns { rows, validCount, invalidCount, truncated } where each
   row is { input, ...validateGtNit(input, lang) } (blank lines
   skipped). CF rows count as valid and keep their special flag. */
export function bulkValidateGtNit(text, lang = 'en') {
  const lines = String(text == null ? '' : text)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const truncated = lines.length > 100;
  const rows = lines.slice(0, 100).map((line) => ({ input: line, ...validateGtNit(line, lang) }));
  return {
    rows,
    validCount: rows.filter((r) => r.valid).length,
    invalidCount: rows.filter((r) => !r.valid).length,
    truncated,
  };
}
