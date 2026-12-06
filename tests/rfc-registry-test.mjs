import assert from 'node:assert/strict';
import { getTool, TOOLS } from '/home/hatch/workspace/utility-hub/lib/tools.js';
import { getToolEs, TOOLS_ES } from '/home/hatch/workspace/utility-hub/lib/tools.es.js';
import { TOOL_SLUG_ES } from '/home/hatch/workspace/utility-hub/lib/slug-map.js';
import { rfcStats } from '/home/hatch/workspace/utility-hub/lib/calculations.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

const en = getTool('rfc-validator');
t('EN entry loads', () => assert.ok(en));
t('EN calcKey', () => assert.equal(en.calcKey, 'rfcStats'));
t('EN customComponent', () => assert.equal(en.customComponent, 'rfc-rfc'));
t('EN customComponent matches rfc- dispatch prefix', () => assert.ok(en.customComponent.startsWith('rfc-')));
t('EN category', () => assert.equal(en.category, 'Finance Tools'));
t('EN badge', () => assert.equal(en.badge, '01'));
t('EN lastReviewed', () => assert.equal(en.lastReviewed, '2026-12-06'));
t('EN calculate is a function', () => assert.equal(typeof en.calculate, 'function'));
t('EN calculate is rfcStats', () => assert.equal(en.calculate, rfcStats));
t('EN explainer is 3 paragraphs', () => assert.equal(en.explainer.split('\n\n').length, 3));
t('EN FAQs are 6', () => assert.equal(en.faqs.length, 6));
t('EN explainer has no literal backslash-n', () => assert.ok(!en.explainer.includes('\\n')));
t('EN has no em-dash', () => assert.ok(!/—/.test(en.explainer + en.metaTitle + en.metaDescription + en.tagline + en.faqs.map((f) => f.q + f.a).join(''))));
t('EN metaTitle matches house pattern', () => assert.equal(en.metaTitle, 'RFC Validator Online Free [Check Digit, Decode, Bulk]'));
t('EN metaTitle is 70 chars or under', () => assert.ok(en.metaTitle.length <= 70, 'got ' + en.metaTitle.length));
t('EN explainer word count is 300-500', () => {
  const words = en.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 300 && words <= 500, 'got ' + words);
});
t('EN explainer states the GODE561231GR8 example and sum 1026', () => {
  assert.ok(en.explainer.includes('GODE561231GR8'));
  assert.ok(en.explainer.includes('1026'));
});
t('EN FAQ states the moral example MAB9307148T4 and sum 1217', () => {
  const faqText = en.faqs.map((f) => f.q + f.a).join(' ');
  assert.ok(faqText.includes('MAB9307148T4'));
  assert.ok(faqText.includes('1217'));
});
t('EN explainer states the 1-in-11 honesty line', () => assert.ok(en.explainer.includes('1 time in 11')));
t('EN explainer states the generic XAXX010101000 handling', () => assert.ok(en.explainer.includes('XAXX010101000')));
t('EN explainer states the generic XEXX010101000 handling', () => assert.ok(en.explainer.includes('XEXX010101000')));
t('EN explainer links CURP Validator', () => assert.ok(en.explainer.includes('CURP Validator')));
t('EN explainer links CLABE Validator', () => assert.ok(en.explainer.includes('CLABE Validator')));
t('EN explainer links Pay Stub Generator', () => assert.ok(en.explainer.includes('Pay Stub Generator')));
t('EN keywords include rfc validator', () => assert.ok(en.keywords.includes('rfc validator')));
t('EN slug is unique in registry', () => assert.equal(TOOLS.filter((x) => x.slug === 'rfc-validator').length, 1));
t('EN rfcStats outputs include the sample verdict', () => {
  const out = rfcStats({}, 'en');
  assert.ok(out.outputs.some((o) => o.value === 'Valid'));
  assert.ok(out.outputs.some((o) => o.value === '1956-12-31'));
});
t('EN rfcStats ES labels differ', () => {
  const out = rfcStats({}, 'es');
  assert.ok(out.outputs.some((o) => o.value === 'Valid'));
  assert.ok(out.note.includes('Solo vista previa'));
});

