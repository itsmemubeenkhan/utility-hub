'use client';
/* Costa Rica Cedula Validator: validate a cedula fisica
   (9 digits, P-TTTT-AAAA, for example 1-0234-0567), a cedula
   juridica (10 digits, 3-CCC-SSSSSS, for example
   3-101-123456), a NITE (3-120-SSSSSS natural person or
   3-130-SSSSSS legal entity) or a DIMEX (11 or 12 digits, one
   block, for example 155812345678). The type is auto-detected
   from the cleaned digit count; hyphens, spaces or dots are
   accepted as separators and letters are rejected. Costa Rica
   publishes NO check digit for any of these numbers, so this
   is format and structure validation only: a pass means well
   formed, never that the number exists, is active, or belongs
   to a holder. Only TSE, Registro Nacional, Hacienda or DGME
   records confirm that. These numbers are personal data, so
   only check one you are entitled to handle. Bulk mode checks
   up to 100 numbers with .csv download. 100% in your browser,
   nothing uploaded. */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  validateCrCedula,
  bulkValidateCrCedula,
  CR_FIRST_DIGITS,
  CR_JURIDICA_CLASSES,
  SAMPLE_CR_CEDULAS,
  SAMPLE_WARNING_CR_CEDULA,
} from '@/lib/cr-cedula-utils';

