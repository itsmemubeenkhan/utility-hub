import assert from 'node:assert/strict';
import { getTool, TOOLS } from '/home/hatch/workspace/utility-hub/lib/tools.js';
import { getToolEs, TOOLS_ES } from '/home/hatch/workspace/utility-hub/lib/tools.es.js';
import { TOOL_SLUG_ES } from '/home/hatch/workspace/utility-hub/lib/slug-map.js';
import { orcidStats } from '/home/hatch/workspace/utility-hub/lib/calculations.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

const en = getTool('orcid-validator');
t('EN entry loads', () => assert.ok(en));
t('EN calcKey', () => assert.equal(en.calcKey, 'orcidStats'));
t('EN customComponent', () => assert.equal(en.customComponent, 'orcid-orcid'));
t('EN customComponent matches orcid- dispatch prefix', () => assert.ok(en.customComponent.startsWith('orcid-')));
t('EN category', () => assert.equal(en.category, 'Developer Tools'));
t('EN badge', () => assert.equal(en.badge, '01'));
t('EN lastReviewed', () => assert.equal(en.lastReviewed, '2026-12-07'));
t('EN calculate is a function', () => assert.equal(typeof en.calculate, 'function'));
t('EN calculate is orcidStats', () => assert.equal(en.calculate, orcidStats));
t('EN explainer is 3 paragraphs', () => assert.equal(en.explainer.split('\n\n').length, 3));
t('EN FAQs are 6', () => assert.equal(en.faqs.length, 6));
t('EN explainer has no literal backslash-n', () => assert.ok(!en.explainer.includes('\\n')));
t('EN has no em-dash', () => assert.ok(!/—/.test(en.explainer + en.metaTitle + en.metaDescription + en.tagline + en.faqs.map((f) => f.q + f.a).join(''))));
t('EN metaTitle matches house pattern', () => assert.equal(en.metaTitle, 'ORCID iD Validator Online Free [Check Digit, ISNI, Bulk]'));
t('EN metaTitle is 70 chars or under', () => assert.ok(en.metaTitle.length <= 70, 'got ' + en.metaTitle.length));
t('EN explainer word count is 300-500', () => {
  const words = en.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 300 && words <= 500, 'got ' + words);
});
t('EN explainer states the 0000-0002-1825-0097 example and total 1314', () => {
  assert.ok(en.explainer.includes('0000-0002-1825-0097'));
  assert.ok(en.explainer.includes('1314'));
});
t('EN FAQ states the X example 0000-0002-1694-233X and total 1410', () => {
  const faqText = en.faqs.map((f) => f.q + f.a).join(' ');
  assert.ok(faqText.includes('0000-0002-1694-233X'));
  assert.ok(faqText.includes('1410'));
});
t('EN explainer states the 1-in-11 honesty line', () => assert.ok(en.explainer.includes('1 time in 11')));
t('EN explainer states the ISNI same-math line', () => assert.ok(en.explainer.includes('same math')));
t('EN explainer links ISBN Validator and Converter', () => assert.ok(en.explainer.includes('ISBN Validator and Converter')));
t('EN explainer links SWIFT/BIC Code Validator', () => assert.ok(en.explainer.includes('SWIFT/BIC Code Validator')));
t('EN explainer links RFC Validator', () => assert.ok(en.explainer.includes('RFC Validator')));
t('EN keywords include orcid validator and isni validator', () => {
  assert.ok(en.keywords.includes('orcid validator'));
  assert.ok(en.keywords.includes('isni validator'));
});
t('EN slug is unique in registry', () => assert.equal(TOOLS.filter((x) => x.slug === 'orcid-validator').length, 1));
t('EN orcidStats outputs include the sample verdict', () => {
  const out = orcidStats({}, 'en');
  assert.ok(out.outputs.some((o) => o.value === 'Valid'));
  assert.ok(out.outputs.some((o) => o.value === '1314'));
});
t('EN orcidStats ES labels differ', () => {
  const out = orcidStats({}, 'es');
  assert.ok(out.outputs.some((o) => o.value === 'Valid'));
  assert.ok(out.note.includes('Solo vista previa'));
});

const es = getToolEs('validador-de-orcid');
t('ES entry loads', () => assert.ok(es));
t('ES enSlug', () => assert.equal(es.enSlug, 'orcid-validator'));
t('ES calcKey', () => assert.equal(es.calcKey, 'orcidStats'));
t('ES customComponent', () => assert.equal(es.customComponent, 'orcid-orcid'));
t('ES customComponent matches orcid- dispatch prefix', () => assert.ok(es.customComponent.startsWith('orcid-')));
t('ES category', () => assert.equal(es.category, 'Herramientas de Desarrollo'));
t('ES explainer is 3 paragraphs', () => assert.equal(es.explainer.split('\n\n').length, 3));
t('ES FAQs are 6', () => assert.equal(es.faqs.length, 6));
t('ES explainer has no literal backslash-n', () => assert.ok(!es.explainer.includes('\\n')));
t('ES has no em-dash', () => assert.ok(!/—/.test(es.explainer + es.metaTitle + es.metaDescription + es.tagline + es.faqs.map((f) => f.q + f.a).join(''))));
t('ES metaTitle matches house pattern', () => assert.equal(es.metaTitle, 'Validador de ORCID en Línea Gratis [Dígito, ISNI, Masivo]'));
t('ES metaTitle is 70 chars or under', () => assert.ok(es.metaTitle.length <= 70, 'got ' + es.metaTitle.length));
t('ES name', () => assert.equal(es.name, 'Validador de ORCID iD'));
t('ES explainer word count is 300-500', () => {
  const words = es.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 300 && words <= 500, 'got ' + words);
});
t('ES explainer states the 0000-0002-1825-0097 example', () => assert.ok(es.explainer.includes('0000-0002-1825-0097')));
t('ES explainer states the 1-in-11 honesty line', () => assert.ok(es.explainer.includes('1 vez de cada 11')));
t('ES explainer links Validador y Convertidor de ISBN', () => assert.ok(es.explainer.includes('Validador y Convertidor de ISBN')));
t('ES explainer links Validador de Código SWIFT/BIC', () => assert.ok(es.explainer.includes('Validador de Código SWIFT/BIC')));
t('ES explainer links Validador de RFC', () => assert.ok(es.explainer.includes('Validador de RFC')));
t('ES calculate is orcidStats', () => assert.equal(es.calculate, orcidStats));
t('ES slug is unique in registry', () => assert.equal(TOOLS_ES.filter((x) => x.slug === 'validador-de-orcid').length, 1));

t('slug map EN -> ES', () => assert.equal(TOOL_SLUG_ES['orcid-validator'], 'validador-de-orcid'));

/* Neighbor entries byte-intact: the RFC entry added in cba2a08 and
   the CURP entry added in 530de9a must be untouched by this change. */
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

console.log('orcid-registry: ' + n + ' assertions passed');
