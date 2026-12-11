import assert from 'node:assert/strict';
import { getTool, TOOLS } from '/home/hatch/workspace/utility-hub/lib/tools.js';
import { getToolEs, TOOLS_ES } from '/home/hatch/workspace/utility-hub/lib/tools.es.js';
import { TOOL_SLUG_ES } from '/home/hatch/workspace/utility-hub/lib/slug-map.js';
import { uyRutStats } from '/home/hatch/workspace/utility-hub/lib/calculations.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

const en = getTool('uruguay-rut-validator');
t('EN entry loads', () => assert.ok(en));
t('EN calcKey', () => assert.equal(en.calcKey, 'uyRutStats'));
t('EN customComponent', () => assert.equal(en.customComponent, 'uy-rut-validator'));
t('EN customComponent matches uy-rut- dispatch prefix', () => assert.ok(en.customComponent.startsWith('uy-rut-')));
t('EN customComponent does not collide with rif- ruc- or pyruc- dispatch', () => {
  assert.ok(!en.customComponent.startsWith('rif-'));
  assert.ok(!en.customComponent.startsWith('ruc-'));
  assert.ok(!en.customComponent.startsWith('pyruc-'));
  assert.ok(!en.customComponent.startsWith('rfc-'));
});
t('EN category', () => assert.equal(en.category, 'Finance Tools'));
t('EN badge', () => assert.equal(en.badge, '01'));
t('EN lastReviewed', () => assert.equal(en.lastReviewed, '2026-12-11'));
t('EN calculate is a function', () => assert.equal(typeof en.calculate, 'function'));
t('EN calculate is uyRutStats', () => assert.equal(en.calculate, uyRutStats));
t('EN explainer is 3 paragraphs', () => assert.equal(en.explainer.split('\n\n').length, 3));
t('EN FAQs are 6', () => assert.equal(en.faqs.length, 6));
t('EN explainer has no literal backslash-n', () => assert.ok(!en.explainer.includes('\\n')));
t('EN has no em-dash', () => assert.ok(!/—/.test(en.explainer + en.metaTitle + en.metaDescription + en.tagline + en.faqs.map((f) => f.q + f.a).join(''))));
t('EN metaTitle matches house pattern', () => assert.equal(en.metaTitle, 'Uruguay RUT Validator Online Free [Check Digit, Bulk]'));
t('EN metaTitle is 70 chars or under', () => assert.ok(en.metaTitle.length <= 70, 'got ' + en.metaTitle.length));
t('EN explainer word count is 450-500', () => {
  const words = en.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 450 && words <= 500, 'got ' + words);
});
t('EN explainer states the 21-100342-001-7 example and sum 70', () => {
  assert.ok(en.explainer.includes('21-100342-001-7'));
  assert.ok(en.explainer.includes('70'));
});
t('EN explainer states the 21-140634-001 example and sum 131', () => {
  assert.ok(en.explainer.includes('21-140634-001'));
  assert.ok(en.explainer.includes('131'));
});
t('EN explainer states prefix 22 since October 2024', () => {
  assert.ok(en.explainer.includes('22'));
  assert.ok(en.explainer.includes('October 2024'));
});
t('EN explainer states the result-10 never-issued case', () => assert.ok(en.explainer.includes('never issues')));
t('EN explainer states the 1-in-11 honesty line', () => assert.ok(en.explainer.includes('1 time in 11')));
t('EN explainer states the DGI consulta honesty line', () => assert.ok(en.explainer.includes('DGI consulta')));
t('EN explainer states the modulo 11 rule', () => assert.ok(en.explainer.includes('modulo 11')));
t('EN explainer links Venezuela RIF Validator', () => assert.ok(en.explainer.includes('Venezuela RIF Validator')));
t('EN explainer links Paraguay RUC Validator', () => assert.ok(en.explainer.includes('Paraguay RUC Validator')));
t('EN explainer links Peru RUC Validator', () => assert.ok(en.explainer.includes('Peru RUC Validator')));
t('EN explainer links RFC Validator', () => assert.ok(en.explainer.includes('RFC Validator')));
t('EN explainer links CLABE Validator', () => assert.ok(en.explainer.includes('CLABE Validator')));
t('EN keywords include uruguay rut validator and consulta rut', () => {
  assert.ok(en.keywords.includes('uruguay rut validator'));
  assert.ok(en.keywords.includes('consulta rut dgi'));
});
t('EN slug is unique in registry', () => assert.equal(TOOLS.filter((x) => x.slug === 'uruguay-rut-validator').length, 1));
t('EN uyRutStats outputs include the sample verdict', () => {
  const out = uyRutStats({}, 'en');
  assert.ok(out.outputs.some((o) => o.value === 'Valid'));
  assert.ok(out.outputs.some((o) => o.value === '70'));
});
t('EN uyRutStats ES labels differ', () => {
  const out = uyRutStats({}, 'es');
  assert.ok(out.outputs.some((o) => o.value === 'Valid'));
  assert.ok(out.note.includes('Solo vista previa'));
});

