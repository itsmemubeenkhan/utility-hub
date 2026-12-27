import assert from 'node:assert/strict';
import {
  validateBwTin,
  parseBwTin,
  bulkValidateBwTin,
  BW_TYPES,
  BW_FORMATS,
  SAMPLE_BW_NUMBERS,
} from '/home/hatch/workspace/utility-hub/lib/bw-tin-utils.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };
const v = (s, lang = 'en') => validateBwTin(s, lang);

/* Citizen individual: I + 9-digit Omang */
t('citizen valid', () => assert.equal(v('I123425678').status, 'valid'));
t('citizen valid flag', () => assert.equal(v('I123425678').valid, true));
t('citizen kind', () => assert.equal(v('I123425678').kind, 'citizen'));
t('citizen canonical', () => assert.equal(v('I123425678').canonical, 'I123425678'));
t('citizen compact', () => assert.equal(v('I123425678').compact, 'I123425678'));
t('citizen grouped', () => assert.equal(v('I123425678').formatted, 'I 123 425 678'));
t('citizen prefix', () => assert.equal(v('I123425678').prefix, 'I'));
t('citizen serial', () => assert.equal(v('I123425678').serial, '123425678'));
t('citizen digit count', () => assert.equal(v('I123425678').digitCount, 9));
t('citizen holder', () => assert.equal(v('I123425678').holderType, 'Citizen individual'));
t('citizen meaning Omang', () =>
  assert.ok(v('I123425678').prefixMeaning.includes('Omang')));
t('no check digit', () => assert.equal(v('I123425678').checkDigit, null));
t('no branch by default', () => assert.equal(v('I123425678').branchId, null));
t('no tax code by default', () => assert.equal(v('I123425678').taxCode, null));
t('no payment reference by default', () =>
  assert.equal(v('I123425678').paymentReference, null));

/* Non-citizen and company */
t('non-citizen valid', () => assert.equal(v('I00012345678').status, 'valid'));
t('non-citizen kind', () => assert.equal(v('I00012345678').kind, 'non-citizen'));
t('non-citizen digit count', () => assert.equal(v('I00012345678').digitCount, 11));
t('non-citizen holder', () =>
  assert.equal(v('I00012345678').holderType, 'Non-citizen individual'));
t('company valid', () => assert.equal(v('BW00045678910').status, 'valid'));
t('company kind', () => assert.equal(v('BW00045678910').kind, 'company'));
t('company prefix', () => assert.equal(v('BW00045678910').prefix, 'BW'));
t('company digit count', () => assert.equal(v('BW00045678910').digitCount, 11));
t('company holder', () => assert.equal(v('BW00045678910').holderType, 'Company'));
t('company meaning CIPA', () =>
  assert.ok(v('BW00045678910').prefixMeaning.includes('CIPA incorporation number')));
t('BURS company example valid', () => assert.equal(v('BW12345678910').status, 'valid'));

/* Letter types P/T/E/B/F */
t('partnership valid', () => assert.equal(v('P00045678910').kind, 'partnership'));
t('trust valid', () => assert.equal(v('T00000000011').kind, 'trust'));
t('estate valid', () => assert.equal(v('E00885431209').kind, 'estate'));
t('government valid', () => assert.equal(v('B00076512911').kind, 'government'));
t('fund valid', () => assert.equal(v('F00045678912').kind, 'fund'));
t('letter types all valid', () => {
  for (const s of ['P00045678910', 'T00000000011', 'E00885431209', 'B00076512911', 'F00045678912']) {
    assert.equal(v(s).status, 'valid', s);
  }
});
t('types list', () => assert.deepEqual(Object.keys(BW_TYPES),
  ['citizen', 'non-citizen', 'company', 'partnership', 'trust', 'estate',
   'government', 'fund', 'other-legal', 'legacy-company', 'bare-omang', 'bare-digits']));

/* Normalisation */
t('lowercase normalised', () => assert.equal(v('i123425678').canonical, 'I123425678'));
t('lowercase company valid', () => assert.equal(v('bw00045678910').status, 'valid'));
t('spaces tolerated', () => assert.equal(v('I 1234 25678').canonical, 'I123425678'));
t('hyphens inside tolerated', () => assert.equal(v('BW-00045678910').canonical, 'BW00045678910'));
t('hyphen grouping tolerated', () => assert.equal(v('BW00045678-910').status, 'valid'));
t('dots tolerated', () => assert.equal(v('I1234.25678').status, 'valid'));

