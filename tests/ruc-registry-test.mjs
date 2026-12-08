import assert from 'node:assert/strict';
import { getTool, TOOLS } from '/home/hatch/workspace/utility-hub/lib/tools.js';
import { getToolEs, TOOLS_ES } from '/home/hatch/workspace/utility-hub/lib/tools.es.js';
import { TOOL_SLUG_ES } from '/home/hatch/workspace/utility-hub/lib/slug-map.js';
import { rucStats } from '/home/hatch/workspace/utility-hub/lib/calculations.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

const en = getTool('ruc-validator');
t('EN entry loads', () => assert.ok(en));
t('EN calcKey', () => assert.equal(en.calcKey, 'rucStats'));
t('EN customComponent', () => assert.equal(en.customComponent, 'ruc-ruc'));
t('EN customComponent matches ruc- dispatch prefix', () => assert.ok(en.customComponent.startsWith('ruc-')));
t('EN category', () => assert.equal(en.category, 'Finance Tools'));
t('EN badge', () => assert.equal(en.badge, '01'));
t('EN lastReviewed', () => assert.equal(en.lastReviewed, '2026-12-08'));
t('EN calculate is a function', () => assert.equal(typeof en.calculate, 'function'));
t('EN calculate is rucStats', () => assert.equal(en.calculate, rucStats));
t('EN explainer is 3 paragraphs', () => assert.equal(en.explainer.split('\n\n').length, 3));
t('EN FAQs are 6', () => assert.equal(en.faqs.length, 6));
t('EN explainer has no literal backslash-n', () => assert.ok(!en.explainer.includes('\\n')));
t('EN has no em-dash', () => assert.ok(!/—/.test(en.explainer + en.metaTitle + en.metaDescription + en.tagline + en.faqs.map((f) => f.q + f.a).join(''))));
t('EN metaTitle matches house pattern', () => assert.equal(en.metaTitle, 'Peru RUC Validator Online Free [Check Digit, Bulk]'));
t('EN metaTitle is 70 chars or under', () => assert.ok(en.metaTitle.length <= 70, 'got ' + en.metaTitle.length));
t('EN explainer word count is 300-500', () => {
  const words = en.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 300 && words <= 500, 'got ' + words);
});
t('EN explainer states the 20131312955 example and sum 94', () => {
  assert.ok(en.explainer.includes('20131312955'));
  assert.ok(en.explainer.includes('94'));
});
t('EN explainer states the 20615614841 example and sum 154', () => {
  assert.ok(en.explainer.includes('20615614841'));
  assert.ok(en.explainer.includes('154'));
});
t('EN explainer states the 1-in-11 honesty line', () => assert.ok(en.explainer.includes('1 time in 11')));
t('EN explainer states the SUNAT Consulta RUC honesty line', () => assert.ok(en.explainer.includes('SUNAT Consulta RUC')));
t('EN explainer states the prefix rule', () => {
  assert.ok(en.explainer.includes('10, 15, 16 or 17'));
  assert.ok(en.explainer.includes('20'));
});
t('EN explainer links RFC Validator', () => assert.ok(en.explainer.includes('RFC Validator')));
t('EN explainer links CURP Validator', () => assert.ok(en.explainer.includes('CURP Validator')));
t('EN explainer links CLABE Validator', () => assert.ok(en.explainer.includes('CLABE Validator')));
t('EN explainer links ORCID iD Validator', () => assert.ok(en.explainer.includes('ORCID iD Validator')));
t('EN explainer links Pay Stub Generator', () => assert.ok(en.explainer.includes('Pay Stub Generator')));
t('EN keywords include peru ruc validator and consulta ruc', () => {
  assert.ok(en.keywords.includes('peru ruc validator'));
  assert.ok(en.keywords.includes('consulta ruc'));
});
t('EN slug is unique in registry', () => assert.equal(TOOLS.filter((x) => x.slug === 'ruc-validator').length, 1));
t('EN rucStats outputs include the sample verdict', () => {
  const out = rucStats({}, 'en');
  assert.ok(out.outputs.some((o) => o.value === 'Valid'));
  assert.ok(out.outputs.some((o) => o.value === '94'));
});
t('EN rucStats ES labels differ', () => {
  const out = rucStats({}, 'es');
  assert.ok(out.outputs.some((o) => o.value === 'Valid'));
  assert.ok(out.note.includes('Solo vista previa'));
});

