/* Pure Honduras DNI and RTN helpers (no DOM, so they run in
   both browser and node). The type is auto-detected from the
   cleaned digit count. Hyphens, spaces or dots are accepted as
   separators; letters or any other characters are rejected.
   - DNI (Documento Nacional de Identificacion): issued by the
     RNP (Registro Nacional de las Personas). 13 digits grouped
     4-4-5: DDMM-YYYY-SSSSS. The first 2 digits are the
     department code (01-18), the next 2 the municipality code,
     the next 4 the year of inscription (Ley RNP Art. 100:
     geographic base plus year of inscription plus correlative;
     usually the birth year, but legally the inscription year),
     and the last 5 the correlative sequence within the
     municipality and year. For example 0801-1990-12345 is
     department 08 (Francisco Morazan), municipality 01, year
     1990, correlative 12345.
   - Special first-four codes documented in
     stdnum-centroamerica: 0890 for naturalized citizens and
     0880 for dual nationality. Those skip the municipality
     check. The RNP may create other special codes, so an
     unknown municipality code is a WARNING, not hard invalid.
   - There is NO public check digit for the DNI. This tool is
     format and structure only: a pass means correctly formed,
     never that the document exists or is registered. Only RNP
     records confirm that.
   - RTN (Registro Tributario Nacional, SAR): 14 digits. A
     natural person RTN is the 13-digit DNI plus one extra
     SAR-assigned digit at the end (the derivation is not
     published, so none is invented here). A company RTN is
     also 14 digits with an equivalent arrangement. So a
     14-digit entry whose first 13 digits decode as a plausible
     DNI is reported as consistent with a natural-person RTN,
     with the DNI decode and the extra digit shown; otherwise
     it is format only and may be a company RTN that cannot be
     decoded further. This never verifies registration or
     active status; the SAR official verification is the real
     check.
   These numbers are personal data, so only check one you are
   entitled to handle. */

export const HN_DEPARTMENTS = {
  '01': 'Atlántida',
  '02': 'Colón',
  '03': 'Comayagua',
  '04': 'Copán',
  '05': 'Cortés',
  '06': 'Choluteca',
  '07': 'El Paraíso',
  '08': 'Francisco Morazán',
  '09': 'Gracias a Dios',
  '10': 'Intibucá',
  '11': 'Islas de la Bahía',
  '12': 'La Paz',
  '13': 'Lempira',
  '14': 'Ocotepeque',
  '15': 'Olancho',
  '16': 'Santa Bárbara',
  '17': 'Valle',
  '18': 'Yoro',
};

export const HN_SPECIAL_CODES = {
  '0890': { en: 'naturalized citizen', es: 'ciudadano naturalizado' },
  '0880': { en: 'dual nationality', es: 'doble nacionalidad' },
};

export const HN_FORMATS = [
  {
    code: '0801-1990-12345',
    en: 'DNI: 13 digits grouped 4-4-5 (DDMM-YYYY-SSSSS), department, municipality, year of inscription, correlative',
    es: 'DNI: 13 dígitos agrupados 4-4-5 (DDMM-AAAA-SSSSS), departamento, municipio, año de inscripción, correlativo',
  },
  {
    code: '08',
    en: 'Department code: the first 2 digits, 01 to 18 (08 is Francisco Morazán; 01 Atlántida, 05 Cortés, 18 Yoro)',
    es: 'Código de departamento: los primeros 2 dígitos, del 01 al 18 (08 es Francisco Morazán; 01 Atlántida, 05 Cortés, 18 Yoro)',
  },
  {
    code: '0890 / 0880',
    en: 'Special first-four codes: 0890 naturalized citizens, 0880 dual nationality; the municipality check is skipped',
    es: 'Códigos especiales de los primeros cuatro: 0890 ciudadanos naturalizados, 0880 doble nacionalidad; se omite la comprobación de municipio',
  },
  {
    code: '0801-1990-123456',
    en: 'RTN: 14 digits; a natural person RTN is the 13-digit DNI plus one extra SAR-assigned digit at the end',
    es: 'RTN: 14 dígitos; el RTN de una persona natural es el DNI de 13 dígitos más un dígito extra asignado por el SAR al final',
  },
  {
    code: 'DDMM-YYYY-SSSSS',
    en: 'No public check digit exists for the DNI, so this is a format and structure check only, never proof of registration',
    es: 'No existe un dígito verificador público para el DNI, así que esto es solo una comprobación de formato y estructura, nunca prueba de registro',
  },
];

export const SAMPLE_HN_DNIS = [
  { kind: 'dni', value: '0801-1990-12345' },
  { kind: 'rtn', value: '0801-1990-123456' },
  { kind: 'dni-special', value: '0890-1990-12345' },
  { kind: 'rtn-company', value: '1901-1990-123456' },
];

