import assert from 'node:assert/strict';
import { getTool } from '/home/hatch/workspace/utility-hub/lib/tools.js';
import { getToolEs } from '/home/hatch/workspace/utility-hub/lib/tools.es.js';
import { TOOL_SLUG_ES } from '/home/hatch/workspace/utility-hub/lib/slug-map.js';
import { cuCarnetStats } from '/home/hatch/workspace/utility-hub/lib/calculations.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

const en = getTool('cuba-carnet-validator');
const es = getToolEs('validador-de-carnet-de-identidad-cuba');

t('EN entry loads', () => assert.ok(en));
t('ES entry loads', () => assert.ok(es));
t('EN calcKey', () => assert.equal(en.calcKey, 'cuCarnetStats'));
t('ES calcKey', () => assert.equal(es.calcKey, 'cuCarnetStats'));
t('EN calculate is cuCarnetStats', () => assert.equal(en.calculate, cuCarnetStats));
t('ES calculate is cuCarnetStats', () => assert.equal(es.calculate, cuCarnetStats));
t('customComponent', () => assert.equal(en.customComponent, 'cu-carnet-validator'));
t('ES customComponent matches', () => assert.equal(es.customComponent, en.customComponent));
t('dispatch prefix', () => assert.ok(en.customComponent.startsWith('cu-carnet-')));
t('no sibling prefix collision', () => {
  for (const p of ['hn-dni-', 'sv-dui-', 'cr-cedula-', 'pa-cedula-', 'ni-cedula-', 'do-rnc-', 'ruc-']) {
    assert.ok(!en.customComponent.startsWith(p), p);
  }
});
t('slug map EN to ES', () => assert.equal(TOOL_SLUG_ES['cuba-carnet-validator'], 'validador-de-carnet-de-identidad-cuba'));
t('ES enSlug', () => assert.equal(es.enSlug, 'cuba-carnet-validator'));
t('category EN', () => assert.equal(en.category, 'Finance Tools'));
t('badge', () => assert.equal(en.badge, '01'));
t('lastReviewed', () => assert.equal(en.lastReviewed, '2026-12-19'));
t('ES lastReviewed', () => assert.equal(es.lastReviewed, '2026-12-19'));
t('inputs empty', () => assert.deepEqual(en.inputs, []));

for (const [label, tool] of [['EN', en], ['ES', es]]) {
  t(label + ' explainer 3 paragraphs', () => assert.equal(tool.explainer.split('\n\n').length, 3));
  t(label + ' FAQs are 6', () => assert.equal(tool.faqs.length, 6));
  t(label + ' explainer 480-497 words', () => {
    const words = tool.explainer.split(/\s+/).filter(Boolean).length;
    assert.ok(words >= 480 && words <= 497, 'got ' + words);
  });
  t(label + ' no literal backslash-n', () => assert.ok(!tool.explainer.includes('\\n')));
  t(label + ' FAQs no literal backslash-n', () =>
    assert.ok(!tool.faqs.some((f) => (f.q + f.a).includes('\\n'))));
  t(label + ' no em-dash', () =>
    assert.ok(!/\u2014/.test(tool.explainer + tool.metaTitle + tool.metaDescription + tool.tagline +
      tool.faqs.map((f) => f.q + f.a).join(''))));
  t(label + ' metaTitle <= 70', () => assert.ok(tool.metaTitle.length <= 70, tool.metaTitle));
  t(label + ' sample in explainer', () => assert.ok(tool.explainer.includes('86120501247')));
  t(label + ' digit5 sample in explainer', () => assert.ok(tool.explainer.includes('54031551246')));
}

t('EN explainer honesty', () => {
  assert.ok(en.explainer.includes('algorithm is not public'));
  assert.ok(en.explainer.includes('format and structure check only'));
  assert.ok(en.explainer.includes('never that the document exists, is registered, or belongs to a holder'));
  assert.ok(en.explainer.includes('Cubadebate'));
  assert.ok(en.explainer.includes('29 February 1900 fails'));
  assert.ok(en.explainer.includes('Honduras DNI Validator'));
  assert.ok(en.explainer.includes('Dominican RNC Validator'));
});
t('ES explainer honesty', () => {
  assert.ok(es.explainer.includes('no es público'));
  assert.ok(es.explainer.includes('solo formato y estructura'));
  assert.ok(es.explainer.includes('nunca que el documento exista, esté registrado, ni que pertenezca a un titular'));
  assert.ok(es.explainer.includes('Cubadebate'));
  assert.ok(es.explainer.includes('Validador de DNI de Honduras'));
  assert.ok(es.explainer.includes('Validador de RNC Dominicano'));
});
t('stats EN outputs', () => assert.equal(cuCarnetStats(null, 'en').outputs.length, 3));
t('stats ES note', () => assert.ok(cuCarnetStats(null, 'es').note.includes('no es público')));
t('stats no em-dash', () =>
  assert.ok(!/\u2014/.test(JSON.stringify(cuCarnetStats(null, 'en')) + JSON.stringify(cuCarnetStats(null, 'es')))));

console.log('cu-carnet registry tests passed:', n);
console.log('EN explainer words:', en.explainer.split(/\s+/).filter(Boolean).length);
console.log('ES explainer words:', es.explainer.split(/\s+/).filter(Boolean).length);