const es = getToolEs('validador-de-rut-uruguay');
t('ES entry loads', () => assert.ok(es));
t('ES enSlug', () => assert.equal(es.enSlug, 'uruguay-rut-validator'));
t('ES calcKey', () => assert.equal(es.calcKey, 'uyRutStats'));
t('ES customComponent', () => assert.equal(es.customComponent, 'uy-rut-validator'));
t('ES customComponent matches uy-rut- dispatch prefix', () => assert.ok(es.customComponent.startsWith('uy-rut-')));
t('ES category', () => assert.equal(es.category, 'Herramientas de Finanzas'));
t('ES explainer is 3 paragraphs', () => assert.equal(es.explainer.split('\n\n').length, 3));
t('ES FAQs are 6', () => assert.equal(es.faqs.length, 6));
t('ES explainer has no literal backslash-n', () => assert.ok(!es.explainer.includes('\\n')));
t('ES has no em-dash', () => assert.ok(!/—/.test(es.explainer + es.metaTitle + es.metaDescription + es.tagline + es.faqs.map((f) => f.q + f.a).join(''))));
t('ES metaTitle matches house pattern', () => assert.equal(es.metaTitle, 'Validador de RUT Uruguay en Línea Gratis [Dígito, Masivo]'));
t('ES explainer word count is 450-500', () => {
  const words = es.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 450 && words <= 500, 'got ' + words);
});
t('ES explainer states the example and sums', () => {
  assert.ok(es.explainer.includes('21-100342-001-7'));
  assert.ok(es.explainer.includes('131'));
});
t('ES explainer states prefix 22 since octubre de 2024', () => assert.ok(es.explainer.includes('octubre de 2024')));
t('ES explainer states the DGI consulta honesty line', () => assert.ok(es.explainer.includes('consulta de la DGI')));
t('ES slug is unique in registry', () => assert.equal(TOOLS_ES.filter((x) => x.slug === 'validador-de-rut-uruguay').length, 1));
t('ES calculate resolves via calcKey', () => assert.equal(typeof es.calculate, 'function'));

t('slug-map maps EN to ES', () => assert.equal(TOOL_SLUG_ES['uruguay-rut-validator'], 'validador-de-rut-uruguay'));

const veEn = getTool('venezuela-rif-validator');
t('neighbor EN ve-rif entry intact', () => {
  assert.equal(veEn.customComponent, 'rif-rif');
  assert.equal(veEn.calcKey, 'veRifStats');
  assert.equal(veEn.explainer.split('\n\n').length, 3);
  assert.equal(veEn.faqs.length, 6);
});
const veEs = getToolEs('validador-de-rif-venezuela');
t('neighbor ES ve-rif entry intact', () => {
  assert.equal(veEs.customComponent, 'rif-rif');
  assert.equal(veEs.enSlug, 'venezuela-rif-validator');
  assert.equal(veEs.faqs.length, 6);
});

console.log('uy-rut-registry: ' + n + ' assertions passed');
