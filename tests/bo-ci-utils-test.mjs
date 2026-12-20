import assert from 'node:assert/strict';
import {
  validateBoCi,
  parseBoCi,
  bulkValidateBoCi,
  BO_DEPARTMENTS,
  BO_FORMATS,
  SAMPLE_BO_CIS,
} from '/home/hatch/workspace/utility-hub/lib/bo-ci-utils.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };
const v = (s, lang = 'en') => validateBoCi(s, lang);

/* Plain root numbers */
t('plain 7-digit valid', () => assert.equal(v('1234567').status, 'valid'));
t('plain valid flag true', () => assert.equal(v('1234567').valid, true));
t('plain root', () => assert.equal(v('1234567').root, '1234567'));
t('plain root length', () => assert.equal(v('1234567').rootLength, 7));
t('plain no complemento', () => assert.equal(v('1234567').hasComplemento, false));
t('plain complemento null', () => assert.equal(v('1234567').complemento, null));
t('plain complemento meaning absent', () =>
  assert.ok(v('1234567').complementoMeaning.includes('most cards have no complemento')));
t('plain no extension', () => assert.equal(v('1234567').extension, null));
t('plain kind ci', () => assert.equal(v('1234567').kind, 'ci'));
t('plain canonical', () => assert.equal(v('1234567').canonical, '1234567'));
t('plain aggregated', () => assert.equal(v('1234567').aggregated, '1234567'));
t('note says no public check digit', () =>
  assert.ok(v('1234567').notes.join(' ').includes('no public check digit')));
t('note says SEGIP registry', () =>
  assert.ok(v('1234567').notes.join(' ').includes('SEGIP registry is the real check')));
t('8-digit root valid', () => assert.equal(v('12345678').status, 'valid'));
t('dots as thousand separators', () => assert.equal(v('1.234.567').canonical, '1234567'));
t('spaces as thousand separators', () => assert.equal(v('1 234 567').canonical, '1234567'));

/* Complemento */
t('complemento 1K valid', () => assert.equal(v('2601642-1K').status, 'valid'));
t('complemento value', () => assert.equal(v('2601642-1K').complemento, '1K'));
t('complemento present flag', () => assert.equal(v('2601642-1K').hasComplemento, true));
t('complemento meaning duplicity', () =>
  assert.ok(v('2601642-1K').complementoMeaning.includes('more than one person')));
t('complemento 1B valid', () => assert.equal(v('6565204-1B').status, 'valid'));
t('complemento aggregated', () => assert.equal(v('2601642-1K').aggregated, '26016421K'));
t('complemento invoicing form', () => assert.equal(v('2601642-1K').invoicingForm, '26016421K'));
t('complemento attached no hyphen', () => assert.equal(v('26016421K').canonical, '2601642-1K'));
t('complemento attached 8-digit root', () => assert.equal(v('123456781K').canonical, '12345678-1K'));
t('complemento space separated', () => assert.equal(v('1234567 1K').canonical, '1234567-1K'));
t('complemento lowercase', () => assert.equal(v('2601642-1k').canonical, '2601642-1K'));
t('complemento zero invalid', () => assert.equal(v('2601642-0').errorCode, 'complemento-length'));
t('complemento single char invalid', () => assert.equal(v('2601642-1').errorCode, 'complemento-length'));
t('complemento single letter attached invalid', () =>
  assert.equal(v('2454572B').errorCode, 'complemento-length'));
t('complemento 00 placeholder invalid', () =>
  assert.equal(v('2601642-00').errorCode, 'complemento-placeholder'));
t('complemento XX placeholder invalid', () =>
  assert.equal(v('2601642-XX').errorCode, 'complemento-placeholder'));
t('complemento too long invalid', () => assert.equal(v('2601642-1K2').errorCode, 'complemento-length'));
t('complemento error explains invoicing', () =>
  assert.ok(v('2601642-0').error.includes('known invoicing error')));

/* Extension */
t('extension SC valid', () => assert.equal(v('8472910-1B SC').status, 'valid'));
t('extension department name', () => assert.equal(v('8472910-1B SC').department, 'Santa Cruz'));
t('extension canonical', () => assert.equal(v('8472910-1B SC').canonical, '8472910-1B SC'));
t('extension aggregated', () => assert.equal(v('8472910-1B SC').aggregated, '84729101BSC'));
t('extension space form', () => assert.equal(v('1234567 LP').department, 'La Paz'));
t('extension attached form', () => assert.equal(v('1234567LP').canonical, '1234567 LP'));
t('extension hyphen form', () => assert.equal(v('1234567-LP').canonical, '1234567 LP'));
t('extension hyphen after complemento', () =>
  assert.equal(v('8472910-1B-SC').canonical, '8472910-1B SC'));
