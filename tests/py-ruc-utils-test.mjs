import assert from 'node:assert/strict';
import {
  SAMPLE_PY_RUCS,
  DNIT_LOOKUP_URL,
  cleanPyRuc,
  holderKind,
  checkDigitFromSum,
  weightedSteps,
  weightedSum,
  computeCheckDigit,
  validatePyRuc,
  bulkValidatePyRuc,
} from '/home/hatch/workspace/utility-hub/lib/py-ruc-utils.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

t('check rule: 11 - r when r > 1, else 0', () => {
  assert.deepEqual(checkDigitFromSum(174), { digit: 2, raw: 2, remainder: 9 });
  assert.deepEqual(checkDigitFromSum(158), { digit: 7, raw: 7, remainder: 4 });
  assert.deepEqual(checkDigitFromSum(144), { digit: 0, raw: 10, remainder: 1 });
  assert.deepEqual(checkDigitFromSum(22), { digit: 0, raw: 11, remainder: 0 });
  assert.deepEqual(checkDigitFromSum(12), { digit: 0, raw: 10, remainder: 1 });
  assert.deepEqual(checkDigitFromSum(0), { digit: 0, raw: 11, remainder: 0 });
});

t('holderKind: 8-digit 80 base is company, rest natural', () => {
  assert.equal(holderKind('80028061'), 'company');
  assert.equal(holderKind('80123456'), 'company');
  assert.equal(holderKind('3967140'), 'natural');
  assert.equal(holderKind('44444401'), 'natural');
  assert.equal(holderKind('123456789'), 'natural');
  assert.equal(holderKind('8012345'), 'natural');
});

t('verified 3967140-2 (variablet): sum 174, r 9, digit 2', () => {
  const r = validatePyRuc('3967140-2');
  assert.equal(r.valid, true);
  assert.equal(r.sum, 174);
  assert.equal(r.remainder, 9);
  assert.equal(r.rawDigit, 2);
  assert.equal(r.expectedCheckDigit, 2);
  assert.equal(r.checkDigit, 2);
  assert.equal(r.ruc, '3967140-2');
  assert.equal(r.body, '3967140');
  assert.equal(r.holderKind, 'natural');
  assert.equal(r.dnitUrl, DNIT_LOOKUP_URL);
});

t('verified 44444401-7 (tnaado worked example): sum 158, r 4, digit 7', () => {
  const r = validatePyRuc('44444401-7');
  assert.equal(r.valid, true);
  assert.equal(r.sum, 158);
  assert.equal(r.remainder, 4);
  assert.equal(r.rawDigit, 7);
  assert.equal(r.expectedCheckDigit, 7);
  assert.equal(r.checkDigit, 7);
  assert.equal(r.holderKind, 'natural');
});

t('verified 80028061-0 (tnaado sample): sum 144, r 1, digit 0', () => {
  const r = validatePyRuc('80028061-0');
  assert.equal(r.valid, true);
  assert.equal(r.sum, 144);
  assert.equal(r.remainder, 1);
  assert.equal(r.rawDigit, 10);
  assert.equal(r.expectedCheckDigit, 0);
  assert.equal(r.checkDigit, 0);
  assert.equal(r.holderKind, 'company');
});

t('verified invalid 44444401-8: expected 7, got 8', () => {
  const r = validatePyRuc('44444401-8');
  assert.equal(r.valid, false);
  assert.equal(r.sum, 158);
  assert.equal(r.remainder, 4);
  assert.equal(r.expectedCheckDigit, 7);
  assert.equal(r.checkDigit, 8);
  assert.ok(r.error.includes('7'));
});

t('verified invalid 80028061-1: expected 0, got 1', () => {
  const r = validatePyRuc('80028061-1');
  assert.equal(r.valid, false);
  assert.equal(r.expectedCheckDigit, 0);
  assert.equal(r.checkDigit, 1);
});

t('r == 0 edge: body 1000007 computes check digit 0', () => {
  const c = computeCheckDigit('1000007');
  assert.equal(c.error, undefined);
  assert.equal(c.checkDigit, 0);
  assert.equal(c.rawDigit, 11);
  assert.equal(c.sum, 22);
  assert.equal(c.remainder, 0);
  assert.equal(validatePyRuc('1000007-0').valid, true);
});

t('r == 1 edge: body 1000002 computes check digit 0', () => {
  const c = computeCheckDigit('1000002');
  assert.equal(c.error, undefined);
  assert.equal(c.checkDigit, 0);
  assert.equal(c.rawDigit, 10);
  assert.equal(c.sum, 12);
  assert.equal(c.remainder, 1);
  assert.equal(validatePyRuc('1000002-0').valid, true);
});

t('9-digit body works: weights run to 10', () => {
  const c = computeCheckDigit('123456789');
  assert.equal(c.error, undefined);
  assert.equal(c.sum, 210);
  assert.equal(c.remainder, 1);
  assert.equal(c.checkDigit, 0);
  assert.equal(validatePyRuc('123456789-0').valid, true);
  assert.equal(validatePyRuc('123456789-0').holderKind, 'natural');
});

t('spaces and hyphens stripped', () => {
  assert.equal(validatePyRuc('80028061 - 0').valid, true);
  assert.equal(validatePyRuc(' 44444401-7 ').valid, true);
  assert.equal(validatePyRuc('39671402').valid, true);
});

