import assert from 'node:assert/strict';
import { getTool, TOOLS } from '/home/hatch/workspace/utility-hub/lib/tools.js';
import { getToolEs, TOOLS_ES } from '/home/hatch/workspace/utility-hub/lib/tools.es.js';
import { TOOL_SLUG_ES } from '/home/hatch/workspace/utility-hub/lib/slug-map.js';
import { pyRucStats } from '/home/hatch/workspace/utility-hub/lib/calculations.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

const en = getTool('paraguay-ruc-validator');
t('EN entry loads', () => assert.ok(en));
t('EN calcKey', () => assert.equal(en.calcKey, 'pyRucStats'));
t('EN customComponent', () => assert.equal(en.customComponent, 'pyruc-pyruc'));
t('EN customComponent matches pyruc- dispatch prefix', () => assert.ok(en.customComponent.startsWith('pyruc-')));
t('EN category', () => assert.equal(en.category, 'Finance Tools'));
t('EN badge', () => assert.equal(en.badge, '01'));
t('EN lastReviewed', () => assert.equal(en.lastReviewed, '2026-12-09'));
t('EN calculate is a function', () => assert.equal(typeof en.calculate, 'function'));
t('EN calculate is pyRucStats', () => assert.equal(en.calculate, pyRucStats));
t('EN explainer is 3 paragraphs', () => assert.equal(en.explainer.split('\n\n').length, 3));
t('EN FAQs are 6', () => assert.equal(en.faqs.length, 6));
t('EN explainer has no literal backslash-n', () => assert.ok(!en.explainer.includes('\\n')));
t('EN has no em-dash', () => assert.ok(!/—/.test(en.explainer + en.metaTitle + en.metaDescription + en.tagline + en.faqs.map((f) => f.q + f.a).join(''))));
t('EN metaTitle matches house pattern', () => assert.equal(en.metaTitle, 'Paraguay RUC Validator Online Free [Check Digit, Bulk]'));
t('EN metaTitle is 70 chars or under', () => assert.ok(en.metaTitle.length <= 70, 'got ' + en.metaTitle.length));
t('EN explainer word count is 300-500', () => {
  const words = en.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 300 && words <= 500, 'got ' + words);
});
t('EN explainer states the 44444401-7 example and sum 158', () => {
  assert.ok(en.explainer.includes('44444401-7'));
  assert.ok(en.explainer.includes('158'));
});
t('EN explainer states the 80028061-0 example and sum 144', () => {
  assert.ok(en.explainer.includes('80028061-0'));
  assert.ok(en.explainer.includes('144'));
});
t('EN explainer states the 3967140-2 example', () => assert.ok(en.explainer.includes('3967140-2')));
t('EN explainer states the 1-in-11 honesty line', () => assert.ok(en.explainer.includes('1 time in 11')));
t('EN explainer states the DNIT honesty line', () => assert.ok(en.explainer.includes('DNIT')));
t('EN explainer states the modulo 11 rule', () => assert.ok(en.explainer.includes('modulo 11')));
t('EN explainer links Peru RUC Validator', () => assert.ok(en.explainer.includes('Peru RUC Validator')));
t('EN explainer links RFC Validator', () => assert.ok(en.explainer.includes('RFC Validator')));
t('EN explainer links CURP Validator', () => assert.ok(en.explainer.includes('CURP Validator')));
t('EN explainer links CLABE Validator', () => assert.ok(en.explainer.includes('CLABE Validator')));
t('EN explainer links ORCID iD Validator', () => assert.ok(en.explainer.includes('ORCID iD Validator')));
t('EN explainer links Pay Stub Generator', () => assert.ok(en.explainer.includes('Pay Stub Generator')));
t('EN keywords include paraguay ruc validator and consulta ruc', () => {
  assert.ok(en.keywords.includes('paraguay ruc validator'));
  assert.ok(en.keywords.includes('consulta ruc paraguay'));
});
t('EN slug is unique in registry', () => assert.equal(TOOLS.filter((x) => x.slug === 'paraguay-ruc-validator').length, 1));
t('EN pyRucStats outputs include the sample verdict', () => {
  const out = pyRucStats({}, 'en');
  assert.ok(out.outputs.some((o) => o.value === 'Valid'));
  assert.ok(out.outputs.some((o) => o.value === '144'));
});
t('EN pyRucStats ES labels differ', () => {
  const out = pyRucStats({}, 'es');
  assert.ok(out.outputs.some((o) => o.value === 'Valid'));
  assert.ok(out.note.includes('Solo vista previa'));
});

