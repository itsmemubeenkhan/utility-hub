import assert from 'node:assert/strict';
import { getTool, TOOLS } from '/home/hatch/workspace/utility-hub/lib/tools.js';
import { getToolEs, TOOLS_ES } from '/home/hatch/workspace/utility-hub/lib/tools.es.js';
import { TOOL_SLUG_ES } from '/home/hatch/workspace/utility-hub/lib/slug-map.js';
import { veRifStats } from '/home/hatch/workspace/utility-hub/lib/calculations.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

const en = getTool('venezuela-rif-validator');
t('EN entry loads', () => assert.ok(en));
t('EN calcKey', () => assert.equal(en.calcKey, 'veRifStats'));
t('EN customComponent', () => assert.equal(en.customComponent, 'rif-rif'));
t('EN customComponent matches rif- dispatch prefix', () => assert.ok(en.customComponent.startsWith('rif-')));
t('EN customComponent does not collide with ruc- or pyruc- dispatch', () => {
  assert.ok(!en.customComponent.startsWith('ruc-'));
  assert.ok(!en.customComponent.startsWith('pyruc-'));
  assert.ok(!en.customComponent.startsWith('rfc-'));
});
t('EN category', () => assert.equal(en.category, 'Finance Tools'));
t('EN badge', () => assert.equal(en.badge, '01'));
t('EN lastReviewed', () => assert.equal(en.lastReviewed, '2026-12-10'));
t('EN calculate is a function', () => assert.equal(typeof en.calculate, 'function'));
t('EN calculate is veRifStats', () => assert.equal(en.calculate, veRifStats));
t('EN explainer is 3 paragraphs', () => assert.equal(en.explainer.split('\n\n').length, 3));
t('EN FAQs are 6', () => assert.equal(en.faqs.length, 6));
t('EN explainer has no literal backslash-n', () => assert.ok(!en.explainer.includes('\\n')));
t('EN has no em-dash', () => assert.ok(!/—/.test(en.explainer + en.metaTitle + en.metaDescription + en.tagline + en.faqs.map((f) => f.q + f.a).join(''))));
t('EN metaTitle matches house pattern', () => assert.equal(en.metaTitle, 'Venezuela RIF Validator Online Free [Check Digit, Bulk]'));
t('EN metaTitle is 70 chars or under', () => assert.ok(en.metaTitle.length <= 70, 'got ' + en.metaTitle.length));
t('EN explainer word count is 300-500', () => {
  const words = en.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 300 && words <= 500, 'got ' + words);
});
t('EN explainer states the J-30468971-3 example and sum 184', () => {
  assert.ok(en.explainer.includes('J-30468971-3'));
  assert.ok(en.explainer.includes('184'));
});
t('EN explainer states the J-07013380-5 example and sum 83', () => {
  assert.ok(en.explainer.includes('J-07013380-5'));
  assert.ok(en.explainer.includes('83'));
});
t('EN explainer states the letter values', () => {
  assert.ok(en.explainer.includes('V = 4'));
  assert.ok(en.explainer.includes('J = 12'));
  assert.ok(en.explainer.includes('G = 20'));
});
t('EN explainer states the 1-in-11 honesty line', () => assert.ok(en.explainer.includes('1 time in 11')));
t('EN explainer states the SENIAT honesty line', () => assert.ok(en.explainer.includes('SENIAT')));
t('EN explainer states the modulo 11 rule', () => assert.ok(en.explainer.includes('modulo 11')));
t('EN explainer links Paraguay RUC Validator', () => assert.ok(en.explainer.includes('Paraguay RUC Validator')));
t('EN explainer links Peru RUC Validator', () => assert.ok(en.explainer.includes('Peru RUC Validator')));
t('EN explainer links RFC Validator', () => assert.ok(en.explainer.includes('RFC Validator')));
t('EN explainer links CURP Validator', () => assert.ok(en.explainer.includes('CURP Validator')));
t('EN explainer links CLABE Validator', () => assert.ok(en.explainer.includes('CLABE Validator')));
t('EN keywords include venezuela rif validator and consulta rif', () => {
  assert.ok(en.keywords.includes('venezuela rif validator'));
  assert.ok(en.keywords.includes('consulta rif venezuela'));
});
t('EN slug is unique in registry', () => assert.equal(TOOLS.filter((x) => x.slug === 'venezuela-rif-validator').length, 1));
t('EN veRifStats outputs include the sample verdict', () => {
  const out = veRifStats({}, 'en');
  assert.ok(out.outputs.some((o) => o.value === 'Valid'));
  assert.ok(out.outputs.some((o) => o.value === '184'));
});
t('EN veRifStats ES labels differ', () => {
  const out = veRifStats({}, 'es');
  assert.ok(out.outputs.some((o) => o.value === 'Valid'));
  assert.ok(out.note.includes('Solo vista previa'));
});

