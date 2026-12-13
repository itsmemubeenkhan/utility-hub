/* Pure Dominican Republic RNC helpers (no DOM, so they run in both
   browser and node). The RNC (Registro Nacional de Contribuyentes)
   is the tax ID the DGII (Direccion General de Impuestos Internos)
   issues in the Dominican Republic. A company or foreigner RNC has
   9 digits, written X-XX-XXXXX-X: the first digit is the taxpayer
   type (1 = for-profit legal entity, 4 = non-profit entity,
   5 = foreign individual), the next seven are the serial, and the
   last is a modulo 11 check digit. Multiply the first eight digits
   by the weights 7, 9, 8, 6, 5, 4, 3, 2 and add the products. If
   the sum mod 11 is 0 the check digit is 2, if it is 1 the check
   digit is 1, and otherwise it is 11 minus the remainder. Other
   first digits are not hard-rejected: the check digit decides the
   verdict and the type is reported as unrecognized. Dominican
   individuals use their 11-digit cedula as their taxpayer number,
   written XXX-XXXXXXX-X, checked with the Luhn modulo 10 rule.
   Input may carry spaces, hyphens or dots. A passing check digit
   proves the number is correctly formed only, never that it is
   registered or active with the DGII: only the DGII Consulta RNC
   confirms registry status. Some real RNCs and cedulas are known
   checksum exceptions, so a checksum fail does not prove a number
   is fake or nonexistent. An RNC, especially a cedula, is personal
   data, so only check one you are entitled to handle.
   Verified vectors (node, 2026-12-13):
     4-01-50625-4 -> body 40150625, weighted sum 106, remainder 7,
       check 11 - 7 = 4 (VALID, the DGII's own RNC, type 4)
     1-31-09819-3 -> body 13109819, sum 140, remainder 8, check 3
       (VALID, type 1)
     1-00-00002-2 -> body 10000002, sum 11, remainder 0, check 2
       (VALID, constructed remainder-0 case)
     1-00-00008-1 -> body 10000008, sum 23, remainder 1, check 1
       (VALID, constructed remainder-1 case)
     001-1391820-5 -> cedula 00113918205, Luhn total 30, mod 10 = 0
       (VALID cedula-as-RNC)
     4-01-50625-5 -> expected 4, so this one is invalid
   A random check digit passes about 1 time in 10 by luck. */

export const RNC_WEIGHTS = [7, 9, 8, 6, 5, 4, 3, 2];

export const SAMPLE_DO_RNCS = ['4-01-50625-4', '1-31-09819-3', '001-1391820-5', '1-00-00002-2'];

export const SAMPLE_INVALID_DO_RNC = '4-01-50625-5';

/* Taxpayer type by first digit. Unknown digits decode to
   'unrecognized' but do not by themselves fail validation. */
export function rncTypeKey(firstDigit) {
  if (firstDigit === '1') return 'forProfit';
  if (firstDigit === '4') return 'nonProfit';
  if (firstDigit === '5') return 'foreignIndividual';
  return 'unrecognized';
}

/* Strip the separators people paste with (spaces, hyphens, dots),
   so 4-01-50625-4, 401506254 and 4.01.50625.4 agree. */
export function cleanDoRnc(input) {
  return String(input == null ? '' : input)
    .trim()
    .replace(/[\s.\-]/g, '');
}

/* Canonical written form: X-XX-XXXXX-X for a 9-digit RNC,
   XXX-XXXXXXX-X for an 11-digit cedula. */
export function formatDoRnc(clean) {
  const d = String(clean || '');
  if (d.length === 9) return d[0] + '-' + d.slice(1, 3) + '-' + d.slice(3, 8) + '-' + d[8];
  if (d.length === 11) return d.slice(0, 3) + '-' + d.slice(3, 10) + '-' + d[10];
  return d;
}

/* Check digit from a weighted sum: remainder 0 gives 2, remainder
   1 gives 1, otherwise 11 minus the remainder.
   Returns { digit, remainder }. */
export function checkDigitFromSum(sum) {
  const remainder = ((sum % 11) + 11) % 11;
  const digit = remainder === 0 ? 2 : remainder === 1 ? 1 : 11 - remainder;
  return { digit: String(digit), remainder };
}

/* One step per body digit, in reading order:
   { position, digit, weight, product, runningSum }, with the fixed
   weights 7, 9, 8, 6, 5, 4, 3, 2 over the 8-digit RNC body. */
