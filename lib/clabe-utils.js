/* Pure CLABE helpers (no DOM, so they run in both browser and node).
   CLABE (Clave Bancaria Estandarizada) is the Mexican 18-digit bank
   account number used for SPEI transfers: 3 digits of bank code, 3 of
   plaza (branch-city) code, 11 of account number, and 1 check digit.
   Check digit: weights 3, 7, 1 repeating over the first 17 digits;
   take each product mod 10; sum them; check digit =
   (10 - sum % 10) % 10, and it must equal digit 18.
   Bank names are the Banxico SPEI participant list as published on
   banksmexico.com/clabe-validator (fetched 2026-12-04, 97 codes).
   A valid check digit proves the number is well-formed only, never
   that the account exists or who owns it.
   Verified (node, 2026-12-04):
     012345678901234568 -> valid, weighted sum 82, check 8
     032180000118359719 -> valid, weighted sum 61, check 9
     002010077777777771 -> valid, weighted sum 69, check 1 */

export const CLABE_WEIGHTS = [3, 7, 1];

export const CLABE_BANKS = {
  '001': 'Banxico',
  '002': 'Banamex',
  '006': 'Bancomext',
  '009': 'Banobras',
  '012': 'BBVA México',
  '014': 'Santander',
  '019': 'Banjercito',
  '021': 'HSBC',
  '030': 'Banco del Bajío',
  '036': 'Inbursa',
  '042': 'Mifel',
  '044': 'Scotiabank',
  '058': 'Banregio',
  '059': 'Invex',
  '060': 'Bansi',
  '062': 'Afirme',
  '072': 'Banorte',
  '106': 'Bank of America',
  '108': 'MUFG',
  '110': 'JP Morgan',
  '112': 'BMonex',
  '113': 'Ve por Más',
  '124': 'Citi México',
  '127': 'Banco Azteca',
  '128': 'Kapital',
  '129': 'Barclays',
  '130': 'Compartamos Banco',
  '132': 'Multiva',
  '133': 'Actinver',
  '135': 'Nafin',
  '136': 'Intercam Banco',
  '137': 'BanCoppel',
  '138': 'Ualá',
  '140': 'Consubanco',
  '141': 'Volkswagen Bank',
  '145': 'Bbase',
  '147': 'Bankaool',
  '148': 'Pagatodo',
  '150': 'Banco Inmobiliario Mexicano',
  '151': 'Donde',
  '152': 'Bancrea',
  '154': 'Banco Covalto',
  '155': 'ICBC',
  '156': 'Sabadell',
  '157': 'Shinhan',
  '158': 'Mizuho Bank',
  '159': 'Bank of China',
  '160': 'Banco S3',
  '166': 'BaBien',
  '167': 'Hey Banco',
  '168': 'Hipotecaria Federal',
  '170': 'Revolut Bank',
  '600': 'Monex',
  '601': 'GBM',
  '602': 'Masari',
  '605': 'Value',
  '616': 'Finamex',
  '617': 'Valmex',
  '620': 'Profuturo',
  '631': 'TRF',
  '634': 'Fincomun',
  '638': 'Nu México',
  '646': 'STP',
  '652': 'Credicapital',
  '653': 'Kuspit',
  '656': 'Unagra',
  '659': 'ASP Integra',
  '660': 'Altor',
  '661': 'Klar',
  '670': 'Libertad',
  '677': 'Caja Popular Mexicana',
  '680': 'Cristóbal Colón',
  '683': 'Caja de Ahorro de los Telefonistas',
  '684': 'Transfer',
  '685': 'Fondo FIRA',
  '688': 'Crediclub',
  '699': 'Fondeadora',
  '703': 'Tesored',
  '706': 'Arcus',
  '710': 'NVIO',
  '714': 'PPBalanceMX',
  '715': 'Cashi Cuenta',
  '720': 'MexPago',
  '721': 'albo',
  '722': 'Mercado Pago',
  '723': 'Cuenca',
  '725': 'Coopdesarrollo',
  '727': 'Transfer Direct',
  '728': 'Spin by OXXO',
  '729': 'Depósito y Pago Digital',
  '730': 'Clip',
  '732': 'Peibo',
  '734': 'Finco Pay',
  '738': 'Fintoc',
  '901': 'CLS',
  '902': 'Indeval',
  '903': 'CoDi Valida',
};