const MSG = {
  en: {
    empty: 'Enter a Honduras DNI, for example 0801-1990-12345, or a 14-digit RTN like 0801-1990-123456.',
    letters:
      'This entry contains letters or other characters. Honduras DNI and RTN numbers are digits only, with hyphens, spaces or dots as separators, for example 0801-1990-12345.',
    badLength:
      'This has {n} digits. A Honduras DNI is 13 digits grouped 4-4-5 (for example 0801-1990-12345) and an RTN is 14 digits (for example 0801-1990-123456). Recheck the number as printed.',
    placeholder:
      'This is a placeholder pattern (all digits the same, or all zeros), not a real DNI or RTN. Recheck the number as printed.',
    badDepartment:
      'Department code {code} does not exist: the first 2 digits of a DNI are a department code from 01 to 18 (08 is Francisco Morazán, 01 Atlántida, 18 Yoro). Recheck the number as printed.',
    badMunicipality:
      'Municipality code 00 is not valid: digits 3 and 4 of a DNI are the municipality code within the department. Recheck the number as printed.',
    futureYear:
      'Year {year} is in the future. Digits 5 to 8 of a DNI are the year of inscription, so they cannot be ahead of the current year. Recheck the number as printed.',
    unknownMunicipality:
      'Municipality code {code} is above 28, the largest number of municipalities in any department (298 in total). The RNP may use special codes, so this is a warning rather than proof the number is wrong: recheck it as printed.',
    oldYear:
      'Year {year} is before 1900. Digits 5 to 8 are the year of inscription (usually the birth year, but legally the inscription year), so recheck them as printed.',
    zeroCorrelative:
      'The correlative sequence is 00000, which is unusual for an issued DNI. Recheck the last 5 digits as printed.',
    specialNote:
      'Special code {code}: this first-four code is documented for {meaning}, so the municipality check is skipped.',
    dniNote:
      'Format and structure only: there is no public check digit for the DNI, so a pass means correctly formed, never that the document exists or is registered. Only RNP records confirm that.',
    rtnNaturalNote:
      'Consistent with a natural-person RTN: the first 13 digits decode as a plausible DNI and the last digit is the extra SAR-assigned digit. This does not verify registration or active status; the SAR official verification is the real check.',
    rtnCompanyNote:
      'Format only: the first 13 digits do not decode as a plausible DNI, so this may be a company RTN, which cannot be decoded further here. This does not verify registration or active status; the SAR official verification is the real check.',
    kindDni: 'DNI (Documento Nacional de Identificación)',
    kindRtnNatural: 'RTN (Registro Tributario Nacional, natural person format)',
    kindRtnCompany: 'RTN (Registro Tributario Nacional, company format)',
  },
  es: {
    empty: 'Escribe un DNI de Honduras, por ejemplo 0801-1990-12345, o un RTN de 14 dígitos como 0801-1990-123456.',
    letters:
      'Esta entrada contiene letras u otros caracteres. Los números de DNI y RTN de Honduras son solo dígitos, con guiones, espacios o puntos como separadores, por ejemplo 0801-1990-12345.',
    badLength:
      'Esto tiene {n} dígitos. Un DNI de Honduras tiene 13 dígitos agrupados 4-4-5 (por ejemplo 0801-1990-12345) y un RTN tiene 14 dígitos (por ejemplo 0801-1990-123456). Verifica el número tal como está impreso.',
    placeholder:
      'Esto es un patrón de relleno (todos los dígitos iguales, o todos ceros), no un DNI ni un RTN real. Verifica el número tal como está impreso.',
    badDepartment:
      'El código de departamento {code} no existe: los primeros 2 dígitos de un DNI son un código de departamento del 01 al 18 (08 es Francisco Morazán, 01 Atlántida, 18 Yoro). Verifica el número tal como está impreso.',
    badMunicipality:
      'El código de municipio 00 no es válido: los dígitos 3 y 4 de un DNI son el código de municipio dentro del departamento. Verifica el número tal como está impreso.',
    futureYear:
      'El año {year} está en el futuro. Los dígitos 5 a 8 de un DNI son el año de inscripción, así que no pueden estar por delante del año actual. Verifica el número tal como está impreso.',
    unknownMunicipality:
      'El código de municipio {code} es mayor que 28, la mayor cantidad de municipios en un departamento (298 en total). El RNP puede usar códigos especiales, así que esto es una advertencia y no una prueba de que el número esté mal: verifícalo tal como está impreso.',
    oldYear:
      'El año {year} es anterior a 1900. Los dígitos 5 a 8 son el año de inscripción (normalmente el año de nacimiento, pero legalmente el año de inscripción), así que verifícalos tal como están impresos.',
    zeroCorrelative:
      'La secuencia correlativa es 00000, lo cual es inusual en un DNI emitido. Verifica los últimos 5 dígitos tal como están impresos.',
    specialNote:
      'Código especial {code}: este código de los primeros cuatro está documentado para {meaning}, así que se omite la comprobación de municipio.',
    dniNote:
      'Solo formato y estructura: no existe un dígito verificador público para el DNI, así que un aprobado significa bien formado, nunca que el documento exista o esté registrado. Solo los registros del RNP confirman eso.',
    rtnNaturalNote:
      'Consistente con un RTN de persona natural: los primeros 13 dígitos se decodifican como un DNI plausible y el último dígito es el dígito extra asignado por el SAR. Esto no verifica registro ni estado activo; la verificación oficial del SAR es la comprobación real.',
    rtnCompanyNote:
      'Solo formato: los primeros 13 dígitos no se decodifican como un DNI plausible, así que esto puede ser un RTN de empresa, que no se puede decodificar más aquí. Esto no verifica registro ni estado activo; la verificación oficial del SAR es la comprobación real.',
    kindDni: 'DNI (Documento Nacional de Identificación)',
    kindRtnNatural: 'RTN (Registro Tributario Nacional, formato de persona natural)',
    kindRtnCompany: 'RTN (Registro Tributario Nacional, formato de empresa)',
  },
};

