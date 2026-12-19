import assert from 'node:assert/strict';
import {
  validateCuCarnet,
  parseCuCarnet,
  bulkValidateCuCarnet,
  centuryBaseYear,
  CU_FORMATS,
  SAMPLE_CU_CARNETS,
} from '/home/hatch/workspace/utility-hub/lib/cu-carnet-utils.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };
const NOW = new Date(2026, 11, 19);
const v = (s, lang = 'en') => validateCuCarnet(s, lang, NOW);

/* Valid 20th century sample */
t('XX sample valid', () => assert.equal(v('86120501247').status, 'valid'));
t('XX valid flag true', () => assert.equal(v('86120501247').valid, true));
t('XX birth date', () => assert.equal(v('86120501247').birthDate, '1986-12-05'));
t('XX age', () => assert.equal(v('86120501247').age, 40));
t('XX century digit', () => assert.equal(v('86120501247').centuryDigit, '0'));
t('XX century label', () => assert.ok(v('86120501247').centuryLabel.includes('20th')));
t('XX sequential', () => assert.equal(v('86120501247').sequential, '12'));
t('XX sex male even 4', () => assert.equal(v('86120501247').sex, 'male'));
t('XX control digit shown', () => assert.equal(v('86120501247').controlDigit, '7'));
t('XX note says not public', () => assert.ok(v('86120501247').notes.join(' ').includes('not public')));
t('XX canonical is digits', () => assert.equal(v('86120501247').canonical, '86120501247'));
t('separators spaces', () => assert.equal(v('861205 01247').status, 'valid'));
t('separators hyphens', () => assert.equal(v('861205-01247').status, 'valid'));
t('separators dots', () => assert.equal(v('861205.01247').status, 'valid'));
t('century digits 1-4 are 1900s', () => {
  for (const d of ['1', '2', '3', '4']) assert.equal(v('861205' + d + '1247').birthDate, '1986-12-05');
});

/* Valid 21st century */
t('XXI sample valid', () => assert.equal(v('15062063458').status, 'valid'));
t('XXI birth date', () => assert.equal(v('15062063458').birthDate, '2015-06-20'));
t('XXI age', () => assert.equal(v('15062063458').age, 11));
t('XXI sex female odd 5', () => assert.equal(v('15062063458').sex, 'female'));
t('XXI century label', () => assert.ok(v('15062063458').centuryLabel.includes('21st')));
t('century digits 7-8 are 2000s', () => {
  for (const d of ['7', '8']) assert.equal(v('150620' + d + '3458').birthDate, '2015-06-20');
});

/* 19th century warning tier */
t('XIX sample warning not invalid', () => assert.equal(v('99123191234').status, 'warning'));
t('XIX birth date', () => assert.equal(v('99123191234').birthDate, '1899-12-31'));
t('XIX age over 122', () => assert.ok(v('99123191234').age > 122));
t('XIX code implausible-age', () => assert.ok(v('99123191234').codes.includes('implausible-age')));
t('XIX valid flag false', () => assert.equal(v('99123191234').valid, false));
t('XIX sex female odd 3', () => assert.equal(v('99123191234').sex, 'female'));

/* Century digit 5 ambiguity */
t('digit5 warning', () => assert.equal(v('54031551246').status, 'warning'));
t('digit5 primary 1900s', () => assert.equal(v('54031551246').birthDate, '1954-03-15'));
t('digit5 alternative 2000s', () => assert.equal(v('54031551246').alternativeBirthDate, '2054-03-15'));
t('digit5 code', () => assert.ok(v('54031551246').codes.includes('century-digit-5-ambiguous')));
t('digit5 warning mentions alternative', () => assert.ok(v('54031551246').warnings.join(' ').includes('2054-03-15')));
t('digit5 past alternative still warns', () => {
  const r = v('10010151246');
  assert.equal(r.status, 'warning');
  assert.equal(r.birthDate, '1910-01-01');
  assert.equal(r.alternativeBirthDate, '2010-01-01');
});

