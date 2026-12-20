'use client';
/* Bolivia CI (Cedula de Identidad) Validator: validate a CI
   number issued by SEGIP and decode its structure. The root
   number (numero raiz) is typically 7 to 8 digits, with 6 or
   9 to 10 digits flagged as an unusual length. The optional
   complemento is a hyphen plus exactly 2 alphanumeric
   characters, for example 2601642-1K, and exists only when
   the same root was assigned to more than one person; most
   cards have none, and a complemento of "0", a single
   character, or placeholder characters is rejected. The
   optional extension is a 2-letter department-of-issue
   abbreviation (LP, SC, CB, CH, OR, PT, TJ, BE, PD). The
   Cedula de Identidad de Extranjero (CIE) carries an "E-"
   prefix. There is no public check digit and no birth date
   or sex encoded in the number, so a pass is correctly
   formed only, never proof the document exists or belongs
   to someone; the SEGIP registry is the real check. Spaces
   and dots work as thousand separators, the complemento may
   be attached when unambiguous, and the extension may be
   separated or attached. Bulk mode checks up to 100 numbers
   with .csv download. A CI number is personal data, so only
   check one you are entitled to handle. 100% in your
   browser, nothing uploaded. */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  validateBoCi,
  bulkValidateBoCi,
  BO_FORMATS,
  SAMPLE_BO_CIS,
} from '@/lib/bo-ci-utils';

