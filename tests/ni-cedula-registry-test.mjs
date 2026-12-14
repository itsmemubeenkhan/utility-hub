import assert from 'node:assert/strict';
import { getTool, TOOLS } from '/home/hatch/workspace/utility-hub/lib/tools.js';
import { getToolEs, TOOLS_ES } from '/home/hatch/workspace/utility-hub/lib/tools.es.js';
import { TOOL_SLUG_ES } from '/home/hatch/workspace/utility-hub/lib/slug-map.js';
import { niCedulaStats } from '/home/hatch/workspace/utility-hub/lib/calculations.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

const en = getTool('nicaragua-cedula-validator');
t('EN entry loads', () => assert.ok(en));
t('EN calcKey', () => assert.equal(en.calcKey, 'niCedulaStats'));
t('EN customComponent', () => assert.equal(en.customComponent, 'ni-cedula-validator'));
t('EN customComponent matches ni-cedula- dispatch prefix', () => assert.ok(en.customComponent.startsWith('ni-cedula-')));
t('EN customComponent does not collide with sibling dispatch prefixes', () => {
  for (const p of ['do-rnc-', 'gt-nit-', 'uy-rut-', 'rif-', 'ruc-', 'rfc-', 'curp-', 'clabe-']) {
    assert.ok(!en.customComponent.startsWith(p), p);
  }
});
t('EN category', () => assert.equal(en.category, 'Finance Tools'));
t('EN badge', () => assert.equal(en.badge, '01'));
t('EN lastReviewed', () => assert.equal(en.lastReviewed, '2026-12-14'));
t('EN calculate is a function', () => assert.equal(typeof en.calculate, 'function'));
t('EN calculate is niCedulaStats', () => assert.equal(en.calculate, niCedulaStats));
t('EN explainer is 3 paragraphs', () => assert.equal(en.explainer.split('\n\n').length, 3));
t('EN FAQs are 6', () => assert.equal(en.faqs.length, 6));
t('EN explainer has no literal backslash-n', () => assert.ok(!en.explainer.includes('\\n')));
t('EN has no em-dash', () => assert.ok(!/\u2014/.test(en.explainer + en.metaTitle + en.metaDescription + en.tagline + en.faqs.map((f) => f.q + f.a).join(''))));
t('EN metaTitle matches house pattern', () => assert.equal(en.metaTitle, 'Nicaragua Cedula Validator Online Free [Check Letter, Bulk]'));
t('EN metaTitle is 70 chars or under', () => assert.ok(en.metaTitle.length <= 70, 'got ' + en.metaTitle.length));
t('EN explainer word count is 480-500', () => {
  const words = en.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 480 && words <= 500, 'got ' + words);
});
t('EN explainer states the sample and remainder 12', () => {
  assert.ok(en.explainer.includes('001-010190-0001N'));
  assert.ok(en.explainer.includes('remainder is 12'));
  assert.ok(en.explainer.includes('ABCDEFGHJKLMNPQRSTUVWXY'));
});
t('EN explainer states excluded letters and leap-year rule', () => {
  assert.ok(en.explainer.includes('excludes I, O, Z'));
  assert.ok(en.explainer.includes('001-290200-0000T'));
  assert.ok(en.explainer.includes('2000 was a leap year'));
});
t('EN explainer states the CSE unofficial-formula honesty lines', () => {
  assert.ok(en.explainer.includes('CSE does not publish'));
  assert.ok(en.explainer.includes('strong typo warning'));
  assert.ok(en.explainer.includes('not proof the cedula is fake'));
  assert.ok(en.explainer.includes('never that the cedula exists, is active, or belongs to a person'));
  assert.ok(en.explainer.includes('Only CSE records confirm that'));
});
t('EN explainer states municipality 888 and 000 honesty', () => {
  assert.ok(en.explainer.includes('888 appears in a single source'));
  assert.ok(en.explainer.includes('only 000 is flagged'));
});
t('EN explainer states candidates-only birth year and personal data', () => {
  assert.ok(en.explainer.includes('candidate'));
  assert.ok(en.explainer.includes('personal data'));
  assert.ok(en.explainer.includes('only check numbers you are entitled to handle'));
});
t('EN explainer states the 1-in-23 honesty line', () => assert.ok(en.explainer.includes('1 time in 23')));
t('EN explainer links Dominican RNC Validator', () => assert.ok(en.explainer.includes('Dominican RNC Validator')));
t('EN explainer links Guatemala NIT Validator', () => assert.ok(en.explainer.includes('Guatemala NIT Validator')));
t('EN explainer links Uruguay RUT Validator', () => assert.ok(en.explainer.includes('Uruguay RUT Validator')));
t('EN explainer links Venezuela RIF Validator', () => assert.ok(en.explainer.includes('Venezuela RIF Validator')));
t('EN explainer links Paraguay RUC Validator', () => assert.ok(en.explainer.includes('Paraguay RUC Validator')));
t('EN keywords include nicaragua cedula validator', () => {
  assert.ok(en.keywords.includes('nicaragua cedula validator'));
  assert.ok(en.keywords.includes('validar cedula nicaragua'));
});
t('EN slug is unique in registry', () => assert.equal(TOOLS.filter((x) => x.slug === 'nicaragua-cedula-validator').length, 1));
t('EN niCedulaStats outputs include the sample verdict', () => {
  const out = niCedulaStats({}, 'en');
  assert.ok(out.outputs.some((o) => o.value === 'Valid'));
  assert.ok(out.outputs.some((o) => o.value === '12'));
});
t('EN niCedulaStats ES labels differ', () => {
  const out = niCedulaStats({}, 'es');
  assert.ok(out.outputs.some((o) => o.value === 'Valid'));
  assert.ok(out.note.includes('Solo vista previa'));
});

