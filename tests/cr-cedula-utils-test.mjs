import assert from 'node:assert/strict';
import {
  validateCrCedula,
  parseCrCedula,
  bulkValidateCrCedula,
  crFirstDigitMeaning,
  crJuridicaClassMeaning,
  CR_FIRST_DIGITS,
  CR_JURIDICA_CLASSES,
  SAMPLE_CR_CEDULAS,
  SAMPLE_WARNING_CR_CEDULA,
} from '/home/hatch/workspace/utility-hub/lib/cr-cedula-utils.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

/* Cedula fisica: 9 digits, P-TTTT-AAAA. */
t('fisica sample valid', () => {
  const r = validateCrCedula('1-0234-0567');
  assert.equal(r.status, 'valid');
  assert.equal(r.valid, true);
  assert.equal(r.kind, 'fisica');
  assert.equal(r.canonical, '1-0234-0567');
  assert.equal(r.digits, '102340567');
  assert.equal(r.firstDigit, 1);
  assert.ok(r.firstDigitMeaning.includes('San José'));
  assert.equal(r.tomo, '0234');
  assert.equal(r.asiento, '0567');
});
for (const [d, name] of [[1, 'San José'], [2, 'Alajuela'], [3, 'Cartago'], [4, 'Heredia'], [5, 'Guanacaste'], [6, 'Puntarenas'], [7, 'Limón']]) {
  t('fisica province ' + d + ' ' + name, () => {
    const r = validateCrCedula(d + '-0234-0567');
    assert.equal(r.status, 'valid');
    assert.ok(r.firstDigitMeaning.includes(name));
  });
}
t('fisica 8 naturalized', () => {
  const r = validateCrCedula('8-0234-0567');
  assert.equal(r.status, 'valid');
  assert.ok(r.firstDigitMeaning.includes('Naturalized'));
});
t('fisica 9 special registration', () => {
  const r = validateCrCedula('9-0234-0567');
  assert.equal(r.status, 'valid');
  assert.ok(r.firstDigitMeaning.includes('Special birth registration'));
});
t('fisica compact digits accepted', () => {
  const r = validateCrCedula('102340567');
  assert.equal(r.status, 'valid');
  assert.equal(r.canonical, '1-0234-0567');
});
t('fisica spaces and dots as separators', () => {
  assert.equal(validateCrCedula('1 0234 0567').canonical, '1-0234-0567');
  assert.equal(validateCrCedula('1.0234.0567').canonical, '1-0234-0567');
});
t('fisica leading zero invalid', () => {
  const r = validateCrCedula('0-1234-0567');
  assert.equal(r.status, 'invalid');
  assert.equal(r.errorCode, 'fisica-leading-zero');
});
t('fisica tomo 0000 invalid', () => {
  const r = validateCrCedula('1-0000-0567');
  assert.equal(r.status, 'invalid');
  assert.equal(r.errorCode, 'tomo-zero');
});
t('fisica asiento 0000 invalid', () => {
  const r = validateCrCedula('1-0234-0000');
  assert.equal(r.status, 'invalid');
  assert.equal(r.errorCode, 'asiento-zero');
});

/* Cedula juridica: 10 digits, 3-CCC-SSSSSS. */
t('juridica sample valid', () => {
  const r = validateCrCedula('3-101-123456');
  assert.equal(r.status, 'valid');
  assert.equal(r.kind, 'juridica');
  assert.equal(r.canonical, '3-101-123456');
  assert.equal(r.digits, '3101123456');
  assert.equal(r.classCode, '101');
  assert.ok(r.classMeaning.includes('Sociedad Anónima'));
  assert.equal(r.sequential, '123456');
});
for (const c of CR_JURIDICA_CLASSES) {
  t('juridica class ' + c.code + ' decodes', () => {
    const r = validateCrCedula('3-' + c.code + '-123456');
    assert.equal(r.status, 'valid');
    assert.equal(r.kind, 'juridica');
    assert.equal(r.classMeaning, c.en);
  });
}
t('juridica unknown class warns but format-valid', () => {
  const r = validateCrCedula(SAMPLE_WARNING_CR_CEDULA);
  assert.equal(r.status, 'warning');
  assert.equal(r.valid, false);
  assert.equal(r.kind, 'juridica');
  assert.equal(r.canonical, '3-999-123456');
  assert.equal(r.classMeaning, null);
  assert.ok(r.warnings[0].includes('999'));
  assert.ok(r.codes.includes('unknown-class'));
});
t('juridica sequential 000000 invalid', () => {
  const r = validateCrCedula('3-101-000000');
  assert.equal(r.status, 'invalid');
  assert.equal(r.errorCode, 'sequential-zero');
});
t('10-digit not starting with 3 invalid', () => {
  const r = validateCrCedula('1-101-123456');
  assert.equal(r.status, 'invalid');
  assert.equal(r.errorCode, 'ten-digit-not-three');
});