/* Payment references: branch suffix + tax codes */
t('payment ref valid', () => assert.equal(v('BW12345678910-01-VAT').status, 'valid'));
t('payment ref branch decoded', () => assert.equal(v('BW12345678910-01-VAT').branchId, '01'));
t('payment ref tax decoded', () => assert.equal(v('BW12345678910-01-VAT').taxCode, 'VAT'));
t('payment ref canonical is TIN only', () =>
  assert.equal(v('BW12345678910-01-VAT').canonical, 'BW12345678910'));
t('payment ref rebuilt', () =>
  assert.equal(v('BW12345678910-01-VAT').paymentReference, 'BW12345678910-01-VAT'));
t('branch form', () => assert.equal(v('BW12345678910-01-VAT').branchForm, 'BW12345678910-01'));
t('branch meaning', () =>
  assert.ok(v('BW12345678910-01-VAT').branchMeaning.includes('branch suffix')));
t('tax meaning VAT', () =>
  assert.ok(v('BW12345678910-01-VAT').taxCodeMeaning.includes('value added tax')));
t('IIT decoded', () => assert.equal(v('I123425678-IIT').taxCode, 'IIT'));
t('IIT valid', () => assert.equal(v('I123425678-IIT').status, 'valid'));
t('CIT decoded', () => assert.equal(v('BW00045678910-CIT').taxCode, 'CIT'));
t('PAYE decoded', () => assert.equal(v('P00045678910-PAYE').taxCode, 'PAYE'));
t('PAYE meaning', () =>
  assert.ok(v('P00045678910-PAYE').taxCodeMeaning.includes('pay as you earn')));
t('trust VAT ref valid', () => assert.equal(v('T00000000011-VAT').status, 'valid'));
t('estate IIT ref valid', () => assert.equal(v('E00885431209-IIT').status, 'valid'));
t('government IMS ref valid', () => assert.equal(v('B00076512911-IMS').status, 'valid'));
t('IMS decoded', () => assert.equal(v('B00076512911-IMS').taxCode, 'IMS'));
t('branch only company valid', () => assert.equal(v('BW00045678910-01').status, 'valid'));
t('branch only decoded', () => assert.equal(v('BW00045678910-01').branchId, '01'));
t('lowercase payment ref valid', () =>
  assert.equal(v('bw00045678910-01-vat').status, 'valid'));
t('tax note separate', () =>
  assert.ok(v('I123425678-IIT').notes.join(' ').includes('not part of the TIN')));
t('branch note separate', () =>
  assert.ok(v('BW00045678910-01').notes.join(' ').includes('not part of the TIN itself')));
t('branch on citizen warns', () => assert.equal(v('I123425678-01').status, 'warning'));
t('branch on citizen code', () =>
  assert.ok(v('I123425678-01').codes.includes('branch-non-company')));
t('unknown tax code warns', () => assert.equal(v('I123425678-XYZ').status, 'warning'));
t('unknown tax code code', () =>
  assert.ok(v('I123425678-XYZ').codes.includes('unknown-tax-code')));
t('unknown tax code kept', () => assert.equal(v('I123425678-XYZ').taxCode, 'XYZ'));
t('unknown tax wording', () =>
  assert.ok(v('I123425678-XYZ').warnings.join(' ').includes('not one of the documented')));

/* Warning tiers */
t('legacy warning', () => assert.equal(v('CO023/2019').status, 'warning'));
t('legacy not valid', () => assert.equal(v('CO023/2019').valid, false));
t('legacy kind', () => assert.equal(v('CO023/2019').kind, 'legacy-company'));
t('legacy code', () => assert.ok(v('CO023/2019').codes.includes('legacy-cipa-format')));
t('legacy canonical', () => assert.equal(v('CO023/2019').canonical, 'CO023/2019'));
t('legacy wording BW form', () =>
  assert.ok(v('CO023/2019').warnings.join(' ').includes('BW plus 11 digits')));
