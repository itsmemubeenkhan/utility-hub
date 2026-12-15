/* Pure Panama cedula helpers (no DOM, so they run in both
   browser and node). The cedula de identidad personal is issued
   by the Tribunal Electoral and written PREFIX-TOMO-ASIENTO
   (the last two blocks are also called libro and partida), for
   example 8-926-1601. There is NO published check digit, so this
   is format and structure validation only: a pass means the
   number is well formed, never that it exists, is active, or
   belongs to a person. Only Tribunal Electoral records confirm
   that. The hyphens matter because tomo and asiento have
   variable length, so a compact digit string like 89261601 is
   ambiguous and is rejected; hyphens, spaces or dots are all
   accepted as separators, and lowercase letters are accepted.
   A numeric prefix from 1 to 13 is the province or comarca of
   birth registration (not residence). Some sources say prefixes
   10 to 13 and the legacy suffixes are not in official published
   lists, so the decode follows common published tables and
   older cedulas may differ. Letter prefixes: PE is a Panamanian
   born abroad (PE-5-687), N is naturalized (N-19-473), and E is
   a foreigner with legal domicile (E-8-74258), where the middle
   block is the province code where the application originated
   and the last block is the order number. Legacy suffixes AV
   (pre-2006 series) and PI (indigenous registrations) appear
   after a numeric prefix, for example 10-AV-1234-12345, and get
   a warning verdict. Tomo is 1 to 4 digits, asiento is 1 to 7
   digits, neither can be all zeros, and leading zeros are
   dropped in the canonical form, so 8-0926-01601 is the same
   number as 8-926-1601. A natural person RUC in Panama is the
   cedula number plus a 2-digit DV assigned by the DGI; the DV
   is not computable from a published algorithm, so a trailing
   "DV nn" is stripped, noted, and never validated here. A
   cedula number is personal data, so only check one you are
   entitled to handle. */

export const PA_PROVINCES = [
  { code: 1, name: 'Bocas del Toro' },
  { code: 2, name: 'Coclé' },
  { code: 3, name: 'Colón' },
  { code: 4, name: 'Chiriquí' },
  { code: 5, name: 'Darién' },
  { code: 6, name: 'Herrera' },
  { code: 7, name: 'Los Santos' },
  { code: 8, name: 'Panamá' },
  { code: 9, name: 'Veraguas' },
  { code: 10, name: 'Comarca Guna Yala (incl. Madungandí y Wargandí)' },
  { code: 11, name: 'Comarca Emberá-Wounaan' },
  { code: 12, name: 'Comarca Ngäbe-Buglé' },
  { code: 13, name: 'Panamá Oeste' },
];

export const PA_LETTER_PREFIXES = [
  { code: 'PE', en: 'Panamanian born abroad', es: 'Panameño nacido en el extranjero' },
  { code: 'N', en: 'Naturalized Panamanian', es: 'Panameño naturalizado' },
  { code: 'E', en: 'Foreigner with legal domicile', es: 'Extranjero con domicilio legal' },
];

export const PA_LEGACY_SUFFIXES = [
  { code: 'AV', en: 'Legacy AV series (pre-2006)', es: 'Serie antigua AV (anterior a 2006)' },
  { code: 'PI', en: 'PI indigenous registration', es: 'Registro indígena PI' },
];

export const SAMPLE_PA_CEDULAS = [
  '8-926-1601',
  '4-712-345',
  '13-45-678',
  'PE-5-687',
  'N-19-473',
  'E-8-74258',
];

export const SAMPLE_WARNING_PA_CEDULA = '10-AV-1234-12345';

