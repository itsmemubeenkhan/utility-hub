import assert from 'node:assert/strict';
import {
  SAMPLE_ORCIDS,
  SAMPLE_ISNIS,
  cleanOrcid,
  formatId,
  orcidProfileUrl,
  checkCharFromTotal,
  runningSteps,
  runningTotal,
  computeCheckChar,
  validateOrcid,
  bulkValidateOrcid,
} from '/home/hatch/workspace/utility-hub/lib/orcid-utils.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

t('check rule: (12 - total mod 11) mod 11, 10 -> X', () => {
  assert.equal(checkCharFromTotal(1314), '7');
  assert.equal(checkCharFromTotal(1410), 'X');
  assert.equal(checkCharFromTotal(1156), '0');
  assert.equal(checkCharFromTotal(0), '1');
  assert.equal(checkCharFromTotal(11), '1');
  assert.equal(checkCharFromTotal(12), '0');
});

t('verified 0000-0002-1825-0097: total 1314, rem 5, check 7', () => {
  const r = validateOrcid('0000-0002-1825-0097');
  assert.equal(r.valid, true);
  assert.equal(r.total, 1314);
  assert.equal(r.remainder, 5);
  assert.equal(r.expectedCheckChar, '7');
  assert.equal(r.checkChar, '7');
  assert.equal(r.id, '0000000218250097');
  assert.equal(r.formatted, '0000-0002-1825-0097');
  assert.equal(r.profileUrl, 'https://orcid.org/0000-0002-1825-0097');
});

t('verified 0000-0002-1694-233X: total 1410, rem 2, check X', () => {
  const r = validateOrcid('0000-0002-1694-233X');
  assert.equal(r.valid, true);
  assert.equal(r.total, 1410);
  assert.equal(r.remainder, 2);
  assert.equal(r.expectedCheckChar, 'X');
  assert.equal(r.checkChar, 'X');
});

t('verified 0000-0001-5109-3700: total 1156, rem 1, check 0', () => {
  const r = validateOrcid('0000-0001-5109-3700');
  assert.equal(r.valid, true);
  assert.equal(r.total, 1156);
  assert.equal(r.remainder, 1);
  assert.equal(r.expectedCheckChar, '0');
  assert.equal(r.checkChar, '0');
});

t('verified invalid 0000-0002-1825-0079: expected 0, got 9', () => {
  const r = validateOrcid('0000-0002-1825-0079');
  assert.equal(r.valid, false);
  assert.equal(r.total, 1310);
  assert.equal(r.remainder, 1);
  assert.equal(r.expectedCheckChar, '0');
  assert.equal(r.checkChar, '9');
  assert.ok(r.error.includes('0'));
});

t('lowercase x accepted as check character', () => {
  const r = validateOrcid('0000-0002-1694-233x');
  assert.equal(r.valid, true);
  assert.equal(r.checkChar, 'X');
});

t('hyphens and spaces stripped', () => {
  assert.equal(validateOrcid('0000000218250097').valid, true);
  assert.equal(validateOrcid('0000 0002 1825 0097').valid, true);
  assert.equal(validateOrcid('0000-0002 1825-0097').valid, true);
});

t('orcid.org URL prefix stripped', () => {
  assert.equal(validateOrcid('https://orcid.org/0000-0002-1825-0097').valid, true);
  assert.equal(validateOrcid('http://orcid.org/0000-0002-1825-0097').valid, true);
  assert.equal(validateOrcid('orcid.org/0000-0002-1825-0097').valid, true);
  assert.equal(validateOrcid('https://www.orcid.org/0000-0002-1825-0097').valid, true);
});

t('wrong check character rejected with expected character named', () => {
  const r = validateOrcid('0000-0002-1825-0098');
  assert.equal(r.valid, false);
  assert.equal(r.checkChar, '8');
  assert.equal(r.expectedCheckChar, '7');
  assert.ok(r.error.includes('7'));
});

t('wrong length rejected with exact count', () => {
  const r = validateOrcid('0000-0002-1825-009');
  assert.equal(r.valid, false);
  assert.ok(r.error.includes('15'));
  assert.equal(validateOrcid('0000-0002-1825-00977').valid, false);
  assert.equal(validateOrcid('').valid, false);
  assert.equal(validateOrcid('   ').valid, false);
});

t('15-digit input in validate mode points to check-digit mode', () => {
  const r = validateOrcid('0000-0002-1825-009');
  assert.equal(r.valid, false);
  assert.ok(r.error.includes('check-digit mode'));
});

t('non-digit in first 15 rejected with character and position', () => {
  const r = validateOrcid('0000-000A-1825-0097');
  assert.equal(r.valid, false);
  assert.ok(r.error.includes('"A"'));
  assert.ok(r.error.includes('position 8'));
});

t('last character must be digit or X', () => {
  const r = validateOrcid('0000-0002-1825-009A');
  assert.equal(r.valid, false);
  assert.ok(r.error.includes('digit or the letter X'));
});

t('computeCheckChar: 15 digits in, check character out', () => {
  const c = computeCheckChar('000000021825009');
  assert.equal(c.error, undefined);
  assert.equal(c.checkChar, '7');
  assert.equal(c.total, 1314);
  assert.equal(c.remainder, 5);
  assert.equal(computeCheckChar('000000021694233').checkChar, 'X');
  assert.equal(computeCheckChar('000000015109370').checkChar, '0');
});

