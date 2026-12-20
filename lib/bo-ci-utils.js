/* Pure Bolivia CI (Cedula de Identidad) helpers (no DOM, so
   they run in both browser and node). The CI is issued by
   SEGIP and is built from:
   - A numeric root number (numero raiz), typically 7 to 8
     digits. Here 7 to 8 digits is the normal length, 6 or
     9 to 10 digits is a warning tier (unusual length, check
     against the card, because some onboarding specs accept
     7 to 10), and fewer than 6 or more than 10 is invalid.
   - An optional complemento: a hyphen plus exactly 2
     alphanumeric characters, for example 2601642-1K. It
     exists only when the same root number was assigned to
     more than one person (duplicity or homonymy) and it
     individualizes that root. Most cards have no complemento
     at all. A complemento of "0", a single character, or
     placeholder characters such as 00 or XX is a known
     invoicing error and is rejected here.
   - An optional extension: a 2-letter department-of-issue
     abbreviation (LP La Paz, SC Santa Cruz, CB Cochabamba,
     CH Chuquisaca, OR Oruro, PT Potosi, TJ Tarija, BE Beni,
     PD Pando), written after the number, for example
     "1234567 LP" or attached in the aggregated SEGIP form
     with root, complemento and extension concatenated and
     no separators. An unknown 2-letter extension is invalid
     here, with an explanation.
   - The Cedula de Identidad de Extranjero (CIE) uses the
     prefix "E-" before the root, with an optional
     complemento.
   There is NO public check digit, so this is format and
   structure only: a pass means correctly formed, never that
   the document exists or belongs to someone. The SEGIP
   registry is the real check. No birth date or sex is
   encoded in the number. Spaces and dots are accepted as
   thousand separators, the complemento may be attached
   without a hyphen when that reading is unambiguous, the
   extension may be separated by a space or hyphen or
   attached, and lowercase is accepted. A CI number is
   personal data, so only check one you are entitled to
   handle. */

export const BO_DEPARTMENTS = {
  LP: 'La Paz',
  SC: 'Santa Cruz',
  CB: 'Cochabamba',
  CH: 'Chuquisaca',
  OR: 'Oruro',
  PT: 'Potosí',
  TJ: 'Tarija',
  BE: 'Beni',
  PD: 'Pando',
};

export const BO_FORMATS = [
  {
    code: '1234567',
    en: 'Root number (numero raiz): typically 7 to 8 digits, for example 1234567. A 6-digit or 9 to 10-digit root is flagged as an unusual length to check against the card.',
    es: 'Número raíz: normalmente de 7 a 8 dígitos, por ejemplo 1234567. Una raíz de 6 dígitos o de 9 a 10 dígitos se marca como longitud inusual para revisar contra la tarjeta.',
  },
  {
    code: '2601642-1K',
    en: 'Complemento: a hyphen plus exactly 2 alphanumeric characters. It exists only when the same root was assigned to more than one person, so most cards have none.',
    es: 'Complemento: un guion más exactamente 2 caracteres alfanuméricos. Existe solo cuando la misma raíz se asignó a más de una persona, así que la mayoría de las tarjetas no lo tienen.',
  },
  {
    code: '8472910-1B SC',
    en: 'Extension: a 2-letter department-of-issue abbreviation after the number. SC is Santa Cruz; the others are LP, CB, CH, OR, PT, TJ, BE and PD.',
    es: 'Extensión: una abreviatura de 2 letras del departamento de emisión después del número. SC es Santa Cruz; las demás son LP, CB, CH, OR, PT, TJ, BE y PD.',
  },
  {
    code: 'E-1234567',
    en: 'CIE: the Cedula de Identidad de Extranjero carries the prefix "E-" before the root, with an optional complemento.',
    es: 'CIE: la Cédula de Identidad de Extranjero lleva el prefijo "E-" antes de la raíz, con un complemento opcional.',
  },
  {
    code: '84729101BSC',
    en: 'Aggregated form: root, complemento and extension concatenated with no separators, the way SEGIP codes and invoicing records often store it.',
    es: 'Forma agregada: raíz, complemento y extensión concatenados sin separadores, como suelen guardarlo los códigos del SEGIP y los registros de facturación.',
  },
  {
    code: 'No check digit',
    en: 'There is no public check digit and no birth date or sex encoded in the number, so this tool checks format and structure only.',
    es: 'No hay dígito verificador público ni fecha de nacimiento o sexo codificados en el número, así que esta herramienta comprueba solo formato y estructura.',
  },
];

