import assert from 'node:assert/strict';
import { getTool, TOOLS } from '/home/hatch/workspace/utility-hub/lib/tools.js';
import { getToolEs, TOOLS_ES } from '/home/hatch/workspace/utility-hub/lib/tools.es.js';
import { TOOL_SLUG_ES } from '/home/hatch/workspace/utility-hub/lib/slug-map.js';
import { clabeStats } from '/home/hatch/workspace/utility-hub/lib/calculations.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

const en = getTool('clabe-validator');
t('EN entry loads', () => assert.ok(en));
t('EN calcKey', () => assert.equal(en.calcKey, 'clabeStats'));
t('EN customComponent', () => assert.equal(en.customComponent, 'clabe-clabe'));
t('EN customComponent matches clabe- dispatch prefix', () => assert.ok(en.customComponent.startsWith('clabe-')));
t('EN category', () => assert.equal(en.category, 'Finance Tools'));
t('EN badge', () => assert.equal(en.badge, '01'));
t('EN lastReviewed', () => assert.equal(en.lastReviewed, '2026-12-04'));
t('EN calculate is a function', () => assert.equal(typeof en.calculate, 'function'));
t('EN calculate is clabeStats', () => assert.equal(en.calculate, clabeStats));
t('EN explainer is 3 paragraphs', () => assert.equal(en.explainer.split('\n\n').length, 3));
t('EN FAQs are 6', () => assert.equal(en.faqs.length, 6));
t('EN explainer has no literal backslash-n', () => assert.ok(!en.explainer.includes('\\n')));
t('EN has no em-dash', () => assert.ok(!/—/.test(en.explainer + en.metaTitle + en.metaDescription + en.tagline + en.faqs.map((f) => f.q + f.a).join(''))));
t('EN metaTitle matches house pattern', () => assert.equal(en.metaTitle, 'CLABE Validator Online Free [18-Digit Check, Bank Lookup, Bulk]'));
t('EN metaTitle is 70 chars or under', () => assert.ok(en.metaTitle.length <= 70, 'got ' + en.metaTitle.length));
t('EN explainer word count is 300-500', () => {
  const words = en.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 300 && words <= 500, 'got ' + words);
});
t('EN explainer states the 012345678901234568 example and sum 82', () => {
  assert.ok(en.explainer.includes('012345678901234568'));
  assert.ok(en.explainer.includes('82'));
});
t('EN explainer states the 1-in-10 honesty line', () => assert.ok(en.explainer.includes('1 time in 10')));
t('EN explainer links ABA Routing Number Validator', () => assert.ok(en.explainer.includes('ABA Routing Number Validator')));
t('EN explainer links SWIFT/BIC Code Validator', () => assert.ok(en.explainer.includes('SWIFT/BIC Code Validator')));
t('EN explainer links Credit Card Validator', () => assert.ok(en.explainer.includes('Credit Card Validator')));
t('EN explainer links ISBN Validator', () => assert.ok(en.explainer.includes('ISBN Validator')));
t('EN keywords include clabe validator', () => assert.ok(en.keywords.includes('clabe validator')));
t('EN slug is unique in registry', () => assert.equal(TOOLS.filter((x) => x.slug === 'clabe-validator').length, 1));
t('EN clabeStats outputs include the sample verdict', () => {
  const out = clabeStats({}, 'en');
  assert.ok(out.outputs.some((o) => o.value === 'Valid'));
  assert.ok(out.outputs.some((o) => o.value === 'BBVA México'));
});
t('EN clabeStats ES labels differ', () => {
  const out = clabeStats({}, 'es');
  assert.ok(out.outputs.some((o) => o.value === 'Valid'));
  assert.ok(out.note.includes('Solo vista previa'));
});

const es = getToolEs('validador-de-clabe');
t('ES entry loads', () => assert.ok(es));
t('ES enSlug', () => assert.equal(es.enSlug, 'clabe-validator'));
t('ES calcKey', () => assert.equal(es.calcKey, 'clabeStats'));
t('ES customComponent', () => assert.equal(es.customComponent, 'clabe-clabe'));
t('ES customComponent matches clabe- dispatch prefix', () => assert.ok(es.customComponent.startsWith('clabe-')));
t('ES category', () => assert.equal(es.category, 'Herramientas de Finanzas'));
t('ES explainer is 3 paragraphs', () => assert.equal(es.explainer.split('\n\n').length, 3));
t('ES FAQs are 6', () => assert.equal(es.faqs.length, 6));
t('ES explainer has no literal backslash-n', () => assert.ok(!es.explainer.includes('\\n')));
t('ES has no em-dash', () => assert.ok(!/—/.test(es.explainer + es.metaTitle + es.metaDescription + es.tagline + es.faqs.map((f) => f.q + f.a).join(''))));
t('ES metaTitle matches house pattern', () => assert.equal(es.metaTitle, 'Validador de CLABE en Línea Gratis [Dígito de Control, Banco, Masivo]'));
t('ES metaTitle is 70 chars or under', () => assert.ok(es.metaTitle.length <= 70, 'got ' + es.metaTitle.length));
t('ES name', () => assert.equal(es.name, 'Validador de CLABE'));
t('ES explainer word count is 300-500', () => {
  const words = es.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 300 && words <= 500, 'got ' + words);
});
t('ES explainer states the 012345678901234568 example', () => assert.ok(es.explainer.includes('012345678901234568')));
t('ES explainer links Validador de Número de Ruta', () => assert.ok(es.explainer.includes('Validador de Número de Ruta')));
t('ES calculate is clabeStats', () => assert.equal(es.calculate, clabeStats));
t('ES slug is unique in registry', () => assert.equal(TOOLS_ES.filter((x) => x.slug === 'validador-de-clabe').length, 1));

t('slug map EN -> ES', () => assert.equal(TOOL_SLUG_ES['clabe-validator'], 'validador-de-clabe'));

/* Neighbor entries byte-intact: the roman entry added in bc797ba and the
   slug-generator entry before it must be untouched by this change. */
const romanEn = getTool('roman-numeral-converter');
t('neighbor EN roman entry intact', () => {
  assert.equal(romanEn.customComponent, 'roman-roman-numeral');
  assert.equal(romanEn.calcKey, 'romanStats');
  assert.equal(romanEn.name, 'Roman Numeral Converter');
  assert.equal(romanEn.category, 'Text Tools');
  assert.equal(romanEn.lastReviewed, '2026-12-03');
});
const slugEn = getTool('url-slug-generator');
t('neighbor EN slug-generator entry intact', () => {
  assert.equal(slugEn.customComponent, 'sluggen-url-slug');
  assert.equal(slugEn.calcKey, 'slugStats');
  assert.equal(slugEn.name, 'URL Slug Generator');
  assert.equal(slugEn.category, 'Text Tools');
});
const romanEs = getToolEs('convertidor-de-numeros-romanos');
t('neighbor ES roman entry intact', () => {
  assert.equal(romanEs.customComponent, 'roman-roman-numeral');
  assert.equal(romanEs.calcKey, 'romanStats');
  assert.equal(romanEs.enSlug, 'roman-numeral-converter');
});
const slugEs = getToolEs('generador-de-slugs-url');
t('neighbor ES slug-generator entry intact', () => {
  assert.equal(slugEs.customComponent, 'sluggen-url-slug');
  assert.equal(slugEs.calcKey, 'slugStats');
  assert.equal(slugEs.enSlug, 'url-slug-generator');
});

console.log('clabe-registry: ' + n + ' assertions passed');
