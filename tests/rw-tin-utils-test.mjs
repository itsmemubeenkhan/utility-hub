import assert from 'node:assert/strict';
import {
  validateRwTin,
  parseRwTin,
  bulkValidateRwTin,
  RW_TYPES,
  RW_FORMATS,
  SAMPLE_RW_NUMBERS,
} from '/home/hatch/workspace/utility-hub/lib/rw-tin-utils.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };
const v = (s, lang = 'en') => validateRwTin(s, lang);

/* Current 9-digit TIN shape */
t('illustrative TIN valid', () => assert.equal(v('100123456').status, 'valid'));
t('valid flag true', () => assert.equal(v('100123456').valid, true));
t('kind tin', () => assert.equal(v('100123456').kind, 'tin'));
t('RRA guide example valid', () => assert.equal(v('100005050').status, 'valid'));
t('digit count 9', () => assert.equal(v('100123456').digitCount, 9));
t('canonical form', () => assert.equal(v('100123456').canonical, '100123456'));
t('compact form', () => assert.equal(v('100123456').compact, '100123456'));
t('grouped form', () => assert.equal(v('100123456').formatted, '100 123 456'));
t('prefix first two digits', () => assert.equal(v('100123456').prefix, '10'));
t('serial remaining digits', () => assert.equal(v('100123456').serial, '0123456'));
t('no check digit', () => assert.equal(v('100123456').checkDigit, null));
t('holder same format', () =>
  assert.equal(v('100123456').holderType, 'Individual or business (same format)'));
t('no branch by default', () => assert.equal(v('100123456').branchId, null));
t('types list', () => assert.deepEqual(Object.keys(RW_TYPES),
  ['tin', 'tin-unusual-prefix', 'ebm-placeholder']));

/* Normalization */
t('spaces stripped', () => assert.equal(v('100 123 456').canonical, '100123456'));
t('hyphens stripped', () => assert.equal(v('100-123-456').canonical, '100123456'));
t('dots stripped', () => assert.equal(v('100.123.456').canonical, '100123456'));
t('spaces and dots valid', () => assert.equal(v('100.123 456').status, 'valid'));

/* Branch bhfId decoding */
t('branch head office valid', () => assert.equal(v('100123456-00').status, 'valid'));
t('branch id decoded', () => assert.equal(v('100123456-00').branchId, '00'));
t('branch head meaning', () =>
  assert.equal(v('100123456-00').branchMeaning, '00 means the head office'));
t('branch form', () => assert.equal(v('100123456-00').branchForm, '100123456-00'));
t('branch canonical is TIN only', () =>
  assert.equal(v('100123456-00').canonical, '100123456'));
t('branch office valid', () => assert.equal(v('100123456-01').status, 'valid'));
t('branch office meaning', () =>
  assert.ok(v('100123456-01').branchMeaning.includes('means a branch')));
t('branch note separate', () =>
  assert.ok(v('100123456-00').notes.join(' ').includes('not part of the TIN')));
t('11 digits branch decoded', () => assert.equal(v('10012345600').branchId, '00'));
t('11 digits valid', () => assert.equal(v('10012345601').status, 'valid'));
t('11 digits canonical', () => assert.equal(v('10012345601').canonical, '100123456'));
t('branch with unusual TIN warns', () =>
  assert.equal(v('200123456-00').status, 'warning'));
t('branch with unusual keeps branch', () =>
  assert.equal(v('200123456-00').branchId, '00'));

/* Warning tiers */
t('unusual prefix warning', () => assert.equal(v('200123456').status, 'warning'));
t('unusual prefix not valid', () => assert.equal(v('200123456').valid, false));
t('unusual prefix kind', () => assert.equal(v('200123456').kind, 'tin-unusual-prefix'));
t('unusual prefix code', () => assert.equal(v('200123456').codes[0], 'unusual-prefix'));
t('unusual prefix value', () => assert.equal(v('200123456').prefix, '20'));
t('unusual wording', () =>
  assert.ok(v('200123456').warnings.join(' ').includes('Only the 10 start is documented')));
t('unusual not hard-invalid wording', () =>
  assert.ok(v('200123456').warnings.join(' ').includes('not treated as hard-invalid')));
t('sequential warning', () => assert.equal(v('123456789').status, 'warning'));
t('sequential code', () => assert.equal(v('123456789').codes[0], 'sequential'));
t('sequential wording', () =>
  assert.ok(v('123456789').warnings.join(' ').includes('looks illustrative or made up')));
t('EBM zero placeholder warning', () => assert.equal(v('000000000').status, 'warning'));
t('EBM zero not valid', () => assert.equal(v('000000000').valid, false));
t('EBM zero kind', () => assert.equal(v('000000000').kind, 'ebm-placeholder'));
t('EBM zero code', () =>
  assert.equal(v('000000000').codes[0], 'ebm-no-tin-placeholder'));
t('EBM zero wording', () =>
  assert.ok(v('000000000').warnings.join(' ').includes('not a real TIN')));
t('EBM nine placeholder warning', () => assert.equal(v('999999999').status, 'warning'));
t('EBM nine code', () =>
  assert.equal(v('999999999').codes[0], 'ebm-no-tin-placeholder'));

