import assert from 'node:assert/strict';
import {
  validateNgTin,
  parseNgTin,
  bulkValidateNgTin,
  NG_TYPES,
  NG_FORMATS,
  SAMPLE_NG_NUMBERS,
} from '/home/hatch/workspace/utility-hub/lib/ng-tin-utils.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };
const v = (s, lang = 'en') => validateNgTin(s, lang);

/* Current 13-digit Tax ID shape */
t('illustrative 13 digits valid', () => assert.equal(v('1122334455667').status, 'valid'));
t('valid flag true', () => assert.equal(v('1122334455667').valid, true));
t('kind tax-id', () => assert.equal(v('1122334455667').kind, 'tax-id'));
t('digit count 13', () => assert.equal(v('1122334455667').digitCount, 13));
t('canonical form', () => assert.equal(v('1122334455667').canonical, '1122334455667'));
t('compact form', () => assert.equal(v('1122334455667').compact, '1122334455667'));
t('grouped form', () => assert.equal(v('1122334455667').formatted, '1122 3344 55667'));
t('no check digit', () => assert.equal(v('1122334455667').checkDigit, null));
t('holder tax id', () =>
  assert.equal(v('1122334455667').holderType, 'Individual (via NIN) or business (via CAC)'));
t('types list', () => assert.deepEqual(Object.keys(NG_TYPES),
  ['tax-id', 'nin', 'legacy-tin-10', 'legacy-12', 'cac-rc', 'cac-bn', 'cac-it']));

/* Normalization */
t('spaces stripped', () => assert.equal(v('1122 3344 55667').canonical, '1122334455667'));
t('hyphens stripped', () => assert.equal(v('1122-3344-55667').canonical, '1122334455667'));
t('lowercase CAC normalized', () => assert.equal(v('rc1234567').canonical, 'RC1234567'));
t('CAC separator stripped', () => assert.equal(v('RC 1234567').canonical, 'RC1234567'));

/* Warning tiers */
t('sequential warning', () => assert.equal(v('1234567890123').status, 'warning'));
t('sequential not valid', () => assert.equal(v('1234567890123').valid, false));
t('sequential code', () => assert.equal(v('1234567890123').codes[0], 'sequential'));
t('descending sequential warning', () => assert.equal(v('9876543210987').status, 'warning'));
t('sequential wording', () =>
  assert.ok(v('1234567890123').warnings.join(' ').includes('looks illustrative or made up')));
t('NIN warning', () => assert.equal(v('11223344556').status, 'warning'));
t('NIN kind', () => assert.equal(v('11223344556').kind, 'nin'));
t('NIN code', () => assert.equal(v('11223344556').codes[0], 'nin-shaped'));
t('NIN not tax id wording', () =>
  assert.ok(v('11223344556').warnings.join(' ').includes('The NIN itself is not the Tax ID')));
t('NIN portal wording', () =>
  assert.ok(v('11223344556').warnings.join(' ').includes('taxid.nrs.gov.ng')));
t('NIN lookalike warning', () =>
  assert.ok(v('11223344556').warnings.join(' ').includes('Never type a NIN on a lookalike site')));
t('legacy 10 warning', () => assert.equal(v('1122334455').status, 'warning'));
t('legacy 10 kind', () => assert.equal(v('1122334455').kind, 'legacy-tin-10'));
t('legacy 10 wording', () =>
  assert.ok(v('1122334455').warnings.join(' ').includes('single 13-digit Tax ID from 1 January 2026')));
t('legacy 12 warning', () => assert.equal(v('112233445566').status, 'warning'));
t('legacy 12 kind', () => assert.equal(v('112233445566').kind, 'legacy-12'));
t('legacy 12 wording', () =>
  assert.ok(v('112233445566').warnings.join(' ').includes('legacy or ambiguous')));
t('CAC RC warning', () => assert.equal(v('RC1234567').status, 'warning'));
t('CAC RC kind', () => assert.equal(v('RC1234567').kind, 'cac-rc'));
t('CAC RC holder', () => assert.equal(v('RC1234567').holderType, 'Company'));
t('CAC RC prefix', () => assert.equal(v('RC1234567').prefix, 'RC'));
t('CAC RC serial', () => assert.equal(v('RC1234567').serial, '1234567'));
t('CAC BN kind', () => assert.equal(v('BN7654321').kind, 'cac-bn'));
t('CAC BN holder', () => assert.equal(v('BN7654321').holderType, 'Business name'));
t('CAC IT kind', () => assert.equal(v('IT1234567').kind, 'cac-it'));
t('CAC IT holder', () => assert.equal(v('IT1234567').holderType, 'Incorporated trustees'));
t('CAC not tax id wording', () =>
  assert.ok(v('RC1234567').warnings.join(' ').includes('not a Tax ID')));
