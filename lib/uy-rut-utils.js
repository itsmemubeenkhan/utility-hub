/* Pure Uruguay RUT helpers (no DOM, so they run in both browser
   and node). A RUT (Registro Único Tributario) is the tax ID the
   DGI (Dirección General Impositiva) issues to every person and
   company doing business in Uruguay. It is 12 digits, written as
   21-100342-001-7: a two-digit prefix (01 to 22), a six-digit
   serial that cannot be 000000, the fixed block 001, and one
   check digit. The check digit is modulo 11: multiply the first
   eleven digits by weights 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2, add
   the products, and the check digit is (-sum) mod 11. When that
   result is 10, no single check digit exists for that body, so
   such a body is never issued. Input may carry spaces, hyphens
   or dots and an optional UY prefix, in any case. A valid check
   digit proves the RUT is correctly formed only, never that it
   is registered or active with the DGI: only the DGI consulta
   confirms registry status. A RUT is personal data, so only
   check one you are entitled to handle.
   Verified (node, 2026-12-11) against published sources:
     21-100342-001-7 -> digits 2,1,1,0,0,3,4,2,0,0,1 with
       weights 4,3,2,9,8,7,6,5,4,3,2 give products
       8+3+2+0+0+21+24+10+0+0+2 = 70, (-70) mod 11 = 7 (VALID)
     UY 21 140634 001 1 -> sum 131, (-131) mod 11 = 1 (VALID)
     211003360014 (21-100336-001-4) -> sum 84, (-84) mod 11 = 4
       (VALID)
     21-100006-001 -> sum 45, (-45) mod 11 = 10, so no valid
       check digit exists (constructed edge example, not a
       claimed-real RUT)
     21-100008-001-0 -> sum 55, (-55) mod 11 = 0 (check digit
       0 edge, constructed example, not a claimed-real RUT)
   The rule is confirmed by two independent sources that agree:
   python-stdnum (stdnum/uy/rut.py: 12 digits, prefix 01-21 in
   the library, serial not 000000, block 001, weights
   4,3,2,9,8,7,6,5,4,3,2, check = (-sum) mod 11, result 10
   invalid) and the devtools.tools Uruguay RUT checker. This
   tool accepts prefix 22 as well, because new DGI registrations
   since October 2024 start with 22. */

export const SAMPLE_UY_RUTS = ['21-100342-001-7', 'UY 21 140634 001 1'];

export const SAMPLE_INVALID_UY_RUT = '21-100342-001-8';

