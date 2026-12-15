import assert from 'node:assert/strict';
import { getTool, TOOLS } from '/home/hatch/workspace/utility-hub/lib/tools.js';
import { getToolEs, TOOLS_ES } from '/home/hatch/workspace/utility-hub/lib/tools.es.js';
import { TOOL_SLUG_ES } from '/home/hatch/workspace/utility-hub/lib/slug-map.js';
import { paCedulaStats } from '/home/hatch/workspace/utility-hub/lib/calculations.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

const en = getTool('panama-cedula-validator');
t('EN entry loads', () => assert.ok(en));
t('EN calcKey', () => assert.equal(en.calcKey, 'paCedulaStats'));
t('EN customComponent', () => assert.equal(en.customComponent, 'pa-cedula-validator'));
t('EN customComponent matches pa-cedula- dispatch prefix', () => assert.ok(en.customComponent.startsWith('pa-cedula-')));
t('EN customComponent does not collide with sibling dispatch prefixes', () => {
  for (const p of ['ni-cedula-', 'do-rnc-', 'gt-nit-', 'uy-rut-', 'rif-', 'ruc-', 'rfc-', 'curp-', 'clabe-']) {
    assert.ok(!en.customComponent.startsWith(p), p);
  }
});
t('EN category', () => assert.equal(en.category, 'Finance Tools'));
t('EN badge', () => assert.equal(en.badge, '01'));
t('EN lastReviewed', () => assert.equal(en.lastReviewed, '2026-12-15'));
t('EN calculate is a function', () => assert.equal(typeof en.calculate, 'function'));
t('EN calculate is paCedulaStats', () => assert.equal(en.calculate, paCedulaStats));
t('EN explainer is 3 paragraphs', () => assert.equal(en.explainer.split('\n\n').length, 3));
t('EN FAQs are 6', () => assert.equal(en.faqs.length, 6));
t('EN explainer has no literal backslash-n', () => assert.ok(!en.explainer.includes('\\n')));
t('EN has no em-dash', () => assert.ok(!/\u2014/.test(en.explainer + en.metaTitle + en.metaDescription + en.tagline + en.faqs.map((f) => f.q + f.a).join(''))));
t('EN metaTitle matches house pattern', () => assert.equal(en.metaTitle, 'Panama Cedula Validator Online Free [Prefix Decode, Bulk]'));
t('EN metaTitle is 70 chars or under', () => assert.ok(en.metaTitle.length <= 70, 'got ' + en.metaTitle.length));
t('EN explainer word count is 480-500', () => {
  const words = en.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 480 && words <= 500, 'got ' + words);
});
t('EN explainer states the sample and prefix decode', () => {
  assert.ok(en.explainer.includes('8-926-1601'));
  assert.ok(en.explainer.includes('PREFIX-TOMO-ASIENTO'));
  assert.ok(en.explainer.includes('13 Panamá Oeste'));
  assert.ok(en.explainer.includes('PE-5-687'));
  assert.ok(en.explainer.includes('E-8-74258'));
});
t('EN explainer states compact ambiguity and legacy warning', () => {
  assert.ok(en.explainer.includes('89261601 is ambiguous'));
  assert.ok(en.explainer.includes('10-AV-1234-12345'));
  assert.ok(en.explainer.includes('pre-2006 AV series'));
});
t('EN explainer states the no-check-digit honesty lines', () => {
  assert.ok(en.explainer.includes('Panama publishes no check digit'));
  assert.ok(en.explainer.includes('format and structure validation only'));
  assert.ok(en.explainer.includes('never that the cedula exists, is active, or belongs to a person'));
  assert.ok(en.explainer.includes('Only Tribunal Electoral records confirm that'));
});
t('EN explainer states prefixes 10 to 13 unofficial-list honesty', () => {
  assert.ok(en.explainer.includes('prefixes 10 to 13'));
  assert.ok(en.explainer.includes('not in official published lists'));
  assert.ok(en.explainer.includes('older cedulas may differ'));
});
t('EN explainer states RUC DV and personal data', () => {
  assert.ok(en.explainer.includes('2-digit DV assigned by the DGI'));
  assert.ok(en.explainer.includes('never validated'));
  assert.ok(en.explainer.includes('personal data'));
  assert.ok(en.explainer.includes('only check numbers you are entitled to handle'));
});
t('EN explainer links Nicaragua Cedula Validator', () => assert.ok(en.explainer.includes('Nicaragua Cedula Validator')));
t('EN explainer links Dominican RNC Validator', () => assert.ok(en.explainer.includes('Dominican RNC Validator')));
t('EN explainer links Guatemala NIT Validator', () => assert.ok(en.explainer.includes('Guatemala NIT Validator')));
t('EN explainer links Uruguay RUT Validator', () => assert.ok(en.explainer.includes('Uruguay RUT Validator')));
t('EN explainer links Venezuela RIF Validator', () => assert.ok(en.explainer.includes('Venezuela RIF Validator')));
t('EN explainer links Paraguay RUC Validator', () => assert.ok(en.explainer.includes('Paraguay RUC Validator')));
t('EN keywords include panama cedula validator', () => {
  assert.ok(en.keywords.includes('panama cedula validator'));
  assert.ok(en.keywords.includes('validar cedula panama'));
});
t('EN slug is unique in registry', () => assert.equal(TOOLS.filter((x) => x.slug === 'panama-cedula-validator').length, 1));
t('EN paCedulaStats outputs include the sample verdict', () => {
  const out = paCedulaStats({}, 'en');
  assert.ok(out.outputs.some((o) => o.value === 'Valid'));
  assert.ok(out.outputs.some((o) => o.value === 'Panamá'));
});
t('EN paCedulaStats ES labels differ', () => {
  const out = paCedulaStats({}, 'es');
  assert.ok(out.outputs.some((o) => o.value === 'Valid'));
  assert.ok(out.note.includes('Solo vista previa'));
});

