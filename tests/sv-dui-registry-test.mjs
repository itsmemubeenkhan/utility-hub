import assert from 'node:assert/strict';
import { getTool, TOOLS } from '/home/hatch/workspace/utility-hub/lib/tools.js';
import { getToolEs, TOOLS_ES } from '/home/hatch/workspace/utility-hub/lib/tools.es.js';
import { TOOL_SLUG_ES } from '/home/hatch/workspace/utility-hub/lib/slug-map.js';
import { svDuiStats } from '/home/hatch/workspace/utility-hub/lib/calculations.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

const en = getTool('el-salvador-dui-validator');
t('EN entry loads', () => assert.ok(en));
t('EN calcKey', () => assert.equal(en.calcKey, 'svDuiStats'));
t('EN customComponent', () => assert.equal(en.customComponent, 'sv-dui-validator'));
t('EN customComponent matches sv-dui- dispatch prefix', () => assert.ok(en.customComponent.startsWith('sv-dui-')));
t('EN customComponent does not collide with sibling dispatch prefixes', () => {
  for (const p of ['cr-cedula-', 'pa-cedula-', 'ni-cedula-', 'do-rnc-', 'gt-nit-', 'uy-rut-', 'rif-', 'ruc-', 'rfc-', 'curp-', 'clabe-']) {
    assert.ok(!en.customComponent.startsWith(p), p);
  }
});
t('EN category', () => assert.equal(en.category, 'Finance Tools'));
t('EN badge', () => assert.equal(en.badge, '01'));
t('EN lastReviewed', () => assert.equal(en.lastReviewed, '2026-12-17'));
t('EN calculate is a function', () => assert.equal(typeof en.calculate, 'function'));
t('EN calculate is svDuiStats', () => assert.equal(en.calculate, svDuiStats));
t('EN explainer is 3 paragraphs', () => assert.equal(en.explainer.split('\n\n').length, 3));
t('EN FAQs are 6', () => assert.equal(en.faqs.length, 6));
t('EN explainer has no literal backslash-n', () => assert.ok(!en.explainer.includes('\\n')));
t('EN has no em-dash', () => assert.ok(!/\u2014/.test(en.explainer + en.metaTitle + en.metaDescription + en.tagline + en.faqs.map((f) => f.q + f.a).join(''))));
t('EN metaTitle matches house pattern', () => assert.equal(en.metaTitle, 'El Salvador DUI Validator Online Free [DUI + NIT Check Digit]'));
t('EN metaTitle is 70 chars or under', () => assert.ok(en.metaTitle.length <= 70, 'got ' + en.metaTitle.length));
t('EN explainer word count is 450-500', () => {
  const words = en.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 450 && words <= 500, 'got ' + words);
});
t('EN explainer states the DUI and NIT facts and samples', () => {
  assert.ok(en.explainer.includes('Documento Unico de Identidad'));
  assert.ok(en.explainer.includes('issued by the RNPN to citizens aged 18 and over'));
  assert.ok(en.explainer.includes('01234567-8'));
  assert.ok(en.explainer.includes('the DUI number itself is the NIT'));
  assert.ok(en.explainer.includes('14-digit NIT'));
  assert.ok(en.explainer.includes('0614-010190-101-1'));
  assert.ok(en.explainer.includes('DGII DTE schema pattern'));
});
t('EN explainer states the check digit arithmetic', () => {
  assert.ok(en.explainer.includes('weighted 9, 8, 7, 6, 5, 4, 3, 2'));
  assert.ok(en.explainer.includes('weighted sum is 112'));
  assert.ok(en.explainer.includes('12345678-4'));
  assert.ok(en.explainer.includes('87654321-0'));
});
t('EN explainer states the honesty lines', () => {
  assert.ok(en.explainer.includes('community-documented and verified against known-valid DUIs'));
  assert.ok(en.explainer.includes('not reproduced from an official government specification'));
  assert.ok(en.explainer.includes('does not publish the 14-digit NIT check digit calculation'));
  assert.ok(en.explainer.includes('treated as confidential'));
  assert.ok(en.explainer.includes('format only'));
  assert.ok(en.explainer.includes('never proves that a number exists, is active, or belongs to a holder'));
  assert.ok(en.explainer.includes('Only RNPN records confirm a DUI'));
  assert.ok(en.explainer.includes('Ministerio de Hacienda or DGII records confirm a NIT'));
});
t('EN explainer states personal data and browser privacy', () => {
  assert.ok(en.explainer.includes('personal data'));
  assert.ok(en.explainer.includes('only check numbers you are entitled to handle'));
  assert.ok(en.explainer.includes('Everything runs in your browser, nothing is uploaded'));
});
t('EN explainer links Costa Rica Cedula Validator', () => assert.ok(en.explainer.includes('Costa Rica Cedula Validator')));
t('EN explainer links Panama Cedula Validator', () => assert.ok(en.explainer.includes('Panama Cedula Validator')));
t('EN explainer links Nicaragua Cedula Validator', () => assert.ok(en.explainer.includes('Nicaragua Cedula Validator')));
t('EN explainer links Guatemala NIT Validator', () => assert.ok(en.explainer.includes('Guatemala NIT Validator')));
t('EN explainer links Dominican RNC Validator', () => assert.ok(en.explainer.includes('Dominican RNC Validator')));
t('EN explainer links Uruguay RUT Validator', () => assert.ok(en.explainer.includes('Uruguay RUT Validator')));
t('EN keywords include el salvador dui validator', () => {
  assert.ok(en.keywords.includes('el salvador dui validator'));
  assert.ok(en.keywords.includes('validar dui el salvador'));
});
t('EN slug is unique in registry', () => assert.equal(TOOLS.filter((x) => x.slug === 'el-salvador-dui-validator').length, 1));
t('EN svDuiStats outputs include the sample verdict', () => {
  const out = svDuiStats({}, 'en');
  assert.ok(out.outputs.some((o) => o.value === 'Valid'));
  assert.ok(out.outputs.some((o) => o.value === '8'));
  assert.ok(out.note.includes('community-documented'));
});
t('EN svDuiStats ES labels differ', () => {
  const out = svDuiStats({}, 'es');
  assert.ok(out.outputs.some((o) => o.value === 'Valid'));
  assert.ok(out.note.includes('Solo vista previa'));
});