const MSG = {
  en: {
    empty: 'Enter a Panama cedula, for example 8-926-1601.',
    compact:
      'This looks like a compact number with no separators. Panama cedulas are ambiguous without separators because the tomo and asiento have variable length, so enter it in the hyphenated form as printed, for example 8-926-1601.',
    missing:
      'A Panama cedula has three blocks, PREFIX-TOMO-ASIENTO, for example 8-926-1601. This entry is missing a block.',
    extra:
      'Too many blocks: a Panama cedula is PREFIX-TOMO-ASIENTO (or the legacy form like 10-AV-1234-12345). A trailing RUC DV is a separate 2-digit code assigned by the DGI and is not part of the cedula number.',
    prefixRange:
      'Numeric prefix {p} is out of range: prefixes run from 1 to 13 (province or comarca of birth registration), or use PE, N or E.',
    prefixUnknown:
      'Unknown prefix "{p}": a Panama cedula starts with a number from 1 to 13, or PE (born abroad), N (naturalized) or E (foreigner with legal domicile).',
    suffixBad:
      'Four blocks are only accepted in the legacy form with AV or PI as the second block, for example 10-AV-1234-12345.',
    tomoDigits: 'The tomo (middle block) "{v}" must be digits only.',
    tomoLong: 'The tomo (middle block) "{v}" is too long: it is 1 to 4 digits.',
    tomoZero: 'The tomo (middle block) cannot be 0.',
    asientoDigits: 'The asiento (last block) "{v}" must be digits only.',
    asientoLong: 'The asiento (last block) "{v}" is too long: it is 1 to 7 digits.',
    asientoZero: 'The asiento (last block) cannot be 0.',
    legacy:
      'Legacy {s} form: {meaning}. The AV and PI suffixes and prefixes 10 to 13 do not appear in some official published lists, so this decode follows common published tables and older cedulas may differ. Recheck against the printed card.',
    eProvince:
      'For an E cedula the middle block is the province code where the application originated, and {v} is outside 1 to 13, so recheck it against the printed card.',
    dvNote:
      'A trailing DV {dv} was ignored and not validated: the RUC DV is a separate 2-digit code assigned by the DGI, with no published algorithm to compute it from the cedula.',
    kindProvince: 'Province or comarca prefix',
    kindLegacy: 'Legacy suffix form',
  },
  es: {
    empty: 'Escribe una cédula de Panamá, por ejemplo 8-926-1601.',
    compact:
      'Esto parece un número compacto sin separadores. Las cédulas de Panamá son ambiguas sin separadores porque el tomo y el asiento tienen longitud variable, así que escríbela con guiones tal como está impresa, por ejemplo 8-926-1601.',
    missing:
      'Una cédula de Panamá tiene tres bloques, PREFIJO-TOMO-ASIENTO, por ejemplo 8-926-1601. A esta entrada le falta un bloque.',
    extra:
      'Demasiados bloques: una cédula de Panamá es PREFIJO-TOMO-ASIENTO (o la forma antigua como 10-AV-1234-12345). El DV del RUC es un código separado de 2 dígitos asignado por la DGI y no forma parte del número de cédula.',
    prefixRange:
      'El prefijo numérico {p} está fuera de rango: los prefijos van de 1 a 13 (provincia o comarca de registro de nacimiento), o usa PE, N o E.',
    prefixUnknown:
      'Prefijo desconocido "{p}": una cédula de Panamá empieza con un número de 1 a 13, o PE (nacido en el extranjero), N (naturalizado) o E (extranjero con domicilio legal).',
    suffixBad:
      'Cuatro bloques solo se aceptan en la forma antigua con AV o PI como segundo bloque, por ejemplo 10-AV-1234-12345.',
    tomoDigits: 'El tomo (bloque del medio) "{v}" debe contener solo dígitos.',
    tomoLong: 'El tomo (bloque del medio) "{v}" es demasiado largo: tiene de 1 a 4 dígitos.',
    tomoZero: 'El tomo (bloque del medio) no puede ser 0.',
    asientoDigits: 'El asiento (último bloque) "{v}" debe contener solo dígitos.',
    asientoLong: 'El asiento (último bloque) "{v}" es demasiado largo: tiene de 1 a 7 dígitos.',
    asientoZero: 'El asiento (último bloque) no puede ser 0.',
    legacy:
      'Forma antigua {s}: {meaning}. Los sufijos AV y PI y los prefijos 10 a 13 no aparecen en algunas listas oficiales publicadas, así que esta decodificación sigue las tablas comunes publicadas y las cédulas antiguas pueden diferir. Verifícala contra la tarjeta impresa.',
    eProvince:
      'En una cédula E el bloque del medio es el código de provincia donde se originó la solicitud, y {v} está fuera de 1 a 13, así que verifícalo contra la tarjeta impresa.',
    dvNote:
      'Un DV {dv} al final fue ignorado y no validado: el DV del RUC es un código separado de 2 dígitos asignado por la DGI, sin algoritmo publicado para calcularlo desde la cédula.',
    kindProvince: 'Prefijo de provincia o comarca',
    kindLegacy: 'Forma antigua con sufijo',
  },
};

