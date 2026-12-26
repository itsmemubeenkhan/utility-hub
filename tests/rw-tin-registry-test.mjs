import assert from 'node:assert/strict';
import { getTool } from '/home/hatch/workspace/utility-hub/lib/tools.js';
import { getToolEs } from '/home/hatch/workspace/utility-hub/lib/tools.es.js';
import { TOOL_SLUG_ES } from '/home/hatch/workspace/utility-hub/lib/slug-map.js';
import { rwTinStats } from '/home/hatch/workspace/utility-hub/lib/calculations.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

const en = getTool('rwanda-tin-validator');
const es = getToolEs('validador-tin-ruanda');

t('EN entry loads', () => assert.ok(en));
t('ES entry loads', () => assert.ok(es));
t('EN calcKey', () => assert.equal(en.calcKey, 'rwTinStats'));
t('ES calcKey', () => assert.equal(es.calcKey, 'rwTinStats'));
t('EN calculate is rwTinStats', () => assert.equal(en.calculate, rwTinStats));
t('ES calculate is rwTinStats', () => assert.equal(es.calculate, rwTinStats));
t('customComponent', () => assert.equal(en.customComponent, 'rw-tin-validator'));
t('ES customComponent matches', () => assert.equal(es.customComponent, en.customComponent));
t('dispatch prefix', () => assert.ok(en.customComponent.startsWith('rw-tin-')));
t('no sibling prefix collision', () => {
  for (const p of ['zw-tin-', 'ng-tin-', 'za-sars-', 'ke-kra-', 'gh-ghana-', 'bo-ci-', 'cu-carnet-', 'hn-dni-', 'sv-dui-', 'cr-cedula-', 'pa-cedula-', 'ni-cedula-', 'do-rnc-', 'ruc-', 'barcode-', 'base64-']) {
    assert.ok(!en.customComponent.startsWith(p), p);
  }
});
t('slug map EN to ES', () => assert.equal(TOOL_SLUG_ES['rwanda-tin-validator'], 'validador-tin-ruanda'));
t('ES enSlug', () => assert.equal(es.enSlug, 'rwanda-tin-validator'));
t('category EN', () => assert.equal(en.category, 'Finance Tools'));
t('badge', () => assert.equal(en.badge, '01'));
t('lastReviewed', () => assert.equal(en.lastReviewed, '2026-12-26'));
t('ES lastReviewed', () => assert.equal(es.lastReviewed, '2026-12-26'));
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
  t(label + ' TIN sample in explainer', () => assert.ok(tool.explainer.includes('100123456')));
  t(label + ' RRA guide sample in explainer', () => assert.ok(tool.explainer.includes('100005050')));
  t(label + ' branch sample in explainer', () => assert.ok(tool.explainer.includes('100123456-00')));
  t(label + ' bhfId in explainer', () => assert.ok(tool.explainer.includes('bhfId')));
  t(label + ' unusual sample in explainer', () => assert.ok(tool.explainer.includes('200123456')));
  t(label + ' sequential sample in explainer', () => assert.ok(tool.explainer.includes('123456789')));
  t(label + ' placeholder sample in explainer', () => assert.ok(tool.explainer.includes('111111111')));
  t(label + ' EBM zero in explainer', () => assert.ok(tool.explainer.includes('000000000')));
  t(label + ' EBM nine in explainer', () => assert.ok(tool.explainer.includes('999999999')));
  t(label + ' official domain in explainer', () => assert.ok(tool.explainer.includes('etax.rra.gov.rw')));
  t(label + ' RDB in explainer', () => assert.ok(tool.explainer.includes('RDB')));
  t(label + ' law in explainer', () => assert.ok(tool.explainer.includes('020/2023')));
}

t('EN explainer honesty', () => {
  assert.ok(en.explainer.includes('right shape'));
  assert.ok(en.explainer.includes('never that it was issued, that it is registered or active, or that it belongs to the person presenting it'));
  assert.ok(en.explainer.includes('No check digit has been published'));
  assert.ok(en.explainer.includes('inomero iranga usora'));
  assert.ok(en.explainer.includes('no public search by TIN'));
  assert.ok(en.explainer.includes('Zimbabwe ZIMRA TIN Validator'));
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
  assert.ok(es.explainer.includes('inomero iranga usora'));
  assert.ok(es.explainer.includes('No hay búsqueda pública por TIN'));
  assert.ok(es.explainer.includes('Validador de TIN de ZIMRA de Zimbabue'));
  assert.ok(es.explainer.includes('Validador de TIN / Tax ID de Nigeria'));
  assert.ok(es.explainer.includes('Validador de Número Tributario SARS de Sudáfrica'));
  assert.ok(es.explainer.includes('Validador de PIN KRA de Kenia'));
  assert.ok(es.explainer.includes('Validador de PIN de Ghana Card'));
  assert.ok(es.explainer.includes('Validador de Código SWIFT'));
});
t('stats EN outputs', () => assert.equal(rwTinStats(null, 'en').outputs.length, 3));
t('stats ES note', () => assert.ok(rwTinStats(null, 'es').note.includes('nunca que haya sido emitido')));
t('stats no em-dash', () =>
  assert.ok(!/\u2014/.test(JSON.stringify(rwTinStats(null, 'en')) + JSON.stringify(rwTinStats(null, 'es')))));

console.log('rw-tin registry tests passed:', n);
console.log('EN explainer words:', en.explainer.split(/\s+/).filter(Boolean).length);
console.log('ES explainer words:', es.explainer.split(/\s+/).filter(Boolean).length);
