import assert from 'node:assert/strict';
import {
  SAMPLE_GT_NITS,
  SAMPLE_INVALID_GT_NIT,
  cleanGtNit,
  isConsumidorFinal,
  formatGtNit,
  checkCharFromSum,
  weightedSteps,
  weightedSum,
  computeCheckChar,
  validateGtNit,
  bulkValidateGtNit,
} from '/home/hatch/workspace/utility-hub/lib/gt-nit-utils.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

t('check rule: (11 - (sum mod 11)) mod 11, 10 written K, 0 written 0', () => {
  assert.deepEqual(checkCharFromSum(78), { char: 'K', value: 10, remainder: 1 });
  assert.deepEqual(checkCharFromSum(166), { char: 'K', value: 10, remainder: 1 });
  assert.deepEqual(checkCharFromSum(112), { char: '9', value: 9, remainder: 2 });
  assert.deepEqual(checkCharFromSum(8), { char: '3', value: 3, remainder: 8 });
  assert.deepEqual(checkCharFromSum(77), { char: '0', value: 0, remainder: 0 });
});

t('clean strips spaces, hyphens, dots, slash and uppercases k', () => {
  assert.equal(cleanGtNit('123465-K'), '123465K');
  assert.equal(cleanGtNit('123465-k'), '123465K');
  assert.equal(cleanGtNit('123.465.K'), '123465K');
  assert.equal(cleanGtNit(' 1234567 9 '), '12345679');
  assert.equal(cleanGtNit('C/F'), 'CF');
  assert.equal(cleanGtNit('c/f'), 'CF');
  assert.equal(cleanGtNit(null), '');
});

t('format canonical form and CF', () => {
  assert.equal(formatGtNit('123465K'), '123465-K');
  assert.equal(formatGtNit('12345679'), '1234567-9');
  assert.equal(formatGtNit('CF'), 'CF');
});

t('verified 123465-K: sum 78, remainder 1, check K', () => {
  const r = validateGtNit('123465-K');
  assert.equal(r.valid, true);
  assert.equal(r.nit, '123465-K');
  assert.equal(r.body, '123465');
  assert.equal(r.sum, 78);
  assert.equal(r.remainder, 1);
  assert.equal(r.expectedCheckChar, 'K');
  assert.equal(r.checkChar, 'K');
  assert.equal(r.steps.length, 6);
  assert.equal(r.steps[5].runningSum, 78);
});

t('verified 576937-K: sum 166, check K', () => {
  const r = validateGtNit('576937-K');
  assert.equal(r.valid, true);
  assert.equal(r.sum, 166);
  assert.equal(r.expectedCheckChar, 'K');
});

t('verified 1234567-9: sum 112, check 9', () => {
  const r = validateGtNit('1234567-9');
  assert.equal(r.valid, true);
  assert.equal(r.sum, 112);
  assert.equal(r.expectedCheckChar, '9');
});

t('verified 1000000-3: sum 8, check 3', () => {
  const r = validateGtNit('1000000-3');
  assert.equal(r.valid, true);
  assert.equal(r.sum, 8);
  assert.equal(r.expectedCheckChar, '3');
});

t('check character 0 example: 123456-0, sum 77', () => {
  const r = validateGtNit('123456-0');
  assert.equal(r.valid, true);
  assert.equal(r.sum, 77);
  assert.equal(r.remainder, 0);
  assert.equal(r.expectedCheckChar, '0');
});

t('formatted variants and lowercase k validate the same', () => {
  for (const v of ['123465K', '123465-k', '123 465 K', '123.465.K', '123465 k']) {
    assert.equal(validateGtNit(v).valid, true, v);
    assert.equal(validateGtNit(v).nit, '123465-K', v);
  }
});

t('samples are valid, invalid sample is invalid with expected K', () => {
  for (const s of SAMPLE_GT_NITS) assert.equal(validateGtNit(s).valid, true, s);
  const bad = validateGtNit(SAMPLE_INVALID_GT_NIT);
  assert.equal(bad.valid, false);
  assert.equal(bad.expectedCheckChar, 'K');
});

t('wrong check character 123465-9 reports expected K and keeps working', () => {
  const r = validateGtNit('123465-9');
  assert.equal(r.valid, false);
  assert.equal(r.expectedCheckChar, 'K');
  assert.equal(r.sum, 78);
  assert.ok(r.error.includes('Check character mismatch'));
  assert.equal(r.steps.length, 6);
});

