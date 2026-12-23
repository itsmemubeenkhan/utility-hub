import assert from 'node:assert/strict';
import { getTool } from '/home/hatch/workspace/utility-hub/lib/tools.js';
import { getToolEs } from '/home/hatch/workspace/utility-hub/lib/tools.es.js';
import { TOOL_SLUG_ES } from '/home/hatch/workspace/utility-hub/lib/slug-map.js';
import { zaSarsStats } from '/home/hatch/workspace/utility-hub/lib/calculations.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

const en = getTool('south-africa-tax-number-validator');
const es = getToolEs('validador-numero-tributario-sudafrica');

t('EN entry loads', () => assert.ok(en));
t('ES entry loads', () => assert.ok(es));
t('EN calcKey', () => assert.equal(en.calcKey, 'zaSarsStats'));
t('ES calcKey', () => assert.equal(es.calcKey, 'zaSarsStats'));
t('EN calculate is zaSarsStats', () => assert.equal(en.calculate, zaSarsStats));
t('ES calculate is zaSarsStats', () => assert.equal(es.calculate, zaSarsStats));
t('customComponent', () => assert.equal(en.customComponent, 'za-sars-validator'));
t('ES customComponent matches', () => assert.equal(es.customComponent, en.customComponent));
t('dispatch prefix', () => assert.ok(en.customComponent.startsWith('za-sars-')));
t('no sibling prefix collision', () => {
  for (const p of ['ke-kra-', 'gh-ghana-', 'bo-ci-', 'cu-carnet-', 'hn-dni-', 'sv-dui-', 'cr-cedula-', 'pa-cedula-', 'ni-cedula-', 'do-rnc-', 'ruc-', 'barcode-', 'base64-']) {
    assert.ok(!en.customComponent.startsWith(p), p);
  }
});
t('slug map EN to ES', () => assert.equal(TOOL_SLUG_ES['south-africa-tax-number-validator'], 'validador-numero-tributario-sudafrica'));
t('ES enSlug', () => assert.equal(es.enSlug, 'south-africa-tax-number-validator'));
t('category EN', () => assert.equal(en.category, 'Finance Tools'));
t('badge', () => assert.equal(en.badge, '01'));
t('lastReviewed', () => assert.equal(en.lastReviewed, '2026-12-23'));
t('ES lastReviewed', () => assert.equal(es.lastReviewed, '2026-12-23'));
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
  t(label + ' income sample in explainer', () => assert.ok(tool.explainer.includes('0001339050')));
  t(label + ' second income sample in explainer', () => assert.ok(tool.explainer.includes('0667056642')));
  t(label + ' VAT sample in explainer', () => assert.ok(tool.explainer.includes('4123456784')));
  t(label + ' PAYE sample in explainer', () => assert.ok(tool.explainer.includes('7230767891')));
  t(label + ' SDL sample in explainer', () => assert.ok(tool.explainer.includes('L230767891')));
  t(label + ' UIF sample in explainer', () => assert.ok(tool.explainer.includes('U230767891')));
  t(label + ' invalid sample in explainer', () => assert.ok(tool.explainer.includes('0123456789')));
}

t('EN explainer honesty', () => {
  assert.ok(en.explainer.includes('well formed and typo-free'));
  assert.ok(en.explainer.includes('never that SARS issued it, that it is active, or that it belongs to the person presenting it'));
  assert.ok(en.explainer.includes('SARS does not disclose tax numbers to third parties'));
  assert.ok(en.explainer.includes('TCS PIN on eFiling'));
  assert.ok(en.explainer.includes('SARS VAT Vendor Search'));
  assert.ok(en.explainer.includes('CIPC company registration number'));
  assert.ok(en.explainer.includes('13-digit South African ID number'));
  assert.ok(en.explainer.includes('Kenya KRA PIN Validator'));
  assert.ok(en.explainer.includes('Ghana Card PIN Validator'));
  assert.ok(en.explainer.includes('Bolivia CI Validator'));
  assert.ok(en.explainer.includes('SWIFT BIC Code Validator'));
});
t('ES explainer honesty', () => {
  assert.ok(es.explainer.includes('buena formación sin errores de tecleo'));
  assert.ok(es.explainer.includes('nunca que SARS lo haya emitido'));
  assert.ok(es.explainer.includes('SARS no revela números tributarios a terceros'));
  assert.ok(es.explainer.includes('PIN TCS en eFiling'));
  assert.ok(es.explainer.includes('búsqueda VAT de SARS'));
  assert.ok(es.explainer.includes('registro de empresa CIPC'));
  assert.ok(es.explainer.includes('13 dígitos'));
  assert.ok(es.explainer.includes('Validador de PIN KRA de Kenia'));
  assert.ok(es.explainer.includes('Validador de PIN de Ghana Card'));
  assert.ok(es.explainer.includes('Validador de CI de Bolivia'));
  assert.ok(es.explainer.includes('Validador de Código SWIFT'));
});
t('stats EN outputs', () => assert.equal(zaSarsStats(null, 'en').outputs.length, 3));
t('stats ES note', () => assert.ok(zaSarsStats(null, 'es').note.includes('nunca que SARS lo haya emitido')));
t('stats no em-dash', () =>
  assert.ok(!/\u2014/.test(JSON.stringify(zaSarsStats(null, 'en')) + JSON.stringify(zaSarsStats(null, 'es')))));

console.log('za-sars registry tests passed:', n);
console.log('EN explainer words:', en.explainer.split(/\s+/).filter(Boolean).length);
console.log('ES explainer words:', es.explainer.split(/\s+/).filter(Boolean).length);
