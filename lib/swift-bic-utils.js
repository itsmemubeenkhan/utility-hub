/* Pure SWIFT/BIC helpers (no DOM, so they run in both browser and
   node). A BIC (Business Identifier Code, ISO 9362) is 8 or 11
   characters: 4 letters of bank code, 2 letters of ISO 3166-1
   country code, 2 alphanumeric characters of location code, and an
   optional 3 alphanumeric characters of branch code. There is NO
   check digit in a BIC, unlike a routing number or a card number, so
   a mistyped letter can still pass structure: this tool checks FORM
   only, never registration. A pass means "correctly formed" only. It
   does NOT prove the bank exists, is registered with SWIFT, or is
   active. Confirming registration needs the official SWIFT BIC
   directory at swift.com. This tool ships NO bank-name directory:
   it maps country codes to country NAMES only, from ISO 3166-1.

   Location code, second character: 0 means a test BIC, 1 means a
   passive SWIFT participant, anything else means a live, active
   participant. Branch code XXX means the head office, also called
   the primary office. An 8-character BIC has no branch code and is
   the primary office by definition.

   Worked examples: DEUTDEFF500 is DEUT (bank code), DE (Germany),
   FF (location), 500 (branch). CHASUS33XXX is CHAS (bank code), US
   (United States), 33 (location), XXX (head office). DEUTDEFF is
   the 8-character primary-office form.

   BICs are STRINGS, never numbers. Spaces and hyphens are display
   only and are stripped before any check, and lowercase input is
   uppercased. */

/* ISO 3166-1 alpha-2 country codes to country names. Complete list:
   every officially assigned code, so a real country is never
   reported as unknown. */