export const SAMPLE_CLABES = [
  '012345678901234568',
  '032180000118359719',
  '002010077777777771',
];

/* Strip spaces and hyphens, the separators people paste with. */
export function cleanClabe(input) {
  return String(input == null ? '' : input).replace(/[\s-]/g, '');
}

/* One weighted step per digit: { position, digit, weight, product, mod }. */
export function weightedSteps(digits17) {
  const steps = [];
  for (let i = 0; i < 17; i += 1) {
    const digit = Number(digits17[i]);
    const weight = CLABE_WEIGHTS[i % 3];
    const product = digit * weight;
    steps.push({ position: i + 1, digit, weight, product, mod: product % 10 });
  }
  return steps;
}

export function weightedSum(digits17) {
  return weightedSteps(digits17).reduce((a, s) => a + s.mod, 0);
}

/* Compute the check digit for the first 17 digits.
   Returns { checkDigit, sum, steps } or { error }. */
export function computeCheckDigit(digits17) {
  const clean = cleanClabe(digits17);
  if (!clean) return { error: 'Enter the first 17 digits of the CLABE.' };
  if (/[^0-9]/.test(clean)) {
    return { error: 'Only digits are allowed: a CLABE has no letters.' };
  }
  if (clean.length !== 17) {
    return { error: 'Enter exactly 17 digits: you entered ' + clean.length + '.' };
  }
  const steps = weightedSteps(clean);
  const sum = steps.reduce((a, s) => a + s.mod, 0);
  return { checkDigit: (10 - (sum % 10)) % 10, sum, steps };
}

/* Split a clean 18-digit CLABE into its four fields. */
export function splitClabe(digits18) {
  return {
    bankCode: digits18.slice(0, 3),
    plazaCode: digits18.slice(3, 6),
    accountNumber: digits18.slice(6, 17),
    checkDigit: Number(digits18[17]),
  };
}

export function bankNameFor(code) {
  return CLABE_BANKS[code] || null;
}

/* Validate a full 18-digit CLABE. Returns a result object:
   { valid, digits, bankCode, bankName, plazaCode, accountNumber,
     checkDigit, expectedCheckDigit, sum, steps } on a well-formed
   input, or { valid: false, error, ... } with whatever fields could
   still be decoded (bank name included when the code is known, so a
   wrong check digit never hides the bank). */
export function validateClabe(input) {
  const clean = cleanClabe(input);
  if (!clean) {
    return { valid: false, error: 'Enter an 18-digit CLABE, for example 012345678901234568.' };
  }
  if (/[^0-9]/.test(clean)) {
    return { valid: false, error: 'Only digits are allowed: a CLABE has no letters.' };
  }
  if (clean.length !== 18) {
    return {
      valid: false,
      error: 'A CLABE has exactly 18 digits: you entered ' + clean.length + '.',
    };
  }
  const parts = splitClabe(clean);
  const computed = computeCheckDigit(clean.slice(0, 17));
  const result = {
    valid: computed.checkDigit === parts.checkDigit,
    digits: clean,
    bankCode: parts.bankCode,
    bankName: bankNameFor(parts.bankCode),
    plazaCode: parts.plazaCode,
    accountNumber: parts.accountNumber,
    checkDigit: parts.checkDigit,
    expectedCheckDigit: computed.checkDigit,
    sum: computed.sum,
    steps: computed.steps,
  };
  if (!result.valid) {
    result.error =
      'Check digit mismatch: the 18th digit is ' +
      parts.checkDigit +
      ' but the weighted sum ' +
      computed.sum +
      ' needs ' +
      computed.checkDigit +
      '.';
  }
  return result;
}

/* Validate many CLABEs, one per line, up to 100 lines.
   Returns { rows, validCount, invalidCount, truncated } where each
   row is { input, ...validateClabe(input) } (or a short error row
   for blank lines, which are skipped). */
export function bulkValidateClabe(text) {
  const lines = String(text == null ? '' : text)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const truncated = lines.length > 100;
  const rows = lines.slice(0, 100).map((line) => ({ input: line, ...validateClabe(line) }));
  return {
    rows,
    validCount: rows.filter((r) => r.valid).length,
    invalidCount: rows.filter((r) => !r.valid).length,
    truncated,
  };
}
