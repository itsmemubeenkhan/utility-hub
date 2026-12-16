/* Pure Costa Rica cedula helpers (no DOM, so they run in both
   browser and node). Costa Rica uses several identity and tax
   numbers, and the type is auto-detected from the cleaned digit
   count. Hyphens, spaces or dots are accepted as separators;
   letters or any other characters are rejected.
   - Cedula fisica: 9 digits, first digit 1 to 9, written
     P-TTTT-AAAA (for example 1-0234-0567). The first digit is
     the province of birth registration (1 San Jose, 2 Alajuela,
     3 Cartago, 4 Heredia, 5 Guanacaste, 6 Puntarenas, 7 Limon),
     8 is a naturalized Costa Rican, and 9 is a special birth
     registration (late registration or born abroad). The tomo
     (digits 2 to 5) and asiento (digits 6 to 9) cannot be 0000.
   - Cedula juridica: 10 digits starting with 3, written
     3-CCC-SSSSSS (for example 3-101-123456), where CCC is the
     entity class and SSSSSS a 6-digit sequential that cannot be
     000000. Only the common attested classes are decoded; an
     unknown class is still format-valid but gets a warning.
   - NITE: 10 digits written 3-120-SSSSSS for a natural person
     or 3-130-SSSSSS for a legal entity, checked before the
     juridica rule, sequential cannot be 000000.
   - DIMEX: 11 or 12 digits, first digit not 0, written as one
     block with no hyphens (for example 155812345678); it is the
     foreign resident document issued by the DGME.
   Costa Rica publishes NO check digit for any of these numbers,
   so this is format and structure validation only: a pass means
   the number is well formed, never that it exists, is active,
   or belongs to a holder. Only TSE, Registro Nacional,
   Hacienda or DGME records confirm that. These numbers are
   personal data, so only check one you are entitled to handle. */

export const CR_FIRST_DIGITS = [
  { code: 1, en: 'San José (province of birth registration)', es: 'San José (provincia de registro de nacimiento)' },
  { code: 2, en: 'Alajuela (province of birth registration)', es: 'Alajuela (provincia de registro de nacimiento)' },
  { code: 3, en: 'Cartago (province of birth registration)', es: 'Cartago (provincia de registro de nacimiento)' },
  { code: 4, en: 'Heredia (province of birth registration)', es: 'Heredia (provincia de registro de nacimiento)' },
  { code: 5, en: 'Guanacaste (province of birth registration)', es: 'Guanacaste (provincia de registro de nacimiento)' },
  { code: 6, en: 'Puntarenas (province of birth registration)', es: 'Puntarenas (provincia de registro de nacimiento)' },
  { code: 7, en: 'Limón (province of birth registration)', es: 'Limón (provincia de registro de nacimiento)' },
  { code: 8, en: 'Naturalized Costa Rican', es: 'Costarricense naturalizado' },
  { code: 9, en: 'Special birth registration (late registration or born abroad)', es: 'Registro especial de nacimiento (inscripción tardía o nacido en el extranjero)' },
];

export const CR_JURIDICA_CLASSES = [
  { code: '101', en: 'Sociedad Anónima (S.A.)', es: 'Sociedad Anónima (S.A.)' },
  { code: '102', en: 'Sociedad de Responsabilidad Limitada (S.R.L.)', es: 'Sociedad de Responsabilidad Limitada (S.R.L.)' },
  { code: '103', en: 'Sociedad en Comandita', es: 'Sociedad en Comandita' },
  { code: '104', en: 'Sociedad Colectiva', es: 'Sociedad Colectiva' },
  { code: '105', en: 'Empresa Individual de Responsabilidad Limitada', es: 'Empresa Individual de Responsabilidad Limitada' },
  { code: '106', en: 'Sociedad Civil', es: 'Sociedad Civil' },
  { code: '111', en: 'Fideicomiso Privado', es: 'Fideicomiso Privado' },
  { code: '112', en: 'Fideicomiso Público', es: 'Fideicomiso Público' },
  { code: '002', en: 'Asociación', es: 'Asociación' },
  { code: '004', en: 'Fundación', es: 'Fundación' },
  { code: '007', en: 'Entidad creada por ley especial', es: 'Entidad creada por ley especial' },
];

export const SAMPLE_CR_CEDULAS = [
  { kind: 'fisica', value: '1-0234-0567' },
  { kind: 'juridica', value: '3-101-123456' },
  { kind: 'nite', value: '3-120-123456' },
  { kind: 'dimex', value: '155812345678' },
];

export const SAMPLE_WARNING_CR_CEDULA = '3-999-123456';