export const COUNTRY_NAMES = {
  AD: 'Andorra',
  AE: 'United Arab Emirates',
  AF: 'Afghanistan',
  AG: 'Antigua and Barbuda',
  AI: 'Anguilla',
  AL: 'Albania',
  AM: 'Armenia',
  AO: 'Angola',
  AQ: 'Antarctica',
  AR: 'Argentina',
  AS: 'American Samoa',
  AT: 'Austria',
  AU: 'Australia',
  AW: 'Aruba',
  AX: 'Aland Islands',
  AZ: 'Azerbaijan',
  BA: 'Bosnia and Herzegovina',
  BB: 'Barbados',
  BD: 'Bangladesh',
  BE: 'Belgium',
  BF: 'Burkina Faso',
  BG: 'Bulgaria',
  BH: 'Bahrain',
  BI: 'Burundi',
  BJ: 'Benin',
  BL: 'Saint Barthelemy',
  BM: 'Bermuda',
  BN: 'Brunei',
  BO: 'Bolivia',
  BQ: 'Bonaire, Sint Eustatius and Saba',
  BR: 'Brazil',
  BS: 'Bahamas',
  BT: 'Bhutan',
  BV: 'Bouvet Island',
  BW: 'Botswana',
  BY: 'Belarus',
  BZ: 'Belize',
  CA: 'Canada',
  CC: 'Cocos (Keeling) Islands',
  CD: 'Congo, Democratic Republic of the',
  CF: 'Central African Republic',
  CG: 'Congo',
  CH: 'Switzerland',
  CI: 'Cote d\u2019Ivoire',
  CK: 'Cook Islands',
  CL: 'Chile',
  CM: 'Cameroon',
  CN: 'China',
  CO: 'Colombia',
  CR: 'Costa Rica',
  CU: 'Cuba',
  CV: 'Cabo Verde',
  CW: 'Curacao',
  CX: 'Christmas Island',
  CY: 'Cyprus',
  CZ: 'Czechia',
  DE: 'Germany',
  DJ: 'Djibouti',
  DK: 'Denmark',
  DM: 'Dominica',
  DO: 'Dominican Republic',
  DZ: 'Algeria',
  EC: 'Ecuador',
  EE: 'Estonia',
  EG: 'Egypt',
  EH: 'Western Sahara',
  ER: 'Eritrea',
  ES: 'Spain',
  ET: 'Ethiopia',
  FI: 'Finland',
  FJ: 'Fiji',
  FK: 'Falkland Islands',
  FM: 'Micronesia',
  FO: 'Faroe Islands',
  FR: 'France',
  GA: 'Gabon',
  GB: 'United Kingdom',
  GD: 'Grenada',
  GE: 'Georgia',
  GF: 'French Guiana',
  GG: 'Guernsey',
  GH: 'Ghana',
  GI: 'Gibraltar',
  GL: 'Greenland',
  GM: 'Gambia',
  GN: 'Guinea',
  GP: 'Guadeloupe',
  GQ: 'Equatorial Guinea',
  GR: 'Greece',
  GS: 'South Georgia and the South Sandwich Islands',
  GT: 'Guatemala',
  GU: 'Guam',
  GW: 'Guinea-Bissau',
  GY: 'Guyana',
  HK: 'Hong Kong',
  HM: 'Heard Island and McDonald Islands',
  HN: 'Honduras',
  HR: 'Croatia',
  HT: 'Haiti',
  HU: 'Hungary',
  ID: 'Indonesia',
  IE: 'Ireland',
  IL: 'Israel',
  IM: 'Isle of Man',
  IN: 'India',
  IO: 'British Indian Ocean Territory',
  IQ: 'Iraq',
  IR: 'Iran',
  IS: 'Iceland',
  IT: 'Italy',
  JE: 'Jersey',
  JM: 'Jamaica',
  JO: 'Jordan',
  JP: 'Japan',
  KE: 'Kenya',
  KG: 'Kyrgyzstan',
  KH: 'Cambodia',
  KI: 'Kiribati',
  KM: 'Comoros',
  KN: 'Saint Kitts and Nevis',
  KP: 'Korea, Democratic People\u2019s Republic of',
  KR: 'Korea, Republic of',
  KW: 'Kuwait',
  KY: 'Cayman Islands',
  KZ: 'Kazakhstan',
  LA: 'Lao People\u2019s Democratic Republic',
  LB: 'Lebanon',
  LC: 'Saint Lucia',
  LI: 'Liechtenstein',
  LK: 'Sri Lanka',
  LR: 'Liberia',
  LS: 'Lesotho',
  LT: 'Lithuania',
  LU: 'Luxembourg',
  LV: 'Latvia',
  LY: 'Libya',
  MA: 'Morocco',
  MC: 'Monaco',
  MD: 'Moldova',
  ME: 'Montenegro',
  MF: 'Saint Martin (French part)',
  MG: 'Madagascar',
  MH: 'Marshall Islands',
  MK: 'North Macedonia',
  ML: 'Mali',
  MM: 'Myanmar',
  MN: 'Mongolia',
  MO: 'Macao',
  MP: 'Northern Mariana Islands',
  MQ: 'Martinique',
  MR: 'Mauritania',
  MS: 'Montserrat',
  MT: 'Malta',
  MU: 'Mauritius',
  MV: 'Maldives',
  MW: 'Malawi',
  MX: 'Mexico',
  MY: 'Malaysia',
  MZ: 'Mozambique',
  NA: 'Namibia',
  NC: 'New Caledonia',
  NE: 'Niger',
  NF: 'Norfolk Island',
  NG: 'Nigeria',
  NI: 'Nicaragua',
  NL: 'Netherlands',
  NO: 'Norway',
  NP: 'Nepal',
  NR: 'Nauru',
  NU: 'Niue',
  NZ: 'New Zealand',
  OM: 'Oman',
  PA: 'Panama',
  PE: 'Peru',
  PF: 'French Polynesia',
  PG: 'Papua New Guinea',
  PH: 'Philippines',
  PK: 'Pakistan',
  PL: 'Poland',
  PM: 'Saint Pierre and Miquelon',
  PN: 'Pitcairn',
  PR: 'Puerto Rico',
  PS: 'Palestine',
  PT: 'Portugal',
  PW: 'Palau',
  PY: 'Paraguay',
  QA: 'Qatar',
  RE: 'Reunion',
  RO: 'Romania',
  RS: 'Serbia',
  RU: 'Russian Federation',
  RW: 'Rwanda',
  SA: 'Saudi Arabia',
  SB: 'Solomon Islands',
  SC: 'Seychelles',
  SD: 'Sudan',
  SE: 'Sweden',
  SG: 'Singapore',
  SH: 'Saint Helena, Ascension and Tristan da Cunha',
  SI: 'Slovenia',
  SJ: 'Svalbard and Jan Mayen',
  SK: 'Slovakia',
  SL: 'Sierra Leone',
  SM: 'San Marino',
  SN: 'Senegal',
  SO: 'Somalia',
  SR: 'Suriname',
  SS: 'South Sudan',
  ST: 'Sao Tome and Principe',
  SV: 'El Salvador',
  SX: 'Sint Maarten (Dutch part)',
  SY: 'Syrian Arab Republic',
  SZ: 'Eswatini',
  TC: 'Turks and Caicos Islands',
  TD: 'Chad',
  TF: 'French Southern Territories',
  TG: 'Togo',
  TH: 'Thailand',
  TJ: 'Tajikistan',
  TK: 'Tokelau',
  TL: 'Timor-Leste',
  TM: 'Turkmenistan',
  TN: 'Tunisia',
  TO: 'Tonga',
  TR: 'Turkiye',
  TT: 'Trinidad and Tobago',
  TV: 'Tuvalu',
  TW: 'Taiwan',
  TZ: 'Tanzania',
  UA: 'Ukraine',
  UG: 'Uganda',
  UM: 'United States Minor Outlying Islands',
  US: 'United States',
  UY: 'Uruguay',
  UZ: 'Uzbekistan',
  VA: 'Holy See',
  VC: 'Saint Vincent and the Grenadines',
  VE: 'Venezuela',
  VG: 'Virgin Islands (British)',
  VI: 'Virgin Islands (U.S.)',
  VN: 'Viet Nam',
  VU: 'Vanuatu',
  WF: 'Wallis and Futuna',
  WS: 'Samoa',
  YE: 'Yemen',
  YT: 'Mayotte',
  ZA: 'South Africa',
  ZM: 'Zambia',
  ZW: 'Zimbabwe',
};

