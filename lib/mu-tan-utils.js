/* Pure Mauritius TAN helpers (no DOM, so they run in both
   browser and node). The TAN (Tax Account Number) is Mauritius's
   taxpayer identification number, issued by the Mauritius
   Revenue Authority (MRA) and defined in section 2 of the
   Income Tax Act 1995. It is exactly 8 numerals. The first
   digit decodes the holder class: individuals start with 1, 5,
   7 or 8 and entities start with 2 or 3; first digits 0, 4, 6
   and 9 are unassigned, so they are invalid. No check digit is
   published (the OECD Mauritius TIN sheet gives only the
   leading-digit rule), so this is an honest format-only check:
   a well-formed TAN does not prove it was issued or is
   registered, and the MRA offers no public online TAN
   verification tool. The VAT Registration Number is the same
   number as the TAN, and the MRA publishes a quarterly List of
   VAT Registered Persons (name, trading name, BRN, VAT number),
   which is the official route to check a supplier. Do not
   confuse the TAN with the BRN (Business Registration Number,
   a letter plus digits from the CBRD/Registrar; C for company
   and I for individual in the MRA VAT list) or with the
   14-character NID/NIC national identity number. Businesses
   need both a BRN and a TAN, and the TAN is issued
   automatically after the BRN for businesses; individuals
   apply via MRA e-Services and the TAN arrives by email, and a
   lost TAN is retrieved via the Taxpayer Portal with the
   NID/NCID. A TAN is printed on tax returns, MRA letters and
   notices, statements of emoluments and Tax Residence
   Certificates, and it is not automatically issued to all
   residents, only where there is a tax obligation or
   registration. Samples are illustrative only. A TAN is
   personal or business data, so only check numbers you may
   handle. */

export const MU_TYPES = {
  individual: {
    en: 'Individual TAN (first digit 1, 5, 7 or 8)',
    es: 'TAN de persona individual (primer dígito 1, 5, 7 u 8)',
  },
  entity: {
    en: 'Entity TAN (first digit 2 or 3)',
    es: 'TAN de entidad (primer dígito 2 o 3)',
  },
  'brn-company': {
    en: 'BRN shape, company (letter C plus digits), not a TAN',
    es: 'Forma de BRN, empresa (letra C más dígitos), no un TAN',
  },
  'brn-individual': {
    en: 'BRN shape, individual (letter I plus digits), not a TAN',
    es: 'Forma de BRN, persona individual (letra I más dígitos), no un TAN',
  },
  'brn-possible': {
    en: 'Letter plus digits (possible BRN), not a TAN',
    es: 'Letra más dígitos (posible BRN), no un TAN',
  },
  'nid-like': {
    en: '14-character shape (possible NID/NIC national ID), not a TAN',
    es: 'Forma de 14 caracteres (posible NID/NIC de identidad nacional), no un TAN',
  },
};