function fill(template, vars) {
  let out = template;
  for (const key of Object.keys(vars)) out = out.split('{' + key + '}').join(String(vars[key]));
  return out;
}

/* Decode the 13 digits of a DNI into its parts and judge each
   part. Returns fields plus error and warning message lists.
   Special first-four codes (0890 naturalized citizens, 0880
   dual nationality) skip the municipality check. There is no
   public check digit, so this is structure only. */
export function decodeHnDni(digits, lang = 'en') {
  const m = MSG[lang] || MSG.en;
  const text = String(digits == null ? '' : digits);
  if (!/^\d{13}$/.test(text)) return null;
  const departmentCode = text.slice(0, 2);
  const municipalityCode = text.slice(2, 4);
  const firstFour = text.slice(0, 4);
  const year = text.slice(4, 8);
  const correlative = text.slice(8, 13);
  const special = HN_SPECIAL_CODES[firstFour] || null;
  const errors = [];
  const warnings = [];
  const notes = [];
  const codes = [];

  if (!special && !HN_DEPARTMENTS[departmentCode]) {
    errors.push(fill(m.badDepartment, { code: departmentCode }));
    codes.push('bad-department');
  }
  if (special) {
    notes.push(fill(m.specialNote, { code: firstFour, meaning: special[lang] || special.en }));
  } else if (municipalityCode === '00') {
    errors.push(m.badMunicipality);
    codes.push('bad-municipality');
  } else if (Number(municipalityCode) > 28) {
    warnings.push(fill(m.unknownMunicipality, { code: municipalityCode }));
    codes.push('unknown-municipality');
  }
  const yearNumber = Number(year);
  if (yearNumber > new Date().getFullYear()) {
    errors.push(fill(m.futureYear, { year }));
    codes.push('future-year');
  } else if (yearNumber < 1900) {
    warnings.push(fill(m.oldYear, { year }));
    codes.push('old-year');
  }
  if (correlative === '00000') {
    warnings.push(m.zeroCorrelative);
    codes.push('zero-correlative');
  }

  return {
    departmentCode,
    departmentName: special ? null : HN_DEPARTMENTS[departmentCode] || null,
    municipalityCode,
    specialCode: special ? firstFour : null,
    specialMeaning: special ? special[lang] || special.en : null,
    year,
    yearNumber,
    correlative,
    errors,
    warnings,
    notes,
    codes,
  };
}

