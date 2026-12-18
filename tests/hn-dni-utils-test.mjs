import assert from 'node:assert/strict';
import {
  validateHnDni,
  parseHnDni,
  bulkValidateHnDni,
  decodeHnDni,
  HN_DEPARTMENTS,
  HN_SPECIAL_CODES,
  HN_FORMATS,
  SAMPLE_HN_DNIS,
} from '/home/hatch/workspace/utility-hub/lib/hn-dni-utils.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

/* DNI: 13 digits grouped 4-4-5, DDMM-YYYY-SSSSS. */
t('DNI sample 0801-1990-12345 valid with department decode', () => {
  const r = validateHnDni('0801-1990-12345');
  assert.equal(r.status, 'valid');
  assert.equal(r.valid, true);
  assert.equal(r.kind, 'dni');
  assert.equal(r.canonical, '0801-1990-12345');
  assert.equal(r.formatted, '0801-1990-12345');
  assert.equal(r.digits, '0801199012345');
  assert.equal(r.departmentCode, '08');
  assert.equal(r.departmentName, 'Francisco Morazán');
  assert.equal(r.municipalityCode, '01');
  assert.equal(r.year, '1990');
  assert.equal(r.correlative, '12345');
  assert.equal(r.specialCode, null);
  assert.ok(r.notes.some((x) => x.includes('no public check digit')));
  assert.ok(r.notes.some((x) => x.includes('Only RNP records confirm')));
});
t('DNI compact digits accepted', () => {
  const r = validateHnDni('0801199012345');
  assert.equal(r.status, 'valid');
  assert.equal(r.canonical, '0801-1990-12345');
});
t('DNI spaces and dots as separators', () => {
  assert.equal(validateHnDni('0801 1990 12345').canonical, '0801-1990-12345');
  assert.equal(validateHnDni('0801.1990.12345').canonical, '0801-1990-12345');
});
t('department names decode across the 01-18 range', () => {
  assert.equal(validateHnDni('0101-1990-12345').departmentName, 'Atlántida');
  assert.equal(validateHnDni('0501-1990-12345').departmentName, 'Cortés');
  assert.equal(validateHnDni('1801-1990-12345').departmentName, 'Yoro');
  assert.equal(Object.keys(HN_DEPARTMENTS).length, 18);
});

/* Special first-four codes skip the municipality check. */
t('special code 0890 naturalized citizen valid', () => {
  const r = validateHnDni('0890-1990-12345');
  assert.equal(r.status, 'valid');
  assert.equal(r.specialCode, '0890');
  assert.equal(r.specialMeaning, 'naturalized citizen');
  assert.equal(r.departmentName, null);
  assert.ok(r.notes.some((x) => x.includes('naturalized citizen')));
  assert.ok(!r.codes.includes('unknown-municipality'));
});
t('special code 0880 dual nationality valid', () => {
  const r = validateHnDni('0880-1990-12345');
  assert.equal(r.status, 'valid');
  assert.equal(r.specialCode, '0880');
  assert.equal(r.specialMeaning, 'dual nationality');
  assert.deepEqual(Object.keys(HN_SPECIAL_CODES), ['0890', '0880']);
});

/* Invalid tiers. */
t('department 19 invalid', () => {
  const r = validateHnDni('1901-1990-12345');
  assert.equal(r.status, 'invalid');
  assert.equal(r.valid, false);
  assert.equal(r.errorCode, 'bad-department');
  assert.ok(r.error.includes('19'));
  assert.ok(r.error.includes('01 to 18'));
});
t('department 00 invalid', () => {
  assert.equal(validateHnDni('0001-1990-12345').errorCode, 'bad-department');
});
t('municipality 00 invalid', () => {
  const r = validateHnDni('0800-1990-12345');
  assert.equal(r.status, 'invalid');
  assert.equal(r.errorCode, 'bad-municipality');
  assert.ok(r.error.includes('00'));
});
t('future year invalid', () => {
  const future = String(new Date().getFullYear() + 5);
  const r = validateHnDni('0801-' + future + '-12345');
  assert.equal(r.status, 'invalid');
  assert.equal(r.errorCode, 'future-year');
  assert.ok(r.error.includes(future));
});

