import assert from 'node:assert/strict';
import {
  validateZaSars,
  parseZaSars,
  bulkValidateZaSars,
  computeZaCheckDigit,
  ZA_TYPES,
  ZA_FORMATS,
  SAMPLE_ZA_NUMBERS,
} from '/home/hatch/workspace/utility-hub/lib/za-sars-utils.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };
const v = (s, lang = 'en') => validateZaSars(s, lang);

/* SARS worked examples must pass */
t('income tax 0001339050 valid', () => assert.equal(v('0001339050').status, 'valid'));
t('income tax 0667056642 valid', () => assert.equal(v('0667056642').status, 'valid'));
t('VAT 4123456784 valid', () => assert.equal(v('4123456784').status, 'valid'));
t('PAYE 7230767891 valid', () => assert.equal(v('7230767891').status, 'valid'));
t('SDL L230767891 valid', () => assert.equal(v('L230767891').status, 'valid'));
t('UIF U230767891 valid', () => assert.equal(v('U230767891').status, 'valid'));
t('company illustrative valid', () => assert.equal(v('9234567890').status, 'valid'));
t('valid flag true', () => assert.equal(v('0001339050').valid, true));

/* Type decode */
t('kind income individual', () => assert.equal(v('0001339050').kind, 'income-individual'));
t('kind income company', () => assert.equal(v('9234567890').kind, 'income-company'));
t('kind vat', () => assert.equal(v('4123456784').kind, 'vat'));
t('kind paye', () => assert.equal(v('7230767891').kind, 'paye'));
t('kind sdl', () => assert.equal(v('L230767891').kind, 'sdl'));
t('kind uif', () => assert.equal(v('U230767891').kind, 'uif'));
t('holder individual', () => assert.equal(v('0001339050').holderType, 'Individual or trust'));
t('holder company', () => assert.equal(v('9234567890').holderType, 'Company or close corporation'));
t('prefix decoded', () => assert.equal(v('L230767891').prefix, 'L'));
t('prefix meaning SDL read as 4', () =>
  assert.ok(v('L230767891').prefixMeaning.includes('read as 4')));
t('serial decoded', () => assert.equal(v('0001339050').serial, '00133905'));
t('serial length 8', () => assert.equal(v('0001339050').serialLength, 8));
t('canonical form', () => assert.equal(v('L230767891').canonical, 'L230767891'));
t('compact form', () => assert.equal(v('0001339050').compact, '0001339050'));
t('types list', () => assert.deepEqual(Object.keys(ZA_TYPES),
  ['income-individual', 'income-company', 'vat', 'paye', 'sdl', 'uif']));

/* Check digit */
t('check digit expected 0', () => assert.equal(v('0001339050').expectedCheckDigit, '0'));
t('check digit actual 0', () => assert.equal(v('0001339050').actualCheckDigit, '0'));
t('check digit alias', () => assert.equal(v('0001339050').checkDigit, '0'));
t('compute income', () => assert.equal(computeZaCheckDigit('000133905'), '0'));
t('compute VAT', () => assert.equal(computeZaCheckDigit('412345678'), '4'));
t('compute PAYE reads 7 as 4', () => assert.equal(computeZaCheckDigit('723076789'), '1'));
t('compute SDL reads L as 4', () => assert.equal(computeZaCheckDigit('L23076789'), '1'));
t('compute UIF reads U as 4', () => assert.equal(computeZaCheckDigit('U23076789'), '1'));
t('compute bad input null', () => assert.equal(computeZaCheckDigit('123'), null));
t('info sheet example invalid', () => assert.equal(v('0123456789').status, 'invalid'));
t('info sheet code', () => assert.equal(v('0123456789').errorCode, 'check-digit'));
t('info sheet expected 2', () => assert.equal(v('0123456789').expectedCheckDigit, '2'));
t('info sheet actual 9', () => assert.equal(v('0123456789').actualCheckDigit, '9'));
t('check mismatch wording', () =>
  assert.ok(v('0123456789').error.includes('expects 2')));
t('check note matches', () =>
  assert.ok(v('0001339050').notes.join(' ').includes('expected 0, actual 0')));

/* Normalization */
t('lowercase SDL normalized', () => assert.equal(v('l230767891').canonical, 'L230767891'));
t('lowercase UIF normalized', () => assert.equal(v('u230767891').canonical, 'U230767891'));
t('spaces stripped', () => assert.equal(v('0001 339 050').canonical, '0001339050'));
t('hyphens stripped', () => assert.equal(v('000-133-9050').canonical, '0001339050'));

/* Incomplete warning tier */
t('9 digits warning', () => assert.equal(v('000133905').status, 'warning'));
t('9 digits not valid', () => assert.equal(v('000133905').valid, false));
t('9 digits completed', () => assert.equal(v('000133905').completedNumber, '0001339050'));
t('9 digits canonical completed', () => assert.equal(v('000133905').canonical, '0001339050'));
t('9 digits expected shown', () => assert.equal(v('000133905').expectedCheckDigit, '0'));
t('L plus 8 warning', () => assert.equal(v('L23076789').status, 'warning'));
t('L plus 8 completed', () => assert.equal(v('L23076789').completedNumber, 'L230767891'));
t('U plus 8 completed', () => assert.equal(v('U23076789').completedNumber, 'U230767891'));
t('incomplete warning text', () =>
  assert.ok(v('000133905').warnings.join(' ').includes('completing check digit is 0')));

