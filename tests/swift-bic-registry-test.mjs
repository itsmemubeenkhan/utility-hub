import assert from 'node:assert/strict';
import { getTool, TOOLS } from '/home/hatch/workspace/utility-hub/lib/tools.js';
import { getToolEs } from '/home/hatch/workspace/utility-hub/lib/tools.es.js';
import { TOOL_SLUG_ES } from '/home/hatch/workspace/utility-hub/lib/slug-map.js';
import { swiftBicStats } from '/home/hatch/workspace/utility-hub/lib/calculations.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

const en = getTool('swift-bic-code-validator');
t('EN entry loads', () => assert.ok(en));
t('EN calcKey', () => assert.equal(en.calcKey, 'swiftBicStats'));
t('EN customComponent', () => assert.equal(en.customComponent, 'swiftbic-swift-bic'));
t('EN customComponent matches swiftbic- dispatch prefix', () => assert.ok(en.customComponent.startsWith('swiftbic-')));
t('EN category', () => assert.equal(en.category, 'Finance Tools'));
t('EN badge', () => assert.equal(en.badge, '01'));
t('EN lastReviewed', () => assert.equal(en.lastReviewed, '2026-11-30'));
t('EN calculate is a function', () => assert.equal(typeof en.calculate, 'function'));
t('EN explainer is 3 paragraphs', () => assert.equal(en.explainer.split('\n\n').length, 3));
t('EN FAQs are 6', () => assert.equal(en.faqs.length, 6));
t('EN explainer has no literal backslash-n', () => assert.ok(!en.explainer.includes('\\n')));
t('EN has no em-dash', () => assert.ok(!/—/.test(en.explainer + en.metaTitle + en.metaDescription + en.tagline + en.faqs.map((f) => f.q + f.a).join(''))));
t('EN metaTitle matches house pattern', () => assert.equal(en.metaTitle, 'SWIFT/BIC Code Validator Online Free [ISO 9362 Check, Country Lookup, No Signup]'));
t('EN explainer word count is 300-500', () => {
  const words = en.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 300 && words <= 500, 'got ' + words);
});
t('EN explainer links ABA Routing Number Validator', () => assert.ok(en.explainer.includes('ABA Routing Number Validator')));
t('EN explainer links Credit Card Validator', () => assert.ok(en.explainer.includes('Credit Card Validator')));
t('EN explainer links ISBN Validator', () => assert.ok(en.explainer.includes('ISBN Validator')));
t('EN explainer links Pay Stub Generator', () => assert.ok(en.explainer.includes('Pay Stub Generator')));
t('EN explainer states DEUTDEFF500 breakdown', () => assert.ok(en.explainer.includes('DEUTDEFF500: DEUT is the bank code, DE is Germany, FF is the location code, and 500 is the branch')));
t('EN explainer states CHASUS33XXX breakdown', () => assert.ok(en.explainer.includes('CHASUS33XXX: CHAS is the bank code, US is the United States, 33 is the location code, and XXX is the branch code')));
t('EN explainer states the 8-char primary form', () => assert.ok(en.explainer.includes('DEUTDEFF is the same bank in its primary-office form')));
t('EN explainer states the test BIC flag', () => assert.ok(en.explainer.includes('0 means a test BIC')));
t('EN explainer states the passive flag', () => assert.ok(en.explainer.includes('1 means a passive SWIFT participant')));
t('EN explainer states XXX is head office', () => assert.ok(en.explainer.includes('XXX means the head office')));
t('EN explainer states all 249 country codes', () => assert.ok(en.explainer.includes('all 249 assigned country codes')));
t('EN explainer is honest about what a pass does not prove', () => assert.ok(en.explainer.includes('does not prove the bank exists, is registered with SWIFT, or is active')));
t('EN explainer states there is no check digit', () => assert.ok(en.explainer.includes('a BIC has no check digit at all')));
t('EN explainer never looks up a bank name', () => assert.ok(en.explainer.includes('never looks up a bank name')));
t('EN explainer names the official SWIFT BIC directory', () => assert.ok(en.explainer.includes('official SWIFT BIC directory at swift.com')));
t('EN keywords include swift code validator', () => assert.ok(en.keywords.includes('swift code validator')));
t('EN keywords include bic code validator', () => assert.ok(en.keywords.includes('bic code validator')));
t('EN keywords include iso 9362', () => assert.ok(en.keywords.includes('iso 9362')));

