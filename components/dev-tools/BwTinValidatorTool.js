'use client';
/* Botswana BURS TIN Validator: check the Botswana Unified
   Revenue Service (BURS) Taxpayer Identification Number shape.
   One TIN covers all tax types since Lekgetho Live (1 April
   2020), and the Tax Administration Act 2026 keeps one TIN per
   taxpayer for all tax laws; a VAT-registered business also has
   a separate VAT registration number, which is not the TIN. The
   leading letter encodes the type: citizen I plus the 9-digit
   Omang number, non-citizen I plus 11 digits, company BW plus
   11 digits (the CIPA incorporation number adopted as the TIN),
   and partnership P, trust T, estate E, government or
   parastatal B and fund F each plus 11 digits. NGOs and other
   legal persons get system-generated TINs in the same
   letter-plus-11 shape, so an unrecognised type letter warns.
   The legacy CIPA form CO plus number/year is recognised with a
   warning. A payment reference (EFT/RTGS Online Reference) is
   the TIN plus a hyphen plus a tax code (IIT, CIT, VAT, PAYE,
   IMS), and a company TIN may carry a branch suffix such as
   -01; both are decoded separately and the verdict rests on the
   main number. No check digit has been published by BURS or
   CIPA, so a pass is shape only, never proof it was issued, is
   registered or active, or belongs to the presenter. BURS
   publishes no public TIN lookup; your own record is in BURS
   e-Services (eservices.burs.org.bw), whose sign-in page offers
   Verify TCC and Verify Transfer Duty. Samples are
   BURS-example-style and illustrative. Lowercase is normalised,
   spaces and hyphens inside the number are tolerated, bulk mode
   checks up to 100 numbers with .csv download. A TIN is
   personal or business data, so only check numbers you are
   entitled to handle. 100% in your browser, nothing uploaded. */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  validateBwTin,
  bulkValidateBwTin,
  BW_FORMATS,
  SAMPLE_BW_NUMBERS,
} from '@/lib/bw-tin-utils';