/* NITE: checked before juridica. */
t('NITE natural person valid', () => {
  const r = validateCrCedula('3-120-123456');
  assert.equal(r.status, 'valid');
  assert.equal(r.kind, 'nite');
  assert.equal(r.niteHolder, 'Natural person');
  assert.equal(r.canonical, '3-120-123456');
});
t('NITE legal entity valid', () => {
  const r = validateCrCedula('3-130-123456');
  assert.equal(r.status, 'valid');
  assert.equal(r.kind, 'nite');
  assert.equal(r.niteHolder, 'Legal entity');
});
t('NITE sequential 000000 invalid', () => {
  const r = validateCrCedula('3-120-000000');
  assert.equal(r.status, 'invalid');
  assert.equal(r.errorCode, 'sequential-zero');
});

/* DIMEX: 11 or 12 digits, one block, first digit not 0. */
t('DIMEX 12-digit sample valid', () => {
  const r = validateCrCedula('155812345678');
  assert.equal(r.status, 'valid');
  assert.equal(r.kind, 'dimex');
  assert.equal(r.canonical, '155812345678');
  assert.equal(r.digits, '155812345678');
});
t('DIMEX 11-digit valid', () => {
  const r = validateCrCedula('15581234567');
  assert.equal(r.status, 'valid');
  assert.equal(r.kind, 'dimex');
});
t('DIMEX leading zero invalid', () => {
  const r = validateCrCedula('055812345678');
  assert.equal(r.status, 'invalid');
  assert.equal(r.errorCode, 'dimex-leading-zero');
});

/* General invalid rules. */
t('empty invalid', () => assert.equal(validateCrCedula('').errorCode, 'empty'));
t('null invalid', () => assert.equal(validateCrCedula(null).errorCode, 'empty'));
t('letters rejected', () => {
  const r = validateCrCedula('1-0234-056A');
  assert.equal(r.status, 'invalid');
  assert.equal(r.errorCode, 'letters');
});
t('other characters rejected', () => assert.equal(validateCrCedula('1/0234/0567').errorCode, 'letters'));
for (const bad of ['1234567', '12345678', '1234567890123']) {
  t('wrong length ' + bad.length + ' invalid', () => {
    const r = validateCrCedula(bad);
    assert.equal(r.status, 'invalid');
    assert.equal(r.errorCode, 'bad-length');
  });
}
t('samples all valid with expected kinds', () => {
  for (const s of SAMPLE_CR_CEDULAS) {
    const r = validateCrCedula(s.value);
    assert.equal(r.status, 'valid', s.value);
    assert.equal(r.kind, s.kind, s.value);
  }
});
t('parse alias matches validate', () => {
  assert.deepEqual(parseCrCedula('3-101-123456'), validateCrCedula('3-101-123456'));
});
t('decode helpers', () => {
  assert.equal(CR_FIRST_DIGITS.length, 9);
  assert.equal(CR_JURIDICA_CLASSES.length, 11);
  assert.ok(crFirstDigitMeaning(8).includes('Naturalized'));
  assert.equal(crFirstDigitMeaning(0), null);
  assert.ok(crJuridicaClassMeaning('002').includes('Asociación'));
  assert.equal(crJuridicaClassMeaning('120'), null);
  assert.equal(crJuridicaClassMeaning('999'), null);
});
t('ES messages and labels', () => {
  const r = validateCrCedula('8-0234-0567', 'es');
  assert.ok(r.firstDigitMeaning.includes('naturalizado'));
  assert.ok(validateCrCedula('abc', 'es').error.includes('letras'));
  assert.equal(validateCrCedula('3-120-123456', 'es').niteHolder, 'Persona física');
  assert.equal(validateCrCedula('3-130-123456', 'es').niteHolder, 'Persona jurídica');
  assert.ok(validateCrCedula('3-999-123456', 'es').warnings[0].includes('lista común'));
});

/* Bulk mode. */
t('bulk mixed verdicts and counts', () => {
  const b = bulkValidateCrCedula('1-0234-0567\n3-101-123456\n3-120-123456\n155812345678\n3-999-123456\n0-1234-0567\n\nabc');
  assert.equal(b.rows.length, 7);
  assert.equal(b.validCount, 4);
  assert.equal(b.warningCount, 1);
  assert.equal(b.invalidCount, 2);
  assert.equal(b.truncated, false);
  assert.deepEqual(b.rows.map((r) => r.kind), ['fisica', 'juridica', 'nite', 'dimex', 'juridica', null, null]);
});
t('bulk truncates at 100 lines', () => {
  const text = Array.from({ length: 105 }, () => '1-0234-0567').join('\n');
  const b = bulkValidateCrCedula(text);
  assert.equal(b.rows.length, 100);
  assert.equal(b.truncated, true);
  assert.equal(b.validCount, 100);
});
t('bulk empty text', () => {
  const b = bulkValidateCrCedula('');
  assert.equal(b.rows.length, 0);
  assert.equal(b.validCount, 0);
});

console.log('cr-cedula-utils: ' + n + ' assertions passed');
