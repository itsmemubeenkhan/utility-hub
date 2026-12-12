import assert from 'node:assert/strict';
import { getTool, TOOLS } from '/home/hatch/workspace/utility-hub/lib/tools.js';
import { getToolEs, TOOLS_ES } from '/home/hatch/workspace/utility-hub/lib/tools.es.js';
import { TOOL_SLUG_ES } from '/home/hatch/workspace/utility-hub/lib/slug-map.js';
import { gtNitStats } from '/home/hatch/workspace/utility-hub/lib/calculations.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

const en = getTool('guatemala-nit-validator');
t('EN entry loads', () => assert.ok(en));
t('EN calcKey', () => assert.equal(en.calcKey, 'gtNitStats'));
t('EN customComponent', () => assert.equal(en.customComponent, 'gt-nit-validator'));
t('EN customComponent matches gt-nit- dispatch prefix', () => assert.ok(en.customComponent.startsWith('gt-nit-')));
t('EN customComponent does not collide with uy-rut- rif- ruc- or rfc- dispatch', () => {
  assert.ok(!en.customComponent.startsWith('uy-rut-'));
  assert.ok(!en.customComponent.startsWith('rif-'));
  assert.ok(!en.customComponent.startsWith('ruc-'));
  assert.ok(!en.customComponent.startsWith('rfc-'));
});
t('EN category', () => assert.equal(en.category, 'Finance Tools'));
t('EN badge', () => assert.equal(en.badge, '01'));
t('EN lastReviewed', () => assert.equal(en.lastReviewed, '2026-12-12'));
t('EN calculate is a function', () => assert.equal(typeof en.calculate, 'function'));
t('EN calculate is gtNitStats', () => assert.equal(en.calculate, gtNitStats));
t('EN explainer is 3 paragraphs', () => assert.equal(en.explainer.split('\n\n').length, 3));
t('EN FAQs are 6', () => assert.equal(en.faqs.length, 6));
t('EN explainer has no literal backslash-n', () => assert.ok(!en.explainer.includes('\\n')));
t('EN has no em-dash', () => assert.ok(!/—/.test(en.explainer + en.metaTitle + en.metaDescription + en.tagline + en.faqs.map((f) => f.q + f.a).join(''))));
t('EN metaTitle matches house pattern', () => assert.equal(en.metaTitle, 'Guatemala NIT Validator Online Free [Check Digit, Bulk]'));
t('EN metaTitle is 70 chars or under', () => assert.ok(en.metaTitle.length <= 70, 'got ' + en.metaTitle.length));
t('EN explainer word count is 470-500', () => {
  const words = en.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 470 && words <= 500, 'got ' + words);
});
t('EN explainer states the 123465-K example and sum 78', () => {
  assert.ok(en.explainer.includes('123465-K'));
  assert.ok(en.explainer.includes('78'));
});
t('EN explainer states the 1234567 example and sum 112', () => {
  assert.ok(en.explainer.includes('1234567-9'));
  assert.ok(en.explainer.includes('112'));
});
t('EN explainer states CF Consumidor Final', () => {
  assert.ok(en.explainer.includes('Consumidor Final'));
  assert.ok(en.explainer.includes('C/F'));
});
t('EN explainer states October 2023 CUI note', () => {
  assert.ok(en.explainer.includes('October 2023'));
  assert.ok(en.explainer.includes('first 9 digits of the CUI/DPI'));
  assert.ok(en.explainer.includes('13-digit CUI'));
});
t('EN explainer states the 1-in-11 honesty line', () => assert.ok(en.explainer.includes('1 time in 11')));
t('EN explainer states the SAT consulta honesty line', () => assert.ok(en.explainer.includes('SAT portal consulta CUI/NIT')));
t('EN explainer states the modulo 11 rule', () => assert.ok(en.explainer.includes('modulo 11')));
t('EN explainer links Uruguay RUT Validator', () => assert.ok(en.explainer.includes('Uruguay RUT Validator')));
t('EN explainer links Venezuela RIF Validator', () => assert.ok(en.explainer.includes('Venezuela RIF Validator')));
t('EN explainer links Paraguay RUC Validator', () => assert.ok(en.explainer.includes('Paraguay RUC Validator')));
t('EN explainer links RFC Validator', () => assert.ok(en.explainer.includes('RFC Validator')));
t('EN keywords include guatemala nit validator and consulta nit sat', () => {
  assert.ok(en.keywords.includes('guatemala nit validator'));
  assert.ok(en.keywords.includes('consulta nit sat'));
});
t('EN slug is unique in registry', () => assert.equal(TOOLS.filter((x) => x.slug === 'guatemala-nit-validator').length, 1));
t('EN gtNitStats outputs include the sample verdict', () => {
  const out = gtNitStats({}, 'en');
  assert.ok(out.outputs.some((o) => o.value === 'Valid'));
  assert.ok(out.outputs.some((o) => o.value === '78'));
});
t('EN gtNitStats ES labels differ', () => {
  const out = gtNitStats({}, 'es');
  assert.ok(out.outputs.some((o) => o.value === 'Valid'));
  assert.ok(out.note.includes('Solo vista previa'));
});

