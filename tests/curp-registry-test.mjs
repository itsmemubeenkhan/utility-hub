import assert from 'node:assert/strict';
import { getTool, TOOLS } from '/home/hatch/workspace/utility-hub/lib/tools.js';
import { getToolEs, TOOLS_ES } from '/home/hatch/workspace/utility-hub/lib/tools.es.js';
import { TOOL_SLUG_ES } from '/home/hatch/workspace/utility-hub/lib/slug-map.js';
import { curpStats } from '/home/hatch/workspace/utility-hub/lib/calculations.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

const en = getTool('curp-validator');
t('EN entry loads', () => assert.ok(en));
t('EN calcKey', () => assert.equal(en.calcKey, 'curpStats'));
t('EN customComponent', () => assert.equal(en.customComponent, 'curp-curp'));
t('EN customComponent matches curp- dispatch prefix', () => assert.ok(en.customComponent.startsWith('curp-')));
t('EN category', () => assert.equal(en.category, 'Finance Tools'));
t('EN badge', () => assert.equal(en.badge, '01'));
t('EN lastReviewed', () => assert.equal(en.lastReviewed, '2026-12-05'));
t('EN calculate is a function', () => assert.equal(typeof en.calculate, 'function'));
t('EN calculate is curpStats', () => assert.equal(en.calculate, curpStats));
t('EN explainer is 3 paragraphs', () => assert.equal(en.explainer.split('\n\n').length, 3));
t('EN FAQs are 6', () => assert.equal(en.faqs.length, 6));
t('EN explainer has no literal backslash-n', () => assert.ok(!en.explainer.includes('\\n')));
t('EN has no em-dash', () => assert.ok(!/—/.test(en.explainer + en.metaTitle + en.metaDescription + en.tagline + en.faqs.map((f) => f.q + f.a).join(''))));
t('EN metaTitle matches house pattern', () => assert.equal(en.metaTitle, 'CURP Validator Online Free [Check Digit, Decode, Bulk]'));
t('EN metaTitle is 70 chars or under', () => assert.ok(en.metaTitle.length <= 70, 'got ' + en.metaTitle.length));
t('EN explainer word count is 300-500', () => {
  const words = en.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 300 && words <= 500, 'got ' + words);
});
t('EN explainer states the BOXW310820HNERXN09 example and sum 2551', () => {
  assert.ok(en.explainer.includes('BOXW310820HNERXN09'));
  assert.ok(en.explainer.includes('2551'));
});
t('EN explainer states the 1-in-10 honesty line', () => assert.ok(en.explainer.includes('1 time in 10')));
t('EN explainer links CLABE Validator', () => assert.ok(en.explainer.includes('CLABE Validator')));
t('EN explainer links ABA Routing Number Validator', () => assert.ok(en.explainer.includes('ABA Routing Number Validator')));
t('EN explainer links SWIFT/BIC Code Validator', () => assert.ok(en.explainer.includes('SWIFT/BIC Code Validator')));
t('EN explainer links Credit Card Validator', () => assert.ok(en.explainer.includes('Credit Card Validator')));
t('EN keywords include curp validator', () => assert.ok(en.keywords.includes('curp validator')));
t('EN slug is unique in registry', () => assert.equal(TOOLS.filter((x) => x.slug === 'curp-validator').length, 1));
t('EN curpStats outputs include the sample verdict', () => {
  const out = curpStats({}, 'en');
  assert.ok(out.outputs.some((o) => o.value === 'Valid'));
  assert.ok(out.outputs.some((o) => o.value === '1931-08-20'));
});
t('EN curpStats ES labels differ', () => {
  const out = curpStats({}, 'es');
  assert.ok(out.outputs.some((o) => o.value === 'Valid'));
  assert.ok(out.note.includes('Solo vista previa'));
});

const es = getToolEs('validador-de-curp');
t('ES entry loads', () => assert.ok(es));
t('ES enSlug', () => assert.equal(es.enSlug, 'curp-validator'));
t('ES calcKey', () => assert.equal(es.calcKey, 'curpStats'));
t('ES customComponent', () => assert.equal(es.customComponent, 'curp-curp'));
t('ES customComponent matches curp- dispatch prefix', () => assert.ok(es.customComponent.startsWith('curp-')));
t('ES category', () => assert.equal(es.category, 'Herramientas de Finanzas'));
t('ES explainer is 3 paragraphs', () => assert.equal(es.explainer.split('\n\n').length, 3));
t('ES FAQs are 6', () => assert.equal(es.faqs.length, 6));
t('ES explainer has no literal backslash-n', () => assert.ok(!es.explainer.includes('\\n')));
t('ES has no em-dash', () => assert.ok(!/—/.test(es.explainer + es.metaTitle + es.metaDescription + es.tagline + es.faqs.map((f) => f.q + f.a).join(''))));
t('ES metaTitle matches house pattern', () => assert.equal(es.metaTitle, 'Validador de CURP en Línea Gratis [Dígito, Datos, Masivo]'));
t('ES metaTitle is 70 chars or under', () => assert.ok(es.metaTitle.length <= 70, 'got ' + es.metaTitle.length));
t('ES name', () => assert.equal(es.name, 'Validador de CURP'));
t('ES explainer word count is 300-500', () => {
  const words = es.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 300 && words <= 500, 'got ' + words);
});
t('ES explainer states the BOXW310820HNERXN09 example', () => assert.ok(es.explainer.includes('BOXW310820HNERXN09')));
t('ES explainer states the 1-in-10 honesty line', () => assert.ok(es.explainer.includes('1 vez de cada 10')));
t('ES explainer links Validador de CLABE', () => assert.ok(es.explainer.includes('Validador de CLABE')));
t('ES explainer links Validador de Número de Ruta', () => assert.ok(es.explainer.includes('Validador de Número de Ruta')));
t('ES calculate is curpStats', () => assert.equal(es.calculate, curpStats));
t('ES slug is unique in registry', () => assert.equal(TOOLS_ES.filter((x) => x.slug === 'validador-de-curp').length, 1));

t('slug map EN -> ES', () => assert.equal(TOOL_SLUG_ES['curp-validator'], 'validador-de-curp'));

/* Neighbor entry byte-intact: the CLABE entry added in af9cbbc must be
   untouched by this change. */
const clabeEn = getTool('clabe-validator');
t('neighbor EN clabe entry intact', () => {
  assert.equal(clabeEn.customComponent, 'clabe-clabe');
  assert.equal(clabeEn.calcKey, 'clabeStats');
  assert.equal(clabeEn.name, 'CLABE Validator');
  assert.equal(clabeEn.category, 'Finance Tools');
  assert.equal(clabeEn.lastReviewed, '2026-12-04');
});
const clabeEs = getToolEs('validador-de-clabe');
t('neighbor ES clabe entry intact', () => {
  assert.equal(clabeEs.customComponent, 'clabe-clabe');
  assert.equal(clabeEs.calcKey, 'clabeStats');
  assert.equal(clabeEs.enSlug, 'clabe-validator');
});

console.log('curp-registry: ' + n + ' assertions passed');
