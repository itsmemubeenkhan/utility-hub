/* Pure Botswana BURS TIN helpers (no DOM, so they run in both
   browser and node). Botswana's Taxpayer Identification Number
   (TIN) is issued by the Botswana Unified Revenue Service
   (BURS). Since Lekgetho Live (1 April 2020) one TIN covers all
   tax types, and the Tax Administration Act 2026, in operation
   from 1 July 2026, keeps one TIN per taxpayer for all tax laws.
   A VAT-registered business also gets a separate VAT
   registration number, which is not the TIN. The leading letter
   encodes the taxpayer type: a citizen individual is I plus the
   9-digit Omang national ID number (10 characters), a
   non-citizen individual is I plus 11 digits (12), a company is
   BW plus 11 digits (13) and that number is the CIPA
   incorporation number adopted as the TIN, and partnership (P),
   trust (T), estate (E), government department or parastatal
   (B) and fund (F) are each the letter plus 11 digits (12).
   NGOs and other legal persons get system-generated TINs in the
   same letter-plus-11 shape, so an unrecognised leading letter
   with 11 digits is a warning, not hard-invalid. The legacy
   CIPA format CO plus number/year (for example CO023/2019) also
   appears in BURS examples and is recognised with a warning
   that the current TIN form is BW plus 11 digits. A company TIN
   may carry a branch suffix such as -01 in payment references,
   and an EFT/RTGS Online Reference is the TIN plus a hyphen
   plus a tax code, for example I123425678-IIT,
   BW12345678910-01-VAT, P00045678910-PAYE, T00000000011-VAT,
   E00885431209-IIT and B00076512911-IMS; the tax codes IIT,
   CIT, VAT, PAYE and IMS are decoded and stripped when present
   after a hyphen. No check digit has been published by BURS or
   CIPA, so this is a format check only: a pass proves the
   number is the right shape, never that it was issued, that it
   is registered or active, or that it belongs to anyone. BURS
   publishes no public TIN lookup; the e-Services sign-in page
   offers Verify TCC (tax clearance certificate) and Verify
   Transfer Duty, and your own record sits in BURS e-Services
   (eservices.burs.org.bw). To verify a supplier, ask for the VAT
   registration certificate, which must be displayed at the
   principal place of business, or the BURS registration
   certificate. A bare 9-digit number is likely an Omang number
   without the I prefix, and a bare 11-digit number is missing
   its type letter; both warn. An all-zero serial is an invalid
   placeholder and a sequential serial warns. Lowercase input is
   normalised to uppercase and spaces or hyphens inside the
   number are tolerated. Samples are BURS-example-style and
   illustrative. A TIN is personal or business data, so only
   check numbers you are entitled to handle. */

export const BW_TYPES = {
  citizen: {
    en: 'Citizen individual TIN (I + 9-digit Omang number)',
    es: 'TIN de persona ciudadana (I + número Omang de 9 dígitos)',
  },
  'non-citizen': {
    en: 'Non-citizen individual TIN (I + 11 digits)',
    es: 'TIN de persona no ciudadana (I + 11 dígitos)',
  },
  company: {
    en: 'Company TIN (BW + 11 digits, CIPA incorporation number)',
    es: 'TIN de empresa (BW + 11 dígitos, número de incorporación CIPA)',
  },
  partnership: {
    en: 'Partnership TIN (P + 11 digits)',
    es: 'TIN de sociedad colectiva (P + 11 dígitos)',
  },
  trust: {
    en: 'Trust TIN (T + 11 digits)',
    es: 'TIN de fideicomiso (T + 11 dígitos)',
  },
  estate: {
    en: 'Estate TIN (E + 11 digits)',
    es: 'TIN de sucesión (E + 11 dígitos)',
  },
  government: {
    en: 'Government department / parastatal TIN (B + 11 digits)',
    es: 'TIN de departamento gubernamental / paraestatal (B + 11 dígitos)',
  },
  fund: {
    en: 'Fund TIN (F + 11 digits)',
    es: 'TIN de fondo (F + 11 dígitos)',
  },
  'other-legal': {
    en: 'Other legal person TIN shape (letter + 11 digits, unrecognised type letter)',
    es: 'Forma de TIN de otra persona jurídica (letra + 11 dígitos, letra de tipo no reconocida)',
  },
  'legacy-company': {
    en: 'Legacy CIPA company registration format (CO + number/year)',
    es: 'Formato heredado de registro de empresa CIPA (CO + número/año)',
  },
  'bare-omang': {
    en: 'Bare 9-digit number (likely Omang number without the I prefix)',
    es: 'Número suelto de 9 dígitos (probable número Omang sin el prefijo I)',
  },
  'bare-digits': {
    en: 'Bare 11-digit number (missing type letter)',
    es: 'Número suelto de 11 dígitos (falta la letra de tipo)',
  },
};

