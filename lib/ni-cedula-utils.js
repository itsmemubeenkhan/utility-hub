/* Pure Nicaragua cedula helpers (no DOM, so they run in both
   browser and node). The cedula de identidad is written
   XXX-DDMMYY-SSSSC: a 3-digit municipality code, the birth date
   as DDMMYY, a 4-digit sequence, and one control letter, for
   example 001-010190-0001N. The control letter formula used here
   is UNOFFICIAL: the CSE (Consejo Supremo Electoral) does not
   publish it, and third-party libraries compute it as
   letter = 'ABCDEFGHJKLMNPQRSTUVWXY'[number13 mod 23], where
   number13 is the 13 digits read as one number. The alphabet has
   23 letters and excludes I, O, Z and the N-tilde, so those can
   never be the correct control letter. Because the formula is
   unofficial, a letter mismatch is a strong typo warning, not
   proof the cedula is fake, and a match proves correct formation
   only, never that the cedula exists, is active, or belongs to a
   person: only CSE records confirm that. Municipality code lists
   in third-party sources are incomplete (code 888 appears in a
   single source), so an unrecognized municipality code does not
   hard-fail the number; only 000 is flagged as not a real code.
   The birth date must be a real calendar date: 29 February is
   valid only when YY is a leap year in at least one plausible
   century (YY=00 is valid via 2000, YY=01 is not). The century
   is not encoded, so birth years are reported as candidates
   only, never as an exact birth year or age. A cedula number is
   personal data, so only check one you are entitled to handle.
   Verified vectors (python, 2026-12-14):
     0010101900001 mod 23 = 12, alphabet[12] = N, so
       001-010190-0001N passes and 001-010190-0001A mismatches
     0010101000000 mod 23 = 1, alphabet[1] = B (001-010100-0000B)
     0012902000000 mod 23 = 17, alphabet[17] = T (29 Feb, YY=00,
       valid because 2000 was a leap year)
     1231506850042 mod 23 = 18, alphabet[18] = U
   A random control letter from the 23-letter alphabet matches
   about 1 time in 23 by luck. */

export const CEDULA_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXY';

export const SAMPLE_NI_CEDULAS = [
  '001-010190-0001N',
  '001-010100-0000B',
  '001-290200-0000T',
  '123-150685-0042U',
];

export const SAMPLE_MISMATCH_NI_CEDULA = '001-010190-0001A';

/* Strip the separators people paste with (spaces and hyphens) and
   uppercase, so 001-010190-0001N, 0010101900001n and
   001 010190 0001N agree. */
export function cleanNiCedula(input) {
  return String(input == null ? '' : input)
    .trim()
    .replace(/[\s\-]/g, '')
    .toUpperCase();
}

/* Canonical written form XXX-DDMMYY-SSSSC from the 13 digits plus
   the control letter (14 characters). */
export function formatNiCedula(clean) {
  const d = String(clean || '');
  if (d.length === 14) return d.slice(0, 3) + '-' + d.slice(3, 9) + '-' + d.slice(9, 13) + d[13];
  if (d.length === 13) return d.slice(0, 3) + '-' + d.slice(3, 9) + '-' + d.slice(9, 13);
  return d;
}

/* Control letter for a 13-digit string: the digits read as one
   number, mod 23, indexing the 23-letter alphabet. BigInt keeps
   the 13-digit value exact. Returns { letter, remainder, index }. */
export function controlLetterFor(digits13) {
  const remainder = Number(BigInt(digits13) % 23n);
  return { letter: CEDULA_ALPHABET[remainder], remainder, index: remainder };
}

function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

/* Decode and check the DDMMYY segment. February 29 is valid only
   when YY is a leap year in at least one plausible century, so
   YY=00 passes via 2000 while YY=01 fails. Birth year candidates
   are the plausible centuries (19YY and 20YY) in which the date
   is real and not in the future; the century is not encoded in
   the cedula, so these are candidates only. Returns
   { day, month, year2, valid, error, candidates } with day and
   month as numbers and year2 as the two-digit string. */
export function decodeBirthDate(ddmmyy) {
  const day = Number(ddmmyy.slice(0, 2));
  const month = Number(ddmmyy.slice(2, 4));
  const year2 = ddmmyy.slice(4, 6);
  const yy = Number(year2);
  const base = { day, month, year2, valid: false, error: null, candidates: [] };
  if (month < 1 || month > 12) {
    base.error = 'Birth date ' + ddmmyy + ' is not a real date: month ' + ddmmyy.slice(2, 4) + ' does not exist (DDMMYY, months 01 to 12).';
    return base;
  }
  if (day < 1) {
    base.error = 'Birth date ' + ddmmyy + ' is not a real date: day 00 does not exist (DDMMYY).';
    return base;
  }
  const feb29 = month === 2 && day === 29;
  const maxDay = month === 2 ? 29 : DAYS_IN_MONTH[month - 1];
  if (day > maxDay) {
    base.error = 'Birth date ' + ddmmyy + ' is not a real date: month ' + ddmmyy.slice(2, 4) + ' has at most ' + maxDay + ' days.';
    return base;
  }
  if (feb29 && yy % 4 !== 0) {
    base.error = 'Birth date ' + ddmmyy + ' is not a real date: 29 February needs a leap year, and year ' + year2 + ' is not a leap year in any plausible century.';
    return base;
  }
  const today = new Date();
  const candidates = [];
  for (const century of [1900, 2000]) {
    const year = century + yy;
    if (feb29 && !isLeapYear(year)) continue;
    const asDate = new Date(year, month - 1, day);
    if (asDate.getTime() > today.getTime()) continue;
    candidates.push(year);
  }
  base.valid = true;
  base.candidates = candidates;
  return base;
}