const es = getToolEs('validador-de-rfc');
t('ES entry loads', () => assert.ok(es));
t('ES enSlug', () => assert.equal(es.enSlug, 'rfc-validator'));
t('ES calcKey', () => assert.equal(es.calcKey, 'rfcStats'));
t('ES customComponent', () => assert.equal(es.customComponent, 'rfc-rfc'));
t('ES customComponent matches rfc- dispatch prefix', () => assert.ok(es.customComponent.startsWith('rfc-')));
t('ES category', () => assert.equal(es.category, 'Herramientas de Finanzas'));
t('ES explainer is 3 paragraphs', () => assert.equal(es.explainer.split('\n\n').length, 3));
t('ES FAQs are 6', () => assert.equal(es.faqs.length, 6));
t('ES explainer has no literal backslash-n', () => assert.ok(!es.explainer.includes('\\n')));
t('ES has no em-dash', () => assert.ok(!/—/.test(es.explainer + es.metaTitle + es.metaDescription + es.tagline + es.faqs.map((f) => f.q + f.a).join(''))));
t('ES metaTitle matches house pattern', () => assert.equal(es.metaTitle, 'Validador de RFC en Línea Gratis [Dígito, Datos, Masivo]'));
t('ES metaTitle is 70 chars or under', () => assert.ok(es.metaTitle.length <= 70, 'got ' + es.metaTitle.length));
t('ES name', () => assert.equal(es.name, 'Validador de RFC'));
t('ES explainer word count is 300-500', () => {
  const words = es.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 300 && words <= 500, 'got ' + words);
});
t('ES explainer states the GODE561231GR8 example', () => assert.ok(es.explainer.includes('GODE561231GR8')));
t('ES explainer states the 1-in-11 honesty line', () => assert.ok(es.explainer.includes('1 vez de cada 11')));
t('ES explainer links Validador de CURP', () => assert.ok(es.explainer.includes('Validador de CURP')));
t('ES explainer links Validador de CLABE', () => assert.ok(es.explainer.includes('Validador de CLABE')));
t('ES explainer links Generador de Recibo de Pago', () => assert.ok(es.explainer.includes('Generador de Recibo de Pago')));
t('ES calculate is rfcStats', () => assert.equal(es.calculate, rfcStats));
t('ES slug is unique in registry', () => assert.equal(TOOLS_ES.filter((x) => x.slug === 'validador-de-rfc').length, 1));

t('slug map EN -> ES', () => assert.equal(TOOL_SLUG_ES['rfc-validator'], 'validador-de-rfc'));

/* Neighbor entries byte-intact: the CURP entry added in 530de9a and
   the CLABE entry added in af9cbbc must be untouched by this change. */
const curpEn = getTool('curp-validator');
t('neighbor EN curp entry intact', () => {
  assert.equal(curpEn.customComponent, 'curp-curp');
  assert.equal(curpEn.calcKey, 'curpStats');
  assert.equal(curpEn.name, 'CURP Validator');
  assert.equal(curpEn.category, 'Finance Tools');
  assert.equal(curpEn.lastReviewed, '2026-12-05');
  assert.equal(curpEn.explainer.split('\n\n').length, 3);
  assert.equal(curpEn.faqs.length, 6);
});
const curpEs = getToolEs('validador-de-curp');
t('neighbor ES curp entry intact', () => {
  assert.equal(curpEs.customComponent, 'curp-curp');
  assert.equal(curpEs.calcKey, 'curpStats');
  assert.equal(curpEs.enSlug, 'curp-validator');
  assert.equal(curpEs.explainer.split('\n\n').length, 3);
  assert.equal(curpEs.faqs.length, 6);
});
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

console.log('rfc-registry: ' + n + ' assertions passed');
