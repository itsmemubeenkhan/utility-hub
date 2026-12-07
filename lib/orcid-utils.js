/* Pure ORCID iD / ISNI helpers (no DOM, so they run in both browser
   and node). An ORCID iD is a 16-character researcher identifier:
   15 digits plus a check character, written in groups of 4 with
   hyphens (0000-0002-1825-0097). An ISNI (International Standard
   Name Identifier) is a 16-character identifier for public
   identities of parties (authors, performers, publishers), written
   in groups of 4 with spaces. Both use the SAME check character:
   ISO 7064 MOD 11-2. Total starts at 0; for each of the first 15
   digits, total = (total + digit) * 2. Check = (12 - (total mod 11))
   mod 11; a value of 10 is written as the letter X.
   A valid check character proves the iD is correctly formed only,
   never that it is registered to a real researcher: only the ORCID
   registry (orcid.org) confirms registration. An ORCID iD is
   personal data, so only check one you are entitled to handle.
   Verified (node, 2026-12-07):
     0000-0002-1825-0097 -> total 1314, rem 5, check 7
     0000-0002-1694-233X -> total 1410, rem 2, check X
     0000-0001-5109-3700 -> total 1156, rem 1, check 0
     0000-0002-1825-0079 -> total 1310, rem 1, expected 0, got 9 (invalid)
     ISNI 0000 0001 2145 8086 -> total 864, rem 6, check 6
     ISNI 0000 0001 2345 6789 -> total 1004, rem 3, check 9 */

export const SAMPLE_ORCIDS = [
  '0000-0002-1825-0097',
  '0000-0002-1694-233X',
  '0000-0001-5109-3700',
];

export const SAMPLE_ISNIS = [
  '0000 0001 2145 8086',
  '0000 0001 2103 4822',
  '0000 0001 2345 6789',
];

/* Strip an orcid.org URL prefix (with or without scheme), then
   strip spaces and hyphens, the separators people paste with, and
   uppercase, since a trailing x is the same check character as X. */
export function cleanOrcid(input) {
  return String(input == null ? '' : input)
    .trim()
    .replace(/^(?:https?:\/\/)?(?:www\.)?orcid\.org\//i, '')
    .replace(/[\s-]/g, '')
    .toUpperCase();
}

/* Group a 16-character iD for display: ORCID uses hyphens
   (0000-0002-1825-0097), ISNI uses spaces (0000 0001 2145 8086). */
export function formatId(clean16, mode = 'orcid') {
  const sep = mode === 'isni' ? ' ' : '-';
  return (
    clean16.slice(0, 4) + sep + clean16.slice(4, 8) + sep + clean16.slice(8, 12) + sep + clean16.slice(12, 16)
  );
}

export function orcidProfileUrl(clean16) {
  return 'https://orcid.org/' + formatId(clean16, 'orcid');
}

/* Check character from a running total: (12 - (total mod 11)) mod 11,
   with 10 written as X. */
export function checkCharFromTotal(total) {
  const value = (12 - (total % 11)) % 11;
  return value === 10 ? 'X' : String(value);
}

/* One step per digit: { position, digit, before, after }, where
   before is the running total before this digit and after is
   (before + digit) * 2. */
export function runningSteps(prefix15) {
  const steps = [];
  let total = 0;
  for (let i = 0; i < 15; i += 1) {
    const digit = Number(prefix15[i]);
    const before = total;
    total = (total + digit) * 2;
    steps.push({ position: i + 1, digit, before, after: total });
  }
  return steps;
}

export function runningTotal(prefix15) {
  return runningSteps(prefix15).reduce((_, s) => s.after, 0);
}

/* Compute the check character for a 15-digit prefix.
   Returns { checkChar, total, remainder, steps, prefix }
   or { error }. */
export function computeCheckChar(prefix) {
  const clean = cleanOrcid(prefix);
  if (!clean) return { error: 'Enter the iD without its check character: the first 15 digits.' };
  if (clean.length !== 15) {
    return { error: 'Enter 15 digits to compute the check character: you entered ' + clean.length + ' characters.' };
  }
  for (let i = 0; i < clean.length; i += 1) {
    const ch = clean[i];
    if (!/[0-9]/.test(ch)) {
      return { error: 'Character "' + ch + '" at position ' + (i + 1) + ' is not a digit: the first 15 characters must be digits 0 to 9.' };
    }
  }
  const steps = runningSteps(clean);
  const total = steps[14].after;
  const remainder = total % 11;
  return { checkChar: checkCharFromTotal(total), total, remainder, steps, prefix: clean };
}

/* Validate a full 16-character ORCID iD or ISNI. Returns a result
   object: { valid, id, mode, formatted, digits15, checkChar,
   expectedCheckChar, total, remainder, steps, profileUrl } on a
   well-formed input, or { valid: false, error, ... } with whatever
   fields could still be decoded (the expected check character is
   included when the prefix parses, so a wrong check character never
   hides the working). */
export function validateOrcid(input, mode = 'orcid', lang = 'en') {
  const label = mode === 'isni' ? 'ISNI' : 'ORCID iD';
  const clean = cleanOrcid(input);
  if (!clean) {
    return { valid: false, error: 'Enter a 16-character ' + label + ', for example ' + SAMPLE_ORCIDS[0] + '.' };
  }
  if (clean.length !== 16) {
    if (clean.length === 15) {
      return {
        valid: false,
        error:
          'That is 15 characters: the ' + label + ' is missing its check character. Switch to check-digit mode to compute it.',
      };
    }
    return {
      valid: false,
      error: 'An ' + label + ' has 16 characters: you entered ' + clean.length + '.',
    };
  }
  const digits15 = clean.slice(0, 15);
  for (let i = 0; i < 15; i += 1) {
    const ch = clean[i];
    if (!/[0-9]/.test(ch)) {
      return {
        valid: false,
        error:
          'Character "' +
          ch +
          '" at position ' +
          (i + 1) +
          ' is not a digit: the first 15 characters of an ' +
          label +
          ' must be digits 0 to 9.',
      };
    }
  }
  const checkChar = clean[15];
  if (!/[0-9X]/.test(checkChar)) {
    return {
      valid: false,
      error: 'The last character must be a digit or the letter X (the check character).',
    };
  }
  const computed = computeCheckChar(digits15);
  const formatted = formatId(clean, mode);
  const result = {
    valid: computed.checkChar === checkChar,
    id: clean,
    mode,
    formatted,
    digits15,
    checkChar,
    expectedCheckChar: computed.checkChar,
    total: computed.total,
    remainder: computed.remainder,
    steps: computed.steps,
  };
  if (mode === 'orcid') {
    result.profileUrl = orcidProfileUrl(clean);
  }
  if (!result.valid) {
    result.error =
      'Check character mismatch: the last character is ' +
      checkChar +
      ' but the running total ' +
      computed.total +
      ' (remainder ' +
      computed.remainder +
      ' when divided by 11) needs ' +
      computed.checkChar +
      '.';
  }
  return result;
}

/* Validate many iDs, one per line, up to 100 lines.
   Returns { rows, validCount, invalidCount, truncated } where each
   row is { input, ...validateOrcid(input, mode, lang) } (blank lines
   skipped). */
export function bulkValidateOrcid(text, mode = 'orcid', lang = 'en') {
  const lines = String(text == null ? '' : text)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const truncated = lines.length > 100;
  const rows = lines.slice(0, 100).map((line) => ({ input: line, ...validateOrcid(line, mode, lang) }));
  return {
    rows,
    validCount: rows.filter((r) => r.valid).length,
    invalidCount: rows.filter((r) => !r.valid).length,
    truncated,
  };
}
