/* Pure Mozambique NUIT helpers (no DOM, so they run in both
   browser and node). The NUIT (Numero Unico de Identificacao
   Tributaria, with Portuguese diacritics in the original) is
   Mozambique's taxpayer identification number, issued by the
   Autoridade Tributaria (AT). It has 9 digits: a taxpayer-type
   digit, a 7-digit serial and a check digit, and it is printed
   on the NUIT card and appears on invoices and contracts.
   Registration for a NUIT is free. The type digit is documented
   as 1 for pessoas singulares (individuals) and 4 for pessoas
   colectivas (collective entities such as companies); other
   first digits are not documented here, so they warn as an
   unknown or unusual type rather than failing outright when the
   checksum passes, and no meaning is invented for them. The AT
   does not publish the check-digit algorithm: the rule used
   here (first 8 digits weighted 8, 9, 4, 5, 6, 7, 8, 9, sum
   modulo 11, remainder mapped through "01234567891" so a
   remainder of 10 is written as 1) was reverse-engineered from
   issued numbers and the AT lookup, as recorded in the
   python-stdnum project and a Rust crate. A checksum failure
   therefore most likely means a typing error, and the AT record
   is authoritative. A pass proves the number is internally
   consistent, never that it was issued, is registered or active,
   or belongs to the presenter. Do not confuse the NUIT with the
   BI national identity card number (12 digits plus a letter),
   the NUEL legal-entity registry number, or the NUIB bank
   identity number (15 characters). Samples are generated with a
   correct checksum and are illustrative only. A NUIT is personal
   or business data, so only check numbers you may handle. */

export const MZ_TYPES = {
  individual: {
    en: 'Individual NUIT (type digit 1, pessoas singulares)',
    es: 'NUIT de persona individual (dígito de tipo 1, pessoas singulares)',
  },
  collective: {
    en: 'Collective entity NUIT (type digit 4, pessoas colectivas)',
    es: 'NUIT de entidad colectiva (dígito de tipo 4, pessoas colectivas)',
  },
  'unknown-type': {
    en: 'NUIT shape with an undocumented type digit',
    es: 'Forma de NUIT con un dígito de tipo no documentado',
  },
  'bi-like': {
    en: 'BI national ID shape (12 digits plus a letter), not a NUIT',
    es: 'Forma de BI de identidad nacional (12 dígitos más una letra), no un NUIT',
  },
  'nuib-like': {
    en: '15-character shape (possible NUIB bank identity number), not a NUIT',
    es: 'Forma de 15 caracteres (posible NUIB de identidad bancaria), no un NUIT',
  },
};

export const MZ_FORMATS = [
  {
    code: '1 + 7 digits + check',
    en: 'Individual: type digit 1 (pessoas singulares), then a 7-digit serial, then the check digit, 9 digits in total, for example the illustrative 135792462. The NUIT is printed on the NUIT card and appears on invoices and contracts.',
    es: 'Persona individual: dígito de tipo 1 (pessoas singulares), luego un serial de 7 dígitos y luego el dígito de control, 9 dígitos en total, por ejemplo el ilustrativo 135792462. El NUIT va impreso en la tarjeta NUIT y aparece en facturas y contratos.',
  },
  {
    code: '4 + 7 digits + check',
    en: 'Collective entity: type digit 4 (pessoas colectivas, such as companies), then a 7-digit serial and the check digit, for example the illustrative 424681350. Other first digits are undocumented here and warn as an unknown or unusual type instead of failing outright.',
    es: 'Entidad colectiva: dígito de tipo 4 (pessoas colectivas, como empresas), luego un serial de 7 dígitos y el dígito de control, por ejemplo el ilustrativo 424681350. Otros primeros dígitos no están documentados aquí y advierten como tipo desconocido o inusual en vez de fallar del todo.',
  },
  {
    code: 'Weights 8 9 4 5 6 7 8 9',
    en: 'Check digit: multiply the first 8 digits by 8, 9, 4, 5, 6, 7, 8, 9, add the products, take the sum modulo 11 and map the remainder through "01234567891", so remainder 10 is written as 1. The AT does not publish this algorithm; it was reverse-engineered from issued numbers and the AT lookup.',
    es: 'Dígito de control: multiplica los primeros 8 dígitos por 8, 9, 4, 5, 6, 7, 8, 9, suma los productos, toma la suma módulo 11 y mapea el resto con "01234567891", así que un resto de 10 se escribe como 1. La AT no publica este algoritmo; fue deducido por ingeniería inversa de números emitidos y de la consulta de la AT.',
  },
  {
    code: '12 digits + letter',
    en: 'Not a NUIT: 12 digits plus a letter is the shape of the BI national identity card number. The legal-entity registry number is the NUEL, and the bank identity number is the NUIB at 15 characters. None of those is the 9-digit NUIT.',
    es: 'No es un NUIT: 12 dígitos más una letra es la forma del número de la tarjeta de identidad nacional BI. El número del registro de entidades jurídicas es el NUEL, y el número de identidad bancaria es el NUIB, de 15 caracteres. Ninguno de esos es el NUIT de 9 dígitos.',
  },
  {
    code: 'Checksum failure',
    en: 'Warning and invalid shapes: a failed checksum most likely means a typing error in one of the 9 digits, and the AT record is authoritative. An all-zero or repeated-digit number is an invalid placeholder, and a sequential number looks illustrative rather than issued.',
    es: 'Formas de advertencia e inválidas: un dígito de control que falla probablemente significa un error de tecleo en uno de los 9 dígitos, y el registro de la AT es la autoridad. Un número de puros ceros o de dígitos repetidos es un relleno inválido, y un número secuencial parece ilustrativo en vez de emitido.',
  },
];

