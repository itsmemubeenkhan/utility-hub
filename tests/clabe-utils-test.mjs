import assert from 'node:assert/strict';
import {
  CLABE_WEIGHTS,
  CLABE_BANKS,
  SAMPLE_CLABES,
  cleanClabe,
  weightedSteps,
  weightedSum,
  computeCheckDigit,
  splitClabe,
  bankNameFor,
  validateClabe,
  bulkValidateClabe,
} from '/home/hatch/workspace/utility-hub/lib/clabe-utils.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

t('weights repeat 3,7,1', () => assert.deepEqual(CLABE_WEIGHTS, [3, 7, 1]));

t('known-valid 012345678901234568: sum 82, check 8', () => {
  const r = validateClabe('012345678901234568');
  assert.equal(r.valid, true);
  assert.equal(r.sum, 82);
  assert.equal(r.expectedCheckDigit, 8);
  assert.equal(r.checkDigit, 8);
  assert.equal(r.bankCode, '012');
  assert.equal(r.bankName, 'BBVA México');
  assert.equal(r.plazaCode, '345');
  assert.equal(r.accountNumber, '67890123456');
});

t('known-valid 032180000118359719: sum 61, check 9', () => {
  const r = validateClabe('032180000118359719');
  assert.equal(r.valid, true);
  assert.equal(r.sum, 61);
  assert.equal(r.expectedCheckDigit, 9);
  assert.equal(r.bankCode, '032');
  assert.equal(r.bankName, null);
  assert.equal(r.plazaCode, '180');
  assert.equal(r.accountNumber, '00011835971');
});

t('known-valid 002010077777777771: check 1', () => {
  const r = validateClabe('002010077777777771');
  assert.equal(r.valid, true);
  assert.equal(r.sum, 69);
  assert.equal(r.expectedCheckDigit, 1);
  assert.equal(r.bankCode, '002');
  assert.equal(r.bankName, 'Banamex');
});

t('spaces and dashes tolerated', () => {
  assert.equal(validateClabe('0123 4567 8901 2345 68').valid, true);
  assert.equal(validateClabe('0123-4567-8901-2345-68').valid, true);
});

t('wrong check digit rejected with expected digit', () => {
  const r = validateClabe('012345678901234569');
  assert.equal(r.valid, false);
  assert.equal(r.checkDigit, 9);
  assert.equal(r.expectedCheckDigit, 8);
  assert.ok(r.error.includes('8'));
  assert.equal(r.bankName, 'BBVA México');
});

t('17 digits rejected', () => assert.equal(validateClabe('01234567890123456').valid, false));
t('16 digits rejected', () => assert.equal(validateClabe('0123456789012345').valid, false));
t('19 digits rejected', () => assert.equal(validateClabe('0123456789012345689').valid, false));
t('letters rejected', () => assert.equal(validateClabe('01234567890123456A').valid, false));
t('empty rejected', () => assert.equal(validateClabe('').valid, false));
t('only spaces rejected', () => assert.equal(validateClabe('   ').valid, false));

t('computeCheckDigit: 17 digits give the 18th', () => {
  assert.equal(computeCheckDigit('01234567890123456').checkDigit, 8);
  assert.equal(computeCheckDigit('03218000011835971').checkDigit, 9);
  assert.equal(computeCheckDigit('00201007777777777').checkDigit, 1);
  assert.equal(computeCheckDigit('01234567890123456').sum, 82);
});

t('computeCheckDigit: 16 digits rejected', () => assert.equal(computeCheckDigit('0123456789012345').checkDigit, undefined));
t('computeCheckDigit: letters rejected', () => assert.equal(computeCheckDigit('0123456789012345A').checkDigit, undefined));
t('computeCheckDigit: empty rejected', () => assert.equal(computeCheckDigit('').checkDigit, undefined));

t('weightedSteps: first three steps of 01234567890123456', () => {
  const steps = weightedSteps('01234567890123456');
  assert.equal(steps.length, 17);
  assert.deepEqual(steps[0], { position: 1, digit: 0, weight: 3, product: 0, mod: 0 });
  assert.deepEqual(steps[1], { position: 2, digit: 1, weight: 7, product: 7, mod: 7 });
  assert.deepEqual(steps[2], { position: 3, digit: 2, weight: 1, product: 2, mod: 2 });
  assert.equal(steps.reduce((a, s) => a + s.mod, 0), 82);
});

t('weightedSum matches validateClabe sum', () => {
  assert.equal(weightedSum('01234567890123456'), 82);
  assert.equal(weightedSum('03218000011835971'), 61);
  assert.equal(weightedSum('00201007777777777'), 69);
});

t('splitClabe fields', () => {
  assert.deepEqual(splitClabe('012345678901234568'), {
    bankCode: '012',
    plazaCode: '345',
    accountNumber: '67890123456',
    checkDigit: 8,
  });
});

t('bankNameFor: confirmed codes', () => {
  assert.equal(bankNameFor('002'), 'Banamex');
  assert.equal(bankNameFor('012'), 'BBVA México');
  assert.equal(bankNameFor('014'), 'Santander');
  assert.equal(bankNameFor('021'), 'HSBC');
  assert.equal(bankNameFor('044'), 'Scotiabank');
  assert.equal(bankNameFor('072'), 'Banorte');
  assert.equal(bankNameFor('124'), 'Citi México');
  assert.equal(bankNameFor('127'), 'Banco Azteca');
  assert.equal(bankNameFor('137'), 'BanCoppel');
  assert.equal(bankNameFor('167'), 'Hey Banco');
  assert.equal(bankNameFor('638'), 'Nu México');
  assert.equal(bankNameFor('661'), 'Klar');
});

t('bankNameFor: unknown code is null, never invalid', () => {
  assert.equal(bankNameFor('999'), null);
  const r = validateClabe('999345678901234568');
  assert.equal(r.bankName, null);
});

t('bank list has 97 confirmed codes', () => assert.equal(Object.keys(CLABE_BANKS).length, 97));

t('sample CLABEs are all valid', () => {
  assert.deepEqual(SAMPLE_CLABES, [
    '012345678901234568',
    '032180000118359719',
    '002010077777777771',
  ]);
  for (const s of SAMPLE_CLABES) assert.equal(validateClabe(s).valid, true);
});

t('bulk: mixed lines with counts', () => {
  const out = bulkValidateClabe('012345678901234568\n012345678901234569\n\n032180000118359719');
  assert.equal(out.rows.length, 3);
  assert.equal(out.validCount, 2);
  assert.equal(out.invalidCount, 1);
  assert.equal(out.truncated, false);
  assert.equal(out.rows[0].valid, true);
  assert.equal(out.rows[1].valid, false);
});

t('bulk: over 100 lines truncated to 100', () => {
  const text = Array.from({ length: 105 }, () => '012345678901234568').join('\n');
  const out = bulkValidateClabe(text);
  assert.equal(out.rows.length, 100);
  assert.equal(out.truncated, true);
  assert.equal(out.validCount, 100);
});

t('bulk: empty input gives no rows', () => {
  const out = bulkValidateClabe('');
  assert.equal(out.rows.length, 0);
  assert.equal(out.validCount, 0);
  assert.equal(out.invalidCount, 0);
});

console.log('clabe-utils: ' + n + ' assertions passed');