/* Warning tiers. */
t('municipality 29 warning, not invalid', () => {
  const r = validateHnDni('0829-1990-12345');
  assert.equal(r.status, 'warning');
  assert.equal(r.valid, false);
  assert.ok(r.codes.includes('unknown-municipality'));
  assert.ok(r.warnings[0].includes('29'));
  assert.ok(r.warnings[0].includes('298'));
});
t('municipality 28 still valid', () => {
  assert.equal(validateHnDni('0828-1990-12345').status, 'valid');
});
t('year before 1900 warning', () => {
  const r = validateHnDni('0801-1899-12345');
  assert.equal(r.status, 'warning');
  assert.ok(r.codes.includes('old-year'));
  assert.ok(r.warnings[0].includes('1899'));
});
t('correlative 00000 warning', () => {
  const r = validateHnDni('0801-1990-00000');
  assert.equal(r.status, 'warning');
  assert.ok(r.codes.includes('zero-correlative'));
  assert.ok(r.warnings[0].includes('00000'));
});

/* RTN: 14 digits. */
t('RTN natural-person decode from sample DNI plus extra digit', () => {
  const r = validateHnDni('0801-1990-123456');
  assert.equal(r.status, 'valid');
  assert.equal(r.valid, true);
  assert.equal(r.kind, 'rtn');
  assert.equal(r.rtnKind, 'natural');
  assert.equal(r.canonical, '0801-1990-123456');
  assert.equal(r.digits, '08011990123456');
  assert.equal(r.dniCanonical, '0801-1990-12345');
  assert.equal(r.rtnExtraDigit, '6');
  assert.equal(r.departmentName, 'Francisco Morazán');
  assert.equal(r.year, '1990');
  assert.equal(r.correlative, '12345');
  assert.ok(r.notes.some((x) => x.includes('Consistent with a natural-person RTN')));
  assert.ok(r.notes.some((x) => x.includes('SAR official verification')));
});
t('RTN compact digits canonicalized', () => {
  const r = validateHnDni('08011990123456');
  assert.equal(r.status, 'valid');
  assert.equal(r.canonical, '0801-1990-123456');
});
t('RTN with special-code DNI inside decodes as natural', () => {
  const r = validateHnDni('0890-1990-123456');
  assert.equal(r.status, 'valid');
  assert.equal(r.rtnKind, 'natural');
  assert.equal(r.specialCode, '0890');
  assert.equal(r.rtnExtraDigit, '6');
});
t('RTN with warning-tier DNI inside stays warning', () => {
  const r = validateHnDni('0829-1990-123456');
  assert.equal(r.status, 'warning');
  assert.equal(r.rtnKind, 'natural');
  assert.ok(r.codes.includes('unknown-municipality'));
});
t('RTN non-DNI 14-digit takes company-format path', () => {
  const r = validateHnDni('1901-1990-123456');
  assert.equal(r.status, 'warning');
  assert.equal(r.valid, false);
  assert.equal(r.kind, 'rtn');
  assert.equal(r.rtnKind, 'company-format');
  assert.equal(r.canonical, '1901-1990-123456');
  assert.equal(r.dniCanonical, null);
  assert.equal(r.departmentName, null);
  assert.ok(r.codes.includes('company-format'));
  assert.ok(r.warnings[0].includes('may be a company RTN'));
  assert.ok(r.warnings[0].includes('SAR official verification'));
});
t('RTN with municipality 00 inside takes company-format path', () => {
  const r = validateHnDni('0800-1990-123456');
  assert.equal(r.status, 'warning');
  assert.equal(r.rtnKind, 'company-format');
});