const STR = {
  en: {
    modeTitle: 'Validate a Botswana BURS TIN',
    modeValidate: 'Validate',
    modeBulk: 'Bulk mode',
    label: 'BURS TIN (optionally a payment reference with branch suffix and tax code)',
    placeholder: 'Paste a number, for example: I123425678',
    sample: 'Sample numbers (BURS-example-style, illustrative only)',
    sampleKinds: { citizen: 'Citizen', nonCitizen: 'Non-citizen', company: 'Company', partnership: 'Partnership', trust: 'Trust', estate: 'Estate', government: 'Government', fund: 'Fund', legacy: 'Legacy CIPA', paymentRef: 'Payment reference' },
    clear: 'Clear',
    copyNumber: 'Copy number',
    downloadTxt: 'Download .txt',
    copied: 'Copied!',
    empty: 'Paste a BURS TIN and the verdict appears here live, with the taxpayer type decoded. Try the illustrative example: I123425678.',
    validTitle: 'Valid BURS TIN format',
    warningTitle: 'Warning: check this number',
    invalidTitle: 'Invalid BURS TIN',
    validLine: 'This number matches a documented BURS TIN shape for its taxpayer type. No check digit has been published for it, so that proves shape only, not that it was issued, that it is registered or active, or that it belongs to the presenter.',
    breakdownTitle: 'Number breakdown',
    formatted: 'Grouped form',
    canonical: 'Canonical form',
    compact: 'Compact form (no separators)',
    kind: 'Number type',
    prefix: 'Type prefix',
    holderType: 'Holder type',
    serial: 'Serial digits',
    digitCount: 'Digit count',
    branchId: 'Branch suffix (separate from TIN)',
    branchForm: 'TIN with branch suffix',
    taxCode: 'Tax code (separate from TIN)',
    paymentReference: 'Payment reference',
    suggestedForm: 'Suggested TIN form',
    checkDigit: 'Check digit',
    noCheckDigit: 'None published (format check only)',
    structureHint: 'Structure: the leading letter encodes the taxpayer type. Citizen I plus the 9-digit Omang number, non-citizen I plus 11 digits, company BW plus 11 digits (the CIPA incorporation number adopted as the TIN), and partnership P, trust T, estate E, government or parastatal B and fund F each plus 11 digits. One TIN covers all tax types since Lekgetho Live (1 April 2020); a VAT registration number is separate and is not the TIN. A branch suffix such as -01 and a tax code such as -VAT belong to the payment reference, not the TIN.',
    referenceTitle: 'Format reference',
    colCode: 'Format',
    colMeaning: 'Meaning',
    referenceNote: 'Worked example: the illustrative I123425678 is I plus 9 digits, so it passes as a citizen TIN, and BW00045678910-01-VAT decodes as a company TIN with branch suffix -01 and VAT tax code. The legacy CO023/2019 is recognised with a warning, a bare 123425678 looks like an Omang number missing its I prefix, and I000000000 is an invalid all-zero placeholder.',
    bulkLabel: 'One Botswana number per line (up to 100)',
    bulkPlaceholder: 'I123425678\nBW00045678910\nBW00045678910-01-VAT\nCO023/2019',
    bulkEmpty: 'Paste one Botswana number per line above and the verdicts appear here, one per line, with the canonical form and type.',
    bulkCount: '{n} numbers: {v} valid, {w} with warnings, {i} invalid',
    bulkTruncated: 'Only the first 100 lines were checked.',
    copyAll: 'Copy all results',
    downloadCsv: 'Download .csv',
    colInput: 'Number',
    colVerdict: 'Verdict',
    colCanonical: 'Canonical form',
    colReason: 'Reason',
    verdictValid: 'Valid',
    verdictWarning: 'Warning',
    verdictInvalid: 'Invalid',
    note: 'Honest limits: a pass proves the number has the right shape, never that it was issued, that it is registered or active, or that it belongs to the person presenting it. No check digit has been published by BURS or CIPA, and BURS publishes no public TIN lookup. Your own record sits in BURS e-Services at eservices.burs.org.bw, whose sign-in page offers Verify TCC (tax clearance certificate) and Verify Transfer Duty. To verify a supplier, ask for the VAT registration certificate, which must be displayed at the principal place of business, or the BURS registration certificate. A TIN is personal or business data, so only check numbers you are entitled to handle.',
    privacy: 'Privacy: every check runs locally in your browser. Nothing you type is uploaded, stored or seen by anyone else.',
    seeAlso: 'More validators',
    siblings: [
      { href: '/tools/rwanda-tin-validator', label: 'Rwanda RRA TIN Validator' },
      { href: '/tools/zimbabwe-tin-validator', label: 'Zimbabwe ZIMRA TIN Validator' },
      { href: '/tools/nigeria-tin-validator', label: 'Nigeria TIN / Tax ID Validator' },
      { href: '/tools/south-africa-tax-number-validator', label: 'South Africa SARS Tax Number Validator' },
      { href: '/tools/kenya-kra-pin-validator', label: 'Kenya KRA PIN Validator' },
      { href: '/tools/ghana-card-pin-validator', label: 'Ghana Card PIN Validator' },
      { href: '/tools/bolivia-ci-validator', label: 'Bolivia CI Validator' },
      { href: '/tools/cuba-carnet-validator', label: 'Cuba Carnet Validator' },
      { href: '/tools/honduras-dni-validator', label: 'Honduras DNI Validator' },
      { href: '/tools/el-salvador-dui-validator', label: 'El Salvador DUI Validator' },
      { href: '/tools/costa-rica-cedula-validator', label: 'Costa Rica Cedula Validator' },
      { href: '/tools/panama-cedula-validator', label: 'Panama Cedula Validator' },
      { href: '/tools/nicaragua-cedula-validator', label: 'Nicaragua Cedula Validator' },
      { href: '/tools/guatemala-nit-validator', label: 'Guatemala NIT Validator' },
      { href: '/tools/dominican-rnc-validator', label: 'Dominican RNC Validator' },
      { href: '/tools/paraguay-ruc-validator', label: 'Paraguay RUC Validator' },
      { href: '/tools/venezuela-rif-validator', label: 'Venezuela RIF Validator' },
      { href: '/tools/routing-number-validator', label: 'Routing Number Validator' },
      { href: '/tools/swift-bic-code-validator', label: 'SWIFT BIC Code Validator' },
    ],
  },
  es: {
    modeTitle: 'Valida un TIN de BURS de Botsuana',
    modeValidate: 'Validar',
    modeBulk: 'Modo masivo',
    label: 'TIN de BURS (opcionalmente una referencia de pago con sufijo de sucursal y código tributario)',
    placeholder: 'Pega un número, por ejemplo: I123425678',
    sample: 'Números de ejemplo (estilo de ejemplos BURS, solo ilustrativos)',
    sampleKinds: { citizen: 'Ciudadano', nonCitizen: 'No ciudadano', company: 'Empresa', partnership: 'Sociedad colectiva', trust: 'Fideicomiso', estate: 'Sucesión', government: 'Gobierno', fund: 'Fondo', legacy: 'CIPA heredado', paymentRef: 'Referencia de pago' },
    clear: 'Limpiar',
    copyNumber: 'Copiar número',
    downloadTxt: 'Descargar .txt',
    copied: '¡Copiado!',
    empty: 'Pega un TIN de BURS y el veredicto aparece aquí en vivo, con el tipo de contribuyente decodificado. Prueba el ejemplo ilustrativo: I123425678.',
    validTitle: 'Formato de TIN de BURS válido',
    warningTitle: 'Advertencia: revisa este número',
    invalidTitle: 'TIN de BURS inválido',
    validLine: 'Este número coincide con una forma documentada de TIN de BURS para su tipo de contribuyente. No se ha publicado dígito de control para él, así que eso prueba solo la forma, no que haya sido emitido, que esté registrado o activo, o que pertenezca a quien lo presenta.',
    breakdownTitle: 'Desglose del número',
    formatted: 'Forma agrupada',
    canonical: 'Forma canónica',
    compact: 'Forma compacta (sin separadores)',
    kind: 'Tipo de número',
    prefix: 'Prefijo de tipo',
    holderType: 'Tipo de titular',
    serial: 'Dígitos del serial',
    digitCount: 'Cantidad de dígitos',
    branchId: 'Sufijo de sucursal (separado del TIN)',
    branchForm: 'TIN con sufijo de sucursal',
    taxCode: 'Código tributario (separado del TIN)',
    paymentReference: 'Referencia de pago',
    suggestedForm: 'Forma de TIN sugerida',
    checkDigit: 'Dígito de control',
    noCheckDigit: 'Ninguno publicado (solo comprobación de formato)',
    structureHint: 'Estructura: la letra inicial codifica el tipo de contribuyente. Ciudadano I más el número Omang de 9 dígitos, no ciudadano I más 11 dígitos, empresa BW más 11 dígitos (el número de incorporación CIPA adoptado como TIN), y sociedad colectiva P, fideicomiso T, sucesión E, gobierno o paraestatal B y fondo F cada uno más 11 dígitos. Un TIN cubre todos los tipos de impuesto desde Lekgetho Live (1 de abril de 2020); un número de registro de IVA es separado y no es el TIN. Un sufijo de sucursal como -01 y un código tributario como -VAT pertenecen a la referencia de pago, no al TIN.',
    referenceTitle: 'Referencia de formato',
    colCode: 'Formato',
    colMeaning: 'Significado',
    referenceNote: 'Ejemplo calculado: el ilustrativo I123425678 es I más 9 dígitos, así que pasa como TIN de ciudadano, y BW00045678910-01-VAT se decodifica como TIN de empresa con sufijo de sucursal -01 y código tributario VAT. El heredado CO023/2019 se reconoce con una advertencia, un suelto 123425678 parece un número Omang sin su prefijo I, y I000000000 es un relleno inválido de puros ceros.',
    bulkLabel: 'Un número de Botsuana por línea (hasta 100)',
    bulkPlaceholder: 'I123425678\nBW00045678910\nBW00045678910-01-VAT\nCO023/2019',
    bulkEmpty: 'Pega un número de Botsuana por línea arriba y los veredictos aparecen aquí, uno por línea, con la forma canónica y el tipo.',
    bulkCount: '{n} números: {v} válidos, {w} con advertencias, {i} inválidos',
    bulkTruncated: 'Solo se comprobaron las primeras 100 líneas.',
    copyAll: 'Copiar todos los resultados',
    downloadCsv: 'Descargar .csv',
    colInput: 'Número',
    colVerdict: 'Veredicto',
    colCanonical: 'Forma canónica',
    colReason: 'Motivo',
    verdictValid: 'Válido',
    verdictWarning: 'Advertencia',
    verdictInvalid: 'Inválido',
    note: 'Límites honestos: un aprobado prueba que el número tiene la forma correcta, nunca que haya sido emitido, que esté registrado o activo, o que pertenezca a la persona que lo presenta. BURS ni CIPA han publicado dígito de control, y BURS no publica búsqueda pública de TIN. Tu propio registro está en BURS e-Services en eservices.burs.org.bw, cuya página de inicio de sesión ofrece Verify TCC (certificado de solvencia tributaria) y Verify Transfer Duty. Para verificar a un proveedor, pide el certificado de registro de IVA, que debe estar exhibido en el lugar principal de negocios, o el certificado de registro de BURS. Un TIN es un dato personal o comercial, así que solo comprueba números que tengas derecho a manejar.',
    privacy: 'Privacidad: cada comprobación corre localmente en tu navegador. Nada de lo que escribes se sube, se guarda ni lo ve nadie más.',
    seeAlso: 'Más validadores',
    siblings: [
      { href: '/es/tools/validador-tin-ruanda', label: 'Validador de TIN de la RRA de Ruanda' },
      { href: '/es/tools/validador-tin-zimbabue', label: 'Validador de TIN de ZIMRA de Zimbabue' },
      { href: '/es/tools/validador-tin-nigeria', label: 'Validador de TIN / Tax ID de Nigeria' },
      { href: '/es/tools/validador-numero-tributario-sudafrica', label: 'Validador de Número Tributario SARS de Sudáfrica' },
      { href: '/es/tools/validador-pin-kra-kenia', label: 'Validador de PIN KRA de Kenia' },
      { href: '/es/tools/validador-de-ghana-card-pin', label: 'Validador de PIN de Ghana Card' },
      { href: '/es/tools/validador-de-ci-bolivia', label: 'Validador de CI de Bolivia' },
      { href: '/es/tools/validador-de-carnet-de-identidad-cuba', label: 'Validador de Carné de Cuba' },
      { href: '/es/tools/validador-de-dni-honduras', label: 'Validador de DNI de Honduras' },
      { href: '/es/tools/validador-de-dui-el-salvador', label: 'Validador de DUI de El Salvador' },
      { href: '/es/tools/validador-de-cedula-costa-rica', label: 'Validador de Cédula de Costa Rica' },
      { href: '/es/tools/validador-de-cedula-panama', label: 'Validador de Cédula de Panamá' },
      { href: '/es/tools/validador-de-cedula-nicaragua', label: 'Validador de Cédula de Nicaragua' },
      { href: '/es/tools/validador-de-nit-guatemala', label: 'Validador de NIT de Guatemala' },
      { href: '/es/tools/validador-de-rnc-dominicano', label: 'Validador de RNC Dominicano' },
      { href: '/es/tools/validador-de-ruc-paraguay', label: 'Validador de RUC de Paraguay' },
      { href: '/es/tools/validador-de-rif-venezuela', label: 'Validador de RIF de Venezuela' },
      { href: '/es/tools/validador-de-numero-de-ruta', label: 'Validador de Número de Ruta' },
      { href: '/es/tools/validador-de-codigo-swift', label: 'Validador de Código SWIFT' },
    ],
  },
};

