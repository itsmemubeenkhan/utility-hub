import assert from 'node:assert/strict';
import {
  validateZwTin,
  parseZwTin,
  bulkValidateZwTin,
  ZW_TYPES,
  ZW_FORMATS,
  SAMPLE_ZW_NUMBERS,
} from '/home/hatch/workspace/utility-hub/lib/zw-tin-utils.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };
const v = (s, lang = 'en') => validateZwTin(s, lang);

/* Current 10-digit TIN shapes */
t('illustrative individual valid', () => assert.equal(v('1012345678').status, 'valid'));
t('valid flag true', () => assert.equal(v('1012345678').valid, true));
t('kind individual', () => assert.equal(v('1012345678').kind, 'tin-individual'));
t('organisation valid', () => assert.equal(v('2012345678').status, 'valid'));
t('kind organisation', () => assert.equal(v('2012345678').kind, 'tin-organisation'));
t('digit count 10', () => assert.equal(v('1012345678').digitCount, 10));
t('canonical form', () => assert.equal(v('1012345678').canonical, '1012345678'));
t('compact form', () => assert.equal(v('1012345678').compact, '1012345678'));
t('grouped form', () => assert.equal(v('1012345678').formatted, '1012 345 678'));
t('first digit prefix', () => assert.equal(v('2012345678').prefix, '2'));
t('serial remaining digits', () => assert.equal(v('1012345678').serial, '012345678'));
t('no check digit', () => assert.equal(v('1012345678').checkDigit, null));
t('holder individual', () => assert.equal(v('1012345678').holderType, 'Individual'));
t('holder organisation', () =>
  assert.equal(v('2012345678').holderType, 'Organisation or company'));
t('types list', () => assert.deepEqual(Object.keys(ZW_TYPES),
  ['tin-individual', 'tin-organisation', 'tin-unusual-prefix', 'bp-claim', 'bp-number']));

/* Normalization */
t('spaces stripped', () => assert.equal(v('1012 345 678').canonical, '1012345678'));
t('hyphens stripped', () => assert.equal(v('2012-345-678').canonical, '2012345678'));
t('BP spaces stripped', () => assert.equal(v('200 123 456').canonical, '200123456'));

/* Warning tiers */
t('BP claim warning', () => assert.equal(v('0200123456').status, 'warning'));
t('BP claim not valid', () => assert.equal(v('0200123456').valid, false));
t('BP claim kind', () => assert.equal(v('0200123456').kind, 'bp-claim'));
t('BP claim code', () => assert.equal(v('0200123456').codes[0], 'bp-claim-form'));
t('BP claim shows BP form', () => assert.equal(v('0200123456').bpNumber, '200123456'));
t('BP claim wording', () =>
  assert.ok(v('0200123456').warnings.join(' ').includes('not the TIN itself')));
t('BP claim BP form wording', () =>
  assert.ok(v('0200123456').warnings.join(' ').includes('The 9-digit BP form is 200123456')));
t('BP number warning', () => assert.equal(v('200123456').status, 'warning'));
t('BP number kind', () => assert.equal(v('200123456').kind, 'bp-number'));
t('BP number code', () => assert.equal(v('200123456').codes[0], 'bp-number'));
t('BP number claim form', () => assert.equal(v('200123456').claimForm, '0200123456'));
t('BP number grouped', () => assert.equal(v('200123456').formatted, '200 123 456'));
t('BP number wording', () =>
  assert.ok(v('200123456').warnings.join(' ').includes('not the current TIN')));
t('BP number claim wording', () =>
  assert.ok(v('200123456').warnings.join(' ').includes('leading 0: 0200123456')));
t('BP number portal wording', () =>
  assert.ok(v('200123456').warnings.join(' ').includes('mytaxselfservice.zimra.co.zw')));
t('unusual prefix warning', () => assert.equal(v('3012345678').status, 'warning'));
t('unusual prefix not valid', () => assert.equal(v('3012345678').valid, false));
t('unusual prefix kind', () => assert.equal(v('3012345678').kind, 'tin-unusual-prefix'));
t('unusual prefix code', () => assert.equal(v('3012345678').codes[0], 'unusual-first-digit'));
t('unusual prefix wording', () =>
  assert.ok(v('3012345678').warnings.join(' ').includes('Only 1 for an individual and 2 for an organisation')));
t('unusual 9 prefix warning', () => assert.equal(v('9012345678').status, 'warning'));
t('sequential warning', () => assert.equal(v('1234567890').status, 'warning'));
t('sequential code', () => assert.equal(v('1234567890').codes[0], 'sequential'));
t('descending sequential warning', () => assert.equal(v('2109876543').status, 'warning'));
t('sequential wording', () =>
  assert.ok(v('1234567890').warnings.join(' ').includes('looks illustrative or made up')));

