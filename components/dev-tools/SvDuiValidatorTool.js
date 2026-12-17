'use client';
/* El Salvador DUI and NIT Validator: validate a DUI (Documento
   Unico de Identidad, 9 digits printed as 8 digits, a hyphen,
   and a check digit, for example 01234567-8), complete an
   8-digit DUI base with a warning (87654321 completes to
   87654321-0), or format-check a 14-digit NIT printed
   NNNN-NNNNNN-NNN-N (for example 0614-010190-101-1). The type
   is auto-detected from the cleaned digit count; hyphens,
   spaces or dots are accepted as separators and letters are
   rejected. The DUI check digit weights the base digits 9
   down to 2 and takes (10 - (weighted sum % 10)) % 10; that
   algorithm is community-documented and verified against
   known-valid DUIs, not reproduced from an official
   government specification. The DGII does not publish the
   14-digit NIT check digit calculation, so that check is
   format only. A pass never proves that a number exists, is
   active, or belongs to a holder: only RNPN records (DUI) or
   Ministerio de Hacienda / DGII records (NIT) confirm that.
   These numbers are personal data, so only check one you are
   entitled to handle. Bulk mode checks up to 100 numbers with
   .csv download. 100% in your browser, nothing uploaded. */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  validateSvDui,
  bulkValidateSvDui,
  SV_FORMATS,
  SAMPLE_SV_DUIS,
} from '@/lib/sv-dui-utils';