const es = getToolEs('validador-de-rif-venezuela');
t('ES entry loads', () => assert.ok(es));
t('ES enSlug', () => assert.equal(es.enSlug, 'venezuela-rif-validator'));
t('ES calcKey', () => assert.equal(es.calcKey, 'veRifStats'));
t('ES customComponent', () => assert.equal(es.customComponent, 'rif-rif'));
t('ES customComponent matches rif- dispatch prefix', () => assert.ok(es.customComponent.startsWith('rif-')));
t('ES category', () => assert.equal(es.category, 'Herramientas de Finanzas'));
t('ES explainer is 3 paragraphs', () => assert.equal(es.explainer.split('\n\n').length, 3));
t('ES FAQs are 6', () => assert.equal(es.faqs.length, 6));
t('ES explainer has no literal backslash-n', () => assert.ok(!es.explainer.includes('\\n')));
t('ES has no em-dash', () => assert.ok(!/—/.test(es.explainer + es.metaTitle + es.metaDescription + es.tagline + es.faqs.map((f) => f.q + f.a).join(''))));
t('ES metaTitle matches house pattern', () => assert.equal(es.metaTitle, 'Validador de RIF Venezuela en Línea Gratis [Dígito, Masivo]'));
t('ES metaTitle is 70 chars or under', () => assert.ok(es.metaTitle.length <= 70, 'got ' + es.metaTitle.length));
t('ES name', () => assert.equal(es.name, 'Validador de RIF de Venezuela'));
t('ES explainer word count is 300-500', () => {
  const words = es.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 300 && words <= 500, 'got ' + words);
});
t('ES explainer states the J-30468971-3 example', () => assert.ok(es.explainer.includes('J-30468971-3')));
t('ES explainer states the 1-in-11 honesty line', () => assert.ok(es.explainer.includes('1 vez de cada 11')));
t('ES explainer links Validador de RUC de Paraguay', () => assert.ok(es.explainer.includes('Validador de RUC de Paraguay')));
t('ES explainer links Validador de RUC de Perú', () => assert.ok(es.explainer.includes('Validador de RUC de Perú')));
t('ES explainer links Validador de RFC', () => assert.ok(es.explainer.includes('Validador de RFC')));
t('ES explainer links Validador de CURP', () => assert.ok(es.explainer.includes('Validador de CURP')));
t('ES explainer links Validador de CLABE', () => assert.ok(es.explainer.includes('Validador de CLABE')));
t('ES calculate is veRifStats', () => assert.equal(es.calculate, veRifStats));
t('ES slug is unique in registry', () => assert.equal(TOOLS_ES.filter((x) => x.slug === 'validador-de-rif-venezuela').length, 1));

t('slug map EN -> ES', () => assert.equal(TOOL_SLUG_ES['venezuela-rif-validator'], 'validador-de-rif-venezuela'));

/* Neighbor entries byte-intact: the Paraguay RUC entry added in
   af0424e and the Peru RUC entry added in 22dee48 must be untouched
   by this change. */
const pyEn = getTool('paraguay-ruc-validator');
t('neighbor EN paraguay entry intact', () => {
  assert.equal(pyEn.customComponent, 'pyruc-pyruc');
  assert.equal(pyEn.calcKey, 'pyRucStats');
  assert.equal(pyEn.name, 'Paraguay RUC Validator');
  assert.equal(pyEn.category, 'Finance Tools');
  assert.equal(pyEn.lastReviewed, '2026-12-09');
  assert.equal(pyEn.explainer.split('\n\n').length, 3);
  assert.equal(pyEn.faqs.length, 6);
});
const pyEs = getToolEs('validador-de-ruc-paraguay');
t('neighbor ES paraguay entry intact', () => {
  assert.equal(pyEs.customComponent, 'pyruc-pyruc');
  assert.equal(pyEs.calcKey, 'pyRucStats');
  assert.equal(pyEs.enSlug, 'paraguay-ruc-validator');
  assert.equal(pyEs.explainer.split('\n\n').length, 3);
  assert.equal(pyEs.faqs.length, 6);
});
const rucEn = getTool('ruc-validator');
t('neighbor EN ruc entry intact', () => {
  assert.equal(rucEn.customComponent, 'ruc-ruc');
  assert.equal(rucEn.calcKey, 'rucStats');
  assert.equal(rucEn.name, 'Peru RUC Validator');
  assert.equal(rucEn.category, 'Finance Tools');
  assert.equal(rucEn.lastReviewed, '2026-12-08');
  assert.equal(rucEn.explainer.split('\n\n').length, 3);
  assert.equal(rucEn.faqs.length, 6);
});
const rucEs = getToolEs('validador-de-ruc');
t('neighbor ES ruc entry intact', () => {
  assert.equal(rucEs.customComponent, 'ruc-ruc');
  assert.equal(rucEs.calcKey, 'rucStats');
  assert.equal(rucEs.enSlug, 'ruc-validator');
  assert.equal(rucEs.explainer.split('\n\n').length, 3);
  assert.equal(rucEs.faqs.length, 6);
});

console.log('ve-rif-registry: ' + n + ' assertions passed');
