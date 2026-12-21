import assert from 'node:assert/strict';
import {
  validateGhGhana,
  parseGhGhana,
  bulkValidateGhGhana,
  GH_GRA_PREFIXES,
  GH_FORMATS,
  SAMPLE_GH_NUMBERS,
} from '/home/hatch/workspace/utility-hub/lib/gh-ghana-utils.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };
const v = (s, lang = 'en') => validateGhGhana(s, lang);

/* Ghana Card PIN, citizen */
t('GRA example valid', () => assert.equal(v('GHA-123456789-1').status, 'valid'));
t('valid flag true', () => assert.equal(v('GHA-123456789-1').valid, true));
t('kind citizen', () => assert.equal(v('GHA-123456789-1').kind, 'ghana-card-citizen'));
t('prefix GHA', () => assert.equal(v('GHA-123456789-1').prefix, 'GHA'));
t('prefix meaning citizen', () =>
  assert.ok(v('GHA-123456789-1').prefixMeaning.includes('Ghanaian citizen')));
t('serial decoded', () => assert.equal(v('GHA-123456789-1').serial, '123456789'));
t('serial length 9', () => assert.equal(v('GHA-123456789-1').serialLength, 9));
t('check char decoded', () => assert.equal(v('GHA-123456789-1').checkChar, '1'));
t('canonical dashed', () => assert.equal(v('GHA-123456789-1').canonical, 'GHA-123456789-1'));
t('compact form', () => assert.equal(v('GHA-123456789-1').compact, 'GHA1234567891'));
t('no hyphens accepted', () => assert.equal(v('GHA1234567891').canonical, 'GHA-123456789-1'));
t('spaces accepted', () => assert.equal(v('GHA 123456789 1').canonical, 'GHA-123456789-1'));
t('lowercase normalized', () => assert.equal(v('gha-123456789-1').canonical, 'GHA-123456789-1'));
t('8-digit serial valid variant', () => assert.equal(v('GHA-12345678-1').status, 'valid'));
t('8-digit note', () =>
  assert.ok(v('GHA-12345678-1').notes.join(' ').includes('8 digits, which is a valid variant')));
t('check letter allowed', () => assert.equal(v('GHA-123456789-A').status, 'valid'));
t('check letter note', () =>
  assert.ok(v('GHA-123456789-A').notes.join(' ').includes('check character is a letter')));
t('tax use note 2021', () =>
  assert.ok(v('GHA-123456789-1').notes.join(' ').includes('since 1 April 2021')));
t('tax use note dashes', () =>
  assert.ok(v('GHA-123456789-1').notes.join(' ').includes('want the dashes as printed')));
t('honesty note unpublished algorithm', () =>
  assert.ok(v('GHA-123456789-1').notes.join(' ').includes('algorithm is not published')));
t('honesty note GRA Verify TIN', () =>
  assert.ok(v('GHA-123456789-1').notes.join(' ').includes('GRA Verify TIN tool (personal numbers only)')));
t('honesty note NIA', () =>
  assert.ok(v('GHA-123456789-1').notes.join(' ').includes('NIA verification for institutions')));

/* Ghana Card PIN, non-citizen */
t('non-citizen valid not invalid', () => assert.equal(v('NGA-123456789-1').status, 'valid'));
t('non-citizen kind', () => assert.equal(v('NGA-123456789-1').kind, 'ghana-card-non-citizen'));
t('non-citizen meaning ISO code', () =>
  assert.ok(v('NGA-123456789-1').prefixMeaning.includes('ISO nationality code')));
t('non-citizen meaning card marking', () =>
  assert.ok(v('NGA-123456789-1').prefixMeaning.includes('NON-CITIZEN IDENTITY CARD')));
t('non-citizen meaning not an error', () =>
  assert.ok(v('NGA-123456789-1').prefixMeaning.includes('not an error')));

/* Ghana Card PIN, invalid */
t('too short serial invalid', () => assert.equal(v('GHA-12345-1').status, 'invalid'));
t('too short serial code', () => assert.equal(v('GHA-12345-1').errorCode, 'serial-length'));
t('too short serial count in error', () => assert.ok(v('GHA-12345-1').error.includes('has 5 digits')));
t('too long serial invalid', () => assert.equal(v('GHA-1234567890-1').errorCode, 'serial-length'));
t('placeholder serial invalid', () => assert.equal(v('GHA-111111111-1').errorCode, 'placeholder'));
t('seven digit block invalid', () => assert.equal(v('GHA-1234567').errorCode, 'serial-length'));

