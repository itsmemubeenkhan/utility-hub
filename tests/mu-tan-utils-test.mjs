import assert from 'node:assert/strict';
import {
  validateMuTan,
  parseMuTan,
  bulkValidateMuTan,
  MU_TYPES,
  MU_FORMATS,
  SAMPLE_MU_NUMBERS,
} from '/home/hatch/workspace/utility-hub/lib/mu-tan-utils.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };
const v = (s, lang = 'en') => validateMuTan(s, lang);

/* Individual classes: first digit 1, 5, 7, 8 (illustrative samples) */
for (const sample of ['13579246', '52468137', '71357924', '84628135']) {
  t('individual valid ' + sample, () => assert.equal(v(sample).status, 'valid'));
  t('individual kind ' + sample, () => assert.equal(v(sample).kind, 'individual'));
  t('individual first digit ' + sample, () => assert.equal(v(sample).firstDigit, sample[0]));
  t('individual holder ' + sample, () => assert.equal(v(sample).holderType, 'Individual'));
}

/* Entity classes: first digit 2, 3 */
for (const sample of ['24681357', '35792468']) {
  t('entity valid ' + sample, () => assert.equal(v(sample).status, 'valid'));
  t('entity kind ' + sample, () => assert.equal(v(sample).kind, 'entity'));
  t('entity holder ' + sample, () => assert.equal(v(sample).holderType, 'Entity'));
}

t('valid flag', () => assert.equal(v('13579246').valid, true));
t('canonical', () => assert.equal(v('13579246').canonical, '13579246'));
t('compact', () => assert.equal(v('13579246').compact, '13579246'));
t('grouped', () => assert.equal(v('13579246').formatted, '1357 9246'));
t('type digit alias', () => assert.equal(v('13579246').typeDigit, '1'));
t('remaining digits', () => assert.equal(v('13579246').serial, '3579246'));
t('serial length', () => assert.equal(v('13579246').serialLength, 7));
t('digit count', () => assert.equal(v('13579246').digitCount, 8));
t('no check digit', () => assert.equal(v('13579246').checkDigit, null));
t('no checksum', () => assert.equal(v('13579246').checksumValid, null));
t('individual meaning', () =>
  assert.ok(v('13579246').prefixMeaning.includes('individuals start with 1, 5, 7 or 8')));
t('entity meaning', () =>
  assert.ok(v('24681357').prefixMeaning.includes('entities start with 2 or 3')));
t('types list', () => assert.deepEqual(Object.keys(MU_TYPES),
  ['individual', 'entity', 'brn-company', 'brn-individual', 'brn-possible', 'nid-like']));

/* Normalisation */
t('spaces tolerated', () => assert.equal(v('1357 9246').canonical, '13579246'));
t('hyphens tolerated', () => assert.equal(v('1357-9246').status, 'valid'));
t('dots tolerated', () => assert.equal(v('1357.9246').status, 'valid'));
t('outer spaces trimmed', () => assert.equal(v('  24681357  ').status, 'valid'));

/* Unassigned first digits 0, 4, 6, 9 are invalid */
for (const sample of ['03579246', '43579246', '63579246', '93579246']) {
  t('unassigned invalid ' + sample, () => assert.equal(v(sample).status, 'invalid'));
  t('unassigned code ' + sample, () => assert.equal(v(sample).errorCode, 'unassigned-first-digit'));
}
t('unassigned wording', () =>
  assert.ok(v('43579246').error.includes('0, 4, 6 and 9 are not assigned')));

/* BRN and NID/NIC warning tiers */
t('BRN company warning', () => assert.equal(v('C24681357').status, 'warning'));
t('BRN company kind', () => assert.equal(v('C24681357').kind, 'brn-company'));
t('BRN company code', () => assert.ok(v('C24681357').codes.includes('brn-company')));
t('BRN company wording', () =>
  assert.ok(v('C24681357').warnings.join(' ').includes('Business Registration Number')));
t('BRN company both numbers', () =>
  assert.ok(v('C24681357').warnings.join(' ').includes('need both numbers')));
t('BRN lowercase normalised', () => assert.equal(v('c24681357').kind, 'brn-company'));
t('BRN individual warning', () => assert.equal(v('I13579246').status, 'warning'));
t('BRN individual kind', () => assert.equal(v('I13579246').kind, 'brn-individual'));
t('BRN possible warning', () => assert.equal(v('X24681357').status, 'warning'));
t('BRN possible kind', () => assert.equal(v('X24681357').kind, 'brn-possible'));
t('BRN possible wording C or I', () =>
  assert.ok(v('X24681357').warnings.join(' ').includes('C for a company or I for an individual')));
t('NID warning', () => assert.equal(v('13579246813579').status, 'warning'));
t('NID kind', () => assert.equal(v('13579246813579').kind, 'nid-like'));
t('NID wording', () =>
  assert.ok(v('13579246813579').warnings.join(' ').includes('NID/NIC national identity number')));
