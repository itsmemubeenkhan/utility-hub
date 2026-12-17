/* Pure El Salvador DUI and NIT helpers (no DOM, so they run in
   both browser and node). The type is auto-detected from the
   cleaned digit count. Hyphens, spaces or dots are accepted as
   separators; letters or any other characters are rejected.
   - DUI (Documento Unico de Identidad): issued by the RNPN to
     citizens aged 18 and over. 9 digits printed as 8 digits, a
     hyphen, and a check digit, for example 01234567-8.
   - DUI check digit: the base 8 digits are weighted 9, 8, 7, 6,
     5, 4, 3, 2 from left to right, and the check digit is
     (10 - (weightedSum % 10)) % 10. For 01234567 the weighted
     sum is 112, so the check digit is 8. This algorithm is
     community-documented and verified against known-valid
     DUIs; it is NOT reproduced from an official government
     specification, and this tool says so honestly.
   - An 8-digit entry is a DUI base with the check digit
     missing: it gets a warning verdict and the completed DUI.
   - NIT (Numero de Identificacion Tributaria): for Salvadoran
     adults the DUI number itself is the NIT (9 digits).
     Companies, foreigners and minors have a 14-digit NIT,
     commonly printed NNNN-NNNNNN-NNN-N, for example
     0614-010190-101-1. The DGII DTE schema pattern is
     ^([0-9]{14}|[0-9]{9})$. The DGII does not publish the NIT
     check digit calculation (it is treated as confidential),
     so a 14-digit NIT here is FORMAT ONLY.
   A pass never proves that a number exists, is active, or
   belongs to a holder: only RNPN records (DUI) or Ministerio
   de Hacienda / DGII records (NIT) confirm that. These numbers
   are personal data, so only check one you are entitled to
   handle. */

export const SV_DUI_WEIGHTS = [9, 8, 7, 6, 5, 4, 3, 2];

export const SV_FORMATS = [
  {
    code: '01234567-8',
    en: 'DUI: 9 digits, 8-digit base, hyphen, check digit (also the NIT for a Salvadoran adult)',
    es: 'DUI: 9 dígitos, base de 8 dígitos, guion y dígito verificador (también es el NIT de un adulto salvadoreño)',
  },
  {
    code: '87654321',
    en: 'DUI base: 8 digits with the check digit missing, completed here with a warning (87654321-0)',
    es: 'Base de DUI: 8 dígitos sin el dígito verificador, se completa aquí con una advertencia (87654321-0)',
  },
  {
    code: '0614-010190-101-1',
    en: 'NIT: 14 digits for companies, foreigners and minors, printed NNNN-NNNNNN-NNN-N, format check only',
    es: 'NIT: 14 dígitos para empresas, extranjeros y menores, impreso NNNN-NNNNNN-NNN-N, solo comprobación de formato',
  },
  {
    code: '9 8 7 6 5 4 3 2',
    en: 'DUI weights: the base digits are weighted 9 down to 2 from left to right; check = (10 - (weighted sum % 10)) % 10',
    es: 'Pesos del DUI: los dígitos de la base se ponderan de 9 a 2 de izquierda a derecha; verificador = (10 - (suma ponderada % 10)) % 10',
  },
];

export const SAMPLE_SV_DUIS = [
  { kind: 'dui', value: '01234567-8' },
  { kind: 'dui', value: '12345678-4' },
  { kind: 'nit', value: '0614-010190-101-1' },
  { kind: 'dui-base', value: '87654321' },
];

export const SAMPLE_WARNING_SV_DUI = '87654321';

