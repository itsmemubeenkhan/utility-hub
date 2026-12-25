/* Pure Zimbabwe ZIMRA TIN helpers (no DOM, so they run in
   both browser and node). Zimbabwe's Taxpayer Identification
   Number (TIN) is 10 digits, issued free of charge through
   the ZIMRA TaRMS Self-Service Portal at
   mytaxselfservice.zimra.co.zw since 12 October 2023, when
   it replaced the old 9-digit BP (Business Partner) number.
   One TIN covers both USD and ZiG dealings, with no separate
   number per currency or tax type. The first digit is the
   taxpayer type: 1 for an individual (10XXXXXXXX pattern)
   and 2 for an organisation or company (20XXXXXXXX). Other
   first digits are not documented, so they are treated here
   as an unusual-prefix warning, not as hard-invalid. A
   9-digit entry matches the old BP number, for example
   200123456, and to claim the TIN on the portal that BP
   number is entered as 10 digits with a leading 0, for
   example 0200123456. So a 10-digit entry starting with 0 is
   the BP claim form, not the TIN itself, and both shapes
   are warning tiers here. No check-digit algorithm has been
   published for the ZIMRA TIN, so this is a format check
   only: a pass proves the number is the right shape, never
   that it was issued, that it is registered or active, or
   that it belongs to anyone. ZIMRA publishes no public TIN
   directory. Official verification happens on the portal:
   the TIN is shown in the portal profile dropdown, an
   ITF263 tax clearance certificate is verified there by QR
   code or by TIN plus authorisation code, and fiscal
   invoices are validated on the FDMS portal. All samples
   here are illustrative and made up. A TIN is personal or
   business data, so only check numbers you are entitled to
   handle. */

export const ZW_TYPES = {
  'tin-individual': {
    en: 'ZIMRA TIN, individual (10 digits, first digit 1)',
    es: 'TIN de ZIMRA, persona (10 dígitos, primer dígito 1)',
  },
  'tin-organisation': {
    en: 'ZIMRA TIN, organisation or company (10 digits, first digit 2)',
    es: 'TIN de ZIMRA, organización o empresa (10 dígitos, primer dígito 2)',
  },
  'tin-unusual-prefix': {
    en: 'TIN-shaped number with an unusual first digit (10 digits)',
    es: 'Número con forma de TIN con un primer dígito inusual (10 dígitos)',
  },
  'bp-claim': {
    en: 'BP claim form (10 digits with a leading 0, not the TIN)',
    es: 'Forma de reclamo BP (10 dígitos con un 0 inicial, no es el TIN)',
  },
  'bp-number': {
    en: 'Old BP number shape (9 digits, replaced by the TIN)',
    es: 'Forma del antiguo número BP (9 dígitos, reemplazado por el TIN)',
  },
};

