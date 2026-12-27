import assert from 'node:assert/strict';
import { getTool } from '/home/hatch/workspace/utility-hub/lib/tools.js';
import { getToolEs } from '/home/hatch/workspace/utility-hub/lib/tools.es.js';
import { TOOL_SLUG_ES } from '/home/hatch/workspace/utility-hub/lib/slug-map.js';
import { bwTinStats } from '/home/hatch/workspace/utility-hub/lib/calculations.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

const en = getTool('botswana-tin-validator');
const es = getToolEs('validador-tin-botsuana');

t('EN entry loads', () => assert.ok(en));
t('ES entry loads', () => assert.ok(es));
t('EN calcKey', () => assert.equal(en.calcKey, 'bwTinStats'));
t('ES calcKey', () => assert.equal(es.calcKey, 'bwTinStats'));
t('EN calculate is bwTinStats', () => assert.equal(en.calculate, bwTinStats));
t('ES calculate is bwTinStats', () => assert.equal(es.calculate, bwTinStats));
t('customComponent', () => assert.equal(en.customComponent, 'bw-tin-validator'));
t('ES customComponent matches', () => assert.equal(es.customComponent, en.customComponent));
t('dispatch prefix', () => assert.ok(en.customComponent.startsWith('bw-tin-')));
t('no sibling prefix collision', () => {
  for (const p of ['rw-tin-', 'zw-tin-', 'ng-tin-', 'za-sars-', 'ke-kra-', 'gh-ghana-', 'bo-ci-', 'cu-carnet-', 'hn-dni-', 'sv-dui-', 'cr-cedula-', 'pa-cedula-', 'ni-cedula-', 'do-rnc-', 'ruc-', 'barcode-', 'base64-']) {
    assert.ok(!en.customComponent.startsWith(p), p);
  }
});
t('slug map EN to ES', () => assert.equal(TOOL_SLUG_ES['botswana-tin-validator'], 'validador-tin-botsuana'));
t('ES enSlug', () => assert.equal(es.enSlug, 'botswana-tin-validator'));
t('category EN', () => assert.equal(en.category, 'Finance Tools'));
t('badge', () => assert.equal(en.badge, '01'));
t('lastReviewed', () => assert.equal(en.lastReviewed, '2026-12-27'));
t('ES lastReviewed', () => assert.equal(es.lastReviewed, '2026-12-27'));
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
  t(label + ' citizen sample in explainer', () => assert.ok(tool.explainer.includes('I123425678')));
  t(label + ' non-citizen sample in explainer', () => assert.ok(tool.explainer.includes('I00012345678')));
  t(label + ' partnership sample in explainer', () => assert.ok(tool.explainer.includes('P00045678910')));
  t(label + ' trust sample in explainer', () => assert.ok(tool.explainer.includes('T00000000011')));
  t(label + ' estate sample in explainer', () => assert.ok(tool.explainer.includes('E00885431209')));
  t(label + ' government sample in explainer', () => assert.ok(tool.explainer.includes('B00076512911')));
  t(label + ' payment ref sample in explainer', () => assert.ok(tool.explainer.includes('BW12345678910-01-VAT')));
  t(label + ' legacy sample in explainer', () => assert.ok(tool.explainer.includes('CO023/2019')));
  t(label + ' sequential sample in explainer', () => assert.ok(tool.explainer.includes('I123456789')));
  t(label + ' Omang in explainer', () => assert.ok(tool.explainer.includes('Omang')));
  t(label + ' CIPA in explainer', () => assert.ok(tool.explainer.includes('CIPA')));
  t(label + ' Lekgetho Live in explainer', () => assert.ok(tool.explainer.includes('Lekgetho Live')));
  t(label + ' official domain in explainer', () => assert.ok(tool.explainer.includes('eservices.burs.org.bw')));
  t(label + ' Verify TCC in explainer', () => assert.ok(tool.explainer.includes('Verify TCC')));
}

t('EN explainer honesty', () => {
  assert.ok(en.explainer.includes('right shape'));
  assert.ok(en.explainer.includes('never that it was issued, that it is registered or active, or that it belongs to the person presenting it'));
  assert.ok(en.explainer.includes('No check digit has been published'));
  assert.ok(en.explainer.includes('no public TIN lookup'));
  assert.ok(en.explainer.includes('Tax Administration Act 2026'));
  assert.ok(en.explainer.includes('Rwanda RRA TIN Validator'));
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
  assert.ok(es.explainer.includes('han publicado dígito de control'));
  assert.ok(es.explainer.includes('no publica búsqueda pública de TIN'));
  assert.ok(es.explainer.includes('Tax Administration Act 2026'));
  assert.ok(es.explainer.includes('Validador de TIN de la RRA de Ruanda'));
  assert.ok(es.explainer.includes('Validador de TIN de ZIMRA de Zimbabue'));
  assert.ok(es.explainer.includes('Validador de TIN / Tax ID de Nigeria'));
  assert.ok(es.explainer.includes('Validador de Número Tributario SARS de Sudáfrica'));
  assert.ok(es.explainer.includes('Validador de PIN KRA de Kenia'));
  assert.ok(es.explainer.includes('Validador de PIN de Ghana Card'));
  assert.ok(es.explainer.includes('Validador de Código SWIFT'));
});
t('stats EN outputs', () => assert.equal(bwTinStats(null, 'en').outputs.length, 3));
t('stats ES note', () => assert.ok(bwTinStats(null, 'es').note.includes('nunca que haya sido emitido')));
t('stats no em-dash', () =>
  assert.ok(!/\u2014/.test(JSON.stringify(bwTinStats(null, 'en')) + JSON.stringify(bwTinStats(null, 'es')))));

console.log('bw-tin registry tests passed:', n);
console.log('EN explainer words:', en.explainer.split(/\s+/).filter(Boolean).length);
console.log('ES explainer words:', es.explainer.split(/\s+/).filter(Boolean).length);