t('CAC corporate tab wording', () =>
  assert.ok(v('RC1234567').warnings.join(' ').includes('Corporate tab at taxid.nrs.gov.ng')));

/* Invalid shapes, specific reasons */
t('placeholder 13 invalid', () => assert.equal(v('1111111111111').errorCode, 'placeholder'));
t('placeholder status invalid', () => assert.equal(v('1111111111111').status, 'invalid'));
t('placeholder 11 invalid', () => assert.equal(v('11111111111').errorCode, 'placeholder'));
t('too short invalid', () => assert.equal(v('12345').errorCode, 'bad-length'));
t('too short count', () => assert.ok(v('12345').error.includes('has 5 digits')));
t('too short wording', () => assert.ok(v('12345').error.includes('too short')));
t('too long invalid', () => assert.equal(v('11223344556678').errorCode, 'bad-length'));
t('too long wording', () => assert.ok(v('11223344556678').error.includes('too long')));
t('9 digits invalid', () => assert.equal(v('112233445').errorCode, 'bad-length'));
t('letters invalid', () => assert.equal(v('AB12345678901').errorCode, 'bad-letters'));
t('letters wording', () =>
  assert.ok(v('AB12345678901').error.includes('Letters are not part of a Nigeria Tax ID')));
t('CAC too few digits invalid', () => assert.equal(v('RC123').errorCode, 'cac-length'));
t('CAC length wording', () => assert.ok(v('RC123').error.includes('4 to 10 digits')));

/* Honesty notes */
t('honesty well formed only', () =>
  assert.ok(v('1122334455667').notes.join(' ').includes('Well formed only')));
t('honesty never issued', () =>
  assert.ok(v('1122334455667').notes.join(' ').includes('never that it was issued')));
t('honesty no check digit', () =>
  assert.ok(v('1122334455667').notes.join(' ').includes('No check digit has been published')));
t('honesty official portal', () =>
  assert.ok(v('1122334455667').notes.join(' ').includes('only at taxid.nrs.gov.ng')));
t('honesty mirror', () =>
  assert.ok(v('1122334455667').notes.join(' ').includes('taxid.jrb.gov.ng')));
t('honesty lookalike', () =>
  assert.ok(v('1122334455667').notes.join(' ').includes('Never type a NIN on a lookalike site')));

/* Bad input and ES */
t('empty invalid', () => assert.equal(v('').errorCode, 'empty'));
t('null invalid', () => assert.equal(validateNgTin(null).errorCode, 'empty'));
t('separators only empty', () => assert.equal(v(' - ').errorCode, 'empty'));
t('bad chars invalid', () => assert.equal(v('112233445566!').errorCode, 'bad-chars'));
t('ES empty message', () => assert.ok(v('', 'es').error.includes('Escribe un Tax ID de Nigeria')));
t('ES honesty note', () =>
  assert.ok(v('1122334455667', 'es').notes.join(' ').includes('nunca que haya sido emitido')));
t('ES holder tax id', () =>
  assert.equal(v('1122334455667', 'es').holderType, 'Persona (vía NIN) o negocio (vía CAC)'));
t('ES NIN warning', () =>
  assert.ok(v('11223344556', 'es').warnings.join(' ').includes('El NIN en sí no es el Tax ID')));
t('ES CAC warning', () =>
  assert.ok(v('RC1234567', 'es').warnings.join(' ').includes('no un Tax ID')));

/* Helpers and samples */
t('parse alias', () => assert.equal(parseNgTin, validateNgTin));
t('samples are 8', () => assert.equal(SAMPLE_NG_NUMBERS.length, 8));
t('sample verdicts', () => {
  assert.deepEqual(SAMPLE_NG_NUMBERS.map((s) => v(s.value).status),
    ['valid', 'warning', 'warning', 'warning', 'warning', 'warning', 'warning', 'invalid']);
});
t('formats have en and es', () => assert.ok(NG_FORMATS.every((f) => f.en && f.es && f.code)));

/* Bulk */
t('bulk counts', () => {
  const b = bulkValidateNgTin('1122334455667\n11223344556\nRC1234567\n1234567890123\n1111111111111\n12345\n\n');
  assert.equal(b.rows.length, 6);
  assert.equal(b.validCount, 1);
  assert.equal(b.warningCount, 3);
  assert.equal(b.invalidCount, 2);
  assert.equal(b.truncated, false);
});
t('bulk truncation at 100', () => {
  const b = bulkValidateNgTin(Array(105).fill('1122334455667').join('\n'));
  assert.equal(b.rows.length, 100);
  assert.equal(b.truncated, true);
});
t('bulk empty', () => assert.equal(bulkValidateNgTin('').rows.length, 0));
t('bulk row keeps input', () => {
  assert.equal(bulkValidateNgTin('RC1234567').rows[0].input, 'RC1234567');
});

console.log('ng-tin utils tests passed:', n);