t('unknown letter warning', () => assert.equal(v('X00045678910').status, 'warning'));
t('unknown letter kind', () => assert.equal(v('X00045678910').kind, 'other-legal'));
t('unknown letter code', () =>
  assert.ok(v('X00045678910').codes.includes('unknown-type-letter')));
t('unknown letter wording NGO', () =>
  assert.ok(v('X00045678910').warnings.join(' ').includes('NGOs and other legal persons')));
t('unknown letter not hard-invalid wording', () =>
  assert.ok(v('X00045678910').warnings.join(' ').includes('not treated as hard-invalid')));
t('bare Omang warning', () => assert.equal(v('123425678').status, 'warning'));
t('bare Omang kind', () => assert.equal(v('123425678').kind, 'bare-omang'));
t('bare Omang code', () => assert.ok(v('123425678').codes.includes('bare-omang')));
t('bare Omang suggested form', () => assert.equal(v('123425678').suggestedForm, 'I123425678'));
t('bare Omang wording', () =>
  assert.ok(v('123425678').warnings.join(' ').includes('without its I prefix')));
t('bare 11 digits warning', () => assert.equal(v('00045678910').status, 'warning'));
t('bare 11 kind', () => assert.equal(v('00045678910').kind, 'bare-digits'));
t('bare 11 code', () => assert.ok(v('00045678910').codes.includes('missing-type-letter')));
t('bare 11 wording', () =>
  assert.ok(v('00045678910').warnings.join(' ').includes('no type letter')));
t('sequential warning', () => assert.equal(v('I123456789').status, 'warning'));
t('sequential code', () => assert.ok(v('I123456789').codes.includes('sequential')));
t('sequential wording', () =>
  assert.ok(v('I123456789').warnings.join(' ').includes('looks illustrative or made up')));

/* Invalid shapes, specific reasons */
t('all-zero citizen invalid', () => assert.equal(v('I000000000').errorCode, 'all-zero-serial'));
t('all-zero status invalid', () => assert.equal(v('I000000000').status, 'invalid'));
t('all-zero company invalid', () =>
  assert.equal(v('BW00000000000').errorCode, 'all-zero-serial'));
t('all-zero wording', () =>
  assert.ok(v('I000000000').error.includes('invalid placeholder')));
t('repeated digit placeholder', () => assert.equal(v('I111111111').errorCode, 'placeholder'));
t('repeated digit status', () => assert.equal(v('P22222222222').status, 'invalid'));
t('I wrong length invalid', () => assert.equal(v('I12345').errorCode, 'bad-length'));
t('I wrong length count', () => assert.ok(v('I12345').error.includes('has 5 digits')));
t('I 10 digits invalid', () => assert.equal(v('I1234567890').errorCode, 'bad-length'));
t('BW wrong length invalid', () => assert.equal(v('BW123').errorCode, 'bad-length'));
t('BW wrong length wording', () =>
  assert.ok(v('BW123').error.includes('BW plus exactly 11 digits')));
t('letter wrong length invalid', () => assert.equal(v('P123456789').errorCode, 'bad-length'));
t('letter wrong length prefix', () => assert.ok(v('P123456789').error.includes('starts with P')));
t('bare wrong length invalid', () => assert.equal(v('12345').errorCode, 'bad-length'));
t('bare wrong length count', () => assert.ok(v('12345').error.includes('5 bare digits')));
t('CO no slash invalid', () => assert.equal(v('CO0232019').errorCode, 'bad-shape'));
t('CO no slash wording', () =>
  assert.ok(v('CO0232019').error.includes('CO plus number/year')));
t('two letters invalid', () => assert.equal(v('XY00045678910').errorCode, 'bad-shape'));
t('two letters wording', () =>
  assert.ok(v('XY00045678910').error.includes('only two-letter')));
t('mixed letters invalid', () => assert.equal(v('I1234A5678').errorCode, 'bad-shape'));

/* Honesty notes */
t('honesty well formed only', () =>
  assert.ok(v('I123425678').notes.join(' ').includes('Well formed only')));
t('honesty never issued', () =>
  assert.ok(v('I123425678').notes.join(' ').includes('never that it was issued')));
