import assert from 'node:assert/strict';
import {
  SAMPLE_VE_RIFS,
  RIF_LETTER_VALUES,
  RIF_WEIGHTS,
  cleanVeRif,
  holderKind,
  checkDigitFromSum,
  weightedSteps,
  weightedSum,
  computeCheckDigit,
  validateVeRif,
  bulkValidateVeRif,
} from '/home/hatch/workspace/utility-hub/lib/ve-rif-utils.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

t('letter values: V=4 E=8 J=12 C=12 P=16 G=20', () => {
  assert.deepEqual(RIF_LETTER_VALUES, { V: 4, E: 8, J: 12, C: 12, P: 16, G: 20 });
});

t('weights are 3,2,7,6,5,4,3,2', () => {
  assert.deepEqual(RIF_WEIGHTS, [3, 2, 7, 6, 5, 4, 3, 2]);
});

t('check rule: 11 - r when r > 1, else 0', () => {
  assert.deepEqual(checkDigitFromSum(184), { digit: 3, raw: 3, remainder: 8 });
  assert.deepEqual(checkDigitFromSum(83), { digit: 5, raw: 5, remainder: 6 });
  assert.deepEqual(checkDigitFromSum(11), { digit: 0, raw: 11, remainder: 0 });
  assert.deepEqual(checkDigitFromSum(23), { digit: 0, raw: 10, remainder: 1 });
  assert.deepEqual(checkDigitFromSum(22), { digit: 0, raw: 11, remainder: 0 });
  assert.deepEqual(checkDigitFromSum(12), { digit: 0, raw: 10, remainder: 1 });
});

t('holderKind decodes all six letters, rejects others', () => {
  assert.equal(holderKind('V'), 'venezuelan');
  assert.equal(holderKind('E'), 'foreign');
  assert.equal(holderKind('J'), 'company');
  assert.equal(holderKind('C'), 'commune');
  assert.equal(holderKind('P'), 'passport');
  assert.equal(holderKind('G'), 'government');
  assert.equal(holderKind('A'), null);
  assert.equal(holderKind('X'), null);
  assert.equal(holderKind('1'), null);
});

t('verified J-30468971-3: letter 12 + digits 172 = 184, r 8, digit 3', () => {
  const r = validateVeRif('J-30468971-3');
  assert.equal(r.valid, true);
  assert.equal(r.letter, 'J');
  assert.equal(r.letterValue, 12);
  assert.equal(r.body, '30468971');
  assert.equal(r.digitSum, 172);
  assert.equal(r.sum, 184);
  assert.equal(r.remainder, 8);
  assert.equal(r.rawDigit, 3);
  assert.equal(r.expectedCheckDigit, 3);
  assert.equal(r.checkDigit, 3);
  assert.equal(r.rif, 'J-30468971-3');
  assert.equal(r.holderKind, 'company');
});

t('verified J-07013380-5: letter 12 + digits 71 = 83, r 6, digit 5', () => {
  const r = validateVeRif('J-07013380-5');
  assert.equal(r.valid, true);
  assert.equal(r.digitSum, 71);
  assert.equal(r.sum, 83);
  assert.equal(r.remainder, 6);
  assert.equal(r.rawDigit, 5);
  assert.equal(r.expectedCheckDigit, 5);
  assert.equal(r.checkDigit, 5);
  assert.equal(r.holderKind, 'company');
});

t('invalid J-30468971-4: expected 3, got 4', () => {
  const r = validateVeRif('J-30468971-4');
  assert.equal(r.valid, false);
  assert.equal(r.sum, 184);
  assert.equal(r.remainder, 8);
  assert.equal(r.expectedCheckDigit, 3);
  assert.equal(r.checkDigit, 4);
  assert.ok(r.error.includes('3'));
});

t('invalid J-07013380-6: expected 5, got 6', () => {
  const r = validateVeRif('J-07013380-6');
  assert.equal(r.valid, false);
  assert.equal(r.expectedCheckDigit, 5);
  assert.equal(r.checkDigit, 6);
});

/* Constructed r == 0 edge: V-10000002. Letter V = 4. Digits
   1,0,0,0,0,0,0,2 x weights 3,2,7,6,5,4,3,2 = 3+0+0+0+0+0+0+4
   = 7. Sum = 4 + 7 = 11. 11 mod 11 = 0, so check digit 0. */
