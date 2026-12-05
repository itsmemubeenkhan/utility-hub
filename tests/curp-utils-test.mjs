import assert from 'node:assert/strict';
import {
  CURP_ALPHABET,
  CURP_STATES,
  CURP_SEX_LABELS,
  SAMPLE_CURPS,
  cleanCurp,
  charValue,
  weightedSteps,
  weightedSum,
  computeCheckDigit,
  splitCurp,
  stateNameFor,
  sexLabelFor,
  parseBirthdate,
  validateCurp,
  bulkValidateCurp,
} from '/home/hatch/workspace/utility-hub/lib/curp-utils.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

t('alphabet is 37 chars: digits, A-N, Ñ, O-Z', () => {
  assert.equal(CURP_ALPHABET.length, 37);
  assert.equal(CURP_ALPHABET.slice(0, 10), '0123456789');
  assert.equal(charValue('A'), 10);
  assert.equal(charValue('N'), 23);
  assert.equal(charValue('Ñ'), 24);
  assert.equal(charValue('O'), 25);
  assert.equal(charValue('Z'), 36);
  assert.equal(charValue('9'), 9);
});

t('known-valid BOXW310820HNERXN09: sum 2551, check 9', () => {
  const r = validateCurp('BOXW310820HNERXN09');
  assert.equal(r.valid, true);
  assert.equal(r.sum, 2551);
  assert.equal(r.expectedCheckDigit, 9);
  assert.equal(r.checkDigit, 9);
  assert.equal(r.birthdate, '1931-08-20');
  assert.equal(r.sex, 'H');
  assert.equal(r.sexLabel, 'Male');
  assert.equal(r.stateCode, 'NE');
  assert.equal(r.stateName, 'Born Abroad');
  assert.equal(r.initials, 'BOXW');
  assert.equal(r.consonants, 'RXN');
  assert.equal(r.generationChar, '0');
  assert.equal(typeof r.age, 'number');
  assert.ok(r.age >= 90, 'age ' + r.age);
});

t('known-valid BOXW310820HNERXN09 in Spanish labels', () => {
  const r = validateCurp('BOXW310820HNERXN09', 'es');
  assert.equal(r.valid, true);
  assert.equal(r.sexLabel, 'Hombre');
  assert.equal(r.stateName, 'Nacido en el Extranjero');
});

t('known-valid GOME850101MDFRRL06: computed second sample', () => {
  const r = validateCurp('GOME850101MDFRRL06');
  assert.equal(r.valid, true);
  assert.equal(r.sum, 2144);
  assert.equal(r.expectedCheckDigit, 6);
  assert.equal(r.birthdate, '1985-01-01');
  assert.equal(r.sex, 'M');
  assert.equal(r.sexLabel, 'Female');
  assert.equal(r.stateCode, 'DF');
  assert.equal(r.stateName, 'Federal District (legacy)');
});

t('lowercase input accepted', () => {
  assert.equal(validateCurp('boxw310820hnerxn09').valid, true);
  assert.equal(validateCurp('boxw310820hnerxn09').digits, 'BOXW310820HNERXN09');
});

t('spaces and dashes stripped', () => {
  assert.equal(validateCurp('BOXW 310820 HNERXN09').valid, true);
  assert.equal(validateCurp('BOXW-310820-HNERXN09').valid, true);
});

t('wrong check digit rejected with expected 9', () => {
  const r = validateCurp('BOXW310820HNERXN00');
  assert.equal(r.valid, false);
  assert.equal(r.checkDigit, 0);
  assert.equal(r.expectedCheckDigit, 9);
  assert.ok(r.error.includes('9'));
  assert.equal(r.birthdate, '1931-08-20');
  assert.equal(r.stateName, 'Born Abroad');
});

t('wrong length rejected', () => {
  assert.equal(validateCurp('BOXW310820HNERXN0').valid, false);
  assert.equal(validateCurp('BOXW310820HNERXN090').valid, false);
  assert.equal(validateCurp('').valid, false);
  assert.equal(validateCurp('   ').valid, false);
});

t('bad state code rejected', () => {
  const r = validateCurp('BOXW310820HZZRXN09');
  assert.equal(r.valid, false);
  assert.ok(r.error.includes('ZZ'));
  assert.equal(r.birthdate, '1931-08-20');
});

t('impossible date rejected: Feb 30', () => {
  const r = validateCurp('BOXW310230HNERXN09');
  assert.equal(r.valid, false);
  assert.ok(r.error.includes('30'));
});

t('Feb 29 rejected in 1900 (not a leap year) but valid in 2000', () => {
  const bad = validateCurp('GOME000229MDFRRL03');
  assert.equal(bad.valid, false);
  assert.ok(bad.error.includes('29'));
  const good17 = computeCheckDigit('GOME000229MDFRRLA');
  assert.equal(good17.error, undefined);
  const good = validateCurp('GOME000229MDFRRLA' + good17.checkDigit);
  assert.equal(good.valid, true);
  assert.equal(good.birthdate, '2000-02-29');
});

t('bad sex character rejected', () => {
  const r = validateCurp('BOXW310820HNERXN09'.replace('HNE', 'QNE'));
  assert.equal(r.valid, false);
  assert.ok(r.error.includes('Q'));
});

t('X sex accepted (non-binary)', () => {
  const c = computeCheckDigit('BOXW310820XNERXN0');
  assert.equal(c.error, undefined);
  const r = validateCurp('BOXW310820XNERXN0' + c.checkDigit);
  assert.equal(r.valid, true);
  assert.equal(r.sex, 'X');
  assert.equal(r.sexLabel, 'Non-binary');
  assert.equal(validateCurp('BOXW310820XNERXN0' + c.checkDigit, 'es').sexLabel, 'No binario');
});

