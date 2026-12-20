import assert from 'node:assert/strict';
import { getTool } from '/home/hatch/workspace/utility-hub/lib/tools.js';
import { getToolEs } from '/home/hatch/workspace/utility-hub/lib/tools.es.js';
import { TOOL_SLUG_ES } from '/home/hatch/workspace/utility-hub/lib/slug-map.js';
import { boCiStats } from '/home/hatch/workspace/utility-hub/lib/calculations.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

const en = getTool('bolivia-ci-validator');
const es = getToolEs('validador-de-ci-bolivia');

t('EN entry loads', () => assert.ok(en));
t('ES entry loads', () => assert.ok(es));
t('EN calcKey', () => assert.equal(en.calcKey, 'boCiStats'));
t('ES calcKey', () => assert.equal(es.calcKey, 'boCiStats'));
t('EN calculate is boCiStats', () => assert.equal(en.calculate, boCiStats));
t('ES calculate is boCiStats', () => assert.equal(es.calculate, boCiStats));
t('customComponent', () => assert.equal(en.customComponent, 'bo-ci-validator'));
t('ES customComponent matches', () => assert.equal(es.customComponent, en.customComponent));
t('dispatch prefix', () => assert.ok(en.customComponent.startsWith('bo-ci-')));
t('no sibling prefix collision', () => {
  for (const p of ['cu-carnet-', 'hn-dni-', 'sv-dui-', 'cr-cedula-', 'pa-cedula-', 'ni-cedula-', 'do-rnc-', 'ruc-', 'barcode-', 'base64-']) {
    assert.ok(!en.customComponent.startsWith(p), p);
  }
});
t('slug map EN to ES', () => assert.equal(TOOL_SLUG_ES['bolivia-ci-validator'], 'validador-de-ci-bolivia'));
t('ES enSlug', () => assert.equal(es.enSlug, 'bolivia-ci-validator'));
t('category EN', () => assert.equal(en.category, 'Finance Tools'));
t('badge', () => assert.equal(en.badge, '01'));
t('lastReviewed', () => assert.equal(en.lastReviewed, '2026-12-20'));
t('ES lastReviewed', () => assert.equal(es.lastReviewed, '2026-12-20'));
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
  t(label + ' plain sample in explainer', () => assert.ok(tool.explainer.includes('1234567')));
  t(label + ' complemento sample in explainer', () => assert.ok(tool.explainer.includes('2601642-1K')));
  t(label + ' extension sample in explainer', () => assert.ok(tool.explainer.includes('8472910-1B SC')));
  t(label + ' CIE sample in explainer', () => assert.ok(tool.explainer.includes('E-1234567')));
}

t('EN explainer honesty', () => {
  assert.ok(en.explainer.includes('no public check digit'));
  assert.ok(en.explainer.includes('format and structure check only'));
  assert.ok(en.explainer.includes('never that the document exists or belongs to someone'));
  assert.ok(en.explainer.includes('SEGIP registry is the real check'));
  assert.ok(en.explainer.includes('encodes no birth date and no sex'));
  assert.ok(en.explainer.includes('Cuba Carnet Validator'));
  assert.ok(en.explainer.includes('Dominican RNC Validator'));
});
t('ES explainer honesty', () => {
  assert.ok(es.explainer.includes('No hay dígito verificador público'));
  assert.ok(es.explainer.includes('solo formato y estructura'));
  assert.ok(es.explainer.includes('nunca que el documento exista ni que pertenezca a alguien'));
  assert.ok(es.explainer.includes('registro del SEGIP es la comprobación real'));
  assert.ok(es.explainer.includes('no codifica fecha de nacimiento ni sexo'));
  assert.ok(es.explainer.includes('Validador de Carné de Cuba'));
  assert.ok(es.explainer.includes('Validador de RNC Dominicano'));
});
t('stats EN outputs', () => assert.equal(boCiStats(null, 'en').outputs.length, 3));
t('stats ES note', () => assert.ok(boCiStats(null, 'es').note.includes('No hay dígito verificador público')));
t('stats no em-dash', () =>
  assert.ok(!/\u2014/.test(JSON.stringify(boCiStats(null, 'en')) + JSON.stringify(boCiStats(null, 'es')))));

console.log('bo-ci registry tests passed:', n);
console.log('EN explainer words:', en.explainer.split(/\s+/).filter(Boolean).length);
console.log('ES explainer words:', es.explainer.split(/\s+/).filter(Boolean).length);
