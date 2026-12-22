import assert from 'node:assert/strict';
import {
  validateKeKra,
  parseKeKra,
  bulkValidateKeKra,
  KE_HOLDER_TYPES,
  KE_FORMATS,
  SAMPLE_KE_NUMBERS,
} from '/home/hatch/workspace/utility-hub/lib/ke-kra-utils.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };
const v = (s, lang = 'en') => validateKeKra(s, lang);

/* Individual A PIN */
t('individual sample valid', () => assert.equal(v('A123456789Z').status, 'valid'));
t('valid flag true', () => assert.equal(v('A123456789Z').valid, true));
t('kind individual', () => assert.equal(v('A123456789Z').kind, 'kra-pin-individual'));
t('prefix A', () => assert.equal(v('A123456789Z').prefix, 'A'));
t('holder individual', () => assert.equal(v('A123456789Z').holderType, 'Individual or sole proprietor'));
t('prefix meaning sole proprietor', () =>
  assert.ok(v('A123456789Z').prefixMeaning.includes('no separate business PIN')));
t('serial decoded', () => assert.equal(v('A123456789Z').serial, '123456789'));
t('serial length 9', () => assert.equal(v('A123456789Z').serialLength, 9));
t('final letter decoded', () => assert.equal(v('A123456789Z').finalLetter, 'Z'));
t('check char alias', () => assert.equal(v('A123456789Z').checkChar, 'Z'));
t('canonical form', () => assert.equal(v('A123456789Z').canonical, 'A123456789Z'));
t('compact form', () => assert.equal(v('A123456789Z').compact, 'A123456789Z'));
t('lowercase normalized', () => assert.equal(v('a123456789z').canonical, 'A123456789Z'));
t('spaces stripped', () => assert.equal(v('A123 456789 Z').canonical, 'A123456789Z'));
t('hyphens stripped', () => assert.equal(v('A-123456789-Z').canonical, 'A123456789Z'));
t('final letter note no algorithm', () =>
  assert.ok(v('A123456789Z').notes.join(' ').includes('no check-character algorithm')));
t('honesty note format only', () =>
  assert.ok(v('A123456789Z').notes.join(' ').includes('Format and structure only')));
t('honesty note not issued', () =>
  assert.ok(v('A123456789Z').notes.join(' ').includes('never that KRA issued this number')));
t('honesty note iTax checker', () =>
  assert.ok(v('A123456789Z').notes.join(' ').includes('KRA iTax PIN Checker at itax.kra.go.ke')));
t('honesty note no login security stamp', () =>
  assert.ok(v('A123456789Z').notes.join(' ').includes('needs no login: enter the PIN and the security stamp, then Consult')));
t('honesty note not TCC', () =>
  assert.ok(v('A123456789Z').notes.join(' ').includes('not a Tax Compliance Certificate')));

/* Non-individual P PIN */
t('company sample valid', () => assert.equal(v('P123456789Z').status, 'valid'));
t('kind non-individual', () => assert.equal(v('P123456789Z').kind, 'kra-pin-non-individual'));
t('prefix P', () => assert.equal(v('P123456789Z').prefix, 'P'));
t('holder non-individual list', () =>
  assert.equal(v('P123456789Z').holderType, 'Company, partnership, trust, club, NGO or other non-individual'));
t('prefix meaning P', () =>
  assert.ok(v('P123456789Z').prefixMeaning.includes('trust, club, NGO')));
t('P lowercase normalized', () => assert.equal(v('p123456789z').canonical, 'P123456789Z'));
t('holder types are A and P', () => assert.deepEqual(Object.keys(KE_HOLDER_TYPES), ['A', 'P']));

