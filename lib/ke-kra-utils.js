/* Pure Kenya KRA PIN helpers (no DOM, so they run in both
   browser and node). The KRA PIN is the Kenya Personal
   Identification Number, also called the Kenya TIN. It is
   exactly 11 characters: a first letter A for an individual
   or sole proprietor, or P for a company, partnership,
   trust, club, NGO or other non-individual, then 9 digits,
   then 1 final letter, for example the illustrative
   A123456789Z and P123456789Z, which are format examples
   only and not real numbers. The canonical form is
   uppercase with no hyphens or spaces. A sole proprietor
   uses the proprietor's individual A PIN and has no
   separate business PIN. KRA publishes no check-character
   algorithm for the final letter, so the letter is treated
   as part of the number and cannot be computed or verified
   here: this is format and structure only, and a pass means
   correctly formed, never that KRA issued the number, that
   it is active, or that it belongs to the person presenting
   it. The official check is the KRA iTax PIN Checker at
   itax.kra.go.ke, which needs no login: enter the PIN and
   the security stamp, then Consult, to see the status. An
   active PIN is not a Tax Compliance Certificate, which has
   its own separate TCC checker. A PIN is personal data, so
   only check one you are entitled to handle. */

export const KE_HOLDER_TYPES = {
  A: {
    en: 'Individual or sole proprietor',
    es: 'Persona física o comerciante individual',
  },
  P: {
    en: 'Company, partnership, trust, club, NGO or other non-individual',
    es: 'Empresa, sociedad, fideicomiso, club, ONG u otra entidad no personal',
  },
};

export const KE_FORMATS = [
  {
    code: 'A123456789Z',
    en: 'Illustrative individual KRA PIN: the letter A, 9 digits and 1 final letter, 11 characters in total. A sole proprietor uses the proprietor\'s individual A PIN, with no separate business PIN.',
    es: 'PIN KRA personal ilustrativo: la letra A, 9 dígitos y 1 letra final, 11 caracteres en total. Un comerciante individual usa el PIN A personal del propietario, sin un PIN de negocio separado.',
  },
  {
    code: 'P123456789Z',
    en: 'Illustrative non-individual KRA PIN: the letter P, 9 digits and 1 final letter. P covers a company, partnership, trust, club, NGO or other non-individual.',
    es: 'PIN KRA no personal ilustrativo: la letra P, 9 dígitos y 1 letra final. P cubre una empresa, sociedad, fideicomiso, club, ONG u otra entidad no personal.',
  },
  {
    code: 'A / P + 9 digits + letter',
    en: 'The whole structure: exactly 11 characters, uppercase, with no hyphens or spaces in the canonical form. Lowercase, spaces and hyphens are accepted here and normalized to the canonical form.',
    es: 'Toda la estructura: exactamente 11 caracteres, en mayúsculas, sin guiones ni espacios en la forma canónica. Aquí se aceptan minúsculas, espacios y guiones y se normalizan a la forma canónica.',
  },
  {
    code: 'X12345678',
    en: 'Wrong example: X is not a valid first letter (only A or P), and at 9 characters this is also too short. A KRA PIN is exactly 11 characters.',
    es: 'Ejemplo incorrecto: X no es una primera letra válida (solo A o P), y con 9 caracteres también es demasiado corto. Un PIN KRA tiene exactamente 11 caracteres.',
  },
  {
    code: 'P12345678912',
    en: 'Wrong example: 12 characters is too long, and it ends in a digit where the final letter belongs. A KRA PIN is exactly 11 characters and ends in a letter.',
    es: 'Ejemplo incorrecto: 12 caracteres es demasiado largo, y termina en un dígito donde va la letra final. Un PIN KRA tiene exactamente 11 caracteres y termina en una letra.',
  },
  {
    code: 'Format only',
    en: 'KRA publishes no check-character algorithm for the final letter, so this tool checks format and structure only. Use the KRA iTax PIN Checker at itax.kra.go.ke for the official status check.',
    es: 'La KRA no publica ningún algoritmo de carácter de control para la letra final, así que esta herramienta comprueba solo formato y estructura. Usa el PIN Checker de KRA iTax en itax.kra.go.ke para la comprobación oficial de estado.',
  },
];

export const SAMPLE_KE_NUMBERS = [
  { kind: 'individual', value: 'A123456789Z' },
  { kind: 'nonIndividual', value: 'P123456789Z' },
  { kind: 'invalidFirst', value: 'X12345678' },
  { kind: 'invalidLong', value: 'P12345678912' },
  { kind: 'invalidFinal', value: 'A1234567890' },
];