export const SAMPLE_MZ_NUMBERS = [
  { kind: 'individual', value: '135792462' },
  { kind: 'collective', value: '424681350' },
  { kind: 'remainderTen', value: '102938471' },
  { kind: 'unknownType', value: '735792466' },
  { kind: 'badChecksum', value: '135792463' },
  { kind: 'biLike', value: '123456789012A' },
];

const WEIGHTS = [8, 9, 4, 5, 6, 7, 8, 9];
const REMAINDER_MAP = '01234567891';

/* Expected check digit for the first 8 digits of a NUIT, using
   the reverse-engineered rule described above. Returns a
   one-character string, or null when the input is not exactly
   8 digits. */
export function mzNuitCheckDigit(firstEight) {
  const s = String(firstEight == null ? '' : firstEight);
  if (!/^\d{8}$/.test(s)) return null;
  let sum = 0;
  for (let i = 0; i < 8; i += 1) sum += Number(s[i]) * WEIGHTS[i];
  return REMAINDER_MAP[sum % 11];
}

const MSG = {
  en: {
    empty: 'Enter a Mozambique NUIT, for example the illustrative 135792462 (individual, type digit 1) or 424681350 (collective entity, type digit 4). A NUIT is 9 digits: type digit, 7-digit serial and check digit.',
    badChars:
      'This entry contains characters a NUIT never uses. A NUIT is 9 digits only; spaces and hyphens between digit groups are tolerated, but letters belong to other numbers such as the BI (12 digits plus a letter).',
    badLength:
      'This is {n} digits. A NUIT is exactly 9 digits: a taxpayer-type digit, a 7-digit serial and a check digit. Recheck the number as printed on the NUIT card, invoice or contract.',
    biLike:
      'This is 12 digits plus a letter, which is the shape of the BI national identity card number, not the 9-digit NUIT. Ask for the NUIT from the NUIT card, an invoice or a contract instead.',
    nuibLike:
      'This is 15 characters, which matches the length of the NUIB bank identity number, not the 9-digit NUIT. The legal-entity registry number (NUEL) is a different number again. Ask for the 9-digit NUIT instead.',
    placeholder:
      'This is a placeholder pattern (all 9 digits are the same), not a real number, even though its checksum happens to pass. Recheck the number as issued.',
    allZero:
      'This is all zeroes, which is an invalid placeholder, not an issued NUIT. Recheck the number as printed on the NUIT card.',
    badChecksum:
      'The check digit does not match: for the first 8 digits {first8} the expected check digit is {expected}, not {actual}. That most likely means a typing error in one of the 9 digits. The AT does not publish the algorithm (this rule was reverse-engineered from issued numbers), so the AT record is authoritative; recheck the number as issued.',
    unknownType:
      'The checksum passes, but the first digit {typeDigit} is not a documented taxpayer type here: 1 is pessoas singulares (individuals) and 4 is pessoas colectivas (collective entities). It is not treated as hard-invalid, but recheck the first digit as issued before recording it, because no meaning is documented for it.',
    sequential:
      'The digits are sequential, so this looks illustrative or made up rather than issued, even though the checksum passes. Treat it as a warning and recheck the number as issued by the AT.',
    recheck: 'Recheck the number as issued; the Autoridade Tributaria (AT) record is authoritative.',
    shapeNote:
      'The checksum passes under the reverse-engineered rule (weights 8, 9, 4, 5, 6, 7, 8, 9, sum modulo 11, remainder mapped through "01234567891"). The AT does not publish the algorithm, so treat this as a strong consistency check, not an official confirmation.',
    note:
      'Well formed only: a pass proves the 9 digits are internally consistent, never that the NUIT was issued, that it is registered or active, or that it belongs to the person presenting it. The Autoridade Tributaria (AT) record is authoritative. Do not confuse the NUIT with the BI national ID number (12 digits plus a letter), the NUEL legal-entity registry number or the NUIB bank identity number (15 characters). NUIT registration is free.',
    kindLabels: {
      individual: 'Individual NUIT (type digit 1)',
      collective: 'Collective entity NUIT (type digit 4)',
      'unknown-type': 'NUIT shape, undocumented type digit',
      'bi-like': 'BI national ID shape (not a NUIT)',
      'nuib-like': '15-character shape, possible NUIB (not a NUIT)',
    },
    meanings: {
      individual: 'Type digit 1: pessoas singulares, an individual taxpayer. Then a 7-digit serial and the check digit.',
      collective: 'Type digit 4: pessoas colectivas, a collective entity such as a company. Then a 7-digit serial and the check digit.',
      'unknown-type': 'Type digit {typeDigit}: not documented here (1 is individuals, 4 is collective entities), so no meaning is claimed for it.',
      'bi-like': 'Twelve digits plus a letter: the BI national identity card shape, not a NUIT.',
      'nuib-like': 'Fifteen characters: the length of the NUIB bank identity number, not a NUIT.',
    },
    holders: {
      individual: 'Individual (pessoa singular)',
      collective: 'Collective entity (pessoa colectiva)',
      'unknown-type': 'Unknown (undocumented type digit)',
      'bi-like': 'National ID holder (BI, not a NUIT)',
      'nuib-like': 'Bank identity holder (possible NUIB, not a NUIT)',
    },
  },
  es: {
    empty: 'Escribe un NUIT de Mozambique, por ejemplo el ilustrativo 135792462 (persona individual, dígito de tipo 1) o 424681350 (entidad colectiva, dígito de tipo 4). Un NUIT tiene 9 dígitos: dígito de tipo, serial de 7 dígitos y dígito de control.',
    badChars:
      'Esta entrada contiene caracteres que un NUIT nunca usa. Un NUIT son solo 9 dígitos; los espacios y guiones entre grupos de dígitos se toleran, pero las letras pertenecen a otros números como el BI (12 dígitos más una letra).',
    badLength:
      'Esto tiene {n} dígitos. Un NUIT tiene exactamente 9 dígitos: un dígito de tipo de contribuyente, un serial de 7 dígitos y un dígito de control. Verifica el número tal como va impreso en la tarjeta NUIT, la factura o el contrato.',
    biLike:
      'Esto son 12 dígitos más una letra, que es la forma del número de la tarjeta de identidad nacional BI, no el NUIT de 9 dígitos. Pide en cambio el NUIT de la tarjeta NUIT, una factura o un contrato.',
    nuibLike:
      'Esto tiene 15 caracteres, lo que coincide con la longitud del NUIB, el número de identidad bancaria, no con el NUIT de 9 dígitos. El número del registro de entidades jurídicas (NUEL) es otro número distinto. Pide en cambio el NUIT de 9 dígitos.',
    placeholder:
      'Este es un patrón de relleno (los 9 dígitos son iguales), no un número real, aunque su dígito de control pase por casualidad. Verifica el número tal como fue emitido.',
    allZero:
      'Esto es de puros ceros, lo que es un relleno inválido, no un NUIT emitido. Verifica el número tal como va impreso en la tarjeta NUIT.',
    badChecksum:
      'El dígito de control no coincide: para los primeros 8 dígitos {first8} el dígito de control esperado es {expected}, no {actual}. Eso probablemente significa un error de tecleo en uno de los 9 dígitos. La AT no publica el algoritmo (esta regla fue deducida por ingeniería inversa de números emitidos), así que el registro de la AT es la autoridad; verifica el número tal como fue emitido.',
    unknownType:
      'El dígito de control pasa, pero el primer dígito {typeDigit} no es un tipo de contribuyente documentado aquí: 1 es pessoas singulares (personas individuales) y 4 es pessoas colectivas (entidades colectivas). No se trata como totalmente inválido, pero verifica el primer dígito tal como fue emitido antes de registrarlo, porque no hay significado documentado para él.',
    sequential:
      'Los dígitos son secuenciales, así que esto parece ilustrativo o inventado en vez de emitido, aunque el dígito de control pase. Trátalo como una advertencia y verifica el número tal como fue emitido por la AT.',
    recheck: 'Verifica el número tal como fue emitido; el registro de la Autoridade Tributaria (AT) es la autoridad.',
    shapeNote:
      'El dígito de control pasa con la regla deducida por ingeniería inversa (pesos 8, 9, 4, 5, 6, 7, 8, 9, suma módulo 11, resto mapeado con "01234567891"). La AT no publica el algoritmo, así que trátalo como una comprobación fuerte de consistencia, no como una confirmación oficial.',
    note:
      'Solo buena formación: un aprobado prueba que los 9 dígitos son internamente consistentes, nunca que el NUIT haya sido emitido, que esté registrado o activo, o que pertenezca a la persona que lo presenta. El registro de la Autoridade Tributaria (AT) es la autoridad. No confundas el NUIT con el número de identidad nacional BI (12 dígitos más una letra), el NUEL del registro de entidades jurídicas ni el NUIB de identidad bancaria (15 caracteres). El registro del NUIT es gratuito.',
    kindLabels: {
      individual: 'NUIT de persona individual (dígito de tipo 1)',
      collective: 'NUIT de entidad colectiva (dígito de tipo 4)',
      'unknown-type': 'Forma de NUIT, dígito de tipo no documentado',
      'bi-like': 'Forma de BI de identidad nacional (no un NUIT)',
      'nuib-like': 'Forma de 15 caracteres, posible NUIB (no un NUIT)',
    },
    meanings: {
      individual: 'Dígito de tipo 1: pessoas singulares, un contribuyente individual. Luego un serial de 7 dígitos y el dígito de control.',
      collective: 'Dígito de tipo 4: pessoas colectivas, una entidad colectiva como una empresa. Luego un serial de 7 dígitos y el dígito de control.',
      'unknown-type': 'Dígito de tipo {typeDigit}: no documentado aquí (1 es personas individuales, 4 es entidades colectivas), así que no se afirma ningún significado para él.',
      'bi-like': 'Doce dígitos más una letra: la forma de la tarjeta de identidad nacional BI, no un NUIT.',
      'nuib-like': 'Quince caracteres: la longitud del NUIB, el número de identidad bancaria, no un NUIT.',
    },
    holders: {
      individual: 'Persona individual (pessoa singular)',
      collective: 'Entidad colectiva (pessoa colectiva)',
      'unknown-type': 'Desconocido (dígito de tipo no documentado)',
      'bi-like': 'Titular de identidad nacional (BI, no un NUIT)',
      'nuib-like': 'Titular de identidad bancaria (posible NUIB, no un NUIT)',
    },
  },
};

