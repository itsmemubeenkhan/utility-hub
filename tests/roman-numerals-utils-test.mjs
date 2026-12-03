import assert from 'node:assert/strict';
import {
  toRoman,
  fromRoman,
  breakdown,
  toRomanDate,
  SAMPLE_NUMBERS,
} from '/home/hatch/workspace/utility-hub/lib/roman-numerals-utils.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

t('1994 -> MCMXCIV', () => assert.equal(toRoman(1994), 'MCMXCIV'));
t('2026 -> MMXXVI', () => assert.equal(toRoman(2026), 'MMXXVI'));
t('3999 -> MMMCMXCIX', () => assert.equal(toRoman(3999), 'MMMCMXCIX'));
t('4 -> IV', () => assert.equal(toRoman(4), 'IV'));
t('9 -> IX', () => assert.equal(toRoman(9), 'IX'));
t('40 -> XL', () => assert.equal(toRoman(40), 'XL'));
t('90 -> XC', () => assert.equal(toRoman(90), 'XC'));
t('400 -> CD', () => assert.equal(toRoman(400), 'CD'));
t('900 -> CM', () => assert.equal(toRoman(900), 'CM'));
t('1 -> I', () => assert.equal(toRoman(1), 'I'));
t('1776 -> MDCCLXXVI', () => assert.equal(toRoman(1776), 'MDCCLXXVI'));
t('444 -> CDXLIV', () => assert.equal(toRoman(444), 'CDXLIV'));

t('MCMXCIV -> 1994', () => assert.equal(fromRoman('MCMXCIV').value, 1994));
t('MMXXVI -> 2026', () => assert.equal(fromRoman('MMXXVI').value, 2026));
t('lowercase mcmxciv -> 1994', () => assert.equal(fromRoman('mcmxciv').value, 1994));
t('MMMCMXCIX -> 3999', () => assert.equal(fromRoman('MMMCMXCIX').value, 3999));
t('III -> 3', () => assert.equal(fromRoman('III').value, 3));

t('IIII rejected, suggests IV', () => {
  const r = fromRoman('IIII');
  assert.equal(r.value, undefined);
  assert.equal(r.suggestion, 'IV');
  assert.ok(r.error.includes('IV'));
});
t('VV rejected, suggests X', () => {
  const r = fromRoman('VV');
  assert.equal(r.value, undefined);
  assert.equal(r.suggestion, 'X');
});
t('IC rejected', () => {
  const r = fromRoman('IC');
  assert.equal(r.value, undefined);
  assert.ok(r.error);
});
t('VX rejected', () => {
  const r = fromRoman('VX');
  assert.equal(r.value, undefined);
  assert.ok(r.error);
});
t('IL rejected', () => assert.equal(fromRoman('IL').value, undefined));
t('empty rejected', () => assert.equal(fromRoman('').value, undefined));
t('non-Roman chars rejected', () => assert.equal(fromRoman('ABC').value, undefined));
t('MMMM out of range rejected', () => assert.equal(fromRoman('MMMM').value, undefined));
t('0 rejected by toRoman', () => assert.equal(toRoman(0), null));
t('4000 rejected by toRoman', () => assert.equal(toRoman(4000), null));
t('non-integer rejected by toRoman', () => assert.equal(toRoman(4.5), null));

t('breakdown(1994) is M/1000, CM/900, XC/90, IV/4', () => {
  assert.deepEqual(breakdown(1994), [
    { symbol: 'M', value: 1000 },
    { symbol: 'CM', value: 900 },
    { symbol: 'XC', value: 90 },
    { symbol: 'IV', value: 4 },
  ]);
});
t('breakdown sums to the number', () => {
  for (const n2 of [4, 9, 99, 444, 1776, 2026, 3999]) {
    assert.equal(breakdown(n2).reduce((a, p) => a + p.value, 0), n2);
  }
});

t('date 30/11/2026 -> XXX.XI.MMXXVI', () => assert.equal(toRomanDate(30, 11, 2026).roman, 'XXX.XI.MMXXVI'));
t('date 1/1/2000 -> I.I.MM', () => assert.equal(toRomanDate(1, 1, 2000).roman, 'I.I.MM'));
t('date 31/2/2026 rejected (no such date)', () => assert.equal(toRomanDate(31, 2, 2026).roman, undefined));
t('date month 13 rejected', () => assert.equal(toRomanDate(1, 13, 2026).roman, undefined));
t('date year 4000 rejected', () => assert.equal(toRomanDate(1, 1, 4000).roman, undefined));

t('sample numbers are the spec list', () => {
  assert.deepEqual(SAMPLE_NUMBERS, [4, 9, 40, 99, 444, 1776, 1994, 2026, 3999]);
});

t('round-trip every 37th number 1..3999', () => {
  for (let n2 = 1; n2 <= 3999; n2 += 37) {
    assert.equal(fromRoman(toRoman(n2)).value, n2);
  }
  assert.equal(fromRoman(toRoman(3999)).value, 3999);
});

console.log('roman-numerals-utils: ' + n + ' assertions passed');