export const MU_FORMATS = [
  {
    code: '1, 5, 7, 8 + 7 digits',
    en: 'Individual: first digit 1, 5, 7 or 8, then 7 more numerals, 8 in total, for example the illustrative 13579246. The TAN is issued by the Mauritius Revenue Authority (MRA) and printed on tax returns, MRA letters, statements of emoluments and Tax Residence Certificates.',
    es: 'Persona individual: primer dígito 1, 5, 7 u 8, luego 7 dígitos más, 8 en total, por ejemplo el ilustrativo 13579246. El TAN lo emite la Mauritius Revenue Authority (MRA) y va impreso en declaraciones, cartas de la MRA, estados de emolumentos y certificados de residencia fiscal.',
  },
  {
    code: '2, 3 + 7 digits',
    en: 'Entity: first digit 2 or 3, then 7 more numerals, for example the illustrative 24681357. First digits 0, 4, 6 and 9 are unassigned, so an 8-digit number starting with one of them is invalid as a TAN. Businesses get the TAN automatically after the BRN.',
    es: 'Entidad: primer dígito 2 o 3, luego 7 dígitos más, por ejemplo el ilustrativo 24681357. Los primeros dígitos 0, 4, 6 y 9 no están asignados, así que un número de 8 dígitos que empieza con uno de ellos es inválido como TAN. Las empresas reciben el TAN automáticamente después del BRN.',
  },
  {
    code: 'No check digit',
    en: 'No check digit is published for the TAN: the OECD Mauritius TIN sheet gives only the leading-digit rule, so this is a format-only check. A well-formed number does not prove it was issued or is registered, and the MRA offers no public online TAN verification tool.',
    es: 'No hay dígito de control publicado para el TAN: la ficha TIN de Mauricio de la OCDE da solo la regla del primer dígito, así que esta es una comprobación solo de formato. Un número bien formado no prueba que haya sido emitido o esté registrado, y la MRA no ofrece una herramienta pública en línea de verificación del TAN.',
  },
  {
    code: 'VAT number = TAN',
    en: 'The VAT Registration Number is the same as the TAN, there is no third number. To check a supplier officially, use the quarterly List of VAT Registered Persons published by the MRA, which shows name, trading name, BRN and VAT number.',
    es: 'El número de registro de IVA (VAT) es el mismo que el TAN, no hay un tercer número. Para comprobar un proveedor oficialmente, usa la lista trimestral de personas registradas en VAT que publica la MRA, con nombre, nombre comercial, BRN y número VAT.',
  },
  {
    code: 'Letter + digits / 14 chars',
    en: 'Not a TAN: a letter plus digits is the BRN (Business Registration Number) shape, C for company and I for individual in the MRA VAT list, for example the illustrative C24681357. A 14-character entry matches the NID/NIC national identity number. MRA e-Services accepts TAN, BRN or NIC as separate credentials.',
    es: 'No es un TAN: una letra más dígitos es la forma del BRN (Business Registration Number), C para empresa e I para persona individual en la lista VAT de la MRA, por ejemplo el ilustrativo C24681357. Una entrada de 14 caracteres coincide con el NID/NIC de identidad nacional. Los e-Services de la MRA aceptan TAN, BRN o NIC como credenciales separadas.',
  },
];

export const SAMPLE_MU_NUMBERS = [
  { kind: 'individual1', value: '13579246' },
  { kind: 'individual5', value: '52468137' },
  { kind: 'individual7', value: '71357924' },
  { kind: 'individual8', value: '84628135' },
  { kind: 'entity2', value: '24681357' },
  { kind: 'entity3', value: '35792468' },
  { kind: 'brnCompany', value: 'C24681357' },
  { kind: 'unassigned', value: '43579246' },
];

const INDIVIDUAL_FIRST = new Set(['1', '5', '7', '8']);
const ENTITY_FIRST = new Set(['2', '3']);