t('r == 0 edge: V-10000002 computes check digit 0 (sum 11)', () => {
  const c = computeCheckDigit('V-10000002');
  assert.equal(c.error, undefined);
  assert.equal(c.letterValue, 4);
  assert.equal(c.digitSum, 7);
  assert.equal(c.sum, 11);
  assert.equal(c.remainder, 0);
  assert.equal(c.rawDigit, 11);
  assert.equal(c.checkDigit, 0);
  assert.equal(c.rif, 'V-10000002-0');
  assert.equal(validateVeRif('V-10000002-0').valid, true);
  assert.equal(validateVeRif('V-10000002-0').holderKind, 'venezuelan');
});

/* Constructed r == 1 edge: V-10000008. Letter V = 4. Digits
   1,0,0,0,0,0,0,8 x weights 3,2,7,6,5,4,3,2 = 3+0+0+0+0+0+0+16
   = 19. Sum = 4 + 19 = 23. 23 mod 11 = 1, so check digit 0. */
t('r == 1 edge: V-10000008 computes check digit 0 (sum 23)', () => {
  const c = computeCheckDigit('V-10000008');
  assert.equal(c.error, undefined);
  assert.equal(c.letterValue, 4);
  assert.equal(c.digitSum, 19);
  assert.equal(c.sum, 23);
  assert.equal(c.remainder, 1);
  assert.equal(c.rawDigit, 10);
  assert.equal(c.checkDigit, 0);
  assert.equal(c.rif, 'V-10000008-0');
  assert.equal(validateVeRif('V-10000008-0').valid, true);
});

t('every letter value flows into the sum (digits 12345678, digit sum 138)', () => {
  /* 1x3+2x2+3x7+4x6+5x5+6x4+7x3+8x2 = 3+4+21+24+25+24+21+16 = 138 */
  assert.equal(computeCheckDigit('V12345678').sum, 142); /* 138+4, r 10, digit 1 */
  assert.equal(computeCheckDigit('V12345678').checkDigit, 1);
  assert.equal(computeCheckDigit('E12345678').sum, 146); /* 138+8, r 3, digit 8 */
  assert.equal(computeCheckDigit('E12345678').checkDigit, 8);
  assert.equal(computeCheckDigit('J12345678').sum, 150); /* 138+12, r 7, digit 4 */
  assert.equal(computeCheckDigit('J12345678').checkDigit, 4);
  assert.equal(computeCheckDigit('C12345678').sum, 150); /* C shares J value 12 */
  assert.equal(computeCheckDigit('C12345678').checkDigit, 4);
  assert.equal(computeCheckDigit('P12345678').sum, 154); /* 138+16, r 0, digit 0 */
  assert.equal(computeCheckDigit('P12345678').checkDigit, 0);
  assert.equal(computeCheckDigit('G12345678').sum, 158); /* 138+20, r 4, digit 7 */
  assert.equal(computeCheckDigit('G12345678').checkDigit, 7);
});

t('spaces, hyphens and lower case accepted', () => {
  assert.equal(validateVeRif('j-30468971-3').valid, true);
  assert.equal(validateVeRif('J304689713').valid, true);
  assert.equal(validateVeRif(' j 30468971 3 ').valid, true);
  assert.equal(validateVeRif('j070133805').rif, 'J-07013380-5');
});

t('bad letter rejected with the valid set named', () => {
  const r = validateVeRif('A-30468971-3');
  assert.equal(r.valid, false);
  assert.ok(r.error.includes('"A"'));
  assert.ok(r.error.includes('V, E, J, C, P or G'));
  assert.equal(validateVeRif('X-12345678-0').valid, false);
});

t('missing letter rejected', () => {
  assert.equal(validateVeRif('304689713').valid, false);
  assert.equal(validateVeRif('').valid, false);
  assert.equal(validateVeRif('   ').valid, false);
});

t('letter plus 8 digits in validate mode points to check-digit mode', () => {
  const r = validateVeRif('J-30468971');
  assert.equal(r.valid, false);
  assert.ok(r.error.includes('check-digit mode'));
  assert.equal(r.holderKind, 'company');
});

