import assert from 'node:assert/strict';
import { getTool } from '/home/hatch/workspace/utility-hub/lib/tools.js';
import { getToolEs } from '/home/hatch/workspace/utility-hub/lib/tools.es.js';
import { TOOL_SLUG_ES } from '/home/hatch/workspace/utility-hub/lib/slug-map.js';
import { ghGhanaStats } from '/home/hatch/workspace/utility-hub/lib/calculations.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

const en = getTool('ghana-card-pin-validator');
const es = getToolEs('validador-de-ghana-card-pin');

t('EN entry loads', () => assert.ok(en));
t('ES entry loads', () => assert.ok(es));
t('EN calcKey', () => assert.equal(en.calcKey, 'ghGhanaStats'));
t('ES calcKey', () => assert.equal(es.calcKey, 'ghGhanaStats'));
t('EN calculate is ghGhanaStats', () => assert.equal(en.calculate, ghGhanaStats));
t('ES calculate is ghGhanaStats', () => assert.equal(es.calculate, ghGhanaStats));
t('customComponent', () => assert.equal(en.customComponent, 'gh-ghana-validator'));
t('ES customComponent matches', () => assert.equal(es.customComponent, en.customComponent));
t('dispatch prefix', () => assert.ok(en.customComponent.startsWith('gh-ghana-')));
t('no sibling prefix collision', () => {
  for (const p of ['bo-ci-', 'cu-carnet-', 'hn-dni-', 'sv-dui-', 'cr-cedula-', 'pa-cedula-', 'ni-cedula-', 'do-rnc-', 'ruc-', 'barcode-', 'base64-']) {
    assert.ok(!en.customComponent.startsWith(p), p);
  }
});
t('slug map EN to ES', () => assert.equal(TOOL_SLUG_ES['ghana-card-pin-validator'], 'validador-de-ghana-card-pin'));
t('ES enSlug', () => assert.equal(es.enSlug, 'ghana-card-pin-validator'));
t('category EN', () => assert.equal(en.category, 'Finance Tools'));
t('badge', () => assert.equal(en.badge, '01'));
t('lastReviewed', () => assert.equal(en.lastReviewed, '2026-12-21'));
t('ES lastReviewed', () => assert.equal(es.lastReviewed, '2026-12-21'));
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
  t(label + ' citizen sample in explainer', () => assert.ok(tool.explainer.includes('GHA-123456789-1')));
  t(label + ' non-citizen sample in explainer', () => assert.ok(tool.explainer.includes('NGA-123456789-1')));
  t(label + ' org sample in explainer', () => assert.ok(tool.explainer.includes('C0001234560')));
  t(label + ' old TIN sample in explainer', () => assert.ok(tool.explainer.includes('P0012345678')));
  t(label + ' invalid sample in explainer', () => assert.ok(tool.explainer.includes('GHA-12345-1')));
}

t('EN explainer honesty', () => {
  assert.ok(en.explainer.includes('algorithm is not published by the GRA or the NIA'));
  assert.ok(en.explainer.includes('format and structure check only'));
  assert.ok(en.explainer.includes('never that the number was issued, is active, or is registered to anyone'));
  assert.ok(en.explainer.includes('GRA Verify TIN tool'));
  assert.ok(en.explainer.includes('Since 1 April 2021'));
  assert.ok(en.explainer.includes('since 1 January 2022'));
  assert.ok(en.explainer.includes('Bolivia CI Validator'));
  assert.ok(en.explainer.includes('SWIFT BIC Code Validator'));
});
t('ES explainer honesty', () => {
  assert.ok(es.explainer.includes('no lo publican ni la GRA ni la NIA'));
  assert.ok(es.explainer.includes('solo formato y estructura'));
  assert.ok(es.explainer.includes('nunca que el número haya sido emitido'));
  assert.ok(es.explainer.includes('Verify TIN de la GRA'));
  assert.ok(es.explainer.includes('1 de abril de 2021'));
  assert.ok(es.explainer.includes('1 de enero de 2022'));
  assert.ok(es.explainer.includes('Validador de CI de Bolivia'));
  assert.ok(es.explainer.includes('Validador de Código SWIFT'));
});
t('stats EN outputs', () => assert.equal(ghGhanaStats(null, 'en').outputs.length, 3));
t('stats ES note', () => assert.ok(ghGhanaStats(null, 'es').note.includes('no lo publican ni la GRA ni la NIA')));
t('stats no em-dash', () =>
  assert.ok(!/\u2014/.test(JSON.stringify(ghGhanaStats(null, 'en')) + JSON.stringify(ghGhanaStats(null, 'es')))));

console.log('gh-ghana registry tests passed:', n);
console.log('EN explainer words:', en.explainer.split(/\s+/).filter(Boolean).length);
console.log('ES explainer words:', es.explainer.split(/\s+/).filter(Boolean).length);
