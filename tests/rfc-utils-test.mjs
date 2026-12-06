import assert from 'node:assert/strict';
import {
  RFC_ALPHABET,
  GENERIC_RFCS,
  SAMPLE_RFCS,
  cleanRfc,
  charValue,
  expectedDigitFromRemainder,
  weightedSteps,
  weightedSum,
  padPrefix,
  computeCheckDigit,
  parseRfcDate,
  splitRfc,
  validateRfc,
  bulkValidateRfc,
} from '/home/hatch/workspace/utility-hub/lib/rfc-utils.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

t('alphabet is 39 chars: digits, A-N, &, O-Z, space, Ñ', () => {
  assert.equal(RFC_ALPHABET.length, 39);
  assert.equal(RFC_ALPHABET.slice(0, 10), '0123456789');
  assert.equal(charValue('A'), 10);
  assert.equal(charValue('N'), 23);
  assert.equal(charValue('&'), 24);
  assert.equal(charValue('O'), 25);
  assert.equal(charValue('Z'), 36);
  assert.equal(charValue(' '), 37);
  assert.equal(charValue('Ñ'), 38);
  assert.equal(charValue('9'), 9);
});

t('remainder rule: 0 -> 0, 1 -> A, else 11 - r', () => {
  assert.equal(expectedDigitFromRemainder(0), '0');
  assert.equal(expectedDigitFromRemainder(1), 'A');
  assert.equal(expectedDigitFromRemainder(3), '8');
  assert.equal(expectedDigitFromRemainder(2), '9');
  assert.equal(expectedDigitFromRemainder(7), '4');
  assert.equal(expectedDigitFromRemainder(10), '1');
});

t('verified fisica GODE561231GR8: sum 1026, rem 3, digit 8', () => {
  const r = validateRfc('GODE561231GR8');
  assert.equal(r.valid, true);
  assert.equal(r.type, 'fisica');
  assert.equal(r.sum, 1026);
  assert.equal(r.remainder, 3);
  assert.equal(r.expectedCheckDigit, '8');
  assert.equal(r.checkDigit, '8');
  assert.equal(r.date, '1956-12-31');
  assert.equal(r.nameLetters, 'GODE');
  assert.equal(r.homoclave, 'GR');
  assert.equal(r.datePart, '561231');
});

t('verified fisica GARC800101HD9: sum 915, rem 2, digit 9', () => {
  const r = validateRfc('GARC800101HD9');
  assert.equal(r.valid, true);
  assert.equal(r.type, 'fisica');
  assert.equal(r.sum, 915);
  assert.equal(r.remainder, 2);
  assert.equal(r.expectedCheckDigit, '9');
  assert.equal(r.date, '1980-01-01');
  assert.equal(r.homoclave, 'HD');
});

t('verified moral MAB9307148T4: space-padded sum 1217, rem 7, digit 4', () => {
  const r = validateRfc('MAB9307148T4');
  assert.equal(r.valid, true);
  assert.equal(r.type, 'moral');
  assert.equal(r.sum, 1217);
  assert.equal(r.remainder, 7);
  assert.equal(r.expectedCheckDigit, '4');
  assert.equal(r.date, '1993-07-14');
  assert.equal(r.nameLetters, 'MAB');
  assert.equal(r.homoclave, '8T');
  assert.equal(r.steps[0].char, ' ');
  assert.equal(r.steps[0].value, 37);
  assert.equal(r.steps[0].weight, 13);
  assert.equal(r.steps[0].product, 481);
});

t('verified moral EKU9003173C9: space-padded sum 1344, rem 2, digit 9', () => {
  const r = validateRfc('EKU9003173C9');
  assert.equal(r.valid, true);
  assert.equal(r.type, 'moral');
  assert.equal(r.sum, 1344);
  assert.equal(r.remainder, 2);
  assert.equal(r.expectedCheckDigit, '9');
  assert.equal(r.date, '1990-03-17');
  assert.equal(r.homoclave, '3C');
});

t('generic XAXX010101000: algorithm asks 4, SAT wrote 0, never invalid', () => {
  const r = validateRfc('XAXX010101000');
  assert.equal(r.valid, true);
  assert.equal(r.genericMismatch, true);
  assert.equal(r.expectedCheckDigit, '4');
  assert.equal(r.checkDigit, '0');
  assert.equal(r.sum, 1294);
  assert.ok(r.generic.includes('general public'));
  const es = validateRfc('XAXX010101000', 'es');
  assert.equal(es.valid, true);
  assert.ok(es.generic.includes('público en general'));
});