t('wrong length rejected with exact count', () => {
  assert.equal(validateVeRif('J-3046897134').valid, false);
  assert.equal(validateVeRif('J-123').valid, false);
  assert.ok(validateVeRif('J-123').error.includes('3 characters'));
});

t('non-digit rejected with character and position', () => {
  const r = validateVeRif('J-3046897A-3');
  assert.equal(r.valid, false);
  assert.ok(r.error.includes('"A"'));
  assert.ok(r.error.includes('position 9'));
});

t('computeCheckDigit: letter plus 8 digits in, full RIF out', () => {
  const c = computeCheckDigit('J-30468971');
  assert.equal(c.error, undefined);
  assert.equal(c.checkDigit, 3);
  assert.equal(c.sum, 184);
  assert.equal(c.remainder, 8);
  assert.equal(c.rif, 'J-30468971-3');
  assert.equal(computeCheckDigit('J07013380').rif, 'J-07013380-5');
  assert.equal(computeCheckDigit('j 30468971').checkDigit, 3);
});

t('computeCheckDigit: bad inputs rejected', () => {
  assert.equal(computeCheckDigit('').checkDigit, undefined);
  assert.equal(computeCheckDigit('J-123').checkDigit, undefined);
  assert.equal(computeCheckDigit('J-304689713').checkDigit, undefined);
  assert.equal(computeCheckDigit('30468971').checkDigit, undefined);
  assert.ok(computeCheckDigit('A-30468971').error.includes('"A"'));
  const c = computeCheckDigit('J-3046897A');
  assert.equal(c.checkDigit, undefined);
  assert.ok(c.error.includes('position 9'));
});

t('weightedSteps: steps of J-30468971 in reading order, running sum from letter value', () => {
  const steps = weightedSteps('J', '30468971');
  assert.equal(steps.length, 8);
  assert.deepEqual(steps[0], { position: 1, digit: 3, weight: 3, product: 9, runningSum: 21 });
  assert.deepEqual(steps[1], { position: 2, digit: 0, weight: 2, product: 0, runningSum: 21 });
  assert.deepEqual(steps[7], { position: 8, digit: 1, weight: 2, product: 2, runningSum: 184 });
  assert.equal(steps.reduce((_, s) => s.runningSum, 0), 184);
});

t('weightedSum matches validateVeRif sum', () => {
  assert.equal(weightedSum('J', '30468971'), 184);
  assert.equal(weightedSum('J', '07013380'), 83);
  assert.equal(weightedSum('V', '10000002'), 11);
  assert.equal(weightedSum('V', '10000008'), 23);
});

t('cleanVeRif strips separators and uppercases', () => {
  assert.equal(cleanVeRif(' j-30468971-3 '), 'J304689713');
  assert.equal(cleanVeRif(''), '');
  assert.equal(cleanVeRif(null), '');
});

t('sample RIFs are the two verified vectors and both valid', () => {
  assert.deepEqual(SAMPLE_VE_RIFS, ['J-30468971-3', 'J-07013380-5']);
  for (const s of SAMPLE_VE_RIFS) assert.equal(validateVeRif(s).valid, true);
});

t('bulk: mixed lines with counts', () => {
  const out = bulkValidateVeRif('J-30468971-3\nJ-30468971-4\n\nj070133805');
  assert.equal(out.rows.length, 3);
  assert.equal(out.validCount, 2);
  assert.equal(out.invalidCount, 1);
  assert.equal(out.truncated, false);
  assert.equal(out.rows[0].valid, true);
  assert.equal(out.rows[1].valid, false);
  assert.equal(out.rows[1].expectedCheckDigit, 3);
  assert.equal(out.rows[1].holderKind, 'company');
});

t('bulk: over 100 lines truncated to 100', () => {
  const text = Array.from({ length: 105 }, () => 'J-30468971-3').join('\n');
  const out = bulkValidateVeRif(text);
  assert.equal(out.rows.length, 100);
  assert.equal(out.truncated, true);
  assert.equal(out.validCount, 100);
});

t('bulk: empty input gives no rows', () => {
  const out = bulkValidateVeRif('');
  assert.equal(out.rows.length, 0);
  assert.equal(out.validCount, 0);
  assert.equal(out.invalidCount, 0);
});

console.log('ve-rif-utils: ' + n + ' assertions passed');
