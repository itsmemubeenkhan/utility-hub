import assert from 'node:assert/strict';
import {
  RNC_WEIGHTS,
  SAMPLE_DO_RNCS,
  SAMPLE_INVALID_DO_RNC,
  rncTypeKey,
  cleanDoRnc,
  formatDoRnc,
  checkDigitFromSum,
  weightedSteps,
  weightedSum,
  luhnSteps,
  luhnSum,
  computeCheckDigit,
  validateDoRnc,
  bulkValidateDoRnc,
} from '/home/hatch/workspace/utility-hub/lib/do-rnc-utils.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

t('weights are 7,9,8,6,5,4,3,2', () => {
  assert.deepEqual(RNC_WEIGHTS, [7, 9, 8, 6, 5, 4, 3, 2]);
});

t('check rule: remainder 0 gives 2, remainder 1 gives 1, else 11 minus remainder', () => {
  assert.deepEqual(checkDigitFromSum(106), { digit: '4', remainder: 7 });
  assert.deepEqual(checkDigitFromSum(140), { digit: '3', remainder: 8 });
  assert.deepEqual(checkDigitFromSum(11), { digit: '2', remainder: 0 });
  assert.deepEqual(checkDigitFromSum(23), { digit: '1', remainder: 1 });
});

t('clean strips spaces, hyphens and dots', () => {
  assert.equal(cleanDoRnc('4-01-50625-4'), '401506254');
  assert.equal(cleanDoRnc('4.01.50625.4'), '401506254');
  assert.equal(cleanDoRnc(' 001 1391820 5 '), '00113918205');
  assert.equal(cleanDoRnc(null), '');
});

t('format canonical forms for RNC and cedula', () => {
  assert.equal(formatDoRnc('401506254'), '4-01-50625-4');
  assert.equal(formatDoRnc('131098193'), '1-31-09819-3');
  assert.equal(formatDoRnc('00113918205'), '001-1391820-5');
});

t('type decode: 1 for-profit, 4 non-profit, 5 foreign, others unrecognized', () => {
  assert.equal(rncTypeKey('1'), 'forProfit');
  assert.equal(rncTypeKey('4'), 'nonProfit');
  assert.equal(rncTypeKey('5'), 'foreignIndividual');
  assert.equal(rncTypeKey('2'), 'unrecognized');
  assert.equal(rncTypeKey('0'), 'unrecognized');
});

t('verified DGII own RNC 4-01-50625-4: sum 106, remainder 7, check 4, type non-profit', () => {
  const r = validateDoRnc('4-01-50625-4');
  assert.equal(r.valid, true);
  assert.equal(r.kind, 'rnc');
  assert.equal(r.formatted, '4-01-50625-4');
  assert.equal(r.body, '40150625');
  assert.equal(r.serial, '0150625');
  assert.equal(r.sum, 106);
  assert.equal(r.remainder, 7);
  assert.equal(r.expectedCheckDigit, '4');
  assert.equal(r.checkDigit, '4');
  assert.equal(r.typeDigit, '4');
  assert.equal(r.typeKey, 'nonProfit');
  assert.equal(r.typeKnown, true);
  assert.equal(r.steps.length, 8);
  assert.equal(r.steps[7].runningSum, 106);
});

t('verified 1-31-09819-3: sum 140, remainder 8, check 3, type for-profit', () => {
  const r = validateDoRnc('1-31-09819-3');
  assert.equal(r.valid, true);
  assert.equal(r.sum, 140);
  assert.equal(r.remainder, 8);
  assert.equal(r.expectedCheckDigit, '3');
  assert.equal(r.typeKey, 'forProfit');
});

t('remainder-0 case 1-00-00002-2: sum 11, check 2', () => {
  const r = validateDoRnc('1-00-00002-2');
  assert.equal(r.valid, true);
  assert.equal(r.sum, 11);
  assert.equal(r.remainder, 0);
  assert.equal(r.expectedCheckDigit, '2');
});

t('remainder-1 case 1-00-00008-1: sum 23, check 1', () => {
  const r = validateDoRnc('1-00-00008-1');
  assert.equal(r.valid, true);
  assert.equal(r.sum, 23);
  assert.equal(r.remainder, 1);
  assert.equal(r.expectedCheckDigit, '1');
});

t('verified cedula 001-1391820-5: Luhn total 30, remainder 0', () => {
  const r = validateDoRnc('001-1391820-5');
  assert.equal(r.valid, true);
  assert.equal(r.kind, 'cedula');
  assert.equal(r.formatted, '001-1391820-5');
  assert.equal(r.sum, 30);
  assert.equal(r.remainder, 0);
  assert.equal(r.expectedCheckDigit, '5');
  assert.equal(r.typeKey, 'cedula');
  assert.equal(r.steps.length, 11);
  assert.equal(r.steps[10].runningSum, 30);
});

t('formatted variants validate the same', () => {
  for (const v of ['401506254', '4 01 50625 4', '4.01.50625.4']) {
    assert.equal(validateDoRnc(v).valid, true, v);
    assert.equal(validateDoRnc(v).formatted, '4-01-50625-4', v);
  }
  for (const v of ['00113918205', '001 1391820 5']) {
    assert.equal(validateDoRnc(v).valid, true, v);
    assert.equal(validateDoRnc(v).formatted, '001-1391820-5', v);
  }
});

t('samples are valid, invalid sample is invalid with expected 4', () => {
  for (const s of SAMPLE_DO_RNCS) assert.equal(validateDoRnc(s).valid, true, s);
  const bad = validateDoRnc(SAMPLE_INVALID_DO_RNC);
  assert.equal(bad.valid, false);
  assert.equal(bad.expectedCheckDigit, '4');
});

