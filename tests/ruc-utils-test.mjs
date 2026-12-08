import assert from 'node:assert/strict';
import {
  SAMPLE_RUCS,
  RUC_WEIGHTS,
  SUNAT_LOOKUP_URL,
  cleanRuc,
  prefixKind,
  checkDigitFromSum,
  weightedSteps,
  weightedSum,
  computeCheckDigit,
  validateRuc,
  bulkValidateRuc,
} from '/home/hatch/workspace/utility-hub/lib/ruc-utils.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

t('weights are 5,4,3,2,7,6,5,4,3,2', () => {
  assert.deepEqual(RUC_WEIGHTS, [5, 4, 3, 2, 7, 6, 5, 4, 3, 2]);
});

t('check rule: 11 - r, 10 -> 0, 11 -> 1', () => {
  assert.deepEqual(checkDigitFromSum(154), { digit: 1, raw: 11, remainder: 0 });
  assert.deepEqual(checkDigitFromSum(94), { digit: 5, raw: 5, remainder: 6 });
  assert.deepEqual(checkDigitFromSum(12), { digit: 0, raw: 10, remainder: 1 });
  assert.deepEqual(checkDigitFromSum(11), { digit: 1, raw: 11, remainder: 0 });
  assert.deepEqual(checkDigitFromSum(0), { digit: 1, raw: 11, remainder: 0 });
});

t('prefixKind: 10/15/16/17 natural, 20 company, rest null', () => {
  for (const p of ['10', '15', '16', '17']) assert.equal(prefixKind(p), 'natural');
  assert.equal(prefixKind('20'), 'company');
  for (const p of ['11', '12', '13', '14', '18', '19', '21', '09', '00']) assert.equal(prefixKind(p), null);
});

t('verified 20615614841: sum 154, r 0, digit 1', () => {
  const r = validateRuc('20615614841');
  assert.equal(r.valid, true);
  assert.equal(r.sum, 154);
  assert.equal(r.remainder, 0);
  assert.equal(r.rawDigit, 11);
  assert.equal(r.expectedCheckDigit, 1);
  assert.equal(r.checkDigit, 1);
  assert.equal(r.ruc, '20615614841');
  assert.equal(r.prefix, '2061561484');
  assert.equal(r.prefixKind, 'company');
  assert.equal(r.sunatUrl, SUNAT_LOOKUP_URL);
});

t('verified 20131312955 (SUNAT own RUC): sum 94, r 6, digit 5', () => {
  const r = validateRuc('20131312955');
  assert.equal(r.valid, true);
  assert.equal(r.sum, 94);
  assert.equal(r.remainder, 6);
  assert.equal(r.rawDigit, 5);
  assert.equal(r.expectedCheckDigit, 5);
  assert.equal(r.checkDigit, 5);
  assert.equal(r.prefixKind, 'company');
});

t('verified invalid 20615614842: expected 1, got 2', () => {
  const r = validateRuc('20615614842');
  assert.equal(r.valid, false);
  assert.equal(r.sum, 154);
  assert.equal(r.remainder, 0);
  assert.equal(r.expectedCheckDigit, 1);
  assert.equal(r.checkDigit, 2);
  assert.ok(r.error.includes('1'));
});

t('verified invalid 20131312954: expected 5, got 4', () => {
  const r = validateRuc('20131312954');
  assert.equal(r.valid, false);
  assert.equal(r.expectedCheckDigit, 5);
  assert.equal(r.checkDigit, 4);
});

t('r == 1 case: prefix 2000000001 computes check digit 0', () => {
  const c = computeCheckDigit('2000000001');
  assert.equal(c.error, undefined);
  assert.equal(c.checkDigit, 0);
  assert.equal(c.rawDigit, 10);
  assert.equal(c.sum, 12);
  assert.equal(c.remainder, 1);
  assert.equal(validateRuc('20000000010').valid, true);
  assert.equal(validateRuc('20000000010').prefixKind, 'company');
});

t('natural person prefix validates: 10 + digits', () => {
  const c = computeCheckDigit('1045678901');
  assert.equal(c.error, undefined);
  assert.equal(c.checkDigit, 9);
  assert.equal(c.sum, 189);
  assert.equal(c.remainder, 2);
  const r = validateRuc('10456789019');
  assert.equal(r.valid, true);
  assert.equal(r.prefixKind, 'natural');
});

t('spaces and hyphens stripped', () => {
  assert.equal(validateRuc('2013 1312 955').valid, true);
  assert.equal(validateRuc('2013-1312-955').valid, true);
  assert.equal(validateRuc(' 20615614841 ').valid, true);
});

t('wrong length rejected with exact count', () => {
  const r = validateRuc('2061561484');
  assert.equal(r.valid, false);
  assert.ok(r.error.includes('10'));
  assert.equal(validateRuc('206156148411').valid, false);
  assert.equal(validateRuc('').valid, false);
  assert.equal(validateRuc('   ').valid, false);
});

t('10-digit input in validate mode points to check-digit mode', () => {
  const r = validateRuc('2061561484');
  assert.equal(r.valid, false);
  assert.ok(r.error.includes('check-digit mode'));
});