t('generic XEXX010101000: satisfies the algorithm, foreign residents', () => {
  const r = validateRfc('XEXX010101000');
  assert.equal(r.valid, true);
  assert.equal(r.genericMismatch, undefined);
  assert.equal(r.expectedCheckDigit, '0');
  assert.equal(r.sum, 1342);
  assert.equal(r.remainder, 0);
  assert.ok(r.generic.includes('foreign residents'));
});

t('lowercase input accepted', () => {
  assert.equal(validateRfc('gode561231gr8').valid, true);
  assert.equal(validateRfc('gode561231gr8').rfc, 'GODE561231GR8');
});

t('spaces and dashes stripped', () => {
  assert.equal(validateRfc('GODE 561231 GR8').valid, true);
  assert.equal(validateRfc('GODE-561231-GR8').valid, true);
});

t('wrong check digit rejected with expected 8', () => {
  const r = validateRfc('GODE561231GR0');
  assert.equal(r.valid, false);
  assert.equal(r.checkDigit, '0');
  assert.equal(r.expectedCheckDigit, '8');
  assert.ok(r.error.includes('8'));
  assert.equal(r.date, '1956-12-31');
  assert.equal(r.nameLetters, 'GODE');
});

t('check digit A: remainder 1 case', () => {
  const c = computeCheckDigit('AAAA010101AA');
  assert.equal(c.error, undefined);
  assert.equal(c.type, 'fisica');
  const full = 'AAAA010101AA' + c.checkDigit;
  const r = validateRfc(full);
  assert.equal(r.valid, true);
  assert.equal(r.remainder, c.remainder);
});

t('wrong length rejected', () => {
  assert.equal(validateRfc('GODE561231GR').valid, false);
  assert.equal(validateRfc('GODE561231GR88').valid, false);
  assert.equal(validateRfc('').valid, false);
  assert.equal(validateRfc('   ').valid, false);
});

t('bad character rejected', () => {
  const r = validateRfc('GODE561231GR!');
  assert.equal(r.valid, false);
  assert.ok(r.error.includes('!'));
});

t('impossible date rejected: month 13', () => {
  const r = validateRfc('GODE561331GR8');
  assert.equal(r.valid, false);
  assert.ok(r.error.includes('13'));
});

t('impossible date rejected: Feb 30', () => {
  const r = validateRfc('GODE000230GR8');
  assert.equal(r.valid, false);
  assert.ok(r.error.includes('30'));
});

t('Feb 29 valid in leap year 2000, rejected in 1900', () => {
  assert.equal(parseRfcDate('000229').date, '2000-02-29');
  assert.ok(parseRfcDate('000229').error === undefined);
  const good = computeCheckDigit('GODE000229GR');
  assert.equal(good.error, undefined);
  assert.equal(validateRfc('GODE000229GR' + good.checkDigit).valid, true);
  assert.equal(validateRfc('GODE000229GR' + good.checkDigit).date, '2000-02-29');
  const bad = parseRfcDate('960229');
  assert.equal(bad.date, '1996-02-29');
  assert.ok(parseRfcDate('990229').error);
});

t('date part must be digits', () => {
  const r = validateRfc('GODEAB1231GR8');
  assert.equal(r.valid, false);
  assert.ok(r.error.includes('6 digits'));
});

t('homoclave must be alphanumeric', () => {
  const r = validateRfc('GODE561231G&8');
  assert.equal(r.valid, false);
  assert.ok(r.error.includes('homoclave'));
});

t('last character must be digit or A', () => {
  const r = validateRfc('GODE561231GRB');
  assert.equal(r.valid, false);
  assert.ok(r.error.includes('digit or the letter A'));
});

t('computeCheckDigit: 12-char fisica prefix gives the 13th', () => {
  assert.equal(computeCheckDigit('GODE561231GR').checkDigit, '8');
  assert.equal(computeCheckDigit('GODE561231GR').sum, 1026);
  assert.equal(computeCheckDigit('GARC800101HD').checkDigit, '9');
  assert.equal(computeCheckDigit('GODE561231GR').type, 'fisica');
});

