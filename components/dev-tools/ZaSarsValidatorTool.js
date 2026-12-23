'use client';
/* South Africa SARS Tax Number Validator: validate a SARS
   reference number and decode its type from the first
   character. Income tax (the TIN) starts 0, 1, 2 or 3 for an
   individual or trust and 9 for a company or close
   corporation, VAT starts 4, PAYE starts 7, SDL starts with
   L and UIF starts with U, each 10 characters with a
   modulus-10 check digit last (a leading 7, L or U is read
   as 4 in the calculation). Examples: income tax
   0001339050, VAT 4123456784, PAYE 7230767891, SDL
   L230767891, UIF U230767891. Passing the check digit
   proves good form only, never that SARS issued the number,
   that it is active, or that it belongs to the presenter;
   SARS does not disclose tax numbers to third parties,
   compliance status is a TCS PIN on eFiling and VAT vendors
   are checked with the SARS VAT Vendor Search. A CIPC
   company registration number and the 13-digit SA ID number
   are different numbers. Spaces and hyphens are stripped,
   lowercase is accepted, a 9-character entry shows the
   completing check digit as a warning, and bulk mode checks
   up to 100 numbers with .csv download. A tax number is
   personal data, so only check one you are entitled to
   handle. 100% in your browser, nothing uploaded. */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  validateZaSars,
  bulkValidateZaSars,
  ZA_FORMATS,
  SAMPLE_ZA_NUMBERS,
} from '@/lib/za-sars-utils';

