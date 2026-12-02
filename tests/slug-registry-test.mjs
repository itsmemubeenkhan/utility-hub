import assert from 'node:assert/strict';
import { getTool, TOOLS } from '/home/hatch/workspace/utility-hub/lib/tools.js';
import { getToolEs } from '/home/hatch/workspace/utility-hub/lib/tools.es.js';
import { TOOL_SLUG_ES } from '/home/hatch/workspace/utility-hub/lib/slug-map.js';
import { slugStats } from '/home/hatch/workspace/utility-hub/lib/calculations.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

const en = getTool('url-slug-generator');
t('EN entry loads', () => assert.ok(en));
t('EN calcKey', () => assert.equal(en.calcKey, 'slugStats'));
t('EN customComponent', () => assert.equal(en.customComponent, 'sluggen-url-slug'));
t('EN customComponent matches sluggen- dispatch prefix', () => assert.ok(en.customComponent.startsWith('sluggen-')));
t('EN customComponent does not collide with url- dispatch', () => assert.ok(!en.customComponent.startsWith('url-')));
t('EN category', () => assert.equal(en.category, 'Text Tools'));
t('EN badge', () => assert.equal(en.badge, 'Sl'));
t('EN lastReviewed', () => assert.equal(en.lastReviewed, '2026-12-02'));
t('EN calculate is a function', () => assert.equal(typeof en.calculate, 'function'));
t('EN calculate is slugStats', () => assert.equal(en.calculate, slugStats));
t('EN explainer is 3 paragraphs', () => assert.equal(en.explainer.split('\n\n').length, 3));
t('EN FAQs are 6', () => assert.equal(en.faqs.length, 6));
t('EN explainer has no literal backslash-n', () => assert.ok(!en.explainer.includes('\\n')));
t('EN has no em-dash', () => assert.ok(!/—/.test(en.explainer + en.metaTitle + en.metaDescription + en.tagline + en.faqs.map((f) => f.q + f.a).join(''))));
t('EN metaTitle matches house pattern', () => assert.equal(en.metaTitle, 'URL Slug Generator Online Free [Clean Slugs, Bulk Mode, No Signup]'));
t('EN explainer word count is 300-500', () => {
  const words = en.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 300 && words <= 500, 'got ' + words);
});
t('EN explainer states the Café sample', () => assert.ok(en.explainer.includes('10-best-cafe-recipes-2026')));
t('EN explainer states the stop-words sample', () => assert.ok(en.explainer.includes('best-guide-home-coffee')));
t('EN explainer states the 75-character warning', () => assert.ok(en.explainer.includes('75 characters')));
t('EN explainer links URL Encoder & Decoder', () => assert.ok(en.explainer.includes('URL Encoder & Decoder')));
t('EN explainer links Case Converter', () => assert.ok(en.explainer.includes('Case Converter')));
t('EN explainer links Word Counter', () => assert.ok(en.explainer.includes('Word Counter')));
t('EN keywords include url slug generator', () => assert.ok(en.keywords.includes('url slug generator')));
t('EN slug is unique in registry', () => assert.equal(TOOLS.filter((x) => x.slug === 'url-slug-generator').length, 1));
t('EN slugStats outputs include the sample slug', () => {
  const out = slugStats({}, 'en');
  assert.ok(out.outputs.some((o) => o.value === '10-best-cafe-recipes-2026'));
});
t('EN slugStats ES labels differ', () => {
  const out = slugStats({}, 'es');
  assert.ok(out.outputs.some((o) => o.value === '10-best-cafe-recipes-2026'));
  assert.ok(out.note.includes('Solo vista previa'));
});

const es = getToolEs('generador-de-slugs-url');
t('ES entry loads', () => assert.ok(es));
t('ES enSlug', () => assert.equal(es.enSlug, 'url-slug-generator'));
t('ES calcKey', () => assert.equal(es.calcKey, 'slugStats'));
t('ES customComponent', () => assert.equal(es.customComponent, 'sluggen-url-slug'));
t('ES category', () => assert.equal(es.category, 'Herramientas de texto'));
t('ES explainer is 3 paragraphs', () => assert.equal(es.explainer.split('\n\n').length, 3));
t('ES FAQs are 6', () => assert.equal(es.faqs.length, 6));
t('ES explainer has no literal backslash-n', () => assert.ok(!es.explainer.includes('\\n')));
t('ES has no em-dash', () => assert.ok(!/—/.test(es.explainer + es.metaTitle + es.metaDescription + es.tagline + es.faqs.map((f) => f.q + f.a).join(''))));
t('ES metaTitle matches house pattern', () => assert.equal(es.metaTitle, 'Generador de Slugs URL en Línea Gratis [Slugs Limpios, Modo Masivo, Sin Registro]'));
t('ES name', () => assert.equal(es.name, 'Generador de Slugs URL'));
t('ES explainer word count is 300-500', () => {
  const words = es.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 300 && words <= 500, 'got ' + words);
});
t('ES explainer states the Café sample', () => assert.ok(es.explainer.includes('10-mejores-recetas-de-cafe-2026')));
t('ES explainer states the stop-words sample', () => assert.ok(es.explainer.includes('mejor-guia-cafe-casa')));
t('ES explainer links Codificador y Decodificador de URL', () => assert.ok(es.explainer.includes('Codificador y Decodificador de URL')));
t('ES calculate is slugStats', () => assert.equal(es.calculate, slugStats));

t('slug map EN -> ES', () => assert.equal(TOOL_SLUG_ES['url-slug-generator'], 'generador-de-slugs-url'));

console.log('slug-registry: ' + n + ' assertions passed');
