/* Pure Rwanda RRA TIN helpers (no DOM, so they run in both
   browser and node). Rwanda's Taxpayer Identification
   Number (TIN, in Kinyarwanda inomero iranga usora) is
   issued by the Rwanda Revenue Authority (RRA). It is
   exactly 9 digits, with no letters, no country prefix and
   no separators in canonical form. The RRA VSDC/EBM
   specifications define the TIN field as 9 characters, and
   every RRA example is numeric: the RRA EBM 2.1 user guide
   shows 100005050, and older RRA reporting describes TINs
   as beginning with 10. No check digit has been published,
   so this is a format check only: a pass proves the number
   is the right shape, never that it was issued, that it is
   registered or active, or that it belongs to anyone. One
   TIN per taxpayer, with individuals and businesses in the
   same format; for VAT-registered taxpayers the VAT number
   is the TIN. A business TIN also appears as the company
   code on the RDB registration certificate. Law No 020/2023
   on tax procedures requires the TIN on tax declarations.
   Individuals retrieve their TIN through the RRA Recognize
   or Search TIN service by 16-digit national ID or
   passport; the national ID is not the TIN. There is no
   public search by TIN to confirm another taxpayer. In EBM
   invoicing, a buyer with no TIN is identified by telephone
   or nine zeroes (000000000), and nine 9s are also used as
   a placeholder in EBM contexts, so neither is a real TIN.
   The branch ID bhfId is a separate 2-digit code (00 head
   office, 01 and above branches) used with the TIN in
   EBM/VSDC, not part of the TIN itself. Official services:
   etax.rra.gov.rw and rra.gov.rw; EBM support call centre
   3004. All samples here are illustrative and made up,
   apart from the RRA guide example. A TIN is personal or
   business data, so only check numbers you are entitled to
   handle. */

export const RW_TYPES = {
  tin: {
    en: 'RRA TIN (9 digits starting with 10)',
    es: 'TIN de la RRA (9 dígitos que empiezan con 10)',
  },
  'tin-unusual-prefix': {
    en: 'TIN-shaped number with an unusual start (9 digits, not 10)',
    es: 'Número con forma de TIN con inicio inusual (9 dígitos, no 10)',
  },
  'ebm-placeholder': {
    en: 'EBM no-TIN placeholder (not a real TIN)',
    es: 'Relleno EBM de sin TIN (no es un TIN real)',
  },
};

export const RW_FORMATS = [
  {
    code: '10 + 7 digits',
    en: 'RRA TIN: exactly 9 digits starting with 10, for example the illustrative made-up 100123456. The RRA EBM 2.1 user guide shows 100005050. No check digit has been published, so only the shape can be checked here.',
    es: 'TIN de la RRA: exactamente 9 dígitos que empiezan con 10, por ejemplo el ilustrativo inventado 100123456. La guía de usuario EBM 2.1 de la RRA muestra 100005050. No se ha publicado dígito de control, así que aquí solo se puede comprobar la forma.',
  },
  {
    code: '9 digits + bhfId',
    en: 'TIN with branch: 100123456-00 is the illustrative TIN 100123456 plus branch ID bhfId 00, the head office; 01 and above mean a branch. The same pair can arrive as 11 digits. The branch code is separate from the TIN, not part of it.',
    es: 'TIN con sucursal: 100123456-00 es el TIN ilustrativo 100123456 más el ID de sucursal bhfId 00, la oficina principal; 01 y más significa una sucursal. El mismo par puede llegar como 11 dígitos. El código de sucursal es separado del TIN, no parte de él.',
  },
  {
    code: '9 digits, not 10',
    en: 'Warning shape: 9 digits that do not start with 10, for example the illustrative 200123456. Only the 10 start is documented and the RRA specification states no prefix, so recheck the number as issued before recording it.',
    es: 'Forma de advertencia: 9 dígitos que no empiezan con 10, por ejemplo el ilustrativo 200123456. Solo el inicio 10 está documentado y la especificación de la RRA no declara prefijo, así que verifica el número tal como fue emitido antes de registrarlo.',
  },
  {
    code: '000000000 / 999999999',
    en: 'EBM no-TIN placeholder: in EBM invoicing a buyer with no TIN is identified by telephone or nine zeroes, and nine 9s are also used as a placeholder in EBM contexts. Neither is a real TIN, so never record one as a customer TIN.',
    es: 'Relleno EBM de sin TIN: en la facturación EBM un comprador sin TIN se identifica por teléfono o nueve ceros, y nueve 9 también se usan como relleno en contextos EBM. Ninguno es un TIN real, así que nunca registres uno como TIN de un cliente.',
  },
  {
    code: '16 digits',
    en: 'Wrong number: 16 digits looks like a Rwandan national ID, not a TIN. Individuals retrieve their TIN through the RRA Recognize or Search TIN service using that national ID or a passport; the national ID itself is not the TIN.',
    es: 'Número equivocado: 16 dígitos parece una cédula nacional de Ruanda, no un TIN. Las personas recuperan su TIN con el servicio Recognize o Search TIN de la RRA usando esa cédula o un pasaporte; la cédula en sí no es el TIN.',
  },
  {
    code: '123456789',
    en: 'Wrong example: this sequential pattern looks illustrative or made up, so it is flagged as a warning. A repeated digit such as 111111111 is an invalid placeholder. Letters are invalid too: the TIN is digits only.',
    es: 'Ejemplo incorrecto: este patrón secuencial parece ilustrativo o inventado, así que se marca como advertencia. Un dígito repetido como 111111111 es un relleno inválido. Las letras también son inválidas: el TIN es solo dígitos.',
  },
];