export const ZW_FORMATS = [
  {
    code: '1 + 9 digits',
    en: 'Individual TIN: 10 digits starting with 1, for example the illustrative made-up 1012345678. The first digit is the taxpayer type, so 1 means an individual. No check digit has been published, so only the shape can be checked here.',
    es: 'TIN de persona: 10 dígitos que empiezan con 1, por ejemplo el ilustrativo inventado 1012345678. El primer dígito es el tipo de contribuyente, así que 1 significa una persona. No se ha publicado dígito de control, así que aquí solo se puede comprobar la forma.',
  },
  {
    code: '2 + 9 digits',
    en: 'Organisation or company TIN: 10 digits starting with 2, for example the illustrative made-up 2012345678. The first digit 2 means an organisation. One TIN covers both USD and ZiG dealings, with no separate number per currency or tax type.',
    es: 'TIN de organización o empresa: 10 dígitos que empiezan con 2, por ejemplo el ilustrativo inventado 2012345678. El primer dígito 2 significa una organización. Un solo TIN cubre operaciones en USD y en ZiG, sin un número separado por moneda o tipo de impuesto.',
  },
  {
    code: '9 digits (old BP)',
    en: 'Warning shape: 9 digits matches the old BP (Business Partner) number used before the TIN, for example the illustrative 200123456. It is not the current TIN. To claim the TIN on the TaRMS portal, enter it as 10 digits with a leading 0: 0200123456.',
    es: 'Forma de advertencia: 9 dígitos coincide con el antiguo número BP (Business Partner) usado antes del TIN, por ejemplo el ilustrativo 200123456. No es el TIN actual. Para reclamar el TIN en el portal TaRMS, escríbelo como 10 dígitos con un 0 inicial: 0200123456.',
  },
  {
    code: '0 + 9 digits (BP claim)',
    en: 'Warning shape: 10 digits starting with 0, for example the illustrative 0200123456, is the form used to claim a TIN from an old 9-digit BP number on the portal. The 9-digit BP form is 200123456. This leading-0 form is not the TIN itself.',
    es: 'Forma de advertencia: 10 dígitos que empiezan con 0, por ejemplo el ilustrativo 0200123456, es la forma usada para reclamar un TIN desde un antiguo número BP de 9 dígitos en el portal. La forma BP de 9 dígitos es 200123456. Esta forma con 0 inicial no es el TIN en sí.',
  },
  {
    code: '3-9 + 9 digits',
    en: 'Warning shape: a 10-digit number whose first digit is not 1 or 2, for example the illustrative 3012345678. Only 1 for individuals and 2 for organisations are documented, so recheck the number as issued on the portal before recording it.',
    es: 'Forma de advertencia: un número de 10 dígitos cuyo primer dígito no es 1 ni 2, por ejemplo el ilustrativo 3012345678. Solo están documentados 1 para personas y 2 para organizaciones, así que verifica el número tal como fue emitido en el portal antes de registrarlo.',
  },
  {
    code: '1234567890',
    en: 'Wrong example: this sequential pattern looks illustrative or made up, so it is flagged as a warning even though it has 10 digits and starts with 1. A repeated digit such as 1111111111 or 0000000000 is an invalid placeholder.',
    es: 'Ejemplo incorrecto: este patrón secuencial parece ilustrativo o inventado, así que se marca como advertencia aunque tenga 10 dígitos y empiece con 1. Un dígito repetido como 1111111111 o 0000000000 es un relleno inválido.',
  },
];

export const SAMPLE_ZW_NUMBERS = [
  { kind: 'individual', value: '1012345678' },
  { kind: 'organisation', value: '2012345678' },
  { kind: 'bpClaim', value: '0200123456' },
  { kind: 'bpNumber', value: '200123456' },
  { kind: 'unusual', value: '3012345678' },
  { kind: 'sequential', value: '1234567890' },
  { kind: 'placeholder', value: '1111111111' },
  { kind: 'zeroPlaceholder', value: '0000000000' },
];

