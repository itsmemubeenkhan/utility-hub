'use client';
/* Ghana Card PIN and GRA TIN Validator: validate a Ghana
   Card PIN (3-letter country code, hyphen, 8 or 9 digits,
   hyphen, 1 check character, for example GHA-123456789-1)
   and decode citizen versus non-citizen form, or validate a
   GRA organisation TIN (11 characters: C00, P00, G00, Q00
   or V00 prefix, 7 digits, check character 0 to 9 or X).
   Since 1 April 2021 the Ghana Card PIN is the individual
   TIN, and since 1 January 2022 it is the only individual
   TIN the GRA accepts for new filings, so an old P-number
   warns. An unknown GRA prefix warns as unrecognized rather
   than failing. The check character algorithm is not
   published by the GRA or the NIA, so a pass is correctly
   formed only, never proof the number was issued, is active
   or is registered; the GRA Verify TIN tool (personal
   numbers only) and NIA verification are the official
   checks. Input works with or without hyphens or spaces,
   but GRA forms want the dashes as printed, so the
   canonical dashed form is shown. Bulk mode checks up to
   100 numbers with .csv download. A PIN or TIN is personal
   data, so only check one you are entitled to handle. 100%
   in your browser, nothing uploaded. */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  validateGhGhana,
  bulkValidateGhGhana,
  GH_FORMATS,
  SAMPLE_GH_NUMBERS,
} from '@/lib/gh-ghana-utils';

