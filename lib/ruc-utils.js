/* Pure Peru RUC helpers (no DOM, so they run in both browser
   and node). A RUC (Registro Único de Contribuyentes) is the
   11-digit tax ID SUNAT issues to every person and company doing
   business in Peru. The first two digits say what kind of
   taxpayer it is: 10, 15, 16 or 17 = natural person (persona
   natural), 20 = company (persona jurídica). No other prefix is
   issued as a RUC. The check digit: first 10 digits x weights
   [5,4,3,2,7,6,5,4,3,2], sum, r = sum mod 11, digit = 11 - r;
   a result of 10 becomes 0, a result of 11 becomes 1. The 11th
   digit must equal it.
   A valid check digit proves the RUC is correctly formed only,
   never that it is registered or active: only SUNAT Consulta RUC
   (e-consultaruc.sunat.gob.pe) confirms registration. A RUC is
   personal data, so only check one you are entitled to handle.
   Verified (node, 2026-12-08):
     20615614841 -> digits 2,0,6,1,5,6,1,4,8,4 -> sum 154, r 0, digit 1 (ends in 1, VALID)
     20131312955 (SUNAT's own RUC) -> digits 2,0,1,3,1,3,1,2,9,5 -> sum 94, r 6, digit 5 (ends in 5, VALID)
     20000000010 -> sum 12, r 1, digit 0 (r == 1 case, algorithm test only, not a claimed-real RUC)
     20615614842 -> expected 1, got 2 (invalid)
     20131312954 -> expected 5, got 4 (invalid) */

export const SAMPLE_RUCS = ['20615614841', '20131312955'];

export const RUC_WEIGHTS = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];

export const SUNAT_LOOKUP_URL = 'https://e-consultaruc.sunat.gob.pe/cl-ti-itmrconsruc/jcrS00Alias';

/* Strip the separators people paste with (spaces and hyphens). */
export function cleanRuc(input) {
  return String(input == null ? '' : input)
    .trim()
    .replace(/[\s-]/g, '');
}

/* Taxpayer kind from the two-digit prefix: 'natural' for 10, 15,
   16, 17, 'company' for 20, null for any prefix SUNAT never
   issues as a RUC. */
export function prefixKind(prefix2) {
  if (prefix2 === '10' || prefix2 === '15' || prefix2 === '16' || prefix2 === '17') return 'natural';
  if (prefix2 === '20') return 'company';
  return null;
}

/* Check digit from a weighted sum: 11 - (sum mod 11), with
   10 written as 0 and 11 written as 1. Returns { digit, raw,
   remainder } where raw is 11 - remainder before the mapping. */
export function checkDigitFromSum(sum) {
  const remainder = sum % 11;
  const raw = 11 - remainder;
  const digit = raw === 10 ? 0 : raw === 11 ? 1 : raw;
  return { digit, raw, remainder };
}

/* One step per digit: { position, digit, weight, product,
   runningSum }, where product is digit x weight and runningSum
   is the sum of products so far. */
export function weightedSteps(prefix10) {
  const steps = [];
  let runningSum = 0;
  for (let i = 0; i < 10; i += 1) {
    const digit = Number(prefix10[i]);
    const weight = RUC_WEIGHTS[i];
    const product = digit * weight;
    runningSum += product;
    steps.push({ position: i + 1, digit, weight, product, runningSum });
  }
  return steps;
}

export function weightedSum(prefix10) {
  return weightedSteps(prefix10).reduce((_, s) => s.runningSum, 0);
}

/* Compute the check digit for a 10-digit prefix.
   Returns { checkDigit, rawDigit, sum, remainder, steps, prefix }
   or { error }. */
export function computeCheckDigit(prefix) {
  const clean = cleanRuc(prefix);
  if (!clean) return { error: 'Enter the RUC without its check digit: the first 10 digits.' };
  if (clean.length !== 10) {
    return { error: 'Enter 10 digits to compute the check digit: you entered ' + clean.length + ' digits.' };
  }
  for (let i = 0; i < clean.length; i += 1) {
    const ch = clean[i];
    if (!/[0-9]/.test(ch)) {
      return { error: 'Character "' + ch + '" at position ' + (i + 1) + ' is not a digit: the first 10 characters must be digits 0 to 9.' };
    }
  }
  const kind = prefixKind(clean.slice(0, 2));
  if (!kind) {
    return {
      error:
        'RUCs start with 10, 15, 16 or 17 for a natural person, or 20 for a company. This prefix starts with ' +
        clean.slice(0, 2) +
        ', which SUNAT does not issue as a RUC.',
    };
  }
  const steps = weightedSteps(clean);
  const sum = steps[9].runningSum;
  const { digit, raw, remainder } = checkDigitFromSum(sum);
  return { checkDigit: digit, rawDigit: raw, sum, remainder, steps, prefix: clean, prefixKind: kind };
}

/* Validate a full 11-digit RUC. Returns a result object:
   { valid, ruc, prefix, prefixKind, checkDigit,
   expectedCheckDigit, rawDigit, sum, remainder, steps, sunatUrl }
   on a well-formed input, or { valid: false, error, ... } with
   whatever fields could still be decoded (the expected check
   digit is included when the prefix parses, so a wrong check
   digit never hides the working; an unissued prefix is flagged
   as invalid without check-digiting it). */
export function validateRuc(input, lang = 'en') {
  const clean = cleanRuc(input);
  if (!clean) {
    return { valid: false, error: 'Enter an 11-digit RUC, for example ' + SAMPLE_RUCS[1] + '.' };
  }
  if (clean.length !== 11) {
    if (clean.length === 10) {
      return {
        valid: false,
        error:
          'That is 10 digits: the RUC is missing its check digit. Switch to check-digit mode to compute it.',
      };
    }
    return {
      valid: false,
      error: 'A RUC has 11 digits: you entered ' + clean.length + '.',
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
          ' is not a digit: a RUC has 11 digits 0 to 9.',
      };
    }
  }
  const prefix = clean.slice(0, 10);
  const kind = prefixKind(clean.slice(0, 2));
  if (!kind) {
    return {
      valid: false,
      ruc: clean,
      prefix,
      prefixKind: null,
      checkDigit: Number(clean[10]),
      error:
        'Invalid prefix: RUCs start with 10, 15, 16 or 17 for a natural person, or 20 for a company. This RUC starts with ' +
        clean.slice(0, 2) +
        ', which SUNAT does not issue as a RUC.',
    };
  }
  const computed = computeCheckDigit(prefix);
  const checkDigit = Number(clean[10]);
  const result = {
    valid: computed.checkDigit === checkDigit,
    ruc: clean,
    prefix,
    prefixKind: kind,
    checkDigit,
    expectedCheckDigit: computed.checkDigit,
    rawDigit: computed.rawDigit,
    sum: computed.sum,
    remainder: computed.remainder,
    steps: computed.steps,
    sunatUrl: SUNAT_LOOKUP_URL,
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
   row is { input, ...validateRuc(input, lang) } (blank lines
   skipped). */
export function bulkValidateRuc(text, lang = 'en') {
  const lines = String(text == null ? '' : text)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const truncated = lines.length > 100;
  const rows = lines.slice(0, 100).map((line) => ({ input: line, ...validateRuc(line, lang) }));
  return {
    rows,
    validCount: rows.filter((r) => r.valid).length,
    invalidCount: rows.filter((r) => !r.valid).length,
    truncated,
  };
}