t('aggregated input parses back', () => assert.equal(v('84729101BSC').canonical, '8472910-1B SC'));
t('extension lowercase', () => assert.equal(v('8472910-1b sc').canonical, '8472910-1B SC'));
t('all nine departments valid', () => {
  for (const [code, name] of Object.entries(BO_DEPARTMENTS)) {
    const r = v('1234567 ' + code);
    assert.equal(r.status, 'valid', code);
    assert.equal(r.department, name, code);
  }
});
t('nine departments total', () => assert.equal(Object.keys(BO_DEPARTMENTS).length, 9));
t('unknown extension invalid', () => assert.equal(v('1234567 XX').errorCode, 'unknown-extension'));
t('unknown extension attached invalid', () => assert.equal(v('1234567XX').errorCode, 'unknown-extension'));
t('unknown extension lists valid codes', () =>
  assert.ok(v('1234567 XX').error.includes('LP (La Paz)') && v('1234567 XX').error.includes('PD (Pando)')));
t('extension format invalid', () => assert.equal(v('8472910-1B-S1').errorCode, 'extension-format'));

/* CIE */
t('CIE valid', () => assert.equal(v('E-1234567').status, 'valid'));
t('CIE kind', () => assert.equal(v('E-1234567').kind, 'cie'));
t('CIE kind label', () => assert.ok(v('E-1234567').kindLabel.includes('Extranjero')));
t('CIE canonical', () => assert.equal(v('E-1234567').canonical, 'E-1234567'));
t('CIE with complemento', () => assert.equal(v('E-2601642-1K').canonical, 'E-2601642-1K'));
t('CIE lowercase prefix', () => assert.equal(v('e-1234567').kind, 'cie'));
t('CIE aggregated keeps E', () => assert.equal(v('E-1234567').aggregated, 'E1234567'));

/* Length tiers */
t('6-digit root warning', () => assert.equal(v('123456').status, 'warning'));
t('6-digit code unusual-length', () => assert.ok(v('123456').codes.includes('unusual-length')));
t('9-digit root warning', () => assert.equal(v('123456789').status, 'warning'));
t('10-digit root warning', () => assert.equal(v('1234567890').status, 'warning'));
t('warning valid flag false', () => assert.equal(v('123456789').valid, false));
t('warning mentions printed card', () =>
  assert.ok(v('123456789').warnings.join(' ').includes('printed card')));
t('5-digit root invalid', () => assert.equal(v('12345').errorCode, 'bad-length'));
t('11-digit root invalid', () => assert.equal(v('12345678901').errorCode, 'bad-length'));
t('leading zero warning', () => assert.ok(v('0123456').codes.includes('leading-zero')));
t('placeholder root invalid', () => assert.equal(v('1111111').errorCode, 'placeholder'));
t('placeholder zeros invalid', () => assert.equal(v('0000000').errorCode, 'placeholder'));

/* Bad input */
t('empty invalid', () => assert.equal(v('').errorCode, 'empty'));
t('null invalid', () => assert.equal(validateBoCi(null).errorCode, 'empty'));
t('bad chars invalid', () => assert.equal(v('1234567!').errorCode, 'bad-chars'));
t('letters-only invalid', () => assert.equal(v('ABCDEFG').errorCode, 'bad-format'));
t('trailing hyphen invalid', () => assert.equal(v('1234567-').errorCode, 'bad-format'));
t('ES empty message', () => assert.ok(v('', 'es').error.includes('Escribe un número de CI')));
t('ES note no check digit', () =>
  assert.ok(v('1234567', 'es').notes.join(' ').includes('no hay dígito verificador público')));
t('ES department Potosi accent', () => assert.equal(v('1234567 PT', 'es').department, 'Potosí'));

/* Helpers and samples */
t('parse alias', () => assert.equal(parseBoCi, validateBoCi));
t('samples are 4', () => assert.equal(SAMPLE_BO_CIS.length, 4));
t('sample verdicts all valid', () => {
  assert.deepEqual(SAMPLE_BO_CIS.map((s) => v(s.value).status),
    ['valid', 'valid', 'valid', 'valid']);
});
t('formats have en and es', () => assert.ok(BO_FORMATS.every((f) => f.en && f.es && f.code)));

/* Bulk */
t('bulk counts', () => {
  const b = bulkValidateBoCi('1234567\n2601642-1K\n123456789\n2601642-0\n\n1234567 XX');
  assert.equal(b.rows.length, 5);
  assert.equal(b.validCount, 2);
  assert.equal(b.warningCount, 1);
  assert.equal(b.invalidCount, 2);
  assert.equal(b.truncated, false);
});
t('bulk truncation at 100', () => {
  const b = bulkValidateBoCi(Array(105).fill('1234567').join('\n'));
  assert.equal(b.rows.length, 100);
  assert.equal(b.truncated, true);
});
t('bulk empty', () => assert.equal(bulkValidateBoCi('').rows.length, 0));
t('bulk row keeps input', () => {
  assert.equal(bulkValidateBoCi('8472910-1B SC').rows[0].input, '8472910-1B SC');
});

console.log('bo-ci utils tests passed:', n);