const es = getToolEs('validador-de-dui-el-salvador');
t('ES entry loads', () => assert.ok(es));
t('ES enSlug', () => assert.equal(es.enSlug, 'el-salvador-dui-validator'));
t('ES calcKey', () => assert.equal(es.calcKey, 'svDuiStats'));
t('ES customComponent', () => assert.equal(es.customComponent, 'sv-dui-validator'));
t('ES customComponent matches sv-dui- dispatch prefix', () => assert.ok(es.customComponent.startsWith('sv-dui-')));
t('ES category', () => assert.equal(es.category, 'Herramientas de Finanzas'));
t('ES lastReviewed', () => assert.equal(es.lastReviewed, '2026-12-17'));
t('ES explainer is 3 paragraphs', () => assert.equal(es.explainer.split('\n\n').length, 3));
t('ES FAQs are 6', () => assert.equal(es.faqs.length, 6));
t('ES explainer has no literal backslash-n', () => assert.ok(!es.explainer.includes('\\n')));
t('ES has no em-dash', () => assert.ok(!/\u2014/.test(es.explainer + es.metaTitle + es.metaDescription + es.tagline + es.faqs.map((f) => f.q + f.a).join(''))));
t('ES metaTitle matches house pattern', () => assert.equal(es.metaTitle, 'Validador de DUI El Salvador Gratis [DUI + NIT, Verificador]'));
t('ES metaTitle is 70 chars or under', () => assert.ok(es.metaTitle.length <= 70, 'got ' + es.metaTitle.length));
t('ES explainer word count is 450-500', () => {
  const words = es.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 450 && words <= 500, 'got ' + words);
});
t('ES explainer states the samples and arithmetic', () => {
  assert.ok(es.explainer.includes('01234567-8'));
  assert.ok(es.explainer.includes('0614-010190-101-1'));
  assert.ok(es.explainer.includes('ponderan 9, 8, 7, 6, 5, 4, 3, 2'));
  assert.ok(es.explainer.includes('suma ponderada es 112'));
  assert.ok(es.explainer.includes('87654321-0'));
});
t('ES explainer states DUI and NIT with accents', () => {
  assert.ok(es.explainer.includes('Documento Único de Identidad'));
  assert.ok(es.explainer.includes('Número de Identificación Tributaria'));
  assert.ok(es.explainer.includes('el propio DUI es el NIT'));
});
t('ES explainer states the honesty lines', () => {
  assert.ok(es.explainer.includes('documentado por la comunidad y verificado contra DUI válidos conocidos'));
  assert.ok(es.explainer.includes('no está reproducido de una especificación oficial del gobierno'));
  assert.ok(es.explainer.includes('no publica el cálculo del verificador del NIT de 14 dígitos'));
  assert.ok(es.explainer.includes('solo los registros del RNPN confirman un DUI') || es.explainer.includes('Solo los registros del RNPN confirman un DUI'));
  assert.ok(es.explainer.includes('datos personales'));
});
t('ES explainer links sibling validators', () => {
  assert.ok(es.explainer.includes('Validador de Cédula de Costa Rica'));
  assert.ok(es.explainer.includes('Validador de Cédula de Panamá'));
  assert.ok(es.explainer.includes('Validador de Cédula de Nicaragua'));
  assert.ok(es.explainer.includes('Validador de NIT de Guatemala'));
  assert.ok(es.explainer.includes('Validador de RNC Dominicano'));
  assert.ok(es.explainer.includes('Validador de RUT de Uruguay'));
});
t('ES slug is unique in registry', () => assert.equal(TOOLS_ES.filter((x) => x.slug === 'validador-de-dui-el-salvador').length, 1));
t('ES calculate resolves via calcKey', () => assert.equal(typeof es.calculate, 'function'));

t('slug-map maps EN to ES', () => assert.equal(TOOL_SLUG_ES['el-salvador-dui-validator'], 'validador-de-dui-el-salvador'));

const crEn = getTool('costa-rica-cedula-validator');
t('neighbor EN cr-cedula entry intact', () => {
  assert.equal(crEn.customComponent, 'cr-cedula-validator');
  assert.equal(crEn.calcKey, 'crCedulaStats');
  assert.equal(crEn.explainer.split('\n\n').length, 3);
  assert.equal(crEn.faqs.length, 6);
  assert.equal(crEn.metaTitle, 'Costa Rica Cedula Validator Online Free [Juridica, NITE, DIMEX]');
});
const crEs = getToolEs('validador-de-cedula-costa-rica');
t('neighbor ES cr-cedula entry intact', () => {
  assert.equal(crEs.customComponent, 'cr-cedula-validator');
  assert.equal(crEs.enSlug, 'costa-rica-cedula-validator');
  assert.equal(crEs.faqs.length, 6);
});

console.log('sv-dui-registry: ' + n + ' assertions passed');
