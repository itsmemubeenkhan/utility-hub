'use client';
/* RFC Validator: validate a 12- or 13-character Mexican RFC
   (Registro Federal de Contribuyentes) with the weighted check
   digit (weights 13 down to 2 over the value table 0-9, A-Z
   including & and Ñ, space = 37), decode the date, show the
   field-by-field breakdown and the full weighted-sum working,
   compute a missing check digit from an 11- or 12-character
   prefix, and bulk-validate up to 100 RFCs with .csv download.
   A persona moral pads one leading space, so its 11 characters
   become 12 before the same weights apply. The two generic SAT
   RFCs (XAXX010101000, XEXX010101000) are recognised explicitly.
   A valid check digit proves the RFC is well-formed only, never
   that it is registered or active with the SAT: only the SAT's
   own lookup confirms registration. An RFC is personal data,
   so only check an RFC you are entitled to handle.
   100% in your browser, nothing is uploaded. */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  validateRfc,
  computeCheckDigit,
  bulkValidateRfc,
  SAMPLE_RFCS,
} from '@/lib/rfc-utils';

const STR = {
  en: {
    modeTitle: 'Validate an RFC',
    modeValidate: 'Validate',
    modeCheckDigit: 'Check-digit mode',
    modeBulk: 'Bulk mode',
    rfcLabel: 'RFC (12 or 13 characters)',
    rfcPlaceholder: 'Paste an RFC, for example: GODE561231GR8',
    sample: 'Sample RFCs',
    clear: 'Clear',
    copyRfc: 'Copy RFC',
    downloadTxt: 'Download .txt',
    copied: 'Copied!',
    empty: 'Paste a 12- or 13-character RFC and the verdict appears here live, with the decoded date, the field breakdown and the full weighted-sum working. Try the sample: GODE561231GR8.',
    validTitle: 'Valid RFC',
    invalidTitle: 'Invalid RFC',
    validLine: 'The check digit matches. This RFC is well-formed.',
    genericTitle: 'Generic SAT RFC',
    breakdownTitle: 'RFC breakdown',
    type: 'Type',
    typeFisica: 'Persona física (person, 13 characters)',
    typeMoral: 'Persona moral (company, 12 characters)',
    nameLetters: 'Name letters',
    date: 'Date',
    homoclave: 'Homoclave',
    homoclaveNote: 'Assigned by the SAT, not computable',
    checkDigit: 'Check digit (last character)',
    expectedCheckDigit: 'Expected check digit',
    weightedSum: 'Weighted sum',
    remainder: 'Remainder (sum ÷ 11)',
    workingTitle: 'Weighted-sum working (weights 13 down to 2)',
    workingNote: 'A company RFC pads one leading space first, so its 11 characters become 12. Remainder 0 gives digit 0, remainder 1 gives the letter A, any other remainder gives 11 minus the remainder.',
    colPosition: '#',
    colChar: 'Character',
    colValue: 'Value',
    colWeight: 'Weight',
    colProduct: 'Product',
    checkDigitTitle: 'Compute the missing check digit',
    checkDigitLabel: 'RFC without its check digit (11 for a company, 12 for a person)',
    checkDigitPlaceholder: 'Type 11 or 12 characters, for example: GODE561231GR',
    checkDigitEmpty: 'Type the prefix and the missing check digit appears here, with the weighted sum shown.',
    checkDigitResult: 'Complete RFC',
    copyFull: 'Copy complete RFC',
    bulkLabel: 'One RFC per line (up to 100)',
    bulkPlaceholder: 'GODE561231GR8\nMAB9307148T4',
    bulkEmpty: 'Paste one RFC per line above and the verdicts appear here, one per line, with the decoded date for each row.',
    bulkCount: '{n} RFCs: {v} valid, {i} invalid',
    bulkTruncated: 'Only the first 100 lines were checked.',
    copyAll: 'Copy all results',
    downloadCsv: 'Download .csv',
    colInput: 'RFC',
    colVerdict: 'Verdict',
    colDate: 'Date',
    colType: 'Type',
    colReason: 'Reason',
    verdictValid: 'Valid',
    verdictInvalid: 'Invalid',
    note: 'A valid check digit proves the RFC is correctly formed only. It does not prove the RFC is registered with the SAT, active, or owned by the person or company on the invoice: only the SAT lookup can confirm registration. An RFC is personal data, so only check an RFC you are entitled to handle, and never paste someone else\'s RFC into a site you do not trust.',
    privacy: 'Privacy: every check runs locally in your browser. Nothing you type is uploaded, stored or seen by anyone else.',
    seeAlso: 'More validators',
    siblings: [
      { href: '/tools/curp-validator', label: 'CURP Validator' },
      { href: '/tools/clabe-validator', label: 'CLABE Validator' },
      { href: '/tools/pay-stub-generator', label: 'Pay Stub Generator' },
    ],
  },
  es: {
    modeTitle: 'Valida un RFC',
    modeValidate: 'Validar',
    modeCheckDigit: 'Modo de dígito de control',
    modeBulk: 'Modo masivo',
    rfcLabel: 'RFC (12 o 13 caracteres)',
    rfcPlaceholder: 'Pega un RFC, por ejemplo: GODE561231GR8',
    sample: 'RFCs de ejemplo',
    clear: 'Limpiar',
    copyRfc: 'Copiar RFC',
    downloadTxt: 'Descargar .txt',
    copied: '¡Copiado!',
    empty: 'Pega un RFC de 12 o 13 caracteres y el veredicto aparece aquí en vivo, con la fecha decodificada, el desglose de campos y el cálculo completo de la suma ponderada. Prueba el ejemplo: GODE561231GR8.',
    validTitle: 'RFC válido',
    invalidTitle: 'RFC inválido',
    validLine: 'El dígito de control coincide. Este RFC está bien formado.',
    genericTitle: 'RFC genérico del SAT',
    breakdownTitle: 'Desglose del RFC',
    type: 'Tipo',
    typeFisica: 'Persona física (13 caracteres)',
    typeMoral: 'Persona moral (empresa, 12 caracteres)',
    nameLetters: 'Letras del nombre',
    date: 'Fecha',
    homoclave: 'Homoclave',
    homoclaveNote: 'Asignada por el SAT, no se puede calcular',
    checkDigit: 'Dígito de control (último carácter)',
    expectedCheckDigit: 'Dígito de control esperado',
    weightedSum: 'Suma ponderada',
    remainder: 'Residuo (suma ÷ 11)',
    workingTitle: 'Cálculo de la suma ponderada (pesos del 13 al 2)',
    workingNote: 'Un RFC de empresa agrega primero un espacio al inicio, así sus 11 caracteres se convierten en 12. Residuo 0 da el dígito 0, residuo 1 da la letra A, cualquier otro residuo da 11 menos el residuo.',
    colPosition: '#',
    colChar: 'Carácter',
    colValue: 'Valor',
    colWeight: 'Peso',
    colProduct: 'Producto',
    checkDigitTitle: 'Calcula el dígito de control faltante',
    checkDigitLabel: 'RFC sin su dígito de control (11 para una empresa, 12 para una persona)',
    checkDigitPlaceholder: 'Escribe 11 o 12 caracteres, por ejemplo: GODE561231GR',
    checkDigitEmpty: 'Escribe el prefijo y el dígito de control faltante aparece aquí, con la suma ponderada a la vista.',
    checkDigitResult: 'RFC completo',
    copyFull: 'Copiar RFC completo',
    bulkLabel: 'Un RFC por línea (hasta 100)',
    bulkPlaceholder: 'GODE561231GR8\nMAB9307148T4',
    bulkEmpty: 'Pega un RFC por línea arriba y los veredictos aparecen aquí, uno por línea, con la fecha decodificada de cada fila.',
    bulkCount: '{n} RFCs: {v} válidos, {i} inválidos',
    bulkTruncated: 'Solo se comprobaron las primeras 100 líneas.',
    copyAll: 'Copiar todos los resultados',
    downloadCsv: 'Descargar .csv',
    colInput: 'RFC',
    colVerdict: 'Veredicto',
    colDate: 'Fecha',
    colType: 'Tipo',
    colReason: 'Motivo',
    verdictValid: 'Válido',
    verdictInvalid: 'Inválido',
    note: 'Un dígito de control válido prueba solo que el RFC está bien formado. No prueba que el RFC esté registrado ante el SAT, activo, ni que pertenezca a la persona o empresa de la factura: solo la consulta del SAT puede confirmar el registro. Un RFC es un dato personal, así que solo comprueba un RFC que tengas derecho a manejar, y nunca pegues el RFC de otra persona en un sitio en el que no confíes.',
    privacy: 'Privacidad: cada comprobación corre localmente en tu navegador. Nada de lo que escribes se sube, se guarda ni lo ve nadie más.',
    seeAlso: 'Más validadores',
    siblings: [
      { href: '/es/tools/validador-de-curp', label: 'Validador de CURP' },
      { href: '/es/tools/validador-de-clabe', label: 'Validador de CLABE' },
      { href: '/es/tools/generador-de-recibo-de-pago', label: 'Generador de Recibo de Pago' },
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

export default function RfcValidatorTool({ lang = 'en' }) {
  const t = STR[lang] || STR.en;
  const [mode, setMode] = useState('validate');
  const [rfcText, setRfcText] = useState('GODE561231GR8');
  const [prefix, setPrefix] = useState('GODE561231GR');
  const [bulkText, setBulkText] = useState('');
  const [copied, setCopied] = useState('');

  const result = useMemo(
    () => (mode === 'validate' ? validateRfc(rfcText, lang) : null),
    [mode, rfcText, lang],
  );

  const checkResult = useMemo(
    () => (mode === 'checkdigit' ? computeCheckDigit(prefix) : null),
    [mode, prefix],
  );

  const bulk = useMemo(
    () => (mode === 'bulk' ? bulkValidateRfc(bulkText, lang) : null),
    [mode, bulkText, lang],
  );

  const copyText = async (text, key) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(''), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  const loadSample = (sample) => {
    setMode('validate');
    setRfcText(sample);
  };

  const clearAll = () => {
    setRfcText('');
    setPrefix('');
    setBulkText('');
  };

  const fullRfc =
    checkResult && checkResult.checkDigit !== undefined
      ? prefix.replace(/[\s-]/g, '').toUpperCase() + String(checkResult.checkDigit)
      : '';

  const singleTxt = result && result.rfc
    ? [
        result.rfc,
        (result.valid ? t.verdictValid : t.verdictInvalid) +
          (result.error ? ': ' + result.error : ''),
        result.type ? t.type + ': ' + (result.type === 'fisica' ? t.typeFisica : t.typeMoral) : '',
        result.date ? t.date + ': ' + result.date : '',
        result.homoclave ? t.homoclave + ': ' + result.homoclave : '',
        result.checkDigit !== undefined ? t.checkDigit + ': ' + result.checkDigit : '',
        result.expectedCheckDigit !== undefined ? t.expectedCheckDigit + ': ' + result.expectedCheckDigit : '',
        result.sum !== undefined ? t.weightedSum + ': ' + result.sum : '',
        result.generic ? result.generic : '',
      ]
        .filter(Boolean)
        .join('\n') + '\n'
    : '';

  const bulkCsv = bulk
    ? 'rfc,valid,type,date,reason\n' +
      bulk.rows
        .map((r) =>
          [r.input, r.valid ? 'valid' : 'invalid', r.type || '', r.date || '', r.valid ? '' : r.error || '']
            .map(csvCell)
            .join(','),
        )
        .join('\n') +
      '\n'
    : '';

  const bulkTextOut = bulk
    ? bulk.rows
        .map((r) =>
          r.valid
            ? `${r.input} = ${t.verdictValid}${r.date ? ' (' + r.date + ')' : ''}${r.generic ? ' - ' + r.generic : ''}`
            : `${r.input}: ${r.error || t.verdictInvalid}`,
        )
        .join('\n')
    : '';

  return (
    <div>
      <h2 style={{ fontSize: '1.15rem', margin: '0 0 8px' }}>{t.modeTitle}</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        <button type="button" onClick={() => setMode('validate')} style={mode === 'validate' ? primaryBtnStyle : btnStyle}>{t.modeValidate}</button>
        <button type="button" onClick={() => setMode('checkdigit')} style={mode === 'checkdigit' ? primaryBtnStyle : btnStyle}>{t.modeCheckDigit}</button>
        <button type="button" onClick={() => setMode('bulk')} style={mode === 'bulk' ? primaryBtnStyle : btnStyle}>{t.modeBulk}</button>
        <button type="button" onClick={clearAll} style={btnStyle}>{t.clear}</button>
      </div>

      {mode === 'validate' && (
        <div>
          <label htmlFor="rfc-input" style={labelStyle}>{t.rfcLabel}</label>
          <input
            id="rfc-input"
            type="text"
            value={rfcText}
            onChange={(e) => setRfcText(e.target.value)}
            placeholder={t.rfcPlaceholder}
            style={{ ...inputStyle, marginTop: 6, letterSpacing: '0.04em', textTransform: 'uppercase' }}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12, alignItems: 'center' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{t.sample}:</span>
            {SAMPLE_RFCS.map((s) => (
              <button key={s} type="button" onClick={() => loadSample(s)} style={btnStyle}>{s}</button>
            ))}
          </div>

          {result && result.rfc ? (
            <div style={{ marginTop: 16 }}>
              <p
                style={{
                  fontSize: '1.25rem',
                  fontWeight: 700,
                  margin: '0 0 4px',
                  wordBreak: 'break-all',
                  color: result.valid ? '#15803d' : '#b91c1c',
                }}
              >
                {result.valid ? t.validTitle : t.invalidTitle}
              </p>
              <p style={{ fontSize: '0.95rem', margin: '0 0 12px' }}>
                {result.valid ? t.validLine : result.error}
              </p>

              {result.generic && (
                <p style={{ fontSize: '0.92rem', margin: '0 0 12px', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 8, padding: '10px 12px' }}>
                  <strong>{t.genericTitle}:</strong> {result.generic}
                </p>
              )}

              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: '10px 12px' }}>
                <p style={{ fontWeight: 700, margin: '0 0 6px' }}>{t.breakdownTitle}</p>
                <div style={{ overflowX: 'auto' }}>
                  <table style={tableStyle}>
                    <tbody>
                      <tr>
                        <td style={tdStyle}>{t.type}</td>
                        <td style={tdStyle}><strong>{result.type === 'fisica' ? t.typeFisica : t.typeMoral}</strong></td>
                      </tr>
                      <tr>
                        <td style={tdStyle}>{t.nameLetters}</td>
                        <td style={tdStyle}><strong>{result.nameLetters}</strong></td>
                      </tr>
                      {result.date && (
                        <tr>
                          <td style={tdStyle}>{t.date}</td>
                          <td style={tdStyle}><strong>{result.date}</strong></td>
                        </tr>
                      )}
                      {result.homoclave && (
                        <tr>
                          <td style={tdStyle}>{t.homoclave}</td>
                          <td style={tdStyle}><strong>{result.homoclave}</strong> <span style={{ color: '#6b7280', fontSize: '0.85rem' }}>({t.homoclaveNote})</span></td>
                        </tr>
                      )}
                      {result.checkDigit !== undefined && (
                        <tr>
                          <td style={tdStyle}>{t.checkDigit}</td>
                          <td style={tdStyle}><strong>{result.checkDigit}</strong></td>
                        </tr>
                      )}
                      {result.expectedCheckDigit !== undefined && (
                        <tr>
                          <td style={tdStyle}>{t.expectedCheckDigit}</td>
                          <td style={tdStyle}><strong>{result.expectedCheckDigit}</strong></td>
                        </tr>
                      )}
                      {result.sum !== undefined && (
                        <tr>
                          <td style={tdStyle}>{t.weightedSum}</td>
                          <td style={tdStyle}><strong>{result.sum}</strong></td>
                        </tr>
                      )}
                      {result.remainder !== undefined && (
                        <tr>
                          <td style={tdStyle}>{t.remainder}</td>
                          <td style={tdStyle}><strong>{result.remainder}</strong></td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {result.steps && (
                <div style={{ marginTop: 16 }}>
                  <p style={{ fontWeight: 700, margin: '0 0 4px' }}>{t.workingTitle}</p>
                  <p style={{ fontSize: '0.88rem', color: '#6b7280', margin: '0 0 4px' }}>{t.workingNote}</p>
                  <div style={{ overflowX: 'auto', maxHeight: 320, overflowY: 'auto' }}>
                    <table style={tableStyle}>
                      <thead>
                        <tr>
                          <th style={thStyle}>{t.colPosition}</th>
                          <th style={thStyle}>{t.colChar}</th>
                          <th style={thStyle}>{t.colValue}</th>
                          <th style={thStyle}>{t.colWeight}</th>
                          <th style={thStyle}>{t.colProduct}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.steps.map((s) => (
                          <tr key={s.position}>
                            <td style={tdStyle}>{s.position}</td>
                            <td style={tdStyle}>{s.char === ' ' ? '(space)' : s.char}</td>
                            <td style={tdStyle}>{s.value}</td>
                            <td style={tdStyle}>{s.weight}</td>
                            <td style={tdStyle}>
                              {s.value} × {s.weight} = {s.product}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p style={{ fontSize: '0.92rem', margin: '8px 0 0' }}>
                    {result.steps.map((s) => s.product).join(' + ')} = <strong>{result.sum}</strong>
                    {' → '}
                    {result.sum} % 11 = <strong>{result.remainder}</strong>
                    {' → '}
                    <strong>{result.expectedCheckDigit}</strong>
                  </p>
                </div>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => copyText(result.rfc, 'rfc')} style={primaryBtnStyle}>{copied === 'rfc' ? t.copied : t.copyRfc}</button>
                <button type="button" onClick={() => downloadFile('rfc-result.txt', singleTxt, 'text/plain;charset=utf-8')} style={btnStyle}>{t.downloadTxt}</button>
              </div>
            </div>
          ) : result && result.error ? (
            <p style={errorStyle}>{result.error}</p>
          ) : (
            <p style={{ color: '#6b7280', fontSize: '0.9rem', marginTop: 16 }}>{t.empty}</p>
          )}
        </div>
      )}

      {mode === 'checkdigit' && (
        <div>
          <h3 style={{ fontSize: '1rem', margin: '0 0 8px' }}>{t.checkDigitTitle}</h3>
          <label htmlFor="rfc-prefix" style={labelStyle}>{t.checkDigitLabel}</label>
          <input
            id="rfc-prefix"
            type="text"
            value={prefix}
            onChange={(e) => setPrefix(e.target.value)}
            placeholder={t.checkDigitPlaceholder}
            style={{ ...inputStyle, marginTop: 6, letterSpacing: '0.04em', textTransform: 'uppercase' }}
          />
          {checkResult && checkResult.checkDigit !== undefined ? (
            <div style={{ marginTop: 16 }}>
              <p style={{ fontSize: '0.95rem', fontWeight: 600, margin: '0 0 4px' }}>{t.checkDigitResult}</p>
              <p style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0 0 4px', wordBreak: 'break-all', color: '#1d4ed8' }}>
                {fullRfc}
              </p>
              <p style={{ fontSize: '0.92rem', margin: '0 0 8px' }}>
                {checkResult.type === 'fisica' ? t.typeFisica : t.typeMoral}
                {' · '}
                {t.weightedSum}: <strong>{checkResult.sum}</strong>
                {' → '}
                {t.checkDigit}: <strong>{checkResult.checkDigit}</strong>
              </p>
              <button type="button" onClick={() => copyText(fullRfc, 'full')} style={primaryBtnStyle}>{copied === 'full' ? t.copied : t.copyFull}</button>
            </div>
          ) : checkResult && checkResult.error ? (
            <p style={errorStyle}>{checkResult.error}</p>
          ) : (
            <p style={{ color: '#6b7280', fontSize: '0.9rem', marginTop: 16 }}>{t.checkDigitEmpty}</p>
          )}
        </div>
      )}

      {mode === 'bulk' && (
        <div>
          <label htmlFor="rfc-bulk" style={labelStyle}>{t.bulkLabel}</label>
          <textarea
            id="rfc-bulk"
            rows={6}
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            placeholder={t.bulkPlaceholder}
            style={{ ...inputStyle, marginTop: 6, fontFamily: 'inherit', resize: 'vertical', textTransform: 'uppercase' }}
          />
          {bulk && bulk.rows.length ? (
            <div style={{ marginTop: 16 }}>
              <p style={{ fontSize: '0.95rem', fontWeight: 700, margin: '0 0 4px' }}>
                {fill(t.bulkCount, { n: bulk.rows.length, v: bulk.validCount, i: bulk.invalidCount })}
              </p>
              {bulk.truncated && <p style={{ fontSize: '0.88rem', color: '#b45309', margin: '0 0 4px' }}>{t.bulkTruncated}</p>}
              <div style={{ overflowX: 'auto' }}>
                <table style={tableStyle}>
                  <thead>
                    <tr>
                      <th style={thStyle}>{t.colInput}</th>
                      <th style={thStyle}>{t.colVerdict}</th>
                      <th style={thStyle}>{t.colDate}</th>
                      <th style={thStyle}>{t.colType}</th>
                      <th style={thStyle}>{t.colReason}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bulk.rows.map((row, i) => (
                      <tr key={i}>
                        <td style={tdStyle}>{row.input}</td>
                        <td style={tdStyle}>
                          {row.valid ? (
                            <strong style={{ color: '#15803d' }}>{t.verdictValid}</strong>
                          ) : (
                            <strong style={{ color: '#b91c1c' }}>{t.verdictInvalid}</strong>
                          )}
                        </td>
                        <td style={tdStyle}>{row.date || ''}</td>
                        <td style={tdStyle}>{row.type ? (row.type === 'fisica' ? t.typeFisica : t.typeMoral) : ''}</td>
                        <td style={tdStyle}>{row.valid ? '' : <span style={{ color: '#b91c1c' }}>{row.error}</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => copyText(bulkTextOut, 'bulk')} style={primaryBtnStyle}>{copied === 'bulk' ? t.copied : t.copyAll}</button>
                <button type="button" onClick={() => downloadFile('rfc-results.csv', bulkCsv, 'text/csv;charset=utf-8')} style={btnStyle}>{t.downloadCsv}</button>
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