t('generation letter means 2000 or later', () => {
  const c = computeCheckDigit('GOME150101MDFRRLA');
  const r = validateCurp('GOME150101MDFRRLA' + c.checkDigit);
  assert.equal(r.valid, true);
  assert.equal(r.birthdate, '2015-01-01');
});

t('computeCheckDigit: 17 chars give the 18th', () => {
  assert.equal(computeCheckDigit('BOXW310820HNERXN0').checkDigit, 9);
  assert.equal(computeCheckDigit('GOME850101MDFRRL0').checkDigit, 6);
  assert.equal(computeCheckDigit('BOXW310820HNERXN0').sum, 2551);
});

t('computeCheckDigit: 16 chars rejected', () => assert.equal(computeCheckDigit('BOXW310820HNERXN').checkDigit, undefined));
t('computeCheckDigit: bad character rejected', () => assert.equal(computeCheckDigit('BOXW310820HNERXN!').checkDigit, undefined));
t('computeCheckDigit: empty rejected', () => assert.equal(computeCheckDigit('').checkDigit, undefined));

t('weightedSteps: first three steps of BOXW310820HNERXN0', () => {
  const steps = weightedSteps('BOXW310820HNERXN0');
  assert.equal(steps.length, 17);
  assert.deepEqual(steps[0], { position: 1, char: 'B', value: 11, weight: 18, product: 198 });
  assert.deepEqual(steps[1], { position: 2, char: 'O', value: 25, weight: 17, product: 425 });
  assert.deepEqual(steps[2], { position: 3, char: 'X', value: 34, weight: 16, product: 544 });
  assert.equal(steps.reduce((a, s) => a + s.product, 0), 2551);
});

t('weightedSum matches validateCurp sum', () => {
  assert.equal(weightedSum('BOXW310820HNERXN0'), 2551);
  assert.equal(weightedSum('GOME850101MDFRRL0'), 2144);
});

t('splitCurp fields', () => {
  assert.deepEqual(splitCurp('BOXW310820HNERXN09'), {
    initials: 'BOXW',
    birthdatePart: '310820',
    sex: 'H',
    stateCode: 'NE',
    consonants: 'RXN',
    generationChar: '0',
    checkDigit: 9,
  });
});

t('stateNameFor: confirmed codes', () => {
  assert.equal(stateNameFor('AS'), 'Aguascalientes');
  assert.equal(stateNameFor('CM'), 'Mexico City');
  assert.equal(stateNameFor('CM', 'es'), 'Ciudad de México');
  assert.equal(stateNameFor('DF'), 'Federal District (legacy)');
  assert.equal(stateNameFor('NE'), 'Born Abroad');
  assert.equal(stateNameFor('NE', 'es'), 'Nacido en el Extranjero');
  assert.equal(stateNameFor('ZS'), 'Zacatecas');
});

t('stateNameFor: unknown code is null, never invalid by itself', () => {
  assert.equal(stateNameFor('ZZ'), null);
});

t('sexLabelFor: H, M, X in both locales', () => {
  assert.equal(sexLabelFor('H'), 'Male');
  assert.equal(sexLabelFor('H', 'es'), 'Hombre');
  assert.equal(sexLabelFor('M'), 'Female');
  assert.equal(sexLabelFor('M', 'es'), 'Mujer');
  assert.equal(sexLabelFor('X'), 'Non-binary');
  assert.equal(sexLabelFor('X', 'es'), 'No binario');
});

t('state list has 33 RENAPO codes', () => assert.equal(Object.keys(CURP_STATES).length, 33));
t('sex list has H, M, X', () => assert.deepEqual(Object.keys(CURP_SEX_LABELS), ['H', 'M', 'X']));

t('parseBirthdate: century from generation character', () => {
  assert.equal(parseBirthdate('310820', '0').birthdate, '1931-08-20');
  assert.equal(parseBirthdate('310820', 'A').birthdate, '2031-08-20');
  assert.equal(parseBirthdate('000229', 'A').birthdate, '2000-02-29');
  assert.ok(parseBirthdate('000229', '0').error);
});

t('sample CURPs are all valid', () => {
  assert.deepEqual(SAMPLE_CURPS, [
    'BOXW310820HNERXN09',
    'GOME850101MDFRRL06',
  ]);
  for (const s of SAMPLE_CURPS) assert.equal(validateCurp(s).valid, true);
});

t('bulk: mixed lines with counts', () => {
  const out = bulkValidateCurp('BOXW310820HNERXN09\nBOXW310820HNERXN00\n\nGOME850101MDFRRL06');
  assert.equal(out.rows.length, 3);
  assert.equal(out.validCount, 2);
  assert.equal(out.invalidCount, 1);
  assert.equal(out.truncated, false);
  assert.equal(out.rows[0].valid, true);
  assert.equal(out.rows[1].valid, false);
});

t('bulk: over 100 lines truncated to 100', () => {
  const text = Array.from({ length: 105 }, () => 'BOXW310820HNERXN09').join('\n');
  const out = bulkValidateCurp(text);
  assert.equal(out.rows.length, 100);
  assert.equal(out.truncated, true);
  assert.equal(out.validCount, 100);
});

t('bulk: empty input gives no rows', () => {
  const out = bulkValidateCurp('');
  assert.equal(out.rows.length, 0);
  assert.equal(out.validCount, 0);
  assert.equal(out.invalidCount, 0);
});

console.log('curp-utils: ' + n + ' assertions passed');
