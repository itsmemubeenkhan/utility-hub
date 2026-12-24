/* Pure Nigeria TIN / Tax ID helpers (no DOM, so they run in
   both browser and node). From 1 January 2026, under the
   Nigeria Tax Administration Act 2025, Nigeria replaced the
   old Taxpayer Identification Numbers (TINs) with a single
   13-digit Tax ID, administered by the Nigeria Revenue
   Service (NRS, successor to FIRS) with the Joint Revenue
   Board. For individuals the Tax ID is linked to the
   11-digit National Identification Number (NIN) issued by
   NIMC, and it is retrieved on the Individual tab at
   taxid.nrs.gov.ng (mirror taxid.jrb.gov.ng) by entering
   the NIN and confirming name, date of birth and gender.
   For businesses the Tax ID is linked to the Corporate
   Affairs Commission (CAC) registration number, retrieved
   on the Corporate tab: RC for companies, BN for business
   names and IT for incorporated trustees. Legacy TINs were
   10 digits, and some older tables mixed 12-digit corporate
   and 10-digit individual numbers, so 10-digit and 12-digit
   entries are treated here as legacy warnings, never as
   current Tax IDs. The 11-digit NIN itself is not the Tax
   ID: the portal returns a separate 13-digit number, so an
   11-digit entry is a warning tier. No check digit has been
   published for the 13-digit Tax ID, so this is a format
   check only: a pass proves the number is the right shape,
   never that it was issued, that it is active, or that it
   belongs to anyone. Official retrieval and verification
   happen only at taxid.nrs.gov.ng. Never type a NIN on a
   lookalike site. All samples here are illustrative and
   made up. A Tax ID and a NIN are personal data, so only
   check numbers you are entitled to handle. */

export const NG_TYPES = {
  'tax-id': {
    en: 'Nigeria Tax ID (13 digits, current format from 1 January 2026)',
    es: 'Tax ID de Nigeria (13 dígitos, formato actual desde el 1 de enero de 2026)',
  },
  nin: {
    en: 'NIN-shaped number (11 digits, not the Tax ID)',
    es: 'Número con forma de NIN (11 dígitos, no es el Tax ID)',
  },
  'legacy-tin-10': {
    en: 'Legacy TIN shape (10 digits, pre-2026)',
    es: 'Forma de TIN anterior (10 dígitos, antes de 2026)',
  },
  'legacy-12': {
    en: 'Legacy or ambiguous shape (12 digits)',
    es: 'Forma anterior o ambigua (12 dígitos)',
  },
  'cac-rc': {
    en: 'CAC registration number, RC (company)',
    es: 'Número de registro CAC, RC (empresa)',
  },
  'cac-bn': {
    en: 'CAC registration number, BN (business name)',
    es: 'Número de registro CAC, BN (nombre comercial)',
  },
  'cac-it': {
    en: 'CAC registration number, IT (incorporated trustees)',
    es: 'Número de registro CAC, IT (fideicomisarios incorporados)',
  },
};