const STR = {
  en: {
    modeTitle: 'Validate a Bolivia CI number',
    modeValidate: 'Validate',
    modeBulk: 'Bulk mode',
    label: 'CI number (root, optional complemento and extension)',
    placeholder: 'Paste a number, for example: 2601642-1K',
    sample: 'Sample numbers (illustrative examples only)',
    sampleKinds: { plain: 'Plain root', complemento: 'With complemento', extension: 'Complemento + extension', cie: 'CIE (foreigner)' },
    clear: 'Clear',
    copyNumber: 'Copy number',
    downloadTxt: 'Download .txt',
    copied: 'Copied!',
    empty: 'Paste a Bolivia CI number and the verdict appears here live, with the root, complemento, department extension and document type decoded. Try the sample: 2601642-1K.',
    validTitle: 'Valid number',
    warningTitle: 'Warning: check this number',
    invalidTitle: 'Invalid number',
    validLine: 'This CI number is correctly formed: the root length is typical and every part decodes cleanly. That is format only, not proof the document exists, and there is no public check digit to verify.',
    breakdownTitle: 'Number breakdown',
    formatted: 'Canonical form',
    aggregated: 'Aggregated form (no separators)',
    kind: 'Document',
    root: 'Root number (numero raiz)',
    rootLength: 'Root length',
    complemento: 'Complemento',
    complementoNone: 'None',
    extension: 'Extension (department of issue)',
    extensionNone: 'None shown',
    checkDigit: 'Check digit',
    checkDigitValue: 'none public, format and structure only',
    structureHint: 'Structure: a numeric root number, typically 7 to 8 digits, an optional complemento after a hyphen (exactly 2 alphanumeric characters, only when the same root was assigned to more than one person), and an optional 2-letter department extension. The CIE for foreigners adds an "E-" prefix. No birth date or sex is encoded in the number.',
    referenceTitle: 'Format reference',
    colCode: 'Format',
    colMeaning: 'Meaning',
    referenceNote: 'Worked example: 8472910-1B SC decodes as root 8472910, complemento 1B (that root was assigned to more than one person) and extension SC (Santa Cruz), aggregated as 84729101BSC with no separators for invoicing records. Sample numbers on this page are illustrative format examples only.',
    bulkLabel: 'One number per line (up to 100)',
    bulkPlaceholder: '1234567\n2601642-1K\n8472910-1B SC\nE-1234567',
    bulkEmpty: 'Paste one number per line above and the verdicts appear here, one per line, with the canonical form and document type.',
    bulkCount: '{n} numbers: {v} valid, {w} with warnings, {i} invalid',
    bulkTruncated: 'Only the first 100 lines were checked.',
    copyAll: 'Copy all results',
    downloadCsv: 'Download .csv',
    colInput: 'Number',
    colVerdict: 'Verdict',
    colCanonical: 'Canonical form',
    colReason: 'Reason',
    verdictValid: 'Valid',
    verdictWarning: 'Warning',
    verdictInvalid: 'Invalid',
    note: 'Honest limits: there is no public check digit, so this tool checks format and structure only. A pass means correctly formed, never that the document exists or belongs to someone; the SEGIP registry is the real check. A root of 6 or 9 to 10 digits is flagged as an unusual length rather than rejected, because some onboarding specs accept up to 10. A CI number is personal data, so only check numbers you are entitled to handle.',
    privacy: 'Privacy: every check runs locally in your browser. Nothing you type is uploaded, stored or seen by anyone else.',
    seeAlso: 'More validators',
    siblings: [
      { href: '/tools/cuba-carnet-validator', label: 'Cuba Carnet Validator' },
      { href: '/tools/honduras-dni-validator', label: 'Honduras DNI Validator' },
      { href: '/tools/el-salvador-dui-validator', label: 'El Salvador DUI Validator' },
      { href: '/tools/costa-rica-cedula-validator', label: 'Costa Rica Cedula Validator' },
      { href: '/tools/panama-cedula-validator', label: 'Panama Cedula Validator' },
      { href: '/tools/nicaragua-cedula-validator', label: 'Nicaragua Cedula Validator' },
      { href: '/tools/guatemala-nit-validator', label: 'Guatemala NIT Validator' },
      { href: '/tools/dominican-rnc-validator', label: 'Dominican RNC Validator' },
      { href: '/tools/paraguay-ruc-validator', label: 'Paraguay RUC Validator' },
      { href: '/tools/venezuela-rif-validator', label: 'Venezuela RIF Validator' },
      { href: '/tools/uruguay-rut-validator', label: 'Uruguay RUT Validator' },
      { href: '/tools/curp-validator', label: 'CURP Validator' },
      { href: '/tools/clabe-validator', label: 'CLABE Validator' },
    ],
  },
  es: {
    modeTitle: 'Valida un número de CI de Bolivia',
    modeValidate: 'Validar',
    modeBulk: 'Modo masivo',
    label: 'Número de CI (raíz, complemento y extensión opcionales)',
    placeholder: 'Pega un número, por ejemplo: 2601642-1K',
    sample: 'Números de ejemplo (solo ejemplos ilustrativos)',
    sampleKinds: { plain: 'Raíz simple', complemento: 'Con complemento', extension: 'Complemento + extensión', cie: 'CIE (extranjero)' },
    clear: 'Limpiar',
    copyNumber: 'Copiar número',
    downloadTxt: 'Descargar .txt',
    copied: '¡Copiado!',
    empty: 'Pega un número de CI de Bolivia y el veredicto aparece aquí en vivo, con la raíz, el complemento, la extensión de departamento y el tipo de documento decodificados. Prueba el ejemplo: 2601642-1K.',
    validTitle: 'Número válido',
    warningTitle: 'Advertencia: revisa este número',
    invalidTitle: 'Número inválido',
    validLine: 'Este número de CI está bien formado: la longitud de la raíz es la típica y cada parte se decodifica sin problema. Eso es solo formato, no prueba de que el documento exista, y no hay dígito verificador público que comprobar.',
    breakdownTitle: 'Desglose del número',
    formatted: 'Forma canónica',
    aggregated: 'Forma agregada (sin separadores)',
    kind: 'Documento',
    root: 'Número raíz',
    rootLength: 'Longitud de la raíz',
    complemento: 'Complemento',
    complementoNone: 'Ninguno',
    extension: 'Extensión (departamento de emisión)',
    extensionNone: 'Sin extensión',
    checkDigit: 'Dígito verificador',
    checkDigitValue: 'ninguno público, solo formato y estructura',
    structureHint: 'Estructura: un número raíz numérico, normalmente de 7 a 8 dígitos, un complemento opcional después de un guion (exactamente 2 caracteres alfanuméricos, solo cuando la misma raíz se asignó a más de una persona) y una extensión opcional de departamento de 2 letras. La CIE para extranjeros agrega el prefijo "E-". No hay fecha de nacimiento ni sexo codificados en el número.',
    referenceTitle: 'Referencia de formato',
    colCode: 'Formato',
    colMeaning: 'Significado',
    referenceNote: 'Ejemplo calculado: 8472910-1B SC se decodifica como raíz 8472910, complemento 1B (esa raíz se asignó a más de una persona) y extensión SC (Santa Cruz), agregado como 84729101BSC sin separadores para registros de facturación. Los números de ejemplo de esta página son solo ejemplos ilustrativos de formato.',
    bulkLabel: 'Un número por línea (hasta 100)',
    bulkPlaceholder: '1234567\n2601642-1K\n8472910-1B SC\nE-1234567',
    bulkEmpty: 'Pega un número por línea arriba y los veredictos aparecen aquí, uno por línea, con la forma canónica y el tipo de documento.',
    bulkCount: '{n} números: {v} válidos, {w} con advertencias, {i} inválidos',
    bulkTruncated: 'Solo se comprobaron las primeras 100 líneas.',
    copyAll: 'Copiar todos los resultados',
    downloadCsv: 'Descargar .csv',
    colInput: 'Número',
    colVerdict: 'Veredicto',
    colCanonical: 'Forma canónica',
    colReason: 'Motivo',
    verdictValid: 'Válido',
    verdictWarning: 'Advertencia',
    verdictInvalid: 'Inválido',
    note: 'Límites honestos: no hay dígito verificador público, así que esta herramienta comprueba solo formato y estructura. Un aprobado significa bien formado, nunca que el documento exista ni que pertenezca a alguien; el registro del SEGIP es la comprobación real. Una raíz de 6 o de 9 a 10 dígitos se marca como longitud inusual en vez de rechazarse, porque algunas especificaciones de registro aceptan hasta 10. Un número de CI es un dato personal, así que solo comprueba números que tengas derecho a manejar.',
    privacy: 'Privacidad: cada comprobación corre localmente en tu navegador. Nada de lo que escribes se sube, se guarda ni lo ve nadie más.',
    seeAlso: 'Más validadores',
    siblings: [
      { href: '/es/tools/validador-de-carnet-de-identidad-cuba', label: 'Validador de Carné de Cuba' },
      { href: '/es/tools/validador-de-dni-honduras', label: 'Validador de DNI de Honduras' },
      { href: '/es/tools/validador-de-dui-el-salvador', label: 'Validador de DUI de El Salvador' },
      { href: '/es/tools/validador-de-cedula-costa-rica', label: 'Validador de Cédula de Costa Rica' },
      { href: '/es/tools/validador-de-cedula-panama', label: 'Validador de Cédula de Panamá' },
      { href: '/es/tools/validador-de-cedula-nicaragua', label: 'Validador de Cédula de Nicaragua' },
      { href: '/es/tools/validador-de-nit-guatemala', label: 'Validador de NIT de Guatemala' },
      { href: '/es/tools/validador-de-rnc-dominicano', label: 'Validador de RNC Dominicano' },
      { href: '/es/tools/validador-de-ruc-paraguay', label: 'Validador de RUC de Paraguay' },
      { href: '/es/tools/validador-de-rif-venezuela', label: 'Validador de RIF de Venezuela' },
      { href: '/es/tools/validador-de-rut-uruguay', label: 'Validador de RUT de Uruguay' },
      { href: '/es/tools/validador-de-curp', label: 'Validador de CURP' },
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

export default function BoCiValidatorTool({ lang = 'en' }) {
  const t = STR[lang] || STR.en;
  const [mode, setMode] = useState('validate');
  const [text, setText] = useState('8472910-1B SC');
  const [bulkText, setBulkText] = useState('');
  const [copied, setCopied] = useState('');

  const result = useMemo(
    () => (mode === 'validate' ? validateBoCi(text, lang) : null),
    [mode, text, lang],
  );
  const bulk = useMemo(
    () => (mode === 'bulk' ? bulkValidateBoCi(bulkText, lang) : null),
    [mode, bulkText, lang],
  );

  const copyText = async (value, key) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      setTimeout(() => setCopied(''), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  const loadSample = (sample) => {
    setMode('validate');
    setText(sample);
  };
  const clearAll = () => {
    setText('');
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
        result.root ? t.root + ': ' + result.root : '',
        t.complemento + ': ' + (result.complemento || t.complementoNone),
        result.complementoMeaning || '',
        t.extension + ': ' +
          (result.extension ? result.extension + ' (' + result.department + ')' : t.extensionNone),
        result.aggregated ? t.aggregated + ': ' + result.aggregated : '',
        ...(result.notes || []),
      ]
        .filter(Boolean)
        .join('\n') + '\n'
    : '';

  const bulkCsv = bulk
    ? 'number,verdict,canonical,aggregated,document_type,root,root_length,complemento,extension,department,reason\n' +
      bulk.rows
        .map((r) =>
          [
            r.input,
            r.status,
            r.canonical || '',
            r.aggregated || '',
            r.kind || '',
            r.root || '',
            r.rootLength != null ? r.rootLength : '',
            r.complemento || '',
            r.extension || '',
            r.department || '',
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

  const referenceRows = BO_FORMATS.map((r) => ({ code: r.code, meaning: r[lang] || r.en }));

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
          <label htmlFor="boci-input" style={labelStyle}>{t.label}</label>
          <input
            id="boci-input"
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t.placeholder}
            style={{ ...inputStyle, marginTop: 6, letterSpacing: '0.04em' }}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12, alignItems: 'center' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{t.sample}:</span>
            {SAMPLE_BO_CIS.map((s) => (
              <button key={s.value} type="button" onClick={() => loadSample(s.value)} style={btnStyle}>{t.sampleKinds[s.kind]}: {s.value}</button>
            ))}
          </div>

          {result && result.canonical && result.status !== 'invalid' ? (
            <div style={{ marginTop: 16 }}>
              <p style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0 0 4px', wordBreak: 'break-all', color: verdictColor(result.status) }}>
                {result.status === 'valid' ? t.validTitle : t.warningTitle}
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
                      <tr><td style={tdStyle}>{t.formatted}</td><td style={tdStyle}><strong>{result.canonical}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.aggregated}</td><td style={tdStyle}><strong>{result.aggregated}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.kind}</td><td style={tdStyle}><strong>{result.kindLabel}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.root}</td><td style={tdStyle}><strong>{result.root}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.rootLength}</td><td style={tdStyle}><strong>{result.rootLength}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.complemento}</td><td style={tdStyle}><strong>{result.complemento || t.complementoNone}</strong> ({result.complementoMeaning})</td></tr>
                      <tr><td style={tdStyle}>{t.extension}</td><td style={tdStyle}>{result.extension ? <strong>{result.extension} ({result.department})</strong> : t.extensionNone}</td></tr>
                      <tr><td style={tdStyle}>{t.checkDigit}</td><td style={tdStyle}>{t.checkDigitValue}</td></tr>
                    </tbody>
                  </table>
                </div>
                <p style={{ fontSize: '0.85rem', color: '#6b7280', margin: '8px 0 0' }}>{t.structureHint}</p>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => copyText(result.canonical, 'number')} style={primaryBtnStyle}>{copied === 'number' ? t.copied : t.copyNumber}</button>
                <button type="button" onClick={() => downloadFile('bolivia-ci-result.txt', singleTxt, 'text/plain;charset=utf-8')} style={btnStyle}>{t.downloadTxt}</button>
              </div>
            </div>
          ) : result && result.error && text.trim() ? (
            <div style={{ marginTop: 16 }}>
              <p style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0 0 4px', color: verdictColor('invalid') }}>{t.invalidTitle}</p>
              <p style={{ ...errorStyle, margin: 0 }}>{result.error}</p>
              {(result.warnings || []).map((w) => (
                <p key={w} style={{ ...warningStyle, marginTop: 8 }}>{w}</p>
              ))}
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
          <label htmlFor="boci-bulk" style={labelStyle}>{t.bulkLabel}</label>
          <textarea
            id="boci-bulk"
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
                        <td style={tdStyle}><strong style={{ color: verdictColor(row.status) }}>{verdictLabel(row.status)}</strong></td>
                        <td style={tdStyle}>{row.canonical || ''}{row.department ? ' ' + row.department : ''}</td>
                        <td style={tdStyle}>
                          {row.status === 'valid' ? (
                            <span>{(row.notes || []).join(' ')}</span>
                          ) : (
                            <span style={{ color: verdictColor(row.status) }}>{row.error || (row.warnings || []).join(' ')}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => copyText(bulkTextOut, 'bulk')} style={primaryBtnStyle}>{copied === 'bulk' ? t.copied : t.copyAll}</button>
                <button type="button" onClick={() => downloadFile('bolivia-ci-results.csv', bulkCsv, 'text/csv;charset=utf-8')} style={btnStyle}>{t.downloadCsv}</button>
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
