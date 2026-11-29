import assert from 'node:assert/strict';
import {
  validateRouting,
  validateBulk,
  decodePrefix,
  abaSteps,
  computeCheckDigit,
  cleanRoutingNumber,
  FED_DISTRICTS,
  SAMPLE_A,
  SAMPLE_B,
  SAMPLE_EXAMPLE,
  SAMPLE_BULK,
} from '/home/hatch/workspace/utility-hub/lib/routing-number-utils.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

/* 3-7-1 vectors from the task brief, verified in node before writing. */
const PASSING = [
  ['021000021', 30],
  ['091000019', 80],
  ['123456780', 150],
  ['000000000', 0],
  ['111000025', 30],
];
for (const [num, sum] of PASSING) {
  t('passes: ' + num + ' sum ' + sum, () => {
    const r = validateRouting(num);
    assert.equal(r.valid, true);
    assert.equal(r.aba.sum, sum);
    assert.equal(r.aba.valid, true);
  });
  t('last digit changed fails: ' + num, () => {
    const bad = num.slice(0, -1) + String((Number(num[num.length - 1]) + 1) % 10);
    const r = validateRouting(bad);
    assert.equal(r.valid, false);
    assert.equal(r.reason, 'check-digit-fail');
    assert.equal(r.expectedCheck, num[num.length - 1]);
  });
}

t('abaSteps for 123456780 shows the worked sum 150', () => {
  const { steps, sum, valid } = abaSteps('123456780');
  assert.equal(steps.length, 9);
  assert.equal(sum, 150);
  assert.equal(valid, true);
  assert.deepEqual(steps.map((s) => s.weight), [3, 7, 1, 3, 7, 1, 3, 7, 1]);
  assert.deepEqual(steps.map((s) => s.product), [3, 14, 3, 12, 35, 6, 21, 56, 0]);
});
t('abaSteps for 021000021 shows the worked sum 30', () => {
  const { steps, sum, valid } = abaSteps('021000021');
  assert.equal(sum, 30);
  assert.equal(valid, true);
  assert.deepEqual(steps.map((s) => s.product), [0, 14, 1, 0, 0, 0, 0, 14, 1]);
});
t('abaSteps for 091000019 shows the worked sum 80', () => {
  assert.equal(abaSteps('091000019').sum, 80);
});

t('computeCheckDigit rebuilds the sample check digits', () => {
  assert.equal(computeCheckDigit('02100002'), '1');
  assert.equal(computeCheckDigit('09100001'), '9');
  assert.equal(computeCheckDigit('12345678'), '0');
  assert.equal(computeCheckDigit('00000000'), '0');
  assert.equal(computeCheckDigit('11100002'), '5');
});
t('computeCheckDigit rejects non-8-digit input', () => {
  assert.equal(computeCheckDigit('0210000'), null);
  assert.equal(computeCheckDigit('021000021'), null);
  assert.equal(computeCheckDigit('0210000a'), null);
  assert.equal(computeCheckDigit(''), null);
});

/* Leading zeros: routing numbers are strings, never numbers. */
t('leading zero is kept', () => {
  const r = validateRouting('021000021');
  assert.equal(r.cleaned, '021000021');
  assert.equal(r.digits, 9);
  assert.equal(r.prefix.prefix, '02');
  assert.equal(r.prefix.district, 'New York');
});
t('spaces and hyphens are display only', () => {
  assert.equal(validateRouting('021 000 021').valid, true);
  assert.equal(validateRouting('021-000-021').valid, true);
  assert.equal(cleanRoutingNumber('021 000-021'), '021000021');
});