/* GRA organisation TIN */
t('org TIN valid', () => assert.equal(v('C0001234560').status, 'valid'));
t('org kind gra-tin', () => assert.equal(v('C0001234560').kind, 'gra-tin'));
t('org prefix C00', () => assert.equal(v('C0001234560').prefix, 'C00'));
t('org holder company', () => assert.equal(v('C0001234560').holderType, 'Company'));
t('org serial 7 digits', () => assert.equal(v('C0001234560').serial, '0123456'));
t('org check char', () => assert.equal(v('C0001234560').checkChar, '0'));
t('org canonical compact', () => assert.equal(v('C0001234560').canonical, 'C0001234560'));
t('org lowercase normalized', () => assert.equal(v('c0001234560').canonical, 'C0001234560'));
t('org spaces accepted', () => assert.equal(v('C00 0123456 0').canonical, 'C0001234560'));
t('org check X allowed', () => assert.equal(v('C000123456X').status, 'valid'));
t('org check other letter invalid', () => assert.equal(v('C000123456A').errorCode, 'gra-check-char'));
t('all known prefixes decode', () => {
  for (const [prefix, labels] of Object.entries(GH_GRA_PREFIXES)) {
    const r = v(prefix + '1234567' + '0');
    assert.equal(r.holderType, labels.en, prefix);
  }
});
t('five known prefixes', () => assert.equal(Object.keys(GH_GRA_PREFIXES).length, 5));
t('G00 government', () => assert.equal(v('G0012345670').holderType, 'Government body'));
t('Q00 foreign mission', () =>
  assert.ok(v('Q0012345670').holderType.includes('Foreign mission')));
t('V00 public institutions', () =>
  assert.ok(v('V0012345670').holderType.includes('not registered with the Registrar')));
t('unknown prefix warning not invalid', () => assert.equal(v('X0012345670').status, 'warning'));
t('unknown prefix code', () => assert.ok(v('X0012345670').codes.includes('unknown-prefix')));
t('unknown prefix valid flag false', () => assert.equal(v('X0012345670').valid, false));
t('unknown prefix holder null', () => assert.equal(v('X0012345670').holderType, null));
t('unknown prefix lists known', () =>
  assert.ok(v('X0012345670').warnings.join(' ').includes('C00 company')));
t('unknown numeric prefix warning', () => assert.equal(v('C9912345670').status, 'warning'));
t('org placeholder invalid', () => assert.equal(v('C0000000000').errorCode, 'placeholder'));

/* Old individual TIN */
t('old P-number warning', () => assert.equal(v('P0012345678').status, 'warning'));
t('old P-number code', () => assert.ok(v('P0012345678').codes.includes('old-individual-tin')));
t('old P-number holder individual', () =>
  assert.ok(v('P0012345678').holderType.includes('not eligible for a Ghana Card')));
t('old P-number warning 2022', () =>
  assert.ok(v('P0012345678').warnings.join(' ').includes('since 1 January 2022')));
t('old P-number warning new filings', () =>
  assert.ok(v('P0012345678').warnings.join(' ').includes('no longer works for new filings')));

/* Bad input */
t('empty invalid', () => assert.equal(v('').errorCode, 'empty'));
t('null invalid', () => assert.equal(validateGhGhana(null).errorCode, 'empty'));
t('bad chars invalid', () => assert.equal(v('GHA-123456789-!').errorCode, 'bad-chars'));
t('letters only invalid', () => assert.equal(v('ABCDEFGHIJK').errorCode, 'bad-format'));
t('short number invalid', () => assert.equal(v('12345').errorCode, 'bad-format'));
t('ES empty message', () => assert.ok(v('', 'es').error.includes('Escribe un PIN de Ghana Card')));
t('ES honesty note', () =>
  assert.ok(v('GHA-123456789-1', 'es').notes.join(' ').includes('no lo publican ni la GRA ni la NIA')));
t('ES company label', () => assert.equal(v('C0001234560', 'es').holderType, 'Empresa'));
t('ES non-citizen meaning', () =>
  assert.ok(v('NGA-123456789-1', 'es').prefixMeaning.includes('no un error')));

/* Helpers and samples */
t('parse alias', () => assert.equal(parseGhGhana, validateGhGhana));
t('samples are 5', () => assert.equal(SAMPLE_GH_NUMBERS.length, 5));
t('sample verdicts', () => {
  assert.deepEqual(SAMPLE_GH_NUMBERS.map((s) => v(s.value).status),
    ['valid', 'valid', 'valid', 'warning', 'invalid']);
});
t('formats have en and es', () => assert.ok(GH_FORMATS.every((f) => f.en && f.es && f.code)));

/* Bulk */
t('bulk counts', () => {
  const b = bulkValidateGhGhana('GHA-123456789-1\nNGA-123456789-1\nC0001234560\nP0012345678\nGHA-12345-1\n\nX0012345670');
  assert.equal(b.rows.length, 6);
  assert.equal(b.validCount, 3);
  assert.equal(b.warningCount, 2);
  assert.equal(b.invalidCount, 1);
  assert.equal(b.truncated, false);
});
t('bulk truncation at 100', () => {
  const b = bulkValidateGhGhana(Array(105).fill('GHA-123456789-1').join('\n'));
  assert.equal(b.rows.length, 100);
  assert.equal(b.truncated, true);
});
t('bulk empty', () => assert.equal(bulkValidateGhGhana('').rows.length, 0));
t('bulk row keeps input', () => {
  assert.equal(bulkValidateGhGhana('C0001234560').rows[0].input, 'C0001234560');
});

console.log('gh-ghana utils tests passed:', n);