const es = getToolEs('validador-de-ruc-paraguay');
t('ES entry loads', () => assert.ok(es));
t('ES enSlug', () => assert.equal(es.enSlug, 'paraguay-ruc-validator'));
t('ES calcKey', () => assert.equal(es.calcKey, 'pyRucStats'));
t('ES customComponent', () => assert.equal(es.customComponent, 'pyruc-pyruc'));
t('ES customComponent matches pyruc- dispatch prefix', () => assert.ok(es.customComponent.startsWith('pyruc-')));
t('ES category', () => assert.equal(es.category, 'Herramientas de Finanzas'));
t('ES explainer is 3 paragraphs', () => assert.equal(es.explainer.split('\n\n').length, 3));
t('ES FAQs are 6', () => assert.equal(es.faqs.length, 6));
t('ES explainer has no literal backslash-n', () => assert.ok(!es.explainer.includes('\\n')));
t('ES has no em-dash', () => assert.ok(!/—/.test(es.explainer + es.metaTitle + es.metaDescription + es.tagline + es.faqs.map((f) => f.q + f.a).join(''))));
t('ES metaTitle matches house pattern', () => assert.equal(es.metaTitle, 'Validador de RUC Paraguay en Línea Gratis [Dígito, Masivo]'));
t('ES metaTitle is 70 chars or under', () => assert.ok(es.metaTitle.length <= 70, 'got ' + es.metaTitle.length));
t('ES name', () => assert.equal(es.name, 'Validador de RUC de Paraguay'));
t('ES explainer word count is 300-500', () => {
  const words = es.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 300 && words <= 500, 'got ' + words);
});
t('ES explainer states the 44444401-7 example', () => assert.ok(es.explainer.includes('44444401-7')));
t('ES explainer states the 1-in-11 honesty line', () => assert.ok(es.explainer.includes('1 vez de cada 11')));
t('ES explainer links Validador de RUC de Perú', () => assert.ok(es.explainer.includes('Validador de RUC de Perú')));
t('ES explainer links Validador de RFC', () => assert.ok(es.explainer.includes('Validador de RFC')));
t('ES explainer links Validador de CURP', () => assert.ok(es.explainer.includes('Validador de CURP')));
t('ES explainer links Validador de CLABE', () => assert.ok(es.explainer.includes('Validador de CLABE')));
t('ES explainer links Validador de ORCID iD', () => assert.ok(es.explainer.includes('Validador de ORCID iD')));
t('ES explainer links Generador de Recibo de Pago', () => assert.ok(es.explainer.includes('Generador de Recibo de Pago')));
t('ES calculate is pyRucStats', () => assert.equal(es.calculate, pyRucStats));
t('ES slug is unique in registry', () => assert.equal(TOOLS_ES.filter((x) => x.slug === 'validador-de-ruc-paraguay').length, 1));

t('slug map EN -> ES', () => assert.equal(TOOL_SLUG_ES['paraguay-ruc-validator'], 'validador-de-ruc-paraguay'));

/* Neighbor entries byte-intact: the Peru RUC entry added in 22dee48
   and the ORCID entry added in de54caf must be untouched by this change. */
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
const orcidEn = getTool('orcid-validator');
t('neighbor EN orcid entry intact', () => {
  assert.equal(orcidEn.customComponent, 'orcid-orcid');
  assert.equal(orcidEn.calcKey, 'orcidStats');
  assert.equal(orcidEn.name, 'ORCID iD Validator');
  assert.equal(orcidEn.category, 'Developer Tools');
  assert.equal(orcidEn.lastReviewed, '2026-12-07');
  assert.equal(orcidEn.explainer.split('\n\n').length, 3);
  assert.equal(orcidEn.faqs.length, 6);
});
const orcidEs = getToolEs('validador-de-orcid');
t('neighbor ES orcid entry intact', () => {
  assert.equal(orcidEs.customComponent, 'orcid-orcid');
  assert.equal(orcidEs.calcKey, 'orcidStats');
  assert.equal(orcidEs.enSlug, 'orcid-validator');
  assert.equal(orcidEs.explainer.split('\n\n').length, 3);
  assert.equal(orcidEs.faqs.length, 6);
});

console.log('py-ruc-registry: ' + n + ' assertions passed');
