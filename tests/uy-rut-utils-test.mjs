import assert from 'node:assert/strict';
import {
  SAMPLE_UY_RUTS,
  SAMPLE_INVALID_UY_RUT,
  RUT_WEIGHTS,
  cleanUyRut,
  formatUyRut,
  decodeStructure,
  checkDigitFromSum,
  weightedSteps,
  weightedSum,
  computeCheckDigit,
  validateUyRut,
  bulkValidateUyRut,
} from '/home/hatch/workspace/utility-hub/lib/uy-rut-utils.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

t('weights are 4,3,2,9,8,7,6,5,4,3,2', () => {
  assert.deepEqual(RUT_WEIGHTS, [4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
});

t('check rule: (-sum) mod 11, result 10 means no digit exists', () => {
  assert.deepEqual(checkDigitFromSum(70), { digit: 7, raw: 7, remainder: 4 });
  assert.deepEqual(checkDigitFromSum(131), { digit: 1, raw: 1, remainder: 10 });
  assert.deepEqual(checkDigitFromSum(84), { digit: 4, raw: 4, remainder: 7 });
  assert.deepEqual(checkDigitFromSum(55), { digit: 0, raw: 0, remainder: 0 });
  assert.deepEqual(checkDigitFromSum(45), { digit: null, raw: 10, remainder: 1 });
});

t('clean strips spaces, hyphens, dots and UY prefix, any case', () => {
  assert.equal(cleanUyRut('21-100342-001-7'), '211003420017');
  assert.equal(cleanUyRut('UY 21 140634 001 1'), '211406340011');
  assert.equal(cleanUyRut('uy.21.100342.001.7'), '211003420017');
  assert.equal(cleanUyRut(' 211003420017 '), '211003420017');
  assert.equal(cleanUyRut(null), '');
});

t('format and decode structure', () => {
  assert.equal(formatUyRut('211003420017'), '21-100342-001-7');
  assert.deepEqual(decodeStructure('211003420017'), {
    prefix: '21', serial: '100342', block: '001', checkDigit: 7,
  });
});

t('verified 21-100342-001-7: sum 70, check 7', () => {
  const r = validateUyRut('21-100342-001-7');
  assert.equal(r.valid, true);
  assert.equal(r.rut, '21-100342-001-7');
  assert.equal(r.prefix, '21');
  assert.equal(r.serial, '100342');
  assert.equal(r.block, '001');
  assert.equal(r.sum, 70);
  assert.equal(r.expectedCheckDigit, 7);
  assert.equal(r.checkDigit, 7);
  assert.equal(r.steps.length, 11);
  assert.equal(r.steps[10].runningSum, 70);
});

t('verified UY 21 140634 001 1: sum 131, check 1', () => {
  const r = validateUyRut('UY 21 140634 001 1');
  assert.equal(r.valid, true);
  assert.equal(r.rut, '21-140634-001-1');
  assert.equal(r.sum, 131);
  assert.equal(r.expectedCheckDigit, 1);
});

t('verified 211003360014 (21-100336-001-4): sum 84, check 4', () => {
  const r = validateUyRut('211003360014');
  assert.equal(r.valid, true);
  assert.equal(r.rut, '21-100336-001-4');
  assert.equal(r.sum, 84);
  assert.equal(r.expectedCheckDigit, 4);
});

t('formatted variants validate the same', () => {
  for (const v of ['211003420017', '21 100342 001 7', '21.100342.001.7', 'uy211003420017', 'Uy-21-100342-001-7']) {
    assert.equal(validateUyRut(v).valid, true, v);
  }
});

t('samples are valid, invalid sample is invalid', () => {
  for (const s of SAMPLE_UY_RUTS) assert.equal(validateUyRut(s).valid, true, s);
  const bad = validateUyRut(SAMPLE_INVALID_UY_RUT);
  assert.equal(bad.valid, false);
  assert.equal(bad.expectedCheckDigit, 7);
});

t('wrong check digit reports expected digit and keeps working', () => {
  const r = validateUyRut('21-100342-001-8');
  assert.equal(r.valid, false);
  assert.equal(r.expectedCheckDigit, 7);
  assert.equal(r.sum, 70);
  assert.ok(r.error.includes('Check digit mismatch'));
  assert.equal(r.steps.length, 11);
});

t('result-10 body: no valid check digit exists, any last digit fails', () => {
  for (const last of ['0', '5', '9']) {
    const r = validateUyRut('21-100006-001-' + last);
    assert.equal(r.valid, false);
    assert.equal(r.expectedCheckDigit, null);
    assert.equal(r.rawDigit, 10);
    assert.equal(r.sum, 45);
    assert.equal(r.impossible, true);
    assert.ok(r.error.includes('No valid check digit exists'));
  }
});

t('check digit 0 example: 21-100008-001-0, sum 55', () => {
  const r = validateUyRut('21-100008-001-0');
  assert.equal(r.valid, true);
  assert.equal(r.sum, 55);
  assert.equal(r.expectedCheckDigit, 0);
});

t('prefix 22 accepted (new DGI registrations), structure decodes', () => {
  const c = computeCheckDigit('22-100342-001');
  assert.equal(c.error, undefined);
  assert.equal(validateUyRut(c.rut).valid, true);
  assert.equal(validateUyRut(c.rut).prefix, '22');
});

t('bad prefix 00 rejected', () => {
  const r = validateUyRut('00-100342-001-7');
  assert.equal(r.valid, false);
  assert.ok(r.error.includes('Prefix "00"'));
});

t('bad prefix 23 rejected', () => {
  const r = validateUyRut('23-100342-001-7');
  assert.equal(r.valid, false);
  assert.ok(r.error.includes('Prefix "23"'));
});

t('serial 000000 rejected', () => {
  const r = validateUyRut('21-000000-001-0');
  assert.equal(r.valid, false);
  assert.ok(r.error.includes('000000'));
});

t('block other than 001 rejected', () => {
  const r = validateUyRut('21-100342-002-7');
  assert.equal(r.valid, false);
  assert.ok(r.error.includes('fixed block 001'));
});

t('wrong length rejected, 11 digits hints at check-digit mode', () => {
  assert.equal(validateUyRut('21100342001').valid, false);
  assert.ok(validateUyRut('21100342001').error.includes('missing its check digit'));
  assert.ok(validateUyRut('2110034200177').error.includes('exactly 12 digits'));
  assert.ok(validateUyRut('123').error.includes('exactly 12 digits'));
});

t('letters rejected with position', () => {
  const r = validateUyRut('21-10034A-001-7');
  assert.equal(r.valid, false);
  assert.ok(r.error.includes('"A"'));
  assert.equal(validateUyRut('abcdefghijkl').valid, false);
});

t('empty input rejected', () => {
  assert.equal(validateUyRut('').valid, false);
  assert.equal(validateUyRut(null).valid, false);
});

t('weightedSteps and weightedSum agree', () => {
  const steps = weightedSteps('21100342001');
  assert.equal(steps.length, 11);
  assert.deepEqual(steps[0], { position: 1, digit: 2, weight: 4, product: 8, runningSum: 8 });
  assert.equal(weightedSum('21100342001'), 70);
});

t('compute missing check digit from 11-digit body', () => {
  const c = computeCheckDigit('21-100342-001');
  assert.equal(c.checkDigit, 7);
  assert.equal(c.rut, '21-100342-001-7');
  assert.equal(c.sum, 70);
  assert.equal(computeCheckDigit('UY 21 140634 001').rut, '21-140634-001-1');
  assert.equal(computeCheckDigit('21100336001').checkDigit, 4);
});

t('compute result-10 body is impossible, explained', () => {
  const c = computeCheckDigit('21-100006-001');
  assert.equal(c.impossible, true);
  assert.equal(c.checkDigit, null);
  assert.equal(c.rawDigit, 10);
  assert.ok(c.error.includes('never issued'));
  assert.equal(c.rut, undefined);
});

t('compute rejects bad structure and wrong length', () => {
  assert.ok(computeCheckDigit('00-100342-001').error.includes('Prefix'));
  assert.ok(computeCheckDigit('21-000000-001').error.includes('000000'));
  assert.ok(computeCheckDigit('21-100342-002').error.includes('001'));
  assert.ok(computeCheckDigit('211003420017').error.includes('exactly 11 digits'));
  assert.ok(computeCheckDigit('').error.includes('11 digits'));
});

t('bulk: mixed rows with verdicts and expected digits', () => {
  const out = bulkValidateUyRut('21-100342-001-7\n21-100342-001-8\nUY 21 140634 001 1\n\n21-100006-001-5');
  assert.equal(out.rows.length, 4);
  assert.equal(out.validCount, 2);
  assert.equal(out.invalidCount, 2);
  assert.equal(out.truncated, false);
  assert.equal(out.rows[1].expectedCheckDigit, 7);
  assert.equal(out.rows[3].expectedCheckDigit, null);
  assert.equal(out.rows[0].prefix, '21');
});

t('bulk: over 100 lines truncated to 100', () => {
  const text = Array.from({ length: 105 }, () => '21-100342-001-7').join('\n');
  const out = bulkValidateUyRut(text);
  assert.equal(out.rows.length, 100);
  assert.equal(out.truncated, true);
  assert.equal(out.validCount, 100);
});

t('bulk: empty input gives no rows', () => {
  const out = bulkValidateUyRut('');
  assert.equal(out.rows.length, 0);
  assert.equal(out.validCount, 0);
  assert.equal(out.invalidCount, 0);
});

console.log('uy-rut-utils: ' + n + ' assertions passed');