const es = getToolEs('validador-de-nit-guatemala');
t('ES entry loads', () => assert.ok(es));
t('ES enSlug', () => assert.equal(es.enSlug, 'guatemala-nit-validator'));
t('ES calcKey', () => assert.equal(es.calcKey, 'gtNitStats'));
t('ES customComponent', () => assert.equal(es.customComponent, 'gt-nit-validator'));
t('ES customComponent matches gt-nit- dispatch prefix', () => assert.ok(es.customComponent.startsWith('gt-nit-')));
t('ES category', () => assert.equal(es.category, 'Herramientas de Finanzas'));
t('ES explainer is 3 paragraphs', () => assert.equal(es.explainer.split('\n\n').length, 3));
t('ES FAQs are 6', () => assert.equal(es.faqs.length, 6));
t('ES explainer has no literal backslash-n', () => assert.ok(!es.explainer.includes('\\n')));
t('ES has no em-dash', () => assert.ok(!/—/.test(es.explainer + es.metaTitle + es.metaDescription + es.tagline + es.faqs.map((f) => f.q + f.a).join(''))));
t('ES metaTitle matches house pattern', () => assert.equal(es.metaTitle, 'Validador de NIT Guatemala en Línea Gratis [Dígito, Masivo]'));
t('ES explainer word count is 470-500', () => {
  const words = es.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 470 && words <= 500, 'got ' + words);
});
t('ES explainer states the example and sums', () => {
  assert.ok(es.explainer.includes('123465-K'));
  assert.ok(es.explainer.includes('112'));
});
t('ES explainer states CF Consumidor Final', () => assert.ok(es.explainer.includes('Consumidor Final')));
t('ES explainer states octubre de 2023 CUI note', () => {
  assert.ok(es.explainer.includes('octubre de 2023'));
  assert.ok(es.explainer.includes('CUI/DPI'));
});
t('ES explainer states the SAT consulta honesty line', () => assert.ok(es.explainer.includes('consulta CUI/NIT del portal de la SAT')));
t('ES slug is unique in registry', () => assert.equal(TOOLS_ES.filter((x) => x.slug === 'validador-de-nit-guatemala').length, 1));
t('ES calculate resolves via calcKey', () => assert.equal(typeof es.calculate, 'function'));

t('slug-map maps EN to ES', () => assert.equal(TOOL_SLUG_ES['guatemala-nit-validator'], 'validador-de-nit-guatemala'));

const uyEn = getTool('uruguay-rut-validator');
t('neighbor EN uy-rut entry intact', () => {
  assert.equal(uyEn.customComponent, 'uy-rut-validator');
  assert.equal(uyEn.calcKey, 'uyRutStats');
  assert.equal(uyEn.explainer.split('\n\n').length, 3);
  assert.equal(uyEn.faqs.length, 6);
  assert.equal(uyEn.metaTitle, 'Uruguay RUT Validator Online Free [Check Digit, Bulk]');
});
const uyEs = getToolEs('validador-de-rut-uruguay');
t('neighbor ES uy-rut entry intact', () => {
  assert.equal(uyEs.customComponent, 'uy-rut-validator');
  assert.equal(uyEs.enSlug, 'uruguay-rut-validator');
  assert.equal(uyEs.faqs.length, 6);
});

console.log('gt-nit-registry: ' + n + ' assertions passed');