function fill(template, vars) {
  let out = template;
  for (const key of Object.keys(vars)) out = out.split('{' + key + '}').join(String(vars[key]));
  return out;
}

export function paProvinceName(code) {
  const row = PA_PROVINCES.find((p) => p.code === Number(code));
  return row ? row.name : null;
}

function stripZeros(digits) {
  const out = String(digits).replace(/^0+/, '');
  return out === '' ? '0' : out;
}

function invalid(code, error, extra = {}) {
  return {
    valid: false,
    status: 'invalid',
    kind: null,
    prefix: null,
    prefixMeaning: null,
    provinceCode: null,
    provinceName: null,
    suffix: null,
    tomo: null,
    asiento: null,
    formatted: null,
    canonical: null,
    dvIgnored: false,
    dv: null,
    warnings: [],
    notes: [],
    codes: [code],
    errorCode: code,
    error,
    ...extra,
  };
}

/* Check the tomo and asiento blocks. Returns { tomo, asiento }
   in canonical form (leading zeros dropped) or { error, code }. */
function checkTomoAsiento(tomoRaw, asientoRaw, m) {
  if (!/^\d+$/.test(tomoRaw)) return { code: 'tomo-not-digits', error: fill(m.tomoDigits, { v: tomoRaw }) };
  if (tomoRaw.length > 4) return { code: 'tomo-too-long', error: fill(m.tomoLong, { v: tomoRaw }) };
  if (/^0+$/.test(tomoRaw)) return { code: 'tomo-zero', error: m.tomoZero };
  if (!/^\d+$/.test(asientoRaw)) return { code: 'asiento-not-digits', error: fill(m.asientoDigits, { v: asientoRaw }) };
  if (asientoRaw.length > 7) return { code: 'asiento-too-long', error: fill(m.asientoLong, { v: asientoRaw }) };
  if (/^0+$/.test(asientoRaw)) return { code: 'asiento-zero', error: m.asientoZero };
  return { tomo: stripZeros(tomoRaw), asiento: stripZeros(asientoRaw) };
}

/* Validate a Panama cedula: PREFIX-TOMO-ASIENTO with hyphens,
   spaces or dots as separators, lowercase letters accepted.
   Verdict tiers in status: 'valid' (well-formed structure),
   'warning' (legacy AV/PI form, or an E cedula whose middle
   province code is outside 1 to 13), 'invalid' (bad structure).
   valid is true only for status 'valid'. There is no published
   check digit, so a pass proves correct formation only, never
   that the cedula exists, is active, or belongs to a person:
   only Tribunal Electoral records confirm that. A trailing
   "DV nn" (the separate RUC digito verificador) is stripped,
   flagged in dvIgnored with a note, and never validated. */