/* Placeholders and general invalid rules. */
for (const bad of ['0000-0000-00000', '1111-1111-11111', '9999999999999', '00000000000000', '11111111111111']) {
  t('placeholder ' + bad + ' invalid', () => {
    const r = validateHnDni(bad);
    assert.equal(r.status, 'invalid');
    assert.equal(r.errorCode, 'placeholder');
  });
}
t('empty invalid', () => assert.equal(validateHnDni('').errorCode, 'empty'));
t('null invalid', () => assert.equal(validateHnDni(null).errorCode, 'empty'));
t('letters rejected', () => {
  const r = validateHnDni('0801-1990-1234A');
  assert.equal(r.status, 'invalid');
  assert.equal(r.errorCode, 'letters');
});
t('other characters rejected', () => assert.equal(validateHnDni('0801/1990/12345').errorCode, 'letters'));
for (const bad of ['123456789012', '123456789012345', '12345678']) {
  t('wrong length ' + bad.length + ' invalid with count', () => {
    const r = validateHnDni(bad);
    assert.equal(r.status, 'invalid');
    assert.equal(r.errorCode, 'bad-length');
    assert.ok(r.error.includes(String(bad.length) + ' digits'));
  });
}
t('samples have expected verdicts and kinds', () => {
  const expected = {
    '0801-1990-12345': ['valid', 'dni'],
    '0801-1990-123456': ['valid', 'rtn'],
    '0890-1990-12345': ['valid', 'dni'],
    '1901-1990-123456': ['warning', 'rtn'],
  };
  for (const s of SAMPLE_HN_DNIS) {
    const r = validateHnDni(s.value);
    assert.equal(r.status, expected[s.value][0], s.value);
    assert.equal(r.kind, expected[s.value][1], s.value);
  }
});
t('parse alias matches validate', () => {
  assert.deepEqual(parseHnDni('0801-1990-12345'), validateHnDni('0801-1990-12345'));
});
t('decode helper', () => {
  const d = decodeHnDni('0801199012345');
  assert.equal(d.departmentName, 'Francisco Morazán');
  assert.equal(d.municipalityCode, '01');
  assert.equal(d.year, '1990');
  assert.equal(d.correlative, '12345');
  assert.equal(d.errors.length, 0);
  assert.equal(decodeHnDni('123'), null);
  assert.equal(HN_FORMATS.length, 5);
});
t('ES messages and labels', () => {
  const r = validateHnDni('0801-1990-12345', 'es');
  assert.equal(r.status, 'valid');
  assert.ok(r.kindLabel.includes('Documento Nacional de Identificación'));
  assert.ok(r.notes.some((x) => x.includes('no existe un dígito verificador público')));
  assert.ok(validateHnDni('abc', 'es').error.includes('letras'));
  assert.ok(validateHnDni('1901-1990-12345', 'es').error.includes('no existe'));
  assert.ok(validateHnDni('0829-1990-12345', 'es').warnings[0].includes('advertencia'));
  assert.ok(validateHnDni('0890-1990-12345', 'es').specialMeaning.includes('naturalizado'));
  assert.ok(validateHnDni('0801-1990-123456', 'es').notes.some((x) => x.includes('persona natural')));
  assert.ok(validateHnDni('1901-1990-123456', 'es').warnings[0].includes('RTN de empresa'));
  assert.ok(validateHnDni('123', 'es').error.includes('3 dígitos'));
  assert.ok(validateHnDni('1111-1111-11111', 'es').error.includes('relleno'));
});

/* Bulk mode. */
t('bulk mixed verdicts and counts', () => {
  const b = bulkValidateHnDni('0801-1990-12345\n0801-1990-123456\n0890-1990-12345\n1901-1990-123456\n1901-1990-12345\n\nabc');
  assert.equal(b.rows.length, 6);
  assert.equal(b.validCount, 3);
  assert.equal(b.warningCount, 1);
  assert.equal(b.invalidCount, 2);
  assert.equal(b.truncated, false);
  assert.deepEqual(b.rows.map((r) => r.kind), ['dni', 'rtn', 'dni', 'rtn', 'dni', null]);
  assert.deepEqual(b.rows.map((r) => r.status), ['valid', 'valid', 'valid', 'warning', 'invalid', 'invalid']);
});
t('bulk truncates at 100 lines', () => {
  const text = Array.from({ length: 105 }, () => '0801-1990-12345').join('\n');
  const b = bulkValidateHnDni(text);
  assert.equal(b.rows.length, 100);
  assert.equal(b.truncated, true);
  assert.equal(b.validCount, 100);
});
t('bulk empty text', () => {
  const b = bulkValidateHnDni('');
  assert.equal(b.rows.length, 0);
  assert.equal(b.validCount, 0);
});

console.log('hn-dni-utils: ' + n + ' assertions passed');
