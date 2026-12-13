import assert from 'node:assert/strict';
import { getTool, TOOLS } from '/home/hatch/workspace/utility-hub/lib/tools.js';
import { getToolEs, TOOLS_ES } from '/home/hatch/workspace/utility-hub/lib/tools.es.js';
import { TOOL_SLUG_ES } from '/home/hatch/workspace/utility-hub/lib/slug-map.js';
import { doRncStats } from '/home/hatch/workspace/utility-hub/lib/calculations.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

const en = getTool('dominican-rnc-validator');
t('EN entry loads', () => assert.ok(en));
t('EN calcKey', () => assert.equal(en.calcKey, 'doRncStats'));
t('EN customComponent', () => assert.equal(en.customComponent, 'do-rnc-validator'));
t('EN customComponent matches do-rnc- dispatch prefix', () => assert.ok(en.customComponent.startsWith('do-rnc-')));
t('EN customComponent does not collide with gt-nit- uy-rut- rif- ruc- or rfc- dispatch', () => {
  assert.ok(!en.customComponent.startsWith('gt-nit-'));
  assert.ok(!en.customComponent.startsWith('uy-rut-'));
  assert.ok(!en.customComponent.startsWith('rif-'));
  assert.ok(!en.customComponent.startsWith('ruc-'));
  assert.ok(!en.customComponent.startsWith('rfc-'));
});
t('EN category', () => assert.equal(en.category, 'Finance Tools'));
t('EN badge', () => assert.equal(en.badge, '01'));
t('EN lastReviewed', () => assert.equal(en.lastReviewed, '2026-12-13'));
t('EN calculate is a function', () => assert.equal(typeof en.calculate, 'function'));
t('EN calculate is doRncStats', () => assert.equal(en.calculate, doRncStats));
t('EN explainer is 3 paragraphs', () => assert.equal(en.explainer.split('\n\n').length, 3));
t('EN FAQs are 6', () => assert.equal(en.faqs.length, 6));
t('EN explainer has no literal backslash-n', () => assert.ok(!en.explainer.includes('\\n')));
t('EN has no em-dash', () => assert.ok(!/—/.test(en.explainer + en.metaTitle + en.metaDescription + en.tagline + en.faqs.map((f) => f.q + f.a).join(''))));
t('EN metaTitle matches house pattern', () => assert.equal(en.metaTitle, 'Dominican RNC Validator Online Free [Check Digit, Bulk]'));
t('EN metaTitle is 70 chars or under', () => assert.ok(en.metaTitle.length <= 70, 'got ' + en.metaTitle.length));
t('EN explainer word count is 480-500', () => {
  const words = en.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 480 && words <= 500, 'got ' + words);
});
t('EN explainer states the DGII example and sum 106', () => {
  assert.ok(en.explainer.includes('4-01-50625-4'));
  assert.ok(en.explainer.includes('106'));
});
t('EN explainer states the 1-31-09819-3 example and sum 140', () => {
  assert.ok(en.explainer.includes('1-31-09819-3'));
  assert.ok(en.explainer.includes('140'));
});
t('EN explainer states type digits 1, 4 and 5', () => {
  assert.ok(en.explainer.includes('for-profit legal entity'));
  assert.ok(en.explainer.includes('non-profit entity'));
  assert.ok(en.explainer.includes('foreign individual'));
});
t('EN explainer states cedula Luhn example and total 30', () => {
  assert.ok(en.explainer.includes('001-1391820-5'));
  assert.ok(en.explainer.includes('Luhn total is 30'));
});
t('EN explainer states the 1-in-10 honesty line', () => assert.ok(en.explainer.includes('1 time in 10')));
t('EN explainer states the DGII Consulta RNC honesty line', () => assert.ok(en.explainer.includes('DGII Consulta RNC')));
t('EN explainer states checksum exceptions honesty', () => {
  assert.ok(en.explainer.includes('checksum exceptions'));
  assert.ok(en.explainer.includes('does not prove a number is fake or nonexistent'));
});
t('EN explainer states the modulo 11 rule and weights', () => {
  assert.ok(en.explainer.includes('modulo 11'));
  assert.ok(en.explainer.includes('7, 9, 8, 6, 5, 4, 3 and 2'));
});
t('EN explainer links Guatemala NIT Validator', () => assert.ok(en.explainer.includes('Guatemala NIT Validator')));
t('EN explainer links Uruguay RUT Validator', () => assert.ok(en.explainer.includes('Uruguay RUT Validator')));
t('EN explainer links Venezuela RIF Validator', () => assert.ok(en.explainer.includes('Venezuela RIF Validator')));
t('EN explainer links Paraguay RUC Validator', () => assert.ok(en.explainer.includes('Paraguay RUC Validator')));
t('EN explainer links RFC Validator', () => assert.ok(en.explainer.includes('RFC Validator')));
t('EN explainer links CLABE Validator', () => assert.ok(en.explainer.includes('CLABE Validator')));
t('EN keywords include dominican rnc validator and consulta rnc dgii', () => {
  assert.ok(en.keywords.includes('dominican rnc validator'));
  assert.ok(en.keywords.includes('consulta rnc dgii'));
});
t('EN slug is unique in registry', () => assert.equal(TOOLS.filter((x) => x.slug === 'dominican-rnc-validator').length, 1));
t('EN doRncStats outputs include the sample verdict', () => {
  const out = doRncStats({}, 'en');
  assert.ok(out.outputs.some((o) => o.value === 'Valid'));
  assert.ok(out.outputs.some((o) => o.value === '106'));
});
t('EN doRncStats ES labels differ', () => {
  const out = doRncStats({}, 'es');
  assert.ok(out.outputs.some((o) => o.value === 'Valid'));
  assert.ok(out.note.includes('Solo vista previa'));
});