const es = getToolEs('validador-de-ruc');
t('ES entry loads', () => assert.ok(es));
t('ES enSlug', () => assert.equal(es.enSlug, 'ruc-validator'));
t('ES calcKey', () => assert.equal(es.calcKey, 'rucStats'));
t('ES customComponent', () => assert.equal(es.customComponent, 'ruc-ruc'));
t('ES customComponent matches ruc- dispatch prefix', () => assert.ok(es.customComponent.startsWith('ruc-')));
t('ES category', () => assert.equal(es.category, 'Herramientas de Finanzas'));
t('ES explainer is 3 paragraphs', () => assert.equal(es.explainer.split('\n\n').length, 3));
t('ES FAQs are 6', () => assert.equal(es.faqs.length, 6));
t('ES explainer has no literal backslash-n', () => assert.ok(!es.explainer.includes('\\n')));
t('ES has no em-dash', () => assert.ok(!/—/.test(es.explainer + es.metaTitle + es.metaDescription + es.tagline + es.faqs.map((f) => f.q + f.a).join(''))));
t('ES metaTitle matches house pattern', () => assert.equal(es.metaTitle, 'Validador de RUC Perú en Línea Gratis [Dígito, Masivo]'));
t('ES metaTitle is 70 chars or under', () => assert.ok(es.metaTitle.length <= 70, 'got ' + es.metaTitle.length));
t('ES name', () => assert.equal(es.name, 'Validador de RUC de Perú'));
t('ES explainer word count is 300-500', () => {
  const words = es.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 300 && words <= 500, 'got ' + words);
});
t('ES explainer states the 20131312955 example', () => assert.ok(es.explainer.includes('20131312955')));
t('ES explainer states the 1-in-11 honesty line', () => assert.ok(es.explainer.includes('1 vez de cada 11')));
t('ES explainer links Validador de RFC', () => assert.ok(es.explainer.includes('Validador de RFC')));
t('ES explainer links Validador de CURP', () => assert.ok(es.explainer.includes('Validador de CURP')));
t('ES explainer links Validador de CLABE', () => assert.ok(es.explainer.includes('Validador de CLABE')));
t('ES explainer links Validador de ORCID iD', () => assert.ok(es.explainer.includes('Validador de ORCID iD')));
t('ES explainer links Generador de Recibo de Pago', () => assert.ok(es.explainer.includes('Generador de Recibo de Pago')));
t('ES calculate is rucStats', () => assert.equal(es.calculate, rucStats));
t('ES slug is unique in registry', () => assert.equal(TOOLS_ES.filter((x) => x.slug === 'validador-de-ruc').length, 1));

t('slug map EN -> ES', () => assert.equal(TOOL_SLUG_ES['ruc-validator'], 'validador-de-ruc'));

/* Neighbor entries byte-intact: the ORCID entry added in de54caf
   and the RFC entry added in cba2a08 must be untouched by this change. */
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
const rfcEn = getTool('rfc-validator');
t('neighbor EN rfc entry intact', () => {
  assert.equal(rfcEn.customComponent, 'rfc-rfc');
  assert.equal(rfcEn.calcKey, 'rfcStats');
  assert.equal(rfcEn.name, 'RFC Validator');
  assert.equal(rfcEn.category, 'Finance Tools');
  assert.equal(rfcEn.lastReviewed, '2026-12-06');
  assert.equal(rfcEn.explainer.split('\n\n').length, 3);
  assert.equal(rfcEn.faqs.length, 6);
});
const rfcEs = getToolEs('validador-de-rfc');
t('neighbor ES rfc entry intact', () => {
  assert.equal(rfcEs.customComponent, 'rfc-rfc');
  assert.equal(rfcEs.calcKey, 'rfcStats');
  assert.equal(rfcEs.enSlug, 'rfc-validator');
  assert.equal(rfcEs.explainer.split('\n\n').length, 3);
  assert.equal(rfcEs.faqs.length, 6);
});

console.log('ruc-registry: ' + n + ' assertions passed');
