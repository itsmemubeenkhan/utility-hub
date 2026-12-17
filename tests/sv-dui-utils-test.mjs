import assert from 'node:assert/strict';
import {
  validateSvDui,
  parseSvDui,
  bulkValidateSvDui,
  svDuiWeightedSum,
  svDuiCheckDigit,
  SV_DUI_WEIGHTS,
  SV_FORMATS,
  SAMPLE_SV_DUIS,
  SAMPLE_WARNING_SV_DUI,
} from '/home/hatch/workspace/utility-hub/lib/sv-dui-utils.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

/* DUI: 9 digits, 8-digit base, hyphen, check digit. */
t('DUI sample 01234567-8 valid', () => {
  const r = validateSvDui('01234567-8');
  assert.equal(r.status, 'valid');
  assert.equal(r.valid, true);
  assert.equal(r.kind, 'dui');
  assert.equal(r.canonical, '01234567-8');
  assert.equal(r.formatted, '01234567-8');
  assert.equal(r.digits, '012345678');
  assert.equal(r.base, '01234567');
  assert.equal(r.checkDigit, 8);
  assert.equal(r.expectedCheckDigit, 8);
  assert.equal(r.weightedSum, 112);
  assert.ok(r.notes[0].includes('also the NIT'));
});
t('DUI sample 12345678-4 valid', () => {
  const r = validateSvDui('12345678-4');
  assert.equal(r.status, 'valid');
  assert.equal(r.weightedSum, 156);
  assert.equal(r.checkDigit, 4);
  assert.equal(r.expectedCheckDigit, 4);
});
t('DUI sample 87654321-0 valid with check digit zero', () => {
  const r = validateSvDui('87654321-0');
  assert.equal(r.status, 'valid');
  assert.equal(r.weightedSum, 240);
  assert.equal(r.checkDigit, 0);
  assert.equal(r.expectedCheckDigit, 0);
});
t('DUI compact digits accepted', () => {
  const r = validateSvDui('012345678');
  assert.equal(r.status, 'valid');
  assert.equal(r.canonical, '01234567-8');
});
t('DUI spaces and dots as separators', () => {
  assert.equal(validateSvDui('01234567 8').canonical, '01234567-8');
  assert.equal(validateSvDui('0123.4567.8').canonical, '01234567-8');
});
t('wrong check digit invalid with expected digit in message', () => {
  const r = validateSvDui('01234567-9');
  assert.equal(r.status, 'invalid');
  assert.equal(r.valid, false);
  assert.equal(r.errorCode, 'wrong-check-digit');
  assert.equal(r.kind, 'dui');
  assert.equal(r.base, '01234567');
  assert.equal(r.checkDigit, 9);
  assert.equal(r.expectedCheckDigit, 8);
  assert.equal(r.weightedSum, 112);
  assert.ok(r.error.includes('should be 8'));
  assert.ok(r.error.includes('01234567-8'));
});
t('wrong check digit for 12345678 base expects 4', () => {
  const r = validateSvDui('12345678-0');
  assert.equal(r.status, 'invalid');
  assert.equal(r.expectedCheckDigit, 4);
  assert.ok(r.error.includes('12345678-4'));
});

/* 8-digit DUI base: warning, completed canonical. */
t('8-digit base completes with warning', () => {
  const r = validateSvDui('87654321');
  assert.equal(r.status, 'warning');
  assert.equal(r.valid, false);
  assert.equal(r.kind, 'dui');
  assert.equal(r.canonical, '87654321-0');
  assert.equal(r.digits, '876543210');
  assert.equal(r.base, '87654321');
  assert.equal(r.checkDigit, null);
  assert.equal(r.expectedCheckDigit, 0);
  assert.equal(r.weightedSum, 240);
  assert.ok(r.codes.includes('missing-check-digit'));
  assert.ok(r.warnings[0].includes('check digit missing'));
  assert.ok(r.warnings[0].includes('87654321-0'));
});
t('8-digit base 01234567 completes to 01234567-8', () => {
  const r = validateSvDui('01234567');
  assert.equal(r.status, 'warning');
  assert.equal(r.canonical, '01234567-8');
  assert.equal(r.expectedCheckDigit, 8);
});
t('warning sample constant is the 8-digit base', () => {
  assert.equal(SAMPLE_WARNING_SV_DUI, '87654321');
  assert.equal(validateSvDui(SAMPLE_WARNING_SV_DUI).status, 'warning');
});

/* NIT: 14 digits, format only. */
t('NIT sample format-valid', () => {
  const r = validateSvDui('0614-010190-101-1');
  assert.equal(r.status, 'valid');
  assert.equal(r.valid, true);
  assert.equal(r.kind, 'nit');
  assert.equal(r.canonical, '0614-010190-101-1');
  assert.equal(r.digits, '06140101901011');
  assert.equal(r.base, null);
  assert.equal(r.checkDigit, null);
  assert.equal(r.expectedCheckDigit, null);
  assert.equal(r.weightedSum, null);
  assert.ok(r.notes[0].includes('Format check only'));
  assert.ok(r.notes[0].includes('does not publish'));
});
t('NIT compact digits canonicalized', () => {
  const r = validateSvDui('06140101901011');
  assert.equal(r.status, 'valid');
  assert.equal(r.canonical, '0614-010190-101-1');
});
t('NIT spaces as separators', () => {
  assert.equal(validateSvDui('0614 010190 101 1').canonical, '0614-010190-101-1');
});

