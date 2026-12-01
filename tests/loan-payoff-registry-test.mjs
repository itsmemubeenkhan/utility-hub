import assert from 'node:assert/strict';
import { getTool, TOOLS } from '/home/hatch/workspace/utility-hub/lib/tools.js';
import { getToolEs } from '/home/hatch/workspace/utility-hub/lib/tools.es.js';
import { TOOL_SLUG_ES } from '/home/hatch/workspace/utility-hub/lib/slug-map.js';
import { loanPayoffStats } from '/home/hatch/workspace/utility-hub/lib/calculations.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

const en = getTool('loan-payoff-date-calculator');
t('EN entry loads', () => assert.ok(en));
t('EN calcKey', () => assert.equal(en.calcKey, 'loanPayoffStats'));
t('EN customComponent', () => assert.equal(en.customComponent, 'loanpayoff-loan-payoff'));
t('EN customComponent matches loanpayoff- dispatch prefix', () => assert.ok(en.customComponent.startsWith('loanpayoff-')));
t('EN category', () => assert.equal(en.category, 'Finance Tools'));
t('EN badge', () => assert.equal(en.badge, '01'));
t('EN lastReviewed', () => assert.equal(en.lastReviewed, '2026-12-01'));
t('EN calculate is a function', () => assert.equal(typeof en.calculate, 'function'));
t('EN explainer is 3 paragraphs', () => assert.equal(en.explainer.split('\n\n').length, 3));
t('EN FAQs are 6', () => assert.equal(en.faqs.length, 6));
t('EN explainer has no literal backslash-n', () => assert.ok(!en.explainer.includes('\\n')));
t('EN has no em-dash', () => assert.ok(!/—/.test(en.explainer + en.metaTitle + en.metaDescription + en.tagline + en.faqs.map((f) => f.q + f.a).join(''))));
t('EN metaTitle matches house pattern', () => assert.equal(en.metaTitle, 'Loan Payoff Date Calculator Online Free [Payoff Date, Extra Payment Savings, No Signup]'));
t('EN explainer word count is 300-500', () => {
  const words = en.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 300 && words <= 500, 'got ' + words);
});
t('EN explainer links Loan Payment Calculator', () => assert.ok(en.explainer.includes('Loan Payment Calculator')));
t('EN explainer links Debt Payoff Calculator', () => assert.ok(en.explainer.includes('Debt Payoff Calculator')));
t('EN explainer links Credit Card Payoff Calculator', () => assert.ok(en.explainer.includes('Credit Card Payoff Calculator')));
t('EN explainer links Mortgage Calculator', () => assert.ok(en.explainer.includes('Mortgage Calculator')));
t('EN explainer states the $10k sample: 48 payments', () => assert.ok(en.explainer.includes('the balance reaches zero after 48 payments')));
t('EN explainer states $1,933.88 interest', () => assert.ok(en.explainer.includes('$1,933.88 of total interest')));
t('EN explainer states November 2030 payoff', () => assert.ok(en.explainer.includes('in November 2030 if the first payment is December 2026')));
t('EN explainer states the $183.88 final payment', () => assert.ok(en.explainer.includes('The last payment is smaller, $183.88')));
t('EN explainer states the $300-a-month saving', () => assert.ok(en.explainer.includes('saves $383.22 plus 9 months')));
t('EN explainer states the $20k $500-a-month saving', () => assert.ok(en.explainer.includes('saving $874.11 and 14 months')));
t('EN explainer states the $15k $450-a-month saving', () => assert.ok(en.explainer.includes('saves $582.61')));
t('EN explainer states the target payment $396.03', () => assert.ok(en.explainer.includes('needs $396.03 a month')));
t('EN explainer states the $75 payment floor', () => assert.ok(en.explainer.includes('that line is $75.00 a month')));
t('EN explainer is honest about estimates', () => assert.ok(en.explainer.includes('these are planning estimates, not a payoff quote')));
t('EN keywords include loan payoff date calculator', () => assert.ok(en.keywords.includes('loan payoff date calculator')));
t('EN keywords include when will my loan be paid off', () => assert.ok(en.keywords.includes('when will my loan be paid off')));
t('EN keywords include extra payment savings', () => assert.ok(en.keywords.includes('extra payment savings calculator')));