export const SAMPLE_A = 'DEUTDEFF500';
export const SAMPLE_B = 'CHASUS33XXX';
export const SAMPLE_C = 'DEUTDEFF';
export const SAMPLE_BULK =
  'DEUTDEFF500\nCHASUS33XXX\nDEUTDEFF\nDEUTXXFF500\nDEUTDEFF50';

/* Strip spaces and hyphens, the only separators a typed BIC ever
   carries, and uppercase: BICs are case-insensitive by definition. */
export function cleanBic(raw) {
  return String(raw ?? '').replace(/[\s-]/g, '').toUpperCase();
}

/* Decode the location code (characters 7 and 8). Returns
   { code, kind, label } where kind is 'test', 'passive' or 'live'.
   A test BIC has 0 as the second character, a passive SWIFT
   participant has 1, anything else is a live, active participant. */
export function decodeLocation(cleaned) {
  const code = cleanBic(cleaned).slice(6, 8);
  if (code.length < 2) return { code, kind: null, label: null };
  const flag = code[1];
  if (flag === '0') return { code, kind: 'test', label: 'Test BIC' };
  if (flag === '1') return { code, kind: 'passive', label: 'Passive SWIFT participant' };
  return { code, kind: 'live', label: 'Live, active participant' };
}

/* Decode the branch code (characters 9 to 11, when present). Returns
   { code, kind, label } where kind is 'head-office', 'branch' or
   'primary' (no branch code: the 8-character form). XXX is the head
   office, also called the primary office. */
export function decodeBranch(cleaned) {
  const code = cleanBic(cleaned).slice(8, 11);
  if (!code) return { code: null, kind: 'primary', label: 'Primary office (no branch code)' };
  if (code === 'XXX') return { code, kind: 'head-office', label: 'Head office (primary office)' };
  return { code, kind: 'branch', label: 'Branch ' + code };
}

/* Break a cleaned BIC into its four fields. Returns null when the
   cleaned value is not 8 or 11 characters. */