t('wrong length rejected with exact count', () => {
  assert.equal(validatePyRuc('80028061012').valid, false);
  assert.equal(validatePyRuc('12').valid, false);
  assert.equal(validatePyRuc('').valid, false);
  assert.equal(validatePyRuc('   ').valid, false);
});

t('4-digit input in validate mode points to check-digit mode', () => {
  const r = validatePyRuc('4444');
  assert.equal(r.valid, false);
  assert.ok(r.error.includes('check-digit mode'));
});

t('8-digit input is read as a full RUC, not a base', () => {
  const r = validatePyRuc('44444401');
  assert.equal(r.valid, false);
  assert.equal(r.body, '4444440');
  assert.equal(r.checkDigit, 1);
  assert.equal(r.expectedCheckDigit, 0);
});

t('non-digit rejected with character and position', () => {
  const r = validatePyRuc('44444401-A');
  assert.equal(r.valid, false);
  assert.ok(r.error.includes('"A"'));
  assert.ok(r.error.includes('position 9'));
});

t('computeCheckDigit: base in, check digit out', () => {
  const c = computeCheckDigit('44444401');
  assert.equal(c.error, undefined);
  assert.equal(c.checkDigit, 7);
  assert.equal(c.sum, 158);
  assert.equal(c.remainder, 4);
  assert.equal(computeCheckDigit('80028061').checkDigit, 0);
  assert.equal(computeCheckDigit('80028061').sum, 144);
  assert.equal(computeCheckDigit('3967140').checkDigit, 2);
});

t('computeCheckDigit: separators stripped', () => {
  assert.equal(computeCheckDigit('4444 4401').checkDigit, 7);
  assert.equal(computeCheckDigit('4444-4401').checkDigit, 7);
});

t('computeCheckDigit: too short or too long rejected', () => {
  assert.equal(computeCheckDigit('123').checkDigit, undefined);
  assert.equal(computeCheckDigit('1234567890').checkDigit, undefined);
  assert.equal(computeCheckDigit('').checkDigit, undefined);
});

t('computeCheckDigit: non-digit rejected with position', () => {
  const c = computeCheckDigit('4444440A');
  assert.equal(c.checkDigit, undefined);
  assert.ok(c.error.includes('"A"'));
  assert.ok(c.error.includes('position 8'));
});

t('weightedSteps: steps of 44444401 in reading order', () => {
  const steps = weightedSteps('44444401');
  assert.equal(steps.length, 8);
  assert.deepEqual(steps[0], { position: 1, digit: 4, weight: 9, product: 36, runningSum: 36 });
  assert.deepEqual(steps[7], { position: 8, digit: 1, weight: 2, product: 2, runningSum: 158 });
  assert.equal(steps.reduce((_, s) => s.runningSum, 0), 158);
});

t('weightedSteps: 9-digit body weights run 10 down to 2', () => {
  const steps = weightedSteps('123456789');
  assert.equal(steps[0].weight, 10);
  assert.equal(steps[8].weight, 2);
  assert.equal(steps.reduce((_, s) => s.runningSum, 0), 210);
});

t('weightedSum matches validatePyRuc sum', () => {
  assert.equal(weightedSum('44444401'), 158);
  assert.equal(weightedSum('80028061'), 144);
  assert.equal(weightedSum('3967140'), 174);
});

t('cleanPyRuc strips spaces and hyphens', () => {
  assert.equal(cleanPyRuc(' 80 028061-0 '), '800280610');
  assert.equal(cleanPyRuc(''), '');
  assert.equal(cleanPyRuc(null), '');
});

t('DNIT lookup URL is the DNIT published RUC list', () => {
  assert.equal(DNIT_LOOKUP_URL, 'https://www.dnit.gov.py/web/portal-institucional/listado-de-ruc-con-sus-equivalencias');
});

t('sample RUCs are all valid', () => {
  assert.deepEqual(SAMPLE_PY_RUCS, ['80028061-0', '44444401-7', '3967140-2']);
  for (const s of SAMPLE_PY_RUCS) assert.equal(validatePyRuc(s).valid, true);
});

t('bulk: mixed lines with counts', () => {
  const out = bulkValidatePyRuc('80028061-0\n44444401-8\n\n3967140-2');
  assert.equal(out.rows.length, 3);
  assert.equal(out.validCount, 2);
  assert.equal(out.invalidCount, 1);
  assert.equal(out.truncated, false);
  assert.equal(out.rows[0].valid, true);
  assert.equal(out.rows[1].valid, false);
  assert.equal(out.rows[1].expectedCheckDigit, 7);
  assert.equal(out.rows[1].holderKind, 'natural');
});

t('bulk: over 100 lines truncated to 100', () => {
  const text = Array.from({ length: 105 }, () => '80028061-0').join('\n');
  const out = bulkValidatePyRuc(text);
  assert.equal(out.rows.length, 100);
  assert.equal(out.truncated, true);
  assert.equal(out.validCount, 100);
});

t('bulk: empty input gives no rows', () => {
  const out = bulkValidatePyRuc('');
  assert.equal(out.rows.length, 0);
  assert.equal(out.validCount, 0);
  assert.equal(out.invalidCount, 0);
});

console.log('py-ruc-utils: ' + n + ' assertions passed');
