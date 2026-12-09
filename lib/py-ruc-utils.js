/* Pure Paraguay RUC helpers (no DOM, so they run in both browser
   and node). A RUC (Registro Único del Contribuyente) is the tax ID
   the DNIT (Dirección Nacional de Ingresos Tributarios, formerly
   SET) issues to every person and company doing business in
   Paraguay. It has two parts separated by a hyphen: a number base
   and a check digit. For a natural person the base is the cédula
   (identity card) number, up to 9 digits; for a legal entity it
   is 8 digits starting with 80 (80000000 and up). The check digit
   is modulo 11: multiply the base digits from right to left by
   weights 2, 3, 4, 5, 6, 7, 8, 9, 10, add the products, take the
   remainder mod 11; if the remainder is greater than 1 the digit
   is 11 minus the remainder, if it is 0 or 1 the digit is 0.
   A valid check digit proves the RUC is correctly formed only,
   never that it is registered or active: only the DNIT confirms
   registration. A RUC is personal data, so only check one you are
   entitled to handle.
   Verified (node, 2026-12-09) against published sources:
     3967140 -> digits right to left 0,4,1,7,6,9,3 x weights
       2,3,4,5,6,7,8 -> sum 174, r 9, digit 2 (ends in 2, VALID;
       variablet.com.py: cedula 3.967.140 has RUC 3967140-2)
     44444401 -> digits right to left 1,0,4,4,4,4,4,4 x weights
       2,3,4,5,6,7,8,9 -> sum 158, r 4, digit 7 (ends in 7, VALID;
       tnaado.ca worked example, python-stdnum)
     80028061 -> digits right to left 1,6,0,8,2,0,0,8 x weights
       2,3,4,5,6,7,8,9 -> sum 144, r 1, digit 0 (ends in 0, VALID;
       tnaado.ca sample RUC; the r == 1 edge gives 0)
     1000007 -> sum 22, r 0, digit 0 (r == 0 edge, algorithm test
       only, not a claimed-real RUC)
     44444401-8 -> expected 7, got 8 (invalid)
     80028061-1 -> expected 0, got 1 (invalid)
   The rule is confirmed by five independent sources that agree:
   variablet.com.py, tnaado.ca (python-stdnum py/ruc.py), the
   pipeworx DNIT MCP (verified 2026-12-02 against all 2,027,700
   well-formed rows of the DNIT 2026-11-01 RUC list), the
   sifen-go-py RUC utilities (weights 2..10, right to left, mod
   11, result 10 or 11 becomes 0), and halpii tax-id-formats
   (mod 11, weights 2, 3, 4... from the right). */

export const SAMPLE_PY_RUCS = ['80028061-0', '44444401-7', '3967140-2'];

export const DNIT_LOOKUP_URL = 'https://www.dnit.gov.py/web/portal-institucional/listado-de-ruc-con-sus-equivalencias';

/* Strip the separators people paste with (spaces and hyphens). */
export function cleanPyRuc(input) {
  return String(input == null ? '' : input)
    .trim()
    .replace(/[\s-]/g, '');
}

/* Holder kind from the base: an 8-digit base starting with 80 is a
   legal entity (persona jurídica); anything else is a natural
   person (persona física) whose base is the cédula number. This is
   a hint only, never a validity rule: the 80 prefix is noted, not
   required. */
export function holderKind(body) {
  if (body.length === 8 && body.startsWith('80')) return 'company';
  return 'natural';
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
   digit, weight, product, runningSum }, where the weight is counted
   from the right (rightmost digit gets weight 2, then 3, 4, ...,
   cycling 2..10) and runningSum is the sum of products so far. */
export function weightedSteps(body) {
  const n = body.length;
  const steps = [];
  let runningSum = 0;
  for (let i = 0; i < n; i += 1) {
    const fromRight = n - 1 - i;
    const weight = (fromRight % 9) + 2;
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

/* Compute the check digit for a base (4-9 digits, without the
   check digit). Returns { checkDigit, rawDigit, sum, remainder,
   steps, body, holderKind } or { error }. */
export function computeCheckDigit(body) {
  const clean = cleanPyRuc(body);
  if (!clean) return { error: 'Enter the RUC without its check digit: the number base (4 to 9 digits).' };
  if (clean.length < 4 || clean.length > 9) {
    return { error: 'Enter 4 to 9 digits to compute the check digit: you entered ' + clean.length + ' digits.' };
  }
  for (let i = 0; i < clean.length; i += 1) {
    const ch = clean[i];
    if (!/[0-9]/.test(ch)) {
      return { error: 'Character "' + ch + '" at position ' + (i + 1) + ' is not a digit: the base must be digits 0 to 9.' };
    }
  }
  const steps = weightedSteps(clean);
  const sum = steps[steps.length - 1].runningSum;
  const { digit, raw, remainder } = checkDigitFromSum(sum);
  return { checkDigit: digit, rawDigit: raw, sum, remainder, steps, body: clean, holderKind: holderKind(clean) };
}

/* Validate a full RUC (base + check digit, 5-10 digits after
   stripping separators). Returns a result object:
   { valid, ruc, body, holderKind, checkDigit,
   expectedCheckDigit, rawDigit, sum, remainder, steps, dnitUrl }
   on a well-formed input, or { valid: false, error, ... } with
   whatever fields could still be decoded (the expected check
   digit is included when the base parses, so a wrong check digit
   never hides the working). */
export function validatePyRuc(input, lang = 'en') {
  const clean = cleanPyRuc(input);
  if (!clean) {
    return { valid: false, error: 'Enter a Paraguay RUC, for example ' + SAMPLE_PY_RUCS[0] + '.' };
  }
  if (clean.length < 5 || clean.length > 10) {
    if (clean.length >= 4 && clean.length <= 9) {
      return {
        valid: false,
        error:
          'That is ' + clean.length + ' digits: the RUC is missing its check digit. Switch to check-digit mode to compute it.',
      };
    }
    return {
      valid: false,
      error: 'A Paraguay RUC has 5 to 10 digits (base plus check digit): you entered ' + clean.length + '.',
    };
  }
  for (let i = 0; i < clean.length; i += 1) {
    const ch = clean[i];
    if (!/[0-9]/.test(ch)) {
      return {
        valid: false,
        error:
          'Character "' +
          ch +
          '" at position ' +
          (i + 1) +
          ' is not a digit: a RUC has digits 0 to 9 plus a hyphen.',
      };
    }
  }
  const body = clean.slice(0, -1);
  const computed = computeCheckDigit(body);
  const checkDigit = Number(clean[clean.length - 1]);
  const result = {
    valid: computed.checkDigit === checkDigit,
    ruc: body + '-' + checkDigit,
    body,
    holderKind: computed.holderKind,
    checkDigit,
    expectedCheckDigit: computed.checkDigit,
    rawDigit: computed.rawDigit,
    sum: computed.sum,
    remainder: computed.remainder,
    steps: computed.steps,
    dnitUrl: DNIT_LOOKUP_URL,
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

/* Validate many RUCs, one per line, up to 100 lines.
   Returns { rows, validCount, invalidCount, truncated } where each
   row is { input, ...validatePyRuc(input, lang) } (blank lines
   skipped). */
export function bulkValidatePyRuc(text, lang = 'en') {
  const lines = String(text == null ? '' : text)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const truncated = lines.length > 100;
  const rows = lines.slice(0, 100).map((line) => ({ input: line, ...validatePyRuc(line, lang) }));
  return {
    rows,
    validCount: rows.filter((r) => r.valid).length,
    invalidCount: rows.filter((r) => !r.valid).length,
    truncated,
  };
}
