import assert from 'node:assert/strict';
import { getTool, TOOLS } from '/home/hatch/workspace/utility-hub/lib/tools.js';
import { getToolEs } from '/home/hatch/workspace/utility-hub/lib/tools.es.js';
import { TOOL_SLUG_ES } from '/home/hatch/workspace/utility-hub/lib/slug-map.js';
import { romanStats } from '/home/hatch/workspace/utility-hub/lib/calculations.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

const en = getTool('roman-numeral-converter');
t('EN entry loads', () => assert.ok(en));
t('EN calcKey', () => assert.equal(en.calcKey, 'romanStats'));
t('EN customComponent', () => assert.equal(en.customComponent, 'roman-roman-numeral'));
t('EN customComponent matches roman- dispatch prefix', () => assert.ok(en.customComponent.startsWith('roman-')));
t('EN category', () => assert.equal(en.category, 'Text Tools'));
t('EN badge', () => assert.equal(en.badge, 'Rn'));
t('EN lastReviewed', () => assert.equal(en.lastReviewed, '2026-12-03'));
t('EN calculate is a function', () => assert.equal(typeof en.calculate, 'function'));
t('EN calculate is romanStats', () => assert.equal(en.calculate, romanStats));
t('EN explainer is 3 paragraphs', () => assert.equal(en.explainer.split('\n\n').length, 3));
t('EN FAQs are 6', () => assert.equal(en.faqs.length, 6));
t('EN explainer has no literal backslash-n', () => assert.ok(!en.explainer.includes('\\n')));
t('EN has no em-dash', () => assert.ok(!/—/.test(en.explainer + en.metaTitle + en.metaDescription + en.tagline + en.faqs.map((f) => f.q + f.a).join(''))));
t('EN metaTitle matches house pattern', () => assert.equal(en.metaTitle, 'Roman Numeral Converter Online Free [Number to Roman & Back, Date]'));
t('EN metaTitle is 70 chars or under', () => assert.ok(en.metaTitle.length <= 70, 'got ' + en.metaTitle.length));
t('EN explainer word count is 300-500', () => {
  const words = en.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 300 && words <= 500, 'got ' + words);
});
t('EN explainer states the 1994 breakdown', () => assert.ok(en.explainer.includes('M plus CM plus XC plus IV')));
t('EN explainer states the clock IIII quirk', () => assert.ok(en.explainer.includes('IIII')));
t('EN explainer states MCMXCIV', () => assert.ok(en.explainer.includes('MCMXCIV')));
t('EN explainer links Unix Timestamp Converter', () => assert.ok(en.explainer.includes('Unix Timestamp Converter')));
t('EN explainer links Binary to Text Converter', () => assert.ok(en.explainer.includes('Binary to Text Converter')));
t('EN explainer links Case Converter', () => assert.ok(en.explainer.includes('Case Converter')));
t('EN keywords include roman numeral converter', () => assert.ok(en.keywords.includes('roman numeral converter')));
t('EN slug is unique in registry', () => assert.equal(TOOLS.filter((x) => x.slug === 'roman-numeral-converter').length, 1));
t('EN romanStats outputs include MCMXCIV', () => {
  const out = romanStats({}, 'en');
  assert.ok(out.outputs.some((o) => o.value === 'MCMXCIV'));
});
t('EN romanStats ES labels differ', () => {
  const out = romanStats({}, 'es');
  assert.ok(out.outputs.some((o) => o.value === 'MCMXCIV'));
  assert.ok(out.note.includes('Solo vista previa'));
});

const es = getToolEs('convertidor-de-numeros-romanos');
t('ES entry loads', () => assert.ok(es));
t('ES enSlug', () => assert.equal(es.enSlug, 'roman-numeral-converter'));
t('ES calcKey', () => assert.equal(es.calcKey, 'romanStats'));
t('ES customComponent', () => assert.equal(es.customComponent, 'roman-roman-numeral'));
t('ES category', () => assert.equal(es.category, 'Herramientas de texto'));
t('ES explainer is 3 paragraphs', () => assert.equal(es.explainer.split('\n\n').length, 3));
t('ES FAQs are 6', () => assert.equal(es.faqs.length, 6));
t('ES explainer has no literal backslash-n', () => assert.ok(!es.explainer.includes('\\n')));
t('ES has no em-dash', () => assert.ok(!/—/.test(es.explainer + es.metaTitle + es.metaDescription + es.tagline + es.faqs.map((f) => f.q + f.a).join(''))));
t('ES metaTitle matches house pattern', () => assert.equal(es.metaTitle, 'Convertidor de Números Romanos en Línea Gratis [Número a Romano y al Revés]'));
t('ES name', () => assert.equal(es.name, 'Convertidor de Números Romanos'));
t('ES explainer word count is 300-500', () => {
  const words = es.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 300 && words <= 500, 'got ' + words);
});
t('ES explainer states the 1994 breakdown', () => assert.ok(es.explainer.includes('M más CM más XC más IV')));
t('ES explainer links Convertidor de Timestamp Unix', () => assert.ok(es.explainer.includes('Convertidor de Timestamp Unix')));
t('ES calculate is romanStats', () => assert.equal(es.calculate, romanStats));

t('slug map EN -> ES', () => assert.equal(TOOL_SLUG_ES['roman-numeral-converter'], 'convertidor-de-numeros-romanos'));

console.log('roman-registry: ' + n + ' assertions passed');
