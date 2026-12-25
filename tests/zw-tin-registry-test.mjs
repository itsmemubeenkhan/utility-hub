import assert from 'node:assert/strict';
import { getTool } from '/home/hatch/workspace/utility-hub/lib/tools.js';
import { getToolEs } from '/home/hatch/workspace/utility-hub/lib/tools.es.js';
import { TOOL_SLUG_ES } from '/home/hatch/workspace/utility-hub/lib/slug-map.js';
import { zwTinStats } from '/home/hatch/workspace/utility-hub/lib/calculations.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

const en = getTool('zimbabwe-tin-validator');
const es = getToolEs('validador-tin-zimbabue');

t('EN entry loads', () => assert.ok(en));
t('ES entry loads', () => assert.ok(es));
t('EN calcKey', () => assert.equal(en.calcKey, 'zwTinStats'));
t('ES calcKey', () => assert.equal(es.calcKey, 'zwTinStats'));
t('EN calculate is zwTinStats', () => assert.equal(en.calculate, zwTinStats));
t('ES calculate is zwTinStats', () => assert.equal(es.calculate, zwTinStats));
t('customComponent', () => assert.equal(en.customComponent, 'zw-tin-validator'));
t('ES customComponent matches', () => assert.equal(es.customComponent, en.customComponent));
t('dispatch prefix', () => assert.ok(en.customComponent.startsWith('zw-tin-')));
t('no sibling prefix collision', () => {
  for (const p of ['ng-tin-', 'za-sars-', 'ke-kra-', 'gh-ghana-', 'bo-ci-', 'cu-carnet-', 'hn-dni-', 'sv-dui-', 'cr-cedula-', 'pa-cedula-', 'ni-cedula-', 'do-rnc-', 'ruc-', 'barcode-', 'base64-']) {
    assert.ok(!en.customComponent.startsWith(p), p);
  }
});
t('slug map EN to ES', () => assert.equal(TOOL_SLUG_ES['zimbabwe-tin-validator'], 'validador-tin-zimbabue'));
t('ES enSlug', () => assert.equal(es.enSlug, 'zimbabwe-tin-validator'));
t('category EN', () => assert.equal(en.category, 'Finance Tools'));
t('badge', () => assert.equal(en.badge, '01'));
t('lastReviewed', () => assert.equal(en.lastReviewed, '2026-12-25'));
t('ES lastReviewed', () => assert.equal(es.lastReviewed, '2026-12-25'));
t('inputs empty', () => assert.deepEqual(en.inputs, []));

for (const [label, tool] of [['EN', en], ['ES', es]]) {
  t(label + ' explainer 3 paragraphs', () => assert.equal(tool.explainer.split('\n\n').length, 3));
  t(label + ' FAQs are 6', () => assert.equal(tool.faqs.length, 6));
  t(label + ' explainer 485-495 words', () => {
    const words = tool.explainer.split(/\s+/).filter(Boolean).length;
    assert.ok(words >= 485 && words <= 495, 'got ' + words);
  });
  t(label + ' no literal backslash-n', () => assert.ok(!tool.explainer.includes('\\n')));
  t(label + ' FAQs no literal backslash-n', () =>
    assert.ok(!tool.faqs.some((f) => (f.q + f.a).includes('\\n'))));
  t(label + ' no em-dash', () =>
    assert.ok(!/\u2014/.test(tool.explainer + tool.metaTitle + tool.metaDescription + tool.tagline +
      tool.faqs.map((f) => f.q + f.a).join(''))));
  t(label + ' metaTitle <= 70', () => assert.ok(tool.metaTitle.length <= 70, tool.metaTitle));
  t(label + ' individual sample in explainer', () => assert.ok(tool.explainer.includes('1012345678')));
  t(label + ' organisation sample in explainer', () => assert.ok(tool.explainer.includes('2012345678')));
  t(label + ' BP sample in explainer', () => assert.ok(tool.explainer.includes('200123456')));
  t(label + ' BP claim sample in explainer', () => assert.ok(tool.explainer.includes('0200123456')));
  t(label + ' unusual sample in explainer', () => assert.ok(tool.explainer.includes('3012345678')));
  t(label + ' sequential sample in explainer', () => assert.ok(tool.explainer.includes('1234567890')));
  t(label + ' placeholder sample in explainer', () => assert.ok(tool.explainer.includes('1111111111')));
  t(label + ' official portal in explainer', () => assert.ok(tool.explainer.includes('mytaxselfservice.zimra.co.zw')));
  t(label + ' ITF263 in explainer', () => assert.ok(tool.explainer.includes('ITF263')));
  t(label + ' FDMS in explainer', () => assert.ok(tool.explainer.includes('FDMS')));
}

t('EN explainer honesty', () => {
  assert.ok(en.explainer.includes('right shape'));
  assert.ok(en.explainer.includes('never that it was issued, that it is registered or active, or that it belongs to the person presenting it'));
  assert.ok(en.explainer.includes('No check digit has been published'));
  assert.ok(en.explainer.includes('12 October 2023'));
  assert.ok(en.explainer.includes('no public TIN directory'));
  assert.ok(en.explainer.includes('Nigeria TIN / Tax ID Validator'));
  assert.ok(en.explainer.includes('South Africa SARS Tax Number Validator'));
  assert.ok(en.explainer.includes('Kenya KRA PIN Validator'));
  assert.ok(en.explainer.includes('Ghana Card PIN Validator'));
  assert.ok(en.explainer.includes('SWIFT BIC Code Validator'));
});
t('ES explainer honesty', () => {
  assert.ok(es.explainer.includes('forma correcta'));
  assert.ok(es.explainer.includes('nunca que haya sido emitido'));
  assert.ok(es.explainer.includes('No se ha publicado dígito de control'));
  assert.ok(es.explainer.includes('12 de octubre de 2023'));
  assert.ok(es.explainer.includes('no publica un directorio público de TIN'));
  assert.ok(es.explainer.includes('Validador de TIN / Tax ID de Nigeria'));
  assert.ok(es.explainer.includes('Validador de Número Tributario SARS de Sudáfrica'));
  assert.ok(es.explainer.includes('Validador de PIN KRA de Kenia'));
  assert.ok(es.explainer.includes('Validador de PIN de Ghana Card'));
  assert.ok(es.explainer.includes('Validador de Código SWIFT'));
});
t('stats EN outputs', () => assert.equal(zwTinStats(null, 'en').outputs.length, 3));
t('stats ES note', () => assert.ok(zwTinStats(null, 'es').note.includes('nunca que haya sido emitido')));
t('stats no em-dash', () =>
  assert.ok(!/\u2014/.test(JSON.stringify(zwTinStats(null, 'en')) + JSON.stringify(zwTinStats(null, 'es')))));

console.log('zw-tin registry tests passed:', n);
console.log('EN explainer words:', en.explainer.split(/\s+/).filter(Boolean).length);
console.log('ES explainer words:', es.explainer.split(/\s+/).filter(Boolean).length);