/* All 12 Federal Reserve districts decode. */
const DISTRICTS = [
  ['01', 'Boston'],
  ['02', 'New York'],
  ['03', 'Philadelphia'],
  ['04', 'Cleveland'],
  ['05', 'Richmond'],
  ['06', 'Atlanta'],
  ['07', 'Chicago'],
  ['08', 'St. Louis'],
  ['09', 'Minneapolis'],
  ['10', 'Kansas City'],
  ['11', 'Dallas'],
  ['12', 'San Francisco'],
];
for (const [prefix, city] of DISTRICTS) {
  t('district ' + prefix + ' is ' + city, () => {
    assert.equal(FED_DISTRICTS[prefix], city);
    const d = decodePrefix(prefix + '1000025');
    assert.equal(d.kind, 'federal-reserve');
    assert.equal(d.district, city);
    assert.equal(d.label, city);
  });
}
t('thrift range 21-32 maps to the same districts', () => {
  assert.equal(decodePrefix('211000025').kind, 'thrift');
  assert.equal(decodePrefix('211000025').district, 'Boston');
  assert.equal(decodePrefix('321000025').kind, 'thrift');
  assert.equal(decodePrefix('321000025').district, 'San Francisco');
  assert.equal(decodePrefix('261000025').district, 'Atlanta');
});
t('electronic range 61-72 maps to the same districts', () => {
  assert.equal(decodePrefix('611000025').kind, 'electronic');
  assert.equal(decodePrefix('611000025').district, 'Boston');
  assert.equal(decodePrefix('721000025').kind, 'electronic');
  assert.equal(decodePrefix('721000025').district, 'San Francisco');
  assert.equal(decodePrefix('671000025').district, 'Chicago');
});
t('80 is traveller\u2019s cheques', () => {
  const d = decodePrefix('801000025');
  assert.equal(d.kind, 'travellers-cheques');
  assert.equal(d.district, null);
});
t('unassigned ranges are never judged', () => {
  for (const p of ['13', '20', '33', '50', '60', '73', '79', '81', '99']) {
    const d = decodePrefix(p + '1000025');
    assert.equal(d.kind, 'unassigned', p);
    assert.equal(d.district, null, p);
  }
});
t('short input decodes as unassigned', () => {
  assert.equal(decodePrefix('0').kind, 'unassigned');
  assert.equal(decodePrefix('').kind, 'unassigned');
});

/* Invalid input handling. */
t('empty input', () => assert.equal(validateRouting('').reason, 'empty'));
t('letters rejected', () => assert.equal(validateRouting('02100002a').reason, 'illegal-character'));
t('too short rejected', () => assert.equal(validateRouting('02100002').reason, 'too-short'));
t('too long rejected', () => assert.equal(validateRouting('0210000210').reason, 'too-long'));
t('check-digit-fail names the expected digit', () => {
  const r = validateRouting('021000022');
  assert.equal(r.reason, 'check-digit-fail');
  assert.equal(r.aba.sum, 31);
  assert.equal(r.expectedCheck, '1');
});
t('a valid number carries its district', () => {
  const r = validateRouting('091000019');
  assert.equal(r.prefix.kind, 'federal-reserve');
  assert.equal(r.prefix.district, 'Minneapolis');
});

/* Samples and bulk. */
t('sample constants are valid', () => {
  for (const s of [SAMPLE_A, SAMPLE_B, SAMPLE_EXAMPLE]) {
    assert.equal(validateRouting(s).valid, true, s);
  }
});
t('bulk validates each line', () => {
  const b = validateBulk(SAMPLE_BULK);
  assert.equal(b.total, 5);
  assert.equal(b.valid, 3);
  assert.equal(b.invalid, 2);
  assert.equal(b.results[3].reason, 'check-digit-fail');
  assert.equal(b.results[3].expectedCheck, '1');
  assert.equal(b.results[4].expectedCheck, '9');
});
t('bulk caps at 100 lines', () => {
  const b = validateBulk(('021000021\n').repeat(150));
  assert.equal(b.total, 100);
});
t('bulk skips blank lines', () => {
  const b = validateBulk('\n021000021\n\n091000019\n');
  assert.equal(b.total, 2);
  assert.equal(b.valid, 2);
});

console.log('routing-number-utils: ' + n + '/' + n + ' passed');