const MSG = {
  en: {
    empty: 'Enter a Costa Rica cedula, for example 1-0234-0567, 3-101-123456, 3-120-123456 or a DIMEX like 155812345678.',
    letters:
      'This entry contains letters or other characters. Costa Rica cedula, juridica, NITE and DIMEX numbers are digits only, with hyphens, spaces or dots as separators, for example 1-0234-0567.',
    badLength:
      'This has {n} digits. A Costa Rica number is 9 digits (cedula fisica), 10 digits (cedula juridica or NITE), or 11 to 12 digits (DIMEX). Recheck the number as printed.',
    fisicaZero:
      'A 9-digit cedula fisica cannot start with 0: the first digit runs from 1 to 9 (1 to 7 province of birth registration, 8 naturalized, 9 special birth registration).',
    tomoZero: 'The tomo (digits 2 to 5) cannot be 0000.',
    asientoZero: 'The asiento (digits 6 to 9) cannot be 0000.',
    tenNotThree:
      'A 10-digit Costa Rica number must start with 3: cedula juridica and NITE are both written 3-CCC-SSSSSS, for example 3-101-123456 or 3-120-123456.',
    sequentialZero: 'The 6-digit sequential at the end cannot be 000000.',
    dimexZero:
      'A DIMEX cannot start with 0: it is 11 or 12 digits written as one block with no hyphens, for example 155812345678.',
    unknownClass:
      'Class {c} is not in the common list of cedula juridica classes this tool decodes (101 to 106, 111, 112, 002, 004, 007), so recheck it against the printed number. The format itself is well formed.',
    kindFisica: 'Cedula fisica (natural person)',
    kindJuridica: 'Cedula juridica (legal entity)',
    kindNite: 'NITE (tax identification number)',
    kindDimex: 'DIMEX (foreign resident document)',
    niteNatural: 'Natural person',
    niteLegal: 'Legal entity',
  },
  es: {
    empty: 'Escribe una cédula de Costa Rica, por ejemplo 1-0234-0567, 3-101-123456, 3-120-123456 o un DIMEX como 155812345678.',
    letters:
      'Esta entrada contiene letras u otros caracteres. Los números de cédula, cédula jurídica, NITE y DIMEX de Costa Rica son solo dígitos, con guiones, espacios o puntos como separadores, por ejemplo 1-0234-0567.',
    badLength:
      'Esto tiene {n} dígitos. Un número de Costa Rica tiene 9 dígitos (cédula física), 10 dígitos (cédula jurídica o NITE), o de 11 a 12 dígitos (DIMEX). Verifica el número tal como está impreso.',
    fisicaZero:
      'Una cédula física de 9 dígitos no puede empezar con 0: el primer dígito va de 1 a 9 (1 a 7 provincia de registro de nacimiento, 8 naturalizado, 9 registro especial de nacimiento).',
    tomoZero: 'El tomo (dígitos 2 a 5) no puede ser 0000.',
    asientoZero: 'El asiento (dígitos 6 a 9) no puede ser 0000.',
    tenNotThree:
      'Un número de Costa Rica de 10 dígitos debe empezar con 3: la cédula jurídica y el NITE se escriben 3-CCC-SSSSSS, por ejemplo 3-101-123456 o 3-120-123456.',
    sequentialZero: 'El secuencial de 6 dígitos del final no puede ser 000000.',
    dimexZero:
      'Un DIMEX no puede empezar con 0: tiene 11 o 12 dígitos escritos en un solo bloque sin guiones, por ejemplo 155812345678.',
    unknownClass:
      'La clase {c} no está en la lista común de clases de cédula jurídica que esta herramienta decodifica (101 a 106, 111, 112, 002, 004, 007), así que verifícala contra el número impreso. El formato en sí está bien formado.',
    kindFisica: 'Cédula física (persona física)',
    kindJuridica: 'Cédula jurídica (persona jurídica)',
    kindNite: 'NITE (número de identificación tributaria especial)',
    kindDimex: 'DIMEX (documento de identidad migratorio para extranjeros)',
    niteNatural: 'Persona física',
    niteLegal: 'Persona jurídica',
  },
};

function fill(template, vars) {
  let out = template;
  for (const key of Object.keys(vars)) out = out.split('{' + key + '}').join(String(vars[key]));
  return out;
}

export function crFirstDigitMeaning(code, lang = 'en') {
  const row = CR_FIRST_DIGITS.find((r) => r.code === Number(code));
  return row ? row[lang] || row.en : null;
}

export function crJuridicaClassMeaning(code, lang = 'en') {
  const row = CR_JURIDICA_CLASSES.find((r) => r.code === String(code));
  return row ? row[lang] || row.en : null;
}

function invalid(code, error, extra = {}) {
  return {
    valid: false,
    status: 'invalid',
    kind: null,
    kindLabel: null,
    digits: null,
    formatted: null,
    canonical: null,
    firstDigit: null,
    firstDigitMeaning: null,
    tomo: null,
    asiento: null,
    classCode: null,
    classMeaning: null,
    sequential: null,
    niteHolder: null,
    warnings: [],
    notes: [],
    codes: [code],
    errorCode: code,
    error,
    ...extra,
  };
}

/* Validate a Costa Rica cedula fisica, cedula juridica, NITE or
   DIMEX. The type is auto-detected from the cleaned digit count
   (9 fisica, 10 juridica or NITE, 11 to 12 DIMEX); hyphens,
   spaces or dots are accepted as separators and letters or any
   other characters are rejected. NITE (3-120 or 3-130) is
   checked before the juridica rule. Verdict tiers in status:
   'valid' (well-formed structure), 'warning' (juridica class
   not in the common list), 'invalid' (bad structure). valid is
   true only for status 'valid'. Costa Rica publishes no check
   digit for any of these numbers, so a pass proves correct
   formation only, never that the number exists, is active, or
   belongs to a holder: only TSE, Registro Nacional, Hacienda
   or DGME records confirm that. */
