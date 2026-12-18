import assert from 'node:assert/strict';
import { getTool, TOOLS } from '/home/hatch/workspace/utility-hub/lib/tools.js';
import { getToolEs, TOOLS_ES } from '/home/hatch/workspace/utility-hub/lib/tools.es.js';
import { TOOL_SLUG_ES } from '/home/hatch/workspace/utility-hub/lib/slug-map.js';
import { hnDniStats } from '/home/hatch/workspace/utility-hub/lib/calculations.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

const en = getTool('honduras-dni-validator');
t('EN entry loads', () => assert.ok(en));
t('EN calcKey', () => assert.equal(en.calcKey, 'hnDniStats'));
t('EN customComponent', () => assert.equal(en.customComponent, 'hn-dni-validator'));
t('EN customComponent matches hn-dni- dispatch prefix', () => assert.ok(en.customComponent.startsWith('hn-dni-')));
t('EN customComponent does not collide with sibling dispatch prefixes', () => {
  for (const p of ['sv-dui-', 'cr-cedula-', 'pa-cedula-', 'ni-cedula-', 'do-rnc-', 'gt-nit-', 'uy-rut-', 'rif-', 'ruc-', 'rfc-', 'curp-', 'clabe-', 'hash-', 'htmlentities-']) {
    assert.ok(!en.customComponent.startsWith(p), p);
  }
});
t('EN category', () => assert.equal(en.category, 'Finance Tools'));
t('EN badge', () => assert.equal(en.badge, '01'));
t('EN lastReviewed', () => assert.equal(en.lastReviewed, '2026-12-18'));
t('EN calculate is a function', () => assert.equal(typeof en.calculate, 'function'));
t('EN calculate is hnDniStats', () => assert.equal(en.calculate, hnDniStats));
t('EN explainer is 3 paragraphs', () => assert.equal(en.explainer.split('\n\n').length, 3));
t('EN FAQs are 6', () => assert.equal(en.faqs.length, 6));
t('EN explainer has no literal backslash-n', () => assert.ok(!en.explainer.includes('\\n')));
t('EN FAQs have no literal backslash-n', () => assert.ok(!en.faqs.some((f) => (f.q + f.a).includes('\\n'))));
t('EN has no em-dash', () => assert.ok(!/\u2014/.test(en.explainer + en.metaTitle + en.metaDescription + en.tagline + en.faqs.map((f) => f.q + f.a).join(''))));
t('EN metaTitle matches house pattern', () => assert.equal(en.metaTitle, 'Honduras DNI Validator Online Free [DNI + RTN Format]'));
t('EN metaTitle is 70 chars or under', () => assert.ok(en.metaTitle.length <= 70, 'got ' + en.metaTitle.length));
t('EN explainer word count is 480-500', () => {
  const words = en.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 480 && words <= 500, 'got ' + words);
});
t('EN explainer states the DNI and RTN facts and samples', () => {
  assert.ok(en.explainer.includes('Documento Nacional de Identificacion'));
  assert.ok(en.explainer.includes('issued by the RNP'));
  assert.ok(en.explainer.includes('13 digits grouped 4-4-5'));
  assert.ok(en.explainer.includes('0801-1990-12345'));
  assert.ok(en.explainer.includes('department code, from 01 to 18'));
  assert.ok(en.explainer.includes('Ley RNP Art. 100'));
  assert.ok(en.explainer.includes('legally the inscription year, usually the birth year'));
  assert.ok(en.explainer.includes('Registro Tributario Nacional'));
  assert.ok(en.explainer.includes('one extra SAR-assigned digit'));
});
t('EN explainer states verdict tiers and special codes', () => {
  assert.ok(en.explainer.includes('0890 for naturalized citizens'));
  assert.ok(en.explainer.includes('0880 for dual nationality'));
  assert.ok(en.explainer.includes('municipality code above 28'));
  assert.ok(en.explainer.includes('298 in total'));
  assert.ok(en.explainer.includes('correlative 00000'));
  assert.ok(en.explainer.includes('company RTN'));
});
t('EN explainer states the honesty lines', () => {
  assert.ok(en.explainer.includes('no public check digit for the DNI'));
  assert.ok(en.explainer.includes('format and structure only'));
  assert.ok(en.explainer.includes('never that the document exists, is registered, or belongs to a holder'));
  assert.ok(en.explainer.includes('Only RNP records confirm a DNI'));
  assert.ok(en.explainer.includes('SAR official verification is the real check'));
  assert.ok(en.explainer.includes('no published derivation'));
});
t('EN explainer states personal data and browser privacy', () => {
  assert.ok(en.explainer.includes('personal data'));
  assert.ok(en.explainer.includes('only check numbers you are entitled to handle'));
  assert.ok(en.explainer.includes('Everything runs in your browser, nothing is uploaded'));
});
t('EN explainer links El Salvador DUI Validator', () => assert.ok(en.explainer.includes('El Salvador DUI Validator')));
t('EN explainer links Guatemala NIT Validator', () => assert.ok(en.explainer.includes('Guatemala NIT Validator')));
t('EN explainer links Nicaragua Cedula Validator', () => assert.ok(en.explainer.includes('Nicaragua Cedula Validator')));
t('EN explainer links Costa Rica Cedula Validator', () => assert.ok(en.explainer.includes('Costa Rica Cedula Validator')));
t('EN keywords include honduras dni validator', () => {
  assert.ok(en.keywords.includes('honduras dni validator'));
  assert.ok(en.keywords.includes('validar dni honduras'));
});
t('EN slug is unique in registry', () => assert.equal(TOOLS.filter((x) => x.slug === 'honduras-dni-validator').length, 1));
t('EN sibling slugs exist', () => {
  for (const s of ['el-salvador-dui-validator', 'guatemala-nit-validator', 'nicaragua-cedula-validator', 'costa-rica-cedula-validator', 'panama-cedula-validator', 'dominican-rnc-validator']) {
    assert.ok(getTool(s), s);
  }
});
t('EN hnDniStats outputs include the sample verdict', () => {
  const out = hnDniStats({}, 'en');
  assert.ok(out.outputs.some((o) => o.value === 'Valid'));
  assert.ok(out.outputs.some((o) => o.value === 'Francisco Morazán'));
  assert.ok(out.note.includes('no public check digit'));
});
t('EN hnDniStats ES labels differ', () => {
  const out = hnDniStats({}, 'es');
  assert.ok(out.outputs.some((o) => o.value === 'Valid'));
  assert.ok(out.note.includes('Solo vista previa'));
});

