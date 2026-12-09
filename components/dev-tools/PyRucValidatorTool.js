'use client';
/* Paraguay RUC Validator: validate a RUC (Registro Único del
   Contribuyente) with the DNIT modulo 11 check digit (base digits
   from right to left x weights 2, 3, 4, 5, 6, 7, 8, 9, 10, sum, r
   = sum mod 11, digit = 11 - r when r > 1, otherwise 0), decode
   the holder type from the base (8-digit base starting with 80 =
   legal entity, otherwise a natural person whose base is the
   cédula number; the 80 prefix is a hint only, never a validity
   rule), show the digit-by-digit working table, compute a missing
   check digit from a base, and bulk-validate up to 100 RUCs with
   .csv download. A valid check digit proves the RUC is correctly
   formed only, never that it is registered or active: only the
   DNIT confirms registration. A RUC is personal data, so only
   check one you are entitled to handle. 100% in your browser,
   nothing is uploaded. */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  validatePyRuc,
  computeCheckDigit,
  bulkValidatePyRuc,
  DNIT_LOOKUP_URL,
  SAMPLE_PY_RUCS,
} from '@/lib/py-ruc-utils';

const STR = {
  en: {
    modeTitle: 'Validate a Paraguay RUC',
    modeValidate: 'Validate',
    modeCheckDigit: 'Check-digit mode',
    modeBulk: 'Bulk mode',
    rucLabel: 'RUC (base + check digit)',
    rucPlaceholder: 'Paste a RUC, for example: 80028061-0',
    sample: 'Sample RUCs',
    clear: 'Clear',
    copyRuc: 'Copy RUC',
    downloadTxt: 'Download .txt',
    copied: 'Copied!',
    empty: 'Paste a Paraguay RUC and the verdict appears here live, with the step-by-step working table and the holder type. Try the sample: 80028061-0.',
    validTitle: 'Valid RUC',
    invalidTitle: 'Invalid RUC',
    validLine: 'The check digit matches. This RUC is correctly formed.',
    dnitLink: 'Find this RUC in the DNIT published RUC list',
    breakdownTitle: 'RUC breakdown',
    formatted: 'RUC',
    holderType: 'Holder type',
    holderTypeNatural: 'Natural person (persona física)',
    holderTypeCompany: 'Company (persona jurídica)',
    holderTypeHint: 'Hint only: an 8-digit base starting with 80 is a company; any other base is a natural person.',
    checkDigit: 'Check digit (last digit)',
    expectedCheckDigit: 'Expected check digit',
    weightedSum: 'Weighted sum',
    remainder: 'Remainder (sum ÷ 11)',
    workingTitle: 'Step-by-step working (DNIT modulo 11 check digit)',
    workingNote: 'Multiply the base digits from right to left by weights 2, 3, 4, 5 and so on, add the products, and divide the sum by 11. Check digit = 11 - remainder when the remainder is greater than 1, otherwise 0.',
    colPosition: '#',
    colDigit: 'Digit',
    colWeight: 'Weight',
    colProduct: 'Product',
    colRunningSum: 'Running sum',
    remainderEdge: 'Remainder {r} is 0 or 1, so the check digit is 0.',
    checkDigitTitle: 'Compute the missing check digit',
    checkDigitLabel: 'RUC without its check digit (the base, 4 to 9 digits)',
    checkDigitPlaceholder: 'Type the base, for example: 44444401',
    checkDigitEmpty: 'Type the base digits and the missing check digit appears here, with the weighted sum shown.',
    checkDigitResult: 'Complete RUC',
    copyFull: 'Copy complete RUC',
    bulkLabel: 'One RUC per line (up to 100)',
    bulkPlaceholder: '80028061-0\n44444401-7\n3967140-2',
    bulkEmpty: 'Paste one RUC per line above and the verdicts appear here, one per line, with the expected check digit for each row.',
    bulkCount: '{n} RUCs: {v} valid, {i} invalid',
    bulkTruncated: 'Only the first 100 lines were checked.',
    copyAll: 'Copy all results',
    downloadCsv: 'Download .csv',
    colInput: 'RUC',
    colVerdict: 'Verdict',
    colType: 'Type',
    colExpected: 'Expected',
    colReason: 'Reason',
    verdictValid: 'Valid',
    verdictInvalid: 'Invalid',
    typeNatural: 'Natural person',
    typeCompany: 'Company',
    note: 'A valid check digit proves the RUC is correctly formed only. It does not prove the RUC is registered with the DNIT, active, or owned by the person or company on the invoice: only the DNIT confirms registration, which is why a valid result links to the DNIT published RUC list so you can check the record yourself. A RUC is personal data, so only check one you are entitled to handle, and never paste a RUC that belongs to someone else into a site you do not trust.',
    privacy: 'Privacy: every check runs locally in your browser. Nothing you type is uploaded, stored or seen by anyone else.',
    seeAlso: 'More validators',
    siblings: [
      { href: '/tools/ruc-validator', label: 'Peru RUC Validator' },
      { href: '/tools/rfc-validator', label: 'RFC Validator' },
      { href: '/tools/curp-validator', label: 'CURP Validator' },
      { href: '/tools/clabe-validator', label: 'CLABE Validator' },
      { href: '/tools/pay-stub-generator', label: 'Pay Stub Generator' },
    ],
  },
  es: {
    modeTitle: 'Valida un RUC de Paraguay',
    modeValidate: 'Validar',
    modeCheckDigit: 'Modo de dígito de control',
    modeBulk: 'Modo masivo',
    rucLabel: 'RUC (base + dígito de control)',
    rucPlaceholder: 'Pega un RUC, por ejemplo: 80028061-0',
    sample: 'RUCs de ejemplo',
    clear: 'Limpiar',
    copyRuc: 'Copiar RUC',
    downloadTxt: 'Descargar .txt',
    copied: '¡Copiado!',
    empty: 'Pega un RUC de Paraguay y el veredicto aparece aquí en vivo, con la tabla de cálculo paso a paso y el tipo de titular. Prueba el ejemplo: 80028061-0.',
    validTitle: 'RUC válido',
    invalidTitle: 'RUC inválido',
    validLine: 'El dígito de control coincide. Este RUC está bien formado.',
    dnitLink: 'Busca este RUC en la lista pública de RUC de la DNIT',
    breakdownTitle: 'Desglose del RUC',
    formatted: 'RUC',
    holderType: 'Tipo de titular',
    holderTypeNatural: 'Persona física',
    holderTypeCompany: 'Empresa (persona jurídica)',
    holderTypeHint: 'Solo una pista: una base de 8 dígitos que empieza con 80 es una empresa; cualquier otra base es una persona física.',
    checkDigit: 'Dígito de control (último dígito)',
    expectedCheckDigit: 'Dígito de control esperado',
    weightedSum: 'Suma ponderada',
    remainder: 'Residuo (suma ÷ 11)',
    workingTitle: 'Cálculo paso a paso (dígito de control de módulo 11 de la DNIT)',
    workingNote: 'Multiplica los dígitos de la base de derecha a izquierda por los pesos 2, 3, 4, 5 y así sucesivamente, suma los productos, y divide la suma entre 11. Dígito de control = 11 - residuo cuando el residuo es mayor que 1, si no es 0.',
    colPosition: '#',
    colDigit: 'Dígito',
    colWeight: 'Peso',
    colProduct: 'Producto',
    colRunningSum: 'Suma acumulada',
    remainderEdge: 'El residuo {r} es 0 o 1, así que el dígito de control es 0.',
    checkDigitTitle: 'Calcula el dígito de control faltante',
    checkDigitLabel: 'RUC sin su dígito de control (la base, de 4 a 9 dígitos)',
    checkDigitPlaceholder: 'Escribe la base, por ejemplo: 44444401',
    checkDigitEmpty: 'Escribe los dígitos de la base y el dígito de control faltante aparece aquí, con la suma ponderada a la vista.',
    checkDigitResult: 'RUC completo',
    copyFull: 'Copiar RUC completo',
    bulkLabel: 'Un RUC por línea (hasta 100)',
    bulkPlaceholder: '80028061-0\n44444401-7\n3967140-2',
    bulkEmpty: 'Pega un RUC por línea arriba y los veredictos aparecen aquí, uno por línea, con el dígito de control esperado para cada fila.',
    bulkCount: '{n} RUCs: {v} válidos, {i} inválidos',
    bulkTruncated: 'Solo se comprobaron las primeras 100 líneas.',
    copyAll: 'Copiar todos los resultados',
    downloadCsv: 'Descargar .csv',
    colInput: 'RUC',
    colVerdict: 'Veredicto',
    colType: 'Tipo',
    colExpected: 'Esperado',
    colReason: 'Motivo',
    verdictValid: 'Válido',
    verdictInvalid: 'Inválido',
    typeNatural: 'Persona física',
    typeCompany: 'Empresa',
    note: 'Un dígito de control válido prueba solo que el RUC está bien formado. No prueba que el RUC esté registrado en la DNIT, activo, ni que pertenezca a la persona o empresa de la factura: solo la DNIT confirma el registro, por eso un resultado válido enlaza a la lista pública de RUC de la DNIT para que compruebes el registro tú mismo. Un RUC es un dato personal, así que solo comprueba uno que tengas derecho a manejar, y nunca pegues el RUC de otra persona en un sitio en el que no confíes.',
    privacy: 'Privacidad: cada comprobación corre localmente en tu navegador. Nada de lo que escribes se sube, se guarda ni lo ve nadie más.',
    seeAlso: 'Más validadores',
    siblings: [
      { href: '/es/tools/validador-de-ruc', label: 'Validador de RUC de Perú' },
      { href: '/es/tools/validador-de-rfc', label: 'Validador de RFC' },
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

function holderTypeLabel(result, t) {
  if (result.holderKind === 'company') return t.holderTypeCompany;
  return t.holderTypeNatural;
}

export default function PyRucValidatorTool({ lang = 'en' }) {
  const t = STR[lang] || STR.en;
  const [mode, setMode] = useState('validate');
  const [rucText, setRucText] = useState('80028061-0');
  const [base, setBase] = useState('80028061');
  const [bulkText, setBulkText] = useState('');
  const [copied, setCopied] = useState('');

  const result = useMemo(
    () => (mode === 'validate' ? validatePyRuc(rucText, lang) : null),
    [mode, rucText, lang],
  );

  const checkResult = useMemo(
    () => (mode === 'checkdigit' ? computeCheckDigit(base) : null),
    [mode, base],
  );

  const bulk = useMemo(
    () => (mode === 'bulk' ? bulkValidatePyRuc(bulkText, lang) : null),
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
    setRucText(sample);
  };

  const clearAll = () => {
    setRucText('');
    setBase('');
    setBulkText('');
  };

  const fullRuc =
    checkResult && checkResult.checkDigit !== undefined
      ? checkResult.body + '-' + String(checkResult.checkDigit)
      : '';

  const singleTxt = result && result.ruc
    ? [
        result.ruc,
        (result.valid ? t.verdictValid : t.verdictInvalid) +
          (result.error ? ': ' + result.error : ''),
        result.holderKind ? t.holderType + ': ' + holderTypeLabel(result, t) : '',
        result.checkDigit !== undefined ? t.checkDigit + ': ' + result.checkDigit : '',
        result.expectedCheckDigit !== undefined ? t.expectedCheckDigit + ': ' + result.expectedCheckDigit : '',
        result.sum !== undefined ? t.weightedSum + ': ' + result.sum : '',
        result.dnitUrl ? result.dnitUrl : '',
      ]
        .filter(Boolean)
        .join('\n') + '\n'
    : '';

  const bulkCsv = bulk
    ? 'ruc,valid,expected_check_digit,holder_type,reason\n' +
      bulk.rows
        .map((r) =>
          [
            r.input,
            r.valid ? 'valid' : 'invalid',
            r.expectedCheckDigit !== undefined ? r.expectedCheckDigit : '',
            r.holderKind || '',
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
          <label htmlFor="pyruc-input" style={labelStyle}>{t.rucLabel}</label>
          <input
            id="pyruc-input"
            type="text"
            value={rucText}
            onChange={(e) => setRucText(e.target.value)}
            placeholder={t.rucPlaceholder}
            style={{ ...inputStyle, marginTop: 6, letterSpacing: '0.04em' }}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12, alignItems: 'center' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{t.sample}:</span>
            {SAMPLE_PY_RUCS.map((s) => (
              <button key={s} type="button" onClick={() => loadSample(s)} style={btnStyle}>{s}</button>
            ))}
          </div>

          {result && result.ruc ? (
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

              {result.valid && result.dnitUrl && (
                <p style={{ fontSize: '0.95rem', margin: '0 0 12px' }}>
                  <a href={result.dnitUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#1d4ed8', fontWeight: 600 }}>{t.dnitLink} ↗</a>
                </p>
              )}

              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: '10px 12px' }}>
                <p style={{ fontWeight: 700, margin: '0 0 6px' }}>{t.breakdownTitle}</p>
                <div style={{ overflowX: 'auto' }}>
                  <table style={tableStyle}>
                    <tbody>
                      <tr>
                        <td style={tdStyle}>{t.formatted}</td>
                        <td style={tdStyle}><strong>{result.ruc}</strong></td>
                      </tr>
                      <tr>
                        <td style={tdStyle}>{t.holderType}</td>
                        <td style={tdStyle}><strong>{holderTypeLabel(result, t)}</strong></td>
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
                <p style={{ fontSize: '0.85rem', color: '#6b7280', margin: '8px 0 0' }}>{t.holderTypeHint}</p>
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
                    {result.remainder > 1 ? (
                      <span>
                        {result.sum} % 11 = <strong>{result.remainder}</strong>
                        {' → '}
                        11 - {result.remainder} = <strong>{result.rawDigit}</strong>
                        {result.rawDigit !== result.expectedCheckDigit && (
                          <span>
                            {' → '}
                            <strong>{result.expectedCheckDigit}</strong>
                          </span>
                        )}
                      </span>
                    ) : (
                      <span>
                        {result.sum} % 11 = <strong>{result.remainder}</strong>
                        {' → '}
                        {fill(t.remainderEdge, { r: result.remainder })}
                      </span>
                    )}
                  </p>
                </div>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => copyText(result.ruc, 'ruc')} style={primaryBtnStyle}>{copied === 'ruc' ? t.copied : t.copyRuc}</button>
                <button type="button" onClick={() => downloadFile('paraguay-ruc-result.txt', singleTxt, 'text/plain;charset=utf-8')} style={btnStyle}>{t.downloadTxt}</button>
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
          <label htmlFor="pyruc-base" style={labelStyle}>{t.checkDigitLabel}</label>
          <input
            id="pyruc-base"
            type="text"
            value={base}
            onChange={(e) => setBase(e.target.value)}
            placeholder={t.checkDigitPlaceholder}
            style={{ ...inputStyle, marginTop: 6, letterSpacing: '0.04em' }}
          />
          {checkResult && checkResult.checkDigit !== undefined ? (
            <div style={{ marginTop: 16 }}>
              <p style={{ fontSize: '0.95rem', fontWeight: 600, margin: '0 0 4px' }}>{t.checkDigitResult}</p>
              <p style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0 0 4px', wordBreak: 'break-all', color: '#1d4ed8' }}>
                {fullRuc}
              </p>
              <p style={{ fontSize: '0.92rem', margin: '0 0 8px' }}>
                {t.holderType}: <strong>{checkResult.holderKind === 'company' ? t.holderTypeCompany : t.holderTypeNatural}</strong>
                {' · '}
                {t.weightedSum}: <strong>{checkResult.sum}</strong>
                {' → '}
                {t.checkDigit}: <strong>{checkResult.checkDigit}</strong>
              </p>
              <button type="button" onClick={() => copyText(fullRuc, 'full')} style={primaryBtnStyle}>{copied === 'full' ? t.copied : t.copyFull}</button>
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
          <label htmlFor="pyruc-bulk" style={labelStyle}>{t.bulkLabel}</label>
          <textarea
            id="pyruc-bulk"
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
                      <th style={thStyle}>{t.colType}</th>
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
                        <td style={tdStyle}>{row.holderKind ? (row.holderKind === 'company' ? t.typeCompany : t.typeNatural) : ''}</td>
                        <td style={tdStyle}>{row.expectedCheckDigit !== undefined ? row.expectedCheckDigit : ''}</td>
                        <td style={tdStyle}>{row.valid ? '' : <span style={{ color: '#b91c1c' }}>{row.error}</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => copyText(bulkTextOut, 'bulk')} style={primaryBtnStyle}>{copied === 'bulk' ? t.copied : t.copyAll}</button>
                <button type="button" onClick={() => downloadFile('paraguay-ruc-results.csv', bulkCsv, 'text/csv;charset=utf-8')} style={btnStyle}>{t.downloadCsv}</button>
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