/* Placeholders and general invalid rules. */
for (const bad of ['00000000-0', '11111111-1', '999999999', '00000000', '11111111', '00000000000000', '11111111111111']) {
  t('placeholder ' + bad + ' invalid', () => {
    const r = validateSvDui(bad);
    assert.equal(r.status, 'invalid');
    assert.equal(r.errorCode, 'placeholder');
  });
}
t('empty invalid', () => assert.equal(validateSvDui('').errorCode, 'empty'));
t('null invalid', () => assert.equal(validateSvDui(null).errorCode, 'empty'));
t('letters rejected', () => {
  const r = validateSvDui('01234567-A');
  assert.equal(r.status, 'invalid');
  assert.equal(r.errorCode, 'letters');
});
t('other characters rejected', () => assert.equal(validateSvDui('01234567/8').errorCode, 'letters'));
for (const bad of ['1234567', '1234567890', '12345678901', '123456789012', '1234567890123', '123456789012345']) {
  t('wrong length ' + bad.length + ' invalid with count', () => {
    const r = validateSvDui(bad);
    assert.equal(r.status, 'invalid');
    assert.equal(r.errorCode, 'bad-length');
    assert.ok(r.error.includes(String(bad.length) + ' digits'));
  });
}
t('samples have expected verdicts and kinds', () => {
  const expected = { '01234567-8': 'valid', '12345678-4': 'valid', '0614-010190-101-1': 'valid', '87654321': 'warning' };
  for (const s of SAMPLE_SV_DUIS) {
    const r = validateSvDui(s.value);
    assert.equal(r.status, expected[s.value], s.value);
    assert.equal(r.kind, s.kind === 'nit' ? 'nit' : 'dui', s.value);
  }
});
t('parse alias matches validate', () => {
  assert.deepEqual(parseSvDui('01234567-8'), validateSvDui('01234567-8'));
});
t('check digit helpers', () => {
  assert.deepEqual(SV_DUI_WEIGHTS, [9, 8, 7, 6, 5, 4, 3, 2]);
  assert.equal(svDuiWeightedSum('01234567'), 112);
  assert.equal(svDuiWeightedSum('12345678'), 156);
  assert.equal(svDuiWeightedSum('87654321'), 240);
  assert.equal(svDuiCheckDigit('01234567'), 8);
  assert.equal(svDuiCheckDigit('12345678'), 4);
  assert.equal(svDuiCheckDigit('87654321'), 0);
  assert.equal(svDuiWeightedSum('123'), null);
  assert.equal(svDuiCheckDigit('abcdefgh'), null);
  assert.equal(SV_FORMATS.length, 4);
});
t('ES messages and labels', () => {
  const r = validateSvDui('01234567-8', 'es');
  assert.equal(r.status, 'valid');
  assert.ok(r.kindLabel.includes('Documento Único de Identidad'));
  assert.ok(r.notes[0].includes('también es el NIT'));
  assert.ok(validateSvDui('abc', 'es').error.includes('letras'));
  assert.ok(validateSvDui('01234567-9', 'es').error.includes('debería ser 8'));
  assert.ok(validateSvDui('87654321', 'es').warnings[0].includes('sin el dígito verificador'));
  assert.ok(validateSvDui('0614-010190-101-1', 'es').notes[0].includes('Solo comprobación de formato'));
  assert.ok(validateSvDui('123', 'es').error.includes('3 dígitos'));
  assert.ok(validateSvDui('11111111-1', 'es').error.includes('relleno'));
});

/* Bulk mode. */
t('bulk mixed verdicts and counts', () => {
  const b = bulkValidateSvDui('01234567-8\n12345678-4\n0614-010190-101-1\n87654321\n01234567-9\n\nabc');
  assert.equal(b.rows.length, 6);
  assert.equal(b.validCount, 3);
  assert.equal(b.warningCount, 1);
  assert.equal(b.invalidCount, 2);
  assert.equal(b.truncated, false);
  assert.deepEqual(b.rows.map((r) => r.kind), ['dui', 'dui', 'nit', 'dui', 'dui', null]);
  assert.deepEqual(b.rows.map((r) => r.status), ['valid', 'valid', 'valid', 'warning', 'invalid', 'invalid']);
});
t('bulk truncates at 100 lines', () => {
  const text = Array.from({ length: 105 }, () => '01234567-8').join('\n');
  const b = bulkValidateSvDui(text);
  assert.equal(b.rows.length, 100);
  assert.equal(b.truncated, true);
  assert.equal(b.validCount, 100);
});
t('bulk empty text', () => {
  const b = bulkValidateSvDui('');
  assert.equal(b.rows.length, 0);
  assert.equal(b.validCount, 0);
});

console.log('sv-dui-utils: ' + n + ' assertions passed');