/* Invalid shapes, specific reasons */
t('placeholder individual invalid', () => assert.equal(v('1111111111').errorCode, 'placeholder'));
t('placeholder status invalid', () => assert.equal(v('1111111111').status, 'invalid'));
t('placeholder organisation invalid', () => assert.equal(v('2222222222').errorCode, 'placeholder'));
t('zero placeholder invalid', () => assert.equal(v('0000000000').errorCode, 'placeholder'));
t('placeholder BP invalid', () => assert.equal(v('111111111').errorCode, 'placeholder'));
t('too short invalid', () => assert.equal(v('12345').errorCode, 'bad-length'));
t('too short count', () => assert.ok(v('12345').error.includes('has 5 digits')));
t('too short wording', () => assert.ok(v('12345').error.includes('too short')));
t('8 digits invalid', () => assert.equal(v('10123456').errorCode, 'bad-length'));
t('too long invalid', () => assert.equal(v('10123456789').errorCode, 'bad-length'));
t('too long wording', () => assert.ok(v('10123456789').error.includes('too long')));
t('letters invalid', () => assert.equal(v('ZW1012345678').errorCode, 'bad-letters'));
t('letters wording', () =>
  assert.ok(v('ZW1012345678').error.includes('Letters are not part of a ZIMRA TIN')));

/* Honesty notes */
t('honesty well formed only', () =>
  assert.ok(v('1012345678').notes.join(' ').includes('Well formed only')));
t('honesty never issued', () =>
  assert.ok(v('1012345678').notes.join(' ').includes('never that it was issued')));
t('honesty no check digit', () =>
  assert.ok(v('1012345678').notes.join(' ').includes('No check digit has been published')));
t('honesty official portal', () =>
  assert.ok(v('1012345678').notes.join(' ').includes('mytaxselfservice.zimra.co.zw')));
t('honesty no public directory', () =>
  assert.ok(v('1012345678').notes.join(' ').includes('no public TIN directory')));
t('honesty ITF263', () =>
  assert.ok(v('1012345678').notes.join(' ').includes('ITF263')));
t('honesty FDMS', () =>
  assert.ok(v('1012345678').notes.join(' ').includes('FDMS portal')));

/* Bad input and ES */
t('empty invalid', () => assert.equal(v('').errorCode, 'empty'));
t('null invalid', () => assert.equal(validateZwTin(null).errorCode, 'empty'));
t('separators only empty', () => assert.equal(v(' - ').errorCode, 'empty'));
t('bad chars invalid', () => assert.equal(v('101234567!').errorCode, 'bad-chars'));
t('ES empty message', () => assert.ok(v('', 'es').error.includes('Escribe un TIN de ZIMRA')));
t('ES honesty note', () =>
  assert.ok(v('1012345678', 'es').notes.join(' ').includes('nunca que haya sido emitido')));
t('ES holder organisation', () =>
  assert.equal(v('2012345678', 'es').holderType, 'Organización o empresa'));
t('ES BP warning', () =>
  assert.ok(v('200123456', 'es').warnings.join(' ').includes('No es el TIN actual')));
t('ES BP claim warning', () =>
  assert.ok(v('0200123456', 'es').warnings.join(' ').includes('no el TIN en sí')));

/* Helpers and samples */
t('parse alias', () => assert.equal(parseZwTin, validateZwTin));
t('samples are 8', () => assert.equal(SAMPLE_ZW_NUMBERS.length, 8));
t('sample verdicts', () => {
  assert.deepEqual(SAMPLE_ZW_NUMBERS.map((s) => v(s.value).status),
    ['valid', 'valid', 'warning', 'warning', 'warning', 'warning', 'invalid', 'invalid']);
});
t('formats have en and es', () => assert.ok(ZW_FORMATS.every((f) => f.en && f.es && f.code)));

/* Bulk */
t('bulk counts', () => {
  const b = bulkValidateZwTin('1012345678\n2012345678\n200123456\n0200123456\n3012345678\n1111111111\n12345\n\n');
  assert.equal(b.rows.length, 7);
  assert.equal(b.validCount, 2);
  assert.equal(b.warningCount, 3);
  assert.equal(b.invalidCount, 2);
  assert.equal(b.truncated, false);
});
t('bulk truncation at 100', () => {
  const b = bulkValidateZwTin(Array(105).fill('1012345678').join('\n'));
  assert.equal(b.rows.length, 100);
  assert.equal(b.truncated, true);
});
t('bulk empty', () => assert.equal(bulkValidateZwTin('').rows.length, 0));
t('bulk row keeps input', () => {
  assert.equal(bulkValidateZwTin('200123456').rows[0].input, '200123456');
});

console.log('zw-tin utils tests passed:', n);