t('honesty no check digit', () =>
  assert.ok(v('I123425678').notes.join(' ').includes('no check digit has been published')));
t('honesty no public lookup', () =>
  assert.ok(v('I123425678').notes.join(' ').includes('no public TIN lookup')));
t('honesty official domain', () =>
  assert.ok(v('I123425678').notes.join(' ').includes('eservices.burs.org.bw')));
t('honesty Verify TCC', () =>
  assert.ok(v('I123425678').notes.join(' ').includes('Verify TCC')));
t('honesty VAT separate', () =>
  assert.ok(v('I123425678').notes.join(' ').includes('separate VAT registration number')));
t('honesty Lekgetho Live', () =>
  assert.ok(v('I123425678').notes.join(' ').includes('Lekgetho Live')));
t('honesty supplier certificate', () =>
  assert.ok(v('I123425678').notes.join(' ').includes('displayed at the principal place of business')));

/* Bad input and ES */
t('empty invalid', () => assert.equal(v('').errorCode, 'empty'));
t('null invalid', () => assert.equal(validateBwTin(null).errorCode, 'empty'));
t('separators only empty', () => assert.equal(v(' - . ').errorCode, 'empty'));
t('bad chars invalid', () => assert.equal(v('I12342567!').errorCode, 'bad-chars'));
t('ES empty message', () => assert.ok(v('', 'es').error.includes('Escribe un TIN de BURS')));
t('ES honesty note', () =>
  assert.ok(v('I123425678', 'es').notes.join(' ').includes('nunca que haya sido emitido')));
t('ES holder', () =>
  assert.equal(v('I123425678', 'es').holderType, 'Persona ciudadana'));
t('ES legacy warning', () =>
  assert.ok(v('CO023/2019', 'es').warnings.join(' ').includes('BW más 11 dígitos')));
t('ES unknown letter warning', () =>
  assert.ok(v('X00045678910', 'es').warnings.join(' ').includes('No se trata como totalmente inválido')));
t('ES branch meaning', () =>
  assert.ok(v('BW00045678910-01', 'es').branchMeaning.includes('Sufijo de sucursal')));
t('ES bare Omang suggested', () =>
  assert.ok(v('123425678', 'es').warnings.join(' ').includes('I123425678')));

/* Helpers and samples */
t('parse alias', () => assert.equal(parseBwTin, validateBwTin));
t('samples are 10', () => assert.equal(SAMPLE_BW_NUMBERS.length, 10));
t('sample verdicts', () => {
  assert.deepEqual(SAMPLE_BW_NUMBERS.map((s) => v(s.value).status),
    ['valid', 'valid', 'valid', 'valid', 'valid', 'valid', 'valid', 'valid', 'warning', 'valid']);
});
t('sample kinds cover types', () => {
  assert.deepEqual(SAMPLE_BW_NUMBERS.map((s) => v(s.value).kind),
    ['citizen', 'non-citizen', 'company', 'partnership', 'trust', 'estate',
     'government', 'fund', 'legacy-company', 'company']);
});
t('formats have en and es', () => assert.ok(BW_FORMATS.every((f) => f.en && f.es && f.code)));

/* Bulk */
t('bulk counts', () => {
  const b = bulkValidateBwTin('I123425678\nBW00045678910\nBW00045678910-01-VAT\nCO023/2019\n123425678\nI000000000\n12345\n\n');
  assert.equal(b.rows.length, 7);
  assert.equal(b.validCount, 3);
  assert.equal(b.warningCount, 2);
  assert.equal(b.invalidCount, 2);
  assert.equal(b.truncated, false);
});
t('bulk truncation at 100', () => {
  const b = bulkValidateBwTin(Array(105).fill('I123425678').join('\n'));
  assert.equal(b.rows.length, 100);
  assert.equal(b.truncated, true);
});
t('bulk empty', () => assert.equal(bulkValidateBwTin('').rows.length, 0));
t('bulk row keeps input', () => {
  assert.equal(bulkValidateBwTin('BW00045678910-01-VAT').rows[0].input, 'BW00045678910-01-VAT');
});

console.log('bw-tin utils tests passed:', n);