function baseResult(extra = {}) {
  return {
    valid: false,
    status: 'invalid',
    kind: null,
    kindLabel: null,
    rtnKind: null,
    digits: null,
    formatted: null,
    canonical: null,
    departmentCode: null,
    departmentName: null,
    municipalityCode: null,
    specialCode: null,
    specialMeaning: null,
    year: null,
    correlative: null,
    dniCanonical: null,
    rtnExtraDigit: null,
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

/* Validate a Honduras DNI or RTN. The type is auto-detected
   from the cleaned digit count (13 DNI, 14 RTN); hyphens,
   spaces or dots are accepted as separators and letters or
   any other characters are rejected. Placeholder patterns
   (all digits the same, or all zeros) are invalid. Verdict
   tiers in status: 'valid', 'warning' (unknown municipality
   code, year before 1900, correlative 00000, or a 14-digit
   RTN that does not decode as a DNI and may be a company
   RTN), 'invalid' (unknown department, municipality 00,
   future year, placeholder, bad length, letters). valid is
   true only for status 'valid'. There is no public check
   digit for the DNI, so a pass is correctly formed only and
   never proves the document exists or is registered: only
   RNP records confirm a DNI, and the SAR official
   verification is the real check for an RTN. */
export function validateHnDni(input, lang = 'en') {
  const m = MSG[lang] || MSG.en;
  const text = String(input == null ? '' : input).trim();
  if (!text) return invalid('empty', m.empty);
  if (!/^[\d\s.\-]+$/.test(text)) return invalid('letters', m.letters);

  const digits = text.replace(/[\s.\-]/g, '');
  if (!digits) return invalid('empty', m.empty);

  if (digits.length === 13 || digits.length === 14) {
    if (/^(\d)\1+$/.test(digits)) return invalid('placeholder', m.placeholder, { digits });
  }

  if (digits.length === 13) {
    const d = decodeHnDni(digits, lang);
    const canonical = digits.slice(0, 4) + '-' + digits.slice(4, 8) + '-' + digits.slice(8, 13);
    const fields = {
      kind: 'dni',
      kindLabel: m.kindDni,
      digits,
      formatted: canonical,
      canonical,
      departmentCode: d.departmentCode,
      departmentName: d.departmentName,
      municipalityCode: d.municipalityCode,
      specialCode: d.specialCode,
      specialMeaning: d.specialMeaning,
      year: d.year,
      correlative: d.correlative,
      dniCanonical: canonical,
      warnings: d.warnings,
      notes: [...d.notes, m.dniNote],
      codes: d.codes,
    };
    if (d.errors.length) {
      return baseResult({
        ...fields,
        status: 'invalid',
        errorCode: d.codes[0] || 'invalid',
        error: d.errors.join(' '),
      });
    }
    const status = d.warnings.length ? 'warning' : 'valid';
    return baseResult({ ...fields, status, valid: status === 'valid' });
  }

  if (digits.length === 14) {
    const dniDigits = digits.slice(0, 13);
    const extraDigit = digits.slice(13, 14);
    const canonical = digits.slice(0, 4) + '-' + digits.slice(4, 8) + '-' + digits.slice(8, 14);
    const d = decodeHnDni(dniDigits, lang);
    if (!d.errors.length) {
      const dniCanonical =
        dniDigits.slice(0, 4) + '-' + dniDigits.slice(4, 8) + '-' + dniDigits.slice(8, 13);
      const status = d.warnings.length ? 'warning' : 'valid';
      return baseResult({
        status,
        valid: status === 'valid',
        kind: 'rtn',
        kindLabel: m.kindRtnNatural,
        rtnKind: 'natural',
        digits,
        formatted: canonical,
        canonical,
        departmentCode: d.departmentCode,
        departmentName: d.departmentName,
        municipalityCode: d.municipalityCode,
        specialCode: d.specialCode,
        specialMeaning: d.specialMeaning,
        year: d.year,
        correlative: d.correlative,
        dniCanonical,
        rtnExtraDigit: extraDigit,
        warnings: d.warnings,
        notes: [...d.notes, m.rtnNaturalNote],
        codes: d.codes,
      });
    }
    return baseResult({
      status: 'warning',
      valid: false,
      kind: 'rtn',
      kindLabel: m.kindRtnCompany,
      rtnKind: 'company-format',
      digits,
      formatted: canonical,
      canonical,
      rtnExtraDigit: extraDigit,
      warnings: [m.rtnCompanyNote],
      notes: [],
      codes: ['company-format'],
    });
  }

  return invalid('bad-length', fill(m.badLength, { n: digits.length }), { digits });
}

/* Parse is the same check: validating already decodes the
   department, municipality, year and correlative. */
export const parseHnDni = validateHnDni;

/* Validate many numbers, one per line, up to 100 lines. Returns
   { rows, validCount, warningCount, invalidCount, truncated }
   where each row is { input, ...validateHnDni(input, lang) }
   (blank lines skipped). */
export function bulkValidateHnDni(text, lang = 'en') {
  const lines = String(text == null ? '' : text)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const truncated = lines.length > 100;
  const rows = lines.slice(0, 100).map((line) => ({ input: line, ...validateHnDni(line, lang) }));
  return {
    rows,
    validCount: rows.filter((r) => r.status === 'valid').length,
    warningCount: rows.filter((r) => r.status === 'warning').length,
    invalidCount: rows.filter((r) => r.status === 'invalid').length,
    truncated,
  };
}