t('CF and C/F are valid special Consumidor Final, flagged distinctly', () => {
  for (const v of ['CF', 'C/F', 'cf', 'c/f', ' C/F ']) {
    const r = validateGtNit(v);
    assert.equal(r.valid, true, v);
    assert.equal(r.special, 'CF', v);
    assert.equal(r.isConsumidorFinal, true, v);
    assert.equal(r.nit, 'CF', v);
    assert.equal(isConsumidorFinal(v), true, v);
  }
  assert.equal(isConsumidorFinal('123465-K'), false);
});

t('K inside the body is rejected', () => {
  const r = validateGtNit('123K65-9');
  assert.equal(r.valid, false);
  assert.ok(r.error.includes('"K"'));
});

t('letters other than final K rejected', () => {
  assert.equal(validateGtNit('123465-A').valid, false);
  assert.ok(validateGtNit('123465-A').error.includes('check character'));
  assert.equal(validateGtNit('abcdefghij').valid, false);
});

t('wrong length rejected: 1 char and over 13 chars', () => {
  assert.equal(validateGtNit('5').valid, false);
  assert.ok(validateGtNit('5').error.includes('2 to 13'));
  assert.ok(validateGtNit('12345678901234').error.includes('2 to 13'));
  assert.ok(validateGtNit('12345678901234').error.includes('CUI'));
});

t('body length bounds: 1-digit and 12-digit bodies work', () => {
  const one = computeCheckChar('5');
  assert.equal(one.nit, '5-1');
  assert.equal(validateGtNit('5-1').valid, true);
  const twelve = computeCheckChar('123456789012');
  assert.equal(twelve.body.length, 12);
  assert.equal(validateGtNit(twelve.nit).valid, true);
});

t('empty input rejected', () => {
  assert.equal(validateGtNit('').valid, false);
  assert.equal(validateGtNit(null).valid, false);
});

t('weightedSteps weights run 2,3,4 from right to left', () => {
  const steps = weightedSteps('123465');
  assert.equal(steps.length, 6);
  assert.deepEqual(steps[0], { position: 1, digit: 1, weight: 7, product: 7, runningSum: 7 });
  assert.deepEqual(steps[5], { position: 6, digit: 5, weight: 2, product: 10, runningSum: 78 });
  assert.equal(weightedSum('123465'), 78);
  assert.equal(weightedSum('1234567'), 112);
});

t('compute missing check character from body', () => {
  const c = computeCheckChar('123465');
  assert.equal(c.checkChar, 'K');
  assert.equal(c.nit, '123465-K');
  assert.equal(c.sum, 78);
  assert.equal(computeCheckChar('576937').nit, '576937-K');
  assert.equal(computeCheckChar('1234567').nit, '1234567-9');
  assert.equal(computeCheckChar('1000000').nit, '1000000-3');
  assert.equal(computeCheckChar('123456').nit, '123456-0');
  assert.equal(computeCheckChar('123.465').nit, '123465-K');
});

t('compute rejects CF, K in body, overlong body and empty', () => {
  assert.ok(computeCheckChar('CF').error.includes('Consumidor Final'));
  assert.ok(computeCheckChar('C/F').error.includes('Consumidor Final'));
  assert.ok(computeCheckChar('123K65').error.includes('"K"'));
  assert.ok(computeCheckChar('1234567890123').error.includes('1 to 12'));
  assert.ok(computeCheckChar('').error.includes('1 to 12'));
});

t('bulk: mixed rows with verdicts, expected chars and CF flag', () => {
  const out = bulkValidateGtNit('123465-K\n123465-9\n576937-K\n\nCF\n1234567-9');
  assert.equal(out.rows.length, 5);
  assert.equal(out.validCount, 4);
  assert.equal(out.invalidCount, 1);
  assert.equal(out.truncated, false);
  assert.equal(out.rows[1].expectedCheckChar, 'K');
  assert.equal(out.rows[3].isConsumidorFinal, true);
  assert.equal(out.rows[0].body, '123465');
});

t('bulk: over 100 lines truncated to 100', () => {
  const text = Array.from({ length: 105 }, () => '123465-K').join('\n');
  const out = bulkValidateGtNit(text);
  assert.equal(out.rows.length, 100);
  assert.equal(out.truncated, true);
  assert.equal(out.validCount, 100);
});

t('bulk: empty input gives no rows', () => {
  const out = bulkValidateGtNit('');
  assert.equal(out.rows.length, 0);
  assert.equal(out.validCount, 0);
  assert.equal(out.invalidCount, 0);
});

console.log('gt-nit-utils: ' + n + ' assertions passed');
