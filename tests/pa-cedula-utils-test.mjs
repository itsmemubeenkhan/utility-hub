import assert from 'node:assert/strict';
import {
  PA_PROVINCES,
  PA_LETTER_PREFIXES,
  PA_LEGACY_SUFFIXES,
  SAMPLE_PA_CEDULAS,
  SAMPLE_WARNING_PA_CEDULA,
  paProvinceName,
  validatePaCedula,
  parsePaCedula,
  bulkValidatePaCedula,
} from '/home/hatch/workspace/utility-hub/lib/pa-cedula-utils.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

t('province table is 1 to 13 with accented names', () => {
  assert.equal(PA_PROVINCES.length, 13);
  assert.deepEqual(PA_PROVINCES.map((p) => p.code), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]);
  assert.equal(paProvinceName(1), 'Bocas del Toro');
  assert.equal(paProvinceName(2), 'Coclé');
  assert.equal(paProvinceName(3), 'Colón');
  assert.equal(paProvinceName(4), 'Chiriquí');
  assert.equal(paProvinceName(5), 'Darién');
  assert.equal(paProvinceName(8), 'Panamá');
  assert.equal(paProvinceName(10), 'Comarca Guna Yala (incl. Madungandí y Wargandí)');
  assert.equal(paProvinceName(11), 'Comarca Emberá-Wounaan');
  assert.equal(paProvinceName(12), 'Comarca Ngäbe-Buglé');
  assert.equal(paProvinceName(13), 'Panamá Oeste');
  assert.equal(paProvinceName(14), null);
});

t('letter prefixes PE, N, E and legacy suffixes AV, PI', () => {
  assert.deepEqual(PA_LETTER_PREFIXES.map((p) => p.code), ['PE', 'N', 'E']);
  assert.deepEqual(PA_LEGACY_SUFFIXES.map((s) => s.code), ['AV', 'PI']);
});

t('8-926-1601 passes as Panama with full decode', () => {
  const r = validatePaCedula('8-926-1601');
  assert.equal(r.valid, true);
  assert.equal(r.status, 'valid');
  assert.equal(r.kind, 'province');
  assert.equal(r.prefix, '8');
  assert.equal(r.prefixMeaning, 'Panamá');
  assert.equal(r.provinceCode, 8);
  assert.equal(r.provinceName, 'Panamá');
  assert.equal(r.tomo, '926');
  assert.equal(r.asiento, '1601');
  assert.equal(r.canonical, '8-926-1601');
  assert.equal(r.formatted, '8-926-1601');
  assert.deepEqual(r.warnings, []);
  assert.equal(r.dvIgnored, false);
});

t('4-712-345 Chiriqui, 10-1-123 Guna Yala, 13-45-678 Panama Oeste pass', () => {
  const a = validatePaCedula('4-712-345');
  assert.equal(a.status, 'valid');
  assert.equal(a.provinceName, 'Chiriquí');
  const b = validatePaCedula('10-1-123');
  assert.equal(b.status, 'valid');
  assert.ok(b.provinceName.includes('Guna Yala'));
  const c = validatePaCedula('13-45-678');
  assert.equal(c.status, 'valid');
  assert.equal(c.provinceName, 'Panamá Oeste');
});

t('every numeric prefix 1 to 13 passes and decodes', () => {
  for (const p of PA_PROVINCES) {
    const r = validatePaCedula(p.code + '-123-456');
    assert.equal(r.status, 'valid', String(p.code));
    assert.equal(r.provinceName, p.name, String(p.code));
  }
});

t('PE-5-687 born abroad, N-19-473 naturalized pass', () => {
  const pe = validatePaCedula('PE-5-687');
  assert.equal(pe.status, 'valid');
  assert.equal(pe.kind, 'born-abroad');
  assert.equal(pe.prefix, 'PE');
  assert.equal(pe.tomo, '5');
  assert.equal(pe.asiento, '687');
  const nn = validatePaCedula('N-19-473');
  assert.equal(nn.status, 'valid');
  assert.equal(nn.kind, 'naturalized');
  assert.equal(nn.tomo, '19');
});

