'use client';
/* Guatemala NIT Validator: validate a NIT (Numero de Identificacion
   Tributaria) with the SAT modulo 11 check character (a body of 1
   to 12 digits plus a check character 0 to 9 or K; body digits are
   multiplied by weights 2, 3, 4 and so on from right to left, and
   the check value is (11 - (sum mod 11)) mod 11, where 10 is
   written K and 0 is written 0), show the digit-by-digit working
   table, compute a missing check character from the body, and
   bulk-validate up to 100 NITs with .csv download. Input may carry
   spaces, hyphens or dots, and a lowercase k is accepted. The
   special code CF (C/F, Consumidor Final) is accepted and flagged
   distinctly, because it is not a NIT. A valid check character
   proves the NIT is correctly formed only, never that it is
   registered or active with the SAT: only the SAT portal consulta
   CUI/NIT confirms registry status. A NIT is personal data, so only
   check one you are entitled to handle. 100% in your browser,
   nothing is uploaded. */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  validateGtNit,
  computeCheckChar,
  bulkValidateGtNit,
  SAMPLE_GT_NITS,
  SAMPLE_INVALID_GT_NIT,
} from '@/lib/gt-nit-utils';

const STR = {
  en: {
    modeTitle: 'Validate a Guatemala NIT',
    modeValidate: 'Validate',
    modeCheckDigit: 'Check-character mode',
    modeBulk: 'Bulk mode',
    nitLabel: 'NIT (body plus check character, or CF)',
    nitPlaceholder: 'Paste a NIT, for example: 123465-K',
    sample: 'Sample NITs',
    sampleInvalid: 'Invalid sample',
    clear: 'Clear',
    copyNit: 'Copy NIT',
    downloadTxt: 'Download .txt',
    copied: 'Copied!',
    empty: 'Paste a Guatemala NIT and the verdict appears here live, with the step-by-step working table. Try the sample: 123465-K, or CF for Consumidor Final.',
    validTitle: 'Valid NIT',
    invalidTitle: 'Invalid NIT',
    validLine: 'The check character matches. This NIT is correctly formed.',
    cfTitle: 'Consumidor Final (CF)',
    cfLine: 'CF is the special invoice code for a final consumer who does not give a NIT. It is accepted on invoices, but it is not a NIT and it identifies nobody.',
    breakdownTitle: 'NIT breakdown',
    formatted: 'NIT',
    body: 'Body (digits before the check character)',
    bodyLength: 'Body length',
    structureHint: 'Structure: a body of 1 to 12 digits, then one check character, a digit from 0 to 9 or the letter K. Since October 2023 new individual NITs are formed from the first 9 digits of the CUI/DPI, older NITs remain valid, and the 13-digit CUI itself is a different number.',
    checkChar: 'Check character (last character)',
    expectedCheckChar: 'Expected check character',
    weightedSum: 'Weighted sum',
    remainder: 'Remainder (sum divided by 11)',
    workingTitle: 'Step-by-step working (SAT modulo 11 check character)',
    workingNote: 'Multiply the body digits by weights 2, 3, 4 and so on from right to left and add the products. Check value = (11 - (sum mod 11)) mod 11, where 10 is written K and 0 is written 0.',
    colPosition: '#',
    colDigit: 'Digit',
    colWeight: 'Weight',
    colProduct: 'Product',
    colRunningSum: 'Running sum',
    checkDigitTitle: 'Compute the missing check character',
    checkDigitLabel: 'NIT body without its check character (1 to 12 digits)',
    checkDigitPlaceholder: 'Type the body digits, for example: 123465',
    checkDigitEmpty: 'Type the body digits and the complete NIT appears here, with the weighted sum shown. A result of 10 is written as the letter K.',
    checkDigitResult: 'Complete NIT',
    copyFull: 'Copy complete NIT',
    bulkLabel: 'One NIT per line (up to 100, CF allowed)',
    bulkPlaceholder: '123465-K\n576937-K\nCF',
    bulkEmpty: 'Paste one NIT per line above and the verdicts appear here, one per line, with the expected check character for each row.',
    bulkCount: '{n} NITs: {v} valid, {i} invalid',
    bulkTruncated: 'Only the first 100 lines were checked.',
    copyAll: 'Copy all results',
    downloadCsv: 'Download .csv',
    colInput: 'NIT',
    colVerdict: 'Verdict',
    colExpected: 'Expected',
    colReason: 'Reason',
    verdictValid: 'Valid',
    verdictInvalid: 'Invalid',
    verdictCf: 'CF (Consumidor Final)',
    note: 'A valid check character proves the NIT is correctly formed only. It does not prove the NIT is registered with the SAT, active, or owned by the person or company on the invoice: only the SAT portal consulta CUI/NIT (the official SAT registry lookup) confirms registry status, so check there before you rely on it. A NIT is personal data, so only check one you are entitled to handle, and never paste a NIT that belongs to someone else into a site you do not trust.',
    privacy: 'Privacy: every check runs locally in your browser. Nothing you type is uploaded, stored or seen by anyone else.',
    seeAlso: 'More validators',
    siblings: [
      { href: '/tools/uruguay-rut-validator', label: 'Uruguay RUT Validator' },
      { href: '/tools/venezuela-rif-validator', label: 'Venezuela RIF Validator' },
      { href: '/tools/paraguay-ruc-validator', label: 'Paraguay RUC Validator' },
      { href: '/tools/rfc-validator', label: 'RFC Validator' },
      { href: '/tools/clabe-validator', label: 'CLABE Validator' },
    ],
  },
  es: {
    modeTitle: 'Valida un NIT de Guatemala',
    modeValidate: 'Validar',
    modeCheckDigit: 'Modo de carácter de control',
    modeBulk: 'Modo masivo',
    nitLabel: 'NIT (cuerpo más carácter de control, o CF)',
    nitPlaceholder: 'Pega un NIT, por ejemplo: 123465-K',
    sample: 'NITs de ejemplo',
    sampleInvalid: 'Ejemplo inválido',
    clear: 'Limpiar',
    copyNit: 'Copiar NIT',
    downloadTxt: 'Descargar .txt',
    copied: '¡Copiado!',
    empty: 'Pega un NIT de Guatemala y el veredicto aparece aquí en vivo, con la tabla de cálculo paso a paso. Prueba el ejemplo: 123465-K, o CF para Consumidor Final.',
    validTitle: 'NIT válido',
    invalidTitle: 'NIT inválido',
    validLine: 'El carácter de control coincide. Este NIT está bien formado.',
    cfTitle: 'Consumidor Final (CF)',
    cfLine: 'CF es el código especial de factura para un consumidor final que no da un NIT. Se acepta en facturas, pero no es un NIT y no identifica a nadie.',
    breakdownTitle: 'Desglose del NIT',
    formatted: 'NIT',
    body: 'Cuerpo (dígitos antes del carácter de control)',
    bodyLength: 'Longitud del cuerpo',
    structureHint: 'Estructura: un cuerpo de 1 a 12 dígitos y luego un carácter de control, un dígito del 0 al 9 o la letra K. Desde octubre de 2023 los nuevos NITs de personas se forman con los primeros 9 dígitos del CUI/DPI, los NITs anteriores siguen válidos, y el CUI de 13 dígitos es un número distinto.',
    checkChar: 'Carácter de control (último carácter)',
    expectedCheckChar: 'Carácter de control esperado',
    weightedSum: 'Suma ponderada',
    remainder: 'Residuo (suma dividida entre 11)',
    workingTitle: 'Cálculo paso a paso (carácter de control de módulo 11 de la SAT)',
    workingNote: 'Multiplica los dígitos del cuerpo por los pesos 2, 3, 4 y así sucesivamente de derecha a izquierda y suma los productos. Valor de control = (11 - (suma mod 11)) mod 11, donde 10 se escribe K y 0 se escribe 0.',
    colPosition: '#',
    colDigit: 'Dígito',
    colWeight: 'Peso',
    colProduct: 'Producto',
    colRunningSum: 'Suma acumulada',
    checkDigitTitle: 'Calcula el carácter de control faltante',
    checkDigitLabel: 'Cuerpo del NIT sin su carácter de control (1 a 12 dígitos)',
    checkDigitPlaceholder: 'Escribe los dígitos del cuerpo, por ejemplo: 123465',
    checkDigitEmpty: 'Escribe los dígitos del cuerpo y el NIT completo aparece aquí, con la suma ponderada a la vista. Un resultado de 10 se escribe con la letra K.',
    checkDigitResult: 'NIT completo',
    copyFull: 'Copiar NIT completo',
    bulkLabel: 'Un NIT por línea (hasta 100, CF permitido)',
    bulkPlaceholder: '123465-K\n576937-K\nCF',
    bulkEmpty: 'Pega un NIT por línea arriba y los veredictos aparecen aquí, uno por línea, con el carácter de control esperado para cada fila.',
    bulkCount: '{n} NITs: {v} válidos, {i} inválidos',
    bulkTruncated: 'Solo se comprobaron las primeras 100 líneas.',
    copyAll: 'Copiar todos los resultados',
    downloadCsv: 'Descargar .csv',
    colInput: 'NIT',
    colVerdict: 'Veredicto',
    colExpected: 'Esperado',
    colReason: 'Motivo',
    verdictValid: 'Válido',
    verdictInvalid: 'Inválido',
    verdictCf: 'CF (Consumidor Final)',
    note: 'Un carácter de control válido prueba solo que el NIT está bien formado. No prueba que el NIT esté registrado en la SAT, activo, ni que pertenezca a la persona o empresa de la factura: solo la consulta CUI/NIT del portal de la SAT (la consulta oficial del registro) confirma el estado registral, así que compruébalo allí antes de confiar en él. Un NIT es un dato personal, así que solo comprueba uno que tengas derecho a manejar, y nunca pegues el NIT de otra persona en un sitio en el que no confíes.',
    privacy: 'Privacidad: cada comprobación corre localmente en tu navegador. Nada de lo que escribes se sube, se guarda ni lo ve nadie más.',
    seeAlso: 'Más validadores',
    siblings: [
      { href: '/es/tools/validador-de-rut-uruguay', label: 'Validador de RUT de Uruguay' },
      { href: '/es/tools/validador-de-rif-venezuela', label: 'Validador de RIF de Venezuela' },
      { href: '/es/tools/validador-de-ruc-paraguay', label: 'Validador de RUC de Paraguay' },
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

export default function GtNitValidatorTool({ lang = 'en' }) {
  const t = STR[lang] || STR.en;
  const [mode, setMode] = useState('validate');
  const [nitText, setNitText] = useState('123465-K');
  const [base, setBase] = useState('123465');
  const [bulkText, setBulkText] = useState('');
  const [copied, setCopied] = useState('');

  const result = useMemo(
    () => (mode === 'validate' ? validateGtNit(nitText, lang) : null),
    [mode, nitText, lang],
  );

  const checkResult = useMemo(
    () => (mode === 'checkdigit' ? computeCheckChar(base) : null),
    [mode, base],
  );

  const bulk = useMemo(
    () => (mode === 'bulk' ? bulkValidateGtNit(bulkText, lang) : null),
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
    setNitText(sample);
  };

  const clearAll = () => {
    setNitText('');
    setBase('');
    setBulkText('');
  };

  const fullNit = checkResult && checkResult.nit ? checkResult.nit : '';

  const singleTxt = result && result.nit
    ? [
        result.nit,
        (result.isConsumidorFinal ? t.verdictCf : result.valid ? t.verdictValid : t.verdictInvalid) +
          (result.error ? ': ' + result.error : ''),
        result.body ? t.body + ': ' + result.body : '',
        result.checkChar ? t.checkChar + ': ' + result.checkChar : '',
        result.expectedCheckChar
          ? t.expectedCheckChar + ': ' + result.expectedCheckChar
          : '',
        result.sum !== undefined ? t.weightedSum + ': ' + result.sum : '',
      ]
        .filter(Boolean)
        .join('\n') + '\n'
    : '';

  const bulkCsv = bulk
    ? 'nit,valid,expected_check_character,reason\n' +
      bulk.rows
        .map((r) =>
          [
            r.input,
            r.isConsumidorFinal ? 'cf' : r.valid ? 'valid' : 'invalid',
            r.expectedCheckChar || '',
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
          r.isConsumidorFinal
            ? `${r.input} = ${t.verdictCf}`
            : r.valid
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
          <label htmlFor="gtnit-input" style={labelStyle}>{t.nitLabel}</label>
          <input
            id="gtnit-input"
            type="text"
            value={nitText}
            onChange={(e) => setNitText(e.target.value)}
            placeholder={t.nitPlaceholder}
            style={{ ...inputStyle, marginTop: 6, letterSpacing: '0.04em' }}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12, alignItems: 'center' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{t.sample}:</span>
            {SAMPLE_GT_NITS.map((s) => (
              <button key={s} type="button" onClick={() => loadSample(s)} style={btnStyle}>{s}</button>
            ))}
            <button type="button" onClick={() => loadSample(SAMPLE_INVALID_GT_NIT)} style={btnStyle}>{t.sampleInvalid}: {SAMPLE_INVALID_GT_NIT}</button>
          </div>

          {result && result.isConsumidorFinal ? (
            <div style={{ marginTop: 16 }}>
              <p style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0 0 4px', color: '#b45309' }}>
                {t.cfTitle}
              </p>
              <p style={{ fontSize: '0.95rem', margin: '0 0 12px' }}>{t.cfLine}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => copyText('CF', 'nit')} style={primaryBtnStyle}>{copied === 'nit' ? t.copied : t.copyNit}</button>
                <button type="button" onClick={() => downloadFile('guatemala-nit-result.txt', singleTxt, 'text/plain;charset=utf-8')} style={btnStyle}>{t.downloadTxt}</button>
              </div>
            </div>
          ) : result && result.nit ? (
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
                        <td style={tdStyle}><strong>{result.nit}</strong></td>
                      </tr>
                      <tr>
                        <td style={tdStyle}>{t.body}</td>
                        <td style={tdStyle}><strong>{result.body}</strong></td>
                      </tr>
                      <tr>
                        <td style={tdStyle}>{t.bodyLength}</td>
                        <td style={tdStyle}><strong>{result.body ? result.body.length : 0}</strong></td>
                      </tr>
                      {result.checkChar && (
                        <tr>
                          <td style={tdStyle}>{t.checkChar}</td>
                          <td style={tdStyle}><strong>{result.checkChar}</strong></td>
                        </tr>
                      )}
                      {result.expectedCheckChar && (
                        <tr>
                          <td style={tdStyle}>{t.expectedCheckChar}</td>
                          <td style={tdStyle}><strong>{result.expectedCheckChar}</strong></td>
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
                      (11 - ({result.sum} mod 11)) mod 11 = <strong>{result.checkValue}</strong>
                      {' = ' + t.expectedCheckChar + ' ' + result.expectedCheckChar}
                    </span>
                  </p>
                </div>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => copyText(result.nit, 'nit')} style={primaryBtnStyle}>{copied === 'nit' ? t.copied : t.copyNit}</button>
                <button type="button" onClick={() => downloadFile('guatemala-nit-result.txt', singleTxt, 'text/plain;charset=utf-8')} style={btnStyle}>{t.downloadTxt}</button>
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
          <label htmlFor="gtnit-base" style={labelStyle}>{t.checkDigitLabel}</label>
          <input
            id="gtnit-base"
            type="text"
            value={base}
            onChange={(e) => setBase(e.target.value)}
            placeholder={t.checkDigitPlaceholder}
            style={{ ...inputStyle, marginTop: 6, letterSpacing: '0.04em' }}
          />
          {checkResult && checkResult.nit ? (
            <div style={{ marginTop: 16 }}>
              <p style={{ fontSize: '0.95rem', fontWeight: 600, margin: '0 0 4px' }}>{t.checkDigitResult}</p>
              <p style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0 0 4px', wordBreak: 'break-all', color: '#1d4ed8' }}>
                {fullNit}
              </p>
              <p style={{ fontSize: '0.92rem', margin: '0 0 8px' }}>
                {t.body}: <strong>{checkResult.body}</strong>
                {' · '}
                {t.weightedSum}: <strong>{checkResult.sum}</strong>
                {' → '}
                {t.checkChar}: <strong>{checkResult.checkChar}</strong>
              </p>
              <button type="button" onClick={() => copyText(fullNit, 'full')} style={primaryBtnStyle}>{copied === 'full' ? t.copied : t.copyFull}</button>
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
          <label htmlFor="gtnit-bulk" style={labelStyle}>{t.bulkLabel}</label>
          <textarea
            id="gtnit-bulk"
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
                      <th style={thStyle}>{t.colExpected}</th>
                      <th style={thStyle}>{t.colReason}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bulk.rows.map((row, i) => (
                      <tr key={i}>
                        <td style={tdStyle}>{row.input}</td>
                        <td style={tdStyle}>
                          {row.isConsumidorFinal ? (
                            <strong style={{ color: '#b45309' }}>{t.verdictCf}</strong>
                          ) : row.valid ? (
                            <strong style={{ color: '#15803d' }}>{t.verdictValid}</strong>
                          ) : (
                            <strong style={{ color: '#b91c1c' }}>{t.verdictInvalid}</strong>
                          )}
                        </td>
                        <td style={tdStyle}>{row.expectedCheckChar || ''}</td>
                        <td style={tdStyle}>{row.valid ? '' : <span style={{ color: '#b91c1c' }}>{row.error}</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => copyText(bulkTextOut, 'bulk')} style={primaryBtnStyle}>{copied === 'bulk' ? t.copied : t.copyAll}</button>
                <button type="button" onClick={() => downloadFile('guatemala-nit-results.csv', bulkCsv, 'text/csv;charset=utf-8')} style={btnStyle}>{t.downloadCsv}</button>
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