const es = getToolEs('validador-de-rnc-dominicano');
t('ES entry loads', () => assert.ok(es));
t('ES enSlug', () => assert.equal(es.enSlug, 'dominican-rnc-validator'));
t('ES calcKey', () => assert.equal(es.calcKey, 'doRncStats'));
t('ES customComponent', () => assert.equal(es.customComponent, 'do-rnc-validator'));
t('ES customComponent matches do-rnc- dispatch prefix', () => assert.ok(es.customComponent.startsWith('do-rnc-')));
t('ES category', () => assert.equal(es.category, 'Herramientas de Finanzas'));
t('ES lastReviewed', () => assert.equal(es.lastReviewed, '2026-12-13'));
t('ES explainer is 3 paragraphs', () => assert.equal(es.explainer.split('\n\n').length, 3));
t('ES FAQs are 6', () => assert.equal(es.faqs.length, 6));
t('ES explainer has no literal backslash-n', () => assert.ok(!es.explainer.includes('\\n')));
t('ES has no em-dash', () => assert.ok(!/—/.test(es.explainer + es.metaTitle + es.metaDescription + es.tagline + es.faqs.map((f) => f.q + f.a).join(''))));
t('ES metaTitle matches house pattern', () => assert.equal(es.metaTitle, 'Validador de RNC Dominicano en Línea Gratis [Dígito, Masivo]'));
t('ES metaTitle is 70 chars or under', () => assert.ok(es.metaTitle.length <= 70, 'got ' + es.metaTitle.length));
t('ES explainer word count is 480-500', () => {
  const words = es.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 480 && words <= 500, 'got ' + words);
});
t('ES explainer states the example and sums', () => {
  assert.ok(es.explainer.includes('4-01-50625-4'));
  assert.ok(es.explainer.includes('106'));
  assert.ok(es.explainer.includes('140'));
});
t('ES explainer states cedula with accents', () => {
  assert.ok(es.explainer.includes('cédula'));
  assert.ok(es.explainer.includes('001-1391820-5'));
});
t('ES explainer states the Consulta RNC honesty line', () => assert.ok(es.explainer.includes('Consulta RNC de la DGII')));
t('ES explainer states checksum exceptions honesty', () => assert.ok(es.explainer.includes('excepciones conocidas de suma de control')));
t('ES slug is unique in registry', () => assert.equal(TOOLS_ES.filter((x) => x.slug === 'validador-de-rnc-dominicano').length, 1));
t('ES calculate resolves via calcKey', () => assert.equal(typeof es.calculate, 'function'));

t('slug-map maps EN to ES', () => assert.equal(TOOL_SLUG_ES['dominican-rnc-validator'], 'validador-de-rnc-dominicano'));

const gtEn = getTool('guatemala-nit-validator');
t('neighbor EN gt-nit entry intact', () => {
  assert.equal(gtEn.customComponent, 'gt-nit-validator');
  assert.equal(gtEn.calcKey, 'gtNitStats');
  assert.equal(gtEn.explainer.split('\n\n').length, 3);
  assert.equal(gtEn.faqs.length, 6);
  assert.equal(gtEn.metaTitle, 'Guatemala NIT Validator Online Free [Check Digit, Bulk]');
});
const gtEs = getToolEs('validador-de-nit-guatemala');
t('neighbor ES gt-nit entry intact', () => {
  assert.equal(gtEs.customComponent, 'gt-nit-validator');
  assert.equal(gtEs.enSlug, 'guatemala-nit-validator');
  assert.equal(gtEs.faqs.length, 6);
});

console.log('do-rnc-registry: ' + n + ' assertions passed');