const es = getToolEs('validador-de-dni-honduras');
t('ES entry loads', () => assert.ok(es));
t('ES enSlug', () => assert.equal(es.enSlug, 'honduras-dni-validator'));
t('ES calcKey', () => assert.equal(es.calcKey, 'hnDniStats'));
t('ES customComponent', () => assert.equal(es.customComponent, 'hn-dni-validator'));
t('ES customComponent matches hn-dni- dispatch prefix', () => assert.ok(es.customComponent.startsWith('hn-dni-')));
t('ES category', () => assert.equal(es.category, 'Herramientas de Finanzas'));
t('ES lastReviewed', () => assert.equal(es.lastReviewed, '2026-12-18'));
t('ES explainer is 3 paragraphs', () => assert.equal(es.explainer.split('\n\n').length, 3));
t('ES FAQs are 6', () => assert.equal(es.faqs.length, 6));
t('ES explainer has no literal backslash-n', () => assert.ok(!es.explainer.includes('\\n')));
t('ES FAQs have no literal backslash-n', () => assert.ok(!es.faqs.some((f) => (f.q + f.a).includes('\\n'))));
t('ES has no em-dash', () => assert.ok(!/\u2014/.test(es.explainer + es.metaTitle + es.metaDescription + es.tagline + es.faqs.map((f) => f.q + f.a).join(''))));
t('ES metaTitle matches house pattern', () => assert.equal(es.metaTitle, 'Validador de DNI Honduras Gratis [DNI + RTN, Formato]'));
t('ES metaTitle is 70 chars or under', () => assert.ok(es.metaTitle.length <= 70, 'got ' + es.metaTitle.length));
t('ES explainer word count is 480-500', () => {
  const words = es.explainer.split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 480 && words <= 500, 'got ' + words);
});
t('ES explainer states the samples and structure', () => {
  assert.ok(es.explainer.includes('0801-1990-12345'));
  assert.ok(es.explainer.includes('13 dígitos agrupados 4-4-5'));
  assert.ok(es.explainer.includes('código de departamento, del 01 al 18'));
  assert.ok(es.explainer.includes('0890 naturalizados'));
  assert.ok(es.explainer.includes('0880 doble nacionalidad'));
});
t('ES explainer states DNI and RTN with accents', () => {
  assert.ok(es.explainer.includes('Documento Nacional de Identificación'));
  assert.ok(es.explainer.includes('Registro Tributario Nacional'));
  assert.ok(es.explainer.includes('Francisco Morazán'));
  assert.ok(es.explainer.includes('año de inscripción'));
});
t('ES explainer states the honesty lines', () => {
  assert.ok(es.explainer.includes('no existe un dígito verificador público para el DNI'));
  assert.ok(es.explainer.includes('solo formato y estructura'));
  assert.ok(es.explainer.includes('Solo los registros del RNP confirman un DNI'));
  assert.ok(es.explainer.includes('verificación oficial del SAR es la real'));
  assert.ok(es.explainer.includes('datos personales'));
});
t('ES explainer links sibling validators', () => {
  assert.ok(es.explainer.includes('Validador de DUI de El Salvador'));
  assert.ok(es.explainer.includes('Validador de NIT de Guatemala'));
  assert.ok(es.explainer.includes('Validador de Cédula de Nicaragua'));
  assert.ok(es.explainer.includes('Validador de Cédula de Costa Rica'));
});
t('ES sibling slugs exist', () => {
  for (const s of ['validador-de-dui-el-salvador', 'validador-de-nit-guatemala', 'validador-de-cedula-nicaragua', 'validador-de-cedula-costa-rica', 'validador-de-cedula-panama', 'validador-de-rnc-dominicano']) {
    assert.ok(getToolEs(s), s);
  }
});
t('ES slug is unique in registry', () => assert.equal(TOOLS_ES.filter((x) => x.slug === 'validador-de-dni-honduras').length, 1));
t('ES calculate resolves via calcKey', () => assert.equal(typeof es.calculate, 'function'));
t('ES calculate is hnDniStats', () => assert.equal(es.calculate, hnDniStats));

t('slug-map maps EN to ES', () => assert.equal(TOOL_SLUG_ES['honduras-dni-validator'], 'validador-de-dni-honduras'));

const svEn = getTool('el-salvador-dui-validator');
t('neighbor EN sv-dui entry intact', () => {
  assert.equal(svEn.customComponent, 'sv-dui-validator');
  assert.equal(svEn.calcKey, 'svDuiStats');
  assert.equal(svEn.explainer.split('\n\n').length, 3);
  assert.equal(svEn.faqs.length, 6);
  assert.equal(svEn.metaTitle, 'El Salvador DUI Validator Online Free [DUI + NIT Check Digit]');
});
const svEs = getToolEs('validador-de-dui-el-salvador');
t('neighbor ES sv-dui entry intact', () => {
  assert.equal(svEs.customComponent, 'sv-dui-validator');
  assert.equal(svEs.enSlug, 'el-salvador-dui-validator');
  assert.equal(svEs.faqs.length, 6);
});

console.log('hn-dni-registry: ' + n + ' assertions passed');