const MSG = {
  en: {
    empty: 'Enter a Mauritius TAN, for example the illustrative 13579246 (individual, first digit 1) or 24681357 (entity, first digit 2). A TAN is exactly 8 numerals.',
    badChars:
      'This entry contains characters a TAN never uses. A TAN is 8 numerals only; spaces and hyphens between digit groups are tolerated, but a letter plus digits is the BRN shape and 14 characters matches the NID/NIC.',
    badLength:
      'This is {n} digits. A TAN is exactly 8 numerals: a first digit that decodes the holder class (individuals 1, 5, 7 or 8; entities 2 or 3), then 7 more numerals. Recheck the number as printed on the tax return, MRA letter or statement of emoluments.',
    unassigned:
      'The first digit {firstDigit} is unassigned for a Mauritius TAN: individuals start with 1, 5, 7 or 8 and entities start with 2 or 3, while 0, 4, 6 and 9 are not assigned. This cannot be a TAN as written, so recheck the first digit as issued by the MRA.',
    brnCompany:
      'This is the letter C plus digits, which is the BRN (Business Registration Number) shape for a company in the MRA VAT list, not the 8-numeral TAN. Businesses need both numbers: the BRN from the CBRD/Registrar and the TAN from the MRA, issued automatically after the BRN. Ask for the TAN instead.',
    brnIndividual:
      'This is the letter I plus digits, which is the BRN (Business Registration Number) shape for an individual in the MRA VAT list, not the 8-numeral TAN. Ask for the TAN from the MRA instead; individuals apply via MRA e-Services and the TAN arrives by email.',
    brnPossible:
      'This is a letter plus digits, which matches the possible BRN (Business Registration Number) shape, not the 8-numeral TAN. In the MRA VAT list the BRN starts with C for a company or I for an individual. Ask for the TAN from the MRA instead.',
    nidLike:
      'This is 14 characters, which matches the NID/NIC national identity number, not the 8-numeral TAN. MRA e-Services accepts TAN, BRN or NIC as separate credentials, so keep them apart. A lost TAN is retrieved via the Taxpayer Portal with the NID/NCID.',
    placeholder:
      'This is a placeholder pattern (all 8 digits are the same), not a real number. Recheck the number as issued by the MRA.',
    allZero:
      'This is all zeroes, which is an invalid placeholder, not an issued TAN. Recheck the number as issued by the MRA.',
    sequential:
      'The digits are sequential, so this looks illustrative or made up rather than issued, even though the first digit decodes to a holder class. Treat it as a warning and recheck the number as issued by the MRA.',
    recheck: 'Recheck the number as issued; the Mauritius Revenue Authority (MRA) record is authoritative.',
    shapeNote:
      'Format only: no check digit is published for the TAN (the OECD Mauritius TIN sheet gives only the leading-digit rule), so there is no checksum to verify. The first digit is the decodable part.',
    note:
      'Well formed only: a pass proves the 8 numerals follow the TAN format, never that the TAN was issued, that it is registered, or that it belongs to the person presenting it, and the MRA offers no public online TAN verification tool. The VAT Registration Number is the same as the TAN; to check a supplier, use the quarterly List of VAT Registered Persons published by the MRA (name, trading name, BRN, VAT number). Do not confuse the TAN with the BRN (letter plus digits) or the 14-character NID/NIC.',
    kindLabels: {
      individual: 'Individual TAN (first digit 1, 5, 7 or 8)',
      entity: 'Entity TAN (first digit 2 or 3)',
      'brn-company': 'BRN shape, company (not a TAN)',
      'brn-individual': 'BRN shape, individual (not a TAN)',
      'brn-possible': 'Letter plus digits, possible BRN (not a TAN)',
      'nid-like': '14-character shape, possible NID/NIC (not a TAN)',
    },
    meanings: {
      individual: 'First digit {firstDigit}: an individual taxpayer (individuals start with 1, 5, 7 or 8). Then 7 more numerals, with no published check digit.',
      entity: 'First digit {firstDigit}: an entity (entities start with 2 or 3). Then 7 more numerals, with no published check digit.',
      'brn-company': 'Letter C plus digits: the BRN shape for a company, not a TAN.',
      'brn-individual': 'Letter I plus digits: the BRN shape for an individual, not a TAN.',
      'brn-possible': 'A letter plus digits: a possible BRN shape, not a TAN.',
      'nid-like': 'Fourteen characters: the NID/NIC national identity shape, not a TAN.',
    },
    holders: {
      individual: 'Individual',
      entity: 'Entity',
      'brn-company': 'Company (BRN, not a TAN)',
      'brn-individual': 'Individual (BRN, not a TAN)',
      'brn-possible': 'Possible BRN holder (not a TAN)',
      'nid-like': 'National ID holder (possible NID/NIC, not a TAN)',
    },
  },
  es: {
    empty: 'Escribe un TAN de Mauricio, por ejemplo el ilustrativo 13579246 (persona individual, primer dígito 1) o 24681357 (entidad, primer dígito 2). Un TAN tiene exactamente 8 dígitos.',
    badChars:
      'Esta entrada contiene caracteres que un TAN nunca usa. Un TAN son solo 8 dígitos; los espacios y guiones entre grupos de dígitos se toleran, pero una letra más dígitos es la forma del BRN y 14 caracteres coincide con el NID/NIC.',
    badLength:
      'Esto tiene {n} dígitos. Un TAN tiene exactamente 8 dígitos: un primer dígito que decodifica la clase del titular (personas individuales 1, 5, 7 u 8; entidades 2 o 3), luego 7 dígitos más. Verifica el número tal como va impreso en la declaración, la carta de la MRA o el estado de emolumentos.',
    unassigned:
      'El primer dígito {firstDigit} no está asignado para un TAN de Mauricio: las personas individuales empiezan con 1, 5, 7 u 8 y las entidades empiezan con 2 o 3, mientras que 0, 4, 6 y 9 no están asignados. Esto no puede ser un TAN tal como está escrito, así que verifica el primer dígito tal como fue emitido por la MRA.',
    brnCompany:
      'Esto es la letra C más dígitos, que es la forma del BRN (Business Registration Number) para una empresa en la lista VAT de la MRA, no el TAN de 8 dígitos. Las empresas necesitan ambos números: el BRN del CBRD/Registrar y el TAN de la MRA, emitido automáticamente después del BRN. Pide en cambio el TAN.',
    brnIndividual:
      'Esto es la letra I más dígitos, que es la forma del BRN (Business Registration Number) para una persona individual en la lista VAT de la MRA, no el TAN de 8 dígitos. Pide en cambio el TAN de la MRA; las personas individuales lo solicitan por los e-Services de la MRA y el TAN llega por correo electrónico.',
    brnPossible:
      'Esto es una letra más dígitos, lo que coincide con la posible forma del BRN (Business Registration Number), no con el TAN de 8 dígitos. En la lista VAT de la MRA el BRN empieza con C para una empresa o I para una persona individual. Pide en cambio el TAN de la MRA.',
    nidLike:
      'Esto tiene 14 caracteres, lo que coincide con el NID/NIC, el número de identidad nacional, no con el TAN de 8 dígitos. Los e-Services de la MRA aceptan TAN, BRN o NIC como credenciales separadas, así que no los mezcles. Un TAN perdido se recupera por el Taxpayer Portal con el NID/NCID.',
    placeholder:
      'Este es un patrón de relleno (los 8 dígitos son iguales), no un número real. Verifica el número tal como fue emitido por la MRA.',
    allZero:
      'Esto es de puros ceros, lo que es un relleno inválido, no un TAN emitido. Verifica el número tal como fue emitido por la MRA.',
    sequential:
      'Los dígitos son secuenciales, así que esto parece ilustrativo o inventado en vez de emitido, aunque el primer dígito decodifique una clase de titular. Trátalo como una advertencia y verifica el número tal como fue emitido por la MRA.',
    recheck: 'Verifica el número tal como fue emitido; el registro de la Mauritius Revenue Authority (MRA) es la autoridad.',
    shapeNote:
      'Solo formato: no hay dígito de control publicado para el TAN (la ficha TIN de Mauricio de la OCDE da solo la regla del primer dígito), así que no hay checksum que verificar. El primer dígito es la parte decodificable.',
    note:
      'Solo buena formación: un aprobado prueba que los 8 dígitos siguen el formato del TAN, nunca que el TAN haya sido emitido, que esté registrado, o que pertenezca a la persona que lo presenta, y la MRA no ofrece una herramienta pública en línea de verificación del TAN. El número de registro VAT es el mismo que el TAN; para comprobar un proveedor, usa la lista trimestral de personas registradas en VAT que publica la MRA (nombre, nombre comercial, BRN, número VAT). No confundas el TAN con el BRN (letra más dígitos) ni con el NID/NIC de 14 caracteres.',
    kindLabels: {
      individual: 'TAN de persona individual (primer dígito 1, 5, 7 u 8)',
      entity: 'TAN de entidad (primer dígito 2 o 3)',
      'brn-company': 'Forma de BRN, empresa (no un TAN)',
      'brn-individual': 'Forma de BRN, persona individual (no un TAN)',
      'brn-possible': 'Letra más dígitos, posible BRN (no un TAN)',
      'nid-like': 'Forma de 14 caracteres, posible NID/NIC (no un TAN)',
    },
    meanings: {
      individual: 'Primer dígito {firstDigit}: un contribuyente individual (las personas individuales empiezan con 1, 5, 7 u 8). Luego 7 dígitos más, sin dígito de control publicado.',
      entity: 'Primer dígito {firstDigit}: una entidad (las entidades empiezan con 2 o 3). Luego 7 dígitos más, sin dígito de control publicado.',
      'brn-company': 'Letra C más dígitos: la forma del BRN para una empresa, no un TAN.',
      'brn-individual': 'Letra I más dígitos: la forma del BRN para una persona individual, no un TAN.',
      'brn-possible': 'Una letra más dígitos: una posible forma de BRN, no un TAN.',
      'nid-like': 'Catorce caracteres: la forma de identidad nacional NID/NIC, no un TAN.',
    },
    holders: {
      individual: 'Persona individual',
      entity: 'Entidad',
      'brn-company': 'Empresa (BRN, no un TAN)',
      'brn-individual': 'Persona individual (BRN, no un TAN)',
      'brn-possible': 'Posible titular de BRN (no un TAN)',
      'nid-like': 'Titular de identidad nacional (posible NID/NIC, no un TAN)',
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
    firstDigit: null,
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
  const isTan = compact.length === 8 && /^\d{8}$/.test(compact);
  const firstDigit = isTan ? compact[0] : null;
  return {
    kind,
    kindLabel: m.kindLabels[kind],
    typeLabel: MU_TYPES[kind][lang] || MU_TYPES[kind].en,
    firstDigit,
    typeDigit: firstDigit,
    prefix: firstDigit,
    prefixMeaning: fill(m.meanings[kind], { firstDigit: firstDigit || '' }),
    holderType: m.holders[kind],
    serial: isTan ? compact.slice(1) : null,
    serialLength: isTan ? 7 : null,
    digitCount: compact.replace(/\D/g, '').length,
    checkDigit: null,
    expectedCheckDigit: null,
    checksumValid: null,
    canonical: compact,
    formatted: isTan
      ? compact.slice(0, 4) + ' ' + compact.slice(4)
      : compact,
    compact,
  };
}

/* Validate a Mauritius TAN entry. Spaces, dots and hyphens
   between digit groups are tolerated. A TAN is exactly 8
   numerals; the first digit decodes the holder class
   (individuals 1, 5, 7 or 8; entities 2 or 3) and first digits
   0, 4, 6 and 9 are unassigned and invalid. No check digit is
   published, so this is a format-only check. A letter plus
   digits warns as a BRN shape (C company, I individual, any
   other letter a possible BRN) and 14 characters warns as the
   NID/NIC national identity number. All-zero and
   repeated-digit numbers are invalid placeholders, and a
   sequential number warns as illustrative. */
export function validateMuTan(input, lang = 'en') {
  const m = MSG[lang] || MSG.en;
  const raw = String(input == null ? '' : input).trim().toUpperCase();
  if (!raw) return invalid('empty', m.empty);
  if (!/^[A-Z0-9 \-\.]+$/.test(raw)) return invalid('bad-chars', m.badChars);

  const compact = raw.replace(/[\s\-\.]+/g, '');
  if (!compact) return invalid('empty', m.empty);

  if (/^[A-Z0-9]{14}$/.test(compact)) {
    const fields = fieldsFor('nid-like', compact, m, lang);
    return baseResult({
      ...fields,
      status: 'warning',
      valid: false,
      codes: ['nid-like'],
      warnings: [m.nidLike],
      notes: [m.note],
    });
  }
  if (/^[CI]\d+$/.test(compact)) {
    const kind = compact[0] === 'C' ? 'brn-company' : 'brn-individual';
    const fields = fieldsFor(kind, compact, m, lang);
    return baseResult({
      ...fields,
      status: 'warning',
      valid: false,
      codes: [kind],
      warnings: [compact[0] === 'C' ? m.brnCompany : m.brnIndividual],
      notes: [m.note],
    });
  }
  if (/^[A-Z]\d+$/.test(compact)) {
    const fields = fieldsFor('brn-possible', compact, m, lang);
    return baseResult({
      ...fields,
      status: 'warning',
      valid: false,
      codes: ['brn-possible'],
      warnings: [m.brnPossible],
      notes: [m.note],
    });
  }
  if (!/^\d+$/.test(compact)) return invalid('bad-chars', m.badChars, { compact });
  if (compact.length !== 8) {
    return invalid(
      'bad-length',
      fill(m.badLength, { n: compact.length }) + ' ' + m.recheck,
      { compact, digitCount: compact.length },
    );
  }

  const first = compact[0];
  const kind = INDIVIDUAL_FIRST.has(first) ? 'individual' : ENTITY_FIRST.has(first) ? 'entity' : null;

  if (/^0+$/.test(compact)) {
    const fields = kind ? fieldsFor(kind, compact, m, lang) : { compact, digitCount: 8, firstDigit: first, typeDigit: first, prefix: first, canonical: compact, formatted: compact.slice(0, 4) + ' ' + compact.slice(4) };
    return invalid('all-zero', m.allZero, { ...fields, status: 'invalid', valid: false });
  }
  if (/^(\d)\1+$/.test(compact)) {
    const fields = kind ? fieldsFor(kind, compact, m, lang) : { compact, digitCount: 8, firstDigit: first, typeDigit: first, prefix: first, canonical: compact, formatted: compact.slice(0, 4) + ' ' + compact.slice(4) };
    return invalid('placeholder', m.placeholder, { ...fields, status: 'invalid', valid: false });
  }
  if (!kind) {
    return invalid(
      'unassigned-first-digit',
      fill(m.unassigned, { firstDigit: first }),
      {
        compact,
        canonical: compact,
        formatted: compact.slice(0, 4) + ' ' + compact.slice(4),
        digitCount: 8,
        firstDigit: first,
        typeDigit: first,
        prefix: first,
        serial: compact.slice(1),
        serialLength: 7,
        status: 'invalid',
        valid: false,
      },
    );
  }

  const fields = fieldsFor(kind, compact, m, lang);

  if (isSequential(compact)) {
    return baseResult({
      ...fields,
      status: 'warning',
      valid: false,
      codes: ['sequential'],
      warnings: [m.sequential],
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

/* Parse is the same check: validating already decodes the
   first digit and holder class. */
export const parseMuTan = validateMuTan;

/* Validate many numbers, one per line, up to 100 lines.
   Returns { rows, validCount, warningCount, invalidCount,
   truncated } where each row is { input, ...validateMuTan }
   (blank lines skipped). */
export function bulkValidateMuTan(text, lang = 'en') {
  const lines = String(text == null ? '' : text)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const truncated = lines.length > 100;
  const rows = lines
    .slice(0, 100)
    .map((line) => ({ input: line, ...validateMuTan(line, lang) }));
  return {
    rows,
    validCount: rows.filter((r) => r.status === 'valid').length,
    warningCount: rows.filter((r) => r.status === 'warning').length,
    invalidCount: rows.filter((r) => r.status === 'invalid').length,
    truncated,
  };
}