const MSG = {
  en: {
    empty: 'Enter a Kenya KRA PIN, for example the illustrative A123456789Z for an individual or P123456789Z for a company.',
    badChars:
      'This entry contains characters a KRA PIN never uses. A KRA PIN is exactly 11 characters: the letter A or P, then 9 digits, then 1 final letter, for example A123456789Z.',
    badLength:
      'This has {n} characters after spaces and hyphens are removed. A KRA PIN is exactly 11 characters: A or P, then 9 digits, then 1 final letter, so this is {dir}.',
    tooShort: 'too short',
    tooLong: 'too long',
    badFirst:
      'The first character here is "{c}", but a KRA PIN starts with A for an individual or sole proprietor, or P for a company, partnership, trust, club, NGO or other non-individual.',
    badDigits:
      'Characters 2 to 10 here are "{d}", but they must all be digits: after the opening A or P come exactly 9 digits, then the final letter.',
    badFinal:
      'The last character here is "{c}", but a KRA PIN ends in 1 final letter, not a digit, for example A123456789Z.',
    placeholder:
      'The 9-digit block here is a placeholder pattern (all digits the same), not a real number. Recheck the number as issued.',
    recheck: 'Recheck the number as issued by KRA.',
    individualMeaning: 'A: individual or sole proprietor. A sole proprietor uses the proprietor\'s individual A PIN, with no separate business PIN.',
    nonIndividualMeaning: 'P: company, partnership, trust, club, NGO or other non-individual.',
    finalLetterNote:
      'The final letter is part of the number: KRA publishes no check-character algorithm for it, so it cannot be computed or verified from the other characters.',
    note:
      'Format and structure only: a pass means correctly formed, never that KRA issued this number, that it is active, or that it belongs to the person presenting it. The official check is the KRA iTax PIN Checker at itax.kra.go.ke, which needs no login: enter the PIN and the security stamp, then Consult, to see the status. An active PIN is not a Tax Compliance Certificate, which has its own separate TCC checker.',
    kindIndividual: 'KRA PIN (individual)',
    kindNonIndividual: 'KRA PIN (non-individual)',
  },
  es: {
    empty: 'Escribe un PIN KRA de Kenia, por ejemplo el ilustrativo A123456789Z para una persona o P123456789Z para una empresa.',
    badChars:
      'Esta entrada contiene caracteres que un PIN KRA nunca usa. Un PIN KRA tiene exactamente 11 caracteres: la letra A o P, luego 9 dígitos y 1 letra final, por ejemplo A123456789Z.',
    badLength:
      'Esto tiene {n} caracteres después de quitar espacios y guiones. Un PIN KRA tiene exactamente 11 caracteres: A o P, luego 9 dígitos y 1 letra final, así que esto es {dir}.',
    tooShort: 'demasiado corto',
    tooLong: 'demasiado largo',
    badFirst:
      'El primer carácter aquí es "{c}", pero un PIN KRA empieza con A para una persona física o comerciante individual, o P para una empresa, sociedad, fideicomiso, club, ONG u otra entidad no personal.',
    badDigits:
      'Los caracteres 2 a 10 aquí son "{d}", pero deben ser todos dígitos: después de la A o P inicial van exactamente 9 dígitos y luego la letra final.',
    badFinal:
      'El último carácter aquí es "{c}", pero un PIN KRA termina en 1 letra final, no en un dígito, por ejemplo A123456789Z.',
    placeholder:
      'El bloque de 9 dígitos aquí es un patrón de relleno (todos los dígitos iguales), no un número real. Verifica el número tal como fue emitido.',
    recheck: 'Verifica el número tal como lo emitió la KRA.',
    individualMeaning: 'A: persona física o comerciante individual. Un comerciante individual usa el PIN A personal del propietario, sin un PIN de negocio separado.',
    nonIndividualMeaning: 'P: empresa, sociedad, fideicomiso, club, ONG u otra entidad no personal.',
    finalLetterNote:
      'La letra final es parte del número: la KRA no publica ningún algoritmo de carácter de control para ella, así que no se puede calcular ni verificar desde los demás caracteres.',
    note:
      'Solo formato y estructura: un aprobado significa bien formado, nunca que la KRA haya emitido este número, que esté activo o que pertenezca a la persona que lo presenta. La comprobación oficial es el PIN Checker de KRA iTax en itax.kra.go.ke, que no necesita iniciar sesión: escribe el PIN y el sello de seguridad, luego Consult, para ver el estado. Un PIN activo no es un Tax Compliance Certificate, que tiene su propio verificador TCC separado.',
    kindIndividual: 'PIN KRA (persona física)',
    kindNonIndividual: 'PIN KRA (no personal)',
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
    finalLetter: null,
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

/* Validate a Kenya KRA PIN: exactly 11 characters, A or P,
   9 digits and 1 final letter. Lowercase, spaces and
   hyphens are accepted and normalized to the canonical
   uppercase form with no separators. Every structural
   problem found is named, so a short number with a wrong
   first letter reports both. KRA publishes no
   check-character algorithm for the final letter, so valid
   means correctly formed only. */
export function validateKeKra(input, lang = 'en') {
  const m = MSG[lang] || MSG.en;
  const raw = String(input == null ? '' : input).trim().toUpperCase();
  if (!raw) return invalid('empty', m.empty);
  if (!/^[A-Z0-9 \-]+$/.test(raw)) return invalid('bad-chars', m.badChars);

  const compact = raw.replace(/[\s-]+/g, '');
  if (!compact) return invalid('empty', m.empty);

  const match = compact.match(/^([AP])(\d{9})([A-Z])$/);
  if (match) {
    const [, prefix, serial, finalLetter] = match;
    const individual = prefix === 'A';
    const holderType = KE_HOLDER_TYPES[prefix][lang] || KE_HOLDER_TYPES[prefix].en;
    const fields = {
      kind: individual ? 'kra-pin-individual' : 'kra-pin-non-individual',
      kindLabel: individual ? m.kindIndividual : m.kindNonIndividual,
      prefix,
      prefixMeaning: individual ? m.individualMeaning : m.nonIndividualMeaning,
      holderType,
      serial,
      serialLength: serial.length,
      checkChar: finalLetter,
      finalLetter,
      canonical: compact,
      formatted: compact,
      compact,
    };
    if (/^(\d)\1+$/.test(serial)) {
      return baseResult({ ...fields, codes: ['placeholder'], errorCode: 'placeholder', error: m.placeholder });
    }
    return baseResult({
      ...fields,
      notes: [m.finalLetterNote, m.note],
      status: 'valid',
      valid: true,
    });
  }

  const issues = [];
  if (compact.length !== 11) {
    issues.push({
      code: 'bad-length',
      text: fill(m.badLength, {
        n: compact.length,
        dir: compact.length < 11 ? m.tooShort : m.tooLong,
      }),
    });
  }
  if (compact[0] !== 'A' && compact[0] !== 'P') {
    issues.push({ code: 'bad-first-letter', text: fill(m.badFirst, { c: compact[0] }) });
  }
  if (compact.length === 11 && !/^\d{9}$/.test(compact.slice(1, 10))) {
    issues.push({ code: 'bad-digit-block', text: fill(m.badDigits, { d: compact.slice(1, 10) }) });
  }
  if (compact.length >= 11 && !/[A-Z]/.test(compact[compact.length - 1])) {
    issues.push({
      code: 'bad-final-letter',
      text: fill(m.badFinal, { c: compact[compact.length - 1] }),
    });
  }
  if (!issues.length) {
    issues.push({ code: 'bad-format', text: m.badChars });
  }
  return baseResult({
    compact,
    codes: issues.map((i) => i.code),
    errorCode: issues[0].code,
    error: issues.map((i) => i.text).join(' ') + ' ' + m.recheck,
  });
}

/* Parse is the same check: validating already decodes the
   holder letter, digit block and final letter. */
export const parseKeKra = validateKeKra;

/* Validate many numbers, one per line, up to 100 lines.
   Returns { rows, validCount, warningCount, invalidCount,
   truncated } where each row is { input, ...validateKeKra }
   (blank lines skipped). */
export function bulkValidateKeKra(text, lang = 'en') {
  const lines = String(text == null ? '' : text)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const truncated = lines.length > 100;
  const rows = lines
    .slice(0, 100)
    .map((line) => ({ input: line, ...validateKeKra(line, lang) }));
  return {
    rows,
    validCount: rows.filter((r) => r.status === 'valid').length,
    warningCount: rows.filter((r) => r.status === 'warning').length,
    invalidCount: rows.filter((r) => r.status === 'invalid').length,
    truncated,
  };
}
