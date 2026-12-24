import assert from 'node:assert/strict';
import { getTool } from '/home/hatch/workspace/utility-hub/lib/tools.js';
import { getToolEs } from '/home/hatch/workspace/utility-hub/lib/tools.es.js';
import { TOOL_SLUG_ES } from '/home/hatch/workspace/utility-hub/lib/slug-map.js';
import { ngTinStats } from '/home/hatch/workspace/utility-hub/lib/calculations.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

const en = getTool('nigeria-tin-validator');
const es = getToolEs('validador-tin-nigeria');

t('EN entry loads', () => assert.ok(en));
t('ES entry loads', () => assert.ok(es));
t('EN calcKey', () => assert.equal(en.calcKey, 'ngTinStats'));
t('ES calcKey', () => assert.equal(es.calcKey, 'ngTinStats'));
t('EN calculate is ngTinStats', () => assert.equal(en.calculate, ngTinStats));
t('ES calculate is ngTinStats', () => assert.equal(es.calculate, ngTinStats));
t('customComponent', () => assert.equal(en.customComponent, 'ng-tin-validator'));
t('ES customComponent matches', () => assert.equal(es.customComponent, en.customComponent));
t('dispatch prefix', () => assert.ok(en.customComponent.startsWith('ng-tin-')));
t('no sibling prefix collision', () => {
  for (const p of ['za-sars-', 'ke-kra-', 'gh-ghana-', 'bo-ci-', 'cu-carnet-', 'hn-dni-', 'sv-dui-', 'cr-cedula-', 'pa-cedula-', 'ni-cedula-', 'do-rnc-', 'ruc-', 'barcode-', 'base64-']) {
    assert.ok(!en.customComponent.startsWith(p), p);
  }
});
t('slug map EN to ES', () => assert.equal(TOOL_SLUG_ES['nigeria-tin-validator'], 'validador-tin-nigeria'));
t('ES enSlug', () => assert.equal(es.enSlug, 'nigeria-tin-validator'));
t('category EN', () => assert.equal(en.category, 'Finance Tools'));
t('badge', () => assert.equal(en.badge, '01'));
t('lastReviewed', () => assert.equal(en.lastReviewed, '2026-12-24'));
t('ES lastReviewed', () => assert.equal(es.lastReviewed, '2026-12-24'));
t('inputs empty', () => assert.deepEqual(en.inputs, []));

for (const [label, tool] of [['EN', en], ['ES', es]]) {
  t(label + ' explainer 3 paragraphs', () => assert.equal(tool.explainer.split('\n\n').length, 3));
  t(label + ' FAQs are 6', () => assert.equal(tool.faqs.length, 6));
  t(label + ' explainer 480-500 words', () => {
    const words = tool.explainer.split(/\s+/).filter(Boolean).length;
    assert.ok(words >= 480 && words <= 500, 'got ' + words);
  });
  t(label + ' no literal backslash-n', () => assert.ok(!tool.explainer.includes('\\n')));
  t(label + ' FAQs no literal backslash-n', () =>
    assert.ok(!tool.faqs.some((f) => (f.q + f.a).includes('\\n'))));
  t(label + ' no em-dash', () =>
    assert.ok(!/\u2014/.test(tool.explainer + tool.metaTitle + tool.metaDescription + tool.tagline +
      tool.faqs.map((f) => f.q + f.a).join(''))));
  t(label + ' metaTitle <= 70', () => assert.ok(tool.metaTitle.length <= 70, tool.metaTitle));
  t(label + ' tax id sample in explainer', () => assert.ok(tool.explainer.includes('1122334455667')));
  t(label + ' sequential sample in explainer', () => assert.ok(tool.explainer.includes('1234567890123')));
  t(label + ' nin sample in explainer', () => assert.ok(tool.explainer.includes('11223344556')));
  t(label + ' legacy sample in explainer', () => assert.ok(tool.explainer.includes('1122334455')));
  t(label + ' CAC RC sample in explainer', () => assert.ok(tool.explainer.includes('RC1234567')));
  t(label + ' CAC BN sample in explainer', () => assert.ok(tool.explainer.includes('BN7654321')));
  t(label + ' CAC IT sample in explainer', () => assert.ok(tool.explainer.includes('IT1234567')));
  t(label + ' official portal in explainer', () => assert.ok(tool.explainer.includes('taxid.nrs.gov.ng')));
}

t('EN explainer honesty', () => {
  assert.ok(en.explainer.includes('right shape'));
  assert.ok(en.explainer.includes('never that it was issued, that it is active, or that it belongs to the person presenting it'));
  assert.ok(en.explainer.includes('No check digit has been published'));
  assert.ok(en.explainer.includes('taxid.jrb.gov.ng'));
  assert.ok(en.explainer.includes('Individual tab'));
  assert.ok(en.explainer.includes('Corporate tab'));
  assert.ok(en.explainer.includes('Never type a NIN on a lookalike site'));
  assert.ok(en.explainer.includes('South Africa SARS Tax Number Validator'));
  assert.ok(en.explainer.includes('Kenya KRA PIN Validator'));
  assert.ok(en.explainer.includes('Ghana Card PIN Validator'));
  assert.ok(en.explainer.includes('SWIFT BIC Code Validator'));
});
t('ES explainer honesty', () => {
  assert.ok(es.explainer.includes('forma correcta'));
  assert.ok(es.explainer.includes('nunca que haya sido emitido'));
  assert.ok(es.explainer.includes('No se ha publicado dígito de control'));
  assert.ok(es.explainer.includes('taxid.jrb.gov.ng'));
  assert.ok(es.explainer.includes('pestaña Individual'));
  assert.ok(es.explainer.includes('pestaña Corporate'));
  assert.ok(es.explainer.includes('Nunca escribas un NIN en un sitio imitador'));
  assert.ok(es.explainer.includes('Validador de Número Tributario SARS de Sudáfrica'));
  assert.ok(es.explainer.includes('Validador de PIN KRA de Kenia'));
  assert.ok(es.explainer.includes('Validador de PIN de Ghana Card'));
  assert.ok(es.explainer.includes('Validador de Código SWIFT'));
});
t('stats EN outputs', () => assert.equal(ngTinStats(null, 'en').outputs.length, 3));
t('stats ES note', () => assert.ok(ngTinStats(null, 'es').note.includes('nunca que haya sido emitido')));
t('stats no em-dash', () =>
  assert.ok(!/\u2014/.test(JSON.stringify(ngTinStats(null, 'en')) + JSON.stringify(ngTinStats(null, 'es')))));

console.log('ng-tin registry tests passed:', n);
console.log('EN explainer words:', en.explainer.split(/\s+/).filter(Boolean).length);
console.log('ES explainer words:', es.explainer.split(/\s+/).filter(Boolean).length);