function fill(template, vars) {
  let out = template;
  for (const key of Object.keys(vars)) out = out.split('{' + key + '}').join(String(vars[key]));
  return out;
}

function baseResult(extra = {}) {
  return {
    valid: false,
    status: 'invalid',
    kind: null,
    kindLabel: null,
    typeLabel: null,
    typeDigit: null,
    prefix: null,
    prefixMeaning: null,
    holderType: null,
    serial: null,
    serialLength: null,
    digitCount: null,
    checkDigit: null,
    expectedCheckDigit: null,
    checksumValid: null,
    canonical: null,
    formatted: null,
    compact: null,
    warnings: [],
    notes: [],
    codes: [],
    errorCode: null,
    error: null,
    ...extra,
  };
}

function invalid(code, error, extra = {}) {
  return baseResult({ codes: [code], errorCode: code, error, ...extra });
}

function isSequential(digits) {
  if (digits.length < 3) return false;
  let up = true;
  let down = true;
  for (let i = 1; i < digits.length; i += 1) {
    const prev = Number(digits[i - 1]);
    const cur = Number(digits[i]);
    if (cur !== (prev + 1) % 10) up = false;
    if (cur !== (prev + 9) % 10) down = false;
  }
  return up || down;
}

function fieldsFor(kind, compact, m, lang) {
  const isNuit = compact.length === 9 && /^\d{9}$/.test(compact);
  const typeDigit = isNuit ? compact[0] : null;
  return {
    kind,
    kindLabel: m.kindLabels[kind],
    typeLabel: MZ_TYPES[kind][lang] || MZ_TYPES[kind].en,
    typeDigit,
    prefix: typeDigit,
    prefixMeaning: fill(m.meanings[kind], { typeDigit: typeDigit || '' }),
    holderType: m.holders[kind],
    serial: isNuit ? compact.slice(1, 8) : null,
    serialLength: isNuit ? 7 : null,
    digitCount: compact.replace(/\D/g, '').length,
    checkDigit: isNuit ? compact[8] : null,
    expectedCheckDigit: isNuit ? mzNuitCheckDigit(compact.slice(0, 8)) : null,
    checksumValid: isNuit ? mzNuitCheckDigit(compact.slice(0, 8)) === compact[8] : null,
    canonical: compact,
    formatted: isNuit
      ? compact.slice(0, 3) + ' ' + compact.slice(3, 6) + ' ' + compact.slice(6)
      : compact,
    compact,
  };
}