export function parseBic(cleaned) {
  const code = cleanBic(cleaned);
  if (code.length !== 8 && code.length !== 11) return null;
  return {
    bankCode: code.slice(0, 4),
    countryCode: code.slice(4, 6),
    countryName: COUNTRY_NAMES[code.slice(4, 6)] || null,
    location: decodeLocation(code),
    branch: decodeBranch(code),
  };
}

/* Validate one BIC string. Returns an object with: raw, cleaned,
   length, valid (bool), reason (null when valid, else one of
   'empty', 'illegal-character', 'too-short', 'too-long',
   'invalid-length', 'bad-bank-code', 'bad-country-code',
   'unknown-country', 'bad-location-code', 'bad-branch-code'),
   offending (the offending character and its 1-based position, when
   a field fails), and the parsed fields (bankCode, countryCode,
   countryName, location, branch) when the shape allows. A BIC is
   valid only when it is 8 or 11 characters, the bank and country
   codes are letters, the country code is an assigned ISO code, and
   the location and branch codes are alphanumeric. */
export function validateBic(raw) {
  const cleaned = cleanBic(raw);
  const base = {
    raw: String(raw ?? ''),
    cleaned,
    length: cleaned.length,
    valid: false,
    reason: null,
    offending: null,
    bankCode: null,
    countryCode: null,
    countryName: null,
    location: null,
    branch: null,
  };
  if (!cleaned) return { ...base, reason: 'empty' };
  if (/[^A-Z0-9]/.test(cleaned)) {
    const i = cleaned.search(/[^A-Z0-9]/);
    return { ...base, reason: 'illegal-character', offending: { char: cleaned[i], position: i + 1 } };
  }
  if (cleaned.length < 8) return { ...base, reason: 'too-short' };
  if (cleaned.length > 11) return { ...base, reason: 'too-long' };
  if (cleaned.length !== 8 && cleaned.length !== 11) return { ...base, reason: 'invalid-length' };
  const bankCode = cleaned.slice(0, 4);
  if (/[^A-Z]/.test(bankCode)) {
    const i = bankCode.search(/[^A-Z]/);
    return { ...base, reason: 'bad-bank-code', offending: { char: bankCode[i], position: i + 1 } };
  }
  const countryCode = cleaned.slice(4, 6);
  if (/[^A-Z]/.test(countryCode)) {
    const i = countryCode.search(/[^A-Z]/);
    return { ...base, reason: 'bad-country-code', offending: { char: countryCode[i], position: 4 + i + 1 } };
  }
  const countryName = COUNTRY_NAMES[countryCode];
  if (!countryName) return { ...base, reason: 'unknown-country', bankCode, countryCode };
  const locationCode = cleaned.slice(6, 8);
  if (/[^A-Z0-9]/.test(locationCode)) {
    const i = locationCode.search(/[^A-Z0-9]/);
    return { ...base, reason: 'bad-location-code', offending: { char: locationCode[i], position: 6 + i + 1 }, bankCode, countryCode, countryName };
  }
  let branchCode = null;
  if (cleaned.length === 11) {
    branchCode = cleaned.slice(8, 11);
    if (/[^A-Z0-9]/.test(branchCode)) {
      const i = branchCode.search(/[^A-Z0-9]/);
      return { ...base, reason: 'bad-branch-code', offending: { char: branchCode[i], position: 8 + i + 1 }, bankCode, countryCode, countryName, location: decodeLocation(cleaned) };
    }
  }
  return {
    ...base,
    valid: true,
    bankCode,
    countryCode,
    countryName,
    location: decodeLocation(cleaned),
    branch: decodeBranch(cleaned),
  };
}

/* Validate a bulk paste: one BIC per line, up to 100 lines.
   Returns { results, total, valid, invalid }. */
export function validateBulk(text) {
  const lines = String(text ?? '')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
    .slice(0, 100);
  const results = lines.map((line) => ({ line, ...validateBic(line) }));
  return {
    results,
    total: results.length,
    valid: results.filter((r) => r.valid).length,
    invalid: results.filter((r) => !r.valid).length,
  };
}
