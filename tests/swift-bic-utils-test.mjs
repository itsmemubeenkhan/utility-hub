import assert from 'node:assert/strict';
import {
  validateBic,
  validateBulk,
  cleanBic,
  decodeLocation,
  decodeBranch,
  parseBic,
  COUNTRY_NAMES,
  SAMPLE_A,
  SAMPLE_B,
  SAMPLE_C,
  SAMPLE_BULK,
} from '/home/hatch/workspace/utility-hub/lib/swift-bic-utils.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

/* Samples from the task brief, verified in node before writing. */
t('sample A DEUTDEFF500 parses fully', () => {
  const r = validateBic(SAMPLE_A);
  assert.equal(r.valid, true);
  assert.equal(r.bankCode, 'DEUT');
  assert.equal(r.countryCode, 'DE');
  assert.equal(r.countryName, 'Germany');
  assert.equal(r.location.code, 'FF');
  assert.equal(r.location.kind, 'live');
  assert.equal(r.branch.code, '500');
  assert.equal(r.branch.kind, 'branch');
  assert.equal(r.length, 11);
});
t('sample B CHASUS33XXX is head office', () => {
  const r = validateBic(SAMPLE_B);
  assert.equal(r.valid, true);
  assert.equal(r.bankCode, 'CHAS');
  assert.equal(r.countryCode, 'US');
  assert.equal(r.countryName, 'United States');
  assert.equal(r.location.code, '33');
  assert.equal(r.location.kind, 'live');
  assert.equal(r.branch.code, 'XXX');
  assert.equal(r.branch.kind, 'head-office');
});
t('sample C DEUTDEFF is the 8-char primary office', () => {
  const r = validateBic(SAMPLE_C);
  assert.equal(r.valid, true);
  assert.equal(r.length, 8);
  assert.equal(r.bankCode, 'DEUT');
  assert.equal(r.countryCode, 'DE');
  assert.equal(r.countryName, 'Germany');
  assert.equal(r.branch.code, null);
  assert.equal(r.branch.kind, 'primary');
});

/* Country lookup: the seven named in the brief, plus the map size. */
const COUNTRIES = [
  ['DE', 'Germany'],
  ['US', 'United States'],
  ['GB', 'United Kingdom'],
  ['CH', 'Switzerland'],
  ['JP', 'Japan'],
  ['FR', 'France'],
  ['ES', 'Spain'],
];
for (const [code, name] of COUNTRIES) {
  t('country ' + code + ' is ' + name, () => {
    assert.equal(COUNTRY_NAMES[code], name);
    const r = validateBic('AAAA' + code + 'FFXXX');
    assert.equal(r.valid, true, code);
    assert.equal(r.countryName, name);
  });
}
t('country map covers all 249 assigned ISO codes', () => {
  assert.equal(Object.keys(COUNTRY_NAMES).length, 249);
});

/* Location flags: second character 0 is test, 1 is passive. */
t('location second char 0 is a test BIC', () => {
  const d = decodeLocation('DEUTDEF0XXX');
  assert.equal(d.kind, 'test');
  assert.equal(validateBic('DEUTDEF0XXX').location.kind, 'test');
});
t('location second char 1 is a passive participant', () => {
  const d = decodeLocation('DEUTDEF1XXX');
  assert.equal(d.kind, 'passive');
  assert.equal(validateBic('DEUTDEF1XXX').location.kind, 'passive');
});
t('location second char other is live', () => {
  assert.equal(decodeLocation('DEUTDEFFXXX').kind, 'live');
  assert.equal(decodeLocation('CHASUS33XXX').kind, 'live');
});
t('branch XXX is head office, other codes are branches', () => {
  assert.equal(decodeBranch('CHASUS33XXX').kind, 'head-office');
  assert.equal(decodeBranch('DEUTDEFF500').kind, 'branch');
  assert.equal(decodeBranch('DEUTDEFF').kind, 'primary');
  assert.equal(decodeBranch('DEUTDEFF').code, null);
});
t('parseBic splits the four fields', () => {
  const p = parseBic('DEUTDEFF500');
  assert.equal(p.bankCode, 'DEUT');
  assert.equal(p.countryCode, 'DE');
  assert.equal(p.countryName, 'Germany');
  assert.equal(p.location.code, 'FF');
  assert.equal(p.branch.code, '500');
  assert.equal(parseBic('DEUTDEFF50'), null);
});

/* Normalization: lowercase, spaces and hyphens. */
t('lowercase is uppercased', () => {
  assert.equal(validateBic('deutdeff500').valid, true);
  assert.equal(validateBic('deutdeff500').cleaned, 'DEUTDEFF500');
});
t('spaces and hyphens are display only', () => {
  assert.equal(validateBic('DEUT DE FF500').valid, true);
  assert.equal(validateBic('DEUT-DEFF-500').valid, true);
  assert.equal(cleanBic('deut deff-500'), 'DEUTDEFF500');
});

/* Every failure mode, with the offending character and position. */
t('empty input', () => assert.equal(validateBic('').reason, 'empty'));
t('illegal character names the character and position', () => {
  const r = validateBic('DEUTDEFF50!');
  assert.equal(r.reason, 'illegal-character');
  assert.equal(r.offending.char, '!');
  assert.equal(r.offending.position, 11);
});
t('too short rejected', () => assert.equal(validateBic('DEUTDEF').reason, 'too-short'));
t('too long rejected', () => assert.equal(validateBic('DEUTDEFF5000').reason, 'too-long'));
t('9 and 10 characters are invalid lengths', () => {
  assert.equal(validateBic('DEUTDEFF5').reason, 'invalid-length');
  assert.equal(validateBic('DEUTDEFF50').reason, 'invalid-length');
});
t('digit in bank code names position 2', () => {
  const r = validateBic('D2UTDEFF500');
  assert.equal(r.reason, 'bad-bank-code');
  assert.equal(r.offending.char, '2');
  assert.equal(r.offending.position, 2);
});
t('digit in country code names position 5', () => {
  const r = validateBic('DEUT1EFF500');
  assert.equal(r.reason, 'bad-country-code');
  assert.equal(r.offending.char, '1');
  assert.equal(r.offending.position, 5);
});
t('unknown country code is rejected', () => {
  const r = validateBic('DEUTXXFF500');
  assert.equal(r.reason, 'unknown-country');
  assert.equal(r.countryCode, 'XX');
});
t('letter-only country check runs before unknown-country', () => {
  assert.equal(validateBic('DEUT1EFF500').reason, 'bad-country-code');
});

/* Samples and bulk. */
t('sample constants are valid', () => {
  for (const s of [SAMPLE_A, SAMPLE_B, SAMPLE_C]) {
    assert.equal(validateBic(s).valid, true, s);
  }
});
t('bulk validates each line', () => {
  const b = validateBulk(SAMPLE_BULK);
  assert.equal(b.total, 5);
  assert.equal(b.valid, 3);
  assert.equal(b.invalid, 2);
  assert.equal(b.results[3].reason, 'unknown-country');
  assert.equal(b.results[4].reason, 'invalid-length');
});
t('bulk caps at 100 lines', () => {
  const b = validateBulk(('DEUTDEFF500\n').repeat(150));
  assert.equal(b.total, 100);
});
t('bulk skips blank lines', () => {
  const b = validateBulk('\nDEUTDEFF500\n\nCHASUS33XXX\n');
  assert.equal(b.total, 2);
  assert.equal(b.valid, 2);
});

console.log('swift-bic-utils: ' + n + '/' + n + ' passed');