/* Leap years by resolved year */
t('Feb 29 1900 invalid', () => assert.equal(v('00022901234').status, 'invalid'));
t('Feb 29 1900 code bad-date', () => assert.equal(v('00022901234').errorCode, 'bad-date'));
t('Feb 29 2000 valid', () => assert.equal(v('00022961234').status, 'valid'));
t('Feb 29 2000 birth date', () => assert.equal(v('00022961234').birthDate, '2000-02-29'));
t('Feb 29 1986 invalid', () => assert.equal(v('86022901247').status, 'invalid'));
t('Feb 29 1988 valid', () => assert.equal(v('88022901247').status, 'valid'));

/* Impossible dates */
t('Feb 30 invalid', () => assert.equal(v('86023001247').status, 'invalid'));
t('month 13 invalid', () => assert.equal(v('86130501247').status, 'invalid'));
t('month 00 invalid', () => assert.equal(v('86000501247').status, 'invalid'));
t('day 00 invalid', () => assert.equal(v('86120001247').status, 'invalid'));
t('April 31 invalid', () => assert.equal(v('86043101247').status, 'invalid'));

/* Future birth date */
t('future 2086 invalid', () => assert.equal(v('86120561247').status, 'invalid'));
t('future code', () => assert.equal(v('86120561247').errorCode, 'future-date'));
t('born today valid', () => assert.equal(v('26121961240').status, 'valid'));
t('born tomorrow invalid', () => assert.equal(v('26122061240').status, 'invalid'));

/* Sex parity */
t('sex digit 0 even male', () => assert.equal(v('86120501207').sex, 'male'));
t('sex digit 9 odd female', () => assert.equal(v('86120501297').sex, 'female'));
t('sex digit 8 even male', () => assert.equal(v('86120501287').sex, 'male'));
t('sex label ES female', () => assert.equal(v('15062063458', 'es').sexLabel, 'Femenino'));
t('sex label ES male', () => assert.equal(v('86120501247', 'es').sexLabel, 'Masculino'));

/* Length, letters, placeholder, empty */
t('10 digits invalid', () => assert.equal(v('8612050124').errorCode, 'bad-length'));
t('12 digits invalid', () => assert.equal(v('861205012470').errorCode, 'bad-length'));
t('letters invalid', () => assert.equal(v('8612050124A').errorCode, 'letters'));
t('placeholder invalid', () => assert.equal(v('11111111111').errorCode, 'placeholder'));
t('empty invalid', () => assert.equal(v('').errorCode, 'empty'));
t('null invalid', () => assert.equal(validateCuCarnet(null, 'en', NOW).errorCode, 'empty'));
t('ES bad length message', () => assert.ok(v('123', 'es').error.includes('11 dígitos')));

/* Helpers and samples */
t('centuryBaseYear 9', () => assert.equal(centuryBaseYear('9'), 1800));
t('centuryBaseYear 0', () => assert.equal(centuryBaseYear('0'), 1900));
t('centuryBaseYear 5', () => assert.equal(centuryBaseYear('5'), 1900));
t('centuryBaseYear 6', () => assert.equal(centuryBaseYear('6'), 2000));
t('parse alias', () => assert.equal(parseCuCarnet, validateCuCarnet));
t('samples are 4', () => assert.equal(SAMPLE_CU_CARNETS.length, 4));
t('sample verdicts', () => {
  assert.deepEqual(SAMPLE_CU_CARNETS.map((s) => v(s.value).status),
    ['valid', 'valid', 'warning', 'warning']);
});
t('formats have en and es', () => assert.ok(CU_FORMATS.every((f) => f.en && f.es && f.code)));

/* Bulk */
t('bulk counts', () => {
  const b = bulkValidateCuCarnet('86120501247\n15062063458\n54031551246\n123\n\n8612050124A', 'en', NOW);
  assert.equal(b.rows.length, 5);
  assert.equal(b.validCount, 2);
  assert.equal(b.warningCount, 1);
  assert.equal(b.invalidCount, 2);
  assert.equal(b.truncated, false);
});
t('bulk truncation at 100', () => {
  const b = bulkValidateCuCarnet(Array(105).fill('86120501247').join('\n'), 'en', NOW);
  assert.equal(b.rows.length, 100);
  assert.equal(b.truncated, true);
});
t('bulk empty', () => assert.equal(bulkValidateCuCarnet('', 'en', NOW).rows.length, 0));
t('bulk row keeps input', () => {
  assert.equal(bulkValidateCuCarnet('861205 01247', 'en', NOW).rows[0].input, '861205 01247');
});

console.log('cu-carnet utils tests passed:', n);