export const SAMPLE_RW_NUMBERS = [
  { kind: 'tin', value: '100123456' },
  { kind: 'rraGuide', value: '100005050' },
  { kind: 'branch', value: '100123456-00' },
  { kind: 'unusual', value: '200123456' },
  { kind: 'sequential', value: '123456789' },
  { kind: 'ebmZero', value: '000000000' },
  { kind: 'ebmNine', value: '999999999' },
  { kind: 'placeholder', value: '111111111' },
];

const MSG = {
  en: {
    empty: 'Enter a Rwanda RRA TIN, for example the illustrative made-up 100123456 (exactly 9 digits starting with 10). A TIN with an EBM branch code, such as 100123456-00, is also decoded.',
    badChars:
      'This entry contains characters an RRA TIN never uses. The TIN is exactly 9 digits, with no letters and no country prefix.',
    badLetters:
      'Letters are not part of an RRA TIN, which is exactly 9 digits with no country prefix. The EBM branch ID bhfId that travels with it is also digits only.',
    badLength:
      'This has {n} digits after spaces, hyphens and dots are removed. The RRA TIN is exactly 9 digits, so this is {dir}. An 11-digit entry is decoded as a 9-digit TIN plus a 2-digit branch code, and neither a shorter nor a longer entry is a TIN.',
    tooShort: 'too short',
    tooLong: 'too long',
    nationalId:
      'This has 16 digits, which looks like a Rwandan national ID, not a TIN. The RRA TIN is exactly 9 digits. Individuals retrieve their TIN through the RRA Recognize or Search TIN service using the 16-digit national ID or a passport at etax.rra.gov.rw or rra.gov.rw; the national ID itself is not the TIN.',
    placeholder:
      'This is a placeholder pattern (all digits the same), not a real number. Recheck the number as issued.',
    ebmPlaceholder:
      'This is the EBM no-TIN placeholder, not a real TIN. In EBM invoicing a buyer with no TIN is identified by telephone number or nine zeroes (000000000), and nine 9s (999999999) are also used as a placeholder in EBM contexts. Never record this as a customer TIN; ask for the actual 9-digit TIN or use the telephone identification the EBM rules allow.',
    sequential:
      'This 9-digit pattern is sequential, so it looks illustrative or made up rather than issued. Treat it as a warning, not a valid TIN, and recheck the number as issued by the RRA.',
    unusual:
      'This has 9 digits, but it starts with {prefix}, not 10. Only the 10 start is documented for an RRA TIN, for example 100005050 in the RRA EBM 2.1 user guide, while the RRA specification itself states no prefix. It is not treated as hard-invalid, but recheck the number as issued before recording it.',
    branchNote:
      'Branch ID bhfId {branch} decoded separately: {branchMeaning}. The branch code is used with the TIN in EBM/VSDC but is not part of the TIN, so the verdict rests on the main 9 digits.',
    branchHead: '00 means the head office',
    branchOffice: '{branch} means a branch (01 and above)',
    recheck: 'Recheck the number as issued, and use only etax.rra.gov.rw or rra.gov.rw for official services.',
    shapeNote:
      'Exactly 9 digits starting with 10, the documented RRA TIN shape. The RRA VSDC/EBM specifications define the TIN field as 9 characters, and no check digit has been published for this number, so this pass is about shape only.',
    note:
      'Well formed only: a pass proves the number has the right shape, never that it was issued, that it is registered or active, or that it belongs to the person presenting it. There is no published check digit to verify against, and there is no public search by TIN to confirm another taxpayer. One TIN per taxpayer covers individuals and businesses in the same format, the VAT number of a VAT-registered taxpayer is the TIN, and a business TIN also appears as the company code on the RDB registration certificate. Individuals retrieve their own TIN through the RRA Recognize or Search TIN service by 16-digit national ID or passport. Official services are at etax.rra.gov.rw and rra.gov.rw, and the EBM support call centre is 3004.',
    kindLabels: {
      tin: 'RRA TIN (9 digits)',
      'tin-unusual-prefix': 'TIN-shaped number, unusual start (9 digits)',
      'ebm-placeholder': 'EBM no-TIN placeholder (not a real TIN)',
    },
    meanings: {
      tin: 'Starts with 10: the documented RRA TIN start. The remaining 7 digits complete the 9-digit TIN.',
      'tin-unusual-prefix': 'Starts with {prefix}: not documented. Only the 10 start is documented for an RRA TIN.',
      'ebm-placeholder': 'Nine identical placeholder digits used in EBM invoicing for a buyer with no TIN. Not issued to any taxpayer.',
    },
    holders: {
      tin: 'Individual or business (same format)',
      'tin-unusual-prefix': 'Unusual, recheck as issued',
      'ebm-placeholder': 'No taxpayer (EBM placeholder)',
    },
  },
  es: {
    empty: 'Escribe un TIN de la RRA de Ruanda, por ejemplo el ilustrativo inventado 100123456 (exactamente 9 dígitos que empiezan con 10). Un TIN con código de sucursal EBM, como 100123456-00, también se decodifica.',
    badChars:
      'Esta entrada contiene caracteres que un TIN de la RRA nunca usa. El TIN tiene exactamente 9 dígitos, sin letras y sin prefijo de país.',
    badLetters:
      'Las letras no forman parte de un TIN de la RRA, que tiene exactamente 9 dígitos sin prefijo de país. El ID de sucursal EBM bhfId que lo acompaña también es solo dígitos.',
    badLength:
      'Esto tiene {n} dígitos después de quitar espacios, guiones y puntos. El TIN de la RRA tiene exactamente 9 dígitos, así que esto es {dir}. Una entrada de 11 dígitos se decodifica como un TIN de 9 dígitos más un código de sucursal de 2 dígitos, y ni una entrada más corta ni una más larga es un TIN.',
    tooShort: 'demasiado corto',
    tooLong: 'demasiado largo',
    nationalId:
      'Esto tiene 16 dígitos, lo que parece una cédula nacional de Ruanda, no un TIN. El TIN de la RRA tiene exactamente 9 dígitos. Las personas recuperan su TIN con el servicio Recognize o Search TIN de la RRA usando la cédula nacional de 16 dígitos o un pasaporte en etax.rra.gov.rw o rra.gov.rw; la cédula en sí no es el TIN.',
    placeholder:
      'Este es un patrón de relleno (todos los dígitos iguales), no un número real. Verifica el número tal como fue emitido.',
    ebmPlaceholder:
      'Este es el relleno EBM de sin TIN, no un TIN real. En la facturación EBM un comprador sin TIN se identifica por número de teléfono o nueve ceros (000000000), y nueve 9 (999999999) también se usan como relleno en contextos EBM. Nunca lo registres como TIN de un cliente; pide el TIN real de 9 dígitos o usa la identificación por teléfono que permiten las reglas EBM.',
    sequential:
      'Este patrón de 9 dígitos es secuencial, así que parece ilustrativo o inventado en vez de emitido. Trátalo como una advertencia, no como un TIN válido, y verifica el número tal como fue emitido por la RRA.',
    unusual:
      'Esto tiene 9 dígitos, pero empieza con {prefix}, no con 10. Solo el inicio 10 está documentado para un TIN de la RRA, por ejemplo 100005050 en la guía de usuario EBM 2.1 de la RRA, mientras la especificación de la RRA no declara prefijo. No se trata como totalmente inválido, pero verifica el número tal como fue emitido antes de registrarlo.',
    branchNote:
      'ID de sucursal bhfId {branch} decodificado por separado: {branchMeaning}. El código de sucursal se usa con el TIN en EBM/VSDC pero no es parte del TIN, así que el veredicto depende de los 9 dígitos principales.',
    branchHead: '00 significa la oficina principal',
    branchOffice: '{branch} significa una sucursal (01 y más)',
    recheck: 'Verifica el número tal como fue emitido, y usa solo etax.rra.gov.rw o rra.gov.rw para servicios oficiales.',
    shapeNote:
      'Exactamente 9 dígitos que empiezan con 10, la forma documentada del TIN de la RRA. Las especificaciones VSDC/EBM de la RRA definen el campo TIN como 9 caracteres, y no se ha publicado dígito de control para este número, así que este aprobado es solo sobre la forma.',
    note:
      'Solo buena formación: un aprobado prueba que el número tiene la forma correcta, nunca que haya sido emitido, que esté registrado o activo, o que pertenezca a la persona que lo presenta. No hay dígito de control publicado contra el que verificar, y no hay búsqueda pública por TIN para confirmar a otro contribuyente. Un TIN por contribuyente cubre personas y empresas en el mismo formato, el número de IVA de un contribuyente registrado es el TIN, y el TIN de una empresa también aparece como código de empresa en el certificado de registro RDB. Las personas recuperan su propio TIN con el servicio Recognize o Search TIN de la RRA usando su cédula nacional de 16 dígitos o pasaporte. Los servicios oficiales están en etax.rra.gov.rw y rra.gov.rw, y el centro de llamadas de soporte EBM es 3004.',
    kindLabels: {
      tin: 'TIN de la RRA (9 dígitos)',
      'tin-unusual-prefix': 'Número con forma de TIN, inicio inusual (9 dígitos)',
      'ebm-placeholder': 'Relleno EBM de sin TIN (no es un TIN real)',
    },
    meanings: {
      tin: 'Empieza con 10: el inicio documentado del TIN de la RRA. Los 7 dígitos restantes completan el TIN de 9 dígitos.',
      'tin-unusual-prefix': 'Empieza con {prefix}: no documentado. Solo el inicio 10 está documentado para un TIN de la RRA.',
      'ebm-placeholder': 'Nueve dígitos de relleno idénticos usados en facturación EBM para un comprador sin TIN. No emitido a ningún contribuyente.',
    },
    holders: {
      tin: 'Persona o empresa (mismo formato)',
      'tin-unusual-prefix': 'Inusual, verifica tal como fue emitido',
      'ebm-placeholder': 'Sin contribuyente (relleno EBM)',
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
    branchId: null,
    branchMeaning: null,
    branchForm: null,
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

function fieldsFor(digits, kind, m, lang, branchId) {
  const serial = digits.slice(2);
  return {
    kind,
    kindLabel: m.kindLabels[kind],
    typeLabel: RW_TYPES[kind][lang] || RW_TYPES[kind].en,
    prefix: digits.slice(0, 2),
    prefixMeaning: fill(m.meanings[kind], { prefix: digits.slice(0, 2) }),
    holderType: m.holders[kind],
    serial,
    serialLength: serial.length,
    digitCount: digits.length,
    branchId: branchId || null,
    branchMeaning: branchId
      ? branchId === '00'
        ? m.branchHead
        : fill(m.branchOffice, { branch: branchId })
      : null,
    branchForm: branchId ? digits + '-' + branchId : null,
    canonical: digits,
    formatted: grouped(digits),
    compact: digits,
  };
}

function branchNote(m, branchId) {
  if (!branchId) return null;
  return fill(m.branchNote, {
    branch: branchId,
    branchMeaning: branchId === '00' ? m.branchHead : fill(m.branchOffice, { branch: branchId }),
  });
}

/* Validate a Rwanda RRA TIN entry. The format is exactly
   9 digits (spaces, hyphens and dots stripped) starting
   with 10 in every documented example, with no published
   check digit, so a pass is shape only. An optional EBM
   branch code is decoded separately, either as a hyphen
   plus 2-digit bhfId after the TIN or as 11 digits in
   total, and the verdict rests on the main 9 digits.
   Warning tiers cover a 9-digit number not starting with
   10, a sequential pattern, and the EBM no-TIN placeholders
   000000000 and 999999999. Other repeated digits are an
   invalid placeholder, 16 digits looks like a national ID,
   and every other structural problem is named. */
export function validateRwTin(input, lang = 'en') {
  const m = MSG[lang] || MSG.en;
  const raw = String(input == null ? '' : input).trim().toUpperCase();
  if (!raw) return invalid('empty', m.empty);
  if (!/^[A-Z0-9 \-/\.]+$/.test(raw)) return invalid('bad-chars', m.badChars);

  const noSpacesDots = raw.replace(/[\s\.]+/g, '');
  if (!noSpacesDots.replace(/[\-/]+/g, '')) return invalid('empty', m.empty);

  if (/[A-Z]/.test(noSpacesDots)) {
    return invalid('bad-letters', m.badLetters + ' ' + m.recheck, {
      compact: noSpacesDots.replace(/[\-/]+/g, ''),
    });
  }

  let digits = noSpacesDots.replace(/[\-/]+/g, '');
  let branchId = null;
  const branchMatch = noSpacesDots.match(/^(\d{9})-(\d{2})$/);
  if (branchMatch) {
    digits = branchMatch[1];
    branchId = branchMatch[2];
  } else if (digits.length === 11) {
    branchId = digits.slice(9);
    digits = digits.slice(0, 9);
  }
  const bNote = branchNote(m, branchId);
  const extraNotes = bNote ? [bNote] : [];

  if (digits.length === 9 && (digits === '000000000' || digits === '999999999')) {
    return baseResult({
      ...fieldsFor(digits, 'ebm-placeholder', m, lang, branchId),
      status: 'warning',
      valid: false,
      codes: ['ebm-no-tin-placeholder'],
      warnings: [m.ebmPlaceholder],
      notes: [...extraNotes, m.note],
    });
  }

  if (digits.length === 9 && /^(\d)\1+$/.test(digits)) {
    const kind = digits.startsWith('10') ? 'tin' : 'tin-unusual-prefix';
    return invalid('placeholder', m.placeholder, {
      ...fieldsFor(digits, kind, m, lang, branchId),
      status: 'invalid',
      valid: false,
    });
  }

  if (digits.length === 9) {
    const kind = digits.startsWith('10') ? 'tin' : 'tin-unusual-prefix';
    const fields = fieldsFor(digits, kind, m, lang, branchId);
    if (isSequential(digits)) {
      return baseResult({
        ...fields,
        status: 'warning',
        valid: false,
        codes: ['sequential'],
        warnings: [m.sequential],
        notes: [...extraNotes, m.note],
      });
    }
    if (kind === 'tin-unusual-prefix') {
      return baseResult({
        ...fields,
        status: 'warning',
        valid: false,
        codes: ['unusual-prefix'],
        warnings: [fill(m.unusual, { prefix: digits.slice(0, 2) })],
        notes: [...extraNotes, m.note],
      });
    }
    return baseResult({
      ...fields,
      notes: [m.shapeNote, ...extraNotes, m.note],
      status: 'valid',
      valid: true,
    });
  }

  if (!branchId && digits.length === 16) {
    return invalid('national-id', m.nationalId, { compact: digits, digitCount: digits.length });
  }

  const totalDigits = branchId ? digits.length + 2 : digits.length;
  return invalid(
    'bad-length',
    fill(m.badLength, {
      n: totalDigits,
      dir: totalDigits < 9 ? m.tooShort : m.tooLong,
    }) + ' ' + m.recheck,
    { compact: digits, digitCount: totalDigits },
  );
}

/* Parse is the same check: validating already decodes which
   Rwandan number shape was entered. */
export const parseRwTin = validateRwTin;

/* Validate many numbers, one per line, up to 100 lines.
   Returns { rows, validCount, warningCount, invalidCount,
   truncated } where each row is { input, ...validateRwTin }
   (blank lines skipped). */
export function bulkValidateRwTin(text, lang = 'en') {
  const lines = String(text == null ? '' : text)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const truncated = lines.length > 100;
  const rows = lines
    .slice(0, 100)
    .map((line) => ({ input: line, ...validateRwTin(line, lang) }));
  return {
    rows,
    validCount: rows.filter((r) => r.status === 'valid').length,
    warningCount: rows.filter((r) => r.status === 'warning').length,
    invalidCount: rows.filter((r) => r.status === 'invalid').length,
    truncated,
  };
}