const STR = {
  en: {
    modeTitle: 'Validate a Ghana Card PIN or GRA TIN',
    modeValidate: 'Validate',
    modeBulk: 'Bulk mode',
    label: 'Ghana Card PIN or GRA TIN',
    placeholder: 'Paste a number, for example: GHA-123456789-1',
    sample: 'Sample numbers (illustrative examples only)',
    sampleKinds: { citizen: 'Citizen PIN', nonCitizen: 'Non-citizen PIN', organisation: 'Company TIN', oldTin: 'Old P-number', invalid: 'Invalid example' },
    clear: 'Clear',
    copyNumber: 'Copy number',
    downloadTxt: 'Download .txt',
    copied: 'Copied!',
    empty: 'Paste a Ghana Card PIN or a GRA TIN and the verdict appears here live, with the prefix, digit block, check character and holder type decoded. Try the sample: GHA-123456789-1.',
    validTitle: 'Valid number',
    warningTitle: 'Warning: check this number',
    invalidTitle: 'Invalid number',
    validLine: 'This number is correctly formed and every part decodes cleanly. That is format only, not proof it was issued or is registered, and the check character algorithm is not published.',
    breakdownTitle: 'Number breakdown',
    formatted: 'Canonical form',
    compact: 'Compact form (no separators)',
    kind: 'Number type',
    prefix: 'Prefix',
    holderType: 'Holder type',
    serial: 'Digit block',
    serialLength: 'Digit block length',
    checkChar: 'Check character',
    checkCharNote: 'algorithm not published, format and structure only',
    structureHint: 'Structure: a Ghana Card PIN is a 3-letter country code (GHA for citizens, the holder\'s own ISO nationality code for non-citizens), 8 or 9 digits and 1 check character, written with dashes as printed. A GRA organisation TIN is 11 characters: a C00, P00, G00, Q00 or V00 prefix, 7 digits and a check character (0 to 9 or X).',
    referenceTitle: 'Format reference',
    colCode: 'Format',
    colMeaning: 'Meaning',
    referenceNote: 'Worked example: GHA-123456789-1, the example the GRA itself uses, decodes as country code GHA (Ghanaian citizen), digit block 123456789 and check character 1, and since 1 April 2021 that PIN is also the individual TIN for tax. The non-citizen, company and old P-number samples on this page are illustrative format examples only, not real numbers.',
    bulkLabel: 'One number per line (up to 100)',
    bulkPlaceholder: 'GHA-123456789-1\nNGA-123456789-1\nC0001234560\nP0012345678',
    bulkEmpty: 'Paste one number per line above and the verdicts appear here, one per line, with the canonical form and holder type.',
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
    note: 'Honest limits: the check character algorithm is not published by the GRA or the NIA, so this tool checks format and structure only. A pass means correctly formed, never that the number was issued, is active, or is registered to anyone. The official checks are the GRA Verify TIN tool (personal numbers only) and NIA verification for institutions. An old P-number warns because since 1 January 2022 the Ghana Card PIN is the only individual TIN the GRA accepts for new filings. A PIN or TIN is personal data, so only check numbers you are entitled to handle.',
    privacy: 'Privacy: every check runs locally in your browser. Nothing you type is uploaded, stored or seen by anyone else.',
    seeAlso: 'More validators',
    siblings: [
      { href: '/tools/bolivia-ci-validator', label: 'Bolivia CI Validator' },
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
      { href: '/tools/routing-number-validator', label: 'Routing Number Validator' },
      { href: '/tools/swift-bic-code-validator', label: 'SWIFT BIC Code Validator' },
    ],
  },
  es: {
    modeTitle: 'Valida un PIN de Ghana Card o un TIN de la GRA',
    modeValidate: 'Validar',
    modeBulk: 'Modo masivo',
    label: 'PIN de Ghana Card o TIN de la GRA',
    placeholder: 'Pega un número, por ejemplo: GHA-123456789-1',
    sample: 'Números de ejemplo (solo ejemplos ilustrativos)',
    sampleKinds: { citizen: 'PIN de ciudadano', nonCitizen: 'PIN de no ciudadano', organisation: 'TIN de empresa', oldTin: 'Número P antiguo', invalid: 'Ejemplo inválido' },
    clear: 'Limpiar',
    copyNumber: 'Copiar número',
    downloadTxt: 'Descargar .txt',
    copied: '¡Copiado!',
    empty: 'Pega un PIN de Ghana Card o un TIN de la GRA y el veredicto aparece aquí en vivo, con el prefijo, el bloque de dígitos, el carácter de control y el tipo de titular decodificados. Prueba el ejemplo: GHA-123456789-1.',
    validTitle: 'Número válido',
    warningTitle: 'Advertencia: revisa este número',
    invalidTitle: 'Número inválido',
    validLine: 'Este número está bien formado y cada parte se decodifica sin problema. Eso es solo formato, no prueba de que haya sido emitido o esté registrado, y el algoritmo del carácter de control no está publicado.',
    breakdownTitle: 'Desglose del número',
    formatted: 'Forma canónica',
    compact: 'Forma compacta (sin separadores)',
    kind: 'Tipo de número',
    prefix: 'Prefijo',
    holderType: 'Tipo de titular',
    serial: 'Bloque de dígitos',
    serialLength: 'Longitud del bloque de dígitos',
    checkChar: 'Carácter de control',
    checkCharNote: 'algoritmo no publicado, solo formato y estructura',
    structureHint: 'Estructura: un PIN de Ghana Card es un código de país de 3 letras (GHA para ciudadanos, el código ISO de nacionalidad del titular para no ciudadanos), 8 o 9 dígitos y 1 carácter de control, escrito con guiones tal como está impreso. Un TIN de organización de la GRA tiene 11 caracteres: un prefijo C00, P00, G00, Q00 o V00, 7 dígitos y un carácter de control (0 a 9 o X).',
    referenceTitle: 'Referencia de formato',
    colCode: 'Formato',
    colMeaning: 'Significado',
    referenceNote: 'Ejemplo calculado: GHA-123456789-1, el ejemplo que usa la propia GRA, se decodifica como código de país GHA (ciudadano ghanés), bloque de dígitos 123456789 y carácter de control 1, y desde el 1 de abril de 2021 ese PIN es también el TIN personal para impuestos. Los ejemplos de no ciudadano, empresa y número P antiguo de esta página son solo ejemplos ilustrativos de formato, no números reales.',
    bulkLabel: 'Un número por línea (hasta 100)',
    bulkPlaceholder: 'GHA-123456789-1\nNGA-123456789-1\nC0001234560\nP0012345678',
    bulkEmpty: 'Pega un número por línea arriba y los veredictos aparecen aquí, uno por línea, con la forma canónica y el tipo de titular.',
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
    note: 'Límites honestos: el algoritmo del carácter de control no lo publican ni la GRA ni la NIA, así que esta herramienta comprueba solo formato y estructura. Un aprobado significa bien formado, nunca que el número haya sido emitido, esté activo o esté registrado a nombre de alguien. Las comprobaciones oficiales son la herramienta Verify TIN de la GRA (solo números personales) y la verificación de la NIA para instituciones. Un número P antiguo genera advertencia porque desde el 1 de enero de 2022 el PIN de la Ghana Card es el único TIN personal que la GRA acepta para nuevas declaraciones. Un PIN o TIN es un dato personal, así que solo comprueba números que tengas derecho a manejar.',
    privacy: 'Privacidad: cada comprobación corre localmente en tu navegador. Nada de lo que escribes se sube, se guarda ni lo ve nadie más.',
    seeAlso: 'Más validadores',
    siblings: [
      { href: '/es/tools/validador-de-ci-bolivia', label: 'Validador de CI de Bolivia' },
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
      { href: '/es/tools/validador-de-numero-de-ruta', label: 'Validador de Número de Ruta' },
      { href: '/es/tools/validador-de-codigo-swift', label: 'Validador de Código SWIFT' },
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

export default function GhGhanaValidatorTool({ lang = 'en' }) {
  const t = STR[lang] || STR.en;
  const [mode, setMode] = useState('validate');
  const [text, setText] = useState('GHA-123456789-1');
  const [bulkText, setBulkText] = useState('');
  const [copied, setCopied] = useState('');

  const result = useMemo(
    () => (mode === 'validate' ? validateGhGhana(text, lang) : null),
    [mode, text, lang],
  );
  const bulk = useMemo(
    () => (mode === 'bulk' ? bulkValidateGhGhana(bulkText, lang) : null),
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
        result.prefix ? t.prefix + ': ' + result.prefix : '',
        result.prefixMeaning || '',
        result.serial ? t.serial + ': ' + result.serial : '',
        result.checkChar ? t.checkChar + ': ' + result.checkChar + ' (' + t.checkCharNote + ')' : '',
        result.compact ? t.compact + ': ' + result.compact : '',
        ...(result.notes || []),
      ]
        .filter(Boolean)
        .join('\n') + '\n'
    : '';

  const bulkCsv = bulk
    ? 'number,verdict,canonical,compact,number_type,prefix,holder_type,digit_block,digit_block_length,check_character,reason\n' +
      bulk.rows
        .map((r) =>
          [
            r.input,
            r.status,
            r.canonical || '',
            r.compact || '',
            r.kind || '',
            r.prefix || '',
            r.holderType || '',
            r.serial || '',
            r.serialLength != null ? r.serialLength : '',
            r.checkChar || '',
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

  const referenceRows = GH_FORMATS.map((r) => ({ code: r.code, meaning: r[lang] || r.en }));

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
          <label htmlFor="ghghana-input" style={labelStyle}>{t.label}</label>
          <input
            id="ghghana-input"
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t.placeholder}
            style={{ ...inputStyle, marginTop: 6, letterSpacing: '0.04em' }}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12, alignItems: 'center' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{t.sample}:</span>
            {SAMPLE_GH_NUMBERS.map((s) => (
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
                      <tr><td style={tdStyle}>{t.compact}</td><td style={tdStyle}><strong>{result.compact}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.kind}</td><td style={tdStyle}><strong>{result.kindLabel}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.prefix}</td><td style={tdStyle}><strong>{result.prefix}</strong>{result.prefixMeaning ? ' (' + result.prefixMeaning + ')' : ''}</td></tr>
                      <tr><td style={tdStyle}>{t.serial}</td><td style={tdStyle}><strong>{result.serial}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.serialLength}</td><td style={tdStyle}><strong>{result.serialLength}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.checkChar}</td><td style={tdStyle}><strong>{result.checkChar}</strong> ({t.checkCharNote})</td></tr>
                    </tbody>
                  </table>
                </div>
                <p style={{ fontSize: '0.85rem', color: '#6b7280', margin: '8px 0 0' }}>{t.structureHint}</p>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => copyText(result.canonical, 'number')} style={primaryBtnStyle}>{copied === 'number' ? t.copied : t.copyNumber}</button>
                <button type="button" onClick={() => downloadFile('ghana-card-pin-result.txt', singleTxt, 'text/plain;charset=utf-8')} style={btnStyle}>{t.downloadTxt}</button>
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
          <label htmlFor="ghghana-bulk" style={labelStyle}>{t.bulkLabel}</label>
          <textarea
            id="ghghana-bulk"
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
                        <td style={tdStyle}>{row.canonical || ''}{row.holderType ? ' ' + row.holderType : ''}</td>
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
                <button type="button" onClick={() => downloadFile('ghana-card-pin-results.csv', bulkCsv, 'text/csv;charset=utf-8')} style={btnStyle}>{t.downloadCsv}</button>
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
