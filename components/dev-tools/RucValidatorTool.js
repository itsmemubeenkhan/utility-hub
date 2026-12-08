'use client';
/* Peru RUC Validator: validate an 11-digit RUC (Registro Único
   de Contribuyentes) with the SUNAT check digit (first 10 digits
   x weights [5,4,3,2,7,6,5,4,3,2], sum, r = sum mod 11, digit =
   11 - r, with 10 becoming 0 and 11 becoming 1), decode the
   taxpayer type from the prefix (10, 15, 16, 17 = natural person,
   20 = company; other prefixes are not issued), show the
   digit-by-digit working table, compute a missing check digit
   from a 10-digit prefix, and bulk-validate up to 100 RUCs with
   .csv download. A valid check digit proves the RUC is correctly
   formed only, never that it is registered or active: only SUNAT
   Consulta RUC confirms registration. A RUC is personal data, so
   only check one you are entitled to handle. 100% in your
   browser, nothing is uploaded. */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  validateRuc,
  computeCheckDigit,
  bulkValidateRuc,
  SUNAT_LOOKUP_URL,
  SAMPLE_RUCS,
} from '@/lib/ruc-utils';

const STR = {
  en: {
    modeTitle: 'Validate a Peru RUC',
    modeValidate: 'Validate',
    modeCheckDigit: 'Check-digit mode',
    modeBulk: 'Bulk mode',
    rucLabel: 'RUC (11 digits)',
    rucPlaceholder: 'Paste a RUC, for example: 20131312955',
    sample: 'Sample RUCs',
    clear: 'Clear',
    copyRuc: 'Copy RUC',
    downloadTxt: 'Download .txt',
    copied: 'Copied!',
    empty: 'Paste an 11-digit RUC and the verdict appears here live, with the step-by-step working table and the taxpayer type. Try the sample: 20131312955.',
    validTitle: 'Valid RUC',
    invalidTitle: 'Invalid RUC',
    validLine: 'The check digit matches. This RUC is correctly formed.',
    sunatLink: 'Check this RUC on SUNAT Consulta RUC',
    breakdownTitle: 'RUC breakdown',
    formatted: 'RUC',
    prefixType: 'Taxpayer type',
    prefixTypeNatural: 'Natural person (persona natural)',
    prefixTypeCompany: 'Company (persona jurídica)',
    prefixTypeUnknown: 'Not issued (invalid prefix)',
    checkDigit: 'Check digit (last digit)',
    expectedCheckDigit: 'Expected check digit',
    weightedSum: 'Weighted sum',
    remainder: 'Remainder (sum ÷ 11)',
    workingTitle: 'Step-by-step working (SUNAT check digit)',
    workingNote: 'Multiply each of the first 10 digits by its weight, add the products, and divide the sum by 11. Check digit = 11 - remainder, with 10 becoming 0 and 11 becoming 1.',
    colPosition: '#',
    colDigit: 'Digit',
    colWeight: 'Weight',
    colProduct: 'Product',
    colRunningSum: 'Running sum',
    checkDigitTitle: 'Compute the missing check digit',
    checkDigitLabel: 'RUC without its check digit (first 10 digits)',
    checkDigitPlaceholder: 'Type 10 digits, for example: 2013131295',
    checkDigitEmpty: 'Type the first 10 digits and the missing check digit appears here, with the weighted sum shown.',
    checkDigitResult: 'Complete RUC',
    copyFull: 'Copy complete RUC',
    bulkLabel: 'One RUC per line (up to 100)',
    bulkPlaceholder: '20615614841\n20131312955',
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
    note: 'A valid check digit proves the RUC is correctly formed only. It does not prove the RUC is registered with SUNAT, active, or owned by the person or company on the invoice: only SUNAT Consulta RUC confirms registration, which is why a valid result links to the official lookup so you can check the record yourself. A RUC is personal data, so only check one you are entitled to handle, and never paste someone else\'s RUC into a site you do not trust.',
    privacy: 'Privacy: every check runs locally in your browser. Nothing you type is uploaded, stored or seen by anyone else.',
    seeAlso: 'More validators',
    siblings: [
      { href: '/tools/rfc-validator', label: 'RFC Validator' },
      { href: '/tools/curp-validator', label: 'CURP Validator' },
      { href: '/tools/clabe-validator', label: 'CLABE Validator' },
      { href: '/tools/orcid-validator', label: 'ORCID iD Validator' },
      { href: '/tools/pay-stub-generator', label: 'Pay Stub Generator' },
    ],
  },
  es: {
    modeTitle: 'Valida un RUC de Perú',
    modeValidate: 'Validar',
    modeCheckDigit: 'Modo de dígito de control',
    modeBulk: 'Modo masivo',
    rucLabel: 'RUC (11 dígitos)',
    rucPlaceholder: 'Pega un RUC, por ejemplo: 20131312955',
    sample: 'RUCs de ejemplo',
    clear: 'Limpiar',
    copyRuc: 'Copiar RUC',
    downloadTxt: 'Descargar .txt',
    copied: '¡Copiado!',
    empty: 'Pega un RUC de 11 dígitos y el veredicto aparece aquí en vivo, con la tabla de cálculo paso a paso y el tipo de contribuyente. Prueba el ejemplo: 20131312955.',
    validTitle: 'RUC válido',
    invalidTitle: 'RUC inválido',
    validLine: 'El dígito de control coincide. Este RUC está bien formado.',
    sunatLink: 'Consulta este RUC en la Consulta RUC de la SUNAT',
    breakdownTitle: 'Desglose del RUC',
    formatted: 'RUC',
    prefixType: 'Tipo de contribuyente',
    prefixTypeNatural: 'Persona natural',
    prefixTypeCompany: 'Empresa (persona jurídica)',
    prefixTypeUnknown: 'No emitido (prefijo inválido)',
    checkDigit: 'Dígito de control (último dígito)',
    expectedCheckDigit: 'Dígito de control esperado',
    weightedSum: 'Suma ponderada',
    remainder: 'Residuo (suma ÷ 11)',
    workingTitle: 'Cálculo paso a paso (dígito de control SUNAT)',
    workingNote: 'Multiplica cada uno de los primeros 10 dígitos por su peso, suma los productos, y divide la suma entre 11. Dígito de control = 11 - residuo, con 10 convirtiéndose en 0 y 11 convirtiéndose en 1.',
    colPosition: '#',
    colDigit: 'Dígito',
    colWeight: 'Peso',
    colProduct: 'Producto',
    colRunningSum: 'Suma acumulada',
    checkDigitTitle: 'Calcula el dígito de control faltante',
    checkDigitLabel: 'RUC sin su dígito de control (primeros 10 dígitos)',
    checkDigitPlaceholder: 'Escribe 10 dígitos, por ejemplo: 2013131295',
    checkDigitEmpty: 'Escribe los primeros 10 dígitos y el dígito de control faltante aparece aquí, con la suma ponderada a la vista.',
    checkDigitResult: 'RUC completo',
    copyFull: 'Copiar RUC completo',
    bulkLabel: 'Un RUC por línea (hasta 100)',
    bulkPlaceholder: '20615614841\n20131312955',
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
    typeNatural: 'Persona natural',
    typeCompany: 'Empresa',
    note: 'Un dígito de control válido prueba solo que el RUC está bien formado. No prueba que el RUC esté registrado en la SUNAT, activo, ni que pertenezca a la persona o empresa de la factura: solo la Consulta RUC de la SUNAT confirma el registro, por eso un resultado válido enlaza a la consulta oficial para que compruebes el registro tú mismo. Un RUC es un dato personal, así que solo comprueba uno que tengas derecho a manejar, y nunca pegues el RUC de otra persona en un sitio en el que no confíes.',
    privacy: 'Privacidad: cada comprobación corre localmente en tu navegador. Nada de lo que escribes se sube, se guarda ni lo ve nadie más.',
    seeAlso: 'Más validadores',
    siblings: [
      { href: '/es/tools/validador-de-rfc', label: 'Validador de RFC' },
      { href: '/es/tools/validador-de-curp', label: 'Validador de CURP' },
      { href: '/es/tools/validador-de-clabe', label: 'Validador de CLABE' },
      { href: '/es/tools/validador-de-orcid', label: 'Validador de ORCID iD' },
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

function prefixTypeLabel(result, t) {
  if (result.prefixKind === 'natural') return t.prefixTypeNatural;
  if (result.prefixKind === 'company') return t.prefixTypeCompany;
  return t.prefixTypeUnknown;
}

export default function RucValidatorTool({ lang = 'en' }) {
  const t = STR[lang] || STR.en;
  const [mode, setMode] = useState('validate');
  const [rucText, setRucText] = useState('20131312955');
  const [prefix, setPrefix] = useState('2013131295');
  const [bulkText, setBulkText] = useState('');
  const [copied, setCopied] = useState('');

  const result = useMemo(
    () => (mode === 'validate' ? validateRuc(rucText, lang) : null),
    [mode, rucText, lang],
  );

  const checkResult = useMemo(
    () => (mode === 'checkdigit' ? computeCheckDigit(prefix) : null),
    [mode, prefix],
  );

  const bulk = useMemo(
    () => (mode === 'bulk' ? bulkValidateRuc(bulkText, lang) : null),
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
    setPrefix('');
    setBulkText('');
  };

  const fullRuc =
    checkResult && checkResult.checkDigit !== undefined
      ? checkResult.prefix + String(checkResult.checkDigit)
      : '';

  const singleTxt = result && result.ruc
    ? [
        result.ruc,
        (result.valid ? t.verdictValid : t.verdictInvalid) +
          (result.error ? ': ' + result.error : ''),
        result.prefixKind ? t.prefixType + ': ' + prefixTypeLabel(result, t) : '',
        result.checkDigit !== undefined ? t.checkDigit + ': ' + result.checkDigit : '',
        result.expectedCheckDigit !== undefined ? t.expectedCheckDigit + ': ' + result.expectedCheckDigit : '',
        result.sum !== undefined ? t.weightedSum + ': ' + result.sum : '',
        result.sunatUrl ? result.sunatUrl : '',
      ]
        .filter(Boolean)
        .join('\n') + '\n'
    : '';

  const bulkCsv = bulk
    ? 'ruc,valid,expected_check_digit,prefix_type,reason\n' +
      bulk.rows
        .map((r) =>
          [
            r.input,
            r.valid ? 'valid' : 'invalid',
            r.expectedCheckDigit !== undefined ? r.expectedCheckDigit : '',
            r.prefixKind || '',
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
          <label htmlFor="ruc-input" style={labelStyle}>{t.rucLabel}</label>
          <input
            id="ruc-input"
            type="text"
            value={rucText}
            onChange={(e) => setRucText(e.target.value)}
            placeholder={t.rucPlaceholder}
            style={{ ...inputStyle, marginTop: 6, letterSpacing: '0.04em' }}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12, alignItems: 'center' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{t.sample}:</span>
            {SAMPLE_RUCS.map((s) => (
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

              {result.valid && result.sunatUrl && (
                <p style={{ fontSize: '0.95rem', margin: '0 0 12px' }}>
                  <a href={result.sunatUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#1d4ed8', fontWeight: 600 }}>{t.sunatLink} ↗</a>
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
                        <td style={tdStyle}>{t.prefixType}</td>
                        <td style={tdStyle}><strong>{prefixTypeLabel(result, t)}</strong></td>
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
                    {result.sum} % 11 = <strong>{result.remainder}</strong>
                    {' → '}
                    11 - {result.remainder} = <strong>{result.rawDigit}</strong>
                    {result.rawDigit !== result.expectedCheckDigit && (
                      <span>
                        {' → '}
                        <strong>{result.expectedCheckDigit}</strong>
                      </span>
                    )}
                  </p>
                </div>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => copyText(result.ruc, 'ruc')} style={primaryBtnStyle}>{copied === 'ruc' ? t.copied : t.copyRuc}</button>
                <button type="button" onClick={() => downloadFile('ruc-result.txt', singleTxt, 'text/plain;charset=utf-8')} style={btnStyle}>{t.downloadTxt}</button>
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
          <label htmlFor="ruc-prefix" style={labelStyle}>{t.checkDigitLabel}</label>
          <input
            id="ruc-prefix"
            type="text"
            value={prefix}
            onChange={(e) => setPrefix(e.target.value)}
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
                {t.prefixType}: <strong>{checkResult.prefixKind === 'company' ? t.prefixTypeCompany : t.prefixTypeNatural}</strong>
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
          <label htmlFor="ruc-bulk" style={labelStyle}>{t.bulkLabel}</label>
          <textarea
            id="ruc-bulk"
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
                        <td style={tdStyle}>{row.prefixKind ? (row.prefixKind === 'company' ? t.typeCompany : t.typeNatural) : ''}</td>
                        <td style={tdStyle}>{row.expectedCheckDigit !== undefined ? row.expectedCheckDigit : ''}</td>
                        <td style={tdStyle}>{row.valid ? '' : <span style={{ color: '#b91c1c' }}>{row.error}</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => copyText(bulkTextOut, 'bulk')} style={primaryBtnStyle}>{copied === 'bulk' ? t.copied : t.copyAll}</button>
                <button type="button" onClick={() => downloadFile('ruc-results.csv', bulkCsv, 'text/csv;charset=utf-8')} style={btnStyle}>{t.downloadCsv}</button>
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
