import assert from 'node:assert/strict';
import { getTool, TOOLS } from '/home/hatch/workspace/utility-hub/lib/tools.js';
import { getToolEs, TOOLS_ES } from '/home/hatch/workspace/utility-hub/lib/tools.es.js';
import { TOOL_SLUG_ES } from '/home/hatch/workspace/utility-hub/lib/slug-map.js';
import { crCedulaStats } from '/home/hatch/workspace/utility-hub/lib/calculations.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

const en = getTool('costa-rica-cedula-validator');
t('EN entry loads', () => assert.ok(en));
t('EN calcKey', () => assert.equal(en.calcKey, 'crCedulaStats'));
t('EN customComponent', () => assert.equal(en.customComponent, 'cr-cedula-validator'));
t('EN customComponent matches cr-cedula- dispatch prefix', () => assert.ok(en.customComponent.startsWith('cr-cedula-')));
t('EN customComponent does not collide with sibling dispatch prefixes', () => {
  for (const p of ['pa-cedula-', 'ni-cedula-', 'do-rnc-', 'gt-nit-', 'uy-rut-', 'rif-', 'ruc-', 'rfc-', 'curp-', 'clabe-']) {
    assert.ok(!en.customComponent.startsWith(p), p);
  }
});
t('EN category', () => assert.equal(en.category, 'Finance Tools'));
t('EN badge', () => assert.equal(en.badge, '01'));
t('EN lastReviewed', () => assert.equal(en.lastReviewed, '2026-12-16'));
t('EN calculate is a function', () => assert.equal(typeof en.calculate, 'function'));
t('EN calculate is crCedulaStats', () => assert.equal(en.calculate, crCedulaStats));
t('EN explainer is 3 paragraphs', () => assert.equal(en.explainer.split('\n\n').length, 3));
t('EN FAQs are 6', () => assert.equal(en.faqs.length, 6));
t('EN explainer has no literal backslash-n', () => assert.ok(!en.explainer.includes('\\n')));
t('EN has no em-dash', () => assert.ok(!/\u2014/.test(en.explainer + en.metaTitle + en.metaDescription + en.tagline + en.faqs.map((f) => f.q + f.a).join(''))));
t('EN metaTitle matches house pattern', () => assert.equal(en.metaTitle, 'Costa Rica Cedula Validator Online Free [Juridica, NITE, DIMEX]'));
t('EN metaTitle is 70 chars or under', () => assert.ok(en.metaTitle.length <= 70, 'got ' + en.metaTitle.length));
t('EN explainer word count is 450-500', () => {
  const words = en.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 450 && words <= 500, 'got ' + words);
});
t('EN explainer states the four types and samples', () => {
  assert.ok(en.explainer.includes('1-0234-0567'));
  assert.ok(en.explainer.includes('P-TTTT-AAAA'));
  assert.ok(en.explainer.includes('3-101-123456'));
  assert.ok(en.explainer.includes('3-120-SSSSSS'));
  assert.ok(en.explainer.includes('3-130-SSSSSS'));
  assert.ok(en.explainer.includes('155812345678'));
});
t('EN explainer states first digit decode', () => {
  assert.ok(en.explainer.includes('1 San José'));
  assert.ok(en.explainer.includes('7 Limón'));
  assert.ok(en.explainer.includes('naturalized Costa Rican'));
  assert.ok(en.explainer.includes('special birth registration'));
});
t('EN explainer states warning and NITE-first rules', () => {
  assert.ok(en.explainer.includes('3-999-123456'));
  assert.ok(en.explainer.includes('Classes 120 and 130 are always read as NITE'));
  assert.ok(en.explainer.includes('Sociedad Anónima (S.A.)'));
});
t('EN explainer states the no-check-digit honesty lines', () => {
  assert.ok(en.explainer.includes('Costa Rica publishes no check digit for any of these numbers'));
  assert.ok(en.explainer.includes('format and structure validation only'));
  assert.ok(en.explainer.includes('never that the number exists, is active, or belongs to a holder'));
  assert.ok(en.explainer.includes('Only TSE, Registro Nacional, Hacienda or DGME records confirm that'));
});
t('EN explainer states personal data and browser privacy', () => {
  assert.ok(en.explainer.includes('personal data'));
  assert.ok(en.explainer.includes('only check numbers you are entitled to handle'));
  assert.ok(en.explainer.includes('Everything runs in your browser, nothing is uploaded'));
});
t('EN explainer links Panama Cedula Validator', () => assert.ok(en.explainer.includes('Panama Cedula Validator')));
t('EN explainer links Nicaragua Cedula Validator', () => assert.ok(en.explainer.includes('Nicaragua Cedula Validator')));
t('EN explainer links Dominican RNC Validator', () => assert.ok(en.explainer.includes('Dominican RNC Validator')));
t('EN explainer links Guatemala NIT Validator', () => assert.ok(en.explainer.includes('Guatemala NIT Validator')));
t('EN keywords include costa rica cedula validator', () => {
  assert.ok(en.keywords.includes('costa rica cedula validator'));
  assert.ok(en.keywords.includes('validar cedula costa rica'));
});
t('EN slug is unique in registry', () => assert.equal(TOOLS.filter((x) => x.slug === 'costa-rica-cedula-validator').length, 1));
t('EN crCedulaStats outputs include the sample verdict', () => {
  const out = crCedulaStats({}, 'en');
  assert.ok(out.outputs.some((o) => o.value === 'Valid'));
  assert.ok(out.outputs.some((o) => o.value === 'San José'));
});
t('EN crCedulaStats ES labels differ', () => {
  const out = crCedulaStats({}, 'es');
  assert.ok(out.outputs.some((o) => o.value === 'Valid'));
  assert.ok(out.note.includes('Solo vista previa'));
});

