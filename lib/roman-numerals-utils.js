/* Pure Roman numeral helpers (no DOM, so they run in both browser and
   node). The system uses seven symbols (I=1, V=5, X=10, L=50, C=100,
   D=500, M=1000) plus six subtractive pairs (IV=4, IX=9, XL=40,
   XC=90, CD=400, CM=900), and covers 1 to 3999: there is no symbol
   above M and no zero. Encoding is greedy from the largest pair down.
   Decoding reads right to left, subtracting a symbol when it is
   smaller than the one to its right, then the result is re-encoded
   and compared with the input: any mismatch means the input was not
   the canonical form, and the canonical form is returned as the
   suggestion (IIII -> IV, VV -> X, IC -> XCIX, VX -> V).
   Verified (node, 2026-12-03):
     1994 -> MCMXCIV, 2026 -> MMXXVI, 3999 -> MMMCMXCIX
     MCMXCIV -> 1994, mcmxciv -> 1994
     IIII rejected, suggestion IV; VV rejected, suggestion X
     breakdown(1994) = M/1000, CM/900, XC/90, IV/4
     date 30/11/2026 -> XXX.XI.MMXXVI */

export const ROMAN_SYMBOLS = [
  { symbol: 'I', value: 1 },
  { symbol: 'V', value: 5 },
  { symbol: 'X', value: 10 },
  { symbol: 'L', value: 50 },
  { symbol: 'C', value: 100 },
  { symbol: 'D', value: 500 },
  { symbol: 'M', value: 1000 },
];

const PAIRS = [
  [1000, 'M'],
  [900, 'CM'],
  [500, 'D'],
  [400, 'CD'],
  [100, 'C'],
  [90, 'XC'],
  [50, 'L'],
  [40, 'XL'],
  [10, 'X'],
  [9, 'IX'],
  [5, 'V'],
  [4, 'IV'],
  [1, 'I'],
];

const VALUE_OF = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };

export const ROMAN_MIN = 1;
export const ROMAN_MAX = 3999;

export const SAMPLE_NUMBERS = [4, 9, 40, 99, 444, 1776, 1994, 2026, 3999];

/* Greedy encode. Returns the numeral string, or null outside 1-3999. */
export function toRoman(n) {
  if (!Number.isInteger(n) || n < ROMAN_MIN || n > ROMAN_MAX) return null;
  let rest = n;
  let out = '';
  for (const [value, symbol] of PAIRS) {
    while (rest >= value) {
      out += symbol;
      rest -= value;
    }
  }
  return out;
}

/* The greedy pairs used for a number, in order, for the breakdown view. */
export function breakdown(n) {
  if (!Number.isInteger(n) || n < ROMAN_MIN || n > ROMAN_MAX) return [];
  let rest = n;
  const parts = [];
  for (const [value, symbol] of PAIRS) {
    while (rest >= value) {
      parts.push({ symbol, value });
      rest -= value;
    }
  }
  return parts;
}

/* Strict decode. Returns { value } on success, or
   { error, suggestion } where suggestion is the canonical form when
   one exists, else null. Lowercase input is accepted and normalized. */
export function fromRoman(input) {
  const raw = String(input == null ? '' : input).trim().toUpperCase();
  if (!raw) {
    return { error: 'Enter a Roman numeral, for example MCMXCIV.', suggestion: null };
  }
  if (/[^IVXLCDM]/.test(raw)) {
    return { error: 'Only the letters I, V, X, L, C, D and M are Roman numerals.', suggestion: null };
  }
  let total = 0;
  let prev = 0;
  for (let i = raw.length - 1; i >= 0; i -= 1) {
    const v = VALUE_OF[raw[i]];
    if (v < prev) total -= v;
    else total += v;
    prev = v;
  }
  if (total < ROMAN_MIN || total > ROMAN_MAX) {
    return { error: 'Roman numerals in this tool cover 1 to 3999.', suggestion: null };
  }
  const canonical = toRoman(total);
  if (canonical !== raw) {
    return {
      error: raw + ' is not the standard form. Did you mean ' + canonical + '?',
      suggestion: canonical,
    };
  }
  return { value: total };
}

/* A calendar date as a dotted Roman date, for example 30/11/2026
   becomes XXX.XI.MMXXVI. Returns { roman } or { error }. */
export function toRomanDate(day, month, year) {
  const d = Number(day);
  const m = Number(month);
  const y = Number(year);
  if (!Number.isInteger(d) || !Number.isInteger(m) || !Number.isInteger(y)) {
    return { error: 'Enter a day, a month and a year, all as numbers.' };
  }
  if (m < 1 || m > 12) {
    return { error: 'The month must be between 1 and 12.' };
  }
  if (y < ROMAN_MIN || y > ROMAN_MAX) {
    return { error: 'The year must be between 1 and 3999.' };
  }
  const probe = new Date(y, m - 1, d);
  if (probe.getFullYear() !== y || probe.getMonth() !== m - 1 || probe.getDate() !== d) {
    return { error: 'That date does not exist on the calendar.' };
  }
  return { roman: toRoman(d) + '.' + toRoman(m) + '.' + toRoman(y) };
}
