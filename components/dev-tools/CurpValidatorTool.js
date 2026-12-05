'use client';
/* CURP Validator: validate an 18-character Mexican CURP (Clave Única
   de Registro de Población) with the weighted check digit (weights
   18 down to 2 over the alphabet 0-9, A-Z including Ñ), decode the
   birthdate, sex and birth state from the RENAPO code list, show
   the field-by-field breakdown and the full weighted-sum working,
   compute a missing check digit from 17 characters, and
   bulk-validate up to 100 CURPs with .csv download. A valid check
   digit proves the CURP is well-formed only, never that the person
   exists: only RENAPO can confirm that. A CURP is personal data,
   so only check a CURP you are entitled to handle.
   100% in your browser, nothing is uploaded. */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  validateCurp,
  computeCheckDigit,
  bulkValidateCurp,
  SAMPLE_CURPS,
} from '@/lib/curp-utils';

const STR = {
  en: {
    modeTitle: 'Validate a CURP',
    modeValidate: 'Validate',
    modeCheckDigit: 'Check-digit mode',
    modeBulk: 'Bulk mode',
    curpLabel: 'CURP (18 characters)',
    curpPlaceholder: 'Paste a CURP, for example: BOXW310820HNERXN09',
    sample: 'Sample CURPs',
    clear: 'Clear',
    copyCurp: 'Copy CURP',
    copied: 'Copied!',
    empty: 'Paste an 18-character CURP and the verdict appears here live, with the decoded birthdate, sex and birth state, the field breakdown and the full weighted-sum working. Try the sample: BOXW310820HNERXN09.',
    validTitle: 'Valid CURP',
    invalidTitle: 'Invalid CURP',
    validLine: 'The check digit matches. This CURP is well-formed.',
    breakdownTitle: 'CURP breakdown',
    initials: 'Name initials',
    birthdate: 'Birthdate',
    sex: 'Sex',
    stateCode: 'Birth-state code',
    stateName: 'Birth state',
    stateUnknown: 'Not in our list',
    consonants: 'Internal consonants',
    generationChar: 'Generation character',
    age: 'Age',
    checkDigit: 'Check digit (character 18)',
    expectedCheckDigit: 'Expected check digit',
    weightedSum: 'Weighted sum',
    workingTitle: 'Weighted-sum working (weights 18 down to 2)',
    colPosition: '#',
    colChar: 'Character',
    colValue: 'Value',
    colWeight: 'Weight',
    colProduct: 'Product',
    checkDigitTitle: 'Compute the missing check digit',
    checkDigitLabel: 'First 17 characters of the CURP',
    checkDigitPlaceholder: 'Type 17 characters, for example: BOXW310820HNERXN0',
    checkDigitEmpty: 'Type the first 17 characters and the 18th character appears here, with the weighted sum shown.',
    checkDigitResult: 'Complete CURP',
    copyFull: 'Copy complete CURP',
    bulkLabel: 'One CURP per line (up to 100)',
    bulkPlaceholder: 'BOXW310820HNERXN09\nGOME850101MDFRRL06',
    bulkEmpty: 'Paste one CURP per line above and the verdicts appear here, one per line, with the decoded birthdate and state for each row.',
    bulkCount: '{n} CURPs: {v} valid, {i} invalid',
    bulkTruncated: 'Only the first 100 lines were checked.',
    copyAll: 'Copy all results',
    downloadCsv: 'Download .csv',
    colInput: 'CURP',
    colVerdict: 'Verdict',
    colBirthdate: 'Birthdate',
    colState: 'Birth state',
    colReason: 'Reason',
    verdictValid: 'Valid',
    verdictInvalid: 'Invalid',
    note: 'A valid check digit proves the CURP is well-formed only. It does not prove the person exists: only RENAPO can confirm that a CURP belongs to a real person. A CURP is personal data, so only check a CURP you are entitled to handle, and never paste someone else\'s CURP into a site you do not trust.',
    privacy: 'Privacy: every check runs locally in your browser. Nothing you type is uploaded, stored or seen by anyone else.',
    seeAlso: 'More validators',
    siblings: [
      { href: '/tools/clabe-validator', label: 'CLABE Validator' },
      { href: '/tools/routing-number-validator', label: 'ABA Routing Number Validator' },
      { href: '/tools/swift-bic-code-validator', label: 'SWIFT/BIC Code Validator' },
      { href: '/tools/credit-card-validator', label: 'Credit Card Validator' },
    ],
  },
  es: {
    modeTitle: 'Valida una CURP',
    modeValidate: 'Validar',
    modeCheckDigit: 'Modo de dígito de control',
    modeBulk: 'Modo masivo',
    curpLabel: 'CURP (18 caracteres)',
    curpPlaceholder: 'Pega una CURP, por ejemplo: BOXW310820HNERXN09',
    sample: 'CURPs de ejemplo',
    clear: 'Limpiar',
    copyCurp: 'Copiar CURP',
    copied: '¡Copiado!',
    empty: 'Pega una CURP de 18 caracteres y el veredicto aparece aquí en vivo, con la fecha de nacimiento, el sexo y el estado de nacimiento decodificados, el desglose de campos y el cálculo completo de la suma ponderada. Prueba el ejemplo: BOXW310820HNERXN09.',
    validTitle: 'CURP válida',
    invalidTitle: 'CURP inválida',
    validLine: 'El dígito de control coincide. Esta CURP está bien formada.',
    breakdownTitle: 'Desglose de la CURP',
    initials: 'Iniciales del nombre',
    birthdate: 'Fecha de nacimiento',
    sex: 'Sexo',
    stateCode: 'Código de estado de nacimiento',
    stateName: 'Estado de nacimiento',
    stateUnknown: 'No está en nuestra lista',
    consonants: 'Consonantes internas',
    generationChar: 'Carácter de generación',
    age: 'Edad',
    checkDigit: 'Dígito de control (carácter 18)',
    expectedCheckDigit: 'Dígito de control esperado',
    weightedSum: 'Suma ponderada',
    workingTitle: 'Cálculo de la suma ponderada (pesos del 18 al 2)',
    colPosition: '#',
    colChar: 'Carácter',
    colValue: 'Valor',
    colWeight: 'Peso',
    colProduct: 'Producto',
    checkDigitTitle: 'Calcula el dígito de control faltante',
    checkDigitLabel: 'Primeros 17 caracteres de la CURP',
    checkDigitPlaceholder: 'Escribe 17 caracteres, por ejemplo: BOXW310820HNERXN0',
    checkDigitEmpty: 'Escribe los primeros 17 caracteres y el carácter 18 aparece aquí, con la suma ponderada a la vista.',
    checkDigitResult: 'CURP completa',
    copyFull: 'Copiar CURP completa',
    bulkLabel: 'Una CURP por línea (hasta 100)',
    bulkPlaceholder: 'BOXW310820HNERXN09\nGOME850101MDFRRL06',
    bulkEmpty: 'Pega una CURP por línea arriba y los veredictos aparecen aquí, uno por línea, con la fecha de nacimiento y el estado decodificados de cada fila.',
    bulkCount: '{n} CURPs: {v} válidas, {i} inválidas',
    bulkTruncated: 'Solo se comprobaron las primeras 100 líneas.',
    copyAll: 'Copiar todos los resultados',
    downloadCsv: 'Descargar .csv',
    colInput: 'CURP',
    colVerdict: 'Veredicto',
    colBirthdate: 'Fecha de nacimiento',
    colState: 'Estado de nacimiento',
    colReason: 'Motivo',
    verdictValid: 'Válida',
    verdictInvalid: 'Inválida',
    note: 'Un dígito de control válido prueba solo que la CURP está bien formada. No prueba que la persona exista: solo el RENAPO puede confirmar que una CURP pertenece a una persona real. Una CURP es un dato personal, así que solo comprueba una CURP que tengas derecho a manejar, y nunca pegues la CURP de otra persona en un sitio en el que no confíes.',
    privacy: 'Privacidad: cada comprobación corre localmente en tu navegador. Nada de lo que escribes se sube, se guarda ni lo ve nadie más.',
    seeAlso: 'Más validadores',
    siblings: [
      { href: '/es/tools/validador-de-clabe', label: 'Validador de CLABE' },
      { href: '/es/tools/validador-de-numero-de-ruta', label: 'Validador de Número de Ruta' },
      { href: '/es/tools/validador-de-codigo-swift', label: 'Validador de Código SWIFT/BIC' },
      { href: '/es/tools/validador-de-tarjeta-de-credito', label: 'Validador de Tarjeta de Crédito' },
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

export default function CurpValidatorTool({ lang = 'en' }) {
  const t = STR[lang] || STR.en;
  const [mode, setMode] = useState('validate');
  const [curpText, setCurpText] = useState('BOXW310820HNERXN09');
  const [chars17, setChars17] = useState('BOXW310820HNERXN0');
  const [bulkText, setBulkText] = useState('');
  const [copied, setCopied] = useState('');

  const result = useMemo(
    () => (mode === 'validate' ? validateCurp(curpText, lang) : null),
    [mode, curpText, lang],
  );

  const checkResult = useMemo(
    () => (mode === 'checkdigit' ? computeCheckDigit(chars17) : null),
    [mode, chars17],
  );

  const bulk = useMemo(
    () => (mode === 'bulk' ? bulkValidateCurp(bulkText, lang) : null),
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
    setCurpText(sample);
  };

  const clearAll = () => {
    setCurpText('');
    setChars17('');
    setBulkText('');
  };

  const fullCurp =
    checkResult && checkResult.checkDigit !== undefined
      ? chars17.replace(/[\s-]/g, '').toUpperCase() + String(checkResult.checkDigit)
      : '';

  const bulkCsv = bulk
    ? 'curp,valid,birthdate,sex,state,reason\n' +
      bulk.rows
        .map((r) =>
          [r.input, r.valid ? 'valid' : 'invalid', r.birthdate || '', r.sexLabel || '', r.stateName || '', r.valid ? '' : r.error || '']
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
            ? `${r.input} = ${t.verdictValid}${r.birthdate ? ' (' + r.birthdate + ')' : ''}${r.stateName ? ', ' + r.stateName : ''}`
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
          <label htmlFor="curp-input" style={labelStyle}>{t.curpLabel}</label>
          <input
            id="curp-input"
            type="text"
            value={curpText}
            onChange={(e) => setCurpText(e.target.value)}
            placeholder={t.curpPlaceholder}
            style={{ ...inputStyle, marginTop: 6, letterSpacing: '0.04em', textTransform: 'uppercase' }}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12, alignItems: 'center' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{t.sample}:</span>
            {SAMPLE_CURPS.map((s) => (
              <button key={s} type="button" onClick={() => loadSample(s)} style={btnStyle}>{s}</button>
            ))}
          </div>

          {result && result.digits ? (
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
                        <td style={tdStyle}>{t.initials}</td>
                        <td style={tdStyle}><strong>{result.initials}</strong></td>
                      </tr>
                      {result.birthdate && (
                        <tr>
                          <td style={tdStyle}>{t.birthdate}</td>
                          <td style={tdStyle}><strong>{result.birthdate}</strong></td>
                        </tr>
                      )}
                      {result.sexLabel && (
                        <tr>
                          <td style={tdStyle}>{t.sex}</td>
                          <td style={tdStyle}><strong>{result.sexLabel} ({result.sex})</strong></td>
                        </tr>
                      )}
                      {result.stateCode && (
                        <tr>
                          <td style={tdStyle}>{t.stateCode}</td>
                          <td style={tdStyle}><strong>{result.stateCode}</strong></td>
                        </tr>
                      )}
                      {result.stateName && (
                        <tr>
                          <td style={tdStyle}>{t.stateName}</td>
                          <td style={tdStyle}><strong>{result.stateName}</strong></td>
                        </tr>
                      )}
                      {result.consonants && (
                        <tr>
                          <td style={tdStyle}>{t.consonants}</td>
                          <td style={tdStyle}><strong>{result.consonants}</strong></td>
                        </tr>
                      )}
                      {result.generationChar && (
                        <tr>
                          <td style={tdStyle}>{t.generationChar}</td>
                          <td style={tdStyle}><strong>{result.generationChar}</strong></td>
                        </tr>
                      )}
                      {result.age !== undefined && (
                        <tr>
                          <td style={tdStyle}>{t.age}</td>
                          <td style={tdStyle}><strong>{result.age}</strong></td>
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
                    </tbody>
                  </table>
                </div>
              </div>

              {result.steps && (
                <div style={{ marginTop: 16 }}>
                  <p style={{ fontWeight: 700, margin: '0 0 4px' }}>{t.workingTitle}</p>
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
                            <td style={tdStyle}>{s.char}</td>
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
                    {' → (10 - '}
                    {result.sum % 10}
                    {') % 10 = '}
                    <strong>{result.expectedCheckDigit}</strong>
                  </p>
                </div>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => copyText(result.digits, 'curp')} style={primaryBtnStyle}>{copied === 'curp' ? t.copied : t.copyCurp}</button>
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
          <label htmlFor="curp-17" style={labelStyle}>{t.checkDigitLabel}</label>
          <input
            id="curp-17"
            type="text"
            value={chars17}
            onChange={(e) => setChars17(e.target.value)}
            placeholder={t.checkDigitPlaceholder}
            style={{ ...inputStyle, marginTop: 6, letterSpacing: '0.04em', textTransform: 'uppercase' }}
          />
          {checkResult && checkResult.checkDigit !== undefined ? (
            <div style={{ marginTop: 16 }}>
              <p style={{ fontSize: '0.95rem', fontWeight: 600, margin: '0 0 4px' }}>{t.checkDigitResult}</p>
              <p style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0 0 4px', wordBreak: 'break-all', color: '#1d4ed8' }}>
                {fullCurp}
              </p>
              <p style={{ fontSize: '0.92rem', margin: '0 0 8px' }}>
                {t.weightedSum}: <strong>{checkResult.sum}</strong>
                {' → '}
                {t.checkDigit}: <strong>{checkResult.checkDigit}</strong>
              </p>
              <button type="button" onClick={() => copyText(fullCurp, 'full')} style={primaryBtnStyle}>{copied === 'full' ? t.copied : t.copyFull}</button>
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
          <label htmlFor="curp-bulk" style={labelStyle}>{t.bulkLabel}</label>
          <textarea
            id="curp-bulk"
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
                      <th style={thStyle}>{t.colBirthdate}</th>
                      <th style={thStyle}>{t.colState}</th>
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
                        <td style={tdStyle}>{row.birthdate || ''}</td>
                        <td style={tdStyle}>{row.stateName || t.stateUnknown}</td>
                        <td style={tdStyle}>{row.valid ? '' : <span style={{ color: '#b91c1c' }}>{row.error}</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => copyText(bulkTextOut, 'bulk')} style={primaryBtnStyle}>{copied === 'bulk' ? t.copied : t.copyAll}</button>
                <button type="button" onClick={() => downloadFile('curp-results.csv', bulkCsv, 'text/csv;charset=utf-8')} style={btnStyle}>{t.downloadCsv}</button>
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
