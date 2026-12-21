/* Pure Ghana Card PIN and GRA TIN helpers (no DOM, so they
   run in both browser and node). Two number families:
   - Ghana Card PIN: a 3-letter country code, a hyphen, 8 or
     9 digits, a hyphen and 1 check character (digit or
     letter), for example GHA-123456789-1, the example the
     Ghana Revenue Authority (GRA) itself uses. GHA marks a
     Ghanaian citizen. A non-citizen resident card instead
     carries the holder's own 3-letter ISO nationality code
     and is marked NON-CITIZEN IDENTITY CARD, so a non-GHA
     prefix is the non-citizen form, not an error.
   - Since 1 April 2021 the Ghana Card PIN is the individual
     Taxpayer Identification Number (TIN) for tax. The old
     individual TIN looked like P0012345678, and since
     1 January 2022 the Ghana Card PIN is the only individual
     TIN the GRA accepts for new filings, so an old P-number
     alone no longer works for new filings.
   - GRA organisation TIN: 11 characters, a 3-character
     prefix, 7 digits and a check character (0 to 9 or X).
     Prefixes: C00 company, P00 individual (now only
     individuals not eligible for a Ghana Card), G00
     government body, Q00 foreign mission or its employees,
     V00 public institutions, trusts, co-operatives and other
     entities not registered with the Registrar. A prefix
     outside that list is flagged as an unrecognized-prefix
     warning here, not a hard rejection, because the rest of
     the structure can still be perfectly formed.
   The check character algorithm is not published by the GRA
   or the National Identification Authority (NIA), so this
   is format and structure only: a pass means correctly
   formed, never that the number was issued, is active, or
   is registered to anyone. The official checks are the GRA
   Verify TIN tool (personal numbers only) and NIA
   verification for institutions. Input is accepted with or
   without hyphens or spaces and in lowercase, but GRA forms
   want the dashes as printed, so the canonical dashed form
   is always shown. A PIN or TIN is personal data, so only
   check one you are entitled to handle. */

export const GH_GRA_PREFIXES = {
  C00: { en: 'Company', es: 'Empresa' },
  P00: { en: 'Individual (now only individuals not eligible for a Ghana Card)', es: 'Persona física (ahora solo personas no elegibles para una Ghana Card)' },
  G00: { en: 'Government body', es: 'Organismo gubernamental' },
  Q00: { en: 'Foreign mission or its employees', es: 'Misión extranjera o sus empleados' },
  V00: { en: 'Public institution, trust, co-operative or other entity not registered with the Registrar', es: 'Institución pública, fideicomiso, cooperativa u otra entidad no registrada ante el Registrar' },
};

export const GH_FORMATS = [
  {
    code: 'GHA-123456789-1',
    en: 'Ghana Card PIN for a citizen: the country code GHA, a hyphen, 8 or 9 digits, a hyphen and 1 check character (digit or letter). This is the example the GRA itself uses.',
    es: 'PIN de Ghana Card para un ciudadano: el código de país GHA, un guion, 8 o 9 dígitos, un guion y 1 carácter de control (dígito o letra). Es el ejemplo que usa la propia GRA.',
  },
  {
    code: 'NGA-123456789-1',
    en: 'Non-citizen Ghana Card PIN (illustrative): the prefix is the holder\'s own 3-letter ISO nationality code instead of GHA, and the card is marked NON-CITIZEN IDENTITY CARD.',
    es: 'PIN de Ghana Card de no ciudadano (ilustrativo): el prefijo es el código ISO de nacionalidad de 3 letras del titular en vez de GHA, y la tarjeta dice NON-CITIZEN IDENTITY CARD.',
  },
  {
    code: 'C0001234560',
    en: 'GRA organisation TIN (illustrative): 11 characters, a 3-character prefix, 7 digits and a check character (0 to 9 or X). C00 is a company.',
    es: 'TIN de organización de la GRA (ilustrativo): 11 caracteres, un prefijo de 3 caracteres, 7 dígitos y un carácter de control (0 a 9 o X). C00 es una empresa.',
  },
  {
    code: 'C00 / P00 / G00 / Q00 / V00',
    en: 'GRA TIN prefixes: C00 company, P00 individual, G00 government body, Q00 foreign mission or its employees, V00 public institutions, trusts, co-operatives and other entities not registered with the Registrar.',
    es: 'Prefijos TIN de la GRA: C00 empresa, P00 persona física, G00 organismo gubernamental, Q00 misión extranjera o sus empleados, V00 instituciones públicas, fideicomisos, cooperativas y otras entidades no registradas ante el Registrar.',
  },
  {
    code: 'P0012345678',
    en: 'Old individual TIN form. Since 1 April 2021 the Ghana Card PIN is the individual TIN, and since 1 January 2022 it is the only individual TIN the GRA accepts for new filings.',
    es: 'Forma antigua del TIN personal. Desde el 1 de abril de 2021 el PIN de la Ghana Card es el TIN personal, y desde el 1 de enero de 2022 es el único TIN personal que la GRA acepta para nuevas declaraciones.',
  },
  {
    code: 'Format only',
    en: 'The check character algorithm is not published by the GRA or the NIA, so this tool checks format and structure only. Use the GRA Verify TIN tool or NIA verification for the official check.',
    es: 'El algoritmo del carácter de control no lo publican ni la GRA ni la NIA, así que esta herramienta comprueba solo formato y estructura. Usa la herramienta Verify TIN de la GRA o la verificación de la NIA para la comprobación oficial.',
  },
];