const es = getToolEs('validador-de-codigo-swift');
t('ES entry loads', () => assert.ok(es));
t('ES enSlug', () => assert.equal(es.enSlug, 'swift-bic-code-validator'));
t('ES calcKey', () => assert.equal(es.calcKey, 'swiftBicStats'));
t('ES customComponent', () => assert.equal(es.customComponent, 'swiftbic-swift-bic'));
t('ES customComponent matches swiftbic- dispatch prefix', () => assert.ok(es.customComponent.startsWith('swiftbic-')));
t('ES category', () => assert.equal(es.category, 'Herramientas de Finanzas'));
t('ES explainer is 3 paragraphs', () => assert.equal(es.explainer.split('\n\n').length, 3));
t('ES FAQs are 6', () => assert.equal(es.faqs.length, 6));
t('ES explainer has no literal backslash-n', () => assert.ok(!es.explainer.includes('\\n')));
t('ES has no em-dash', () => assert.ok(!/—/.test(es.explainer + es.metaTitle + es.metaDescription + es.tagline + es.faqs.map((f) => f.q + f.a).join(''))));
t('ES metaTitle matches house pattern', () => assert.equal(es.metaTitle, 'Validador de Código SWIFT/BIC en Línea Gratis [Comprobación ISO 9362, Búsqueda de País, Sin Registro]'));
t('ES name', () => assert.equal(es.name, 'Validador de Código SWIFT/BIC'));
t('ES explainer word count is 300-500', () => {
  const words = es.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 300 && words <= 500, 'got ' + words);
});
t('ES explainer states DEUTDEFF500 breakdown', () => assert.ok(es.explainer.includes('DEUTDEFF500: DEUT es el código de banco, DE es Alemania, FF es el código de ubicación, y 500 es la sucursal')));
t('ES explainer states the test BIC flag', () => assert.ok(es.explainer.includes('0 significa un BIC de prueba')));
t('ES explainer states the passive flag', () => assert.ok(es.explainer.includes('1 significa un participante pasivo de SWIFT')));
t('ES explainer is honest about what a pass does not prove', () => assert.ok(es.explainer.includes('No prueba que el banco exista, esté registrado en SWIFT, o esté activo')));
t('ES explainer never looks up a bank name', () => assert.ok(es.explainer.includes('nunca busca el nombre de un banco')));

t('slug map EN to ES', () => assert.equal(TOOL_SLUG_ES['swift-bic-code-validator'], 'validador-de-codigo-swift'));
t('hreflang resolves both ways', () => {
  assert.equal(getToolEs(TOOL_SLUG_ES['swift-bic-code-validator']).enSlug, 'swift-bic-code-validator');
  assert.equal(getTool('swift-bic-code-validator').slug, 'swift-bic-code-validator');
});

const r = swiftBicStats({}, 'en');
t('swiftBicStats returns 3 outputs', () => assert.equal(r.outputs.length, 3));
t('swiftBicStats note is substantive', () => assert.ok(r.note.length > 50));
t('swiftBicStats detects 249 countries', () => assert.ok(r.outputs[0].value === '249'));
const rEs = swiftBicStats({}, 'es');
t('swiftBicStats ES note is Spanish', () => assert.ok(rEs.note.includes('Solo vista previa')));

// Neighbor guard: the 2026-11-29 insert briefly broke the
// credit-card-validator entry, so verify both neighbors byte-for-byte.
t('NEIGHBOR credit-card-validator intact', () => {
  const cc = getTool('credit-card-validator');
  assert.ok(cc);
  assert.equal(cc.metaTitle, 'Credit Card Validator Online Free [Luhn Check, Network Detection, No Signup]');
  assert.equal(cc.calcKey, 'ccValidatorStats');
  assert.equal(cc.customComponent, 'ccvalidator-credit-card');
  assert.equal(cc.explainer.split('\n\n').length, 3);
  assert.equal(cc.faqs.length, 6);
  assert.ok(!cc.explainer.includes('\\n'));
});
t('NEIGHBOR routing-number-validator intact', () => {
  const rn = getTool('routing-number-validator');
  assert.ok(rn);
  assert.equal(rn.metaTitle, 'Routing Number Validator Online Free [ABA 3-7-1 Check, Fed District Lookup, No Signup]');
  assert.equal(rn.calcKey, 'routingNumberStats');
  assert.equal(rn.customComponent, 'routingnumber-routing-number');
  assert.equal(rn.explainer.split('\n\n').length, 3);
  assert.equal(rn.faqs.length, 6);
  assert.ok(!rn.explainer.includes('\\n'));
  assert.ok(rn.explainer.includes('equals 150'));
});

// Every registry entry must have a working calculate function (full-load guard).
t('all EN tools load with calculate', () => {
  for (const tool of TOOLS) assert.equal(typeof tool.calculate, 'function', tool.slug);
});

console.log('swift-bic-registry: ' + n + '/' + n + ' passed');