export function validatePaCedula(input, lang = 'en') {
  const m = MSG[lang] || MSG.en;
  let text = String(input == null ? '' : input).trim();
  if (!text) return invalid('empty', m.empty);

  let dv = null;
  const dvMatch = text.match(/[\s.\-]*\bDV\s*[:\-]?\s*(\d{2})\s*$/i);
  if (dvMatch && dvMatch.index > 0) {
    dv = dvMatch[1];
    text = text.slice(0, dvMatch.index).trim();
    if (!text) return invalid('empty', m.empty);
  }

  const blocks = text.split(/[\s.\-]+/).filter(Boolean).map((b) => b.toUpperCase());
  if (blocks.length === 1) return invalid('compact-ambiguous', m.compact, { dvIgnored: dv !== null, dv });
  if (blocks.length === 2) return invalid('missing-block', m.missing, { dvIgnored: dv !== null, dv });
  if (blocks.length > 4) return invalid('extra-blocks', m.extra, { dvIgnored: dv !== null, dv });

  const notes = [];
  const codes = [];
  if (dv !== null) {
    notes.push(fill(m.dvNote, { dv }));
    codes.push('dv-ignored');
  }
  const base = { dvIgnored: dv !== null, dv, notes, codes };

  /* Legacy four-block form: numeric prefix, AV or PI, tomo,
     asiento, for example 10-AV-1234-12345. */
  if (blocks.length === 4) {
    const [prefixRaw, suffix, tomoRaw, asientoRaw] = blocks;
    if (!PA_LEGACY_SUFFIXES.some((s) => s.code === suffix)) {
      return invalid('extra-blocks', m.suffixBad, base);
    }
    if (!/^\d+$/.test(prefixRaw)) return invalid('unknown-prefix', fill(m.prefixUnknown, { p: prefixRaw }), base);
    const prefix = Number(prefixRaw);
    if (prefix < 1 || prefix > 13) return invalid('prefix-out-of-range', fill(m.prefixRange, { p: prefix }), base);
    const checked = checkTomoAsiento(tomoRaw, asientoRaw, m);
    if (checked.error) return invalid(checked.code, checked.error, base);
    const suffixRow = PA_LEGACY_SUFFIXES.find((s) => s.code === suffix);
    const meaning = suffixRow[lang] || suffixRow.en;
    const canonical = prefix + '-' + suffix + '-' + checked.tomo + '-' + checked.asiento;
    return {
      valid: false,
      status: 'warning',
      kind: 'legacy',
      kindLabel: m.kindLegacy,
      prefix: String(prefix),
      prefixMeaning: paProvinceName(prefix),
      provinceCode: prefix,
      provinceName: paProvinceName(prefix),
      suffix,
      suffixMeaning: meaning,
      tomo: checked.tomo,
      asiento: checked.asiento,
      formatted: canonical,
      canonical,
      warnings: [fill(m.legacy, { s: suffix, meaning })],
      error: null,
      errorCode: null,
      ...base,
      codes: [...codes, 'legacy-suffix'],
    };
  }

  const [prefixRaw, tomoRaw, asientoRaw] = blocks;

  /* Numeric prefix 1 to 13: province or comarca of birth
     registration. A leading zero is accepted (08 means 8). */
  if (/^\d+$/.test(prefixRaw)) {
    const prefix = Number(prefixRaw);
    if (prefix < 1 || prefix > 13) return invalid('prefix-out-of-range', fill(m.prefixRange, { p: prefix }), base);
    const checked = checkTomoAsiento(tomoRaw, asientoRaw, m);
    if (checked.error) return invalid(checked.code, checked.error, base);
    const canonical = prefix + '-' + checked.tomo + '-' + checked.asiento;
    return {
      valid: true,
      status: 'valid',
      kind: 'province',
      kindLabel: m.kindProvince,
      prefix: String(prefix),
      prefixMeaning: paProvinceName(prefix),
      provinceCode: prefix,
      provinceName: paProvinceName(prefix),
      suffix: null,
      suffixMeaning: null,
      tomo: checked.tomo,
      asiento: checked.asiento,
      formatted: canonical,
      canonical,
      warnings: [],
      error: null,
      errorCode: null,
      ...base,
    };
  }

  /* Letter prefixes PE, N and E. */
  const letterRow = PA_LETTER_PREFIXES.find((p) => p.code === prefixRaw);
  if (!letterRow) return invalid('unknown-prefix', fill(m.prefixUnknown, { p: prefixRaw }), base);
  const meaning = letterRow[lang] || letterRow.en;
  const kind = prefixRaw === 'PE' ? 'born-abroad' : prefixRaw === 'N' ? 'naturalized' : 'foreigner';

  if (prefixRaw === 'E') {
    /* Middle block is the province code where the application
       originated; the last block is the order number. A middle
       code outside 1 to 13 warns instead of failing. */
    if (!/^\d+$/.test(tomoRaw)) return invalid('tomo-not-digits', fill(m.tomoDigits, { v: tomoRaw }), base);
    if (!/^\d+$/.test(asientoRaw)) return invalid('asiento-not-digits', fill(m.asientoDigits, { v: asientoRaw }), base);
    if (asientoRaw.length > 7) return invalid('asiento-too-long', fill(m.asientoLong, { v: asientoRaw }), base);
    if (/^0+$/.test(asientoRaw)) return invalid('asiento-zero', m.asientoZero, base);
    const provinceCode = Number(tomoRaw);
    const inRange = provinceCode >= 1 && provinceCode <= 13;
    const tomo = stripZeros(tomoRaw);
    const asiento = stripZeros(asientoRaw);
    const canonical = 'E-' + tomo + '-' + asiento;
    return {
      valid: inRange,
      status: inRange ? 'valid' : 'warning',
      kind,
      kindLabel: meaning,
      prefix: 'E',
      prefixMeaning: meaning,
      provinceCode: inRange ? provinceCode : null,
      provinceName: inRange ? paProvinceName(provinceCode) : null,
      suffix: null,
      suffixMeaning: null,
      tomo,
      asiento,
      orderNumber: asiento,
      formatted: canonical,
      canonical,
      warnings: inRange ? [] : [fill(m.eProvince, { v: tomo })],
      error: null,
      errorCode: null,
      ...base,
      codes: inRange ? codes : [...codes, 'e-province-out-of-range'],
    };
  }

  const checked = checkTomoAsiento(tomoRaw, asientoRaw, m);
  if (checked.error) return invalid(checked.code, checked.error, base);
  const canonical = prefixRaw + '-' + checked.tomo + '-' + checked.asiento;
  return {
    valid: true,
    status: 'valid',
    kind,
    kindLabel: meaning,
    prefix: prefixRaw,
    prefixMeaning: meaning,
    provinceCode: null,
    provinceName: null,
    suffix: null,
    suffixMeaning: null,
    tomo: checked.tomo,
    asiento: checked.asiento,
    formatted: canonical,
    canonical,
    warnings: [],
    error: null,
    errorCode: null,
    ...base,
  };
}

/* Parse is the same structure check: there is no check digit to
   compute, so parsing and validating are one operation. */
export const parsePaCedula = validatePaCedula;

/* Validate many cedulas, one per line, up to 100 lines. Returns
   { rows, validCount, warningCount, invalidCount, truncated }
   where each row is { input, ...validatePaCedula(input, lang) }
   (blank lines skipped). */
export function bulkValidatePaCedula(text, lang = 'en') {
  const lines = String(text == null ? '' : text)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const truncated = lines.length > 100;
  const rows = lines.slice(0, 100).map((line) => ({ input: line, ...validatePaCedula(line, lang) }));
  return {
    rows,
    validCount: rows.filter((r) => r.status === 'valid').length,
    warningCount: rows.filter((r) => r.status === 'warning').length,
    invalidCount: rows.filter((r) => r.status === 'invalid').length,
    truncated,
  };
}