const MSG = {
  en: {
    empty: 'Enter a Zimbabwe ZIMRA TIN, for example the illustrative made-up 1012345678 for an individual or 2012345678 for an organisation (10 digits). Old 9-digit BP numbers and the leading-0 BP claim form are also decoded as warnings.',
    badChars:
      'This entry contains characters a ZIMRA TIN never uses. The TIN is exactly 10 digits, with no letters. The old BP number it replaced was 9 digits.',
    badLetters:
      'Letters are not part of a ZIMRA TIN, which is exactly 10 digits: first digit 1 for an individual or 2 for an organisation. The old BP number was 9 digits, also with no letters.',
    badLength:
      'This has {n} digits after spaces and hyphens are removed. The ZIMRA TIN is exactly 10 digits, so this is {dir}. The old BP number was 9 digits, and neither a shorter nor a longer entry is a TIN.',
    tooShort: 'too short',
    tooLong: 'too long',
    placeholder:
      'This is a placeholder pattern (all digits the same), not a real number. Recheck the number as issued.',
    sequential:
      'This 10-digit pattern is sequential, so it looks illustrative or made up rather than issued. Treat it as a warning, not a valid TIN, and recheck the number as shown in the profile dropdown on mytaxselfservice.zimra.co.zw.',
    unusual:
      'This has 10 digits, but the first digit is {first}. Only 1 for an individual and 2 for an organisation or company are documented for a ZIMRA TIN, so this prefix is unusual. It is not treated as hard-invalid, but recheck the number as issued on mytaxselfservice.zimra.co.zw before recording it.',
    bpClaim:
      'This has 10 digits starting with 0, which is the form used to claim a TIN from an old BP number on the TaRMS portal, not the TIN itself. The 9-digit BP form is {bp}. Claim or view the actual 10-digit TIN, starting with 1 or 2, on mytaxselfservice.zimra.co.zw.',
    bpNumber:
      'This has 9 digits, which matches the old BP (Business Partner) number that the TIN replaced on 12 October 2023. It is not the current TIN. To claim the TIN on the TaRMS portal, enter this BP number as 10 digits with a leading 0: {claim}. Registration is free at mytaxselfservice.zimra.co.zw.',
    recheck: 'Recheck the number as issued, and register or verify only through mytaxselfservice.zimra.co.zw.',
    shapeNote:
      'Exactly 10 digits with a documented first digit, the current ZIMRA TIN shape issued through the TaRMS Self-Service Portal since 12 October 2023. No check digit has been published for this number, so this pass is about shape only.',
    note:
      'Well formed only: a pass proves the number has the right shape, never that it was issued, that it is registered or active, or that it belongs to the person presenting it. There is no published check digit to verify against, and ZIMRA publishes no public TIN directory. Official verification happens on mytaxselfservice.zimra.co.zw: the TIN is shown in the portal profile dropdown, an ITF263 tax clearance certificate is verified there by QR code or by TIN plus authorisation code, and fiscal invoices are validated on the FDMS portal.',
    kindLabels: {
      'tin-individual': 'ZIMRA TIN, individual (10 digits)',
      'tin-organisation': 'ZIMRA TIN, organisation (10 digits)',
      'tin-unusual-prefix': 'TIN-shaped number, unusual first digit (10 digits)',
      'bp-claim': 'BP claim form (leading 0, not the TIN)',
      'bp-number': 'Old BP number shape (9 digits)',
    },
    meanings: {
      'tin-individual': 'First digit 1: an individual taxpayer. The remaining 9 digits are the rest of the 10-digit TIN.',
      'tin-organisation': 'First digit 2: an organisation or company taxpayer. The remaining 9 digits are the rest of the 10-digit TIN.',
      'tin-unusual-prefix': 'First digit {first}: not documented. Only 1 for individuals and 2 for organisations are documented taxpayer types.',
      'bp-claim': 'Leading 0 plus a 9-digit BP number: the portal claim form, not the TIN itself.',
      'bp-number': '9 digits: the old BP (Business Partner) number replaced by the 10-digit TIN in October 2023.',
    },
    holders: {
      'tin-individual': 'Individual',
      'tin-organisation': 'Organisation or company',
      'tin-unusual-prefix': 'Unusual, recheck on the portal',
      'bp-claim': 'Old BP holder claiming a TIN',
      'bp-number': 'Old BP holder (pre-TIN)',
    },
  },
  es: {
    empty: 'Escribe un TIN de ZIMRA de Zimbabue, por ejemplo el ilustrativo inventado 1012345678 para una persona o 2012345678 para una organización (10 dígitos). Los antiguos números BP de 9 dígitos y la forma de reclamo BP con 0 inicial también se decodifican como advertencias.',
    badChars:
      'Esta entrada contiene caracteres que un TIN de ZIMRA nunca usa. El TIN tiene exactamente 10 dígitos, sin letras. El antiguo número BP que reemplazó tenía 9 dígitos.',
    badLetters:
      'Las letras no forman parte de un TIN de ZIMRA, que tiene exactamente 10 dígitos: primer dígito 1 para una persona o 2 para una organización. El antiguo número BP tenía 9 dígitos, también sin letras.',
    badLength:
      'Esto tiene {n} dígitos después de quitar espacios y guiones. El TIN de ZIMRA tiene exactamente 10 dígitos, así que esto es {dir}. El antiguo número BP tenía 9 dígitos, y ni una entrada más corta ni una más larga es un TIN.',
    tooShort: 'demasiado corto',
    tooLong: 'demasiado largo',
    placeholder:
      'Este es un patrón de relleno (todos los dígitos iguales), no un número real. Verifica el número tal como fue emitido.',
    sequential:
      'Este patrón de 10 dígitos es secuencial, así que parece ilustrativo o inventado en vez de emitido. Trátalo como una advertencia, no como un TIN válido, y verifica el número tal como aparece en el menú de perfil de mytaxselfservice.zimra.co.zw.',
    unusual:
      'Esto tiene 10 dígitos, pero el primer dígito es {first}. Solo están documentados 1 para una persona y 2 para una organización o empresa en un TIN de ZIMRA, así que este prefijo es inusual. No se trata como totalmente inválido, pero verifica el número tal como fue emitido en mytaxselfservice.zimra.co.zw antes de registrarlo.',
    bpClaim:
      'Esto tiene 10 dígitos que empiezan con 0, que es la forma usada para reclamar un TIN desde un antiguo número BP en el portal TaRMS, no el TIN en sí. La forma BP de 9 dígitos es {bp}. Reclama o consulta el TIN real de 10 dígitos, que empieza con 1 o 2, en mytaxselfservice.zimra.co.zw.',
    bpNumber:
      'Esto tiene 9 dígitos, lo que coincide con el antiguo número BP (Business Partner) que el TIN reemplazó el 12 de octubre de 2023. No es el TIN actual. Para reclamar el TIN en el portal TaRMS, escribe este número BP como 10 dígitos con un 0 inicial: {claim}. El registro es gratis en mytaxselfservice.zimra.co.zw.',
    recheck: 'Verifica el número tal como fue emitido, y regístrate o comprueba solo a través de mytaxselfservice.zimra.co.zw.',
    shapeNote:
      'Exactamente 10 dígitos con un primer dígito documentado, la forma actual del TIN de ZIMRA emitido a través del portal de autoservicio TaRMS desde el 12 de octubre de 2023. No se ha publicado dígito de control para este número, así que este aprobado es solo sobre la forma.',
    note:
      'Solo buena formación: un aprobado prueba que el número tiene la forma correcta, nunca que haya sido emitido, que esté registrado o activo, o que pertenezca a la persona que lo presenta. No hay dígito de control publicado contra el que verificar, y ZIMRA no publica un directorio público de TIN. La verificación oficial ocurre en mytaxselfservice.zimra.co.zw: el TIN aparece en el menú de perfil del portal, un certificado de cumplimiento tributario ITF263 se verifica allí por código QR o por TIN más código de autorización, y las facturas fiscales se validan en el portal FDMS.',
    kindLabels: {
      'tin-individual': 'TIN de ZIMRA, persona (10 dígitos)',
      'tin-organisation': 'TIN de ZIMRA, organización (10 dígitos)',
      'tin-unusual-prefix': 'Número con forma de TIN, primer dígito inusual (10 dígitos)',
      'bp-claim': 'Forma de reclamo BP (0 inicial, no es el TIN)',
      'bp-number': 'Forma del antiguo número BP (9 dígitos)',
    },
    meanings: {
      'tin-individual': 'Primer dígito 1: un contribuyente persona. Los 9 dígitos restantes son el resto del TIN de 10 dígitos.',
      'tin-organisation': 'Primer dígito 2: un contribuyente organización o empresa. Los 9 dígitos restantes son el resto del TIN de 10 dígitos.',
      'tin-unusual-prefix': 'Primer dígito {first}: no documentado. Solo 1 para personas y 2 para organizaciones son tipos de contribuyente documentados.',
      'bp-claim': 'Un 0 inicial más un número BP de 9 dígitos: la forma de reclamo del portal, no el TIN en sí.',
      'bp-number': '9 dígitos: el antiguo número BP (Business Partner) reemplazado por el TIN de 10 dígitos en octubre de 2023.',
    },
    holders: {
      'tin-individual': 'Persona',
      'tin-organisation': 'Organización o empresa',
      'tin-unusual-prefix': 'Inusual, verifica en el portal',
      'bp-claim': 'Titular de BP antiguo reclamando un TIN',
      'bp-number': 'Titular de BP antiguo (antes del TIN)',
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
    bpNumber: null,
    claimForm: null,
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
  if (digits.length === 10) {
    return digits.slice(0, 4) + ' ' + digits.slice(4, 7) + ' ' + digits.slice(7);
  }
  if (digits.length === 9) {
    return digits.slice(0, 3) + ' ' + digits.slice(3, 6) + ' ' + digits.slice(6);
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

function fieldsFor(digits, kind, m, lang) {
  const isBp = kind === 'bp-number';
  const serial = isBp ? digits : digits.slice(1);
  return {
    kind,
    kindLabel: m.kindLabels[kind],
    typeLabel: ZW_TYPES[kind][lang] || ZW_TYPES[kind].en,
    prefix: isBp ? null : digits[0],
    prefixMeaning: fill(m.meanings[kind], { first: digits[0] }),
    holderType: m.holders[kind],
    serial,
    serialLength: serial.length,
    digitCount: digits.length,
    bpNumber: kind === 'bp-claim' ? digits.slice(1) : isBp ? digits : null,
    claimForm: kind === 'bp-number' ? '0' + digits : kind === 'bp-claim' ? digits : null,
    canonical: digits,
    formatted: grouped(digits),
    compact: digits,
  };
}

/* Validate a Zimbabwe ZIMRA TIN entry. The current format
   is exactly 10 digits (spaces and hyphens stripped) with
   first digit 1 for an individual or 2 for an organisation,
   and no published check digit, so a pass is shape only.
   Warning tiers decode the shapes people confuse with it:
   a 9-digit old BP number, the 10-digit leading-0 BP claim
   form, a 10-digit number with an undocumented first digit,
   and a sequential 10-digit pattern. An all-same-digit
   pattern is an invalid placeholder. Every structural
   problem found is named. */
export function validateZwTin(input, lang = 'en') {
  const m = MSG[lang] || MSG.en;
  const raw = String(input == null ? '' : input).trim().toUpperCase();
  if (!raw) return invalid('empty', m.empty);
  if (!/^[A-Z0-9 \-/]+$/.test(raw)) return invalid('bad-chars', m.badChars);

  const compact = raw.replace(/[\s\-/]+/g, '');
  if (!compact) return invalid('empty', m.empty);

  if (/[A-Z]/.test(compact)) {
    return invalid('bad-letters', m.badLetters + ' ' + m.recheck, { compact });
  }

  const digits = compact;
  if (/^(\d)\1+$/.test(digits) && (digits.length === 9 || digits.length === 10)) {
    const kind = digits.length === 10 && digits[0] === '1'
      ? 'tin-individual'
      : digits.length === 10 && digits[0] === '2'
        ? 'tin-organisation'
        : digits.length === 9
          ? 'bp-number'
          : null;
    return invalid('placeholder', m.placeholder, {
      compact,
      ...(kind ? fieldsFor(digits, kind, m, lang) : {}),
      status: 'invalid',
      valid: false,
    });
  }

  if (digits.length === 9) {
    return baseResult({
      ...fieldsFor(digits, 'bp-number', m, lang),
      status: 'warning',
      valid: false,
      codes: ['bp-number'],
      warnings: [fill(m.bpNumber, { claim: '0' + digits })],
      notes: [m.note],
    });
  }

  if (digits.length === 10) {
    const first = digits[0];
    if (first === '0') {
      return baseResult({
        ...fieldsFor(digits, 'bp-claim', m, lang),
        status: 'warning',
        valid: false,
        codes: ['bp-claim-form'],
        warnings: [fill(m.bpClaim, { bp: digits.slice(1) })],
        notes: [m.note],
      });
    }
    const kind = first === '1'
      ? 'tin-individual'
      : first === '2'
        ? 'tin-organisation'
        : 'tin-unusual-prefix';
    const fields = fieldsFor(digits, kind, m, lang);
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
    if (kind === 'tin-unusual-prefix') {
      return baseResult({
        ...fields,
        status: 'warning',
        valid: false,
        codes: ['unusual-first-digit'],
        warnings: [fill(m.unusual, { first })],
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

  return invalid(
    'bad-length',
    fill(m.badLength, {
      n: digits.length,
      dir: digits.length < 10 ? m.tooShort : m.tooLong,
    }) + ' ' + m.recheck,
    { compact, digitCount: digits.length },
  );
}

/* Parse is the same check: validating already decodes which
   Zimbabwean number shape was entered. */
export const parseZwTin = validateZwTin;

/* Validate many numbers, one per line, up to 100 lines.
   Returns { rows, validCount, warningCount, invalidCount,
   truncated } where each row is { input, ...validateZwTin }
   (blank lines skipped). */
export function bulkValidateZwTin(text, lang = 'en') {
  const lines = String(text == null ? '' : text)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const truncated = lines.length > 100;
  const rows = lines
    .slice(0, 100)
    .map((line) => ({ input: line, ...validateZwTin(line, lang) }));
  return {
    rows,
    validCount: rows.filter((r) => r.status === 'valid').length,
    warningCount: rows.filter((r) => r.status === 'warning').length,
    invalidCount: rows.filter((r) => r.status === 'invalid').length,
    truncated,
  };
}