const es = getToolEs('calculadora-de-fecha-de-pago-de-prestamo');
t('ES entry loads', () => assert.ok(es));
t('ES enSlug', () => assert.equal(es.enSlug, 'loan-payoff-date-calculator'));
t('ES calcKey', () => assert.equal(es.calcKey, 'loanPayoffStats'));
t('ES customComponent', () => assert.equal(es.customComponent, 'loanpayoff-loan-payoff'));
t('ES customComponent matches loanpayoff- dispatch prefix', () => assert.ok(es.customComponent.startsWith('loanpayoff-')));
t('ES category', () => assert.equal(es.category, 'Herramientas de Finanzas'));
t('ES explainer is 3 paragraphs', () => assert.equal(es.explainer.split('\n\n').length, 3));
t('ES FAQs are 6', () => assert.equal(es.faqs.length, 6));
t('ES explainer has no literal backslash-n', () => assert.ok(!es.explainer.includes('\\n')));
t('ES has no em-dash', () => assert.ok(!/—/.test(es.explainer + es.metaTitle + es.metaDescription + es.tagline + es.faqs.map((f) => f.q + f.a).join(''))));
t('ES metaTitle matches house pattern', () => assert.equal(es.metaTitle, 'Calculadora de Fecha de Pago de Préstamo en Línea Gratis [Fecha de Liquidación, Ahorro con Pagos Extra, Sin Registro]'));
t('ES name', () => assert.equal(es.name, 'Calculadora de Fecha de Pago de Préstamo'));
t('ES explainer word count is 300-500', () => {
  const words = es.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 300 && words <= 500, 'got ' + words);
});
t('ES explainer states the $10k sample: 48 payments', () => assert.ok(es.explainer.includes('después de 48 pagos')));
t('ES explainer states $1,933.88 interest', () => assert.ok(es.explainer.includes('$1,933.88 de intereses totales')));
t('ES explainer states noviembre de 2030', () => assert.ok(es.explainer.includes('en noviembre de 2030 si el primer pago es diciembre de 2026')));
t('ES explainer states the $383.22 saving', () => assert.ok(es.explainer.includes('ahorra $383.22 más 9 meses')));
t('ES explainer states the $874.11 saving', () => assert.ok(es.explainer.includes('ahorrando $874.11 y 14 meses')));
t('ES explainer states the $396.03 target payment', () => assert.ok(es.explainer.includes('necesita $396.03 al mes')));
t('ES explainer is honest about estimates', () => assert.ok(es.explainer.includes('estas son estimaciones para planificar, no una cotización de liquidación')));

t('slug map EN to ES', () => assert.equal(TOOL_SLUG_ES['loan-payoff-date-calculator'], 'calculadora-de-fecha-de-pago-de-prestamo'));
t('hreflang resolves both ways', () => {
  assert.equal(getToolEs(TOOL_SLUG_ES['loan-payoff-date-calculator']).enSlug, 'loan-payoff-date-calculator');
  assert.equal(getTool('loan-payoff-date-calculator').slug, 'loan-payoff-date-calculator');
});

const r = loanPayoffStats({}, 'en');
t('loanPayoffStats returns 3 outputs', () => assert.equal(r.outputs.length, 3));
t('loanPayoffStats note is substantive', () => assert.ok(r.note.length > 50));
t('loanPayoffStats sample payoff is 48 months', () => assert.ok(r.outputs[0].value === '48 months'));
t('loanPayoffStats sample interest is $1,933.88', () => assert.ok(r.outputs[1].value === '$1,933.88'));
const rEs = loanPayoffStats({}, 'es');
t('loanPayoffStats ES note is Spanish', () => assert.ok(rEs.note.includes('Solo vista previa')));

// Neighbor guard: verify the entries around the insert byte-for-byte.
t('NEIGHBOR swift-bic-code-validator intact', () => {
  const sw = getTool('swift-bic-code-validator');
  assert.ok(sw);
  assert.equal(sw.metaTitle, 'SWIFT/BIC Code Validator Online Free [ISO 9362 Check, Country Lookup, No Signup]');
  assert.equal(sw.calcKey, 'swiftBicStats');
  assert.equal(sw.customComponent, 'swiftbic-swift-bic');
  assert.equal(sw.explainer.split('\n\n').length, 3);
  assert.equal(sw.faqs.length, 6);
  assert.ok(!sw.explainer.includes('\\n'));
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

// Every registry entry must have a working calculate function (full-load guard).
t('all EN tools load with calculate', () => {
  for (const tool of TOOLS) assert.equal(typeof tool.calculate, 'function', tool.slug);
});

console.log('loan-payoff-registry: ' + n + '/' + n + ' passed');