export const BW_FORMATS = [
  {
    code: 'I + 9 digits',
    en: 'Citizen individual: the letter I plus the 9-digit Omang national ID number, 10 characters in total, for example the illustrative I123425678. A bare 9-digit number is likely the Omang number without the I prefix.',
    es: 'Persona ciudadana: la letra I más el número de identidad nacional Omang de 9 dígitos, 10 caracteres en total, por ejemplo el ilustrativo I123425678. Un número suelto de 9 dígitos es probablemente el número Omang sin el prefijo I.',
  },
  {
    code: 'I + 11 / BW + 11 digits',
    en: 'Non-citizen individual: I plus 11 digits, 12 characters, for example the BURS-style I00012345678. Company: BW plus 11 digits, 13 characters, and that number is the CIPA incorporation number adopted as the TIN. The legacy CIPA form CO023/2019 still appears, but the current TIN form is BW plus 11 digits.',
    es: 'Persona no ciudadana: I más 11 dígitos, 12 caracteres, por ejemplo el estilo BURS I00012345678. Empresa: BW más 11 dígitos, 13 caracteres, y ese número es el número de incorporación CIPA adoptado como TIN. La forma heredada CIPA CO023/2019 aún aparece, pero la forma actual del TIN es BW más 11 dígitos.',
  },
  {
    code: 'P / T / E / B / F + 11 digits',
    en: 'Partnership P, trust T, estate E, government department or parastatal B and fund F are each the letter plus 11 digits, 12 characters, for example P00045678910, T00000000011, E00885431209 and B00076512911. NGOs and other legal persons get system-generated TINs in the same letter-plus-11 shape, so an unrecognised leading letter warns rather than failing outright.',
    es: 'Sociedad colectiva P, fideicomiso T, sucesión E, departamento gubernamental o paraestatal B y fondo F son cada uno la letra más 11 dígitos, 12 caracteres, por ejemplo P00045678910, T00000000011, E00885431209 y B00076512911. Las ONG y otras personas jurídicas reciben TIN generados por el sistema en la misma forma de letra más 11, así que una letra inicial no reconocida advierte en vez de fallar del todo.',
  },
  {
    code: 'TIN-tax code / -01-',
    en: 'Payment reference: an EFT/RTGS Online Reference is the TIN plus a hyphen plus a tax code, for example I123425678-IIT, P00045678910-PAYE and T00000000011-VAT. A company TIN may also carry a branch suffix, as in BW12345678910-01-VAT. The tax codes IIT, CIT, VAT, PAYE and IMS are decoded and stripped here; they are not part of the TIN.',
    es: 'Referencia de pago: una Online Reference de EFT/RTGS es el TIN más un guion más un código tributario, por ejemplo I123425678-IIT, P00045678910-PAYE y T00000000011-VAT. El TIN de una empresa también puede llevar un sufijo de sucursal, como en BW12345678910-01-VAT. Los códigos tributarios IIT, CIT, VAT, PAYE e IMS se decodifican y se quitan aquí; no son parte del TIN.',
  },
  {
    code: 'CO023/2019',
    en: 'Legacy company format: CO plus a number and year is the old CIPA registration form that still appears in BURS examples. It is recognised with a warning, because the current company TIN form is BW plus 11 digits, the CIPA incorporation number adopted as the TIN.',
    es: 'Formato heredado de empresa: CO más un número y año es la forma antigua de registro CIPA que aún aparece en ejemplos de BURS. Se reconoce con una advertencia, porque la forma actual del TIN de empresa es BW más 11 dígitos, el número de incorporación CIPA adoptado como TIN.',
  },
  {
    code: '9 or 11 bare digits',
    en: 'Warning shapes: a bare 9-digit number is likely an Omang number missing its I prefix, a bare 11-digit number is missing its type letter, and a sequential serial such as I123456789 looks illustrative. An all-zero serial is an invalid placeholder. No check digit has been published by BURS or CIPA, so only the shape can be checked here.',
    es: 'Formas de advertencia: un número suelto de 9 dígitos es probablemente un número Omang sin su prefijo I, un número suelto de 11 dígitos no tiene su letra de tipo, y un serial secuencial como I123456789 parece ilustrativo. Un serial de puros ceros es un relleno inválido. BURS ni CIPA han publicado dígito de control, así que aquí solo se puede comprobar la forma.',
  },
];

export const SAMPLE_BW_NUMBERS = [
  { kind: 'citizen', value: 'I123425678' },
  { kind: 'nonCitizen', value: 'I00012345678' },
  { kind: 'company', value: 'BW00045678910' },
  { kind: 'partnership', value: 'P00045678910' },
  { kind: 'trust', value: 'T00000000011' },
  { kind: 'estate', value: 'E00885431209' },
  { kind: 'government', value: 'B00076512911' },
  { kind: 'fund', value: 'F00045678912' },
  { kind: 'legacy', value: 'CO023/2019' },
  { kind: 'paymentRef', value: 'BW00045678910-01-VAT' },
];