export function validateCrCedula(input, lang = 'en') {
  const m = MSG[lang] || MSG.en;
  const text = String(input == null ? '' : input).trim();
  if (!text) return invalid('empty', m.empty);
  if (!/^[\d\s.\-]+$/.test(text)) return invalid('letters', m.letters);

  const digits = text.replace(/[\s.\-]/g, '');
  if (!digits) return invalid('empty', m.empty);

  if (digits.length === 9) {
    const firstDigit = Number(digits[0]);
    if (firstDigit === 0) return invalid('fisica-leading-zero', m.fisicaZero, { digits });
    const tomo = digits.slice(1, 5);
    const asiento = digits.slice(5, 9);
    if (tomo === '0000') return invalid('tomo-zero', m.tomoZero, { digits });
    if (asiento === '0000') return invalid('asiento-zero', m.asientoZero, { digits });
    const canonical = digits[0] + '-' + tomo + '-' + asiento;
    return {
      valid: true,
      status: 'valid',
      kind: 'fisica',
      kindLabel: m.kindFisica,
      digits,
      formatted: canonical,
      canonical,
      firstDigit,
      firstDigitMeaning: crFirstDigitMeaning(firstDigit, lang),
      tomo,
      asiento,
      classCode: null,
      classMeaning: null,
      sequential: null,
      niteHolder: null,
      warnings: [],
      notes: [],
      codes: [],
      error: null,
      errorCode: null,
    };
  }

  if (digits.length === 10) {
    if (digits[0] !== '3') return invalid('ten-digit-not-three', m.tenNotThree, { digits });
    const classCode = digits.slice(1, 4);
    const sequential = digits.slice(4, 10);
    if (sequential === '000000') return invalid('sequential-zero', m.sequentialZero, { digits });
    const canonical = '3-' + classCode + '-' + sequential;

    /* NITE is checked before the juridica rule. */
    if (classCode === '120' || classCode === '130') {
      return {
        valid: true,
        status: 'valid',
        kind: 'nite',
        kindLabel: m.kindNite,
        digits,
        formatted: canonical,
        canonical,
        firstDigit: 3,
        firstDigitMeaning: null,
        tomo: null,
        asiento: null,
        classCode,
        classMeaning: null,
        sequential,
        niteHolder: classCode === '120' ? m.niteNatural : m.niteLegal,
        warnings: [],
        notes: [],
        codes: [],
        error: null,
        errorCode: null,
      };
    }

    const classMeaning = crJuridicaClassMeaning(classCode, lang);
    const known = classMeaning !== null;
    return {
      valid: known,
      status: known ? 'valid' : 'warning',
      kind: 'juridica',
      kindLabel: m.kindJuridica,
      digits,
      formatted: canonical,
      canonical,
      firstDigit: 3,
      firstDigitMeaning: null,
      tomo: null,
      asiento: null,
      classCode,
      classMeaning,
      sequential,
      niteHolder: null,
      warnings: known ? [] : [fill(m.unknownClass, { c: classCode })],
      notes: [],
      codes: known ? [] : ['unknown-class'],
      error: null,
      errorCode: null,
    };
  }

  if (digits.length === 11 || digits.length === 12) {
    if (digits[0] === '0') return invalid('dimex-leading-zero', m.dimexZero, { digits });
    return {
      valid: true,
      status: 'valid',
      kind: 'dimex',
      kindLabel: m.kindDimex,
      digits,
      formatted: digits,
      canonical: digits,
      firstDigit: Number(digits[0]),
      firstDigitMeaning: null,
      tomo: null,
      asiento: null,
      classCode: null,
      classMeaning: null,
      sequential: null,
      niteHolder: null,
      warnings: [],
      notes: [],
      codes: [],
      error: null,
      errorCode: null,
    };
  }

  return invalid('bad-length', fill(m.badLength, { n: digits.length }), { digits });
}

/* Parse is the same structure check: there is no check digit to
   compute, so parsing and validating are one operation. */
export const parseCrCedula = validateCrCedula;

/* Validate many numbers, one per line, up to 100 lines. Returns
   { rows, validCount, warningCount, invalidCount, truncated }
   where each row is { input, ...validateCrCedula(input, lang) }
   (blank lines skipped). */
export function bulkValidateCrCedula(text, lang = 'en') {
  const lines = String(text == null ? '' : text)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const truncated = lines.length > 100;
  const rows = lines.slice(0, 100).map((line) => ({ input: line, ...validateCrCedula(line, lang) }));
  return {
    rows,
    validCount: rows.filter((r) => r.status === 'valid').length,
    warningCount: rows.filter((r) => r.status === 'warning').length,
    invalidCount: rows.filter((r) => r.status === 'invalid').length,
    truncated,
  };
}