t('computeCheckDigit: 11-char moral prefix gives the 12th', () => {
  assert.equal(computeCheckDigit('MAB9307148T').checkDigit, '4');
  assert.equal(computeCheckDigit('MAB9307148T').sum, 1217);
  assert.equal(computeCheckDigit('EKU9003173C').checkDigit, '9');
  assert.equal(computeCheckDigit('EKU9003173C').sum, 1344);
  assert.equal(computeCheckDigit('MAB9307148T').type, 'moral');
  assert.equal(computeCheckDigit('MAB9307148T').paddedPrefix, ' MAB9307148T');
});

t('computeCheckDigit: 10 or 13 chars rejected', () => {
  assert.equal(computeCheckDigit('GODE561231').checkDigit, undefined);
  assert.equal(computeCheckDigit('GODE561231GR8').checkDigit, undefined);
  assert.equal(computeCheckDigit('').checkDigit, undefined);
});

t('computeCheckDigit: bad character rejected', () => {
  assert.equal(computeCheckDigit('GODE561231G!').checkDigit, undefined);
});

t('weightedSteps: first steps of GODE561231GR', () => {
  const steps = weightedSteps('GODE561231GR');
  assert.equal(steps.length, 12);
  assert.deepEqual(steps[0], { position: 1, char: 'G', value: 16, weight: 13, product: 208 });
  assert.deepEqual(steps[1], { position: 2, char: 'O', value: 25, weight: 12, product: 300 });
  assert.equal(steps.reduce((a, s) => a + s.product, 0), 1026);
});

t('weightedSum matches validateRfc sum', () => {
  assert.equal(weightedSum('GODE561231GR'), 1026);
  assert.equal(weightedSum(' MAB9307148T'), 1217);
});

t('padPrefix: moral gets one leading space, fisica unchanged', () => {
  assert.equal(padPrefix('MAB9307148T', 'moral'), ' MAB9307148T');
  assert.equal(padPrefix('GODE561231GR', 'fisica'), 'GODE561231GR');
});

t('splitRfc fields fisica and moral', () => {
  assert.deepEqual(splitRfc('GODE561231GR8'), {
    type: 'fisica',
    nameLetters: 'GODE',
    datePart: '561231',
    homoclave: 'GR',
    checkDigit: '8',
    prefix: 'GODE561231GR',
  });
  assert.deepEqual(splitRfc('MAB9307148T4'), {
    type: 'moral',
    nameLetters: 'MAB',
    datePart: '930714',
    homoclave: '8T',
    checkDigit: '4',
    prefix: 'MAB9307148T',
  });
});

t('parseRfcDate: century pivot', () => {
  assert.equal(parseRfcDate('561231').date, '1956-12-31');
  assert.equal(parseRfcDate('800101').date, '1980-01-01');
  assert.equal(parseRfcDate('260101').date, '2026-01-01');
  assert.equal(parseRfcDate('270101').date, '1927-01-01');
  assert.ok(parseRfcDate('991332').error);
});

t('sample RFCs are all valid', () => {
  assert.deepEqual(SAMPLE_RFCS, [
    'GODE561231GR8',
    'GARC800101HD9',
    'MAB9307148T4',
    'EKU9003173C9',
    'XAXX010101000',
    'XEXX010101000',
  ]);
  for (const s of SAMPLE_RFCS) assert.equal(validateRfc(s).valid, true);
});

t('generic RFCs map has exactly the two SAT generics', () => {
  assert.deepEqual(Object.keys(GENERIC_RFCS), ['XAXX010101000', 'XEXX010101000']);
});

t('bulk: mixed lines with counts', () => {
  const out = bulkValidateRfc('GODE561231GR8\nGODE561231GR0\n\nMAB9307148T4');
  assert.equal(out.rows.length, 3);
  assert.equal(out.validCount, 2);
  assert.equal(out.invalidCount, 1);
  assert.equal(out.truncated, false);
  assert.equal(out.rows[0].valid, true);
  assert.equal(out.rows[1].valid, false);
  assert.equal(out.rows[1].expectedCheckDigit, '8');
});

t('bulk: over 100 lines truncated to 100', () => {
  const text = Array.from({ length: 105 }, () => 'GODE561231GR8').join('\n');
  const out = bulkValidateRfc(text);
  assert.equal(out.rows.length, 100);
  assert.equal(out.truncated, true);
  assert.equal(out.validCount, 100);
});

t('bulk: empty input gives no rows', () => {
  const out = bulkValidateRfc('');
  assert.equal(out.rows.length, 0);
  assert.equal(out.validCount, 0);
  assert.equal(out.invalidCount, 0);
});

console.log('rfc-utils: ' + n + ' assertions passed');
