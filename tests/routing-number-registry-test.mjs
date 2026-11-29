import assert from 'node:assert/strict';
import { getTool, TOOLS } from '/home/hatch/workspace/utility-hub/lib/tools.js';
import { getToolEs } from '/home/hatch/workspace/utility-hub/lib/tools.es.js';
import { TOOL_SLUG_ES } from '/home/hatch/workspace/utility-hub/lib/slug-map.js';
import { routingNumberStats } from '/home/hatch/workspace/utility-hub/lib/calculations.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

const en = getTool('routing-number-validator');
t('EN entry loads', () => assert.ok(en));
t('EN calcKey', () => assert.equal(en.calcKey, 'routingNumberStats'));
t('EN customComponent', () => assert.equal(en.customComponent, 'routingnumber-routing-number'));
t('EN customComponent matches routingnumber- dispatch prefix', () => assert.ok(en.customComponent.startsWith('routingnumber-')));
t('EN category', () => assert.equal(en.category, 'Finance Tools'));
t('EN badge', () => assert.equal(en.badge, '01'));
t('EN lastReviewed', () => assert.equal(en.lastReviewed, '2026-11-29'));
t('EN calculate is a function', () => assert.equal(typeof en.calculate, 'function'));
t('EN explainer is 3 paragraphs', () => assert.equal(en.explainer.split('\n\n').length, 3));
t('EN FAQs are 6', () => assert.equal(en.faqs.length, 6));
t('EN explainer has no literal backslash-n', () => assert.ok(!en.explainer.includes('\\n')));
t('EN has no em-dash', () => assert.ok(!/—/.test(en.explainer + en.metaTitle + en.metaDescription + en.tagline + en.faqs.map((f) => f.q + f.a).join(''))));
t('EN metaTitle matches house pattern', () => assert.equal(en.metaTitle, 'Routing Number Validator Online Free [ABA 3-7-1 Check, Fed District Lookup, No Signup]'));
t('EN explainer word count is 300-500', () => {
  const words = en.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 300 && words <= 500, 'got ' + words);
});
t('EN explainer links Credit Card Validator', () => assert.ok(en.explainer.includes('Credit Card Validator')));
t('EN explainer links ISBN Validator', () => assert.ok(en.explainer.includes('ISBN Validator')));
t('EN explainer links Pay Stub Generator', () => assert.ok(en.explainer.includes('Pay Stub Generator')));
t('EN explainer links Salary Paycheck Calculator', () => assert.ok(en.explainer.includes('Salary Paycheck Calculator')));
t('EN explainer states the 123456780 sum 150', () => assert.ok(en.explainer.includes('equals 150')));
t('EN explainer states the 021000021 sum 30', () => assert.ok(en.explainer.includes('sum is 30')));
t('EN explainer states the 091000019 sum 80', () => assert.ok(en.explainer.includes('sum is 80')));
t('EN explainer states the 1-in-10 fact', () => assert.ok(en.explainer.includes('1 time in 10')));
t('EN explainer is honest about what a pass does not prove', () => assert.ok(en.explainer.includes('does not prove the number is assigned to a real bank')));
t('EN explainer never looks up a bank name', () => assert.ok(en.explainer.includes('never looks up a bank name')));
t('EN explainer names all 12 districts', () => {
  for (const city of ['Boston', 'New York', 'Philadelphia', 'Cleveland', 'Richmond', 'Atlanta', 'Chicago', 'St. Louis', 'Minneapolis', 'Kansas City', 'Dallas', 'San Francisco']) {
    assert.ok(en.explainer.includes(city), city);
  }
});
t('EN keywords include routing number validator', () => assert.ok(en.keywords.includes('routing number validator')));
t('EN keywords include 3-7-1', () => assert.ok(en.keywords.includes('3-7-1')));

const es = getToolEs('validador-de-numero-de-ruta');
t('ES entry loads', () => assert.ok(es));
t('ES enSlug', () => assert.equal(es.enSlug, 'routing-number-validator'));
t('ES calcKey', () => assert.equal(es.calcKey, 'routingNumberStats'));
t('ES customComponent', () => assert.equal(es.customComponent, 'routingnumber-routing-number'));
t('ES customComponent matches routingnumber- dispatch prefix', () => assert.ok(es.customComponent.startsWith('routingnumber-')));
t('ES category', () => assert.equal(es.category, 'Herramientas de Finanzas'));
t('ES explainer is 3 paragraphs', () => assert.equal(es.explainer.split('\n\n').length, 3));
t('ES FAQs are 6', () => assert.equal(es.faqs.length, 6));
t('ES explainer has no literal backslash-n', () => assert.ok(!es.explainer.includes('\\n')));
t('ES has no em-dash', () => assert.ok(!/—/.test(es.explainer + es.metaTitle + es.metaDescription + es.tagline + es.faqs.map((f) => f.q + f.a).join(''))));
t('ES metaTitle matches house pattern', () => assert.equal(es.metaTitle, 'Validador de Número de Ruta en Línea Gratis [Comprobación ABA 3-7-1, Distrito de la Reserva Federal, Sin Registro]'));
t('ES name', () => assert.equal(es.name, 'Validador de Número de Ruta'));
t('ES explainer word count is 300-500', () => {
  const words = es.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 300 && words <= 500, 'got ' + words);
});
t('ES explainer states the 123456780 sum 150', () => assert.ok(es.explainer.includes('igual a 150')));
t('ES explainer states the 1-in-10 fact', () => assert.ok(es.explainer.includes('1 vez de cada 10')));
t('ES explainer is honest about what a pass does not prove', () => assert.ok(es.explainer.includes('No prueba que esté asignado a un banco real')));
t('ES explainer never looks up a bank name', () => assert.ok(es.explainer.includes('nunca busca el nombre de un banco')));

t('slug map EN to ES', () => assert.equal(TOOL_SLUG_ES['routing-number-validator'], 'validador-de-numero-de-ruta'));
t('hreflang resolves both ways', () => {
  assert.equal(getToolEs(TOOL_SLUG_ES['routing-number-validator']).enSlug, 'routing-number-validator');
  assert.equal(getTool('routing-number-validator').slug, 'routing-number-validator');
});

const r = routingNumberStats({}, 'en');
t('routingNumberStats returns 3 outputs', () => assert.equal(r.outputs.length, 3));
t('routingNumberStats note is substantive', () => assert.ok(r.note.length > 50));
t('routingNumberStats detects 12 districts', () => assert.ok(r.outputs[0].value === '12'));
const rEs = routingNumberStats({}, 'es');
t('routingNumberStats ES note is Spanish', () => assert.ok(rEs.note.includes('Solo vista previa')));

// Every registry entry must have a working calculate function (full-load guard).
t('all EN tools load with calculate', () => {
  for (const tool of TOOLS) assert.equal(typeof tool.calculate, 'function', tool.slug);
});

console.log('routing-number-registry: ' + n + '/' + n + ' passed');