t('non-digit rejected with character and position', () => {
  const r = validateRuc('2061561484A');
  assert.equal(r.valid, false);
  assert.ok(r.error.includes('"A"'));
  assert.ok(r.error.includes('position 11'));
});

t('unissued prefix flagged invalid, not check-digited', () => {
  const r = validateRuc('11000000001');
  assert.equal(r.valid, false);
  assert.equal(r.prefixKind, null);
  assert.equal(r.sum, undefined);
  assert.equal(r.steps, undefined);
  assert.ok(r.error.includes('11'));
  assert.ok(r.error.includes('Invalid prefix'));
  assert.equal(validateRuc('21000000007').valid, false);
  assert.equal(validateRuc('19000000005').valid, false);
});

t('computeCheckDigit: 10 digits in, check digit out', () => {
  const c = computeCheckDigit('2061561484');
  assert.equal(c.error, undefined);
  assert.equal(c.checkDigit, 1);
  assert.equal(c.sum, 154);
  assert.equal(c.remainder, 0);
  assert.equal(computeCheckDigit('2013131295').checkDigit, 5);
  assert.equal(computeCheckDigit('2013131295').sum, 94);
});

t('computeCheckDigit: separators stripped', () => {
  assert.equal(computeCheckDigit('2061 5614 84').checkDigit, 1);
  assert.equal(computeCheckDigit('2061-5614-84').checkDigit, 1);
});

t('computeCheckDigit: 9 or 11 chars rejected', () => {
  assert.equal(computeCheckDigit('206156148').checkDigit, undefined);
  assert.equal(computeCheckDigit('20615614841').checkDigit, undefined);
  assert.equal(computeCheckDigit('').checkDigit, undefined);
});

t('computeCheckDigit: non-digit rejected with position', () => {
  const c = computeCheckDigit('206156148A');
  assert.equal(c.checkDigit, undefined);
  assert.ok(c.error.includes('"A"'));
  assert.ok(c.error.includes('position 10'));
});

t('computeCheckDigit: unissued prefix rejected', () => {
  const c = computeCheckDigit('1100000000');
  assert.equal(c.checkDigit, undefined);
  assert.ok(c.error.includes('does not issue'));
});

t('weightedSteps: first steps of 2061561484', () => {
  const steps = weightedSteps('2061561484');
  assert.equal(steps.length, 10);
  assert.deepEqual(steps[0], { position: 1, digit: 2, weight: 5, product: 10, runningSum: 10 });
  assert.deepEqual(steps[1], { position: 2, digit: 0, weight: 4, product: 0, runningSum: 10 });
  assert.deepEqual(steps[9], { position: 10, digit: 4, weight: 2, product: 8, runningSum: 154 });
  assert.equal(steps.reduce((_, s) => s.runningSum, 0), 154);
});

t('weightedSum matches validateRuc sum', () => {
  assert.equal(weightedSum('2061561484'), 154);
  assert.equal(weightedSum('2013131295'), 94);
  assert.equal(weightedSum('2000000001'), 12);
});

t('cleanRuc strips spaces and hyphens', () => {
  assert.equal(cleanRuc(' 20 6156-14841 '), '20615614841');
  assert.equal(cleanRuc(''), '');
  assert.equal(cleanRuc(null), '');
});

t('SUNAT lookup URL is the official Consulta RUC entry', () => {
  assert.equal(SUNAT_LOOKUP_URL, 'https://e-consultaruc.sunat.gob.pe/cl-ti-itmrconsruc/jcrS00Alias');
});

t('sample RUCs are all valid', () => {
  assert.deepEqual(SAMPLE_RUCS, ['20615614841', '20131312955']);
  for (const s of SAMPLE_RUCS) assert.equal(validateRuc(s).valid, true);
});

t('bulk: mixed lines with counts', () => {
  const out = bulkValidateRuc('20615614841\n20131312954\n\n20131312955');
  assert.equal(out.rows.length, 3);
  assert.equal(out.validCount, 2);
  assert.equal(out.invalidCount, 1);
  assert.equal(out.truncated, false);
  assert.equal(out.rows[0].valid, true);
  assert.equal(out.rows[1].valid, false);
  assert.equal(out.rows[1].expectedCheckDigit, 5);
  assert.equal(out.rows[1].prefixKind, 'company');
});

t('bulk: invalid prefix row keeps prefixKind null', () => {
  const out = bulkValidateRuc('11000000001\n20615614841');
  assert.equal(out.rows.length, 2);
  assert.equal(out.rows[0].valid, false);
  assert.equal(out.rows[0].prefixKind, null);
  assert.equal(out.validCount, 1);
});

t('bulk: over 100 lines truncated to 100', () => {
  const text = Array.from({ length: 105 }, () => '20615614841').join('\n');
  const out = bulkValidateRuc(text);
  assert.equal(out.rows.length, 100);
  assert.equal(out.truncated, true);
  assert.equal(out.validCount, 100);
});

t('bulk: empty input gives no rows', () => {
  const out = bulkValidateRuc('');
  assert.equal(out.rows.length, 0);
  assert.equal(out.validCount, 0);
  assert.equal(out.invalidCount, 0);
});

console.log('ruc-utils: ' + n + ' assertions passed');