const STR = {
  en: {
    modeTitle: 'Validate a South Africa SARS tax number',
    modeValidate: 'Validate',
    modeBulk: 'Bulk mode',
    label: 'SARS tax number (income tax, VAT, PAYE, SDL or UIF)',
    placeholder: 'Paste a number, for example: 0001339050',
    sample: 'Sample numbers (SARS documentation and illustrative examples only)',
    sampleKinds: { individual: 'Income tax individual', company: 'Income tax company', vat: 'VAT', paye: 'PAYE', sdl: 'SDL', uif: 'UIF', invalidCheck: 'Wrong check digit' },
    clear: 'Clear',
    copyNumber: 'Copy number',
    downloadTxt: 'Download .txt',
    copied: 'Copied!',
    empty: 'Paste a SARS tax number and the verdict appears here live, with the type, taxpayer kind and check digit decoded. Try the SARS documentation example: 0001339050.',
    validTitle: 'Valid SARS number format',
    warningTitle: 'Warning: check this number',
    invalidTitle: 'Invalid SARS number',
    validLine: 'This number is correctly formed and its modulus-10 check digit matches. That proves it is typo-free only, not that SARS issued it, that it is active, or that it belongs to the presenter.',
    breakdownTitle: 'Number breakdown',
    formatted: 'Canonical form',
    compact: 'Compact form (no separators)',
    kind: 'Number type',
    prefix: 'First character',
    holderType: 'Taxpayer kind',
    serial: 'Middle digits (positions 2 to 9)',
    serialLength: 'Middle digits length',
    checkChar: 'Check digit (position 10)',
    expectedCheck: 'Expected check digit',
    actualCheck: 'Actual check digit',
    structureHint: 'Structure: exactly 10 characters. Income tax starts 0, 1, 2 or 3 for an individual or trust and 9 for a company or close corporation, VAT starts 4, PAYE starts 7, SDL starts with L and UIF starts with U. The 10th character is a modulus-10 check digit, and a leading 7, L or U is read as 4 in that calculation.',
    referenceTitle: 'Format reference',
    colCode: 'Format',
    colMeaning: 'Meaning',
    referenceNote: 'Worked example: 0001339050 decodes as an income tax number for an individual or trust, middle digits 00133905 and check digit 0, which matches the modulus-10 calculation. L230767891 decodes as an SDL reference with the L read as 4 for the check digit. The SARS info-sheet example 0123456789 fails, because its expected check digit is 2, not 9.',
    bulkLabel: 'One SARS number per line (up to 100)',
    bulkPlaceholder: '0001339050\n4123456784\nL230767891\n0123456789',
    bulkEmpty: 'Paste one SARS number per line above and the verdicts appear here, one per line, with the canonical form and type.',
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
    note: 'Honest limits: passing the check digit proves the number is well formed and typo-free, never that SARS issued it, that it is active, or that it belongs to the person presenting it. SARS does not disclose tax numbers to third parties. Compliance status is checked with a TCS PIN on eFiling, and VAT vendors with the SARS VAT Vendor Search. A CIPC company registration number (YYYY/NNNNNN/NN) and the 13-digit South African ID number are different numbers, not this tool. A tax number is personal data, so only check numbers you are entitled to handle.',
    privacy: 'Privacy: every check runs locally in your browser. Nothing you type is uploaded, stored or seen by anyone else.',
    seeAlso: 'More validators',
    siblings: [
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
    modeTitle: 'Valida un número tributario SARS de Sudáfrica',
    modeValidate: 'Validar',
    modeBulk: 'Modo masivo',
    label: 'Número tributario SARS (renta, VAT, PAYE, SDL o UIF)',
    placeholder: 'Pega un número, por ejemplo: 0001339050',
    sample: 'Números de ejemplo (solo ejemplos de documentación SARS e ilustrativos)',
    sampleKinds: { individual: 'Renta persona', company: 'Renta empresa', vat: 'VAT', paye: 'PAYE', sdl: 'SDL', uif: 'UIF', invalidCheck: 'Dígito de control incorrecto' },
    clear: 'Limpiar',
    copyNumber: 'Copiar número',
    downloadTxt: 'Descargar .txt',
    copied: '¡Copiado!',
    empty: 'Pega un número tributario SARS y el veredicto aparece aquí en vivo, con el tipo, la clase de contribuyente y el dígito de control decodificados. Prueba el ejemplo de la documentación de SARS: 0001339050.',
    validTitle: 'Formato de número SARS válido',
    warningTitle: 'Advertencia: revisa este número',
    invalidTitle: 'Número SARS inválido',
    validLine: 'Este número está bien formado y su dígito de control módulo 10 coincide. Eso prueba solo que no tiene errores de tecleo, no que SARS lo haya emitido, que esté activo o que pertenezca a quien lo presenta.',
    breakdownTitle: 'Desglose del número',
    formatted: 'Forma canónica',
    compact: 'Forma compacta (sin separadores)',
    kind: 'Tipo de número',
    prefix: 'Primer carácter',
    holderType: 'Clase de contribuyente',
    serial: 'Dígitos centrales (posiciones 2 a 9)',
    serialLength: 'Longitud de los dígitos centrales',
    checkChar: 'Dígito de control (posición 10)',
    expectedCheck: 'Dígito de control esperado',
    actualCheck: 'Dígito de control real',
    structureHint: 'Estructura: exactamente 10 caracteres. El impuesto sobre la renta empieza con 0, 1, 2 o 3 para una persona o fideicomiso y con 9 para una empresa o sociedad cerrada, el VAT empieza con 4, PAYE empieza con 7, SDL empieza con L y UIF empieza con U. El décimo carácter es un dígito de control módulo 10, y un 7, L o U inicial se lee como 4 en ese cálculo.',
    referenceTitle: 'Referencia de formato',
    colCode: 'Formato',
    colMeaning: 'Significado',
    referenceNote: 'Ejemplo calculado: 0001339050 se decodifica como un número de impuesto sobre la renta para una persona o fideicomiso, dígitos centrales 00133905 y dígito de control 0, que coincide con el cálculo módulo 10. L230767891 se decodifica como una referencia SDL con la L leída como 4 para el dígito de control. El ejemplo de hoja informativa de SARS 0123456789 falla, porque su dígito de control esperado es 2, no 9.',
    bulkLabel: 'Un número SARS por línea (hasta 100)',
    bulkPlaceholder: '0001339050\n4123456784\nL230767891\n0123456789',
    bulkEmpty: 'Pega un número SARS por línea arriba y los veredictos aparecen aquí, uno por línea, con la forma canónica y el tipo.',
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
    note: 'Límites honestos: pasar el dígito de control prueba que el número está bien formado y sin errores de tecleo, nunca que SARS lo haya emitido, que esté activo o que pertenezca a la persona que lo presenta. SARS no revela números tributarios a terceros. El estado de cumplimiento se comprueba con un PIN TCS en eFiling, y los proveedores VAT con la búsqueda de proveedores VAT de SARS. El número de registro de empresa CIPC (YYYY/NNNNNN/NN) y el número de identidad sudafricano de 13 dígitos son números distintos, no esta herramienta. Un número tributario es un dato personal, así que solo comprueba números que tengas derecho a manejar.',
    privacy: 'Privacidad: cada comprobación corre localmente en tu navegador. Nada de lo que escribes se sube, se guarda ni lo ve nadie más.',
    seeAlso: 'Más validadores',
    siblings: [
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

export default function ZaSarsValidatorTool({ lang = 'en' }) {
  const t = STR[lang] || STR.en;
  const [mode, setMode] = useState('validate');
  const [text, setText] = useState('0001339050');
  const [bulkText, setBulkText] = useState('');
  const [copied, setCopied] = useState('');

  const result = useMemo(
    () => (mode === 'validate' ? validateZaSars(text, lang) : null),
    [mode, text, lang],
  );
  const bulk = useMemo(
    () => (mode === 'bulk' ? bulkValidateZaSars(bulkText, lang) : null),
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
        result.expectedCheckDigit != null ? t.expectedCheck + ': ' + result.expectedCheckDigit : '',
        result.actualCheckDigit != null ? t.actualCheck + ': ' + result.actualCheckDigit : '',
        result.compact ? t.compact + ': ' + result.compact : '',
        ...(result.notes || []),
      ]
        .filter(Boolean)
        .join('\n') + '\n'
    : '';

  const bulkCsv = bulk
    ? 'number,verdict,canonical,compact,number_type,first_character,taxpayer_kind,middle_digits,expected_check_digit,actual_check_digit,reason\n' +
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
            r.expectedCheckDigit != null ? r.expectedCheckDigit : '',
            r.actualCheckDigit != null ? r.actualCheckDigit : '',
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

  const referenceRows = ZA_FORMATS.map((r) => ({ code: r.code, meaning: r[lang] || r.en }));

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
          <label htmlFor="zasars-input" style={labelStyle}>{t.label}</label>
          <input
            id="zasars-input"
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t.placeholder}
            style={{ ...inputStyle, marginTop: 6, letterSpacing: '0.04em' }}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12, alignItems: 'center' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{t.sample}:</span>
            {SAMPLE_ZA_NUMBERS.map((s) => (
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
                      <tr><td style={tdStyle}>{t.formatted}</td><td style={tdStyle}><strong>{result.canonical}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.compact}</td><td style={tdStyle}><strong>{result.compact}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.kind}</td><td style={tdStyle}><strong>{result.kindLabel}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.prefix}</td><td style={tdStyle}><strong>{result.prefix}</strong>{result.prefixMeaning ? ' (' + result.prefixMeaning + ')' : ''}</td></tr>
                      <tr><td style={tdStyle}>{t.holderType}</td><td style={tdStyle}><strong>{result.holderType}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.serial}</td><td style={tdStyle}><strong>{result.serial}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.serialLength}</td><td style={tdStyle}><strong>{result.serialLength}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.checkChar}</td><td style={tdStyle}><strong>{result.checkDigit}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.expectedCheck}</td><td style={tdStyle}><strong>{result.expectedCheckDigit}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.actualCheck}</td><td style={tdStyle}><strong>{result.actualCheckDigit != null ? result.actualCheckDigit : ''}</strong></td></tr>
                    </tbody>
                  </table>
                </div>
                <p style={{ fontSize: '0.85rem', color: '#6b7280', margin: '8px 0 0' }}>{t.structureHint}</p>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => copyText(result.canonical, 'number')} style={primaryBtnStyle}>{copied === 'number' ? t.copied : t.copyNumber}</button>
                <button type="button" onClick={() => downloadFile('south-africa-sars-tax-number-result.txt', singleTxt, 'text/plain;charset=utf-8')} style={btnStyle}>{t.downloadTxt}</button>
              </div>
            </div>
          ) : result && result.error && text.trim() ? (
            <div style={{ marginTop: 16 }}>
              <p style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0 0 4px', color: verdictColor('invalid') }}>{t.invalidTitle}</p>
              <p style={{ ...errorStyle, margin: 0 }}>{result.error}</p>
              {(result.warnings || []).map((w) => (
                <p key={w} style={{ ...warningStyle, marginTop: 8 }}>{w}</p>
              ))}
              {result.expectedCheckDigit != null && (
                <p style={{ fontSize: '0.92rem', margin: '8px 0 0', color: '#374151' }}>
                  {t.expectedCheck}: <strong>{result.expectedCheckDigit}</strong>
                  {result.actualCheckDigit != null ? ' · ' + t.actualCheck + ': ' + result.actualCheckDigit : ''}
                  {result.kindLabel ? ' · ' + result.kindLabel : ''}
                </p>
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
          <label htmlFor="zasars-bulk" style={labelStyle}>{t.bulkLabel}</label>
          <textarea
            id="zasars-bulk"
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
                <button type="button" onClick={() => downloadFile('south-africa-sars-tax-number-results.csv', bulkCsv, 'text/csv;charset=utf-8')} style={btnStyle}>{t.downloadCsv}</button>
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