const MSG = {
  en: {
    empty: 'Enter an El Salvador DUI, for example 01234567-8, or a 14-digit NIT like 0614-010190-101-1.',
    letters:
      'This entry contains letters or other characters. El Salvador DUI and NIT numbers are digits only, with hyphens, spaces or dots as separators, for example 01234567-8.',
    badLength:
      'This has {n} digits. An El Salvador DUI is 9 digits (8-digit base plus check digit, for example 01234567-8), an 8-digit entry is read as a DUI base missing its check digit, and a company, foreigner or minor NIT is 14 digits (for example 0614-010190-101-1). Recheck the number as printed.',
    placeholder:
      'This is a placeholder pattern (all digits the same, or all zeros), not a real DUI or NIT. Recheck the number as printed.',
    wrongCheck:
      'The check digit does not match: for base {base} the weighted sum is {sum}, so the check digit should be {expected} and the DUI would read {canonical}. Recheck every digit against the printed DUI.',
    missingCheck:
      'This is only the 8-digit DUI base, with the check digit missing. The weighted sum is {sum}, so the check digit is {expected} and the completed DUI is {canonical}. Confirm the last digit against the printed DUI before relying on it.',
    duiNote:
      'For a Salvadoran adult, this 9-digit DUI number is also the NIT (Numero de Identificacion Tributaria).',
    nitNote:
      'Format check only: the DGII does not publish the 14-digit NIT check digit calculation (it is treated as confidential), so no check digit was verified here.',
    kindDui: 'DUI (Documento Unico de Identidad)',
    kindNit: 'NIT (Numero de Identificacion Tributaria, 14 digits)',
  },
  es: {
    empty: 'Escribe un DUI de El Salvador, por ejemplo 01234567-8, o un NIT de 14 dígitos como 0614-010190-101-1.',
    letters:
      'Esta entrada contiene letras u otros caracteres. Los números de DUI y NIT de El Salvador son solo dígitos, con guiones, espacios o puntos como separadores, por ejemplo 01234567-8.',
    badLength:
      'Esto tiene {n} dígitos. Un DUI de El Salvador tiene 9 dígitos (base de 8 dígitos más dígito verificador, por ejemplo 01234567-8), una entrada de 8 dígitos se lee como base de DUI sin su dígito verificador, y el NIT de una empresa, un extranjero o un menor tiene 14 dígitos (por ejemplo 0614-010190-101-1). Verifica el número tal como está impreso.',
    placeholder:
      'Esto es un patrón de relleno (todos los dígitos iguales, o todos ceros), no un DUI ni un NIT real. Verifica el número tal como está impreso.',
    wrongCheck:
      'El dígito verificador no coincide: para la base {base} la suma ponderada es {sum}, así que el dígito verificador debería ser {expected} y el DUI se leería {canonical}. Verifica cada dígito contra el DUI impreso.',
    missingCheck:
      'Esto es solo la base de 8 dígitos del DUI, sin el dígito verificador. La suma ponderada es {sum}, así que el dígito verificador es {expected} y el DUI completo es {canonical}. Confirma el último dígito contra el DUI impreso antes de confiar en él.',
    duiNote:
      'Para un adulto salvadoreño, este número de DUI de 9 dígitos también es el NIT (Número de Identificación Tributaria).',
    nitNote:
      'Solo comprobación de formato: la DGII no publica el cálculo del dígito verificador del NIT de 14 dígitos (se trata como confidencial), así que aquí no se verificó ningún dígito verificador.',
    kindDui: 'DUI (Documento Único de Identidad)',
    kindNit: 'NIT (Número de Identificación Tributaria, 14 dígitos)',
  },
};

function fill(template, vars) {
  let out = template;
  for (const key of Object.keys(vars)) out = out.split('{' + key + '}').join(String(vars[key]));
  return out;
}

/* Weighted sum of an 8-digit DUI base: digits weighted 9 down
   to 2 from left to right. Returns null for anything else. */
export function svDuiWeightedSum(base) {
  const text = String(base == null ? '' : base);
  if (!/^\d{8}$/.test(text)) return null;
  let sum = 0;
  for (let i = 0; i < 8; i += 1) sum += Number(text[i]) * SV_DUI_WEIGHTS[i];
  return sum;
}

/* Check digit for an 8-digit DUI base:
   (10 - (weightedSum % 10)) % 10. Community-documented and
   verified against known-valid DUIs, not reproduced from an
   official government specification. */
export function svDuiCheckDigit(base) {
  const sum = svDuiWeightedSum(base);
  if (sum === null) return null;
  return (10 - (sum % 10)) % 10;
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
    base: null,
    checkDigit: null,
    expectedCheckDigit: null,
    weightedSum: null,
    warnings: [],
    notes: [],
    codes: [code],
    errorCode: code,
    error,
    ...extra,
  };
}