export function weightedSteps(body) {
  const steps = [];
  let runningSum = 0;
  for (let i = 0; i < body.length; i += 1) {
    const weight = RNC_WEIGHTS[i];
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

/* Luhn steps for an 11-digit cedula, in reading order:
   { position, digit, doubled, contribution, runningSum }. Every
   second digit from the right (starting with the second from the
   right) is doubled, subtracting 9 when the double exceeds 9. */
export function luhnSteps(digits) {
  const steps = [];
  let runningSum = 0;
  for (let i = 0; i < digits.length; i += 1) {
    const fromRight = digits.length - i;
    const doubled = fromRight % 2 === 0;
    const digit = Number(digits[i]);
    let contribution = doubled ? digit * 2 : digit;
    if (contribution > 9) contribution -= 9;
    runningSum += contribution;
    steps.push({ position: i + 1, digit, doubled, contribution, runningSum });
  }
  return steps;
}

export function luhnSum(digits) {
  const steps = luhnSteps(digits);
  return steps.length ? steps[steps.length - 1].runningSum : 0;
}

function digitError(clean) {
  for (let i = 0; i < clean.length; i += 1) {
    const ch = clean[i];
    if (!/[0-9]/.test(ch)) {
      return (
        'Character "' + ch + '" at position ' + (i + 1) +
        ' is not a digit: a Dominican RNC and a cedula are digits only, with optional spaces, hyphens or dots.'
      );
    }
  }
  return null;
}

/* Compute the check digit for an 8-digit RNC body (without the
   check digit), for example 40150625. Returns { checkDigit, sum,
   remainder, steps, body, rnc, typeDigit, typeKey } or { error }. */
export function computeCheckDigit(input) {
  const clean = cleanDoRnc(input);
  if (!clean) {
    return { error: 'Enter the 8-digit RNC body without its check digit, for example 40150625.' };
  }
  const bad = digitError(clean);
  if (bad) return { error: bad };
  if (clean.length !== 8) {
    return {
      error:
        'Enter exactly 8 digits to compute the check digit: you entered ' +
        clean.length + ' digits. A full RNC is 9 digits and a cedula is 11 digits.',
    };
  }
  const steps = weightedSteps(clean);
  const sum = steps[steps.length - 1].runningSum;
  const { digit, remainder } = checkDigitFromSum(sum);
  return {
    checkDigit: digit,
    sum,
    remainder,
    steps,
    body: clean,
    rnc: formatDoRnc(clean + digit),
    typeDigit: clean[0],
    typeKey: rncTypeKey(clean[0]),
  };
}

/* Validate a full number: a 9-digit company/foreigner RNC (modulo
   11 check digit) or an 11-digit cedula used as a taxpayer number
   (Luhn modulo 10). Spaces, hyphens and dots optional. Returns
   { valid, kind: 'rnc' | 'cedula', formatted, body, checkDigit,
   expectedCheckDigit, sum, remainder, steps, typeDigit, typeKey,
   typeKnown, serial } or { valid: false, error, ... } with
   whatever could still be decoded. An unrecognized first digit on
   a 9-digit RNC does not by itself fail the verdict. */
export function validateDoRnc(input, lang = 'en') {
  const clean = cleanDoRnc(input);
  if (!clean) {
    return { valid: false, error: 'Enter a Dominican RNC, for example ' + SAMPLE_DO_RNCS[0] + ', or an 11-digit cedula.' };
  }
  const bad = digitError(clean);
  if (bad) return { valid: false, formatted: clean, error: bad };
  if (clean.length !== 9 && clean.length !== 11) {
    return {
      valid: false,
      formatted: clean,
      error:
        'A Dominican company RNC is 9 digits and a cedula used as a taxpayer number is 11 digits: you entered ' +
        clean.length + ' digits.',
    };
  }
  const body = clean.slice(0, -1);
  const checkDigit = clean.slice(-1);
  if (clean.length === 9) {
    const computed = computeCheckDigit(body);
    const typeKey = rncTypeKey(clean[0]);
    const result = {
      valid: computed.checkDigit === checkDigit,
      kind: 'rnc',
      formatted: formatDoRnc(clean),
      rnc: formatDoRnc(clean),
      body,
      checkDigit,
      expectedCheckDigit: computed.checkDigit,
      sum: computed.sum,
      remainder: computed.remainder,
      steps: computed.steps,
      typeDigit: clean[0],
      typeKey,
      typeKnown: typeKey !== 'unrecognized',
      serial: clean.slice(1, 8),
    };
    if (!result.valid) {
      result.error =
        'Check digit mismatch: the last digit is ' + checkDigit +
        ' but the weighted sum ' + computed.sum +
        ' (remainder ' + computed.remainder + ' mod 11) needs ' +
        computed.checkDigit + '.';
    }
    return result;
  }
  const steps = luhnSteps(clean);
  const sum = steps[steps.length - 1].runningSum;
  const remainder = sum % 10;
  const expectedCheckDigit = String((10 - ((sum - Number(checkDigit)) % 10)) % 10);
  const result = {
    valid: remainder === 0,
    kind: 'cedula',
    formatted: formatDoRnc(clean),
    rnc: formatDoRnc(clean),
    body,
    checkDigit,
    expectedCheckDigit,
    sum,
    remainder,
    steps,
    typeDigit: '',
    typeKey: 'cedula',
    typeKnown: true,
    serial: clean.slice(3, 10),
  };
  if (!result.valid) {
    result.error =
      'Luhn check failed: the Luhn total is ' + sum +
      ', which leaves remainder ' + remainder +
      ' mod 10 instead of 0, so the last digit should be ' +
      expectedCheckDigit + ' for this body.';
  }
  return result;
}

/* Validate many numbers, one per line, up to 100 lines, mixing
   9-digit RNCs and 11-digit cedulas. Returns { rows, validCount,
   invalidCount, truncated } where each row is
   { input, ...validateDoRnc(input, lang) } (blank lines skipped). */
export function bulkValidateDoRnc(text, lang = 'en') {
  const lines = String(text == null ? '' : text)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const truncated = lines.length > 100;
  const rows = lines.slice(0, 100).map((line) => ({ input: line, ...validateDoRnc(line, lang) }));
  return {
    rows,
    validCount: rows.filter((r) => r.valid).length,
    invalidCount: rows.filter((r) => !r.valid).length,
    truncated,
  };
}
