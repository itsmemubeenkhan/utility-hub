'use client';
/* CLABE Validator: validate an 18-digit Mexican CLABE (SPEI transfer
   account number) with the 3-7-1 weighted check digit, look up the
   bank from the Banxico SPEI participant list, show the field-by-field
   breakdown and the full weighted-sum working, compute a missing
   check digit from 17 digits, and bulk-validate up to 100 CLABEs
   with .csv download. A valid check digit proves the number is
   well-formed only, never that the account exists or who owns it.
   100% in your browser, nothing is uploaded. */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  validateClabe,
  computeCheckDigit,
  bulkValidateClabe,
  SAMPLE_CLABES,
} from '@/lib/clabe-utils';

const STR = {
  en: {
    modeTitle: 'Validate a CLABE',
    modeValidate: 'Validate',
    modeCheckDigit: 'Check-digit mode',
    modeBulk: 'Bulk mode',
    clabeLabel: 'CLABE (18 digits)',
    clabePlaceholder: 'Paste a CLABE, for example: 012345678901234568',
    sample: 'Sample CLABEs',
    clear: 'Clear',
    copyClabe: 'Copy CLABE',
    copied: 'Copied!',
    empty: 'Paste an 18-digit CLABE and the verdict appears here live, with the bank name, the field breakdown and the full weighted-sum working. Try the sample: 012345678901234568.',
    validTitle: 'Valid CLABE',
    invalidTitle: 'Invalid CLABE',
    validLine: 'The check digit matches. This number is well-formed.',
    breakdownTitle: 'CLABE breakdown',
    bankCode: 'Bank code',
    bankName: 'Bank',
    bankUnknown: 'Not in our list',
    plazaCode: 'Plaza code (branch city)',
    accountNumber: 'Account number',
    checkDigit: 'Check digit (digit 18)',
    expectedCheckDigit: 'Expected check digit',
    weightedSum: 'Weighted sum',
    workingTitle: 'Weighted-sum working (weights 3, 7, 1 repeating)',
    colPosition: '#',
    colDigit: 'Digit',
    colWeight: 'Weight',
    colProduct: 'Product',
    colMod: 'Product mod 10',
    checkDigitTitle: 'Compute the missing check digit',
    checkDigitLabel: 'First 17 digits of the CLABE',
    checkDigitPlaceholder: 'Type 17 digits, for example: 01234567890123456',
    checkDigitEmpty: 'Type the first 17 digits and the 18th digit appears here, with the weighted sum shown.',
    checkDigitResult: 'Complete CLABE',
    copyFull: 'Copy complete CLABE',
    bulkLabel: 'One CLABE per line (up to 100)',
    bulkPlaceholder: '012345678901234568\n032180000118359719\n002010077777777771',
    bulkEmpty: 'Paste one CLABE per line above and the verdicts appear here, one per line, with the bank name for each row.',
    bulkCount: '{n} CLABEs: {v} valid, {i} invalid',
    bulkTruncated: 'Only the first 100 lines were checked.',
    copyAll: 'Copy all results',
    downloadCsv: 'Download .csv',
    colInput: 'CLABE',
    colVerdict: 'Verdict',
    colBank: 'Bank',
    colReason: 'Reason',
    verdictValid: 'Valid',
    verdictInvalid: 'Invalid',
    note: 'A valid check digit proves the CLABE is well-formed only. It does not prove the account exists, is active, or belongs to the person you think it does. Always confirm the beneficiary name your banking app shows before you send a SPEI transfer.',
    privacy: 'Privacy: every check runs locally in your browser. Nothing you type is uploaded, stored or seen by anyone else.',
    seeAlso: 'More validators',
    siblings: [
      { href: '/tools/routing-number-validator', label: 'ABA Routing Number Validator' },
      { href: '/tools/swift-bic-code-validator', label: 'SWIFT/BIC Code Validator' },
      { href: '/tools/credit-card-validator', label: 'Credit Card Validator' },
      { href: '/tools/isbn-validator', label: 'ISBN Validator' },
    ],
  },
  es: {
    modeTitle: 'Valida una CLABE',
    modeValidate: 'Validar',
    modeCheckDigit: 'Modo de dígito de control',
    modeBulk: 'Modo masivo',
    clabeLabel: 'CLABE (18 dígitos)',
    clabePlaceholder: 'Pega una CLABE, por ejemplo: 012345678901234568',
    sample: 'CLABEs de ejemplo',
    clear: 'Limpiar',
    copyClabe: 'Copiar CLABE',
    copied: '¡Copiado!',
    empty: 'Pega una CLABE de 18 dígitos y el veredicto aparece aquí en vivo, con el nombre del banco, el desglose de campos y el cálculo completo de la suma ponderada. Prueba el ejemplo: 012345678901234568.',
    validTitle: 'CLABE válida',
    invalidTitle: 'CLABE inválida',
    validLine: 'El dígito de control coincide. Este número está bien formado.',
    breakdownTitle: 'Desglose de la CLABE',
    bankCode: 'Código de banco',
    bankName: 'Banco',
    bankUnknown: 'No está en nuestra lista',
    plazaCode: 'Código de plaza (ciudad de sucursal)',
    accountNumber: 'Número de cuenta',
    checkDigit: 'Dígito de control (dígito 18)',
    expectedCheckDigit: 'Dígito de control esperado',
    weightedSum: 'Suma ponderada',
    workingTitle: 'Cálculo de la suma ponderada (pesos 3, 7, 1 en repetición)',
    colPosition: '#',
    colDigit: 'Dígito',
    colWeight: 'Peso',
    colProduct: 'Producto',
    colMod: 'Producto mod 10',
    checkDigitTitle: 'Calcula el dígito de control faltante',
    checkDigitLabel: 'Primeros 17 dígitos de la CLABE',
    checkDigitPlaceholder: 'Escribe 17 dígitos, por ejemplo: 01234567890123456',
    checkDigitEmpty: 'Escribe los primeros 17 dígitos y el dígito 18 aparece aquí, con la suma ponderada a la vista.',
    checkDigitResult: 'CLABE completa',
    copyFull: 'Copiar CLABE completa',
    bulkLabel: 'Una CLABE por línea (hasta 100)',
    bulkPlaceholder: '012345678901234568\n032180000118359719\n002010077777777771',
    bulkEmpty: 'Pega una CLABE por línea arriba y los veredictos aparecen aquí, uno por línea, con el nombre del banco de cada fila.',
    bulkCount: '{n} CLABEs: {v} válidas, {i} inválidas',
    bulkTruncated: 'Solo se comprobaron las primeras 100 líneas.',
    copyAll: 'Copiar todos los resultados',
    downloadCsv: 'Descargar .csv',
    colInput: 'CLABE',
    colVerdict: 'Veredicto',
    colBank: 'Banco',
    colReason: 'Motivo',
    verdictValid: 'Válida',
    verdictInvalid: 'Inválida',
    note: 'Un dígito de control válido prueba solo que la CLABE está bien formada. No prueba que la cuenta exista, esté activa, ni que pertenezca a la persona que crees. Confirma siempre el nombre del beneficiario que muestra tu app bancaria antes de enviar una transferencia SPEI.',
    privacy: 'Privacidad: cada comprobación corre localmente en tu navegador. Nada de lo que escribes se sube, se guarda ni lo ve nadie más.',
    seeAlso: 'Más validadores',
    siblings: [
      { href: '/es/tools/validador-de-numero-de-ruta', label: 'Validador de Número de Ruta' },
      { href: '/es/tools/validador-de-codigo-swift', label: 'Validador de Código SWIFT/BIC' },
      { href: '/es/tools/validador-de-tarjeta-de-credito', label: 'Validador de Tarjeta de Crédito' },
      { href: '/es/tools/validador-de-isbn', label: 'Validador de ISBN' },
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

export default function ClabeValidatorTool({ lang = 'en' }) {
  const t = STR[lang] || STR.en;
  const [mode, setMode] = useState('validate');
  const [clabeText, setClabeText] = useState('012345678901234568');
  const [digits17, setDigits17] = useState('01234567890123456');
  const [bulkText, setBulkText] = useState('');
  const [copied, setCopied] = useState('');

  const result = useMemo(
    () => (mode === 'validate' ? validateClabe(clabeText) : null),
    [mode, clabeText],
  );

  const checkResult = useMemo(
    () => (mode === 'checkdigit' ? computeCheckDigit(digits17) : null),
    [mode, digits17],
  );

  const bulk = useMemo(
    () => (mode === 'bulk' ? bulkValidateClabe(bulkText) : null),
    [mode, bulkText],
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
    setClabeText(sample);
  };

  const clearAll = () => {
    setClabeText('');
    setDigits17('');
    setBulkText('');
  };

  const fullClabe =
    checkResult && checkResult.checkDigit !== undefined
      ? digits17.replace(/[\s-]/g, '') + String(checkResult.checkDigit)
      : '';

  const bulkCsv = bulk
    ? 'clabe,valid,bank,reason\n' +
      bulk.rows
        .map((r) =>
          [r.input, r.valid ? 'valid' : 'invalid', r.bankName || '', r.valid ? '' : r.error || '']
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
            ? `${r.input} = ${t.verdictValid}${r.bankName ? ' (' + r.bankName + ')' : ''}`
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
          <label htmlFor="clabe-input" style={labelStyle}>{t.clabeLabel}</label>
          <input
            id="clabe-input"
            type="text"
            inputMode="numeric"
            value={clabeText}
            onChange={(e) => setClabeText(e.target.value)}
            placeholder={t.clabePlaceholder}
            style={{ ...inputStyle, marginTop: 6, letterSpacing: '0.04em' }}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12, alignItems: 'center' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{t.sample}:</span>
            {SAMPLE_CLABES.map((s) => (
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
                        <td style={tdStyle}>{t.bankCode}</td>
                        <td style={tdStyle}><strong>{result.bankCode}</strong></td>
                      </tr>
                      <tr>
                        <td style={tdStyle}>{t.bankName}</td>
                        <td style={tdStyle}><strong>{result.bankName || t.bankUnknown}</strong></td>
                      </tr>
                      <tr>
                        <td style={tdStyle}>{t.plazaCode}</td>
                        <td style={tdStyle}><strong>{result.plazaCode}</strong></td>
                      </tr>
                      <tr>
                        <td style={tdStyle}>{t.accountNumber}</td>
                        <td style={tdStyle}><strong>{result.accountNumber}</strong></td>
                      </tr>
                      <tr>
                        <td style={tdStyle}>{t.checkDigit}</td>
                        <td style={tdStyle}><strong>{result.checkDigit}</strong></td>
                      </tr>
                      <tr>
                        <td style={tdStyle}>{t.expectedCheckDigit}</td>
                        <td style={tdStyle}><strong>{result.expectedCheckDigit}</strong></td>
                      </tr>
                      <tr>
                        <td style={tdStyle}>{t.weightedSum}</td>
                        <td style={tdStyle}><strong>{result.sum}</strong></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div style={{ marginTop: 16 }}>
                <p style={{ fontWeight: 700, margin: '0 0 4px' }}>{t.workingTitle}</p>
                <div style={{ overflowX: 'auto', maxHeight: 320, overflowY: 'auto' }}>
                  <table style={tableStyle}>
                    <thead>
                      <tr>
                        <th style={thStyle}>{t.colPosition}</th>
                        <th style={thStyle}>{t.colDigit}</th>
                        <th style={thStyle}>{t.colWeight}</th>
                        <th style={thStyle}>{t.colProduct}</th>
                        <th style={thStyle}>{t.colMod}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.steps.map((s) => (
                        <tr key={s.position}>
                          <td style={tdStyle}>{s.position}</td>
                          <td style={tdStyle}>{s.digit}</td>
                          <td style={tdStyle}>{s.weight}</td>
                          <td style={tdStyle}>
                            {s.digit} × {s.weight} = {s.product}
                          </td>
                          <td style={tdStyle}><strong>{s.mod}</strong></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p style={{ fontSize: '0.92rem', margin: '8px 0 0' }}>
                  {result.steps.map((s) => s.mod).join(' + ')} = <strong>{result.sum}</strong>
                  {' → (10 - '}
                  {result.sum % 10}
                  {') % 10 = '}
                  <strong>{result.expectedCheckDigit}</strong>
                </p>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => copyText(result.digits, 'clabe')} style={primaryBtnStyle}>{copied === 'clabe' ? t.copied : t.copyClabe}</button>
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
          <label htmlFor="clabe-17" style={labelStyle}>{t.checkDigitLabel}</label>
          <input
            id="clabe-17"
            type="text"
            inputMode="numeric"
            value={digits17}
            onChange={(e) => setDigits17(e.target.value)}
            placeholder={t.checkDigitPlaceholder}
            style={{ ...inputStyle, marginTop: 6, letterSpacing: '0.04em' }}
          />
          {checkResult && checkResult.checkDigit !== undefined ? (
            <div style={{ marginTop: 16 }}>
              <p style={{ fontSize: '0.95rem', fontWeight: 600, margin: '0 0 4px' }}>{t.checkDigitResult}</p>
              <p style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0 0 4px', wordBreak: 'break-all', color: '#1d4ed8' }}>
                {fullClabe}
              </p>
              <p style={{ fontSize: '0.92rem', margin: '0 0 8px' }}>
                {t.weightedSum}: <strong>{checkResult.sum}</strong>
                {' → '}
                {t.checkDigit}: <strong>{checkResult.checkDigit}</strong>
              </p>
              <button type="button" onClick={() => copyText(fullClabe, 'full')} style={primaryBtnStyle}>{copied === 'full' ? t.copied : t.copyFull}</button>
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
          <label htmlFor="clabe-bulk" style={labelStyle}>{t.bulkLabel}</label>
          <textarea
            id="clabe-bulk"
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
                      <th style={thStyle}>{t.colBank}</th>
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
                        <td style={tdStyle}>{row.bankName || t.bankUnknown}</td>
                        <td style={tdStyle}>{row.valid ? '' : <span style={{ color: '#b91c1c' }}>{row.error}</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => copyText(bulkTextOut, 'bulk')} style={primaryBtnStyle}>{copied === 'bulk' ? t.copied : t.copyAll}</button>
                <button type="button" onClick={() => downloadFile('clabe-results.csv', bulkCsv, 'text/csv;charset=utf-8')} style={btnStyle}>{t.downloadCsv}</button>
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