const TAX_CODES = ['IIT', 'CIT', 'VAT', 'PAYE', 'IMS'];

const MSG = {
  en: {
    empty: 'Enter a Botswana BURS TIN, for example the illustrative I123425678 (citizen, I plus the 9-digit Omang number) or BW00045678910 (company, BW plus 11 digits). A payment reference such as BW00045678910-01-VAT is also decoded.',
    badChars:
      'This entry contains characters a BURS TIN never uses. A TIN is a type letter (or BW for a company) plus digits, with an optional hyphen branch suffix and hyphen tax code in a payment reference.',
    badShape:
      'This does not match any documented BURS TIN shape: citizen I plus 9 digits, non-citizen I plus 11, company BW plus 11, or P, T, E, B or F plus 11 digits. The legacy CIPA company form is CO plus number/year, for example CO023/2019.',
    badLengthI:
      'This starts with I but has {n} digits after it. A citizen TIN is I plus the 9-digit Omang number (10 characters) and a non-citizen TIN is I plus 11 digits (12 characters), so this is neither.',
    badLengthBw:
      'This starts with BW but has {n} digits after it. A company TIN is BW plus exactly 11 digits (13 characters), the CIPA incorporation number adopted as the TIN.',
    badLengthLetter:
      'This starts with {prefix} but has {n} digits after it. Partnership P, trust T, estate E, government B, fund F and other legal persons are the letter plus exactly 11 digits (12 characters).',
    badLengthDigits:
      'This is {n} bare digits with no type letter. A citizen TIN is I plus 9 digits and every other type is a letter (or BW) plus 11 digits, so a bare number of this length is not a TIN as written.',
    twoLetters:
      'This starts with two letters, {prefix}. The only two-letter BURS TIN prefix is BW for a company (BW plus 11 digits); every other type is one letter plus digits, and the legacy CIPA form is CO plus number/year.',
    coNoSlash:
      'This starts with CO but has no number/year slash. The legacy CIPA company format is CO plus number/year, for example CO023/2019, and the current company TIN form is BW plus 11 digits.',
    placeholder:
      'This is a placeholder pattern (the serial digits are all the same), not a real number. Recheck the number as issued.',
    allZero:
      'The serial is all zeroes, which is an invalid placeholder, not an issued TIN. Recheck the number as issued; leading zeroes are normal in BURS numbers, but an all-zero serial is not.',
    sequential:
      'The serial digits are sequential, so this looks illustrative or made up rather than issued. Treat it as a warning, not a valid TIN, and recheck the number as issued by BURS.',
    unknownLetter:
      'The leading letter {prefix} is not one of the documented type letters (I, P, T, E, B, F, or BW for a company), but NGOs and other legal persons get system-generated TINs in this same letter-plus-11 shape. It is not treated as hard-invalid, but recheck the letter as issued before recording it.',
    legacy:
      'This is the legacy CIPA company registration format, CO plus number/year, which still appears in BURS examples. The current company TIN form is BW plus 11 digits, the CIPA incorporation number adopted as the TIN, so ask for the BW form before recording this as a TIN.',
    bareOmang:
      'This is a bare 9-digit number, which is likely an Omang national ID number without its I prefix. A citizen TIN is I plus the 9-digit Omang number, so the TIN form would be {suggested}. Recheck which number you were given before recording it.',
    bareDigits:
      'This is a bare 11-digit number with no type letter. Every 11-digit BURS TIN carries a leading letter (I for a non-citizen individual, P, T, E, B or F for other types, BW for a company), so the letter is missing and the holder type cannot be told from this alone.',
    branchNote:
      'Branch suffix -{branch} decoded separately: a company TIN may carry a branch suffix such as -01 in payment references. The suffix is not part of the TIN itself, so the verdict rests on the main number.',
    branchNonCompany:
      'A branch suffix such as -{branch} is documented on company TINs in payment references, not on this type of TIN. It has been decoded separately, but recheck the reference as issued.',
    branchMeaning: '-{branch} branch suffix (payment reference)',
    taxNote:
      'Tax code {tax} decoded separately: an EFT/RTGS Online Reference is the TIN plus a hyphen plus a tax code. The code says which tax the payment is for and is not part of the TIN, so the verdict rests on the main number.',
    unknownTax:
      'The suffix -{tax} is not one of the documented BURS payment-reference tax codes (IIT, CIT, VAT, PAYE, IMS). It has been stripped as a possible tax code, but recheck the reference as issued.',
    recheck: 'Recheck the number as issued, and use only eservices.burs.org.bw for official BURS services.',
    shapeNote:
      'This matches the documented BURS shape for this taxpayer type. One TIN covers all tax types since Lekgetho Live (1 April 2020), and no check digit has been published by BURS or CIPA, so this pass is about shape only.',
    note:
      'Well formed only: a pass proves the number has the right shape, never that it was issued, that it is registered or active, or that it belongs to the person presenting it. There is no published check digit to verify against, and BURS publishes no public TIN lookup. A VAT-registered business also has a separate VAT registration number, which is not the TIN. Your own record sits in BURS e-Services at eservices.burs.org.bw, whose sign-in page offers Verify TCC (tax clearance certificate) and Verify Transfer Duty. To verify a supplier, ask for the VAT registration certificate, which must be displayed at the principal place of business, or the BURS registration certificate.',
    taxMeanings: {
      IIT: 'IIT tax code in the payment reference',
      CIT: 'CIT tax code in the payment reference',
      VAT: 'VAT (value added tax) code in the payment reference',
      PAYE: 'PAYE (pay as you earn) code in the payment reference',
      IMS: 'IMS tax code in the payment reference',
    },
    kindLabels: {
      citizen: 'Citizen individual TIN (I + 9 digits)',
      'non-citizen': 'Non-citizen individual TIN (I + 11 digits)',
      company: 'Company TIN (BW + 11 digits)',
      partnership: 'Partnership TIN (P + 11 digits)',
      trust: 'Trust TIN (T + 11 digits)',
      estate: 'Estate TIN (E + 11 digits)',
      government: 'Government / parastatal TIN (B + 11 digits)',
      fund: 'Fund TIN (F + 11 digits)',
      'other-legal': 'Other legal person shape (letter + 11 digits)',
      'legacy-company': 'Legacy CIPA company format (CO + number/year)',
      'bare-omang': 'Bare 9-digit number (likely Omang, no I prefix)',
      'bare-digits': 'Bare 11-digit number (missing type letter)',
    },
    meanings: {
      citizen: 'I plus the 9-digit Omang national ID number: the citizen individual form, 10 characters in total.',
      'non-citizen': 'I plus 11 digits: the non-citizen individual form, 12 characters in total, for example the BURS-style I00012345678.',
      company: 'BW plus 11 digits: the company form, 13 characters in total. This is the CIPA incorporation number adopted as the TIN.',
      partnership: 'P plus 11 digits: the partnership form, 12 characters in total.',
      trust: 'T plus 11 digits: the trust form, 12 characters in total.',
      estate: 'E plus 11 digits: the estate form, 12 characters in total.',
      government: 'B plus 11 digits: the government department or parastatal form, 12 characters in total.',
      fund: 'F plus 11 digits: the fund form, 12 characters in total.',
      'other-legal': '{prefix} plus 11 digits: not a documented type letter, but NGOs and other legal persons get system-generated TINs in this letter-plus-11 shape.',
      'legacy-company': 'CO plus number/year: the legacy CIPA company registration form. The current company TIN form is BW plus 11 digits.',
      'bare-omang': 'Nine bare digits: likely the Omang national ID number without the I prefix a citizen TIN carries.',
      'bare-digits': 'Eleven bare digits: the serial of an 11-digit TIN shape, but the type letter that says who holds it is missing.',
    },
    holders: {
      citizen: 'Citizen individual',
      'non-citizen': 'Non-citizen individual',
      company: 'Company',
      partnership: 'Partnership',
      trust: 'Trust',
      estate: 'Estate',
      government: 'Government department / parastatal',
      fund: 'Fund',
      'other-legal': 'Other legal person (unrecognised type letter)',
      'legacy-company': 'Company (legacy CIPA registration)',
      'bare-omang': 'Likely citizen individual (Omang number)',
      'bare-digits': 'Unknown (type letter missing)',
    },
  },
  es: {
    empty: 'Escribe un TIN de BURS de Botsuana, por ejemplo el ilustrativo I123425678 (ciudadano, I más el número Omang de 9 dígitos) o BW00045678910 (empresa, BW más 11 dígitos). Una referencia de pago como BW00045678910-01-VAT también se decodifica.',
    badChars:
      'Esta entrada contiene caracteres que un TIN de BURS nunca usa. Un TIN es una letra de tipo (o BW para una empresa) más dígitos, con un sufijo de sucursal con guion y un código tributario con guion opcionales en una referencia de pago.',
    badShape:
      'Esto no coincide con ninguna forma documentada de TIN de BURS: ciudadano I más 9 dígitos, no ciudadano I más 11, empresa BW más 11, o P, T, E, B o F más 11 dígitos. La forma heredada de empresa CIPA es CO más número/año, por ejemplo CO023/2019.',
    badLengthI:
      'Esto empieza con I pero tiene {n} dígitos después. Un TIN de ciudadano es I más el número Omang de 9 dígitos (10 caracteres) y un TIN de no ciudadano es I más 11 dígitos (12 caracteres), así que esto no es ninguno.',
    badLengthBw:
      'Esto empieza con BW pero tiene {n} dígitos después. Un TIN de empresa es BW más exactamente 11 dígitos (13 caracteres), el número de incorporación CIPA adoptado como TIN.',
    badLengthLetter:
      'Esto empieza con {prefix} pero tiene {n} dígitos después. Sociedad colectiva P, fideicomiso T, sucesión E, gobierno B, fondo F y otras personas jurídicas son la letra más exactamente 11 dígitos (12 caracteres).',
    badLengthDigits:
      'Esto son {n} dígitos sueltos sin letra de tipo. Un TIN de ciudadano es I más 9 dígitos y cada otro tipo es una letra (o BW) más 11 dígitos, así que un número suelto de esta longitud no es un TIN tal como está escrito.',
    twoLetters:
      'Esto empieza con dos letras, {prefix}. El único prefijo de dos letras de un TIN de BURS es BW para una empresa (BW más 11 dígitos); cada otro tipo es una letra más dígitos, y la forma heredada CIPA es CO más número/año.',
    coNoSlash:
      'Esto empieza con CO pero no tiene la barra de número/año. El formato heredado de empresa CIPA es CO más número/año, por ejemplo CO023/2019, y la forma actual del TIN de empresa es BW más 11 dígitos.',
    placeholder:
      'Este es un patrón de relleno (los dígitos del serial son todos iguales), no un número real. Verifica el número tal como fue emitido.',
    allZero:
      'El serial es de puros ceros, lo que es un relleno inválido, no un TIN emitido. Verifica el número tal como fue emitido; los ceros iniciales son normales en números de BURS, pero un serial de puros ceros no.',
    sequential:
      'Los dígitos del serial son secuenciales, así que esto parece ilustrativo o inventado en vez de emitido. Trátalo como una advertencia, no como un TIN válido, y verifica el número tal como fue emitido por BURS.',
    unknownLetter:
      'La letra inicial {prefix} no es una de las letras de tipo documentadas (I, P, T, E, B, F, o BW para una empresa), pero las ONG y otras personas jurídicas reciben TIN generados por el sistema en esta misma forma de letra más 11. No se trata como totalmente inválido, pero verifica la letra tal como fue emitida antes de registrarlo.',
    legacy:
      'Este es el formato heredado de registro de empresa CIPA, CO más número/año, que aún aparece en ejemplos de BURS. La forma actual del TIN de empresa es BW más 11 dígitos, el número de incorporación CIPA adoptado como TIN, así que pide la forma BW antes de registrar esto como un TIN.',
    bareOmang:
      'Este es un número suelto de 9 dígitos, que probablemente es un número de identidad nacional Omang sin su prefijo I. Un TIN de ciudadano es I más el número Omang de 9 dígitos, así que la forma de TIN sería {suggested}. Verifica qué número te dieron antes de registrarlo.',
    bareDigits:
      'Este es un número suelto de 11 dígitos sin letra de tipo. Cada TIN de BURS de 11 dígitos lleva una letra inicial (I para una persona no ciudadana, P, T, E, B o F para otros tipos, BW para una empresa), así que falta la letra y el tipo de titular no se puede saber solo con esto.',
    branchNote:
      'Sufijo de sucursal -{branch} decodificado por separado: el TIN de una empresa puede llevar un sufijo de sucursal como -01 en referencias de pago. El sufijo no es parte del TIN en sí, así que el veredicto depende del número principal.',
    branchNonCompany:
      'Un sufijo de sucursal como -{branch} está documentado en TIN de empresa en referencias de pago, no en este tipo de TIN. Se ha decodificado por separado, pero verifica la referencia tal como fue emitida.',
    branchMeaning: 'Sufijo de sucursal -{branch} (referencia de pago)',
    taxNote:
      'Código tributario {tax} decodificado por separado: una Online Reference de EFT/RTGS es el TIN más un guion más un código tributario. El código dice para qué impuesto es el pago y no es parte del TIN, así que el veredicto depende del número principal.',
    unknownTax:
      'El sufijo -{tax} no es uno de los códigos tributarios documentados de referencia de pago de BURS (IIT, CIT, VAT, PAYE, IMS). Se ha quitado como posible código tributario, pero verifica la referencia tal como fue emitida.',
    recheck: 'Verifica el número tal como fue emitido, y usa solo eservices.burs.org.bw para servicios oficiales de BURS.',
    shapeNote:
      'Esto coincide con la forma documentada de BURS para este tipo de contribuyente. Un TIN cubre todos los tipos de impuesto desde Lekgetho Live (1 de abril de 2020), y BURS ni CIPA han publicado dígito de control, así que este aprobado es solo sobre la forma.',
    note:
      'Solo buena formación: un aprobado prueba que el número tiene la forma correcta, nunca que haya sido emitido, que esté registrado o activo, o que pertenezca a la persona que lo presenta. No hay dígito de control publicado contra el que verificar, y BURS no publica búsqueda pública de TIN. Una empresa registrada en IVA también tiene un número de registro de IVA separado, que no es el TIN. Tu propio registro está en BURS e-Services en eservices.burs.org.bw, cuya página de inicio de sesión ofrece Verify TCC (certificado de solvencia tributaria) y Verify Transfer Duty. Para verificar a un proveedor, pide el certificado de registro de IVA, que debe estar exhibido en el lugar principal de negocios, o el certificado de registro de BURS.',
    taxMeanings: {
      IIT: 'Código tributario IIT en la referencia de pago',
      CIT: 'Código tributario CIT en la referencia de pago',
      VAT: 'Código VAT (impuesto al valor agregado) en la referencia de pago',
      PAYE: 'Código PAYE (pay as you earn) en la referencia de pago',
      IMS: 'Código tributario IMS en la referencia de pago',
    },
    kindLabels: {
      citizen: 'TIN de persona ciudadana (I + 9 dígitos)',
      'non-citizen': 'TIN de persona no ciudadana (I + 11 dígitos)',
      company: 'TIN de empresa (BW + 11 dígitos)',
      partnership: 'TIN de sociedad colectiva (P + 11 dígitos)',
      trust: 'TIN de fideicomiso (T + 11 dígitos)',
      estate: 'TIN de sucesión (E + 11 dígitos)',
      government: 'TIN de gobierno / paraestatal (B + 11 dígitos)',
      fund: 'TIN de fondo (F + 11 dígitos)',
      'other-legal': 'Forma de otra persona jurídica (letra + 11 dígitos)',
      'legacy-company': 'Formato heredado de empresa CIPA (CO + número/año)',
      'bare-omang': 'Número suelto de 9 dígitos (probable Omang, sin prefijo I)',
      'bare-digits': 'Número suelto de 11 dígitos (falta la letra de tipo)',
    },
    meanings: {
      citizen: 'I más el número de identidad nacional Omang de 9 dígitos: la forma de persona ciudadana, 10 caracteres en total.',
      'non-citizen': 'I más 11 dígitos: la forma de persona no ciudadana, 12 caracteres en total, por ejemplo el estilo BURS I00012345678.',
      company: 'BW más 11 dígitos: la forma de empresa, 13 caracteres en total. Este es el número de incorporación CIPA adoptado como TIN.',
      partnership: 'P más 11 dígitos: la forma de sociedad colectiva, 12 caracteres en total.',
      trust: 'T más 11 dígitos: la forma de fideicomiso, 12 caracteres en total.',
      estate: 'E más 11 dígitos: la forma de sucesión, 12 caracteres en total.',
      government: 'B más 11 dígitos: la forma de departamento gubernamental o paraestatal, 12 caracteres en total.',
      fund: 'F más 11 dígitos: la forma de fondo, 12 caracteres en total.',
      'other-legal': '{prefix} más 11 dígitos: no es una letra de tipo documentada, pero las ONG y otras personas jurídicas reciben TIN generados por el sistema en esta forma de letra más 11.',
      'legacy-company': 'CO más número/año: la forma heredada de registro de empresa CIPA. La forma actual del TIN de empresa es BW más 11 dígitos.',
      'bare-omang': 'Nueve dígitos sueltos: probablemente el número de identidad nacional Omang sin el prefijo I que lleva un TIN de ciudadano.',
      'bare-digits': 'Once dígitos sueltos: el serial de una forma de TIN de 11 dígitos, pero falta la letra de tipo que dice quién lo tiene.',
    },
    holders: {
      citizen: 'Persona ciudadana',
      'non-citizen': 'Persona no ciudadana',
      company: 'Empresa',
      partnership: 'Sociedad colectiva',
      trust: 'Fideicomiso',
      estate: 'Sucesión',
      government: 'Departamento gubernamental / paraestatal',
      fund: 'Fondo',
      'other-legal': 'Otra persona jurídica (letra de tipo no reconocida)',
      'legacy-company': 'Empresa (registro CIPA heredado)',
      'bare-omang': 'Probable persona ciudadana (número Omang)',
      'bare-digits': 'Desconocido (falta la letra de tipo)',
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
    taxCode: null,
    taxCodeMeaning: null,
    paymentReference: null,
    suggestedForm: null,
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

function groupedSerial(serial) {
  const parts = [];
  let rest = serial;
  while (rest.length > 3) {
    parts.unshift(rest.slice(-3));
    rest = rest.slice(0, -3);
  }
  if (rest) parts.unshift(rest);
  return parts.join(' ');
}

function isSequential(digits) {
  if (digits.length < 3) return false;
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

const LETTER_KINDS = {
  P: 'partnership',
  T: 'trust',
  E: 'estate',
  B: 'government',
  F: 'fund',
};

/* Shape-only match of a compact core (no separators, no suffix):
   returns { kind, prefix, serial } or null. Used both for the
   main verdict and to decide whether a trailing hyphen plus two
   digits is a branch suffix rather than internal grouping. */
function matchCore(compact) {
  let m = compact.match(/^I(\d{9})$/);
  if (m) return { kind: 'citizen', prefix: 'I', serial: m[1] };
  m = compact.match(/^I(\d{11})$/);
  if (m) return { kind: 'non-citizen', prefix: 'I', serial: m[1] };
  m = compact.match(/^BW(\d{11})$/);
  if (m) return { kind: 'company', prefix: 'BW', serial: m[1] };
  m = compact.match(/^([A-Z])(\d{11})$/);
  if (m) return { kind: LETTER_KINDS[m[1]] || 'other-legal', prefix: m[1], serial: m[2] };
  m = compact.match(/^CO(\d+)\/(\d{4})$/);
  if (m) return { kind: 'legacy-company', prefix: 'CO', serial: m[1], year: m[2] };
  m = compact.match(/^(\d{9})$/);
  if (m) return { kind: 'bare-omang', prefix: null, serial: m[1] };
  m = compact.match(/^(\d{11})$/);
  if (m) return { kind: 'bare-digits', prefix: null, serial: m[1] };
  return null;
}

function fieldsFor(match, m, lang, branchId, taxCode) {
  const { kind, prefix, serial } = match;
  const canonical = kind === 'legacy-company'
    ? 'CO' + serial + '/' + match.year
    : (prefix || '') + serial;
  const formatted = kind === 'legacy-company'
    ? canonical
    : (prefix ? prefix + ' ' : '') + groupedSerial(serial);
  return {
    kind,
    kindLabel: m.kindLabels[kind],
    typeLabel: BW_TYPES[kind][lang] || BW_TYPES[kind].en,
    prefix,
    prefixMeaning: fill(m.meanings[kind], { prefix: prefix || '' }),
    holderType: m.holders[kind],
    serial,
    serialLength: serial.length,
    digitCount: serial.length,
    branchId: branchId || null,
    branchMeaning: branchId ? fill(m.branchMeaning, { branch: branchId }) : null,
    branchForm: branchId ? canonical + '-' + branchId : null,
    taxCode: taxCode || null,
    taxCodeMeaning: taxCode ? m.taxMeanings[taxCode] || null : null,
    paymentReference: branchId || taxCode
      ? canonical + (branchId ? '-' + branchId : '') + (taxCode ? '-' + taxCode : '')
      : null,
    suggestedForm: kind === 'bare-omang' ? 'I' + serial : null,
    canonical,
    formatted,
    compact: canonical,
  };
}

/* Validate a Botswana BURS TIN entry. Lowercase is normalised
   to uppercase and spaces, dots and hyphens inside the number
   are tolerated. A payment-reference suffix is decoded first:
   an optional branch suffix (-01) and an optional tax code
   (IIT, CIT, VAT, PAYE, IMS) after hyphens, with the verdict
   resting on the main number. The documented shapes are citizen
   I plus 9-digit Omang, non-citizen I plus 11, company BW plus
   11 (the CIPA incorporation number), and P/T/E/B/F plus 11.
   Warning tiers cover an unrecognised type letter with 11
   digits (NGOs and other legal persons get system-generated
   TINs in that shape), the legacy CIPA CO number/year form, a
   bare 9-digit Omang number, a bare 11-digit number missing its
   type letter, a sequential serial, an undocumented tax-code
   suffix and a branch suffix on a non-company TIN. An all-zero
   or repeated-digit serial is an invalid placeholder. No check
   digit has been published, so a pass is shape only. */
export function validateBwTin(input, lang = 'en') {
  const m = MSG[lang] || MSG.en;
  const raw = String(input == null ? '' : input).trim().toUpperCase();
  if (!raw) return invalid('empty', m.empty);
  if (!/^[A-Z0-9 \-/\.]+$/.test(raw)) return invalid('bad-chars', m.badChars);

  const s = raw.replace(/[\s\.]+/g, '');
  if (!s.replace(/[\-/]+/g, '')) return invalid('empty', m.empty);

  let core = s;
  let branchId = null;
  let taxCode = null;
  let unknownTax = false;
  let match = s.match(/^(.+)-(\d{2})-(IIT|CIT|VAT|PAYE|IMS)$/);
  if (match) {
    core = match[1];
    branchId = match[2];
    taxCode = match[3];
  } else if ((match = s.match(/^(.+)-(IIT|CIT|VAT|PAYE|IMS)$/))) {
    core = match[1];
    taxCode = match[2];
  } else if (
    (match = s.match(/^(.+)-(\d{2})$/)) &&
    matchCore(match[1].replace(/-/g, ''))
  ) {
    core = match[1];
    branchId = match[2];
  } else if ((match = s.match(/^(.+)-([A-Z]{2,4})$/)) && matchCore(match[1].replace(/-/g, ''))) {
    core = match[1];
    taxCode = match[2];
    unknownTax = !TAX_CODES.includes(taxCode);
  }

  const compact = core.replace(/-/g, '');
  const found = matchCore(compact);

  if (!found) {
    const extra = { compact, taxCode, branchId };
    let mm;
    if ((mm = compact.match(/^I(\d+)$/))) {
      return invalid('bad-length', fill(m.badLengthI, { n: mm[1].length }) + ' ' + m.recheck, extra);
    }
    if ((mm = compact.match(/^BW(\d+)$/))) {
      return invalid('bad-length', fill(m.badLengthBw, { n: mm[1].length }) + ' ' + m.recheck, extra);
    }
    if (/^CO\d+$/.test(compact)) {
      return invalid('bad-shape', m.coNoSlash + ' ' + m.recheck, extra);
    }
    if ((mm = compact.match(/^([A-Z])(\d+)$/))) {
      return invalid(
        'bad-length',
        fill(m.badLengthLetter, { prefix: mm[1], n: mm[2].length }) + ' ' + m.recheck,
        extra,
      );
    }
    if ((mm = compact.match(/^([A-Z]{2})/))) {
      return invalid('bad-shape', fill(m.twoLetters, { prefix: mm[1] }) + ' ' + m.recheck, extra);
    }
    if (/^\d+$/.test(compact)) {
      return invalid('bad-length', fill(m.badLengthDigits, { n: compact.length }) + ' ' + m.recheck, extra);
    }
    return invalid('bad-shape', m.badShape + ' ' + m.recheck, extra);
  }

  const fields = fieldsFor(found, m, lang, branchId, taxCode);
  const suffixNotes = [];
  if (branchId) suffixNotes.push(fill(m.branchNote, { branch: branchId }));
  if (taxCode && !unknownTax) suffixNotes.push(fill(m.taxNote, { tax: taxCode }));

  if (/^0+$/.test(found.serial)) {
    return invalid('all-zero-serial', m.allZero, { ...fields, status: 'invalid', valid: false });
  }
  if (/^(\d)\1+$/.test(found.serial)) {
    return invalid('placeholder', m.placeholder, { ...fields, status: 'invalid', valid: false });
  }

  const warnings = [];
  const codes = [];
  if (found.kind === 'other-legal') {
    warnings.push(fill(m.unknownLetter, { prefix: found.prefix }));
    codes.push('unknown-type-letter');
  }
  if (found.kind === 'legacy-company') {
    warnings.push(m.legacy);
    codes.push('legacy-cipa-format');
  }
  if (found.kind === 'bare-omang') {
    warnings.push(fill(m.bareOmang, { suggested: fields.suggestedForm }));
    codes.push('bare-omang');
  }
  if (found.kind === 'bare-digits') {
    warnings.push(m.bareDigits);
    codes.push('missing-type-letter');
  }
  if (isSequential(found.serial)) {
    warnings.push(m.sequential);
    codes.push('sequential');
  }
  if (branchId && found.kind !== 'company') {
    warnings.push(fill(m.branchNonCompany, { branch: branchId }));
    codes.push('branch-non-company');
  }
  if (unknownTax) {
    warnings.push(fill(m.unknownTax, { tax: taxCode }));
    codes.push('unknown-tax-code');
  }

  if (warnings.length) {
    return baseResult({
      ...fields,
      status: 'warning',
      valid: false,
      codes,
      warnings,
      notes: [...suffixNotes, m.note],
    });
  }

  return baseResult({
    ...fields,
    notes: [m.shapeNote, ...suffixNotes, m.note],
    status: 'valid',
    valid: true,
  });
}

/* Parse is the same check: validating already decodes which
   Botswana number shape was entered. */
export const parseBwTin = validateBwTin;

/* Validate many numbers, one per line, up to 100 lines.
   Returns { rows, validCount, warningCount, invalidCount,
   truncated } where each row is { input, ...validateBwTin }
   (blank lines skipped). */
export function bulkValidateBwTin(text, lang = 'en') {
  const lines = String(text == null ? '' : text)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const truncated = lines.length > 100;
  const rows = lines
    .slice(0, 100)
    .map((line) => ({ input: line, ...validateBwTin(line, lang) }));
  return {
    rows,
    validCount: rows.filter((r) => r.status === 'valid').length,
    warningCount: rows.filter((r) => r.status === 'warning').length,
    invalidCount: rows.filter((r) => r.status === 'invalid').length,
    truncated,
  };
}