t('NID lost TAN route', () =>
  assert.ok(v('13579246813579').warnings.join(' ').includes('Taxpayer Portal')));

/* Placeholder and sequential shapes */
t('all-zero invalid', () => assert.equal(v('00000000').errorCode, 'all-zero'));
t('repeated digit placeholder', () => assert.equal(v('11111111').errorCode, 'placeholder'));
t('repeated entity placeholder', () => assert.equal(v('22222222').status, 'invalid'));
t('sequential up warning', () => assert.equal(v('12345678').status, 'warning'));
t('sequential up code', () => assert.ok(v('12345678').codes.includes('sequential')));
t('sequential down warning', () => assert.equal(v('87654321').status, 'warning'));
t('sequential not valid', () => assert.equal(v('12345678').valid, false));

/* Invalid shapes, specific reasons */
t('too short invalid', () => assert.equal(v('1357924').errorCode, 'bad-length'));
t('too short count', () => assert.ok(v('1357924').error.includes('7 digits')));
t('too long invalid', () => assert.equal(v('135792468').errorCode, 'bad-length'));
t('letters inside invalid', () => assert.equal(v('1357924A').errorCode, 'bad-chars'));
t('bad chars invalid', () => assert.equal(v('1357924!').errorCode, 'bad-chars'));

/* Honesty notes */
t('honesty well formed only', () =>
  assert.ok(v('13579246').notes.join(' ').includes('Well formed only')));
t('honesty never issued', () =>
  assert.ok(v('13579246').notes.join(' ').includes('never that the TAN was issued')));
t('honesty no check digit published', () =>
  assert.ok(v('13579246').notes.join(' ').includes('no check digit is published')));
t('honesty OECD sheet', () =>
  assert.ok(v('13579246').notes.join(' ').includes('OECD Mauritius TIN sheet')));
t('honesty no public online verification', () =>
  assert.ok(v('13579246').notes.join(' ').includes('no public online TAN verification tool')));
t('honesty VAT same as TAN', () =>
  assert.ok(v('13579246').notes.join(' ').includes('VAT Registration Number is the same as the TAN')));
t('honesty VAT list route', () =>
  assert.ok(v('13579246').notes.join(' ').includes('List of VAT Registered Persons')));

/* Bad input and ES */
t('empty invalid', () => assert.equal(v('').errorCode, 'empty'));
t('null invalid', () => assert.equal(validateMuTan(null).errorCode, 'empty'));
t('separators only empty', () => assert.equal(v(' - . ').errorCode, 'empty'));
t('ES empty message', () => assert.ok(v('', 'es').error.includes('Escribe un TAN de Mauricio')));
t('ES honesty note', () =>
  assert.ok(v('13579246', 'es').notes.join(' ').includes('nunca que el TAN haya sido emitido')));
t('ES holder', () => assert.equal(v('13579246', 'es').holderType, 'Persona individual'));
t('ES unassigned wording', () =>
  assert.ok(v('43579246', 'es').error.includes('no están asignados')));
t('ES BRN warning', () =>
  assert.ok(v('C24681357', 'es').warnings.join(' ').includes('Business Registration Number')));
t('ES NID warning', () =>
  assert.ok(v('13579246813579', 'es').warnings.join(' ').includes('identidad nacional')));

/* Helpers and samples */
t('parse alias', () => assert.equal(parseMuTan, validateMuTan));
t('samples are 8', () => assert.equal(SAMPLE_MU_NUMBERS.length, 8));
t('sample verdicts', () => {
  assert.deepEqual(SAMPLE_MU_NUMBERS.map((s) => v(s.value).status),
    ['valid', 'valid', 'valid', 'valid', 'valid', 'valid', 'warning', 'invalid']);
});
t('sample kinds', () => {
  assert.deepEqual(SAMPLE_MU_NUMBERS.map((s) => v(s.value).kind),
    ['individual', 'individual', 'individual', 'individual', 'entity', 'entity', 'brn-company', null]);
});
t('formats have en and es', () => assert.ok(MU_FORMATS.every((f) => f.en && f.es && f.code)));

/* Bulk */
t('bulk counts', () => {
  const b = bulkValidateMuTan('13579246\n24681357\nC24681357\n12345678\n43579246\n12345\n\n');
  assert.equal(b.rows.length, 6);
  assert.equal(b.validCount, 2);
  assert.equal(b.warningCount, 2);
  assert.equal(b.invalidCount, 2);
  assert.equal(b.truncated, false);
});
t('bulk truncation at 100', () => {
  const b = bulkValidateMuTan(Array(105).fill('13579246').join('\n'));
  assert.equal(b.rows.length, 100);
  assert.equal(b.truncated, true);
});
t('bulk empty', () => assert.equal(bulkValidateMuTan('').rows.length, 0));
t('bulk row keeps input', () => {
  assert.equal(bulkValidateMuTan('1357 9246').rows[0].input, '1357 9246');
});

console.log('mu-tan utils tests passed:', n);
