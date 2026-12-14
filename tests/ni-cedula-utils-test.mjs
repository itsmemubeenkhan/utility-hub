import assert from 'node:assert/strict';
import {
  CEDULA_ALPHABET,
  SAMPLE_NI_CEDULAS,
  SAMPLE_MISMATCH_NI_CEDULA,
  cleanNiCedula,
  formatNiCedula,
  controlLetterFor,
  decodeBirthDate,
  computeControlLetter,
  validateNiCedula,
  bulkValidateNiCedula,
} from '/home/hatch/workspace/utility-hub/lib/ni-cedula-utils.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

t('alphabet is the 23-letter mod 23 alphabet excluding I, O, Z', () => {
  assert.equal(CEDULA_ALPHABET, 'ABCDEFGHJKLMNPQRSTUVWXY');
  assert.equal(CEDULA_ALPHABET.length, 23);
  for (const ch of ['I', 'O', 'Z']) assert.ok(!CEDULA_ALPHABET.includes(ch), ch);
});

t('verified control letters: mod 23 remainders 12 N, 1 B, 17 T, 18 U', () => {
  assert.deepEqual(controlLetterFor('0010101900001'), { letter: 'N', remainder: 12, index: 12 });
  assert.deepEqual(controlLetterFor('0010101000000'), { letter: 'B', remainder: 1, index: 1 });
  assert.deepEqual(controlLetterFor('0012902000000'), { letter: 'T', remainder: 17, index: 17 });
  assert.deepEqual(controlLetterFor('1231506850042'), { letter: 'U', remainder: 18, index: 18 });
});

t('clean strips spaces and hyphens and uppercases the letter', () => {
  assert.equal(cleanNiCedula('001-010190-0001N'), '0010101900001N');
  assert.equal(cleanNiCedula('001 010190 0001n'), '0010101900001N');
  assert.equal(cleanNiCedula(' 0010101900001n '), '0010101900001N');
  assert.equal(cleanNiCedula(null), '');
});

t('format canonical XXX-DDMMYY-SSSSC', () => {
  assert.equal(formatNiCedula('0010101900001N'), '001-010190-0001N');
  assert.equal(formatNiCedula('1231506850042U'), '123-150685-0042U');
  assert.equal(formatNiCedula('0010101900001'), '001-010190-0001');
});

t('verified 001-010190-0001N passes with full decode', () => {
  const r = validateNiCedula('001-010190-0001N');
  assert.equal(r.valid, true);
  assert.equal(r.status, 'valid');
  assert.equal(r.formatted, '001-010190-0001N');
  assert.equal(r.digits, '0010101900001');
  assert.equal(r.municipality, '001');
  assert.equal(r.municipalityZero, false);
  assert.equal(r.sequence, '0001');
  assert.equal(r.letter, 'N');
  assert.equal(r.expectedLetter, 'N');
  assert.equal(r.remainder, 12);
  assert.equal(r.index, 12);
  assert.equal(r.letterMatch, true);
  assert.equal(r.birthDate.day, 1);
  assert.equal(r.birthDate.month, 1);
  assert.equal(r.birthDate.year2, '90');
  assert.deepEqual(r.birthDate.candidates, [1990]);
  assert.deepEqual(r.warnings, []);
});

t('verified 001-010100-0000B and 123-150685-0042U pass', () => {
  const a = validateNiCedula('001-010100-0000B');
  assert.equal(a.status, 'valid');
  assert.equal(a.remainder, 1);
  assert.equal(a.sequence, '0000');
  const b = validateNiCedula('123-150685-0042U');
  assert.equal(b.status, 'valid');
  assert.equal(b.municipality, '123');
  assert.equal(b.sequence, '0042');
  assert.equal(b.remainder, 18);
  assert.deepEqual(b.birthDate.candidates, [1985]);
});

t('29 Feb YY=00 passes via leap year 2000, candidate is 2000 only', () => {
  const r = validateNiCedula('001-290200-0000T');
  assert.equal(r.status, 'valid');
  assert.equal(r.remainder, 17);
  assert.equal(r.birthDate.valid, true);
  assert.deepEqual(r.birthDate.candidates, [2000]);
});

t('formatted variants and lowercase letter validate the same', () => {
  for (const v of ['0010101900001N', '001 010190 0001N', '001-010190-0001n']) {
    assert.equal(validateNiCedula(v).status, 'valid', v);
    assert.equal(validateNiCedula(v).formatted, '001-010190-0001N', v);
  }
});

t('samples are valid, mismatch sample warns with expected N', () => {
  for (const s of SAMPLE_NI_CEDULAS) assert.equal(validateNiCedula(s).status, 'valid', s);
  const bad = validateNiCedula(SAMPLE_MISMATCH_NI_CEDULA);
  assert.equal(bad.status, 'warning');
  assert.equal(bad.valid, false);
  assert.equal(bad.expectedLetter, 'N');
  assert.ok(bad.warnings[0].includes('strong typo warning'));
  assert.ok(bad.warnings[0].includes('not proof the cedula is fake'));
});

t('excluded letters I, O, Z can never be correct and warn as excluded', () => {
  for (const ch of ['I', 'O', 'Z']) {
    const r = validateNiCedula('001-010190-0001' + ch);
    assert.equal(r.status, 'warning', ch);
    assert.equal(r.letterExcluded, true, ch);
    assert.equal(r.expectedLetter, 'N', ch);
    assert.ok(r.warnings[0].includes('can never be correct'), ch);
  }
});