const es = getToolEs('validador-de-cedula-costa-rica');
t('ES entry loads', () => assert.ok(es));
t('ES enSlug', () => assert.equal(es.enSlug, 'costa-rica-cedula-validator'));
t('ES calcKey', () => assert.equal(es.calcKey, 'crCedulaStats'));
t('ES customComponent', () => assert.equal(es.customComponent, 'cr-cedula-validator'));
t('ES customComponent matches cr-cedula- dispatch prefix', () => assert.ok(es.customComponent.startsWith('cr-cedula-')));
t('ES category', () => assert.equal(es.category, 'Herramientas de Finanzas'));
t('ES lastReviewed', () => assert.equal(es.lastReviewed, '2026-12-16'));
t('ES explainer is 3 paragraphs', () => assert.equal(es.explainer.split('\n\n').length, 3));
t('ES FAQs are 6', () => assert.equal(es.faqs.length, 6));
t('ES explainer has no literal backslash-n', () => assert.ok(!es.explainer.includes('\\n')));
t('ES has no em-dash', () => assert.ok(!/\u2014/.test(es.explainer + es.metaTitle + es.metaDescription + es.tagline + es.faqs.map((f) => f.q + f.a).join(''))));
t('ES metaTitle matches house pattern', () => assert.equal(es.metaTitle, 'Validador de Cédula Costa Rica Gratis [Jurídica, NITE, DIMEX]'));
t('ES metaTitle is 70 chars or under', () => assert.ok(es.metaTitle.length <= 70, 'got ' + es.metaTitle.length));
t('ES explainer word count is 450-500', () => {
  const words = es.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 450 && words <= 500, 'got ' + words);
});
t('ES explainer states the samples and decode', () => {
  assert.ok(es.explainer.includes('1-0234-0567'));
  assert.ok(es.explainer.includes('P-TTTT-AAAA'));
  assert.ok(es.explainer.includes('3-101-123456'));
  assert.ok(es.explainer.includes('155812345678'));
  assert.ok(es.explainer.includes('1 San José'));
  assert.ok(es.explainer.includes('3-999-123456'));
});
t('ES explainer states cedula with accents', () => {
  assert.ok(es.explainer.includes('cédula física'));
  assert.ok(es.explainer.includes('cédula jurídica'));
});
t('ES explainer states the honesty lines', () => {
  assert.ok(es.explainer.includes('Costa Rica no publica dígito verificador'));
  assert.ok(es.explainer.includes('Solo los registros del TSE, el Registro Nacional, Hacienda o la DGME confirman eso'));
  assert.ok(es.explainer.includes('datos personales'));
});
t('ES explainer links sibling validators', () => {
  assert.ok(es.explainer.includes('Validador de Cédula de Panamá'));
  assert.ok(es.explainer.includes('Validador de Cédula de Nicaragua'));
  assert.ok(es.explainer.includes('Validador de RNC Dominicano'));
  assert.ok(es.explainer.includes('Validador de NIT de Guatemala'));
});
t('ES slug is unique in registry', () => assert.equal(TOOLS_ES.filter((x) => x.slug === 'validador-de-cedula-costa-rica').length, 1));
t('ES calculate resolves via calcKey', () => assert.equal(typeof es.calculate, 'function'));

t('slug-map maps EN to ES', () => assert.equal(TOOL_SLUG_ES['costa-rica-cedula-validator'], 'validador-de-cedula-costa-rica'));

const paEn = getTool('panama-cedula-validator');
t('neighbor EN pa-cedula entry intact', () => {
  assert.equal(paEn.customComponent, 'pa-cedula-validator');
  assert.equal(paEn.calcKey, 'paCedulaStats');
  assert.equal(paEn.explainer.split('\n\n').length, 3);
  assert.equal(paEn.faqs.length, 6);
  assert.equal(paEn.metaTitle, 'Panama Cedula Validator Online Free [Prefix Decode, Bulk]');
});
const paEs = getToolEs('validador-de-cedula-panama');
t('neighbor ES pa-cedula entry intact', () => {
  assert.equal(paEs.customComponent, 'pa-cedula-validator');
  assert.equal(paEs.enSlug, 'panama-cedula-validator');
  assert.equal(paEs.faqs.length, 6);
});

console.log('cr-cedula-registry: ' + n + ' assertions passed');