const STR = {
  en: {
    modeTitle: 'Validate a Costa Rica cedula',
    modeValidate: 'Validate',
    modeBulk: 'Bulk mode',
    cedulaLabel: 'Cedula fisica, juridica, NITE or DIMEX',
    cedulaPlaceholder: 'Paste a number, for example: 1-0234-0567',
    sample: 'Sample numbers',
    sampleKinds: { fisica: 'Cedula fisica', juridica: 'Cedula juridica', nite: 'NITE', dimex: 'DIMEX' },
    sampleWarning: 'Unknown class warning sample',
    clear: 'Clear',
    copyCedula: 'Copy number',
    copyDigits: 'Copy digits only',
    downloadTxt: 'Download .txt',
    copied: 'Copied!',
    empty: 'Paste a Costa Rica cedula fisica, cedula juridica, NITE or DIMEX and the verdict appears here live, with the type detected and decoded. Try the sample: 1-0234-0567.',
    validTitle: 'Valid number format',
    warningTitle: 'Warning: check this number',
    invalidTitle: 'Invalid number',
    validLine: 'The structure checks out and the type decodes cleanly. This number is well formed. Costa Rica publishes no check digit, so this is a format pass only.',
    breakdownTitle: 'Number breakdown',
    formatted: 'Canonical number',
    digitsOnly: 'Digits only',
    kind: 'Detected type',
    firstDigit: 'First digit',
    firstDigitMeaning: 'First digit meaning',
    tomo: 'Tomo',
    asiento: 'Asiento',
    classCode: 'Class',
    classMeaning: 'Class meaning',
    sequential: 'Sequential',
    niteHolder: 'NITE holder type',
    structureHint: 'Structure: cedula fisica is 9 digits written P-TTTT-AAAA, cedula juridica and NITE are 10 digits written 3-CCC-SSSSSS, and DIMEX is 11 or 12 digits in one block. The type is auto-detected from the digit count.',
    referenceTitle: 'Decode reference',
    colCode: 'Code',
    colMeaning: 'Meaning',
    referenceNote: 'First digit of a cedula fisica: 1 to 7 is the province of birth registration, 8 is a naturalized Costa Rican, 9 is a special birth registration. Classes 120 and 130 are NITE, not cedula juridica. A juridica class outside the common list still passes the format check with a warning.',
    bulkLabel: 'One number per line (up to 100)',
    bulkPlaceholder: '1-0234-0567\n3-101-123456\n3-120-123456\n155812345678',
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
    note: 'Costa Rica publishes no check digit for the cedula fisica, cedula juridica, NITE or DIMEX, so this tool checks format and structure only. A pass means the number is well formed, never that it exists, is active, or belongs to a holder. Only TSE, Registro Nacional, Hacienda or DGME records confirm that. These numbers are personal data, so only check numbers you are entitled to handle.',
    privacy: 'Privacy: every check runs locally in your browser. Nothing you type is uploaded, stored or seen by anyone else.',
    seeAlso: 'More validators',
    siblings: [
      { href: '/tools/panama-cedula-validator', label: 'Panama Cedula Validator' },
      { href: '/tools/nicaragua-cedula-validator', label: 'Nicaragua Cedula Validator' },
      { href: '/tools/dominican-rnc-validator', label: 'Dominican RNC Validator' },
      { href: '/tools/guatemala-nit-validator', label: 'Guatemala NIT Validator' },
      { href: '/tools/uruguay-rut-validator', label: 'Uruguay RUT Validator' },
      { href: '/tools/venezuela-rif-validator', label: 'Venezuela RIF Validator' },
    ],
  },
  es: {
    modeTitle: 'Valida una cédula de Costa Rica',
    modeValidate: 'Validar',
    modeBulk: 'Modo masivo',
    cedulaLabel: 'Cédula física, cédula jurídica, NITE o DIMEX',
    cedulaPlaceholder: 'Pega un número, por ejemplo: 1-0234-0567',
    sample: 'Números de ejemplo',
    sampleKinds: { fisica: 'Cédula física', juridica: 'Cédula jurídica', nite: 'NITE', dimex: 'DIMEX' },
    sampleWarning: 'Ejemplo de clase desconocida con advertencia',
    clear: 'Limpiar',
    copyCedula: 'Copiar número',
    copyDigits: 'Copiar solo dígitos',
    downloadTxt: 'Descargar .txt',
    copied: '¡Copiado!',
    empty: 'Pega una cédula física, cédula jurídica, NITE o DIMEX de Costa Rica y el veredicto aparece aquí en vivo, con el tipo detectado y decodificado. Prueba el ejemplo: 1-0234-0567.',
    validTitle: 'Formato de número válido',
    warningTitle: 'Advertencia: revisa este número',
    invalidTitle: 'Número inválido',
    validLine: 'La estructura pasa y el tipo se decodifica limpio. Este número está bien formado. Costa Rica no publica dígito verificador, así que esto es solo un aprobado de formato.',
    breakdownTitle: 'Desglose del número',
    formatted: 'Número canónico',
    digitsOnly: 'Solo dígitos',
    kind: 'Tipo detectado',
    firstDigit: 'Primer dígito',
    firstDigitMeaning: 'Significado del primer dígito',
    tomo: 'Tomo',
    asiento: 'Asiento',
    classCode: 'Clase',
    classMeaning: 'Significado de la clase',
    sequential: 'Secuencial',
    niteHolder: 'Tipo de titular del NITE',
    structureHint: 'Estructura: la cédula física tiene 9 dígitos escritos P-TTTT-AAAA, la cédula jurídica y el NITE tienen 10 dígitos escritos 3-CCC-SSSSSS, y el DIMEX tiene 11 o 12 dígitos en un solo bloque. El tipo se detecta automáticamente por la cantidad de dígitos.',
    referenceTitle: 'Referencia de decodificación',
    colCode: 'Código',
    colMeaning: 'Significado',
    referenceNote: 'Primer dígito de una cédula física: 1 a 7 es la provincia de registro de nacimiento, 8 es costarricense naturalizado, 9 es registro especial de nacimiento. Las clases 120 y 130 son NITE, no cédula jurídica. Una clase jurídica fuera de la lista común igual pasa el formato, con advertencia.',
    bulkLabel: 'Un número por línea (hasta 100)',
    bulkPlaceholder: '1-0234-0567\n3-101-123456\n3-120-123456\n155812345678',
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
    note: 'Costa Rica no publica dígito verificador para la cédula física, la cédula jurídica, el NITE ni el DIMEX, así que esta herramienta comprueba solo formato y estructura. Un aprobado significa que el número está bien formado, nunca que exista, esté activo, ni que pertenezca a un titular. Solo los registros del TSE, el Registro Nacional, Hacienda o la DGME confirman eso. Estos números son datos personales, así que solo comprueba números que tengas derecho a manejar.',
    privacy: 'Privacidad: cada comprobación corre localmente en tu navegador. Nada de lo que escribes se sube, se guarda ni lo ve nadie más.',
    seeAlso: 'Más validadores',
    siblings: [
      { href: '/es/tools/validador-de-cedula-panama', label: 'Validador de Cédula de Panamá' },
      { href: '/es/tools/validador-de-cedula-nicaragua', label: 'Validador de Cédula de Nicaragua' },
      { href: '/es/tools/validador-de-rnc-dominicano', label: 'Validador de RNC Dominicano' },
      { href: '/es/tools/validador-de-nit-guatemala', label: 'Validador de NIT de Guatemala' },
      { href: '/es/tools/validador-de-rut-uruguay', label: 'Validador de RUT de Uruguay' },
      { href: '/es/tools/validador-de-rif-venezuela', label: 'Validador de RIF de Venezuela' },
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

export default function CrCedulaValidatorTool({ lang = 'en' }) {
  const t = STR[lang] || STR.en;
  const [mode, setMode] = useState('validate');
  const [cedulaText, setCedulaText] = useState('1-0234-0567');
  const [bulkText, setBulkText] = useState('');
  const [copied, setCopied] = useState('');

  const result = useMemo(
    () => (mode === 'validate' ? validateCrCedula(cedulaText, lang) : null),
    [mode, cedulaText, lang],
  );

  const bulk = useMemo(
    () => (mode === 'bulk' ? bulkValidateCrCedula(bulkText, lang) : null),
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
    setCedulaText(sample);
  };

  const clearAll = () => {
    setCedulaText('');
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
        result.firstDigitMeaning ? t.firstDigitMeaning + ': ' + result.firstDigitMeaning : '',
        result.tomo ? t.tomo + ': ' + result.tomo : '',
        result.asiento ? t.asiento + ': ' + result.asiento : '',
        result.classCode ? t.classCode + ': ' + result.classCode + (result.classMeaning ? ' (' + result.classMeaning + ')' : '') : '',
        result.niteHolder ? t.niteHolder + ': ' + result.niteHolder : '',
        result.sequential ? t.sequential + ': ' + result.sequential : '',
        ...(result.notes || []),
      ]
        .filter(Boolean)
        .join('\n') + '\n'
    : '';

  const bulkCsv = bulk
    ? 'number,verdict,canonical,digits,type,decode,reason\n' +
      bulk.rows
        .map((r) =>
          [
            r.input,
            r.status,
            r.canonical || '',
            r.digits || '',
            r.kind || '',
            r.firstDigitMeaning || r.classMeaning || r.niteHolder || '',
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

  const referenceRows = [
    ...CR_FIRST_DIGITS.map((r) => ({ code: String(r.code), meaning: r[lang] || r.en })),
    ...CR_JURIDICA_CLASSES.map((r) => ({ code: '3-' + r.code, meaning: r[lang] || r.en })),
    { code: '3-120', meaning: 'NITE: ' + (lang === 'es' ? 'persona física' : 'natural person') },
    { code: '3-130', meaning: 'NITE: ' + (lang === 'es' ? 'persona jurídica' : 'legal entity') },
  ];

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
          <label htmlFor="crcedula-input" style={labelStyle}>{t.cedulaLabel}</label>
          <input
            id="crcedula-input"
            type="text"
            value={cedulaText}
            onChange={(e) => setCedulaText(e.target.value)}
            placeholder={t.cedulaPlaceholder}
            style={{ ...inputStyle, marginTop: 6, letterSpacing: '0.04em' }}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12, alignItems: 'center' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{t.sample}:</span>
            {SAMPLE_CR_CEDULAS.map((s) => (
              <button key={s.value} type="button" onClick={() => loadSample(s.value)} style={btnStyle}>{t.sampleKinds[s.kind]}: {s.value}</button>
            ))}
            <button type="button" onClick={() => loadSample(SAMPLE_WARNING_CR_CEDULA)} style={btnStyle}>{t.sampleWarning}: {SAMPLE_WARNING_CR_CEDULA}</button>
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
                      {result.firstDigitMeaning && (
                        <tr>
                          <td style={tdStyle}>{t.firstDigitMeaning}</td>
                          <td style={tdStyle}><strong>{result.firstDigit} = {result.firstDigitMeaning}</strong></td>
                        </tr>
                      )}
                      {result.tomo && (
                        <tr>
                          <td style={tdStyle}>{t.tomo}</td>
                          <td style={tdStyle}><strong>{result.tomo}</strong></td>
                        </tr>
                      )}
                      {result.asiento && (
                        <tr>
                          <td style={tdStyle}>{t.asiento}</td>
                          <td style={tdStyle}><strong>{result.asiento}</strong></td>
                        </tr>
                      )}
                      {result.classCode && (
                        <tr>
                          <td style={tdStyle}>{t.classCode}</td>
                          <td style={tdStyle}><strong>{result.classCode}{result.classMeaning ? ' = ' + result.classMeaning : ''}</strong></td>
                        </tr>
                      )}
                      {result.niteHolder && (
                        <tr>
                          <td style={tdStyle}>{t.niteHolder}</td>
                          <td style={tdStyle}><strong>{result.niteHolder}</strong></td>
                        </tr>
                      )}
                      {result.sequential && (
                        <tr>
                          <td style={tdStyle}>{t.sequential}</td>
                          <td style={tdStyle}><strong>{result.sequential}</strong></td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <p style={{ fontSize: '0.85rem', color: '#6b7280', margin: '8px 0 0' }}>{t.structureHint}</p>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => copyText(result.canonical, 'cedula')} style={primaryBtnStyle}>{copied === 'cedula' ? t.copied : t.copyCedula}</button>
                <button type="button" onClick={() => copyText(result.digits, 'digits')} style={btnStyle}>{copied === 'digits' ? t.copied : t.copyDigits}</button>
                <button type="button" onClick={() => downloadFile('costa-rica-cedula-result.txt', singleTxt, 'text/plain;charset=utf-8')} style={btnStyle}>{t.downloadTxt}</button>
              </div>
            </div>
          ) : result && result.error && cedulaText.trim() ? (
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
          <label htmlFor="crcedula-bulk" style={labelStyle}>{t.bulkLabel}</label>
          <textarea
            id="crcedula-bulk"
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
                <button type="button" onClick={() => downloadFile('costa-rica-cedula-results.csv', bulkCsv, 'text/csv;charset=utf-8')} style={btnStyle}>{t.downloadCsv}</button>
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
