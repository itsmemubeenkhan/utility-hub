import assert from 'node:assert/strict';
import { getTool } from '/home/hatch/workspace/utility-hub/lib/tools.js';
import { getToolEs } from '/home/hatch/workspace/utility-hub/lib/tools.es.js';
import { TOOL_SLUG_ES } from '/home/hatch/workspace/utility-hub/lib/slug-map.js';
import { muTanStats } from '/home/hatch/workspace/utility-hub/lib/calculations.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

const en = getTool('mauritius-tan-validator');
const es = getToolEs('validador-tan-mauricio');

t('EN entry loads', () => assert.ok(en));
t('ES entry loads', () => assert.ok(es));
t('EN calcKey', () => assert.equal(en.calcKey, 'muTanStats'));
t('ES calcKey', () => assert.equal(es.calcKey, 'muTanStats'));
t('EN calculate is muTanStats', () => assert.equal(en.calculate, muTanStats));
t('ES calculate is muTanStats', () => assert.equal(es.calculate, muTanStats));
t('customComponent', () => assert.equal(en.customComponent, 'mu-tan-validator'));
t('ES customComponent matches', () => assert.equal(es.customComponent, en.customComponent));
t('dispatch prefix', () => assert.ok(en.customComponent.startsWith('mu-tan-')));
t('no sibling prefix collision', () => {
  for (const p of ['mz-nuit-', 'bw-tin-', 'rw-tin-', 'zw-tin-', 'ng-tin-', 'za-sars-', 'ke-kra-', 'gh-ghana-', 'gt-nit-', 'bo-ci-', 'cu-carnet-', 'hn-dni-', 'sv-dui-', 'cr-cedula-', 'pa-cedula-', 'ni-cedula-', 'do-rnc-', 'ruc-', 'barcode-', 'base64-']) {
    assert.ok(!en.customComponent.startsWith(p), p);
  }
});
t('slug map EN to ES', () => assert.equal(TOOL_SLUG_ES['mauritius-tan-validator'], 'validador-tan-mauricio'));
t('ES enSlug', () => assert.equal(es.enSlug, 'mauritius-tan-validator'));
t('category EN', () => assert.equal(en.category, 'Finance Tools'));
t('badge', () => assert.equal(en.badge, '01'));
t('lastReviewed', () => assert.equal(en.lastReviewed, '2026-12-29'));
t('ES lastReviewed', () => assert.equal(es.lastReviewed, '2026-12-29'));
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
  for (const sample of ['13579246', '52468137', '71357924', '84628135', '24681357', '35792468', '43579246', 'C24681357']) {
    t(label + ' sample in explainer ' + sample, () => assert.ok(tool.explainer.includes(sample)));
  }
  t(label + ' full name in explainer', () =>
    assert.ok(tool.explainer.includes('Tax Account Number')));
  t(label + ' MRA in explainer', () =>
    assert.ok(tool.explainer.includes('Mauritius Revenue Authority')));
  t(label + ' Income Tax Act in explainer', () =>
    assert.ok(tool.explainer.includes('Income Tax Act 1995')));
  t(label + ' BRN in explainer', () => assert.ok(tool.explainer.includes('BRN')));
  t(label + ' NID/NIC in explainer', () => assert.ok(tool.explainer.includes('NID/NIC')));
  t(label + ' VAT list in explainer', () =>
    assert.ok(tool.explainer.includes('VAT Registered Persons') || tool.explainer.includes('registrados en VAT')));
}

t('EN explainer honesty', () => {
  assert.ok(en.explainer.includes('format-only check'));
  assert.ok(en.explainer.includes('never that the TAN was issued, that it is registered, or that it belongs to the person presenting it'));
  assert.ok(en.explainer.includes('no check digit is published'));
  assert.ok(en.explainer.includes('OECD Mauritius TIN sheet'));
  assert.ok(en.explainer.includes('no public online TAN verification tool'));
  assert.ok(en.explainer.includes('VAT Registration Number is the same as the TAN'));
  assert.ok(en.explainer.includes('Mozambique NUIT Validator'));
  assert.ok(en.explainer.includes('Botswana BURS TIN Validator'));
  assert.ok(en.explainer.includes('Rwanda RRA TIN Validator'));
  assert.ok(en.explainer.includes('South Africa SARS Tax Number Validator'));
  assert.ok(en.explainer.includes('Kenya KRA PIN Validator'));
  assert.ok(en.explainer.includes('SWIFT BIC Code Validator'));
});
t('ES explainer honesty', () => {
  assert.ok(es.explainer.includes('nunca que el TAN haya sido emitido'));
  assert.ok(es.explainer.includes('No hay dígito de control publicado'));
  assert.ok(es.explainer.includes('ficha TIN de Mauricio de la OCDE'));
  assert.ok(es.explainer.includes('no ofrece una herramienta pública en línea de verificación del TAN'));
  assert.ok(es.explainer.includes('número VAT es el mismo que el TAN'));
  assert.ok(es.explainer.includes('Validador de NUIT de Mozambique'));
  assert.ok(es.explainer.includes('Validador de TIN de BURS de Botsuana'));
  assert.ok(es.explainer.includes('Validador de TIN de la RRA de Ruanda'));
  assert.ok(es.explainer.includes('Validador de Número Tributario SARS de Sudáfrica'));
  assert.ok(es.explainer.includes('Validador de PIN KRA de Kenia'));
  assert.ok(es.explainer.includes('Validador de Código SWIFT'));
});
t('stats EN outputs', () => assert.equal(muTanStats(null, 'en').outputs.length, 3));
t('stats ES note', () => assert.ok(muTanStats(null, 'es').note.includes('nunca prueba que el número haya sido emitido')));
t('stats no em-dash', () =>
  assert.ok(!/\u2014/.test(JSON.stringify(muTanStats(null, 'en')) + JSON.stringify(muTanStats(null, 'es')))));

console.log('mu-tan registry tests passed:', n);
console.log('EN explainer words:', en.explainer.split(/\s+/).filter(Boolean).length);
console.log('ES explainer words:', es.explainer.split(/\s+/).filter(Boolean).length);