t('computeCheckChar: separators and URL prefix stripped', () => {
  assert.equal(computeCheckChar('0000-0002-1825-009').checkChar, '7');
  assert.equal(computeCheckChar('https://orcid.org/0000-0002-1825-009').checkChar, '7');
});

t('computeCheckChar: 14 or 16 chars rejected', () => {
  assert.equal(computeCheckChar('00000002182500').checkChar, undefined);
  assert.equal(computeCheckChar('0000000218250097').checkChar, undefined);
  assert.equal(computeCheckChar('').checkChar, undefined);
});

t('computeCheckChar: non-digit rejected with position', () => {
  const c = computeCheckChar('00000002182500A');
  assert.equal(c.checkChar, undefined);
  assert.ok(c.error.includes('"A"'));
  assert.ok(c.error.includes('position 15'));
});

t('runningSteps: first steps of 000000021825009', () => {
  const steps = runningSteps('000000021825009');
  assert.equal(steps.length, 15);
  assert.deepEqual(steps[0], { position: 1, digit: 0, before: 0, after: 0 });
  assert.deepEqual(steps[7], { position: 8, digit: 2, before: 0, after: 4 });
  assert.deepEqual(steps[14], { position: 15, digit: 9, before: 648, after: 1314 });
  assert.equal(steps.reduce((_, s) => s.after, 0), 1314);
});

t('runningTotal matches validateOrcid total', () => {
  assert.equal(runningTotal('000000021825009'), 1314);
  assert.equal(runningTotal('000000021694233'), 1410);
  assert.equal(runningTotal('000000015109370'), 1156);
});

t('formatId: ORCID hyphens, ISNI spaces', () => {
  assert.equal(formatId('0000000218250097', 'orcid'), '0000-0002-1825-0097');
  assert.equal(formatId('0000000121458086', 'isni'), '0000 0001 2145 8086');
  assert.equal(formatId('0000000218250097'), '0000-0002-1825-0097');
});

t('orcidProfileUrl builds the registry link', () => {
  assert.equal(orcidProfileUrl('0000000218250097'), 'https://orcid.org/0000-0002-1825-0097');
});

t('ISNI mode: same math, spaces grouping, no profile URL', () => {
  const r = validateOrcid('0000 0001 2145 8086', 'isni');
  assert.equal(r.valid, true);
  assert.equal(r.mode, 'isni');
  assert.equal(r.total, 864);
  assert.equal(r.remainder, 6);
  assert.equal(r.expectedCheckChar, '6');
  assert.equal(r.formatted, '0000 0001 2145 8086');
  assert.equal(r.profileUrl, undefined);
});

t('ISNI mode: second sample and invalid ISNI', () => {
  assert.equal(validateOrcid('0000 0001 2345 6789', 'isni').valid, true);
  assert.equal(validateOrcid('0000 0001 2345 6789', 'isni').total, 1004);
  const bad = validateOrcid('0000 0001 2145 8089', 'isni');
  assert.equal(bad.valid, false);
  assert.equal(bad.expectedCheckChar, '6');
});

t('ISNI check-digit mode computes from 15 digits', () => {
  assert.equal(computeCheckChar('000000012145808').checkChar, '6');
  assert.equal(computeCheckChar('000000012345678').checkChar, '9');
});

t('sample ORCID iDs are all valid', () => {
  assert.deepEqual(SAMPLE_ORCIDS, [
    '0000-0002-1825-0097',
    '0000-0002-1694-233X',
    '0000-0001-5109-3700',
  ]);
  for (const s of SAMPLE_ORCIDS) assert.equal(validateOrcid(s).valid, true);
});

t('sample ISNIs are all valid in ISNI mode', () => {
  assert.deepEqual(SAMPLE_ISNIS, [
    '0000 0001 2145 8086',
    '0000 0001 2103 4822',
    '0000 0001 2345 6789',
  ]);
  for (const s of SAMPLE_ISNIS) assert.equal(validateOrcid(s, 'isni').valid, true);
});

t('bulk: mixed lines with counts', () => {
  const out = bulkValidateOrcid('0000-0002-1825-0097\n0000-0002-1825-0079\n\n0000-0002-1694-233X');
  assert.equal(out.rows.length, 3);
  assert.equal(out.validCount, 2);
  assert.equal(out.invalidCount, 1);
  assert.equal(out.truncated, false);
  assert.equal(out.rows[0].valid, true);
  assert.equal(out.rows[1].valid, false);
  assert.equal(out.rows[1].expectedCheckChar, '0');
});

t('bulk: ISNI mode validates with spaces grouping', () => {
  const out = bulkValidateOrcid('0000 0001 2145 8086\n0000 0001 2145 8089', 'isni');
  assert.equal(out.rows.length, 2);
  assert.equal(out.validCount, 1);
  assert.equal(out.invalidCount, 1);
  assert.equal(out.rows[0].formatted, '0000 0001 2145 8086');
});

t('bulk: over 100 lines truncated to 100', () => {
  const text = Array.from({ length: 105 }, () => '0000-0002-1825-0097').join('\n');
  const out = bulkValidateOrcid(text);
  assert.equal(out.rows.length, 100);
  assert.equal(out.truncated, true);
  assert.equal(out.validCount, 100);
});

t('bulk: empty input gives no rows', () => {
  const out = bulkValidateOrcid('');
  assert.equal(out.rows.length, 0);
  assert.equal(out.validCount, 0);
  assert.equal(out.invalidCount, 0);
});

console.log('orcid-utils: ' + n + ' assertions passed');