t('wrong check digit 4-01-50625-5 reports expected 4 and keeps working', () => {
  const r = validateDoRnc('4-01-50625-5');
  assert.equal(r.valid, false);
  assert.equal(r.expectedCheckDigit, '4');
  assert.equal(r.sum, 106);
  assert.ok(r.error.includes('Check digit mismatch'));
  assert.equal(r.steps.length, 8);
});

t('wrong cedula check digit reports expected 5', () => {
  const r = validateDoRnc('001-1391820-6');
  assert.equal(r.valid, false);
  assert.equal(r.kind, 'cedula');
  assert.equal(r.sum, 31);
  assert.equal(r.remainder, 1);
  assert.equal(r.expectedCheckDigit, '5');
  assert.ok(r.error.includes('Luhn'));
});

t('unrecognized type digit does not hard-reject: 2-01-50625-7 passes checksum, flagged', () => {
  const r = validateDoRnc('2-01-50625-7');
  assert.equal(r.valid, true);
  assert.equal(r.typeKey, 'unrecognized');
  assert.equal(r.typeKnown, false);
  assert.equal(r.sum, 92);
  assert.equal(r.expectedCheckDigit, '7');
});

t('foreign individual type 5 decodes', () => {
  const c = computeCheckDigit('50150625');
  assert.equal(c.typeKey, 'foreignIndividual');
  assert.equal(validateDoRnc(c.rnc).valid, true);
  assert.equal(validateDoRnc(c.rnc).typeKey, 'foreignIndividual');
});

t('letters rejected', () => {
  assert.equal(validateDoRnc('4-01-5062A-4').valid, false);
  assert.ok(validateDoRnc('4-01-5062A-4').error.includes('"A"'));
  assert.equal(validateDoRnc('abcdefghi').valid, false);
});

t('wrong length rejected: 8, 10 and 12 digits', () => {
  for (const v of ['40150625', '4015062540', '401506254012']) {
    assert.equal(validateDoRnc(v).valid, false, v);
    assert.ok(validateDoRnc(v).error.includes('9 digits'), v);
    assert.ok(validateDoRnc(v).error.includes('11 digits'), v);
  }
});

t('empty input rejected', () => {
  assert.equal(validateDoRnc('').valid, false);
  assert.equal(validateDoRnc(null).valid, false);
});

t('weightedSteps use fixed weights in reading order', () => {
  const steps = weightedSteps('40150625');
  assert.equal(steps.length, 8);
  assert.deepEqual(steps[0], { position: 1, digit: 4, weight: 7, product: 28, runningSum: 28 });
  assert.deepEqual(steps[7], { position: 8, digit: 5, weight: 2, product: 10, runningSum: 106 });
  assert.equal(weightedSum('40150625'), 106);
  assert.equal(weightedSum('13109819'), 140);
});

t('luhnSteps double every second digit from the right', () => {
  const steps = luhnSteps('00113918205');
  assert.equal(steps.length, 11);
  assert.equal(steps[10].doubled, false);
  assert.equal(steps[9].doubled, true);
  assert.deepEqual(steps[7], { position: 8, digit: 8, doubled: true, contribution: 7, runningSum: 23 });
  assert.equal(luhnSum('00113918205'), 30);
});

t('compute missing check digit from 8-digit body', () => {
  const c = computeCheckDigit('40150625');
  assert.equal(c.checkDigit, '4');
  assert.equal(c.rnc, '4-01-50625-4');
  assert.equal(c.sum, 106);
  assert.equal(computeCheckDigit('13109819').rnc, '1-31-09819-3');
  assert.equal(computeCheckDigit('10000002').rnc, '1-00-00002-2');
  assert.equal(computeCheckDigit('10000008').rnc, '1-00-00008-1');
  assert.equal(computeCheckDigit('4-01-50625').rnc, '4-01-50625-4');
});

t('compute rejects wrong length, letters and empty', () => {
  assert.ok(computeCheckDigit('4015062').error.includes('exactly 8'));
  assert.ok(computeCheckDigit('401506254').error.includes('exactly 8'));
  assert.ok(computeCheckDigit('4015062A').error.includes('"A"'));
  assert.ok(computeCheckDigit('').error.includes('8-digit'));
});

t('bulk: mixed RNC and cedula rows with kinds and verdicts', () => {
  const out = bulkValidateDoRnc('4-01-50625-4\n4-01-50625-5\n001-1391820-5\n\n1-31-09819-3\n001-1391820-6');
  assert.equal(out.rows.length, 5);
  assert.equal(out.validCount, 3);
  assert.equal(out.invalidCount, 2);
  assert.equal(out.truncated, false);
  assert.equal(out.rows[0].kind, 'rnc');
  assert.equal(out.rows[2].kind, 'cedula');
  assert.equal(out.rows[1].expectedCheckDigit, '4');
  assert.equal(out.rows[4].expectedCheckDigit, '5');
});

t('bulk: over 100 lines truncated to 100', () => {
  const text = Array.from({ length: 105 }, () => '4-01-50625-4').join('\n');
  const out = bulkValidateDoRnc(text);
  assert.equal(out.rows.length, 100);
  assert.equal(out.truncated, true);
  assert.equal(out.validCount, 100);
});

t('bulk: empty input gives no rows', () => {
  const out = bulkValidateDoRnc('');
  assert.equal(out.rows.length, 0);
  assert.equal(out.validCount, 0);
  assert.equal(out.invalidCount, 0);
});

console.log('do-rnc-utils: ' + n + ' assertions passed');