export const NG_FORMATS = [
  {
    code: '13 digits',
    en: 'Current Nigeria Tax ID, the single format from 1 January 2026 under the Nigeria Tax Administration Act 2025, for example the illustrative made-up 1122334455667. No check digit has been published, so only the shape can be checked here.',
    es: 'Tax ID actual de Nigeria, el formato único desde el 1 de enero de 2026 bajo la Nigeria Tax Administration Act 2025, por ejemplo el ilustrativo inventado 1122334455667. No se ha publicado dígito de control, así que aquí solo se puede comprobar la forma.',
  },
  {
    code: '11 digits (NIN)',
    en: 'Warning shape: 11 digits matches the National Identification Number (NIN) issued by NIMC, for example the illustrative 11223344556. The NIN is not the Tax ID. Use it on the Individual tab at taxid.nrs.gov.ng to retrieve the separate 13-digit Tax ID.',
    es: 'Forma de advertencia: 11 dígitos coincide con el National Identification Number (NIN) emitido por NIMC, por ejemplo el ilustrativo 11223344556. El NIN no es el Tax ID. Úsalo en la pestaña Individual de taxid.nrs.gov.ng para obtener el Tax ID separado de 13 dígitos.',
  },
  {
    code: '10 digits (legacy TIN)',
    en: 'Warning shape: legacy TINs were 10 digits, for example the illustrative 1122334455. Since 1 January 2026 the current format is the 13-digit Tax ID, so retrieve the new number at taxid.nrs.gov.ng instead of relying on the old TIN.',
    es: 'Forma de advertencia: los TIN anteriores tenían 10 dígitos, por ejemplo el ilustrativo 1122334455. Desde el 1 de enero de 2026 el formato actual es el Tax ID de 13 dígitos, así que obtén el número nuevo en taxid.nrs.gov.ng en vez de confiar en el TIN viejo.',
  },
  {
    code: '12 digits (legacy)',
    en: 'Warning shape: some older tables mixed 12-digit corporate and 10-digit individual numbers, for example the illustrative 112233445566. A 12-digit entry is legacy or ambiguous, not a current 13-digit Tax ID.',
    es: 'Forma de advertencia: algunas tablas antiguas mezclaban números corporativos de 12 dígitos e individuales de 10, por ejemplo el ilustrativo 112233445566. Una entrada de 12 dígitos es anterior o ambigua, no un Tax ID actual de 13 dígitos.',
  },
  {
    code: 'RC + digits',
    en: 'CAC registration number for a company, for example the illustrative RC1234567. This is not the Tax ID. Use it on the Corporate tab at taxid.nrs.gov.ng to retrieve the 13-digit Tax ID linked to it.',
    es: 'Número de registro CAC de una empresa, por ejemplo el ilustrativo RC1234567. No es el Tax ID. Úsalo en la pestaña Corporate de taxid.nrs.gov.ng para obtener el Tax ID de 13 dígitos vinculado a él.',
  },
  {
    code: 'BN + digits',
    en: 'CAC registration number for a business name, for example the illustrative BN7654321. This is not the Tax ID. Use it on the Corporate tab at taxid.nrs.gov.ng to retrieve the linked 13-digit Tax ID.',
    es: 'Número de registro CAC de un nombre comercial, por ejemplo el ilustrativo BN7654321. No es el Tax ID. Úsalo en la pestaña Corporate de taxid.nrs.gov.ng para obtener el Tax ID vinculado de 13 dígitos.',
  },
  {
    code: 'IT + digits',
    en: 'CAC registration number for incorporated trustees, for example the illustrative IT1234567. This is not the Tax ID. Use it on the Corporate tab at taxid.nrs.gov.ng to retrieve the linked 13-digit Tax ID.',
    es: 'Número de registro CAC de fideicomisarios incorporados, por ejemplo el ilustrativo IT1234567. No es el Tax ID. Úsalo en la pestaña Corporate de taxid.nrs.gov.ng para obtener el Tax ID vinculado de 13 dígitos.',
  },
  {
    code: '1234567890123',
    en: 'Wrong example: this sequential pattern looks illustrative or made up, so it is flagged as a warning even though it has 13 digits. A repeated digit such as 1111111111111 is an invalid placeholder.',
    es: 'Ejemplo incorrecto: este patrón secuencial parece ilustrativo o inventado, así que se marca como advertencia aunque tenga 13 dígitos. Un dígito repetido como 1111111111111 es un relleno inválido.',
  },
];

export const SAMPLE_NG_NUMBERS = [
  { kind: 'taxId', value: '1122334455667' },
  { kind: 'sequential', value: '1234567890123' },
  { kind: 'nin', value: '11223344556' },
  { kind: 'legacy10', value: '1122334455' },
  { kind: 'legacy12', value: '112233445566' },
  { kind: 'cacRc', value: 'RC1234567' },
  { kind: 'cacBn', value: 'BN7654321' },
  { kind: 'placeholder', value: '1111111111111' },
];