/* Validate a Mozambique NUIT entry. Spaces, dots and hyphens
   between digit groups are tolerated. A NUIT is 9 digits: type
   digit (1 individual, 4 collective entity, anything else an
   undocumented-type warning when the checksum passes), a
   7-digit serial and a check digit verified with the
   reverse-engineered weights 8, 9, 4, 5, 6, 7, 8, 9 modulo 11
   rule. A checksum failure is invalid and most likely a typing
   error. The BI shape (12 digits plus a letter) and a
   15-character shape (possible NUIB) warn as different numbers.
   All-zero and repeated-digit numbers are invalid placeholders. */
export function validateMzNuit(input, lang = 'en') {
  const m = MSG[lang] || MSG.en;
  const raw = String(input == null ? '' : input).trim().toUpperCase();
  if (!raw) return invalid('empty', m.empty);
  if (!/^[A-Z0-9 \-\.]+$/.test(raw)) return invalid('bad-chars', m.badChars);

  const compact = raw.replace(/[\s\-\.]+/g, '');
  if (!compact) return invalid('empty', m.empty);

  if (/^\d{12}[A-Z]$/.test(compact)) {
    const fields = fieldsFor('bi-like', compact, m, lang);
    return baseResult({
      ...fields,
      status: 'warning',
      valid: false,
      codes: ['bi-like'],
      warnings: [m.biLike],
      notes: [m.note],
    });
  }
  if (/^[A-Z0-9]{15}$/.test(compact)) {
    const fields = fieldsFor('nuib-like', compact, m, lang);
    return baseResult({
      ...fields,
      status: 'warning',
      valid: false,
      codes: ['nuib-like'],
      warnings: [m.nuibLike],
      notes: [m.note],
    });
  }
  if (!/^\d+$/.test(compact)) return invalid('bad-chars', m.badChars, { compact });
  if (compact.length !== 9) {
    return invalid(
      'bad-length',
      fill(m.badLength, { n: compact.length }) + ' ' + m.recheck,
      { compact, digitCount: compact.length },
    );
  }

  const kind = compact[0] === '1' ? 'individual' : compact[0] === '4' ? 'collective' : 'unknown-type';
  const fields = fieldsFor(kind, compact, m, lang);

  if (/^0+$/.test(compact)) {
    return invalid('all-zero', m.allZero, { ...fields, status: 'invalid', valid: false });
  }
  if (/^(\d)\1+$/.test(compact)) {
    return invalid('placeholder', m.placeholder, { ...fields, status: 'invalid', valid: false });
  }
  if (!fields.checksumValid) {
    return invalid(
      'bad-checksum',
      fill(m.badChecksum, {
        first8: compact.slice(0, 8),
        expected: fields.expectedCheckDigit,
        actual: fields.checkDigit,
      }),
      { ...fields, status: 'invalid', valid: false },
    );
  }

  const warnings = [];
  const codes = [];
  if (kind === 'unknown-type') {
    warnings.push(fill(m.unknownType, { typeDigit: compact[0] }));
    codes.push('unknown-type-digit');
  }
  if (isSequential(compact)) {
    warnings.push(m.sequential);
    codes.push('sequential');
  }
  if (warnings.length) {
    return baseResult({
      ...fields,
      status: 'warning',
      valid: false,
      codes,
      warnings,
      notes: [m.shapeNote, m.note],
    });
  }

  return baseResult({
    ...fields,
    notes: [m.shapeNote, m.note],
    status: 'valid',
    valid: true,
  });
}

/* Parse is the same check: validating already decodes the type
   digit, serial and check digit. */
export const parseMzNuit = validateMzNuit;

/* Validate many numbers, one per line, up to 100 lines.
   Returns { rows, validCount, warningCount, invalidCount,
   truncated } where each row is { input, ...validateMzNuit }
   (blank lines skipped). */
export function bulkValidateMzNuit(text, lang = 'en') {
  const lines = String(text == null ? '' : text)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const truncated = lines.length > 100;
  const rows = lines
    .slice(0, 100)
    .map((line) => ({ input: line, ...validateMzNuit(line, lang) }));
  return {
    rows,
    validCount: rows.filter((r) => r.status === 'valid').length,
    warningCount: rows.filter((r) => r.status === 'warning').length,
    invalidCount: rows.filter((r) => r.status === 'invalid').length,
    truncated,
  };
}