/* Validate an El Salvador DUI or NIT. The type is auto-detected
   from the cleaned digit count (9 DUI with check digit
   verified, 8 DUI base completed with a warning, 14 NIT format
   only); hyphens, spaces or dots are accepted as separators
   and letters or any other characters are rejected.
   Placeholder patterns (all digits the same, or all zeros)
   are invalid. Verdict tiers
   in status: 'valid', 'warning' (8-digit base, check digit was
   missing), 'invalid'. valid is true only for status 'valid'.
   The DUI check digit algorithm is community-documented and
   verified against known-valid DUIs, not reproduced from an
   official government specification, and the DGII does not
   publish the 14-digit NIT check digit calculation, so that
   check is format only. A pass never proves that a number
   exists, is active, or belongs to a holder: only RNPN records
   (DUI) or Ministerio de Hacienda / DGII records (NIT)
   confirm that. */
export function validateSvDui(input, lang = 'en') {
  const m = MSG[lang] || MSG.en;
  const text = String(input == null ? '' : input).trim();
  if (!text) return invalid('empty', m.empty);
  if (!/^[\d\s.\-]+$/.test(text)) return invalid('letters', m.letters);

  const digits = text.replace(/[\s.\-]/g, '');
  if (!digits) return invalid('empty', m.empty);

  if (digits.length === 8 || digits.length === 9 || digits.length === 14) {
    if (/^(\d)\1+$/.test(digits)) return invalid('placeholder', m.placeholder, { digits });
  }

  if (digits.length === 9) {
    const base = digits.slice(0, 8);
    const checkDigit = Number(digits[8]);
    const weightedSum = svDuiWeightedSum(base);
    const expectedCheckDigit = svDuiCheckDigit(base);
    const canonical = base + '-' + expectedCheckDigit;
    if (checkDigit !== expectedCheckDigit) {
      return invalid(
        'wrong-check-digit',
        fill(m.wrongCheck, { base, sum: weightedSum, expected: expectedCheckDigit, canonical }),
        { kind: 'dui', kindLabel: m.kindDui, digits, base, checkDigit, expectedCheckDigit, weightedSum },
      );
    }
    return {
      valid: true,
      status: 'valid',
      kind: 'dui',
      kindLabel: m.kindDui,
      digits,
      formatted: canonical,
      canonical,
      base,
      checkDigit,
      expectedCheckDigit,
      weightedSum,
      warnings: [],
      notes: [m.duiNote],
      codes: [],
      error: null,
      errorCode: null,
    };
  }

  if (digits.length === 8) {
    const base = digits;
    const weightedSum = svDuiWeightedSum(base);
    const expectedCheckDigit = svDuiCheckDigit(base);
    const canonical = base + '-' + expectedCheckDigit;
    return {
      valid: false,
      status: 'warning',
      kind: 'dui',
      kindLabel: m.kindDui,
      digits: base + String(expectedCheckDigit),
      formatted: canonical,
      canonical,
      base,
      checkDigit: null,
      expectedCheckDigit,
      weightedSum,
      warnings: [fill(m.missingCheck, { sum: weightedSum, expected: expectedCheckDigit, canonical })],
      notes: [m.duiNote],
      codes: ['missing-check-digit'],
      error: null,
      errorCode: null,
    };
  }

  if (digits.length === 14) {
    const canonical =
      digits.slice(0, 4) + '-' + digits.slice(4, 10) + '-' + digits.slice(10, 13) + '-' + digits.slice(13, 14);
    return {
      valid: true,
      status: 'valid',
      kind: 'nit',
      kindLabel: m.kindNit,
      digits,
      formatted: canonical,
      canonical,
      base: null,
      checkDigit: null,
      expectedCheckDigit: null,
      weightedSum: null,
      warnings: [],
      notes: [m.nitNote],
      codes: [],
      error: null,
      errorCode: null,
    };
  }

  return invalid('bad-length', fill(m.badLength, { n: digits.length }), { digits });
}

/* Parse is the same check: validating already computes the
   expected check digit and the canonical form. */
export const parseSvDui = validateSvDui;

/* Validate many numbers, one per line, up to 100 lines. Returns
   { rows, validCount, warningCount, invalidCount, truncated }
   where each row is { input, ...validateSvDui(input, lang) }
   (blank lines skipped). */
export function bulkValidateSvDui(text, lang = 'en') {
  const lines = String(text == null ? '' : text)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const truncated = lines.length > 100;
  const rows = lines.slice(0, 100).map((line) => ({ input: line, ...validateSvDui(line, lang) }));
  return {
    rows,
    validCount: rows.filter((r) => r.status === 'valid').length,
    warningCount: rows.filter((r) => r.status === 'warning').length,
    invalidCount: rows.filter((r) => r.status === 'invalid').length,
    truncated,
  };
}