const es = getToolEs('validador-de-cedula-nicaragua');
t('ES entry loads', () => assert.ok(es));
t('ES enSlug', () => assert.equal(es.enSlug, 'nicaragua-cedula-validator'));
t('ES calcKey', () => assert.equal(es.calcKey, 'niCedulaStats'));
t('ES customComponent', () => assert.equal(es.customComponent, 'ni-cedula-validator'));
t('ES customComponent matches ni-cedula- dispatch prefix', () => assert.ok(es.customComponent.startsWith('ni-cedula-')));
t('ES category', () => assert.equal(es.category, 'Herramientas de Finanzas'));
t('ES lastReviewed', () => assert.equal(es.lastReviewed, '2026-12-14'));
t('ES explainer is 3 paragraphs', () => assert.equal(es.explainer.split('\n\n').length, 3));
t('ES FAQs are 6', () => assert.equal(es.faqs.length, 6));
t('ES explainer has no literal backslash-n', () => assert.ok(!es.explainer.includes('\\n')));
t('ES has no em-dash', () => assert.ok(!/\u2014/.test(es.explainer + es.metaTitle + es.metaDescription + es.tagline + es.faqs.map((f) => f.q + f.a).join(''))));
t('ES metaTitle matches house pattern', () => assert.equal(es.metaTitle, 'Validador de Cédula Nicaragua en Línea Gratis [Letra, Masivo]'));
t('ES metaTitle is 70 chars or under', () => assert.ok(es.metaTitle.length <= 70, 'got ' + es.metaTitle.length));
t('ES explainer word count is 480-500', () => {
  const words = es.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 480 && words <= 500, 'got ' + words);
});
t('ES explainer states the sample and remainder 12', () => {
  assert.ok(es.explainer.includes('001-010190-0001N'));
  assert.ok(es.explainer.includes('residuo es 12'));
});
t('ES explainer states cedula with accents', () => {
  assert.ok(es.explainer.includes('cédula'));
  assert.ok(es.explainer.includes('001-290200-0000T'));
});
t('ES explainer states the CSE honesty lines', () => {
  assert.ok(es.explainer.includes('CSE no publica'));
  assert.ok(es.explainer.includes('fuerte advertencia de tipeo'));
  assert.ok(es.explainer.includes('Solo los registros del CSE confirman eso'));
  assert.ok(es.explainer.includes('888 aparece en una sola fuente'));
  assert.ok(es.explainer.includes('solo 000 se marca'));
});
t('ES explainer links sibling validators', () => {
  assert.ok(es.explainer.includes('Validador de RNC Dominicano'));
  assert.ok(es.explainer.includes('Validador de NIT de Guatemala'));
  assert.ok(es.explainer.includes('Validador de RUT de Uruguay'));
  assert.ok(es.explainer.includes('Validador de RIF de Venezuela'));
  assert.ok(es.explainer.includes('Validador de RUC de Paraguay'));
});
t('ES slug is unique in registry', () => assert.equal(TOOLS_ES.filter((x) => x.slug === 'validador-de-cedula-nicaragua').length, 1));
t('ES calculate resolves via calcKey', () => assert.equal(typeof es.calculate, 'function'));

t('slug-map maps EN to ES', () => assert.equal(TOOL_SLUG_ES['nicaragua-cedula-validator'], 'validador-de-cedula-nicaragua'));

const doEn = getTool('dominican-rnc-validator');
t('neighbor EN do-rnc entry intact', () => {
  assert.equal(doEn.customComponent, 'do-rnc-validator');
  assert.equal(doEn.calcKey, 'doRncStats');
  assert.equal(doEn.explainer.split('\n\n').length, 3);
  assert.equal(doEn.faqs.length, 6);
  assert.equal(doEn.metaTitle, 'Dominican RNC Validator Online Free [Check Digit, Bulk]');
});
const doEs = getToolEs('validador-de-rnc-dominicano');
t('neighbor ES do-rnc entry intact', () => {
  assert.equal(doEs.customComponent, 'do-rnc-validator');
  assert.equal(doEs.enSlug, 'dominican-rnc-validator');
  assert.equal(doEs.faqs.length, 6);
});

console.log('ni-cedula-registry: ' + n + ' assertions passed');