const btnStyle = {
  padding: '10px 16px',
  borderRadius: 8,
  border: '1px solid #d1d5db',
  background: '#fff',
  cursor: 'pointer',
  fontSize: '0.9rem',
  fontWeight: 600,
};
const primaryBtnStyle = { ...btnStyle, background: '#2563eb', borderColor: '#2563eb', color: '#fff' };
const labelStyle = { fontSize: '0.95rem', fontWeight: 600 };
const inputStyle = {
  width: '100%',
  padding: 12,
  borderRadius: 10,
  border: '1px solid #d1d5db',
  fontSize: '0.95rem',
  boxSizing: 'border-box',
};
const tableStyle = { width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem', marginTop: 8 };
const thStyle = { textAlign: 'left', padding: '6px 8px', borderBottom: '2px solid #d1d5db' };
const tdStyle = { padding: '6px 8px', borderBottom: '1px solid #e5e7eb', verticalAlign: 'top', wordBreak: 'break-word' };
const errorStyle = { fontSize: '0.92rem', margin: '8px 0 0', color: '#b91c1c' };
const warningStyle = { fontSize: '0.92rem', margin: '0 0 8px', color: '#b45309' };

function fill(template, vars) {
  let out = template;
  for (const key of Object.keys(vars)) out = out.replace('{' + key + '}', String(vars[key]));
  return out;
}

function downloadFile(name, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

function csvCell(value) {
  const s = String(value == null ? '' : value);
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

export default function BwTinValidatorTool({ lang = 'en' }) {
  const t = STR[lang] || STR.en;
  const [mode, setMode] = useState('validate');
  const [text, setText] = useState('I123425678');
  const [bulkText, setBulkText] = useState('');
  const [copied, setCopied] = useState('');

  const result = useMemo(
    () => (mode === 'validate' ? validateBwTin(text, lang) : null),
    [mode, text, lang],
  );
  const bulk = useMemo(
    () => (mode === 'bulk' ? bulkValidateBwTin(bulkText, lang) : null),
    [mode, bulkText, lang],
  );

  const copyText = async (value, key) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      setTimeout(() => setCopied(''), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  const loadSample = (sample) => {
    setMode('validate');
    setText(sample);
  };
  const clearAll = () => {
    setText('');
    setBulkText('');
  };
  const verdictLabel = (status) =>
    status === 'valid' ? t.verdictValid : status === 'warning' ? t.verdictWarning : t.verdictInvalid;
  const verdictColor = (status) =>
    status === 'valid' ? '#15803d' : status === 'warning' ? '#b45309' : '#b91c1c';

  const singleTxt = result && result.canonical
    ? [
        result.canonical,
        verdictLabel(result.status) +
          (result.warnings && result.warnings.length ? ': ' + result.warnings.join(' ') : ''),
        result.kindLabel ? t.kind + ': ' + result.kindLabel : '',
        result.prefix ? t.prefix + ': ' + result.prefix : '',
        result.prefixMeaning || '',
        result.holderType ? t.holderType + ': ' + result.holderType : '',
        result.serial ? t.serial + ': ' + result.serial : '',
        result.digitCount != null ? t.digitCount + ': ' + result.digitCount : '',
        result.branchId ? t.branchId + ': -' + result.branchId + (result.branchMeaning ? ' (' + result.branchMeaning + ')' : '') : '',
        result.branchForm ? t.branchForm + ': ' + result.branchForm : '',
        result.taxCode ? t.taxCode + ': ' + result.taxCode + (result.taxCodeMeaning ? ' (' + result.taxCodeMeaning + ')' : '') : '',
        result.paymentReference ? t.paymentReference + ': ' + result.paymentReference : '',
        result.suggestedForm ? t.suggestedForm + ': ' + result.suggestedForm : '',
        t.checkDigit + ': ' + t.noCheckDigit,
        result.compact ? t.compact + ': ' + result.compact : '',
        ...(result.notes || []),
      ]
        .filter(Boolean)
        .join('\n') + '\n'
    : '';

  const bulkCsv = bulk
    ? 'number,verdict,canonical,compact,number_type,type_prefix,holder_type,serial,digit_count,branch_suffix,branch_form,tax_code,payment_reference,suggested_form,reason\n' +
      bulk.rows
        .map((r) =>
          [
            r.input,
            r.status,
            r.canonical || '',
            r.compact || '',
            r.kind || '',
            r.prefix || '',
            r.holderType || '',
            r.serial || '',
            r.digitCount != null ? r.digitCount : '',
            r.branchId || '',
            r.branchForm || '',
            r.taxCode || '',
            r.paymentReference || '',
            r.suggestedForm || '',
            r.status === 'valid' ? (r.notes || []).join(' ') : r.error || (r.warnings || []).join(' '),
          ]
            .map(csvCell)
            .join(','),
        )
        .join('\n') +
      '\n'
    : '';

  const bulkTextOut = bulk
    ? bulk.rows
        .map((r) =>
          r.status === 'valid'
            ? `${r.input} = ${t.verdictValid} (${r.canonical})`
            : `${r.input}: ${r.error || (r.warnings || []).join(' ') || verdictLabel(r.status)}`,
        )
        .join('\n')
    : '';

  const referenceRows = BW_FORMATS.map((r) => ({ code: r.code, meaning: r[lang] || r.en }));

  return (
    <div>
      <h2 style={{ fontSize: '1.15rem', margin: '0 0 8px' }}>{t.modeTitle}</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        <button type="button" onClick={() => setMode('validate')} style={mode === 'validate' ? primaryBtnStyle : btnStyle}>{t.modeValidate}</button>
        <button type="button" onClick={() => setMode('bulk')} style={mode === 'bulk' ? primaryBtnStyle : btnStyle}>{t.modeBulk}</button>
        <button type="button" onClick={clearAll} style={btnStyle}>{t.clear}</button>
      </div>

      {mode === 'validate' && (
        <div>
          <label htmlFor="bwtin-input" style={labelStyle}>{t.label}</label>
          <input
            id="bwtin-input"
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t.placeholder}
            style={{ ...inputStyle, marginTop: 6, letterSpacing: '0.04em' }}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12, alignItems: 'center' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{t.sample}:</span>
            {SAMPLE_BW_NUMBERS.map((s) => (
              <button key={s.value} type="button" onClick={() => loadSample(s.value)} style={btnStyle}>{t.sampleKinds[s.kind]}: {s.value}</button>
            ))}
          </div>

          {result && result.canonical && result.status !== 'invalid' ? (
            <div style={{ marginTop: 16 }}>
              <p style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0 0 4px', wordBreak: 'break-all', color: verdictColor(result.status) }}>
                {result.status === 'valid' ? t.validTitle : t.warningTitle}
              </p>
              {result.status === 'valid' && (
                <p style={{ fontSize: '0.95rem', margin: '0 0 12px' }}>{t.validLine}</p>
              )}
              {result.warnings.map((w) => (
                <p key={w} style={warningStyle}>{w}</p>
              ))}
              {(result.notes || []).map((note) => (
                <p key={note} style={{ fontSize: '0.92rem', margin: '0 0 8px', color: '#374151' }}>{note}</p>
              ))}

              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: '10px 12px' }}>
                <p style={{ fontWeight: 700, margin: '0 0 6px' }}>{t.breakdownTitle}</p>
                <div style={{ overflowX: 'auto' }}>
                  <table style={tableStyle}>
                    <tbody>
                      <tr><td style={tdStyle}>{t.canonical}</td><td style={tdStyle}><strong>{result.canonical}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.formatted}</td><td style={tdStyle}><strong>{result.formatted}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.compact}</td><td style={tdStyle}><strong>{result.compact}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.kind}</td><td style={tdStyle}><strong>{result.kindLabel}</strong></td></tr>
                      {result.prefix ? (
                        <tr><td style={tdStyle}>{t.prefix}</td><td style={tdStyle}><strong>{result.prefix}</strong>{result.prefixMeaning ? ' (' + result.prefixMeaning + ')' : ''}</td></tr>
                      ) : (
                        <tr><td style={tdStyle}>{t.kind}</td><td style={tdStyle}>{result.prefixMeaning}</td></tr>
                      )}
                      <tr><td style={tdStyle}>{t.holderType}</td><td style={tdStyle}><strong>{result.holderType}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.serial}</td><td style={tdStyle}><strong>{result.serial}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.digitCount}</td><td style={tdStyle}><strong>{result.digitCount}</strong></td></tr>
                      {result.branchId && (
                        <tr><td style={tdStyle}>{t.branchId}</td><td style={tdStyle}><strong>-{result.branchId}</strong>{result.branchMeaning ? ' (' + result.branchMeaning + ')' : ''}</td></tr>
                      )}
                      {result.branchForm && (
                        <tr><td style={tdStyle}>{t.branchForm}</td><td style={tdStyle}><strong>{result.branchForm}</strong></td></tr>
                      )}
                      {result.taxCode && (
                        <tr><td style={tdStyle}>{t.taxCode}</td><td style={tdStyle}><strong>{result.taxCode}</strong>{result.taxCodeMeaning ? ' (' + result.taxCodeMeaning + ')' : ''}</td></tr>
                      )}
                      {result.paymentReference && (
                        <tr><td style={tdStyle}>{t.paymentReference}</td><td style={tdStyle}><strong>{result.paymentReference}</strong></td></tr>
                      )}
                      {result.suggestedForm && (
                        <tr><td style={tdStyle}>{t.suggestedForm}</td><td style={tdStyle}><strong>{result.suggestedForm}</strong></td></tr>
                      )}
                      <tr><td style={tdStyle}>{t.checkDigit}</td><td style={tdStyle}><strong>{t.noCheckDigit}</strong></td></tr>
                    </tbody>
                  </table>
                </div>
                <p style={{ fontSize: '0.85rem', color: '#6b7280', margin: '8px 0 0' }}>{t.structureHint}</p>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => copyText(result.canonical, 'number')} style={primaryBtnStyle}>{copied === 'number' ? t.copied : t.copyNumber}</button>
                <button type="button" onClick={() => downloadFile('botswana-burs-tin-result.txt', singleTxt, 'text/plain;charset=utf-8')} style={btnStyle}>{t.downloadTxt}</button>
              </div>
            </div>
          ) : result && result.error && text.trim() ? (
            <div style={{ marginTop: 16 }}>
              <p style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0 0 4px', color: verdictColor('invalid') }}>{t.invalidTitle}</p>
              <p style={{ ...errorStyle, margin: 0 }}>{result.error}</p>
              {(result.warnings || []).map((w) => (
                <p key={w} style={{ ...warningStyle, marginTop: 8 }}>{w}</p>
              ))}
              {result.kindLabel && (
                <p style={{ fontSize: '0.92rem', margin: '8px 0 0', color: '#374151' }}>{result.kindLabel}</p>
              )}
            </div>
          ) : (
            <p style={{ color: '#6b7280', fontSize: '0.9rem', marginTop: 16 }}>{t.empty}</p>
          )}

          <div style={{ marginTop: 20 }}>
            <p style={{ fontWeight: 700, margin: '0 0 4px' }}>{t.referenceTitle}</p>
            <div style={{ overflowX: 'auto' }}>
              <table style={tableStyle}>
                <thead>
                  <tr>
                    <th style={thStyle}>{t.colCode}</th>
                    <th style={thStyle}>{t.colMeaning}</th>
                  </tr>
                </thead>
                <tbody>
                  {referenceRows.map((row) => (
                    <tr key={row.code}>
                      <td style={tdStyle}><strong>{row.code}</strong></td>
                      <td style={tdStyle}>{row.meaning}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p style={{ fontSize: '0.85rem', color: '#6b7280', margin: '8px 0 0' }}>{t.referenceNote}</p>
          </div>
        </div>
      )}

      {mode === 'bulk' && (
        <div>
          <label htmlFor="bwtin-bulk" style={labelStyle}>{t.bulkLabel}</label>
          <textarea
            id="bwtin-bulk"
            rows={6}
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            placeholder={t.bulkPlaceholder}
            style={{ ...inputStyle, marginTop: 6, fontFamily: 'inherit', resize: 'vertical' }}
          />
          {bulk && bulk.rows.length ? (
            <div style={{ marginTop: 16 }}>
              <p style={{ fontSize: '0.95rem', fontWeight: 700, margin: '0 0 4px' }}>
                {fill(t.bulkCount, { n: bulk.rows.length, v: bulk.validCount, w: bulk.warningCount, i: bulk.invalidCount })}
              </p>
              {bulk.truncated && <p style={{ fontSize: '0.88rem', color: '#b45309', margin: '0 0 4px' }}>{t.bulkTruncated}</p>}
              <div style={{ overflowX: 'auto' }}>
                <table style={tableStyle}>
                  <thead>
                    <tr>
                      <th style={thStyle}>{t.colInput}</th>
                      <th style={thStyle}>{t.colVerdict}</th>
                      <th style={thStyle}>{t.colCanonical}</th>
                      <th style={thStyle}>{t.colReason}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bulk.rows.map((row, i) => (
                      <tr key={i}>
                        <td style={tdStyle}>{row.input}</td>
                        <td style={tdStyle}><strong style={{ color: verdictColor(row.status) }}>{verdictLabel(row.status)}</strong></td>
                        <td style={tdStyle}>{row.canonical || ''}{row.holderType ? ' ' + row.holderType : ''}</td>
                        <td style={tdStyle}>
                          {row.status === 'valid' ? (
                            <span>{(row.notes || []).join(' ')}</span>
                          ) : (
                            <span style={{ color: verdictColor(row.status) }}>{row.error || (row.warnings || []).join(' ')}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => copyText(bulkTextOut, 'bulk')} style={primaryBtnStyle}>{copied === 'bulk' ? t.copied : t.copyAll}</button>
                <button type="button" onClick={() => downloadFile('botswana-burs-tin-results.csv', bulkCsv, 'text/csv;charset=utf-8')} style={btnStyle}>{t.downloadCsv}</button>
              </div>
            </div>
          ) : (
            <p style={{ color: '#6b7280', fontSize: '0.9rem', marginTop: 16 }}>{t.bulkEmpty}</p>
          )}
        </div>
      )}

      <p style={{ fontSize: '0.9rem', color: '#374151', lineHeight: 1.7, margin: '16px 0 12px', background: '#fef9c3', border: '1px solid #fde68a', borderRadius: 8, padding: '10px 12px' }}>
        {t.note}
      </p>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginTop: 24 }}>🔒 {t.privacy}</p>

      <div style={{ marginTop: 20 }}>
        <p style={{ fontWeight: 700, marginBottom: 8 }}>{t.seeAlso}</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {t.siblings.map((s) => (
            <Link key={s.href} href={s.href} style={{ ...btnStyle, textDecoration: 'none', color: '#1d4ed8' }}>{s.label}</Link>
          ))}
        </div>
      </div>
    </div>
  );
}