const MSG = {
  en: {
    empty: 'Enter a Nigeria Tax ID, for example the illustrative made-up 1122334455667 (13 digits). Legacy 10-digit TINs, 11-digit NINs and CAC RC, BN or IT numbers are also decoded as warnings.',
    badChars:
      'This entry contains characters a Nigeria Tax ID never uses. The current Tax ID is exactly 13 digits. The only letters accepted here are a CAC prefix, RC, BN or IT, followed by digits, for example RC1234567.',
    badLetters:
      'Letters are not part of a Nigeria Tax ID, which is exactly 13 digits. The only letter prefix decoded here is a CAC registration prefix: RC for a company, BN for a business name or IT for incorporated trustees, each followed by digits.',
    badLength:
      'This has {n} digits after spaces and hyphens are removed. The current Nigeria Tax ID is exactly 13 digits, so this is {dir}. Legacy TINs were 10 digits and the NIN is 11 digits, and neither is the current Tax ID.',
    tooShort: 'too short',
    tooLong: 'too long',
    placeholder:
      'This is a placeholder pattern (all digits the same), not a real number. Recheck the number as issued.',
    sequential:
      'This 13-digit pattern is sequential, so it looks illustrative or made up rather than issued. Treat it as a warning, not a valid Tax ID, and recheck the number as retrieved from taxid.nrs.gov.ng.',
    nin:
      'This has 11 digits, which matches the National Identification Number (NIN) issued by NIMC. The NIN itself is not the Tax ID: the official portal returns a separate 13-digit Tax ID linked to it. Retrieve it on the Individual tab at taxid.nrs.gov.ng by entering the NIN and confirming name, date of birth and gender. Never type a NIN on a lookalike site.',
    legacy10:
      'This has 10 digits, the shape of a legacy TIN from before 2026. Nigeria replaced old TINs with a single 13-digit Tax ID from 1 January 2026, so retrieve the current Tax ID at taxid.nrs.gov.ng instead of relying on this old number.',
    legacy12:
      'This has 12 digits. Some older tables mixed 12-digit corporate and 10-digit individual numbers, so this shape is legacy or ambiguous, not a current Tax ID. The current format is exactly 13 digits, retrieved at taxid.nrs.gov.ng.',
    cac:
      'This is a CAC registration number ({prefix}: {holder}), not a Tax ID. For businesses the 13-digit Tax ID is linked to the CAC registration number. Use this number on the Corporate tab at taxid.nrs.gov.ng to retrieve the linked Tax ID.',
    cacLength:
      'This starts with the CAC prefix {prefix}, but the digit part has {n} digits. A CAC registration number here is {prefix} followed by 4 to 10 digits, for example {prefix}1234567. Recheck the number as issued by the CAC.',
    recheck: 'Recheck the number as issued, and retrieve or verify a Tax ID only at taxid.nrs.gov.ng.',
    shapeNote:
      'Exactly 13 digits, the current Nigeria Tax ID shape from 1 January 2026. No check digit has been published for this number, so this pass is about shape only.',
    note:
      'Well formed only: a pass proves the number has the right shape, never that it was issued, that it is active, or that it belongs to the person presenting it. There is no published check digit to verify against. Official retrieval and verification happen only at taxid.nrs.gov.ng (mirror taxid.jrb.gov.ng), run for the Nigeria Revenue Service (NRS) and the Joint Revenue Board. Never type a NIN on a lookalike site.',
    kindLabels: {
      'tax-id': 'Nigeria Tax ID (13 digits)',
      nin: 'NIN-shaped number (11 digits, not the Tax ID)',
      'legacy-tin-10': 'Legacy TIN shape (10 digits)',
      'legacy-12': 'Legacy or ambiguous shape (12 digits)',
      'cac-rc': 'CAC registration number, RC (company)',
      'cac-bn': 'CAC registration number, BN (business name)',
      'cac-it': 'CAC registration number, IT (incorporated trustees)',
    },
    meanings: {
      'tax-id': '13 digits: the single current Tax ID format from 1 January 2026, linked to the NIN for individuals and to the CAC registration number for businesses.',
      nin: '11 digits: matches the NIN issued by NIMC. The NIN is the key used to retrieve the Tax ID, not the Tax ID itself.',
      'legacy-tin-10': '10 digits: the legacy TIN shape used before the 13-digit Tax ID replaced old TINs on 1 January 2026.',
      'legacy-12': '12 digits: a legacy or ambiguous shape from older mixed corporate and individual tables, not the current format.',
      'cac-rc': 'Prefix RC: Corporate Affairs Commission registration number for a company.',
      'cac-bn': 'Prefix BN: Corporate Affairs Commission registration number for a business name.',
      'cac-it': 'Prefix IT: Corporate Affairs Commission registration number for incorporated trustees.',
    },
    holders: {
      'tax-id': 'Individual (via NIN) or business (via CAC)',
      nin: 'Individual (NIMC NIN)',
      'legacy-tin-10': 'Legacy taxpayer (pre-2026 TIN)',
      'legacy-12': 'Legacy or ambiguous record',
      'cac-rc': 'Company',
      'cac-bn': 'Business name',
      'cac-it': 'Incorporated trustees',
    },
  },
  es: {
    empty: 'Escribe un Tax ID de Nigeria, por ejemplo el ilustrativo inventado 1122334455667 (13 dígitos). Los TIN anteriores de 10 dígitos, los NIN de 11 dígitos y los números CAC RC, BN o IT también se decodifican como advertencias.',
    badChars:
      'Esta entrada contiene caracteres que un Tax ID de Nigeria nunca usa. El Tax ID actual tiene exactamente 13 dígitos. Las únicas letras aceptadas aquí son un prefijo CAC, RC, BN o IT, seguido de dígitos, por ejemplo RC1234567.',
    badLetters:
      'Las letras no forman parte de un Tax ID de Nigeria, que tiene exactamente 13 dígitos. El único prefijo de letras decodificado aquí es un prefijo de registro CAC: RC para una empresa, BN para un nombre comercial o IT para fideicomisarios incorporados, cada uno seguido de dígitos.',
    badLength:
      'Esto tiene {n} dígitos después de quitar espacios y guiones. El Tax ID actual de Nigeria tiene exactamente 13 dígitos, así que esto es {dir}. Los TIN anteriores tenían 10 dígitos y el NIN tiene 11 dígitos, y ninguno es el Tax ID actual.',
    tooShort: 'demasiado corto',
    tooLong: 'demasiado largo',
    placeholder:
      'Este es un patrón de relleno (todos los dígitos iguales), no un número real. Verifica el número tal como fue emitido.',
    sequential:
      'Este patrón de 13 dígitos es secuencial, así que parece ilustrativo o inventado en vez de emitido. Trátalo como una advertencia, no como un Tax ID válido, y verifica el número tal como se obtuvo de taxid.nrs.gov.ng.',
    nin:
      'Esto tiene 11 dígitos, lo que coincide con el National Identification Number (NIN) emitido por NIMC. El NIN en sí no es el Tax ID: el portal oficial devuelve un Tax ID separado de 13 dígitos vinculado a él. Obtenlo en la pestaña Individual de taxid.nrs.gov.ng escribiendo el NIN y confirmando nombre, fecha de nacimiento y género. Nunca escribas un NIN en un sitio imitador.',
    legacy10:
      'Esto tiene 10 dígitos, la forma de un TIN anterior a 2026. Nigeria reemplazó los TIN viejos con un único Tax ID de 13 dígitos desde el 1 de enero de 2026, así que obtén el Tax ID actual en taxid.nrs.gov.ng en vez de confiar en este número viejo.',
    legacy12:
      'Esto tiene 12 dígitos. Algunas tablas antiguas mezclaban números corporativos de 12 dígitos e individuales de 10, así que esta forma es anterior o ambigua, no un Tax ID actual. El formato actual es exactamente 13 dígitos, obtenido en taxid.nrs.gov.ng.',
    cac:
      'Este es un número de registro CAC ({prefix}: {holder}), no un Tax ID. Para negocios el Tax ID de 13 dígitos está vinculado al número de registro CAC. Usa este número en la pestaña Corporate de taxid.nrs.gov.ng para obtener el Tax ID vinculado.',
    cacLength:
      'Esto empieza con el prefijo CAC {prefix}, pero la parte de dígitos tiene {n} dígitos. Un número de registro CAC aquí es {prefix} seguido de 4 a 10 dígitos, por ejemplo {prefix}1234567. Verifica el número tal como lo emitió la CAC.',
    recheck: 'Verifica el número tal como fue emitido, y obtén o comprueba un Tax ID solo en taxid.nrs.gov.ng.',
    shapeNote:
      'Exactamente 13 dígitos, la forma actual del Tax ID de Nigeria desde el 1 de enero de 2026. No se ha publicado dígito de control para este número, así que este aprobado es solo sobre la forma.',
    note:
      'Solo buena formación: un aprobado prueba que el número tiene la forma correcta, nunca que haya sido emitido, que esté activo o que pertenezca a la persona que lo presenta. No hay dígito de control publicado contra el que verificar. La obtención y verificación oficiales ocurren solo en taxid.nrs.gov.ng (espejo taxid.jrb.gov.ng), para la Nigeria Revenue Service (NRS) y la Joint Revenue Board. Nunca escribas un NIN en un sitio imitador.',
    kindLabels: {
      'tax-id': 'Tax ID de Nigeria (13 dígitos)',
      nin: 'Número con forma de NIN (11 dígitos, no es el Tax ID)',
      'legacy-tin-10': 'Forma de TIN anterior (10 dígitos)',
      'legacy-12': 'Forma anterior o ambigua (12 dígitos)',
      'cac-rc': 'Número de registro CAC, RC (empresa)',
      'cac-bn': 'Número de registro CAC, BN (nombre comercial)',
      'cac-it': 'Número de registro CAC, IT (fideicomisarios incorporados)',
    },
    meanings: {
      'tax-id': '13 dígitos: el formato único actual de Tax ID desde el 1 de enero de 2026, vinculado al NIN para personas y al número de registro CAC para negocios.',
      nin: '11 dígitos: coincide con el NIN emitido por NIMC. El NIN es la llave usada para obtener el Tax ID, no el Tax ID en sí.',
      'legacy-tin-10': '10 dígitos: la forma de TIN anterior usada antes de que el Tax ID de 13 dígitos reemplazara los TIN viejos el 1 de enero de 2026.',
      'legacy-12': '12 dígitos: una forma anterior o ambigua de tablas antiguas mixtas corporativas e individuales, no el formato actual.',
      'cac-rc': 'Prefijo RC: número de registro de la Corporate Affairs Commission para una empresa.',
      'cac-bn': 'Prefijo BN: número de registro de la Corporate Affairs Commission para un nombre comercial.',
      'cac-it': 'Prefijo IT: número de registro de la Corporate Affairs Commission para fideicomisarios incorporados.',
    },
    holders: {
      'tax-id': 'Persona (vía NIN) o negocio (vía CAC)',
      nin: 'Persona (NIN de NIMC)',
      'legacy-tin-10': 'Contribuyente anterior (TIN antes de 2026)',
      'legacy-12': 'Registro anterior o ambiguo',
      'cac-rc': 'Empresa',
      'cac-bn': 'Nombre comercial',
      'cac-it': 'Fideicomisarios incorporados',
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
    prefix: null,
    prefixMeaning: null,
    holderType: null,
    serial: null,
    serialLength: null,
    digitCount: null,
    checkDigit: null,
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

function grouped(digits) {
  if (digits.length === 13) {
    return digits.slice(0, 4) + ' ' + digits.slice(4, 8) + ' ' + digits.slice(8);
  }
  return digits;
}

function isSequential(digits) {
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

function fieldsFor(compact, kind, m, lang, prefix, serial) {
  return {
    kind,
    kindLabel: m.kindLabels[kind],
    typeLabel: NG_TYPES[kind][lang] || NG_TYPES[kind].en,
    prefix: prefix || null,
    prefixMeaning: m.meanings[kind],
    holderType: m.holders[kind],
    serial,
    serialLength: serial.length,
    digitCount: serial.length,
    canonical: compact,
    formatted: prefix ? compact : grouped(compact),
    compact,
  };
}

/* Validate a Nigeria Tax ID entry. The current format is
   exactly 13 digits (spaces and hyphens stripped) with no
   published check digit, so a pass is shape only. Warning
   tiers decode the numbers people confuse with it: an
   11-digit NIN, a 10-digit legacy TIN, a 12-digit legacy
   shape, a CAC RC, BN or IT registration number, and a
   sequential 13-digit pattern. An all-same-digit pattern is
   an invalid placeholder. Every structural problem found is
   named. */
export function validateNgTin(input, lang = 'en') {
  const m = MSG[lang] || MSG.en;
  const raw = String(input == null ? '' : input).trim().toUpperCase();
  if (!raw) return invalid('empty', m.empty);
  if (!/^[A-Z0-9 \-/]+$/.test(raw)) return invalid('bad-chars', m.badChars);

  const compact = raw.replace(/[\s\-/]+/g, '');
  if (!compact) return invalid('empty', m.empty);

  const cac = compact.match(/^(RC|BN|IT)(\d+)$/);
  if (cac) {
    const prefix = cac[1];
    const serial = cac[2];
    const kind = 'cac-' + prefix.toLowerCase();
    if (serial.length < 4 || serial.length > 10) {
      return invalid(
        'cac-length',
        fill(m.cacLength, { prefix, n: serial.length }) + ' ' + m.recheck,
        { compact, prefix },
      );
    }
    if (/^(\d)\1+$/.test(serial)) {
      return invalid('placeholder', m.placeholder, { compact, prefix });
    }
    return baseResult({
      ...fieldsFor(compact, kind, m, lang, prefix, serial),
      status: 'warning',
      valid: false,
      codes: ['cac-registration'],
      warnings: [fill(m.cac, { prefix, holder: m.holders[kind] })],
      notes: [m.note],
    });
  }

  if (/[A-Z]/.test(compact)) {
    return invalid('bad-letters', m.badLetters + ' ' + m.recheck, { compact });
  }

  const digits = compact;
  if (/^(\d)\1+$/.test(digits) && digits.length >= 10) {
    const kind = digits.length === 13 ? 'tax-id' : null;
    return invalid('placeholder', m.placeholder, {
      compact,
      ...(kind ? fieldsFor(compact, kind, m, lang, null, digits) : {}),
      status: 'invalid',
      valid: false,
    });
  }

  if (digits.length === 13) {
    const fields = fieldsFor(compact, 'tax-id', m, lang, null, digits);
    if (isSequential(digits)) {
      return baseResult({
        ...fields,
        status: 'warning',
        valid: false,
        codes: ['sequential'],
        warnings: [m.sequential],
        notes: [m.note],
      });
    }
    return baseResult({
      ...fields,
      notes: [m.shapeNote, m.note],
      status: 'valid',
      valid: true,
    });
  }

  const warningKinds = { 11: 'nin', 10: 'legacy-tin-10', 12: 'legacy-12' };
  const warningCodes = { 11: 'nin-shaped', 10: 'legacy-tin', 12: 'legacy-12' };
  const warningText = { 11: m.nin, 10: m.legacy10, 12: m.legacy12 };
  if (warningKinds[digits.length]) {
    const kind = warningKinds[digits.length];
    return baseResult({
      ...fieldsFor(compact, kind, m, lang, null, digits),
      status: 'warning',
      valid: false,
      codes: [warningCodes[digits.length]],
      warnings: [warningText[digits.length]],
      notes: [m.note],
    });
  }

  return invalid(
    'bad-length',
    fill(m.badLength, {
      n: digits.length,
      dir: digits.length < 13 ? m.tooShort : m.tooLong,
    }) + ' ' + m.recheck,
    { compact, digitCount: digits.length },
  );
}

/* Parse is the same check: validating already decodes which
   Nigerian number shape was entered. */
export const parseNgTin = validateNgTin;

/* Validate many numbers, one per line, up to 100 lines.
   Returns { rows, validCount, warningCount, invalidCount,
   truncated } where each row is { input, ...validateNgTin }
   (blank lines skipped). */
export function bulkValidateNgTin(text, lang = 'en') {
  const lines = String(text == null ? '' : text)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const truncated = lines.length > 100;
  const rows = lines
    .slice(0, 100)
    .map((line) => ({ input: line, ...validateNgTin(line, lang) }));
  return {
    rows,
    validCount: rows.filter((r) => r.status === 'valid').length,
    warningCount: rows.filter((r) => r.status === 'warning').length,
    invalidCount: rows.filter((r) => r.status === 'invalid').length,
    truncated,
  };
}
