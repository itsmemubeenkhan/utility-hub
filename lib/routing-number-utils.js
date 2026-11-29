/* Pure ABA routing-number helpers (no DOM, so they run in both browser
   and node). A routing number is only ever checked for correct FORM
   here: the 3-7-1 weighted mod-10 checksum and the Federal Reserve
   district read from its first two digits. A pass means "correctly
   formed" only. It does NOT prove the number is assigned to a real
   bank or that an account exists, and no tool here ever looks up a
   bank name, because we ship no routing-number directory. About 1 in
   10 random 9-digit strings pass the check by luck, since any check
   digit has a 1 in 10 chance of matching. Routing numbers are STRINGS,
   never numbers: 021000021 keeps its leading zero. Spaces and hyphens
   are display only and are stripped before any check.

   The 3-7-1 rule: multiply the 1st, 4th and 7th digits by 3, the 2nd,
   5th and 8th by 7, and the 3rd, 6th and 9th by 1, then add. The
   total must be a multiple of 10. Worked example 123456780:
   3 + 14 + 3 + 12 + 35 + 6 + 21 + 56 + 0 = 150, which passes.

   First-two-digits decoder, per the ABA routing-symbol rules (12 CFR
   Part 229, Appendix A): 01 to 12 are the primary Federal Reserve
   districts (Boston through San Francisco), 21 to 32 are the same
   districts for thrift institutions (credit unions and savings
   banks), 61 to 72 are the same districts for electronic-transaction
   identifiers, and 80 is traveller's cheques. Any other first two
   digits are an unassigned range and are reported as such, never
   judged. The third digit names the Federal Reserve check-processing
   centre originally assigned, and the fourth digit is 0 when the bank
   sits in the Federal Reserve city itself; this tool reports the
   district only, because processing centres have since consolidated
   and the tool does not guess at them. */

export const WEIGHTS = [3, 7, 1];

export const FED_DISTRICTS = {
  '01': 'Boston',
  '02': 'New York',
  '03': 'Philadelphia',
  '04': 'Cleveland',
  '05': 'Richmond',
  '06': 'Atlanta',
  '07': 'Chicago',
  '08': 'St. Louis',
  '09': 'Minneapolis',
  10: 'Kansas City',
  11: 'Dallas',
  12: 'San Francisco',
};

export const SAMPLE_A = '021000021';
export const SAMPLE_B = '091000019';
export const SAMPLE_EXAMPLE = '123456780';
export const SAMPLE_BULK =
  '021000021\n091000019\n123456780\n021000022\n091000018';

/* Strip spaces and hyphens, the only separators a typed routing
   number ever carries. Anything else stays and is caught as illegal. */
export function cleanRoutingNumber(raw) {
  return String(raw ?? '').replace(/[\s-]/g, '');
}

/* Decode the first two digits. Returns { prefix, kind, district,
   label } where kind is one of 'federal-reserve', 'thrift',
   'electronic', 'travellers-cheques' or 'unassigned'. The district
   is the Federal Reserve Bank city, or null for traveller's cheques
   and unassigned ranges. */
export function decodePrefix(cleaned) {
  const digits = cleanRoutingNumber(cleaned);
  const prefix = digits.slice(0, 2);
  if (prefix.length < 2) return { prefix, kind: 'unassigned', district: null, label: null };
  const n = Number(prefix);
  if (n >= 1 && n <= 12) {
    const district = FED_DISTRICTS[prefix];
    return { prefix, kind: 'federal-reserve', district, label: district };
  }
  if (n >= 21 && n <= 32) {
    const base = String(n - 20).padStart(2, '0');
    const district = FED_DISTRICTS[base];
    return { prefix, kind: 'thrift', district, label: district };
  }
  if (n >= 61 && n <= 72) {
    const base = String(n - 60).padStart(2, '0');
    const district = FED_DISTRICTS[base];
    return { prefix, kind: 'electronic', district, label: district };
  }
  if (n === 80) {
    return { prefix, kind: 'travellers-cheques', district: null, label: null };
  }
  return { prefix, kind: 'unassigned', district: null, label: null };
}

/* The 3-7-1 working, step by step, left to right: each digit times
   its weight 3, 7 or 1. Returns { steps, sum, valid } where each
   step is { position, digit, weight, product }. A number passes when
   the weighted sum is a multiple of 10. */
export function abaSteps(cleaned) {
  const digits = cleanRoutingNumber(cleaned);
  const steps = [];
  let sum = 0;
  for (let i = 0; i < digits.length; i += 1) {
    const digit = Number(digits[i]);
    const weight = WEIGHTS[i % 3];
    const product = digit * weight;
    steps.push({ position: i + 1, digit, weight, product });
    sum += product;
  }
  return { steps, sum, valid: digits.length > 0 && sum % 10 === 0 };
}

/* The check digit that would make the given 8 leading digits pass
   the 3-7-1 rule. Returns '0' to '9', or null when the input is not
   exactly 8 digits. */
export function computeCheckDigit(firstEight) {
  const s = cleanRoutingNumber(firstEight);
  if (!s || s.length !== 8 || /[^0-9]/.test(s)) return null;
  const probe = abaSteps(s + '0');
  return String((10 - (probe.sum % 10)) % 10);
}

/* Validate one routing number string. Returns an object with:
   raw, cleaned, digits (count), valid (bool), reason (null when valid,
   else one of 'empty', 'illegal-character', 'too-short', 'too-long',
   'check-digit-fail'), prefix (decoded first two digits), aba
   ({ steps, sum, valid }) and expectedCheck (the digit that would
   make the number pass, for check-digit-fail only). A number is
   valid only when it has exactly 9 digits and the 3-7-1 sum is a
   multiple of 10. */
export function validateRouting(raw) {
  const cleaned = cleanRoutingNumber(raw);
  const base = {
    raw: String(raw ?? ''),
    cleaned,
    digits: cleaned.length,
    valid: false,
    reason: null,
    prefix: decodePrefix(cleaned),
    aba: null,
    expectedCheck: null,
  };
  if (!cleaned) return { ...base, reason: 'empty' };
  if (/[^0-9]/.test(cleaned)) return { ...base, reason: 'illegal-character' };
  if (cleaned.length < 9) return { ...base, reason: 'too-short' };
  if (cleaned.length > 9) return { ...base, reason: 'too-long' };
  const aba = abaSteps(cleaned);
  const filled = { ...base, aba };
  if (!aba.valid) {
    return { ...filled, reason: 'check-digit-fail', expectedCheck: computeCheckDigit(cleaned.slice(0, 8)) };
  }
  return { ...filled, valid: true };
}

/* Validate a bulk paste: one routing number per line, up to 100
   lines. Returns { results, total, valid, invalid }. */
export function validateBulk(text) {
  const lines = String(text ?? '')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
    .slice(0, 100);
  const results = lines.map((line) => ({ line, ...validateRouting(line) }));
  return {
    results,
    total: results.length,
    valid: results.filter((r) => r.valid).length,
    invalid: results.filter((r) => !r.valid).length,
  };
}