export const RUT_WEIGHTS = [4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

/* Strip the separators people paste with (spaces, hyphens and
   dots), uppercase, and drop an optional leading UY country
   prefix, so UY 21 140634 001 1 and 211406340011 agree. */
export function cleanUyRut(input) {
  let clean = String(input == null ? '' : input)
    .trim()
    .replace(/[\s.-]/g, '')
    .toUpperCase();
  if (clean.startsWith('UY')) clean = clean.slice(2);
  return clean;
}

/* Canonical written form: 21-100342-001-7. */
export function formatUyRut(digits) {
  const d = String(digits || '');
  if (d.length !== 12) return d;
  return d.slice(0, 2) + '-' + d.slice(2, 8) + '-' + d.slice(8, 11) + '-' + d.slice(11);
}

/* Structure decode of the 12 digits: two-digit prefix, six-digit
   serial, fixed block, check digit. */
export function decodeStructure(digits) {
  const d = String(digits || '');
  return {
    prefix: d.slice(0, 2),
    serial: d.slice(2, 8),
    block: d.slice(8, 11),
    checkDigit: d.length >= 12 ? Number(d[11]) : undefined,
  };
}

/* Check digit from a weighted sum: raw = (-sum) mod 11. When raw
   is 10 there is no single check digit for that body, so digit
   is null and the body can never be issued. Returns { digit,
   raw, remainder }. */
export function checkDigitFromSum(sum) {
  const remainder = ((sum % 11) + 11) % 11;
  const raw = (11 - remainder) % 11;
  const digit = raw === 10 ? null : raw;
  return { digit, raw, remainder };
}

/* One step per digit of the 11-digit body, in reading order:
   { position, digit, weight, product, runningSum }, with weights
   4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2. */
export function weightedSteps(body) {
  const steps = [];
  let runningSum = 0;
  for (let i = 0; i < body.length; i += 1) {
    const weight = RUT_WEIGHTS[i];
    const digit = Number(body[i]);
    const product = digit * weight;
    runningSum += product;
    steps.push({ position: i + 1, digit, weight, product, runningSum });
  }
  return steps;
}

export function weightedSum(body) {
  return weightedSteps(body).reduce((_, s) => s.runningSum, 0);
}

/* Structural checks shared by validate and compute modes. Returns
   an error string, or null when the body is structurally sound. */
function structureError(body) {
  const { prefix, serial, block } = decodeStructure(body);
  const prefixNum = Number(prefix);
  if (prefixNum < 1 || prefixNum > 22) {
    return (
      'Prefix "' + prefix + '" is not a Uruguay RUT prefix: the first two digits run from 01 to 22.'
    );
  }
  if (serial === '000000') {
    return 'The six-digit serial (digits 3 to 8) cannot be 000000 in a Uruguay RUT.';
  }
  if (block !== '001') {
    return (
      'Digits 9 to 11 must be the fixed block 001 in a Uruguay RUT: you entered "' + block + '".'
    );
  }
  return null;
}

function digitError(clean) {
  for (let i = 0; i < clean.length; i += 1) {
    const ch = clean[i];
    if (!/[0-9]/.test(ch)) {
      return (
        'Character "' + ch + '" at position ' + (i + 1) +
        ' is not a digit: a Uruguay RUT is 12 digits, with an optional UY prefix and spaces, hyphens or dots as separators.'
      );
    }
  }
  return null;
}

/* Compute the check digit for an 11-digit body (without the check
   digit), for example 21-100342-001. Returns { checkDigit,
   rawDigit, sum, remainder, steps, prefix, serial, block, body,
   rut } or { error, ... }. When the computed value is 10 the
   result carries impossible: true, because no single check digit
   exists for that body and it is never issued. */
export function computeCheckDigit(input) {
  const clean = cleanUyRut(input);
  if (!clean) {
    return { error: 'Enter the RUT without its check digit: 11 digits, for example 21-100342-001.' };
  }
  const bad = digitError(clean);
  if (bad) return { error: bad };
  if (clean.length !== 11) {
    return {
      error:
        'Enter exactly 11 digits to compute the check digit (prefix, serial and the fixed block 001): you entered ' +
        clean.length + ' digits.',
    };
  }
  const struct = structureError(clean);
  if (struct) return { error: struct, ...decodeStructure(clean), body: clean };
  const steps = weightedSteps(clean);
  const sum = steps[steps.length - 1].runningSum;
  const { digit, raw, remainder } = checkDigitFromSum(sum);
  const parts = decodeStructure(clean);
  if (digit === null) {
    return {
      error:
        'No valid check digit exists for this body: the weighted sum is ' + sum +
        ' and (-' + sum + ') mod 11 is 10, which is not a single digit, so a RUT starting ' +
        clean.slice(0, 2) + '-' + clean.slice(2, 8) + '-001 is never issued. Check the digits for a typo.',
      ...parts,
      impossible: true,
      checkDigit: null,
      rawDigit: raw,
      sum,
      remainder,
      steps,
      body: clean,
    };
  }
  return {
    ...parts,
    checkDigit: digit,
    rawDigit: raw,
    sum,
    remainder,
    steps,
    body: clean,
    rut: formatUyRut(clean + digit),
  };
}

/* Validate a full RUT (12 digits, spaces, hyphens and dots
   optional, optional UY prefix in any case). Returns a result
   object: { valid, rut, prefix, serial, block, body, checkDigit,
   expectedCheckDigit, rawDigit, sum, remainder, steps } on a
   well-formed input, or { valid: false, error, ... } with
   whatever fields could still be decoded (the expected check
   digit is included when the body parses, so a wrong check digit
   never hides the working; expectedCheckDigit is null when the
   body computes to 10 and can never be issued). */
export function validateUyRut(input, lang = 'en') {
  const clean = cleanUyRut(input);
  if (!clean) {
    return { valid: false, error: 'Enter a Uruguay RUT, for example ' + SAMPLE_UY_RUTS[0] + '.' };
  }
  const bad = digitError(clean);
  if (bad) return { valid: false, error: bad };
  if (clean.length === 11) {
    return {
      valid: false,
      ...decodeStructure(clean),
      body: clean,
      error:
        'That is 11 digits: the RUT is missing its check digit. Switch to check-digit mode to compute it.',
    };
  }
  if (clean.length !== 12) {
    return {
      valid: false,
      error:
        'A Uruguay RUT is exactly 12 digits (2-digit prefix, 6-digit serial, fixed block 001 and a check digit): you entered ' +
        clean.length + ' digits.',
    };
  }
  const body = clean.slice(0, 11);
  const checkDigit = Number(clean[11]);
  const parts = decodeStructure(clean);
  const struct = structureError(body);
  if (struct) {
    return { valid: false, rut: formatUyRut(clean), body, ...parts, error: struct };
  }
  const computed = computeCheckDigit(body);
  const result = {
    valid: computed.checkDigit !== null && computed.checkDigit === checkDigit,
    rut: formatUyRut(clean),
    body,
    ...parts,
    checkDigit,
    expectedCheckDigit: computed.checkDigit,
    rawDigit: computed.rawDigit,
    sum: computed.sum,
    remainder: computed.remainder,
    steps: computed.steps,
    impossible: computed.checkDigit === null,
  };
  if (!result.valid && computed.checkDigit === null) {
    result.error =
      'No valid check digit exists for this body: the weighted sum is ' + computed.sum +
      ' and (-' + computed.sum + ') mod 11 is 10, which is not a single digit, so this RUT body is never issued. Check the digits for a typo.';
  } else if (!result.valid) {
    result.error =
      'Check digit mismatch: the last digit is ' + checkDigit +
      ' but the weighted sum ' + computed.sum +
      ' needs ' + computed.checkDigit + ' because (-' + computed.sum + ') mod 11 = ' +
      computed.checkDigit + '.';
  }
  return result;
}

/* Validate many RUTs, one per line, up to 100 lines.
   Returns { rows, validCount, invalidCount, truncated } where each
   row is { input, ...validateUyRut(input, lang) } (blank lines
   skipped). */
export function bulkValidateUyRut(text, lang = 'en') {
  const lines = String(text == null ? '' : text)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const truncated = lines.length > 100;
  const rows = lines.slice(0, 100).map((line) => ({ input: line, ...validateUyRut(line, lang) }));
  return {
    rows,
    validCount: rows.filter((r) => r.valid).length,
    invalidCount: rows.filter((r) => !r.valid).length,
    truncated,
  };
}
