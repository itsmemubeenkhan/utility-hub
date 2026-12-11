'use client';
/* Uruguay RUT Validator: validate a RUT (Registro Unico
   Tributario) with the DGI modulo 11 check digit (12 digits:
   two-digit prefix 01 to 22, six-digit serial that cannot be
   000000, fixed block 001, check digit; the first eleven digits
   are multiplied by weights 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2 and
   the check digit is (-sum) mod 11; a result of 10 means no
   valid check digit exists for that body and it is never
   issued), decode the structure, show the digit-by-digit
   working table, compute a missing check digit from the
   11-digit body, and bulk-validate up to 100 RUTs with .csv
   download. Input may carry spaces, hyphens or dots and an
   optional UY prefix. A valid check digit proves the RUT is
   correctly formed only, never that it is registered or active
   with the DGI: only the DGI consulta confirms registry status.
   A RUT is personal data, so only check one you are entitled to
   handle. 100% in your browser, nothing is uploaded. */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  validateUyRut,
  computeCheckDigit,
  bulkValidateUyRut,
  SAMPLE_UY_RUTS,
  SAMPLE_INVALID_UY_RUT,
} from '@/lib/uy-rut-utils';

const STR = {
  en: {
    modeTitle: 'Validate a Uruguay RUT',
    modeValidate: 'Validate',
    modeCheckDigit: 'Check-digit mode',
    modeBulk: 'Bulk mode',
    rutLabel: 'RUT (12 digits)',
    rutPlaceholder: 'Paste a RUT, for example: 21-100342-001-7',
    sample: 'Sample RUTs',
    sampleInvalid: 'Invalid sample',
    clear: 'Clear',
    copyRut: 'Copy RUT',
    downloadTxt: 'Download .txt',
    copied: 'Copied!',
    empty: 'Paste a Uruguay RUT and the verdict appears here live, with the step-by-step working table and the structure decoded. Try the sample: 21-100342-001-7.',
    validTitle: 'Valid RUT',
    invalidTitle: 'Invalid RUT',
    validLine: 'The check digit matches. This RUT is correctly formed.',
    breakdownTitle: 'RUT breakdown',
    formatted: 'RUT',
    prefix: 'Prefix (digits 1-2)',
    serial: 'Serial (digits 3-8)',
    block: 'Fixed block (digits 9-11)',
    structureHint: 'Structure: two-digit prefix from 01 to 22, six-digit serial that cannot be 000000, the fixed block 001, then the check digit. New DGI registrations since October 2024 start with prefix 22.',
    checkDigit: 'Check digit (last digit)',
    expectedCheckDigit: 'Expected check digit',
    noCheckDigit: 'None exists (result 10)',
    weightedSum: 'Weighted sum',
    remainder: 'Remainder (sum divided by 11)',
    workingTitle: 'Step-by-step working (DGI modulo 11 check digit)',
    workingNote: 'Multiply the first eleven digits by weights 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2 and add the products. Check digit = (-sum) mod 11. If that result is 10, no valid check digit exists for that body and it is never issued.',
    colPosition: '#',
    colDigit: 'Digit',
    colWeight: 'Weight',
    colProduct: 'Product',
    colRunningSum: 'Running sum',
    checkDigitTitle: 'Compute the missing check digit',
    checkDigitLabel: 'RUT without its check digit (11 digits)',
    checkDigitPlaceholder: 'Type the 11 digits, for example: 21-100342-001',
    checkDigitEmpty: 'Type the 11-digit body and the complete RUT appears here, with the weighted sum shown. If the result is 10, no valid check digit exists for that body.',
    checkDigitResult: 'Complete RUT',
    copyFull: 'Copy complete RUT',
    bulkLabel: 'One RUT per line (up to 100)',
    bulkPlaceholder: '21-100342-001-7\nUY 21 140634 001 1',
    bulkEmpty: 'Paste one RUT per line above and the verdicts appear here, one per line, with the expected check digit for each row.',
    bulkCount: '{n} RUTs: {v} valid, {i} invalid',
    bulkTruncated: 'Only the first 100 lines were checked.',
    copyAll: 'Copy all results',
    downloadCsv: 'Download .csv',
    colInput: 'RUT',
    colVerdict: 'Verdict',
    colPrefix: 'Prefix',
    colExpected: 'Expected',
    colReason: 'Reason',
    verdictValid: 'Valid',
    verdictInvalid: 'Invalid',
    note: 'A valid check digit proves the RUT is correctly formed only. It does not prove the RUT is registered with the DGI, active, or owned by the person or company on the invoice: only the DGI consulta (the official DGI registry lookup) confirms registry status, so check there before you rely on it. A RUT is personal data, so only check one you are entitled to handle, and never paste a RUT that belongs to someone else into a site you do not trust.',
    privacy: 'Privacy: every check runs locally in your browser. Nothing you type is uploaded, stored or seen by anyone else.',
    seeAlso: 'More validators',
    siblings: [
      { href: '/tools/venezuela-rif-validator', label: 'Venezuela RIF Validator' },
      { href: '/tools/paraguay-ruc-validator', label: 'Paraguay RUC Validator' },
      { href: '/tools/ruc-validator', label: 'Peru RUC Validator' },
      { href: '/tools/rfc-validator', label: 'RFC Validator' },
      { href: '/tools/clabe-validator', label: 'CLABE Validator' },
    ],
  },
  es: {
    modeTitle: 'Valida un RUT de Uruguay',
    modeValidate: 'Validar',
    modeCheckDigit: 'Modo de dígito de control',
    modeBulk: 'Modo masivo',
    rutLabel: 'RUT (12 dígitos)',
    rutPlaceholder: 'Pega un RUT, por ejemplo: 21-100342-001-7',
    sample: 'RUTs de ejemplo',
    sampleInvalid: 'Ejemplo inválido',
    clear: 'Limpiar',
    copyRut: 'Copiar RUT',
    downloadTxt: 'Descargar .txt',
    copied: '¡Copiado!',
    empty: 'Pega un RUT de Uruguay y el veredicto aparece aquí en vivo, con la tabla de cálculo paso a paso y la estructura decodificada. Prueba el ejemplo: 21-100342-001-7.',
    validTitle: 'RUT válido',
    invalidTitle: 'RUT inválido',
    validLine: 'El dígito de control coincide. Este RUT está bien formado.',
    breakdownTitle: 'Desglose del RUT',
    formatted: 'RUT',
    prefix: 'Prefijo (dígitos 1-2)',
    serial: 'Serie (dígitos 3-8)',
    block: 'Bloque fijo (dígitos 9-11)',
    structureHint: 'Estructura: prefijo de dos dígitos del 01 al 22, serie de seis dígitos que no puede ser 000000, el bloque fijo 001 y luego el dígito de control. Las nuevas inscripciones de la DGI desde octubre de 2024 empiezan con el prefijo 22.',
    checkDigit: 'Dígito de control (último dígito)',
    expectedCheckDigit: 'Dígito de control esperado',
    noCheckDigit: 'No existe (resultado 10)',
    weightedSum: 'Suma ponderada',
    remainder: 'Residuo (suma dividida entre 11)',
    workingTitle: 'Cálculo paso a paso (dígito de control de módulo 11 de la DGI)',
    workingNote: 'Multiplica los primeros once dígitos por los pesos 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2 y suma los productos. Dígito de control = (-suma) mod 11. Si ese resultado es 10, no existe un dígito de control válido para ese cuerpo y nunca se emite.',
    colPosition: '#',
    colDigit: 'Dígito',
    colWeight: 'Peso',
    colProduct: 'Producto',
    colRunningSum: 'Suma acumulada',
    checkDigitTitle: 'Calcula el dígito de control faltante',
    checkDigitLabel: 'RUT sin su dígito de control (11 dígitos)',
    checkDigitPlaceholder: 'Escribe los 11 dígitos, por ejemplo: 21-100342-001',
    checkDigitEmpty: 'Escribe el cuerpo de 11 dígitos y el RUT completo aparece aquí, con la suma ponderada a la vista. Si el resultado es 10, no existe un dígito de control válido para ese cuerpo.',
    checkDigitResult: 'RUT completo',
    copyFull: 'Copiar RUT completo',
    bulkLabel: 'Un RUT por línea (hasta 100)',
    bulkPlaceholder: '21-100342-001-7\nUY 21 140634 001 1',
    bulkEmpty: 'Pega un RUT por línea arriba y los veredictos aparecen aquí, uno por línea, con el dígito de control esperado para cada fila.',
    bulkCount: '{n} RUTs: {v} válidos, {i} inválidos',
    bulkTruncated: 'Solo se comprobaron las primeras 100 líneas.',
    copyAll: 'Copiar todos los resultados',
    downloadCsv: 'Descargar .csv',
    colInput: 'RUT',
    colVerdict: 'Veredicto',
    colPrefix: 'Prefijo',
    colExpected: 'Esperado',
    colReason: 'Motivo',
    verdictValid: 'Válido',
    verdictInvalid: 'Inválido',
    note: 'Un dígito de control válido prueba solo que el RUT está bien formado. No prueba que el RUT esté registrado en la DGI, activo, ni que pertenezca a la persona o empresa de la factura: solo la consulta de la DGI (la consulta oficial del registro) confirma el estado registral, así que compruébalo allí antes de confiar en él. Un RUT es un dato personal, así que solo comprueba uno que tengas derecho a manejar, y nunca pegues el RUT de otra persona en un sitio en el que no confíes.',
    privacy: 'Privacidad: cada comprobación corre localmente en tu navegador. Nada de lo que escribes se sube, se guarda ni lo ve nadie más.',
    seeAlso: 'Más validadores',
    siblings: [
      { href: '/es/tools/validador-de-rif-venezuela', label: 'Validador de RIF de Venezuela' },
      { href: '/es/tools/validador-de-ruc-paraguay', label: 'Validador de RUC de Paraguay' },
      { href: '/es/tools/validador-de-ruc', label: 'Validador de RUC de Perú' },
      { href: '/es/tools/validador-de-rfc', label: 'Validador de RFC' },
      { href: '/es/tools/validador-de-clabe', label: 'Validador de CLABE' },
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

export default function UyRutValidatorTool({ lang = 'en' }) {
  const t = STR[lang] || STR.en;
  const [mode, setMode] = useState('validate');
  const [rutText, setRutText] = useState('21-100342-001-7');
  const [base, setBase] = useState('21-100342-001');
  const [bulkText, setBulkText] = useState('');
  const [copied, setCopied] = useState('');

  const result = useMemo(
    () => (mode === 'validate' ? validateUyRut(rutText, lang) : null),
    [mode, rutText, lang],
  );

  const checkResult = useMemo(
    () => (mode === 'checkdigit' ? computeCheckDigit(base) : null),
    [mode, base],
  );

  const bulk = useMemo(
    () => (mode === 'bulk' ? bulkValidateUyRut(bulkText, lang) : null),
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
    setRutText(sample);
  };

  const clearAll = () => {
    setRutText('');
    setBase('');
    setBulkText('');
  };

  const fullRut = checkResult && checkResult.rut ? checkResult.rut : '';

  const singleTxt = result && result.rut
    ? [
        result.rut,
        (result.valid ? t.verdictValid : t.verdictInvalid) +
          (result.error ? ': ' + result.error : ''),
        result.prefix ? t.prefix + ': ' + result.prefix : '',
        result.serial ? t.serial + ': ' + result.serial : '',
        result.block ? t.block + ': ' + result.block : '',
        result.checkDigit !== undefined ? t.checkDigit + ': ' + result.checkDigit : '',
        result.expectedCheckDigit !== undefined
          ? t.expectedCheckDigit + ': ' + (result.expectedCheckDigit === null ? t.noCheckDigit : result.expectedCheckDigit)
          : '',
        result.sum !== undefined ? t.weightedSum + ': ' + result.sum : '',
      ]
        .filter(Boolean)
        .join('\n') + '\n'
    : '';

  const bulkCsv = bulk
    ? 'rut,valid,expected_check_digit,prefix,reason\n' +
      bulk.rows
        .map((r) =>
          [
            r.input,
            r.valid ? 'valid' : 'invalid',
            r.expectedCheckDigit === null ? 'none' : r.expectedCheckDigit !== undefined ? r.expectedCheckDigit : '',
            r.prefix || '',
            r.valid ? '' : r.error || '',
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
          r.valid
            ? `${r.input} = ${t.verdictValid}`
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
          <label htmlFor="uyrut-input" style={labelStyle}>{t.rutLabel}</label>
          <input
            id="uyrut-input"
            type="text"
            value={rutText}
            onChange={(e) => setRutText(e.target.value)}
            placeholder={t.rutPlaceholder}
            style={{ ...inputStyle, marginTop: 6, letterSpacing: '0.04em' }}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12, alignItems: 'center' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{t.sample}:</span>
            {SAMPLE_UY_RUTS.map((s) => (
              <button key={s} type="button" onClick={() => loadSample(s)} style={btnStyle}>{s}</button>
            ))}
            <button type="button" onClick={() => loadSample(SAMPLE_INVALID_UY_RUT)} style={btnStyle}>{t.sampleInvalid}: {SAMPLE_INVALID_UY_RUT}</button>
          </div>

          {result && result.rut ? (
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

              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: '10px 12px' }}>
                <p style={{ fontWeight: 700, margin: '0 0 6px' }}>{t.breakdownTitle}</p>
                <div style={{ overflowX: 'auto' }}>
                  <table style={tableStyle}>
                    <tbody>
                      <tr>
                        <td style={tdStyle}>{t.formatted}</td>
                        <td style={tdStyle}><strong>{result.rut}</strong></td>
                      </tr>
                      <tr>
                        <td style={tdStyle}>{t.prefix}</td>
                        <td style={tdStyle}><strong>{result.prefix}</strong></td>
                      </tr>
                      <tr>
                        <td style={tdStyle}>{t.serial}</td>
                        <td style={tdStyle}><strong>{result.serial}</strong></td>
                      </tr>
                      <tr>
                        <td style={tdStyle}>{t.block}</td>
                        <td style={tdStyle}><strong>{result.block}</strong></td>
                      </tr>
                      {result.checkDigit !== undefined && (
                        <tr>
                          <td style={tdStyle}>{t.checkDigit}</td>
                          <td style={tdStyle}><strong>{result.checkDigit}</strong></td>
                        </tr>
                      )}
                      {result.expectedCheckDigit !== undefined && (
                        <tr>
                          <td style={tdStyle}>{t.expectedCheckDigit}</td>
                          <td style={tdStyle}><strong>{result.expectedCheckDigit === null ? t.noCheckDigit : result.expectedCheckDigit}</strong></td>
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
                <p style={{ fontSize: '0.85rem', color: '#6b7280', margin: '8px 0 0' }}>{t.structureHint}</p>
              </div>

              {result.steps && (
                <div style={{ marginTop: 16 }}>
                  <p style={{ fontWeight: 700, margin: '0 0 4px' }}>{t.workingTitle}</p>
                  <p style={{ fontSize: '0.88rem', color: '#6b7280', margin: '0 0 4px' }}>{t.workingNote}</p>
                  <div style={{ overflowX: 'auto', maxHeight: 380, overflowY: 'auto' }}>
                    <table style={tableStyle}>
                      <thead>
                        <tr>
                          <th style={thStyle}>{t.colPosition}</th>
                          <th style={thStyle}>{t.colDigit}</th>
                          <th style={thStyle}>{t.colWeight}</th>
                          <th style={thStyle}>{t.colProduct}</th>
                          <th style={thStyle}>{t.colRunningSum}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.steps.map((s) => (
                          <tr key={s.position}>
                            <td style={tdStyle}>{s.position}</td>
                            <td style={tdStyle}>{s.digit}</td>
                            <td style={tdStyle}>× {s.weight}</td>
                            <td style={tdStyle}>{s.digit} × {s.weight} = {s.product}</td>
                            <td style={tdStyle}>{s.runningSum}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p style={{ fontSize: '0.92rem', margin: '8px 0 0' }}>
                    <span>
                      (-{result.sum}) mod 11 = <strong>{result.rawDigit}</strong>
                      {result.expectedCheckDigit === null
                        ? ' (' + t.noCheckDigit + ')'
                        : ' = ' + t.expectedCheckDigit + ' ' + result.expectedCheckDigit}
                    </span>
                  </p>
                </div>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => copyText(result.rut, 'rut')} style={primaryBtnStyle}>{copied === 'rut' ? t.copied : t.copyRut}</button>
                <button type="button" onClick={() => downloadFile('uruguay-rut-result.txt', singleTxt, 'text/plain;charset=utf-8')} style={btnStyle}>{t.downloadTxt}</button>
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
          <label htmlFor="uyrut-base" style={labelStyle}>{t.checkDigitLabel}</label>
          <input
            id="uyrut-base"
            type="text"
            value={base}
            onChange={(e) => setBase(e.target.value)}
            placeholder={t.checkDigitPlaceholder}
            style={{ ...inputStyle, marginTop: 6, letterSpacing: '0.04em' }}
          />
          {checkResult && checkResult.rut ? (
            <div style={{ marginTop: 16 }}>
              <p style={{ fontSize: '0.95rem', fontWeight: 600, margin: '0 0 4px' }}>{t.checkDigitResult}</p>
              <p style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0 0 4px', wordBreak: 'break-all', color: '#1d4ed8' }}>
                {fullRut}
              </p>
              <p style={{ fontSize: '0.92rem', margin: '0 0 8px' }}>
                {t.prefix}: <strong>{checkResult.prefix}</strong>
                {' · '}
                {t.serial}: <strong>{checkResult.serial}</strong>
                {' · '}
                {t.weightedSum}: <strong>{checkResult.sum}</strong>
                {' → '}
                {t.checkDigit}: <strong>{checkResult.checkDigit}</strong>
              </p>
              <button type="button" onClick={() => copyText(fullRut, 'full')} style={primaryBtnStyle}>{copied === 'full' ? t.copied : t.copyFull}</button>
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
          <label htmlFor="uyrut-bulk" style={labelStyle}>{t.bulkLabel}</label>
          <textarea
            id="uyrut-bulk"
            rows={6}
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            placeholder={t.bulkPlaceholder}
            style={{ ...inputStyle, marginTop: 6, fontFamily: 'inherit', resize: 'vertical' }}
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
                      <th style={thStyle}>{t.colPrefix}</th>
                      <th style={thStyle}>{t.colExpected}</th>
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
                        <td style={tdStyle}>{row.prefix || ''}</td>
                        <td style={tdStyle}>{row.expectedCheckDigit === null ? t.noCheckDigit : row.expectedCheckDigit !== undefined ? row.expectedCheckDigit : ''}</td>
                        <td style={tdStyle}>{row.valid ? '' : <span style={{ color: '#b91c1c' }}>{row.error}</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => copyText(bulkTextOut, 'bulk')} style={primaryBtnStyle}>{copied === 'bulk' ? t.copied : t.copyAll}</button>
                <button type="button" onClick={() => downloadFile('uruguay-rut-results.csv', bulkCsv, 'text/csv;charset=utf-8')} style={btnStyle}>{t.downloadCsv}</button>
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
