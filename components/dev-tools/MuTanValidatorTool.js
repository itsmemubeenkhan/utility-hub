'use client';
/* Mauritius TAN Validator: check the 8-numeral Tax Account
   Number issued by the Mauritius Revenue Authority (MRA),
   defined in section 2 of the Income Tax Act 1995. The first
   digit decodes the holder class: individuals 1, 5, 7 or 8,
   entities 2 or 3; first digits 0, 4, 6 and 9 are unassigned
   and invalid. No check digit is published, so this is a
   format-only check and a pass never proves the TAN was issued
   or is registered; the MRA offers no public online TAN
   verification tool. The VAT Registration Number is the same
   as the TAN, and the MRA quarterly List of VAT Registered
   Persons is the official supplier check. A letter plus digits
   warns as a BRN shape (C company, I individual) and 14
   characters warns as the NID/NIC. Samples are illustrative
   only. Bulk mode checks up to 100 numbers with .csv download.
   100% in your browser, nothing uploaded. */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  validateMuTan,
  bulkValidateMuTan,
  MU_FORMATS,
  SAMPLE_MU_NUMBERS,
} from '@/lib/mu-tan-utils';

const STR = {
  en: {
    modeTitle: 'Validate a Mauritius TAN',
    modeValidate: 'Validate',
    modeBulk: 'Bulk mode',
    label: 'TAN (8 numerals: first digit decodes individual or entity)',
    placeholder: 'Paste a number, for example: 13579246',
    sample: 'Sample numbers (illustrative only, not issued numbers)',
    sampleKinds: { individual1: 'Individual 1', individual5: 'Individual 5', individual7: 'Individual 7', individual8: 'Individual 8', entity2: 'Entity 2', entity3: 'Entity 3', brnCompany: 'BRN shape', unassigned: 'Unassigned first digit' },
    clear: 'Clear',
    copyNumber: 'Copy number',
    downloadTxt: 'Download .txt',
    copied: 'Copied!',
    empty: 'Paste a TAN and the verdict appears here live, with the holder class decoded from the first digit. Try the illustrative example: 13579246.',
    validTitle: 'Valid TAN format',
    warningTitle: 'Warning: check this number',
    invalidTitle: 'Invalid TAN',
    validLine: 'This number is 8 numerals and its first digit decodes to a documented holder class. No check digit is published for the TAN, so this proves format only, not that it was issued, that it is registered, or that it belongs to the presenter; the MRA record is authoritative and the MRA offers no public online TAN verification tool.',
    breakdownTitle: 'Number breakdown',
    formatted: 'Grouped form',
    canonical: 'Canonical form',
    compact: 'Compact form (no separators)',
    kind: 'Number type',
    typeDigit: 'First digit',
    holderType: 'Holder type',
    serial: 'Remaining digits (7)',
    digitCount: 'Digit count',
    checkDigit: 'Check digit',
    checkDigitNone: 'None published (format-only check)',
    structureHint: 'Structure: exactly 8 numerals. The first digit decodes the holder class: individuals start with 1, 5, 7 or 8 and entities start with 2 or 3, while first digits 0, 4, 6 and 9 are unassigned and invalid. No check digit is published (the OECD Mauritius TIN sheet gives only the leading-digit rule), so there is no checksum to verify. The VAT Registration Number is the same as the TAN.',
    referenceTitle: 'Format reference',
    colCode: 'Format',
    colMeaning: 'Meaning',
    referenceNote: 'Worked examples: the illustrative 13579246 decodes as an individual (first digit 1) and the illustrative 24681357 decodes as an entity (first digit 2). The illustrative 43579246 is invalid because first digit 4 is unassigned, C24681357 is a BRN shape (C for company), and a 14-character entry matches the NID/NIC, not a TAN.',
    bulkLabel: 'One Mauritius number per line (up to 100)',
    bulkPlaceholder: '13579246\n24681357\nC24681357\n43579246',
    bulkEmpty: 'Paste one Mauritius number per line above and the verdicts appear here, one per line, with the canonical form and type.',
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
    note: 'Honest limits: a pass proves the 8 numerals follow the TAN format, never that the TAN was issued, that it is registered, or that it belongs to the person presenting it, and the MRA offers no public online TAN verification tool. The VAT Registration Number is the same as the TAN; to check a supplier, use the quarterly List of VAT Registered Persons published by the MRA (name, trading name, BRN, VAT number). Do not confuse the TAN with the BRN (letter plus digits, C company or I individual) or the 14-character NID/NIC. A TAN is personal or business data, so only check numbers you are entitled to handle.',
    privacy: 'Privacy: every check runs locally in your browser. Nothing you type is uploaded, stored or seen by anyone else.',
    seeAlso: 'More validators',
    siblings: [
      { href: '/tools/mozambique-nuit-validator', label: 'Mozambique NUIT Validator' },
      { href: '/tools/botswana-tin-validator', label: 'Botswana BURS TIN Validator' },
      { href: '/tools/rwanda-tin-validator', label: 'Rwanda RRA TIN Validator' },
      { href: '/tools/zimbabwe-tin-validator', label: 'Zimbabwe ZIMRA TIN Validator' },
      { href: '/tools/nigeria-tin-validator', label: 'Nigeria TIN / Tax ID Validator' },
      { href: '/tools/south-africa-tax-number-validator', label: 'South Africa SARS Tax Number Validator' },
      { href: '/tools/kenya-kra-pin-validator', label: 'Kenya KRA PIN Validator' },
      { href: '/tools/ghana-card-pin-validator', label: 'Ghana Card PIN Validator' },
      { href: '/tools/routing-number-validator', label: 'Routing Number Validator' },
      { href: '/tools/swift-bic-code-validator', label: 'SWIFT BIC Code Validator' },
    ],
  },
  es: {
    modeTitle: 'Valida un TAN de Mauricio',
    modeValidate: 'Validar',
    modeBulk: 'Modo masivo',
    label: 'TAN (8 dígitos: el primer dígito decodifica persona individual o entidad)',
    placeholder: 'Pega un número, por ejemplo: 13579246',
    sample: 'Números de ejemplo (solo ilustrativos, no son números emitidos)',
    sampleKinds: { individual1: 'Individual 1', individual5: 'Individual 5', individual7: 'Individual 7', individual8: 'Individual 8', entity2: 'Entidad 2', entity3: 'Entidad 3', brnCompany: 'Forma BRN', unassigned: 'Primer dígito no asignado' },
    clear: 'Limpiar',
    copyNumber: 'Copiar número',
    downloadTxt: 'Descargar .txt',
    copied: '¡Copiado!',
    empty: 'Pega un TAN y el veredicto aparece aquí en vivo, con la clase del titular decodificada del primer dígito. Prueba el ejemplo ilustrativo: 13579246.',
    validTitle: 'Formato de TAN válido',
    warningTitle: 'Advertencia: revisa este número',
    invalidTitle: 'TAN inválido',
    validLine: 'Este número tiene 8 dígitos y su primer dígito decodifica una clase de titular documentada. No hay dígito de control publicado para el TAN, así que esto prueba solo el formato, no que haya sido emitido, que esté registrado, o que pertenezca a quien lo presenta; el registro de la MRA es la autoridad y la MRA no ofrece una herramienta pública en línea de verificación del TAN.',
    breakdownTitle: 'Desglose del número',
    formatted: 'Forma agrupada',
    canonical: 'Forma canónica',
    compact: 'Forma compacta (sin separadores)',
    kind: 'Tipo de número',
    typeDigit: 'Primer dígito',
    holderType: 'Tipo de titular',
    serial: 'Dígitos restantes (7)',
    digitCount: 'Cantidad de dígitos',
    checkDigit: 'Dígito de control',
    checkDigitNone: 'Ninguno publicado (solo formato)',
    structureHint: 'Estructura: exactamente 8 dígitos. El primer dígito decodifica la clase del titular: las personas individuales empiezan con 1, 5, 7 u 8 y las entidades empiezan con 2 o 3, mientras que los primeros dígitos 0, 4, 6 y 9 no están asignados y son inválidos. No hay dígito de control publicado (la ficha TIN de Mauricio de la OCDE da solo la regla del primer dígito), así que no hay checksum que verificar. El número de registro VAT es el mismo que el TAN.',
    referenceTitle: 'Referencia de formato',
    colCode: 'Formato',
    colMeaning: 'Significado',
    referenceNote: 'Ejemplos: el ilustrativo 13579246 decodifica como persona individual (primer dígito 1) y el ilustrativo 24681357 decodifica como entidad (primer dígito 2). El ilustrativo 43579246 es inválido porque el primer dígito 4 no está asignado, C24681357 es una forma de BRN (C para empresa), y una entrada de 14 caracteres coincide con el NID/NIC, no con un TAN.',
    bulkLabel: 'Un número de Mauricio por línea (hasta 100)',
    bulkPlaceholder: '13579246\n24681357\nC24681357\n43579246',
    bulkEmpty: 'Pega un número de Mauricio por línea arriba y los veredictos aparecen aquí, uno por línea, con la forma canónica y el tipo.',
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
    note: 'Límites honestos: un aprobado prueba que los 8 dígitos siguen el formato del TAN, nunca que el TAN haya sido emitido, que esté registrado, o que pertenezca a la persona que lo presenta, y la MRA no ofrece una herramienta pública en línea de verificación del TAN. El número de registro VAT es el mismo que el TAN; para comprobar un proveedor, usa la lista trimestral de personas registradas en VAT que publica la MRA (nombre, nombre comercial, BRN, número VAT). No confundas el TAN con el BRN (letra más dígitos, C empresa o I persona individual) ni con el NID/NIC de 14 caracteres. Un TAN es un dato personal o comercial, así que solo comprueba números que tengas derecho a manejar.',
    privacy: 'Privacidad: cada comprobación corre localmente en tu navegador. Nada de lo que escribes se sube, se guarda ni lo ve nadie más.',
    seeAlso: 'Más validadores',
    siblings: [
      { href: '/es/tools/validador-nuit-mozambique', label: 'Validador de NUIT de Mozambique' },
      { href: '/es/tools/validador-tin-botsuana', label: 'Validador de TIN de BURS de Botsuana' },
      { href: '/es/tools/validador-tin-ruanda', label: 'Validador de TIN de la RRA de Ruanda' },
      { href: '/es/tools/validador-tin-zimbabue', label: 'Validador de TIN de ZIMRA de Zimbabue' },
      { href: '/es/tools/validador-tin-nigeria', label: 'Validador de TIN / Tax ID de Nigeria' },
      { href: '/es/tools/validador-numero-tributario-sudafrica', label: 'Validador de Número Tributario SARS de Sudáfrica' },
      { href: '/es/tools/validador-pin-kra-kenia', label: 'Validador de PIN KRA de Kenia' },
      { href: '/es/tools/validador-de-ghana-card-pin', label: 'Validador de PIN de Ghana Card' },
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

export default function MuTanValidatorTool({ lang = 'en' }) {
  const t = STR[lang] || STR.en;
  const [mode, setMode] = useState('validate');
  const [text, setText] = useState('13579246');
  const [bulkText, setBulkText] = useState('');
  const [copied, setCopied] = useState('');

  const result = useMemo(
    () => (mode === 'validate' ? validateMuTan(text, lang) : null),
    [mode, text, lang],
  );
  const bulk = useMemo(
    () => (mode === 'bulk' ? bulkValidateMuTan(bulkText, lang) : null),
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
        result.typeDigit ? t.typeDigit + ': ' + result.typeDigit : '',
        result.prefixMeaning || '',
        result.holderType ? t.holderType + ': ' + result.holderType : '',
        result.serial ? t.serial + ': ' + result.serial : '',
        result.digitCount != null ? t.digitCount + ': ' + result.digitCount : '',
        t.checkDigit + ': ' + t.checkDigitNone,
        result.compact ? t.compact + ': ' + result.compact : '',
        ...(result.notes || []),
      ]
        .filter(Boolean)
        .join('\n') + '\n'
    : '';

  const bulkCsv = bulk
    ? 'number,verdict,canonical,compact,number_type,first_digit,holder_type,remaining_digits,digit_count,reason\n' +
      bulk.rows
        .map((r) =>
          [
            r.input,
            r.status,
            r.canonical || '',
            r.compact || '',
            r.kind || '',
            r.typeDigit || '',
            r.holderType || '',
            r.serial || '',
            r.digitCount != null ? r.digitCount : '',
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

  const referenceRows = MU_FORMATS.map((r) => ({ code: r.code, meaning: r[lang] || r.en }));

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
          <label htmlFor="mutan-input" style={labelStyle}>{t.label}</label>
          <input
            id="mutan-input"
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t.placeholder}
            style={{ ...inputStyle, marginTop: 6, letterSpacing: '0.04em' }}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12, alignItems: 'center' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{t.sample}:</span>
            {SAMPLE_MU_NUMBERS.map((s) => (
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
                      {result.typeDigit ? (
                        <tr><td style={tdStyle}>{t.typeDigit}</td><td style={tdStyle}><strong>{result.typeDigit}</strong>{result.prefixMeaning ? ' (' + result.prefixMeaning + ')' : ''}</td></tr>
                      ) : (
                        <tr><td style={tdStyle}>{t.kind}</td><td style={tdStyle}>{result.prefixMeaning}</td></tr>
                      )}
                      <tr><td style={tdStyle}>{t.holderType}</td><td style={tdStyle}><strong>{result.holderType}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.serial}</td><td style={tdStyle}><strong>{result.serial}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.digitCount}</td><td style={tdStyle}><strong>{result.digitCount}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.checkDigit}</td><td style={tdStyle}><strong>{t.checkDigitNone}</strong></td></tr>
                    </tbody>
                  </table>
                </div>
                <p style={{ fontSize: '0.85rem', color: '#6b7280', margin: '8px 0 0' }}>{t.structureHint}</p>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => copyText(result.canonical, 'number')} style={primaryBtnStyle}>{copied === 'number' ? t.copied : t.copyNumber}</button>
                <button type="button" onClick={() => downloadFile('mauritius-tan-result.txt', singleTxt, 'text/plain;charset=utf-8')} style={btnStyle}>{t.downloadTxt}</button>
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
          <label htmlFor="mutan-bulk" style={labelStyle}>{t.bulkLabel}</label>
          <textarea
            id="mutan-bulk"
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
                <button type="button" onClick={() => downloadFile('mauritius-tan-results.csv', bulkCsv, 'text/csv;charset=utf-8')} style={btnStyle}>{t.downloadCsv}</button>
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
