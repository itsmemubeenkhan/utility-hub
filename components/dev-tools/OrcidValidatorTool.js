'use client';
/* ORCID iD Validator: validate a 16-character ORCID iD or ISNI
   with the ISO 7064 MOD 11-2 check character (running total
   starts at 0; for each of the first 15 digits, total =
   (total + digit) * 2; check = (12 - (total mod 11)) mod 11,
   with 10 written as X), show the digit-by-digit working table,
   compute a missing check character from a 15-digit prefix, and
   bulk-validate up to 100 iDs with .csv download. ORCID groups
   4-4-4-4 with hyphens, ISNI groups of 4 with spaces; both use
   the same math. A valid check character proves the iD is
   correctly formed only, never that it is registered to a real
   researcher: only the ORCID registry (orcid.org) confirms
   registration. An ORCID iD is personal data, so only check one
   you are entitled to handle. 100% in your browser, nothing is
   uploaded. */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  validateOrcid,
  computeCheckChar,
  bulkValidateOrcid,
  formatId,
  SAMPLE_ORCIDS,
  SAMPLE_ISNIS,
} from '@/lib/orcid-utils';

const STR = {
  en: {
    modeTitle: 'Validate an ORCID iD',
    modeOrcid: 'ORCID iD',
    modeIsni: 'ISNI',
    modeValidate: 'Validate',
    modeCheckDigit: 'Check-digit mode',
    modeBulk: 'Bulk mode',
    idLabel: 'ORCID iD (16 characters)',
    idLabelIsni: 'ISNI (16 characters)',
    idPlaceholder: 'Paste an ORCID iD, for example: 0000-0002-1825-0097',
    idPlaceholderIsni: 'Paste an ISNI, for example: 0000 0001 2145 8086',
    sample: 'Sample iDs',
    clear: 'Clear',
    copyId: 'Copy iD',
    downloadTxt: 'Download .txt',
    copied: 'Copied!',
    empty: 'Paste a 16-character ORCID iD and the verdict appears here live, with the step-by-step working table and a link to the orcid.org profile page. Try the sample: 0000-0002-1825-0097.',
    emptyIsni: 'Paste a 16-character ISNI and the verdict appears here live, with the step-by-step working table. Try the sample: 0000 0001 2145 8086.',
    validTitle: 'Valid ORCID iD',
    validTitleIsni: 'Valid ISNI',
    invalidTitle: 'Invalid ORCID iD',
    invalidTitleIsni: 'Invalid ISNI',
    validLine: 'The check character matches. This iD is correctly formed.',
    profileLink: 'View this iD on orcid.org',
    breakdownTitle: 'iD breakdown',
    formatted: 'Formatted iD',
    checkChar: 'Check character (last character)',
    expectedCheckChar: 'Expected check character',
    runningTotal: 'Running total',
    remainder: 'Remainder (total ÷ 11)',
    workingTitle: 'Step-by-step working (ISO 7064 MOD 11-2)',
    workingNote: 'Start with a running total of 0. For each digit: add the digit, then double the result. Check character = (12 - (total mod 11)) mod 11, with 10 written as X.',
    colPosition: '#',
    colDigit: 'Digit',
    colBefore: 'Total before',
    colAfter: 'Total after',
    checkDigitTitle: 'Compute the missing check character',
    checkDigitLabel: 'iD without its check character (first 15 digits)',
    checkDigitLabelIsni: 'ISNI without its check character (first 15 digits)',
    checkDigitPlaceholder: 'Type 15 digits, for example: 0000-0002-1825-009',
    checkDigitEmpty: 'Type the first 15 digits and the missing check character appears here, with the running total shown.',
    checkDigitResult: 'Complete iD',
    copyFull: 'Copy complete iD',
    bulkLabel: 'One iD per line (up to 100)',
    bulkPlaceholder: '0000-0002-1825-0097\n0000-0002-1694-233X',
    bulkPlaceholderIsni: '0000 0001 2145 8086\n0000 0001 2345 6789',
    bulkEmpty: 'Paste one iD per line above and the verdicts appear here, one per line, with the expected check character for each row.',
    bulkCount: '{n} iDs: {v} valid, {i} invalid',
    bulkTruncated: 'Only the first 100 lines were checked.',
    copyAll: 'Copy all results',
    downloadCsv: 'Download .csv',
    colInput: 'iD',
    colVerdict: 'Verdict',
    colExpected: 'Expected',
    colReason: 'Reason',
    verdictValid: 'Valid',
    verdictInvalid: 'Invalid',
    note: 'A valid check character proves the iD is correctly formed only. It does not prove the iD is registered in the ORCID registry, active, or owned by the researcher on the paper: only the ORCID registry itself confirms registration, which is why a valid result links to the orcid.org profile page so you can check the record yourself. An ORCID iD is personal data, so only check one you are entitled to handle, and never paste someone else\'s iD into a site you do not trust.',
    privacy: 'Privacy: every check runs locally in your browser. Nothing you type is uploaded, stored or seen by anyone else.',
    seeAlso: 'More validators',
    siblings: [
      { href: '/tools/isbn-validator', label: 'ISBN Validator and Converter' },
      { href: '/tools/swift-bic-code-validator', label: 'SWIFT/BIC Code Validator' },
      { href: '/tools/rfc-validator', label: 'RFC Validator' },
    ],
  },
  es: {
    modeTitle: 'Valida un ORCID iD',
    modeOrcid: 'ORCID iD',
    modeIsni: 'ISNI',
    modeValidate: 'Validar',
    modeCheckDigit: 'Modo de dígito de control',
    modeBulk: 'Modo masivo',
    idLabel: 'ORCID iD (16 caracteres)',
    idLabelIsni: 'ISNI (16 caracteres)',
    idPlaceholder: 'Pega un ORCID iD, por ejemplo: 0000-0002-1825-0097',
    idPlaceholderIsni: 'Pega un ISNI, por ejemplo: 0000 0001 2145 8086',
    sample: 'iDs de ejemplo',
    clear: 'Limpiar',
    copyId: 'Copiar iD',
    downloadTxt: 'Descargar .txt',
    copied: '¡Copiado!',
    empty: 'Pega un ORCID iD de 16 caracteres y el veredicto aparece aquí en vivo, con la tabla de cálculo paso a paso y un enlace a la página de perfil de orcid.org. Prueba el ejemplo: 0000-0002-1825-0097.',
    emptyIsni: 'Pega un ISNI de 16 caracteres y el veredicto aparece aquí en vivo, con la tabla de cálculo paso a paso. Prueba el ejemplo: 0000 0001 2145 8086.',
    validTitle: 'ORCID iD válido',
    validTitleIsni: 'ISNI válido',
    invalidTitle: 'ORCID iD inválido',
    invalidTitleIsni: 'ISNI inválido',
    validLine: 'El dígito de control coincide. Este iD está bien formado.',
    profileLink: 'Ver este iD en orcid.org',
    breakdownTitle: 'Desglose del iD',
    formatted: 'iD formateado',
    checkChar: 'Dígito de control (último carácter)',
    expectedCheckChar: 'Dígito de control esperado',
    runningTotal: 'Total acumulado',
    remainder: 'Residuo (total ÷ 11)',
    workingTitle: 'Cálculo paso a paso (ISO 7064 MOD 11-2)',
    workingNote: 'Empieza con un total acumulado de 0. Por cada dígito: suma el dígito, luego duplica el resultado. Dígito de control = (12 - (total mod 11)) mod 11, con 10 escrito como X.',
    colPosition: '#',
    colDigit: 'Dígito',
    colBefore: 'Total antes',
    colAfter: 'Total después',
    checkDigitTitle: 'Calcula el dígito de control faltante',
    checkDigitLabel: 'iD sin su dígito de control (primeros 15 dígitos)',
    checkDigitLabelIsni: 'ISNI sin su dígito de control (primeros 15 dígitos)',
    checkDigitPlaceholder: 'Escribe 15 dígitos, por ejemplo: 0000-0002-1825-009',
    checkDigitEmpty: 'Escribe los primeros 15 dígitos y el dígito de control faltante aparece aquí, con el total acumulado a la vista.',
    checkDigitResult: 'iD completo',
    copyFull: 'Copiar iD completo',
    bulkLabel: 'Un iD por línea (hasta 100)',
    bulkPlaceholder: '0000-0002-1825-0097\n0000-0002-1694-233X',
    bulkPlaceholderIsni: '0000 0001 2145 8086\n0000 0001 2345 6789',
    bulkEmpty: 'Pega un iD por línea arriba y los veredictos aparecen aquí, uno por línea, con el dígito de control esperado para cada fila.',
    bulkCount: '{n} iDs: {v} válidos, {i} inválidos',
    bulkTruncated: 'Solo se comprobaron las primeras 100 líneas.',
    copyAll: 'Copiar todos los resultados',
    downloadCsv: 'Descargar .csv',
    colInput: 'iD',
    colVerdict: 'Veredicto',
    colExpected: 'Esperado',
    colReason: 'Motivo',
    verdictValid: 'Válido',
    verdictInvalid: 'Inválido',
    note: 'Un dígito de control válido prueba solo que el iD está bien formado. No prueba que el iD esté registrado en el registro de ORCID, activo, ni que pertenezca al investigador del artículo: solo el propio registro de ORCID confirma el registro, por eso un resultado válido enlaza a la página de perfil de orcid.org para que compruebes el registro tú mismo. Un ORCID iD es un dato personal, así que solo comprueba uno que tengas derecho a manejar, y nunca pegues el iD de otra persona en un sitio en el que no confíes.',
    privacy: 'Privacidad: cada comprobación corre localmente en tu navegador. Nada de lo que escribes se sube, se guarda ni lo ve nadie más.',
    seeAlso: 'Más validadores',
    siblings: [
      { href: '/es/tools/validador-de-isbn', label: 'Validador y Convertidor de ISBN' },
      { href: '/es/tools/validador-de-codigo-swift', label: 'Validador de Código SWIFT/BIC' },
      { href: '/es/tools/validador-de-rfc', label: 'Validador de RFC' },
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

export default function OrcidValidatorTool({ lang = 'en' }) {
  const t = STR[lang] || STR.en;
  const [idMode, setIdMode] = useState('orcid');
  const [mode, setMode] = useState('validate');
  const [idText, setIdText] = useState('0000-0002-1825-0097');
  const [prefix, setPrefix] = useState('0000-0002-1825-009');
  const [bulkText, setBulkText] = useState('');
  const [copied, setCopied] = useState('');

  const samples = idMode === 'isni' ? SAMPLE_ISNIS : SAMPLE_ORCIDS;

  const result = useMemo(
    () => (mode === 'validate' ? validateOrcid(idText, idMode, lang) : null),
    [mode, idText, idMode, lang],
  );

  const checkResult = useMemo(
    () => (mode === 'checkdigit' ? computeCheckChar(prefix) : null),
    [mode, prefix],
  );

  const bulk = useMemo(
    () => (mode === 'bulk' ? bulkValidateOrcid(bulkText, idMode, lang) : null),
    [mode, bulkText, idMode, lang],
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
    setIdText(sample);
  };

  const switchIdMode = (next) => {
    setIdMode(next);
    setIdText(next === 'isni' ? SAMPLE_ISNIS[0] : SAMPLE_ORCIDS[0]);
    setPrefix(next === 'isni' ? '0000 0001 2145 808' : '0000-0002-1825-009');
  };

  const clearAll = () => {
    setIdText('');
    setPrefix('');
    setBulkText('');
  };

  const fullId =
    checkResult && checkResult.checkChar !== undefined
      ? formatId(checkResult.prefix + checkResult.checkChar, idMode)
      : '';

  const singleTxt = result && result.id
    ? [
        result.formatted,
        (result.valid ? t.verdictValid : t.verdictInvalid) +
          (result.error ? ': ' + result.error : ''),
        result.checkChar !== undefined ? t.checkChar + ': ' + result.checkChar : '',
        result.expectedCheckChar !== undefined ? t.expectedCheckChar + ': ' + result.expectedCheckChar : '',
        result.total !== undefined ? t.runningTotal + ': ' + result.total : '',
        result.profileUrl ? result.profileUrl : '',
      ]
        .filter(Boolean)
        .join('\n') + '\n'
    : '';

  const bulkCsv = bulk
    ? 'id,valid,expected_check_character,reason\n' +
      bulk.rows
        .map((r) =>
          [r.input, r.valid ? 'valid' : 'invalid', r.expectedCheckChar || '', r.valid ? '' : r.error || '']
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
        <button type="button" onClick={() => switchIdMode('orcid')} style={idMode === 'orcid' ? primaryBtnStyle : btnStyle}>{t.modeOrcid}</button>
        <button type="button" onClick={() => switchIdMode('isni')} style={idMode === 'isni' ? primaryBtnStyle : btnStyle}>{t.modeIsni}</button>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        <button type="button" onClick={() => setMode('validate')} style={mode === 'validate' ? primaryBtnStyle : btnStyle}>{t.modeValidate}</button>
        <button type="button" onClick={() => setMode('checkdigit')} style={mode === 'checkdigit' ? primaryBtnStyle : btnStyle}>{t.modeCheckDigit}</button>
        <button type="button" onClick={() => setMode('bulk')} style={mode === 'bulk' ? primaryBtnStyle : btnStyle}>{t.modeBulk}</button>
        <button type="button" onClick={clearAll} style={btnStyle}>{t.clear}</button>
      </div>

      {mode === 'validate' && (
        <div>
          <label htmlFor="orcid-input" style={labelStyle}>{idMode === 'isni' ? t.idLabelIsni : t.idLabel}</label>
          <input
            id="orcid-input"
            type="text"
            value={idText}
            onChange={(e) => setIdText(e.target.value)}
            placeholder={idMode === 'isni' ? t.idPlaceholderIsni : t.idPlaceholder}
            style={{ ...inputStyle, marginTop: 6, letterSpacing: '0.04em' }}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12, alignItems: 'center' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{t.sample}:</span>
            {samples.map((s) => (
              <button key={s} type="button" onClick={() => loadSample(s)} style={btnStyle}>{s}</button>
            ))}
          </div>

          {result && result.id ? (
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
                {result.valid ? (idMode === 'isni' ? t.validTitleIsni : t.validTitle) : (idMode === 'isni' ? t.invalidTitleIsni : t.invalidTitle)}
              </p>
              <p style={{ fontSize: '0.95rem', margin: '0 0 12px' }}>
                {result.valid ? t.validLine : result.error}
              </p>

              {result.valid && result.profileUrl && (
                <p style={{ fontSize: '0.95rem', margin: '0 0 12px' }}>
                  <a href={result.profileUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#1d4ed8', fontWeight: 600 }}>{t.profileLink} ↗</a>
                </p>
              )}

              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: '10px 12px' }}>
                <p style={{ fontWeight: 700, margin: '0 0 6px' }}>{t.breakdownTitle}</p>
                <div style={{ overflowX: 'auto' }}>
                  <table style={tableStyle}>
                    <tbody>
                      <tr>
                        <td style={tdStyle}>{t.formatted}</td>
                        <td style={tdStyle}><strong>{result.formatted}</strong></td>
                      </tr>
                      {result.checkChar !== undefined && (
                        <tr>
                          <td style={tdStyle}>{t.checkChar}</td>
                          <td style={tdStyle}><strong>{result.checkChar}</strong></td>
                        </tr>
                      )}
                      {result.expectedCheckChar !== undefined && (
                        <tr>
                          <td style={tdStyle}>{t.expectedCheckChar}</td>
                          <td style={tdStyle}><strong>{result.expectedCheckChar}</strong></td>
                        </tr>
                      )}
                      {result.total !== undefined && (
                        <tr>
                          <td style={tdStyle}>{t.runningTotal}</td>
                          <td style={tdStyle}><strong>{result.total}</strong></td>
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
                          <th style={thStyle}>{t.colBefore}</th>
                          <th style={thStyle}>{t.colAfter}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.steps.map((s) => (
                          <tr key={s.position}>
                            <td style={tdStyle}>{s.position}</td>
                            <td style={tdStyle}>{s.digit}</td>
                            <td style={tdStyle}>{s.before}</td>
                            <td style={tdStyle}>
                              ({s.before} + {s.digit}) × 2 = {s.after}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p style={{ fontSize: '0.92rem', margin: '8px 0 0' }}>
                    {result.total} % 11 = <strong>{result.remainder}</strong>
                    {' → '}
                    (12 - {result.remainder}) % 11 = <strong>{result.expectedCheckChar}</strong>
                  </p>
                </div>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => copyText(result.formatted, 'id')} style={primaryBtnStyle}>{copied === 'id' ? t.copied : t.copyId}</button>
                <button type="button" onClick={() => downloadFile('orcid-result.txt', singleTxt, 'text/plain;charset=utf-8')} style={btnStyle}>{t.downloadTxt}</button>
              </div>
            </div>
          ) : result && result.error ? (
            <p style={errorStyle}>{result.error}</p>
          ) : (
            <p style={{ color: '#6b7280', fontSize: '0.9rem', marginTop: 16 }}>{idMode === 'isni' ? t.emptyIsni : t.empty}</p>
          )}
        </div>
      )}

      {mode === 'checkdigit' && (
        <div>
          <h3 style={{ fontSize: '1rem', margin: '0 0 8px' }}>{t.checkDigitTitle}</h3>
          <label htmlFor="orcid-prefix" style={labelStyle}>{idMode === 'isni' ? t.checkDigitLabelIsni : t.checkDigitLabel}</label>
          <input
            id="orcid-prefix"
            type="text"
            value={prefix}
            onChange={(e) => setPrefix(e.target.value)}
            placeholder={t.checkDigitPlaceholder}
            style={{ ...inputStyle, marginTop: 6, letterSpacing: '0.04em' }}
          />
          {checkResult && checkResult.checkChar !== undefined ? (
            <div style={{ marginTop: 16 }}>
              <p style={{ fontSize: '0.95rem', fontWeight: 600, margin: '0 0 4px' }}>{t.checkDigitResult}</p>
              <p style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0 0 4px', wordBreak: 'break-all', color: '#1d4ed8' }}>
                {fullId}
              </p>
              <p style={{ fontSize: '0.92rem', margin: '0 0 8px' }}>
                {t.runningTotal}: <strong>{checkResult.total}</strong>
                {' → '}
                {t.checkChar}: <strong>{checkResult.checkChar}</strong>
              </p>
              <button type="button" onClick={() => copyText(fullId, 'full')} style={primaryBtnStyle}>{copied === 'full' ? t.copied : t.copyFull}</button>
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
          <label htmlFor="orcid-bulk" style={labelStyle}>{t.bulkLabel}</label>
          <textarea
            id="orcid-bulk"
            rows={6}
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            placeholder={idMode === 'isni' ? t.bulkPlaceholderIsni : t.bulkPlaceholder}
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
                          {row.valid ? (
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
                <button type="button" onClick={() => downloadFile('orcid-results.csv', bulkCsv, 'text/csv;charset=utf-8')} style={btnStyle}>{t.downloadCsv}</button>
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