/* Invalid shapes, specific reasons */
t('placeholder invalid', () => assert.equal(v('111111111').errorCode, 'placeholder'));
t('placeholder status invalid', () => assert.equal(v('111111111').status, 'invalid'));
t('placeholder twos invalid', () => assert.equal(v('222222222').errorCode, 'placeholder'));
t('national ID invalid', () =>
  assert.equal(v('1199880012345678').errorCode, 'national-id'));
t('national ID status', () => assert.equal(v('1199880012345678').status, 'invalid'));
t('national ID wording', () =>
  assert.ok(v('1199880012345678').error.includes('looks like a Rwandan national ID')));
t('national ID digit count', () => assert.equal(v('1199880012345678').digitCount, 16));
t('too short invalid', () => assert.equal(v('10012345').errorCode, 'bad-length'));
t('too short count', () => assert.ok(v('10012345').error.includes('has 8 digits')));
t('too short wording', () => assert.ok(v('10012345').error.includes('too short')));
t('10 digits invalid', () => assert.equal(v('1001234567').errorCode, 'bad-length'));
t('10 digits count', () => assert.ok(v('1001234567').error.includes('has 10 digits')));
t('12 digits too long', () => assert.ok(v('100123456789').error.includes('too long')));
t('letters invalid', () => assert.equal(v('RW100123456').errorCode, 'bad-letters'));
t('letters wording', () =>
  assert.ok(v('RW100123456').error.includes('Letters are not part of an RRA TIN')));

/* Honesty notes */
t('honesty well formed only', () =>
  assert.ok(v('100123456').notes.join(' ').includes('Well formed only')));
t('honesty never issued', () =>
  assert.ok(v('100123456').notes.join(' ').includes('never that it was issued')));
t('honesty no check digit', () =>
  assert.ok(v('100123456').notes.join(' ').includes('no check digit has been published')));
t('honesty no public search', () =>
  assert.ok(v('100123456').notes.join(' ').includes('no public search by TIN')));
t('honesty official domains', () =>
  assert.ok(v('100123456').notes.join(' ').includes('etax.rra.gov.rw')));
t('honesty VAT is TIN', () =>
  assert.ok(v('100123456').notes.join(' ').includes('VAT number of a VAT-registered taxpayer is the TIN')));
t('honesty RDB company code', () =>
  assert.ok(v('100123456').notes.join(' ').includes('company code on the RDB registration certificate')));

/* Bad input and ES */
t('empty invalid', () => assert.equal(v('').errorCode, 'empty'));
t('null invalid', () => assert.equal(validateRwTin(null).errorCode, 'empty'));
t('separators only empty', () => assert.equal(v(' - . ').errorCode, 'empty'));
t('bad chars invalid', () => assert.equal(v('10012345!').errorCode, 'bad-chars'));
t('ES empty message', () => assert.ok(v('', 'es').error.includes('Escribe un TIN de la RRA')));
t('ES honesty note', () =>
  assert.ok(v('100123456', 'es').notes.join(' ').includes('nunca que haya sido emitido')));
t('ES holder', () =>
  assert.equal(v('100123456', 'es').holderType, 'Persona o empresa (mismo formato)'));
t('ES unusual warning', () =>
  assert.ok(v('200123456', 'es').warnings.join(' ').includes('Solo el inicio 10 está documentado')));
t('ES EBM placeholder warning', () =>
  assert.ok(v('000000000', 'es').warnings.join(' ').includes('no un TIN real')));
t('ES branch meaning', () =>
  assert.equal(v('100123456-00', 'es').branchMeaning, '00 significa la oficina principal'));

/* Helpers and samples */
t('parse alias', () => assert.equal(parseRwTin, validateRwTin));
t('samples are 8', () => assert.equal(SAMPLE_RW_NUMBERS.length, 8));
t('sample verdicts', () => {
  assert.deepEqual(SAMPLE_RW_NUMBERS.map((s) => v(s.value).status),
    ['valid', 'valid', 'valid', 'warning', 'warning', 'warning', 'warning', 'invalid']);
});
t('formats have en and es', () => assert.ok(RW_FORMATS.every((f) => f.en && f.es && f.code)));

/* Bulk */
t('bulk counts', () => {
  const b = bulkValidateRwTin('100123456\n100005050\n100123456-00\n200123456\n000000000\n111111111\n12345\n\n');
  assert.equal(b.rows.length, 7);
  assert.equal(b.validCount, 3);
  assert.equal(b.warningCount, 2);
  assert.equal(b.invalidCount, 2);
  assert.equal(b.truncated, false);
});
t('bulk truncation at 100', () => {
  const b = bulkValidateRwTin(Array(105).fill('100123456').join('\n'));
  assert.equal(b.rows.length, 100);
  assert.equal(b.truncated, true);
});
t('bulk empty', () => assert.equal(bulkValidateRwTin('').rows.length, 0));
t('bulk row keeps input', () => {
  assert.equal(bulkValidateRwTin('100123456-00').rows[0].input, '100123456-00');
});

console.log('rw-tin utils tests passed:', n);
