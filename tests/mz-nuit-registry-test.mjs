import assert from 'node:assert/strict';
import { getTool } from '/home/hatch/workspace/utility-hub/lib/tools.js';
import { getToolEs } from '/home/hatch/workspace/utility-hub/lib/tools.es.js';
import { TOOL_SLUG_ES } from '/home/hatch/workspace/utility-hub/lib/slug-map.js';
import { mzNuitStats } from '/home/hatch/workspace/utility-hub/lib/calculations.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

const en = getTool('mozambique-nuit-validator');
const es = getToolEs('validador-nuit-mozambique');

t('EN entry loads', () => assert.ok(en));
t('ES entry loads', () => assert.ok(es));
t('EN calcKey', () => assert.equal(en.calcKey, 'mzNuitStats'));
t('ES calcKey', () => assert.equal(es.calcKey, 'mzNuitStats'));
t('EN calculate is mzNuitStats', () => assert.equal(en.calculate, mzNuitStats));
t('ES calculate is mzNuitStats', () => assert.equal(es.calculate, mzNuitStats));
t('customComponent', () => assert.equal(en.customComponent, 'mz-nuit-validator'));
t('ES customComponent matches', () => assert.equal(es.customComponent, en.customComponent));
t('dispatch prefix', () => assert.ok(en.customComponent.startsWith('mz-nuit-')));
t('no sibling prefix collision', () => {
  for (const p of ['bw-tin-', 'rw-tin-', 'zw-tin-', 'ng-tin-', 'za-sars-', 'ke-kra-', 'gh-ghana-', 'gt-nit-', 'bo-ci-', 'cu-carnet-', 'hn-dni-', 'sv-dui-', 'cr-cedula-', 'pa-cedula-', 'ni-cedula-', 'do-rnc-', 'ruc-', 'barcode-', 'base64-']) {
    assert.ok(!en.customComponent.startsWith(p), p);
  }
});
t('slug map EN to ES', () => assert.equal(TOOL_SLUG_ES['mozambique-nuit-validator'], 'validador-nuit-mozambique'));
t('ES enSlug', () => assert.equal(es.enSlug, 'mozambique-nuit-validator'));
t('category EN', () => assert.equal(en.category, 'Finance Tools'));
t('badge', () => assert.equal(en.badge, '01'));
t('lastReviewed', () => assert.equal(en.lastReviewed, '2026-12-28'));
t('ES lastReviewed', () => assert.equal(es.lastReviewed, '2026-12-28'));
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
  t(label + ' individual sample in explainer', () => assert.ok(tool.explainer.includes('135792462')));
  t(label + ' collective sample in explainer', () => assert.ok(tool.explainer.includes('424681350')));
  t(label + ' remainder-10 sample in explainer', () => assert.ok(tool.explainer.includes('102938471')));
  t(label + ' unknown-type sample in explainer', () => assert.ok(tool.explainer.includes('735792466')));
  t(label + ' bad-checksum sample in explainer', () => assert.ok(tool.explainer.includes('135792463')));
  t(label + ' BI sample in explainer', () => assert.ok(tool.explainer.includes('123456789012A')));
  t(label + ' full name in explainer', () =>
    assert.ok(tool.explainer.includes('Número Único de Identificação Tributária')));
  t(label + ' AT in explainer', () => assert.ok(tool.explainer.includes('Autoridade Tributária')));
  t(label + ' pessoas singulares in explainer', () =>
    assert.ok(tool.explainer.includes('pessoas singulares')));
  t(label + ' pessoas colectivas in explainer', () =>
    assert.ok(tool.explainer.includes('pessoas colectivas')));
  t(label + ' weights in explainer', () =>
    assert.ok(tool.explainer.includes('8, 9, 4, 5, 6, 7, 8, 9')));
  t(label + ' remainder map in explainer', () => assert.ok(tool.explainer.includes('01234567891')));
  t(label + ' NUEL in explainer', () => assert.ok(tool.explainer.includes('NUEL')));
  t(label + ' NUIB in explainer', () => assert.ok(tool.explainer.includes('NUIB')));
  t(label + ' python-stdnum in explainer', () => assert.ok(tool.explainer.includes('python-stdnum')));
}

t('EN explainer honesty', () => {
  assert.ok(en.explainer.includes('internally consistent'));
  assert.ok(en.explainer.includes('never that the NUIT was issued, that it is registered or active, or that it belongs to the person presenting it'));
  assert.ok(en.explainer.includes('does not publish this algorithm'));
  assert.ok(en.explainer.includes('reverse-engineered from issued numbers'));
  assert.ok(en.explainer.includes('AT record is authoritative'));
  assert.ok(en.explainer.includes('Registration for a NUIT is free'));
  assert.ok(en.explainer.includes('Botswana BURS TIN Validator'));
  assert.ok(en.explainer.includes('Rwanda RRA TIN Validator'));
  assert.ok(en.explainer.includes('Zimbabwe ZIMRA TIN Validator'));
  assert.ok(en.explainer.includes('Nigeria TIN / Tax ID Validator'));
  assert.ok(en.explainer.includes('South Africa SARS Tax Number Validator'));
  assert.ok(en.explainer.includes('Kenya KRA PIN Validator'));
  assert.ok(en.explainer.includes('Ghana Card PIN Validator'));
  assert.ok(en.explainer.includes('SWIFT BIC Code Validator'));
});
t('ES explainer honesty', () => {
  assert.ok(es.explainer.includes('internamente consistentes') || es.explainer.includes('consistencia interna'));
  assert.ok(es.explainer.includes('nunca que el NUIT haya sido emitido'));
  assert.ok(es.explainer.includes('no publica este algoritmo'));
  assert.ok(es.explainer.includes('ingeniería inversa de números emitidos'));
  assert.ok(es.explainer.includes('registro de la AT es la autoridad'));
  assert.ok(es.explainer.includes('registro del NUIT es gratuito'));
  assert.ok(es.explainer.includes('Validador de TIN de BURS de Botsuana'));
  assert.ok(es.explainer.includes('Validador de TIN de la RRA de Ruanda'));
  assert.ok(es.explainer.includes('Validador de TIN de ZIMRA de Zimbabue'));
  assert.ok(es.explainer.includes('Validador de TIN / Tax ID de Nigeria'));
  assert.ok(es.explainer.includes('Validador de Número Tributario SARS de Sudáfrica'));
  assert.ok(es.explainer.includes('Validador de PIN KRA de Kenia'));
  assert.ok(es.explainer.includes('Validador de PIN de Ghana Card'));
  assert.ok(es.explainer.includes('Validador de Código SWIFT'));
});
t('stats EN outputs', () => assert.equal(mzNuitStats(null, 'en').outputs.length, 3));
t('stats ES note', () => assert.ok(mzNuitStats(null, 'es').note.includes('nunca prueba que el número haya sido emitido')));
t('stats no em-dash', () =>
  assert.ok(!/\u2014/.test(JSON.stringify(mzNuitStats(null, 'en')) + JSON.stringify(mzNuitStats(null, 'es')))));

console.log('mz-nuit registry tests passed:', n);
console.log('EN explainer words:', en.explainer.split(/\s+/).filter(Boolean).length);
console.log('ES explainer words:', es.explainer.split(/\s+/).filter(Boolean).length);