export const SAMPLE_BO_CIS = [
  { kind: 'plain', value: '1234567' },
  { kind: 'complemento', value: '2601642-1K' },
  { kind: 'extension', value: '8472910-1B SC' },
  { kind: 'cie', value: 'E-1234567' },
];

const MSG = {
  en: {
    empty: 'Enter a Bolivia CI number, for example 1234567 or 2601642-1K.',
    badChars:
      'This entry contains characters a Bolivia CI never uses. Use digits for the root number, an optional hyphen plus a 2-character complemento such as 2601642-1K, and an optional 2-letter department extension such as LP or SC.',
    badFormat:
      'This does not parse as a Bolivia CI. The shape is a numeric root number, an optional complemento after a hyphen (exactly 2 alphanumeric characters, for example 2601642-1K), and an optional 2-letter department extension (LP, SC, CB, CH, OR, PT, TJ, BE or PD). Recheck the number as printed.',
    badLength:
      'The root number here has {n} digits. A Bolivia CI root is typically 7 to 8 digits, so fewer than 6 or more than 10 digits cannot be a root number. Recheck the number as printed; if a complemento or extension is attached, separate it with a hyphen or a space.',
    unusualLength:
      'The root number here has {n} digits, an unusual length: a Bolivia CI root is typically 7 to 8 digits, although some onboarding specs accept up to 10. Check this against the printed card before trusting it.',
    leadingZero:
      'The root number starts with 0, which is unusual for a Bolivia CI root number. Check this against the printed card.',
    placeholder:
      'This root number is a placeholder pattern (all digits the same), not a real CI number. Recheck the number as printed.',
    complementoLength:
      'The complemento here is "{comp}", but a complemento is exactly 2 alphanumeric characters after the hyphen, for example 2601642-1K. A complemento of "0" or a single character is a known invoicing error. If the card shows no complemento, leave it out entirely, because most cards have none.',
    complementoPlaceholder:
      'The complemento here is "{comp}", a placeholder rather than a real complemento. A real complemento is 2 alphanumeric characters such as 1K or 1B, and it exists only when the same root number was assigned to more than one person. If the card shows no complemento, leave it out entirely.',
    unknownExtension:
      'The extension here is "{ext}", which is not a Bolivian department abbreviation. The nine valid extensions are LP (La Paz), SC (Santa Cruz), CB (Cochabamba), CH (Chuquisaca), OR (Oruro), PT (Potosi), TJ (Tarija), BE (Beni) and PD (Pando). If those letters were meant as a complemento, write them after a hyphen instead.',
    extensionFormat:
      'The extension here is "{ext}", but an extension is exactly 2 letters, one of LP, SC, CB, CH, OR, PT, TJ, BE or PD. Recheck the number as printed.',
    note:
      'Format and structure only: there is no public check digit, so a pass means correctly formed, never that the document exists or belongs to someone. The SEGIP registry is the real check.',
    kindCi: 'Cedula de Identidad (CI)',
    kindCie: 'Cedula de Identidad de Extranjero (CIE)',
    complementoPresent:
      'Present: this root number was assigned to more than one person (duplicity or homonymy), and the complemento individualizes it. Keep it in every record, because the root alone does not identify one holder.',
    complementoAbsent:
      'Absent: most cards have no complemento. It is added only when the same root number was assigned to more than one person.',
    extensionAbsent: 'No department extension shown.',
  },
  es: {
    empty: 'Escribe un número de CI de Bolivia, por ejemplo 1234567 o 2601642-1K.',
    badChars:
      'Esta entrada contiene caracteres que una CI de Bolivia nunca usa. Usa dígitos para el número raíz, un guion opcional más un complemento de 2 caracteres como 2601642-1K, y una extensión opcional de departamento de 2 letras como LP o SC.',
    badFormat:
      'Esto no se interpreta como una CI de Bolivia. La forma es un número raíz numérico, un complemento opcional después de un guion (exactamente 2 caracteres alfanuméricos, por ejemplo 2601642-1K) y una extensión opcional de departamento de 2 letras (LP, SC, CB, CH, OR, PT, TJ, BE o PD). Verifica el número tal como está impreso.',
    badLength:
      'El número raíz aquí tiene {n} dígitos. La raíz de una CI de Bolivia tiene normalmente de 7 a 8 dígitos, así que menos de 6 o más de 10 dígitos no pueden ser un número raíz. Verifica el número tal como está impreso; si hay un complemento o una extensión pegados, sepáralos con un guion o un espacio.',
    unusualLength:
      'El número raíz aquí tiene {n} dígitos, una longitud inusual: la raíz de una CI de Bolivia tiene normalmente de 7 a 8 dígitos, aunque algunas especificaciones de registro aceptan hasta 10. Revisa esto contra la tarjeta impresa antes de confiar.',
    leadingZero:
      'El número raíz empieza con 0, algo inusual para la raíz de una CI de Bolivia. Revisa esto contra la tarjeta impresa.',
    placeholder:
      'Este número raíz es un patrón de relleno (todos los dígitos iguales), no un número de CI real. Verifica el número tal como está impreso.',
    complementoLength:
      'El complemento aquí es "{comp}", pero un complemento tiene exactamente 2 caracteres alfanuméricos después del guion, por ejemplo 2601642-1K. Un complemento "0" o de un solo carácter es un error de facturación conocido. Si la tarjeta no muestra complemento, déjalo fuera por completo, porque la mayoría de las tarjetas no lo tienen.',
    complementoPlaceholder:
      'El complemento aquí es "{comp}", un relleno y no un complemento real. Un complemento real tiene 2 caracteres alfanuméricos como 1K o 1B, y existe solo cuando el mismo número raíz se asignó a más de una persona. Si la tarjeta no muestra complemento, déjalo fuera por completo.',
    unknownExtension:
      'La extensión aquí es "{ext}", que no es una abreviatura de departamento boliviano. Las nueve extensiones válidas son LP (La Paz), SC (Santa Cruz), CB (Cochabamba), CH (Chuquisaca), OR (Oruro), PT (Potosí), TJ (Tarija), BE (Beni) y PD (Pando). Si esas letras eran un complemento, escríbelas después de un guion.',
    extensionFormat:
      'La extensión aquí es "{ext}", pero una extensión tiene exactamente 2 letras, una de LP, SC, CB, CH, OR, PT, TJ, BE o PD. Verifica el número tal como está impreso.',
    note:
      'Solo formato y estructura: no hay dígito verificador público, así que un aprobado significa bien formado, nunca que el documento exista ni que pertenezca a alguien. El registro del SEGIP es la comprobación real.',
    kindCi: 'Cédula de Identidad (CI)',
    kindCie: 'Cédula de Identidad de Extranjero (CIE)',
    complementoPresent:
      'Presente: este número raíz se asignó a más de una persona (duplicidad u homonimia) y el complemento lo individualiza. Consérvalo en cada registro, porque la raíz sola no identifica a un titular.',
    complementoAbsent:
      'Ausente: la mayoría de las tarjetas no tienen complemento. Se agrega solo cuando el mismo número raíz se asignó a más de una persona.',
    extensionAbsent: 'Sin extensión de departamento.',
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
    root: null,
    rootLength: null,
    complemento: null,
    hasComplemento: false,
    complementoMeaning: null,
    extension: null,
    department: null,
    canonical: null,
    formatted: null,
    aggregated: null,
    invoicingForm: null,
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

/* Parse the main segment (before any hyphen). Returns
   { root, complemento, extension } with any of the optional
   parts possibly null, or null when the segment does not
   parse. Attached complemento is accepted only in the
   digit-plus-letter shape (26016421K), and attached
   extension only as 2 trailing letters (1234567LP or the
   aggregated 84729101BSC), so the reading stays
   unambiguous. A single trailing letter is returned as a
   one-character complemento candidate so the caller can
   explain that specific error. */
function parseMainSegment(segment) {
  const tokens = segment.split(' ').filter(Boolean);
  if (!tokens.length) return null;
  let complemento = null;
  let extension = null;

  if (tokens.length > 1) {
    const last = tokens[tokens.length - 1];
    if (/^[A-Z]{2}$/.test(last)) {
      extension = last;
      tokens.pop();
    }
    if (tokens.length > 1) {
      const tail = tokens[tokens.length - 1];
      if (/^\d[A-Z]$/.test(tail) || /^[A-Z0-9]{2}$/.test(tail) && /[A-Z]/.test(tail)) {
        complemento = tail;
        tokens.pop();
      }
    }
    const joined = tokens.join('');
    if (/^\d+$/.test(joined)) return { root: joined, complemento, extension };
    if (complemento || extension) return null;
    return parseMainSegment(joined);
  }

  const s = tokens[0];
  if (/^\d+$/.test(s)) return { root: s, complemento, extension };
  /* Attached parts: prefer a 7 or 8 digit root, and prefer a
     full 2-character complemento or extension over a single
     trailing letter, so 26016421K reads as root 2601642 plus
     complemento 1K and never as an 8-digit root plus "K". */
  const fullShape = (rootLen) => {
    const root = s.slice(0, rootLen);
    const rest = s.slice(rootLen);
    if (!/^\d+$/.test(root) || !rest) return null;
    const match = rest.match(/^(\d[A-Z])([A-Z]{2})$/);
    if (match) return { root, complemento: match[1], extension: match[2] };
    if (/^\d[A-Z]$/.test(rest)) return { root, complemento: rest, extension };
    if (/^[A-Z]{2}$/.test(rest)) return { root, complemento, extension: rest };
    return null;
  };
  const singleShape = (rootLen) => {
    const root = s.slice(0, rootLen);
    const rest = s.slice(rootLen);
    if (/^\d+$/.test(root) && /^[A-Z]$/.test(rest)) {
      return { root, complemento: rest, extension };
    }
    return null;
  };
  for (const shape of [fullShape, singleShape]) {
    for (const rootLen of [8, 7]) {
      const parsed = shape(rootLen);
      if (parsed) return parsed;
    }
  }
  for (const shape of [fullShape, singleShape]) {
    for (const rootLen of [6, 9, 10, 5, 4, 11, 12]) {
      const parsed = shape(rootLen);
      if (parsed) return parsed;
    }
  }
  return null;
}

/* Validate a Bolivia CI or CIE number. Root 7 to 8 digits
   is the normal length, 6 or 9 to 10 digits warns as an
   unusual length, and fewer than 6 or more than 10 is
   invalid. The complemento, when present, must be exactly
   2 alphanumeric characters and not a placeholder such as
   00 or XX; "0" and single characters are rejected. The
   extension, when present, must be one of the nine
   department abbreviations. There is no public check digit,
   so valid means correctly formed only. */
export function validateBoCi(input, lang = 'en') {
  const m = MSG[lang] || MSG.en;
  const raw = String(input == null ? '' : input).trim().toUpperCase();
  if (!raw) return invalid('empty', m.empty);
  if (!/^[A-Z0-9 .\-]+$/.test(raw)) return invalid('bad-chars', m.badChars);

  let kind = 'ci';
  let text = raw.replace(/\./g, '').replace(/\s+/g, ' ').trim();
  const cieMatch = text.match(/^E\s*-\s*(.+)$/) || text.match(/^E(?=\d)(.+)$/);
  if (cieMatch) {
    kind = 'cie';
    text = cieMatch[1].trim();
  }
  if (!text) return invalid('empty', m.empty);

  const parts = text.split('-').map((part) => part.trim());
  if (parts.length > 3 || parts.some((part) => !part)) {
    return invalid('bad-format', m.badFormat);
  }

  const main = parseMainSegment(parts[0]);
  if (!main) return invalid('bad-format', m.badFormat);
  let { root, complemento, extension } = main;

  if (parts.length >= 2) {
    const seg = parts[1];
    const segTokens = seg.split(' ').filter(Boolean);
    let segComplemento = null;
    let segExtension = null;
    let match = seg.match(/^([A-Z0-9]{2})\s+([A-Z]{2})$/);
    if (match) {
      segComplemento = match[1];
      segExtension = match[2];
    } else if ((match = seg.match(/^([A-Z0-9]{2})([A-Z]{2})$/)) && /\d/.test(match[1])) {
      segComplemento = match[1];
      segExtension = match[2];
    } else if (/^[A-Z]{2}$/.test(seg) && BO_DEPARTMENTS[seg] && parts.length === 2 && !complemento) {
      segExtension = seg;
    } else if (segTokens.length === 1 && /^[A-Z0-9]+$/.test(seg)) {
      segComplemento = seg;
    } else {
      return invalid('bad-format', m.badFormat);
    }
    if (segComplemento) {
      if (complemento) return invalid('bad-format', m.badFormat);
      complemento = segComplemento;
    }
    if (segExtension) {
      if (extension) return invalid('bad-format', m.badFormat);
      extension = segExtension;
    }
  }

  if (parts.length === 3) {
    const seg = parts[2].replace(/ /g, '');
    if (extension) return invalid('bad-format', m.badFormat);
    extension = seg;
  }

  const kindLabel = kind === 'cie' ? m.kindCie : m.kindCi;
  const department = extension && BO_DEPARTMENTS[extension] ? BO_DEPARTMENTS[extension] : null;
  const canonical =
    (kind === 'cie' ? 'E-' : '') +
    root +
    (complemento ? '-' + complemento : '') +
    (extension ? ' ' + extension : '');
  const aggregated =
    (kind === 'cie' ? 'E' : '') + root + (complemento || '') + (extension || '');
  const fields = {
    kind,
    kindLabel,
    root,
    rootLength: root.length,
    complemento: complemento || null,
    hasComplemento: Boolean(complemento),
    complementoMeaning: complemento ? m.complementoPresent : m.complementoAbsent,
    extension: extension || null,
    department,
    canonical,
    formatted: canonical,
    aggregated,
    invoicingForm: root + (complemento || ''),
    notes: [m.note],
  };

  if (root.length < 6 || root.length > 10) {
    return baseResult({
      ...fields,
      status: 'invalid',
      codes: ['bad-length'],
      errorCode: 'bad-length',
      error: fill(m.badLength, { n: root.length }),
    });
  }
  if (/^(\d)\1+$/.test(root)) {
    return baseResult({
      ...fields,
      status: 'invalid',
      codes: ['placeholder'],
      errorCode: 'placeholder',
      error: m.placeholder,
    });
  }
  if (complemento) {
    if (complemento.length !== 2) {
      return baseResult({
        ...fields,
        status: 'invalid',
        codes: ['complemento-length'],
        errorCode: 'complemento-length',
        error: fill(m.complementoLength, { comp: complemento }),
      });
    }
    if (complemento === '00' || complemento === 'XX') {
      return baseResult({
        ...fields,
        status: 'invalid',
        codes: ['complemento-placeholder'],
        errorCode: 'complemento-placeholder',
        error: fill(m.complementoPlaceholder, { comp: complemento }),
      });
    }
  }
  if (extension) {
    if (!/^[A-Z]{2}$/.test(extension)) {
      return baseResult({
        ...fields,
        status: 'invalid',
        codes: ['extension-format'],
        errorCode: 'extension-format',
        error: fill(m.extensionFormat, { ext: extension }),
      });
    }
    if (!department) {
      return baseResult({
        ...fields,
        status: 'invalid',
        codes: ['unknown-extension'],
        errorCode: 'unknown-extension',
        error: fill(m.unknownExtension, { ext: extension }),
      });
    }
  }

  const warnings = [];
  const codes = [];
  if (root.length === 6 || root.length >= 9) {
    warnings.push(fill(m.unusualLength, { n: root.length }));
    codes.push('unusual-length');
  }
  if (root.startsWith('0')) {
    warnings.push(m.leadingZero);
    codes.push('leading-zero');
  }

  const status = warnings.length ? 'warning' : 'valid';
  return baseResult({
    ...fields,
    warnings,
    codes,
    status,
    valid: status === 'valid',
  });
}

/* Parse is the same check: validating already decodes the
   root, complemento, extension and document type. */
export const parseBoCi = validateBoCi;

/* Validate many numbers, one per line, up to 100 lines.
   Returns { rows, validCount, warningCount, invalidCount,
   truncated } where each row is { input, ...validateBoCi }
   (blank lines skipped). */
export function bulkValidateBoCi(text, lang = 'en') {
  const lines = String(text == null ? '' : text)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const truncated = lines.length > 100;
  const rows = lines
    .slice(0, 100)
    .map((line) => ({ input: line, ...validateBoCi(line, lang) }));
  return {
    rows,
    validCount: rows.filter((r) => r.status === 'valid').length,
    warningCount: rows.filter((r) => r.status === 'warning').length,
    invalidCount: rows.filter((r) => r.status === 'invalid').length,
    truncated,
  };
}
