import assert from 'node:assert/strict';
import {
  validateMzNuit,
  parseMzNuit,
  bulkValidateMzNuit,
  mzNuitCheckDigit,
  MZ_TYPES,
  MZ_FORMATS,
  SAMPLE_MZ_NUMBERS,
} from '/home/hatch/workspace/utility-hub/lib/mz-nuit-utils.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };
const v = (s, lang = 'en') => validateMzNuit(s, lang);

/* Check-digit rule: weights 8,9,4,5,6,7,8,9, sum mod 11,
   remainder mapped through "01234567891" (10 written as 1).
   Samples are generated with this rule and illustrative. */
t('check digit individual sample', () => assert.equal(mzNuitCheckDigit('13579246'), '2'));
t('check digit collective sample', () => assert.equal(mzNuitCheckDigit('42468135'), '0'));
t('check digit remainder 10 maps to 1', () => assert.equal(mzNuitCheckDigit('10293847'), '1'));
t('check digit unknown-type sample', () => assert.equal(mzNuitCheckDigit('73579246'), '6'));
t('check digit rejects short input', () => assert.equal(mzNuitCheckDigit('123'), null));
t('check digit rejects letters', () => assert.equal(mzNuitCheckDigit('1234567A'), null));
t('check digit null input', () => assert.equal(mzNuitCheckDigit(null), null));

/* Individual: type digit 1 */
t('individual valid', () => assert.equal(v('135792462').status, 'valid'));
t('individual valid flag', () => assert.equal(v('135792462').valid, true));
t('individual kind', () => assert.equal(v('135792462').kind, 'individual'));
t('individual canonical', () => assert.equal(v('135792462').canonical, '135792462'));
t('individual compact', () => assert.equal(v('135792462').compact, '135792462'));
t('individual grouped', () => assert.equal(v('135792462').formatted, '135 792 462'));
t('individual type digit', () => assert.equal(v('135792462').typeDigit, '1'));
t('individual serial', () => assert.equal(v('135792462').serial, '3579246'));
t('individual serial length', () => assert.equal(v('135792462').serialLength, 7));
t('individual digit count', () => assert.equal(v('135792462').digitCount, 9));
t('individual check digit', () => assert.equal(v('135792462').checkDigit, '2'));
t('individual expected check digit', () => assert.equal(v('135792462').expectedCheckDigit, '2'));
t('individual checksum valid', () => assert.equal(v('135792462').checksumValid, true));
t('individual holder', () => assert.equal(v('135792462').holderType, 'Individual (pessoa singular)'));
t('individual meaning pessoas singulares', () =>
  assert.ok(v('135792462').prefixMeaning.includes('pessoas singulares')));

/* Collective entity: type digit 4, remainder-10 case */
t('collective valid', () => assert.equal(v('424681350').status, 'valid'));
t('collective kind', () => assert.equal(v('424681350').kind, 'collective'));
t('collective type digit', () => assert.equal(v('424681350').typeDigit, '4'));
t('collective holder', () =>
  assert.equal(v('424681350').holderType, 'Collective entity (pessoa colectiva)'));
t('collective meaning pessoas colectivas', () =>
  assert.ok(v('424681350').prefixMeaning.includes('pessoas colectivas')));
t('remainder 10 sample valid', () => assert.equal(v('102938471').status, 'valid'));
t('remainder 10 check digit is 1', () => assert.equal(v('102938471').checkDigit, '1'));
t('types list', () => assert.deepEqual(Object.keys(MZ_TYPES),
  ['individual', 'collective', 'unknown-type', 'bi-like', 'nuib-like']));

/* Normalisation */
t('spaces tolerated', () => assert.equal(v('135 792 462').canonical, '135792462'));
t('hyphens tolerated', () => assert.equal(v('135-792-462').status, 'valid'));
t('dots tolerated', () => assert.equal(v('135.792.462').status, 'valid'));
t('outer spaces trimmed', () => assert.equal(v('  424681350  ').status, 'valid'));

/* Warning tiers */
t('unknown type warning', () => assert.equal(v('735792466').status, 'warning'));
t('unknown type not valid', () => assert.equal(v('735792466').valid, false));
t('unknown type kind', () => assert.equal(v('735792466').kind, 'unknown-type'));
t('unknown type code', () => assert.ok(v('735792466').codes.includes('unknown-type-digit')));
t('unknown type checksum still passes', () => assert.equal(v('735792466').checksumValid, true));
t('unknown type wording not hard-invalid', () =>
  assert.ok(v('735792466').warnings.join(' ').includes('not treated as hard-invalid')));
t('unknown type wording documented types', () =>
  assert.ok(v('735792466').warnings.join(' ').includes('pessoas colectivas')));
t('BI shape warning', () => assert.equal(v('123456789012A').status, 'warning'));
t('BI shape kind', () => assert.equal(v('123456789012A').kind, 'bi-like'));
t('BI shape code', () => assert.ok(v('123456789012A').codes.includes('bi-like')));
t('BI shape wording', () =>
  assert.ok(v('123456789012A').warnings.join(' ').includes('BI national identity card')));
t('BI lowercase letter normalised', () => assert.equal(v('123456789012a').kind, 'bi-like'));
t('15-char warning', () => assert.equal(v('123456789012345').status, 'warning'));
t('15-char kind', () => assert.equal(v('123456789012345').kind, 'nuib-like'));
t('15-char wording NUIB and NUEL', () => {
  const w = v('123456789012345').warnings.join(' ');
  assert.ok(w.includes('NUIB') && w.includes('NUEL'));
});