t('E-8-74258 foreigner passes and decodes middle province 8', () => {
  const r = validatePaCedula('E-8-74258');
  assert.equal(r.status, 'valid');
  assert.equal(r.kind, 'foreigner');
  assert.equal(r.provinceCode, 8);
  assert.equal(r.provinceName, 'Panamá');
  assert.equal(r.asiento, '74258');
  assert.equal(r.orderNumber, '74258');
});

t('E with middle code outside 1 to 13 warns, not invalid', () => {
  const r = validatePaCedula('E-19-12345');
  assert.equal(r.status, 'warning');
  assert.equal(r.valid, false);
  assert.equal(r.provinceName, null);
  assert.ok(r.codes.includes('e-province-out-of-range'));
  assert.ok(r.warnings[0].includes('outside 1 to 13'));
});

t('10-AV-1234-12345 legacy form warns with province and suffix decode', () => {
  const r = validatePaCedula('10-AV-1234-12345');
  assert.equal(r.status, 'warning');
  assert.equal(r.valid, false);
  assert.equal(r.kind, 'legacy');
  assert.equal(r.suffix, 'AV');
  assert.ok(r.suffixMeaning.includes('pre-2006'));
  assert.ok(r.provinceName.includes('Guna Yala'));
  assert.equal(r.tomo, '1234');
  assert.equal(r.asiento, '12345');
  assert.equal(r.canonical, '10-AV-1234-12345');
  assert.ok(r.codes.includes('legacy-suffix'));
  assert.ok(r.warnings[0].includes('official published lists'));
});

t('PI legacy form warns as indigenous registration', () => {
  const r = validatePaCedula('12-PI-10-20');
  assert.equal(r.status, 'warning');
  assert.equal(r.suffix, 'PI');
  assert.ok(r.suffixMeaning.includes('indigenous'));
  assert.equal(r.provinceName, 'Comarca Ngäbe-Buglé');
});

t('samples pass, warning sample warns', () => {
  for (const s of SAMPLE_PA_CEDULAS) assert.equal(validatePaCedula(s).status, 'valid', s);
  assert.equal(validatePaCedula(SAMPLE_WARNING_PA_CEDULA).status, 'warning');
});

t('spaces, dots and lowercase letters accepted as separators', () => {
  for (const v of ['8 926 1601', '8.926.1601', ' 8-926-1601 ']) {
    assert.equal(validatePaCedula(v).status, 'valid', v);
    assert.equal(validatePaCedula(v).canonical, '8-926-1601', v);
  }
  assert.equal(validatePaCedula('pe-5-687').canonical, 'PE-5-687');
  assert.equal(validatePaCedula('10-av-1234-12345').status, 'warning');
});

t('leading zeros dropped in canonical form, prefix 08 reads as 8', () => {
  assert.equal(validatePaCedula('8-0926-01601').canonical, '8-926-1601');
  assert.equal(validatePaCedula('8-0926-01601').status, 'valid');
  const r = validatePaCedula('08-926-1601');
  assert.equal(r.status, 'valid');
  assert.equal(r.canonical, '8-926-1601');
  assert.equal(r.prefix, '8');
});

t('compact digit string rejected as ambiguous', () => {
  const r = validatePaCedula('89261601');
  assert.equal(r.status, 'invalid');
  assert.equal(r.errorCode, 'compact-ambiguous');
  assert.ok(r.error.includes('ambiguous'));
  assert.ok(r.error.includes('hyphenated form as printed'));
});

t('prefix above 13 and prefix 0 invalid', () => {
  assert.equal(validatePaCedula('14-123-456').status, 'invalid');
  assert.equal(validatePaCedula('14-123-456').errorCode, 'prefix-out-of-range');
  assert.equal(validatePaCedula('0-123-456').status, 'invalid');
  assert.equal(validatePaCedula('00-123-456').status, 'invalid');
});

t('unknown letter prefix invalid', () => {
  const r = validatePaCedula('X-123-456');
  assert.equal(r.status, 'invalid');
  assert.equal(r.errorCode, 'unknown-prefix');
  assert.ok(r.error.includes('PE'));
  assert.equal(validatePaCedula('PA-123-456').status, 'invalid');
});

