import assert from 'node:assert/strict';
import { getTool } from '/home/hatch/workspace/utility-hub/lib/tools.js';
import { getToolEs } from '/home/hatch/workspace/utility-hub/lib/tools.es.js';
import { TOOL_SLUG_ES } from '/home/hatch/workspace/utility-hub/lib/slug-map.js';
import { keKraStats } from '/home/hatch/workspace/utility-hub/lib/calculations.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

const en = getTool('kenya-kra-pin-validator');
const es = getToolEs('validador-pin-kra-kenia');

t('EN entry loads', () => assert.ok(en));
t('ES entry loads', () => assert.ok(es));
t('EN calcKey', () => assert.equal(en.calcKey, 'keKraStats'));
t('ES calcKey', () => assert.equal(es.calcKey, 'keKraStats'));
t('EN calculate is keKraStats', () => assert.equal(en.calculate, keKraStats));
t('ES calculate is keKraStats', () => assert.equal(es.calculate, keKraStats));
t('customComponent', () => assert.equal(en.customComponent, 'ke-kra-validator'));
t('ES customComponent matches', () => assert.equal(es.customComponent, en.customComponent));
t('dispatch prefix', () => assert.ok(en.customComponent.startsWith('ke-kra-')));
t('no sibling prefix collision', () => {
  for (const p of ['gh-ghana-', 'bo-ci-', 'cu-carnet-', 'hn-dni-', 'sv-dui-', 'cr-cedula-', 'pa-cedula-', 'ni-cedula-', 'do-rnc-', 'ruc-', 'barcode-', 'base64-']) {
    assert.ok(!en.customComponent.startsWith(p), p);
  }
});
t('slug map EN to ES', () => assert.equal(TOOL_SLUG_ES['kenya-kra-pin-validator'], 'validador-pin-kra-kenia'));
t('ES enSlug', () => assert.equal(es.enSlug, 'kenya-kra-pin-validator'));
t('category EN', () => assert.equal(en.category, 'Finance Tools'));
t('badge', () => assert.equal(en.badge, '01'));
t('lastReviewed', () => assert.equal(en.lastReviewed, '2026-12-22'));
t('ES lastReviewed', () => assert.equal(es.lastReviewed, '2026-12-22'));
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
  t(label + ' individual sample in explainer', () => assert.ok(tool.explainer.includes('A123456789Z')));
  t(label + ' non-individual sample in explainer', () => assert.ok(tool.explainer.includes('P123456789Z')));
  t(label + ' wrong first sample in explainer', () => assert.ok(tool.explainer.includes('X12345678')));
  t(label + ' too long sample in explainer', () => assert.ok(tool.explainer.includes('P12345678912')));
  t(label + ' digit end sample in explainer', () => assert.ok(tool.explainer.includes('A1234567890')));
}

t('EN explainer honesty', () => {
  assert.ok(en.explainer.includes('KRA publishes no check-character algorithm'));
  assert.ok(en.explainer.includes('format and structure check only'));
  assert.ok(en.explainer.includes('never that KRA issued the number, that it is active, or that it belongs to the person presenting it'));
  assert.ok(en.explainer.includes('KRA iTax PIN Checker at itax.kra.go.ke'));
  assert.ok(en.explainer.includes('no separate business PIN'));
  assert.ok(en.explainer.includes('not a Tax Compliance Certificate'));
  assert.ok(en.explainer.includes('Ghana Card PIN Validator'));
  assert.ok(en.explainer.includes('SWIFT BIC Code Validator'));
});
t('ES explainer honesty', () => {
  assert.ok(es.explainer.includes('no publica ningún algoritmo de carácter de control'));
  assert.ok(es.explainer.includes('solo formato y estructura'));
  assert.ok(es.explainer.includes('nunca que la KRA haya emitido el número'));
  assert.ok(es.explainer.includes('PIN Checker de KRA iTax en itax.kra.go.ke'));
  assert.ok(es.explainer.includes('sin PIN de negocio separado'));
  assert.ok(es.explainer.includes('no es un Tax Compliance Certificate'));
  assert.ok(es.explainer.includes('Validador de PIN de Ghana Card'));
  assert.ok(es.explainer.includes('Validador de Código SWIFT'));
});
t('stats EN outputs', () => assert.equal(keKraStats(null, 'en').outputs.length, 3));
t('stats ES note', () => assert.ok(keKraStats(null, 'es').note.includes('no publica ningún algoritmo')));
t('stats no em-dash', () =>
  assert.ok(!/\u2014/.test(JSON.stringify(keKraStats(null, 'en')) + JSON.stringify(keKraStats(null, 'es')))));

console.log('ke-kra registry tests passed:', n);
console.log('EN explainer words:', en.explainer.split(/\s+/).filter(Boolean).length);
console.log('ES explainer words:', es.explainer.split(/\s+/).filter(Boolean).length);