/* Invalid shapes, specific reasons */
t('first digit 5 invalid', () => assert.equal(v('5123456789').errorCode, 'unassigned-first-digit'));
t('first digit 6 invalid', () => assert.equal(v('6123456789').errorCode, 'unassigned-first-digit'));
t('first digit 8 invalid', () => assert.equal(v('8123456789').errorCode, 'unassigned-first-digit'));
t('unassigned wording', () =>
  assert.ok(v('5123456789').error.includes('not assigned to any SARS reference type')));
t('wrong letter invalid', () => assert.equal(v('X230767891').errorCode, 'bad-first-letter'));
t('wrong letter named', () => assert.ok(v('X230767891').error.includes('"X"')));
t('too short invalid', () => assert.equal(v('00013390').errorCode, 'bad-length'));
t('too short count', () => assert.ok(v('00013390').error.includes('has 8 characters')));
t('too short wording', () => assert.ok(v('00013390').error.includes('too short')));
t('too long invalid', () => assert.equal(v('00013390500').errorCode, 'bad-length'));
t('too long wording', () => assert.ok(v('00013390500').error.includes('too long')));
t('letter in digit block invalid', () => assert.equal(v('00013390A0').errorCode, 'bad-digit-block'));
t('digit block shown', () => assert.ok(v('00013390A0').error.includes('"0013390A0"')));
t('placeholder invalid', () => assert.equal(v('0000000000').errorCode, 'placeholder'));
t('placeholder L invalid', () => assert.equal(v('L111111111').errorCode, 'placeholder'));
t('SA ID 13 digits too long', () => assert.equal(v('8001015009087').errorCode, 'bad-length'));

/* Honesty notes */
t('honesty well formed only', () =>
  assert.ok(v('0001339050').notes.join(' ').includes('Well formed only')));
t('honesty never issued', () =>
  assert.ok(v('0001339050').notes.join(' ').includes('never that SARS issued it')));
t('honesty no disclosure', () =>
  assert.ok(v('0001339050').notes.join(' ').includes('does not disclose tax numbers to third parties')));
t('honesty TCS PIN', () =>
  assert.ok(v('0001339050').notes.join(' ').includes('TCS PIN on eFiling')));
t('honesty VAT vendor search', () =>
  assert.ok(v('0001339050').notes.join(' ').includes('SARS VAT Vendor Search')));

/* Bad input and ES */
t('empty invalid', () => assert.equal(v('').errorCode, 'empty'));
t('null invalid', () => assert.equal(validateZaSars(null).errorCode, 'empty'));
t('separators only empty', () => assert.equal(v(' - ').errorCode, 'empty'));
t('bad chars invalid', () => assert.equal(v('000133905!').errorCode, 'bad-chars'));
t('ES empty message', () => assert.ok(v('', 'es').error.includes('Escribe un número tributario SARS')));
t('ES honesty note', () =>
  assert.ok(v('0001339050', 'es').notes.join(' ').includes('nunca que SARS lo haya emitido')));
t('ES holder individual', () => assert.equal(v('0001339050', 'es').holderType, 'Persona o fideicomiso'));
t('ES unassigned', () =>
  assert.ok(v('5123456789', 'es').error.includes('no están asignados')));
t('ES incomplete warning', () =>
  assert.ok(v('000133905', 'es').warnings.join(' ').includes('dígito de control que lo completa es 0')));

/* Helpers and samples */
t('parse alias', () => assert.equal(parseZaSars, validateZaSars));
t('samples are 7', () => assert.equal(SAMPLE_ZA_NUMBERS.length, 7));
t('sample verdicts', () => {
  assert.deepEqual(SAMPLE_ZA_NUMBERS.map((s) => v(s.value).status),
    ['valid', 'valid', 'valid', 'valid', 'valid', 'valid', 'invalid']);
});
t('formats have en and es', () => assert.ok(ZA_FORMATS.every((f) => f.en && f.es && f.code)));

/* Bulk */
t('bulk counts', () => {
  const b = bulkValidateZaSars('0001339050\n4123456784\nL230767891\n000133905\n0123456789\n5123456789\n\n');
  assert.equal(b.rows.length, 6);
  assert.equal(b.validCount, 3);
  assert.equal(b.warningCount, 1);
  assert.equal(b.invalidCount, 2);
  assert.equal(b.truncated, false);
});
t('bulk truncation at 100', () => {
  const b = bulkValidateZaSars(Array(105).fill('0001339050').join('\n'));
  assert.equal(b.rows.length, 100);
  assert.equal(b.truncated, true);
});
t('bulk empty', () => assert.equal(bulkValidateZaSars('').rows.length, 0));
t('bulk row keeps input', () => {
  assert.equal(bulkValidateZaSars('L230767891').rows[0].input, 'L230767891');
});

console.log('za-sars utils tests passed:', n);