/* Invalid shapes, specific reasons */
t('wrong first letter invalid', () => assert.equal(v('X12345678').status, 'invalid'));
t('wrong first letter code present', () => assert.ok(v('X12345678').codes.includes('bad-first-letter')));
t('too short code present', () => assert.ok(v('X12345678').codes.includes('bad-length')));
t('too short count in error', () => assert.ok(v('X12345678').error.includes('has 9 characters')));
t('too short wording', () => assert.ok(v('X12345678').error.includes('too short')));
t('wrong first letter named', () => assert.ok(v('X12345678').error.includes('"X"')));
t('too long invalid', () => assert.equal(v('P12345678912').status, 'invalid'));
t('too long code', () => assert.equal(v('P12345678912').errorCode, 'bad-length'));
t('too long count in error', () => assert.ok(v('P12345678912').error.includes('has 12 characters')));
t('too long wording', () => assert.ok(v('P12345678912').error.includes('too long')));
t('too long final digit also flagged', () =>
  assert.ok(v('P12345678912').codes.includes('bad-final-letter')));
t('digit at end invalid', () => assert.equal(v('A1234567890').status, 'invalid'));
t('digit at end code', () => assert.equal(v('A1234567890').errorCode, 'bad-final-letter'));
t('digit at end wording', () =>
  assert.ok(v('A1234567890').error.includes('ends in 1 final letter, not a digit')));
t('letter in digit block invalid', () => assert.equal(v('A1234B6789Z').errorCode, 'bad-digit-block'));
t('digit block shown in error', () => assert.ok(v('A1234B6789Z').error.includes('"1234B6789"')));
t('digit first invalid', () => assert.ok(v('1123456789Z').codes.includes('bad-first-letter')));
t('placeholder invalid', () => assert.equal(v('A111111111Z').errorCode, 'placeholder'));
t('placeholder P invalid', () => assert.equal(v('P000000000Z').errorCode, 'placeholder'));
t('ten characters invalid', () => assert.equal(v('A12345678Z').errorCode, 'bad-length'));

/* Bad input */
t('empty invalid', () => assert.equal(v('').errorCode, 'empty'));
t('null invalid', () => assert.equal(validateKeKra(null).errorCode, 'empty'));
t('separators only empty', () => assert.equal(v(' - ').errorCode, 'empty'));
t('bad chars invalid', () => assert.equal(v('A123456789!').errorCode, 'bad-chars'));
t('ES empty message', () => assert.ok(v('', 'es').error.includes('Escribe un PIN KRA de Kenia')));
t('ES honesty note', () =>
  assert.ok(v('A123456789Z', 'es').notes.join(' ').includes('no publica ningún algoritmo')));
t('ES iTax checker', () =>
  assert.ok(v('A123456789Z', 'es').notes.join(' ').includes('PIN Checker de KRA iTax en itax.kra.go.ke')));
t('ES holder A', () => assert.equal(v('A123456789Z', 'es').holderType, 'Persona física o comerciante individual'));
t('ES holder P', () => assert.ok(v('P123456789Z', 'es').holderType.includes('fideicomiso, club, ONG')));
t('ES wrong first letter', () =>
  assert.ok(v('X12345678', 'es').error.includes('demasiado corto')));

/* Helpers and samples */
t('parse alias', () => assert.equal(parseKeKra, validateKeKra));
t('samples are 5', () => assert.equal(SAMPLE_KE_NUMBERS.length, 5));
t('sample verdicts', () => {
  assert.deepEqual(SAMPLE_KE_NUMBERS.map((s) => v(s.value).status),
    ['valid', 'valid', 'invalid', 'invalid', 'invalid']);
});
t('formats have en and es', () => assert.ok(KE_FORMATS.every((f) => f.en && f.es && f.code)));

/* Bulk */
t('bulk counts', () => {
  const b = bulkValidateKeKra('A123456789Z\nP123456789Z\nX12345678\nP12345678912\nA1234567890\n\n');
  assert.equal(b.rows.length, 5);
  assert.equal(b.validCount, 2);
  assert.equal(b.warningCount, 0);
  assert.equal(b.invalidCount, 3);
  assert.equal(b.truncated, false);
});
t('bulk truncation at 100', () => {
  const b = bulkValidateKeKra(Array(105).fill('A123456789Z').join('\n'));
  assert.equal(b.rows.length, 100);
  assert.equal(b.truncated, true);
});
t('bulk empty', () => assert.equal(bulkValidateKeKra('').rows.length, 0));
t('bulk row keeps input', () => {
  assert.equal(bulkValidateKeKra('P123456789Z').rows[0].input, 'P123456789Z');
});

console.log('ke-kra utils tests passed:', n);