function segmentError(clean) {
  for (let i = 0; i < 13; i += 1) {
    const ch = clean[i];
    if (!/[0-9]/.test(ch)) {
      return (
        'Character "' + ch + '" at position ' + (i + 1) +
        ' is not a digit: a Nicaraguan cedula is 13 digits plus one control letter, written XXX-DDMMYY-SSSSC.'
      );
    }
  }
  const letter = clean[13];
  if (letter !== undefined && !/[A-Z]/.test(letter)) {
    return (
      'The last character "' + letter + '" is not a letter: a Nicaraguan cedula ends with one control letter, for example 001-010190-0001N.'
    );
  }
  return null;
}

function decodeSegments(digits13) {
  const municipality = digits13.slice(0, 3);
  return {
    municipality,
    municipalityZero: municipality === '000',
    birthDate: decodeBirthDate(digits13.slice(3, 9)),
    sequence: digits13.slice(9, 13),
  };
}

/* Compute the control letter for the 13 digits (without the
   letter), for example 0010101900001. Returns { letter,
   remainder, index, digits, cedula, municipality,
   municipalityZero, birthDate, sequence, warnings } or
   { error }. A bad birth date or municipality 000 still gets a
   computed letter, with the problem listed in warnings. */
export function computeControlLetter(input) {
  const clean = cleanNiCedula(input);
  if (!clean) {
    return { error: 'Enter the 13 digits without the control letter, for example 0010101900001.' };
  }
  if (clean.length !== 13) {
    return {
      error:
        'Enter exactly 13 digits to compute the control letter: you entered ' +
        clean.length + ' characters. A full cedula is 13 digits plus one control letter.',
    };
  }
  const bad = segmentError(clean);
  if (bad) return { error: bad };
  const { letter, remainder, index } = controlLetterFor(clean);
  const decoded = decodeSegments(clean);
  const warnings = [];
  if (decoded.municipalityZero) {
    warnings.push('Municipality code 000 is not a real municipality code.');
  }
  if (!decoded.birthDate.valid) warnings.push(decoded.birthDate.error);
  return {
    letter,
    remainder,
    index,
    digits: clean,
    cedula: formatNiCedula(clean + letter),
    ...decoded,
    warnings,
  };
}

/* Validate a full cedula: 13 digits plus one control letter,
   with or without hyphens or spaces, lowercase letter accepted.
   Verdict tiers in status: 'valid' (format, date and letter all
   pass), 'warning' (well formed but the letter mismatches the
   unofficial formula, or municipality code is 000), 'invalid'
   (bad format or impossible birth date). valid is true only for
   status 'valid'. A mismatch is a strong typo warning, not proof
   of a fake, because the CSE does not publish the formula. */
export function validateNiCedula(input, lang = 'en') {
  const clean = cleanNiCedula(input);
  if (!clean) {
    return { valid: false, status: 'invalid', error: 'Enter a Nicaraguan cedula, for example ' + SAMPLE_NI_CEDULAS[0] + '.' };
  }
  if (clean.length !== 14) {
    return {
      valid: false,
      status: 'invalid',
      formatted: clean,
      error:
        'A Nicaraguan cedula is 13 digits plus one control letter (XXX-DDMMYY-SSSSC): you entered ' +
        clean.length + ' characters.',
    };
  }
  const bad = segmentError(clean);
  if (bad) return { valid: false, status: 'invalid', formatted: clean, error: bad };
  const digits = clean.slice(0, 13);
  const letter = clean[13];
  const expected = controlLetterFor(digits);
  const decoded = decodeSegments(digits);
  const letterExcluded = !CEDULA_ALPHABET.includes(letter);
  const result = {
    valid: false,
    status: 'invalid',
    formatted: formatNiCedula(clean),
    cedula: formatNiCedula(clean),
    digits,
    letter,
    expectedLetter: expected.letter,
    remainder: expected.remainder,
    index: expected.index,
    letterMatch: letter === expected.letter,
    letterExcluded,
    ...decoded,
    warnings: [],
  };
  if (!decoded.birthDate.valid) {
    result.error = decoded.birthDate.error;
    return result;
  }
  if (!result.letterMatch) {
    result.status = 'warning';
    result.warnings.push(
      'Control letter mismatch: the letter is ' + letter +
      ' but the unofficial mod 23 formula expects ' + expected.letter +
      ' (' + digits + ' mod 23 = ' + expected.remainder + ').' +
      (letterExcluded
        ? ' The letter ' + letter + ' is not in the 23-letter alphabet (I, O and Z are excluded), so it can never be correct.'
        : '') +
      ' This is a strong typo warning, not proof the cedula is fake, because the CSE does not publish the formula.'
    );
  }
  if (decoded.municipalityZero) {
    result.status = 'warning';
    result.warnings.push('Municipality code 000 is not a real municipality code, so recheck the first three digits.');
  }
  if (result.status !== 'warning') {
    result.status = 'valid';
    result.valid = true;
  }
  return result;
}

/* Validate many cedulas, one per line, up to 100 lines. Returns
   { rows, validCount, warningCount, invalidCount, truncated }
   where each row is { input, ...validateNiCedula(input, lang) }
   (blank lines skipped). */
export function bulkValidateNiCedula(text, lang = 'en') {
  const lines = String(text == null ? '' : text)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const truncated = lines.length > 100;
  const rows = lines.slice(0, 100).map((line) => ({ input: line, ...validateNiCedula(line, lang) }));
  return {
    rows,
    validCount: rows.filter((r) => r.status === 'valid').length,
    warningCount: rows.filter((r) => r.status === 'warning').length,
    invalidCount: rows.filter((r) => r.status === 'invalid').length,
    truncated,
  };
}