const es = getToolEs('validador-de-cedula-panama');
t('ES entry loads', () => assert.ok(es));
t('ES enSlug', () => assert.equal(es.enSlug, 'panama-cedula-validator'));
t('ES calcKey', () => assert.equal(es.calcKey, 'paCedulaStats'));
t('ES customComponent', () => assert.equal(es.customComponent, 'pa-cedula-validator'));
t('ES customComponent matches pa-cedula- dispatch prefix', () => assert.ok(es.customComponent.startsWith('pa-cedula-')));
t('ES category', () => assert.equal(es.category, 'Herramientas de Finanzas'));
t('ES lastReviewed', () => assert.equal(es.lastReviewed, '2026-12-15'));
t('ES explainer is 3 paragraphs', () => assert.equal(es.explainer.split('\n\n').length, 3));
t('ES FAQs are 6', () => assert.equal(es.faqs.length, 6));
t('ES explainer has no literal backslash-n', () => assert.ok(!es.explainer.includes('\\n')));
t('ES has no em-dash', () => assert.ok(!/\u2014/.test(es.explainer + es.metaTitle + es.metaDescription + es.tagline + es.faqs.map((f) => f.q + f.a).join(''))));
t('ES metaTitle matches house pattern', () => assert.equal(es.metaTitle, 'Validador de Cédula Panamá en Línea Gratis [Prefijos, Masivo]'));
t('ES metaTitle is 70 chars or under', () => assert.ok(es.metaTitle.length <= 70, 'got ' + es.metaTitle.length));
t('ES explainer word count is 480-500', () => {
  const words = es.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 480 && words <= 500, 'got ' + words);
});
t('ES explainer states the sample and prefix decode', () => {
  assert.ok(es.explainer.includes('8-926-1601'));
  assert.ok(es.explainer.includes('PREFIJO-TOMO-ASIENTO'));
  assert.ok(es.explainer.includes('13 Panamá Oeste'));
});
t('ES explainer states cedula with accents', () => {
  assert.ok(es.explainer.includes('cédula'));
  assert.ok(es.explainer.includes('10-AV-1234-12345'));
  assert.ok(es.explainer.includes('89261601 es ambigua'));
});
t('ES explainer states the honesty lines', () => {
  assert.ok(es.explainer.includes('Panamá no publica dígito verificador'));
  assert.ok(es.explainer.includes('Solo los registros del Tribunal Electoral confirman eso'));
  assert.ok(es.explainer.includes('prefijos 10 a 13'));
  assert.ok(es.explainer.includes('DV de 2 dígitos asignado por la DGI'));
});
t('ES explainer links sibling validators', () => {
  assert.ok(es.explainer.includes('Validador de Cédula de Nicaragua'));
  assert.ok(es.explainer.includes('Validador de RNC Dominicano'));
  assert.ok(es.explainer.includes('Validador de NIT de Guatemala'));
  assert.ok(es.explainer.includes('Validador de RUT de Uruguay'));
  assert.ok(es.explainer.includes('Validador de RIF de Venezuela'));
  assert.ok(es.explainer.includes('Validador de RUC de Paraguay'));
});
t('ES slug is unique in registry', () => assert.equal(TOOLS_ES.filter((x) => x.slug === 'validador-de-cedula-panama').length, 1));
t('ES calculate resolves via calcKey', () => assert.equal(typeof es.calculate, 'function'));

t('slug-map maps EN to ES', () => assert.equal(TOOL_SLUG_ES['panama-cedula-validator'], 'validador-de-cedula-panama'));

const niEn = getTool('nicaragua-cedula-validator');
t('neighbor EN ni-cedula entry intact', () => {
  assert.equal(niEn.customComponent, 'ni-cedula-validator');
  assert.equal(niEn.calcKey, 'niCedulaStats');
  assert.equal(niEn.explainer.split('\n\n').length, 3);
  assert.equal(niEn.faqs.length, 6);
  assert.equal(niEn.metaTitle, 'Nicaragua Cedula Validator Online Free [Check Letter, Bulk]');
});
const niEs = getToolEs('validador-de-cedula-nicaragua');
t('neighbor ES ni-cedula entry intact', () => {
  assert.equal(niEs.customComponent, 'ni-cedula-validator');
  assert.equal(niEs.enSlug, 'nicaragua-cedula-validator');
  assert.equal(niEs.faqs.length, 6);
});

console.log('pa-cedula-registry: ' + n + ' assertions passed');