/* Invalid shapes, specific reasons */
t('bad checksum invalid', () => assert.equal(v('135792463').status, 'invalid'));
t('bad checksum code', () => assert.equal(v('135792463').errorCode, 'bad-checksum'));
t('bad checksum expected digit named', () =>
  assert.ok(v('135792463').error.includes('expected check digit is 2')));
t('bad checksum typing error wording', () =>
  assert.ok(v('135792463').error.includes('typing error')));
t('bad checksum AT authoritative', () =>
  assert.ok(v('135792463').error.includes('AT record is authoritative')));
t('bad checksum flag false', () => assert.equal(v('135792463').checksumValid, false));
t('all-zero invalid', () => assert.equal(v('000000000').errorCode, 'all-zero'));
t('repeated digit placeholder', () => assert.equal(v('111111111').errorCode, 'placeholder'));
t('repeated digit status', () => assert.equal(v('444444444').status, 'invalid'));
t('placeholder wording checksum passes', () =>
  assert.ok(v('111111111').error.includes('checksum happens to pass')));
t('too short invalid', () => assert.equal(v('13579246').errorCode, 'bad-length'));
t('too short count', () => assert.ok(v('13579246').error.includes('8 digits')));
t('too long invalid', () => assert.equal(v('1357924620').errorCode, 'bad-length'));
t('letters invalid', () => assert.equal(v('13579246A').errorCode, 'bad-chars'));
t('bad chars invalid', () => assert.equal(v('13579246!').errorCode, 'bad-chars'));

/* Honesty notes */
t('honesty well formed only', () =>
  assert.ok(v('135792462').notes.join(' ').includes('Well formed only')));
t('honesty never issued', () =>
  assert.ok(v('135792462').notes.join(' ').includes('never that the NUIT was issued')));
t('honesty AT does not publish', () =>
  assert.ok(v('135792462').notes.join(' ').includes('does not publish the algorithm')));
t('honesty reverse-engineered', () =>
  assert.ok(v('135792462').notes.join(' ').includes('reverse-engineered')));
t('honesty AT authoritative', () =>
  assert.ok(v('135792462').notes.join(' ').includes('AT) record is authoritative')));
t('honesty BI NUEL NUIB distinct', () => {
  const notes = v('135792462').notes.join(' ');
  assert.ok(notes.includes('BI national ID') && notes.includes('NUEL') && notes.includes('NUIB'));
});
t('honesty registration free', () =>
  assert.ok(v('135792462').notes.join(' ').includes('registration is free')));

/* Bad input and ES */
t('empty invalid', () => assert.equal(v('').errorCode, 'empty'));
t('null invalid', () => assert.equal(validateMzNuit(null).errorCode, 'empty'));
t('separators only empty', () => assert.equal(v(' - . ').errorCode, 'empty'));
t('ES empty message', () => assert.ok(v('', 'es').error.includes('Escribe un NUIT de Mozambique')));
t('ES honesty note', () =>
  assert.ok(v('135792462', 'es').notes.join(' ').includes('nunca que el NUIT haya sido emitido')));
t('ES holder', () =>
  assert.equal(v('135792462', 'es').holderType, 'Persona individual (pessoa singular)'));
t('ES unknown type warning', () =>
  assert.ok(v('735792466', 'es').warnings.join(' ').includes('No se trata como totalmente inválido')));
t('ES bad checksum expected', () =>
  assert.ok(v('135792463', 'es').error.includes('esperado es 2')));
t('ES BI warning', () =>
  assert.ok(v('123456789012A', 'es').warnings.join(' ').includes('identidad nacional BI')));

/* Helpers and samples */
t('parse alias', () => assert.equal(parseMzNuit, validateMzNuit));
t('samples are 6', () => assert.equal(SAMPLE_MZ_NUMBERS.length, 6));
t('sample verdicts', () => {
  assert.deepEqual(SAMPLE_MZ_NUMBERS.map((s) => v(s.value).status),
    ['valid', 'valid', 'valid', 'warning', 'invalid', 'warning']);
});
t('sample kinds', () => {
  assert.deepEqual(SAMPLE_MZ_NUMBERS.map((s) => v(s.value).kind),
    ['individual', 'collective', 'individual', 'unknown-type', 'individual', 'bi-like']);
});
t('valid samples pass checksum', () => {
  for (const s of SAMPLE_MZ_NUMBERS.slice(0, 4)) {
    assert.equal(v(s.value).checksumValid, true, s.value);
  }
});
t('formats have en and es', () => assert.ok(MZ_FORMATS.every((f) => f.en && f.es && f.code)));

/* Bulk */
t('bulk counts', () => {
  const b = bulkValidateMzNuit('135792462\n424681350\n102938471\n735792466\n123456789012A\n135792463\n12345\n\n');
  assert.equal(b.rows.length, 7);
  assert.equal(b.validCount, 3);
  assert.equal(b.warningCount, 2);
  assert.equal(b.invalidCount, 2);
  assert.equal(b.truncated, false);
});
t('bulk truncation at 100', () => {
  const b = bulkValidateMzNuit(Array(105).fill('135792462').join('\n'));
  assert.equal(b.rows.length, 100);
  assert.equal(b.truncated, true);
});
t('bulk empty', () => assert.equal(bulkValidateMzNuit('').rows.length, 0));
t('bulk row keeps input', () => {
  assert.equal(bulkValidateMzNuit('135 792 462').rows[0].input, '135 792 462');
});

console.log('mz-nuit utils tests passed:', n);