t('municipality 000 is flagged as a warning, not a clean pass', () => {
  const digits = '0000101900001';
  const letter = controlLetterFor(digits).letter;
  const r = validateNiCedula(formatNiCedula(digits + letter));
  assert.equal(r.municipality, '000');
  assert.equal(r.municipalityZero, true);
  assert.equal(r.letterMatch, true);
  assert.equal(r.status, 'warning');
  assert.ok(r.warnings.some((w) => w.includes('000 is not a real municipality code')));
});

t('unrecognized municipality code 888 does not hard-fail', () => {
  const digits = '8880101900001';
  const letter = controlLetterFor(digits).letter;
  const r = validateNiCedula(formatNiCedula(digits + letter));
  assert.equal(r.municipality, '888');
  assert.equal(r.status, 'valid');
  assert.equal(r.valid, true);
});

t('impossible birth dates are invalid: 31 Apr, 29 Feb YY=01, 30 Feb, month 13, day 00', () => {
  for (const ddmmyy of ['310490', '290201', '300200', '011390', '000190']) {
    const digits = '001' + ddmmyy + '0001';
    const letter = controlLetterFor(digits).letter;
    const r = validateNiCedula(formatNiCedula(digits + letter));
    assert.equal(r.status, 'invalid', ddmmyy);
    assert.equal(r.valid, false, ddmmyy);
    assert.ok(r.error.includes('not a real date'), ddmmyy);
  }
});

t('decodeBirthDate candidates are honest: 90 only 1990, 01 both centuries', () => {
  assert.deepEqual(decodeBirthDate('010190').candidates, [1990]);
  assert.deepEqual(decodeBirthDate('010101').candidates, [1901, 2001]);
  assert.equal(decodeBirthDate('290200').valid, true);
  assert.deepEqual(decodeBirthDate('290200').candidates, [2000]);
  assert.equal(decodeBirthDate('290201').valid, false);
  assert.equal(decodeBirthDate('290204').valid, true);
});

t('wrong length, digit in letter slot, letter in digits, empty rejected', () => {
  assert.equal(validateNiCedula('001-010190-0001').status, 'invalid');
  assert.ok(validateNiCedula('001-010190-0001').error.includes('13 digits plus one control letter'));
  assert.equal(validateNiCedula('001-010190-00011').status, 'invalid');
  assert.ok(validateNiCedula('001-010190-00011').error.includes('is not a letter'));
  assert.equal(validateNiCedula('00A-010190-0001N').status, 'invalid');
  assert.ok(validateNiCedula('00A-010190-0001N').error.includes('"A"'));
  assert.equal(validateNiCedula('').status, 'invalid');
  assert.equal(validateNiCedula(null).status, 'invalid');
});

t('compute control letter from 13 digits', () => {
  const c = computeControlLetter('0010101900001');
  assert.equal(c.letter, 'N');
  assert.equal(c.cedula, '001-010190-0001N');
  assert.equal(c.remainder, 12);
  assert.equal(c.index, 12);
  assert.equal(c.municipality, '001');
  assert.equal(c.sequence, '0001');
  assert.deepEqual(c.warnings, []);
  assert.equal(computeControlLetter('001-010100-0000').cedula, '001-010100-0000B');
  assert.equal(computeControlLetter('0012902000000').cedula, '001-290200-0000T');
  assert.equal(computeControlLetter('1231506850042').cedula, '123-150685-0042U');
});

t('compute still returns a letter with warnings for 000 and bad date', () => {
  const zero = computeControlLetter('0000101900001');
  assert.ok(zero.cedula);
  assert.ok(zero.warnings.some((w) => w.includes('000 is not a real municipality code')));
  const badDate = computeControlLetter('0013104900001');
  assert.ok(badDate.cedula);
  assert.ok(badDate.warnings.some((w) => w.includes('not a real date')));
});

t('compute rejects wrong length, letters and empty', () => {
  assert.ok(computeControlLetter('001010190001').error.includes('exactly 13'));
  assert.ok(computeControlLetter('0010101900001N').error.includes('exactly 13'));
  assert.ok(computeControlLetter('00101019000AN').error.includes('is not a digit'));
  assert.ok(computeControlLetter('').error.includes('13 digits'));
});

t('bulk: valid, warning and invalid rows with live counts', () => {
  const out = bulkValidateNiCedula(
    '001-010190-0001N\n001-010190-0001A\n\n001-010100-0000B\n001-310490-0001N\nnot-a-cedula',
  );
  assert.equal(out.rows.length, 5);
  assert.equal(out.validCount, 2);
  assert.equal(out.warningCount, 1);
  assert.equal(out.invalidCount, 2);
  assert.equal(out.truncated, false);
  assert.equal(out.rows[1].status, 'warning');
  assert.equal(out.rows[1].expectedLetter, 'N');
  assert.equal(out.rows[3].status, 'invalid');
});

t('bulk: over 100 lines truncated to 100', () => {
  const text = Array.from({ length: 105 }, () => '001-010190-0001N').join('\n');
  const out = bulkValidateNiCedula(text);
  assert.equal(out.rows.length, 100);
  assert.equal(out.truncated, true);
  assert.equal(out.validCount, 100);
});

t('bulk: empty input gives no rows', () => {
  const out = bulkValidateNiCedula('');
  assert.equal(out.rows.length, 0);
  assert.equal(out.validCount, 0);
  assert.equal(out.warningCount, 0);
  assert.equal(out.invalidCount, 0);
});

console.log('ni-cedula-utils: ' + n + ' assertions passed');