const STR = {
  en: {
    modeTitle: 'Validate an El Salvador DUI or NIT',
    modeValidate: 'Validate',
    modeBulk: 'Bulk mode',
    duiLabel: 'DUI (9 digits), DUI base (8 digits) or NIT (14 digits)',
    duiPlaceholder: 'Paste a number, for example: 01234567-8',
    sample: 'Sample numbers',
    sampleKinds: { dui: 'DUI', nit: 'NIT format sample', 'dui-base': 'DUI base, check digit missing' },
    clear: 'Clear',
    copyNumber: 'Copy number',
    copyDigits: 'Copy digits only',
    downloadTxt: 'Download .txt',
    copied: 'Copied!',
    empty: 'Paste an El Salvador DUI, an 8-digit DUI base or a 14-digit NIT and the verdict appears here live, with the type detected and the check digit worked out. Try the sample: 01234567-8.',
    validTitle: 'Valid number',
    warningTitle: 'Warning: check this number',
    invalidTitle: 'Invalid number',
    validLineDui: 'The check digit matches the weighted-sum calculation for this base. This DUI is well formed.',
    validLineNit: 'The 14-digit format checks out. No check digit was verified, because the DGII does not publish that calculation.',
    breakdownTitle: 'Number breakdown',
    formatted: 'Canonical number',
    digitsOnly: 'Digits only',
    kind: 'Detected type',
    base: 'DUI base (8 digits)',
    checkDigit: 'Check digit',
    expectedCheckDigit: 'Expected check digit',
    weightedSum: 'Weighted sum (weights 9 to 2)',
    structureHint: 'Structure: a DUI is 9 digits written as an 8-digit base, a hyphen and a check digit, and for a Salvadoran adult that same number is the NIT. Companies, foreigners and minors have a 14-digit NIT printed NNNN-NNNNNN-NNN-N. The type is auto-detected from the digit count.',
    referenceTitle: 'Format and weights reference',
    colCode: 'Format',
    colMeaning: 'Meaning',
    referenceNote: 'Worked example: base 01234567 weighted 9, 8, 7, 6, 5, 4, 3, 2 gives 0 + 8 + 14 + 18 + 20 + 20 + 18 + 14 = 112, and (10 - (112 % 10)) % 10 = 8, so the DUI reads 01234567-8. The algorithm is community-documented and verified against known-valid DUIs, not reproduced from an official government specification.',
    bulkLabel: 'One number per line (up to 100)',
    bulkPlaceholder: '01234567-8\n12345678-4\n0614-010190-101-1\n87654321',
    bulkEmpty: 'Paste one number per line above and the verdicts appear here, one per line, with the detected type.',
    bulkCount: '{n} numbers: {v} valid, {w} with warnings, {i} invalid',
    bulkTruncated: 'Only the first 100 lines were checked.',
    copyAll: 'Copy all results',
    downloadCsv: 'Download .csv',
    colInput: 'Number',
    colVerdict: 'Verdict',
    colCanonical: 'Canonical',
    colReason: 'Reason',
    verdictValid: 'Valid',
    verdictWarning: 'Warning',
    verdictInvalid: 'Invalid',
    note: 'Honest limits: the DUI check digit algorithm used here is community-documented and verified against known-valid DUIs, not reproduced from an official government specification, and the DGII does not publish the 14-digit NIT check digit calculation (it is treated as confidential), so the NIT check is format only. A pass never proves that a number exists, is active, or belongs to a holder: only RNPN records (DUI) or Ministerio de Hacienda / DGII records (NIT) confirm that. These numbers are personal data, so only check numbers you are entitled to handle.',
    privacy: 'Privacy: every check runs locally in your browser. Nothing you type is uploaded, stored or seen by anyone else.',
    seeAlso: 'More validators',
    siblings: [
      { href: '/tools/costa-rica-cedula-validator', label: 'Costa Rica Cedula Validator' },
      { href: '/tools/panama-cedula-validator', label: 'Panama Cedula Validator' },
      { href: '/tools/nicaragua-cedula-validator', label: 'Nicaragua Cedula Validator' },
      { href: '/tools/guatemala-nit-validator', label: 'Guatemala NIT Validator' },
      { href: '/tools/dominican-rnc-validator', label: 'Dominican RNC Validator' },
      { href: '/tools/uruguay-rut-validator', label: 'Uruguay RUT Validator' },
    ],
  },
  es: {
    modeTitle: 'Valida un DUI o NIT de El Salvador',
    modeValidate: 'Validar',
    modeBulk: 'Modo masivo',
    duiLabel: 'DUI (9 dígitos), base de DUI (8 dígitos) o NIT (14 dígitos)',
    duiPlaceholder: 'Pega un número, por ejemplo: 01234567-8',
    sample: 'Números de ejemplo',
    sampleKinds: { dui: 'DUI', nit: 'Ejemplo de formato NIT', 'dui-base': 'Base de DUI, sin dígito verificador' },
    clear: 'Limpiar',
    copyNumber: 'Copiar número',
    copyDigits: 'Copiar solo dígitos',
    downloadTxt: 'Descargar .txt',
    copied: '¡Copiado!',
    empty: 'Pega un DUI de El Salvador, una base de DUI de 8 dígitos o un NIT de 14 dígitos y el veredicto aparece aquí en vivo, con el tipo detectado y el dígito verificador calculado. Prueba el ejemplo: 01234567-8.',
    validTitle: 'Número válido',
    warningTitle: 'Advertencia: revisa este número',
    invalidTitle: 'Número inválido',
    validLineDui: 'El dígito verificador coincide con el cálculo de suma ponderada de esta base. Este DUI está bien formado.',
    validLineNit: 'El formato de 14 dígitos pasa. No se verificó ningún dígito verificador, porque la DGII no publica ese cálculo.',
    breakdownTitle: 'Desglose del número',
    formatted: 'Número canónico',
    digitsOnly: 'Solo dígitos',
    kind: 'Tipo detectado',
    base: 'Base del DUI (8 dígitos)',
    checkDigit: 'Dígito verificador',
    expectedCheckDigit: 'Dígito verificador esperado',
    weightedSum: 'Suma ponderada (pesos de 9 a 2)',
    structureHint: 'Estructura: un DUI tiene 9 dígitos escritos como base de 8 dígitos, guion y dígito verificador, y para un adulto salvadoreño ese mismo número es el NIT. Las empresas, los extranjeros y los menores tienen un NIT de 14 dígitos impreso NNNN-NNNNNN-NNN-N. El tipo se detecta automáticamente por la cantidad de dígitos.',
    referenceTitle: 'Referencia de formato y pesos',
    colCode: 'Formato',
    colMeaning: 'Significado',
    referenceNote: 'Ejemplo calculado: la base 01234567 ponderada 9, 8, 7, 6, 5, 4, 3, 2 da 0 + 8 + 14 + 18 + 20 + 20 + 18 + 14 = 112, y (10 - (112 % 10)) % 10 = 8, así que el DUI se lee 01234567-8. El algoritmo está documentado por la comunidad y verificado contra DUI válidos conocidos, no reproducido de una especificación oficial del gobierno.',
    bulkLabel: 'Un número por línea (hasta 100)',
    bulkPlaceholder: '01234567-8\n12345678-4\n0614-010190-101-1\n87654321',
    bulkEmpty: 'Pega un número por línea arriba y los veredictos aparecen aquí, uno por línea, con el tipo detectado.',
    bulkCount: '{n} números: {v} válidos, {w} con advertencias, {i} inválidos',
    bulkTruncated: 'Solo se comprobaron las primeras 100 líneas.',
    copyAll: 'Copiar todos los resultados',
    downloadCsv: 'Descargar .csv',
    colInput: 'Número',
    colVerdict: 'Veredicto',
    colCanonical: 'Canónico',
    colReason: 'Motivo',
    verdictValid: 'Válido',
    verdictWarning: 'Advertencia',
    verdictInvalid: 'Inválido',
    note: 'Límites honestos: el algoritmo del dígito verificador del DUI usado aquí está documentado por la comunidad y verificado contra DUI válidos conocidos, no reproducido de una especificación oficial del gobierno, y la DGII no publica el cálculo del dígito verificador del NIT de 14 dígitos (se trata como confidencial), así que la comprobación del NIT es solo de formato. Un aprobado nunca prueba que un número exista, esté activo, ni que pertenezca a un titular: solo los registros del RNPN (DUI) o del Ministerio de Hacienda / DGII (NIT) confirman eso. Estos números son datos personales, así que solo comprueba números que tengas derecho a manejar.',
    privacy: 'Privacidad: cada comprobación corre localmente en tu navegador. Nada de lo que escribes se sube, se guarda ni lo ve nadie más.',
    seeAlso: 'Más validadores',
    siblings: [
      { href: '/es/tools/validador-de-cedula-costa-rica', label: 'Validador de Cédula de Costa Rica' },
      { href: '/es/tools/validador-de-cedula-panama', label: 'Validador de Cédula de Panamá' },
      { href: '/es/tools/validador-de-cedula-nicaragua', label: 'Validador de Cédula de Nicaragua' },
      { href: '/es/tools/validador-de-nit-guatemala', label: 'Validador de NIT de Guatemala' },
      { href: '/es/tools/validador-de-rnc-dominicano', label: 'Validador de RNC Dominicano' },
      { href: '/es/tools/validador-de-rut-uruguay', label: 'Validador de RUT de Uruguay' },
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

export default function SvDuiValidatorTool({ lang = 'en' }) {
  const t = STR[lang] || STR.en;
  const [mode, setMode] = useState('validate');
  const [duiText, setDuiText] = useState('01234567-8');
  const [bulkText, setBulkText] = useState('');
  const [copied, setCopied] = useState('');

  const result = useMemo(
    () => (mode === 'validate' ? validateSvDui(duiText, lang) : null),
    [mode, duiText, lang],
  );

  const bulk = useMemo(
    () => (mode === 'bulk' ? bulkValidateSvDui(bulkText, lang) : null),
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
    setDuiText(sample);
  };

  const clearAll = () => {
    setDuiText('');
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
        result.digits ? t.digitsOnly + ': ' + result.digits : '',
        result.base ? t.base + ': ' + result.base : '',
        result.checkDigit != null ? t.checkDigit + ': ' + result.checkDigit : '',
        result.expectedCheckDigit != null ? t.expectedCheckDigit + ': ' + result.expectedCheckDigit : '',
        result.weightedSum != null ? t.weightedSum + ': ' + result.weightedSum : '',
        ...(result.notes || []),
      ]
        .filter(Boolean)
        .join('\n') + '\n'
    : '';

  const bulkCsv = bulk
    ? 'number,verdict,canonical,digits,type,base,check_digit,expected_check_digit,weighted_sum,reason\n' +
      bulk.rows
        .map((r) =>
          [
            r.input,
            r.status,
            r.canonical || '',
            r.digits || '',
            r.kind || '',
            r.base || '',
            r.checkDigit != null ? r.checkDigit : '',
            r.expectedCheckDigit != null ? r.expectedCheckDigit : '',
            r.weightedSum != null ? r.weightedSum : '',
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

  const referenceRows = SV_FORMATS.map((r) => ({ code: r.code, meaning: r[lang] || r.en }));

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
          <label htmlFor="svdui-input" style={labelStyle}>{t.duiLabel}</label>
          <input
            id="svdui-input"
            type="text"
            value={duiText}
            onChange={(e) => setDuiText(e.target.value)}
            placeholder={t.duiPlaceholder}
            style={{ ...inputStyle, marginTop: 6, letterSpacing: '0.04em' }}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12, alignItems: 'center' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{t.sample}:</span>
            {SAMPLE_SV_DUIS.map((s) => (
              <button key={s.value} type="button" onClick={() => loadSample(s.value)} style={btnStyle}>{t.sampleKinds[s.kind]}: {s.value}</button>
            ))}
          </div>

          {result && result.canonical ? (
            <div style={{ marginTop: 16 }}>
              <p
                style={{
                  fontSize: '1.25rem',
                  fontWeight: 700,
                  margin: '0 0 4px',
                  wordBreak: 'break-all',
                  color: verdictColor(result.status),
                }}
              >
                {result.status === 'valid' ? t.validTitle : result.status === 'warning' ? t.warningTitle : t.invalidTitle}
              </p>
              {result.status === 'valid' && (
                <p style={{ fontSize: '0.95rem', margin: '0 0 12px' }}>{result.kind === 'nit' ? t.validLineNit : t.validLineDui}</p>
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
                      <tr>
                        <td style={tdStyle}>{t.formatted}</td>
                        <td style={tdStyle}><strong>{result.canonical}</strong></td>
                      </tr>
                      <tr>
                        <td style={tdStyle}>{t.digitsOnly}</td>
                        <td style={tdStyle}><strong>{result.digits}</strong></td>
                      </tr>
                      <tr>
                        <td style={tdStyle}>{t.kind}</td>
                        <td style={tdStyle}><strong>{result.kindLabel}</strong></td>
                      </tr>
                      {result.base && (
                        <tr>
                          <td style={tdStyle}>{t.base}</td>
                          <td style={tdStyle}><strong>{result.base}</strong></td>
                        </tr>
                      )}
                      {result.checkDigit != null && (
                        <tr>
                          <td style={tdStyle}>{t.checkDigit}</td>
                          <td style={tdStyle}><strong>{result.checkDigit}</strong></td>
                        </tr>
                      )}
                      {result.expectedCheckDigit != null && (
                        <tr>
                          <td style={tdStyle}>{t.expectedCheckDigit}</td>
                          <td style={tdStyle}><strong>{result.expectedCheckDigit}</strong></td>
                        </tr>
                      )}
                      {result.weightedSum != null && (
                        <tr>
                          <td style={tdStyle}>{t.weightedSum}</td>
                          <td style={tdStyle}><strong>{result.weightedSum}</strong></td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <p style={{ fontSize: '0.85rem', color: '#6b7280', margin: '8px 0 0' }}>{t.structureHint}</p>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => copyText(result.canonical, 'number')} style={primaryBtnStyle}>{copied === 'number' ? t.copied : t.copyNumber}</button>
                <button type="button" onClick={() => copyText(result.digits, 'digits')} style={btnStyle}>{copied === 'digits' ? t.copied : t.copyDigits}</button>
                <button type="button" onClick={() => downloadFile('el-salvador-dui-result.txt', singleTxt, 'text/plain;charset=utf-8')} style={btnStyle}>{t.downloadTxt}</button>
              </div>
            </div>
          ) : result && result.error && duiText.trim() ? (
            <div style={{ marginTop: 16 }}>
              <p style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0 0 4px', color: verdictColor('invalid') }}>{t.invalidTitle}</p>
              <p style={{ ...errorStyle, margin: 0 }}>{result.error}</p>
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
          <label htmlFor="svdui-bulk" style={labelStyle}>{t.bulkLabel}</label>
          <textarea
            id="svdui-bulk"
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
                        <td style={tdStyle}>
                          <strong style={{ color: verdictColor(row.status) }}>{verdictLabel(row.status)}</strong>
                        </td>
                        <td style={tdStyle}>{row.canonical || ''}</td>
                        <td style={tdStyle}>
                          {row.status === 'valid' ? (
                            <span>{row.kindLabel || ''}{(row.notes || []).length ? ' ' + row.notes.join(' ') : ''}</span>
                          ) : (
                            <span style={{ color: verdictColor(row.status) }}>
                              {row.error || (row.warnings || []).join(' ')}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => copyText(bulkTextOut, 'bulk')} style={primaryBtnStyle}>{copied === 'bulk' ? t.copied : t.copyAll}</button>
                <button type="button" onClick={() => downloadFile('el-salvador-dui-results.csv', bulkCsv, 'text/csv;charset=utf-8')} style={btnStyle}>{t.downloadCsv}</button>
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