t('zero tomo, zero asiento, long tomo, long asiento invalid', () => {
  assert.equal(validatePaCedula('8-0-456').errorCode, 'tomo-zero');
  assert.equal(validatePaCedula('8-000-456').status, 'invalid');
  assert.equal(validatePaCedula('8-123-0').errorCode, 'asiento-zero');
  assert.equal(validatePaCedula('8-12345-456').errorCode, 'tomo-too-long');
  assert.equal(validatePaCedula('8-123-12345678').errorCode, 'asiento-too-long');
  assert.equal(validatePaCedula('8-1234-1234567').status, 'valid');
});

t('missing block, extra blocks, empty, letters in tomo/asiento invalid', () => {
  assert.equal(validatePaCedula('8-123').errorCode, 'missing-block');
  assert.equal(validatePaCedula('8-123-456-789').status, 'invalid');
  assert.equal(validatePaCedula('8-123-456-789-1').errorCode, 'extra-blocks');
  assert.equal(validatePaCedula('').status, 'invalid');
  assert.equal(validatePaCedula(null).status, 'invalid');
  assert.equal(validatePaCedula('8-12A-456').errorCode, 'tomo-not-digits');
  assert.equal(validatePaCedula('8-123-45B').errorCode, 'asiento-not-digits');
  assert.equal(validatePaCedula('PE-5-68A').status, 'invalid');
});

t('four blocks without AV or PI second block invalid', () => {
  const r = validatePaCedula('8-XX-123-456');
  assert.equal(r.status, 'invalid');
  assert.ok(r.error.includes('AV or PI'));
  assert.equal(validatePaCedula('14-AV-123-456').status, 'invalid');
});

t('trailing DV stripped, noted, never validated', () => {
  for (const v of ['8-926-1601 DV 90', '8-926-1601 DV: 90', '8-926-1601 dv 07']) {
    const r = validatePaCedula(v);
    assert.equal(r.status, 'valid', v);
    assert.equal(r.canonical, '8-926-1601', v);
    assert.equal(r.dvIgnored, true, v);
    assert.ok(r.codes.includes('dv-ignored'), v);
    assert.ok(r.notes[0].includes('not validated'), v);
    assert.ok(r.notes[0].includes('DGI'), v);
  }
  assert.equal(validatePaCedula('8-926-1601 DV 90').dv, '90');
});

t('Spanish messages and meanings with lang es', () => {
  const r = validatePaCedula('89261601', 'es');
  assert.ok(r.error.includes('ambigua'));
  const pe = validatePaCedula('PE-5-687', 'es');
  assert.ok(pe.prefixMeaning.includes('extranjero'));
  const legacy = validatePaCedula('10-AV-1234-12345', 'es');
  assert.ok(legacy.warnings[0].includes('listas oficiales'));
});

t('parsePaCedula is the same structure check', () => {
  assert.equal(parsePaCedula('8-926-1601').status, 'valid');
  assert.equal(parsePaCedula('14-1-1').status, 'invalid');
});

t('bulk: valid, warning and invalid rows with live counts', () => {
  const out = bulkValidatePaCedula(
    '8-926-1601\n10-AV-1234-12345\n\nPE-5-687\n14-123-456\n89261601',
  );
  assert.equal(out.rows.length, 5);
  assert.equal(out.validCount, 2);
  assert.equal(out.warningCount, 1);
  assert.equal(out.invalidCount, 2);
  assert.equal(out.truncated, false);
  assert.equal(out.rows[1].status, 'warning');
  assert.equal(out.rows[1].canonical, '10-AV-1234-12345');
  assert.equal(out.rows[4].errorCode, 'compact-ambiguous');
});

t('bulk: over 100 lines truncated to 100', () => {
  const text = Array.from({ length: 105 }, () => '8-926-1601').join('\n');
  const out = bulkValidatePaCedula(text);
  assert.equal(out.rows.length, 100);
  assert.equal(out.truncated, true);
  assert.equal(out.validCount, 100);
});

t('bulk: empty input gives no rows', () => {
  const out = bulkValidatePaCedula('');
  assert.equal(out.rows.length, 0);
  assert.equal(out.validCount, 0);
  assert.equal(out.warningCount, 0);
  assert.equal(out.invalidCount, 0);
});

console.log('pa-cedula-utils: ' + n + ' assertions passed');