export const SAMPLE_GH_NUMBERS = [
  { kind: 'citizen', value: 'GHA-123456789-1' },
  { kind: 'nonCitizen', value: 'NGA-123456789-1' },
  { kind: 'organisation', value: 'C0001234560' },
  { kind: 'oldTin', value: 'P0012345678' },
  { kind: 'invalid', value: 'GHA-12345-1' },
];

const MSG = {
  en: {
    empty: 'Enter a Ghana Card PIN, for example GHA-123456789-1, or a GRA TIN such as C0001234560.',
    badChars:
      'This entry contains characters these numbers never use. A Ghana Card PIN is 3 letters, a hyphen, 8 or 9 digits, a hyphen and 1 check character, for example GHA-123456789-1. A GRA TIN is 11 characters, for example C0001234560.',
    badFormat:
      'This does not parse as a Ghana Card PIN or a GRA TIN. A Ghana Card PIN looks like GHA-123456789-1 (3 letters, 8 or 9 digits, 1 check character). A GRA organisation TIN is 11 characters: a 3-character prefix such as C00, then 7 digits, then a check character (0 to 9 or X). Recheck the number as printed.',
    serialLength:
      'The digit block here has {n} digits. A Ghana Card PIN carries 8 or 9 digits between the country code and the check character, for example GHA-123456789-1. Recheck the number as printed on the card.',
    placeholder:
      'The digit block here is a placeholder pattern (all digits the same), not a real number. Recheck the number as printed.',
    graCheckChar:
      'The last character here is "{c}", but a GRA TIN check character is a digit from 0 to 9 or the letter X. Recheck the number as printed.',
    citizenMeaning: 'GHA: Ghanaian citizen Ghana Card.',
    nonCitizenMeaning:
      'Non-citizen Ghana Card: the prefix is the holder\'s own 3-letter ISO nationality code instead of GHA, and the card is marked NON-CITIZEN IDENTITY CARD. A non-GHA prefix is the non-citizen form, not an error.',
    unknownPrefix:
      'The prefix here is "{p}", which is not one of the known GRA TIN prefixes (C00 company, P00 individual, G00 government body, Q00 foreign mission or its employees, V00 public institutions, trusts, co-operatives and other entities not registered with the Registrar). The rest of the structure is well formed, so this is a warning rather than a rejection: check the prefix against the GRA TIN certificate.',
    oldTinWarning:
      'This is the P00 individual form, the old individual TIN shape. Since 1 April 2021 the Ghana Card PIN is the individual TIN, and since 1 January 2022 the Ghana Card PIN is the only individual TIN the GRA accepts for new filings, so an old P-number alone no longer works for new filings. P00 now covers only individuals not eligible for a Ghana Card.',
    taxUse:
      'Tax use: since 1 April 2021 this Ghana Card PIN is also the individual TIN for tax, and since 1 January 2022 it is the only individual TIN the GRA accepts for new filings. GRA forms want the dashes as printed, so use the canonical dashed form.',
    eightDigitNote:
      'The digit block has 8 digits, which is a valid variant: Ghana Card PINs carry 8 or 9 digits.',
    checkLetterNote:
      'The check character is a letter, which a Ghana Card PIN allows: the check character can be a digit or a letter.',
    note:
      'Format and structure only: the check character algorithm is not published by the GRA or the NIA, so a pass means correctly formed, never that the number was issued, is active, or is registered to anyone. The official checks are the GRA Verify TIN tool (personal numbers only) and NIA verification for institutions.',
    kindCitizen: 'Ghana Card PIN (citizen)',
    kindNonCitizen: 'Ghana Card PIN (non-citizen)',
    kindGraTin: 'GRA TIN',
  },
  es: {
    empty: 'Escribe un PIN de Ghana Card, por ejemplo GHA-123456789-1, o un TIN de la GRA como C0001234560.',
    badChars:
      'Esta entrada contiene caracteres que estos números nunca usan. Un PIN de Ghana Card son 3 letras, un guion, 8 o 9 dígitos, un guion y 1 carácter de control, por ejemplo GHA-123456789-1. Un TIN de la GRA tiene 11 caracteres, por ejemplo C0001234560.',
    badFormat:
      'Esto no se interpreta como un PIN de Ghana Card ni como un TIN de la GRA. Un PIN de Ghana Card se ve como GHA-123456789-1 (3 letras, 8 o 9 dígitos, 1 carácter de control). Un TIN de organización de la GRA tiene 11 caracteres: un prefijo de 3 caracteres como C00, luego 7 dígitos y un carácter de control (0 a 9 o X). Verifica el número tal como está impreso.',
    serialLength:
      'El bloque de dígitos aquí tiene {n} dígitos. Un PIN de Ghana Card lleva 8 o 9 dígitos entre el código de país y el carácter de control, por ejemplo GHA-123456789-1. Verifica el número tal como está impreso en la tarjeta.',
    placeholder:
      'El bloque de dígitos aquí es un patrón de relleno (todos los dígitos iguales), no un número real. Verifica el número tal como está impreso.',
    graCheckChar:
      'El último carácter aquí es "{c}", pero el carácter de control de un TIN de la GRA es un dígito de 0 a 9 o la letra X. Verifica el número tal como está impreso.',
    citizenMeaning: 'GHA: Ghana Card de ciudadano ghanés.',
    nonCitizenMeaning:
      'Ghana Card de no ciudadano: el prefijo es el código ISO de nacionalidad de 3 letras del titular en vez de GHA, y la tarjeta dice NON-CITIZEN IDENTITY CARD. Un prefijo distinto de GHA es la forma de no ciudadano, no un error.',
    unknownPrefix:
      'El prefijo aquí es "{p}", que no es uno de los prefijos TIN conocidos de la GRA (C00 empresa, P00 persona física, G00 organismo gubernamental, Q00 misión extranjera o sus empleados, V00 instituciones públicas, fideicomisos, cooperativas y otras entidades no registradas ante el Registrar). El resto de la estructura está bien formado, así que esto es una advertencia y no un rechazo: revisa el prefijo contra el certificado TIN de la GRA.',
    oldTinWarning:
      'Esta es la forma personal P00, la forma antigua del TIN personal. Desde el 1 de abril de 2021 el PIN de la Ghana Card es el TIN personal, y desde el 1 de enero de 2022 el PIN de la Ghana Card es el único TIN personal que la GRA acepta para nuevas declaraciones, así que un número P antiguo solo ya no sirve para nuevas declaraciones. P00 ahora cubre solo a personas no elegibles para una Ghana Card.',
    taxUse:
      'Uso fiscal: desde el 1 de abril de 2021 este PIN de Ghana Card es también el TIN personal para impuestos, y desde el 1 de enero de 2022 es el único TIN personal que la GRA acepta para nuevas declaraciones. Los formularios de la GRA quieren los guiones tal como están impresos, así que usa la forma canónica con guiones.',
    eightDigitNote:
      'El bloque de dígitos tiene 8 dígitos, una variante válida: los PIN de Ghana Card llevan 8 o 9 dígitos.',
    checkLetterNote:
      'El carácter de control es una letra, algo que un PIN de Ghana Card permite: el carácter de control puede ser un dígito o una letra.',
    note:
      'Solo formato y estructura: el algoritmo del carácter de control no lo publican ni la GRA ni la NIA, así que un aprobado significa bien formado, nunca que el número haya sido emitido, esté activo o esté registrado a nombre de alguien. Las comprobaciones oficiales son la herramienta Verify TIN de la GRA (solo números personales) y la verificación de la NIA para instituciones.',
    kindCitizen: 'PIN de Ghana Card (ciudadano)',
    kindNonCitizen: 'PIN de Ghana Card (no ciudadano)',
    kindGraTin: 'TIN de la GRA',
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
    prefix: null,
    prefixMeaning: null,
    holderType: null,
    serial: null,
    serialLength: null,
    checkChar: null,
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

/* Validate a Ghana Card PIN or a GRA TIN. Ghana Card PIN:
   3 letters, 8 or 9 digits, 1 check character (digit or
   letter); GHA is a citizen, any other 3-letter prefix is
   the non-citizen form and stays valid. GRA TIN: 11
   characters, 3-character prefix, 7 digits, check character
   0 to 9 or X; a known prefix (C00, P00, G00, Q00, V00)
   decodes the holder type, P00 warns because the old
   P-number no longer works for new filings, and an unknown
   prefix warns as unrecognized rather than failing. The
   check character algorithm is not published, so valid
   means correctly formed only. */
export function validateGhGhana(input, lang = 'en') {
  const m = MSG[lang] || MSG.en;
  const raw = String(input == null ? '' : input).trim().toUpperCase();
  if (!raw) return invalid('empty', m.empty);
  if (!/^[A-Z0-9 \-]+$/.test(raw)) return invalid('bad-chars', m.badChars);

  const compact = raw.replace(/[\s-]+/g, '');
  if (!compact) return invalid('empty', m.empty);

  /* Ghana Card PIN shape: 3 letters + 8 or 9 digits + check. */
  const card = compact.match(/^([A-Z]{3})(\d{8,9})([0-9A-Z])$/);
  if (card) {
    const [, prefix, serial, checkChar] = card;
    const citizen = prefix === 'GHA';
    const canonical = prefix + '-' + serial + '-' + checkChar;
    const fields = {
      kind: citizen ? 'ghana-card-citizen' : 'ghana-card-non-citizen',
      kindLabel: citizen ? m.kindCitizen : m.kindNonCitizen,
      prefix,
      prefixMeaning: citizen ? m.citizenMeaning : m.nonCitizenMeaning,
      holderType: citizen ? m.kindCitizen : m.kindNonCitizen,
      serial,
      serialLength: serial.length,
      checkChar,
      canonical,
      formatted: canonical,
      compact,
    };
    if (/^(\d)\1+$/.test(serial)) {
      return baseResult({ ...fields, codes: ['placeholder'], errorCode: 'placeholder', error: m.placeholder });
    }
    const notes = [m.taxUse];
    if (serial.length === 8) notes.push(m.eightDigitNote);
    if (/[A-Z]/.test(checkChar)) notes.push(m.checkLetterNote);
    notes.push(m.note);
    return baseResult({ ...fields, notes, status: 'valid', valid: true });
  }

  /* Near-miss Ghana Card: 3 letters + digit block + check,
     with the digit block outside 8 to 9, gets the specific
     length error instead of a generic format error. */
  const nearCard = compact.match(/^([A-Z]{3})(\d+)([0-9A-Z])$/);
  if (nearCard) {
    return invalid('serial-length', fill(m.serialLength, { n: nearCard[2].length }));
  }

  /* GRA TIN shape: 11 characters, prefix + 7 digits + check. */
  const tin = compact.match(/^([A-Z][0-9]{2})(\d{7})([0-9A-Z])$/);
  if (tin) {
    const [, prefix, serial, checkChar] = tin;
    const known = GH_GRA_PREFIXES[prefix];
    const holderType = known ? known[lang] || known.en : null;
    const fields = {
      kind: 'gra-tin',
      kindLabel: m.kindGraTin,
      prefix,
      prefixMeaning: holderType,
      holderType,
      serial,
      serialLength: serial.length,
      checkChar,
      canonical: compact,
      formatted: compact,
      compact,
    };
    if (!/^[0-9X]$/.test(checkChar)) {
      return baseResult({
        ...fields,
        codes: ['gra-check-char'],
        errorCode: 'gra-check-char',
        error: fill(m.graCheckChar, { c: checkChar }),
      });
    }
    if (/^(\d)\1+$/.test(serial)) {
      return baseResult({ ...fields, codes: ['placeholder'], errorCode: 'placeholder', error: m.placeholder });
    }
    const warnings = [];
    const codes = [];
    if (!known) {
      warnings.push(fill(m.unknownPrefix, { p: prefix }));
      codes.push('unknown-prefix');
    }
    if (prefix === 'P00') {
      warnings.push(m.oldTinWarning);
      codes.push('old-individual-tin');
    }
    const status = warnings.length ? 'warning' : 'valid';
    return baseResult({
      ...fields,
      warnings,
      codes,
      notes: [m.note],
      status,
      valid: status === 'valid',
    });
  }

  return invalid('bad-format', m.badFormat);
}

/* Parse is the same check: validating already decodes the
   prefix, digit block, check character and holder type. */
export const parseGhGhana = validateGhGhana;

/* Validate many numbers, one per line, up to 100 lines.
   Returns { rows, validCount, warningCount, invalidCount,
   truncated } where each row is { input, ...validateGhGhana }
   (blank lines skipped). */
export function bulkValidateGhGhana(text, lang = 'en') {
  const lines = String(text == null ? '' : text)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const truncated = lines.length > 100;
  const rows = lines
    .slice(0, 100)
    .map((line) => ({ input: line, ...validateGhGhana(line, lang) }));
  return {
    rows,
    validCount: rows.filter((r) => r.status === 'valid').length,
    warningCount: rows.filter((r) => r.status === 'warning').length,
    invalidCount: rows.filter((r) => r.status === 'invalid').length,
    truncated,
  };
}
