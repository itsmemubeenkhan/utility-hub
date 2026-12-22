'use client';
/* Kenya KRA PIN Validator: validate a KRA PIN, the Kenya
   Personal Identification Number, also called the Kenya
   TIN. Exactly 11 characters: A for an individual or sole
   proprietor, or P for a company, partnership, trust, club,
   NGO or other non-individual, then 9 digits, then 1 final
   letter, for example the illustrative A123456789Z and
   P123456789Z. A sole proprietor uses the proprietor's
   individual A PIN, with no separate business PIN. KRA
   publishes no check-character algorithm for the final
   letter, so a pass is correctly formed only, never proof
   KRA issued the number, that it is active, or that it
   belongs to the presenter; the official check is the KRA
   iTax PIN Checker at itax.kra.go.ke (no login, PIN plus
   security stamp, then Consult), and an active PIN is not
   a Tax Compliance Certificate. Input works in lowercase
   and with spaces or hyphens, normalized to the canonical
   uppercase form with no separators. Bulk mode checks up
   to 100 numbers with .csv download. A PIN is personal
   data, so only check one you are entitled to handle. 100%
   in your browser, nothing uploaded. */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  validateKeKra,
  bulkValidateKeKra,
  KE_FORMATS,
  SAMPLE_KE_NUMBERS,
} from '@/lib/ke-kra-utils';

const STR = {
  en: {
    modeTitle: 'Validate a Kenya KRA PIN',
    modeValidate: 'Validate',
    modeBulk: 'Bulk mode',
    label: 'Kenya KRA PIN (Kenya TIN)',
    placeholder: 'Paste a PIN, for example: A123456789Z',
    sample: 'Sample numbers (illustrative examples only)',
    sampleKinds: { individual: 'Individual A', nonIndividual: 'Company P', invalidFirst: 'Wrong first letter', invalidLong: 'Too long', invalidFinal: 'Digit at the end' },
    clear: 'Clear',
    copyNumber: 'Copy number',
    downloadTxt: 'Download .txt',
    copied: 'Copied!',
    empty: 'Paste a Kenya KRA PIN and the verdict appears here live, with the holder letter, 9-digit block and final letter decoded. Try the illustrative sample: A123456789Z.',
    validTitle: 'Valid KRA PIN format',
    warningTitle: 'Warning: check this number',
    invalidTitle: 'Invalid KRA PIN',
    validLine: 'This PIN is correctly formed and every part decodes cleanly. That is format only, not proof KRA issued it, that it is active, or that it belongs to the presenter, and KRA publishes no check-character algorithm for the final letter.',
    breakdownTitle: 'PIN breakdown',
    formatted: 'Canonical form',
    compact: 'Compact form (no separators)',
    kind: 'Number type',
    prefix: 'Holder letter',
    holderType: 'Holder type',
    serial: 'Digit block',
    serialLength: 'Digit block length',
    checkChar: 'Final letter',
    checkCharNote: 'part of the number, no published check algorithm',
    structureHint: 'Structure: exactly 11 characters, the letter A for an individual or sole proprietor or P for a company, partnership, trust, club, NGO or other non-individual, then 9 digits, then 1 final letter, uppercase with no hyphens or spaces in the canonical form.',
    referenceTitle: 'Format reference',
    colCode: 'Format',
    colMeaning: 'Meaning',
    referenceNote: 'Worked example: the illustrative A123456789Z decodes as holder letter A (individual or sole proprietor), digit block 123456789 and final letter Z. The illustrative P123456789Z decodes the same way with P for a non-individual. Both are format examples only, not real numbers.',
    bulkLabel: 'One PIN per line (up to 100)',
    bulkPlaceholder: 'A123456789Z\nP123456789Z\nX12345678\nA1234567890',
    bulkEmpty: 'Paste one PIN per line above and the verdicts appear here, one per line, with the canonical form and holder type.',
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
    note: 'Honest limits: KRA publishes no check-character algorithm for the final letter, so this tool checks format and structure only. A pass means correctly formed, never that KRA issued the number, that it is active, or that it belongs to the person presenting it. The official check is the KRA iTax PIN Checker at itax.kra.go.ke, which needs no login: enter the PIN and the security stamp, then Consult, to see the status. An active PIN is not a Tax Compliance Certificate, which has its own separate TCC checker. A PIN is personal data, so only check numbers you are entitled to handle.',
    privacy: 'Privacy: every check runs locally in your browser. Nothing you type is uploaded, stored or seen by anyone else.',
    seeAlso: 'More validators',
    siblings: [
      { href: '/tools/ghana-card-pin-validator', label: 'Ghana Card PIN Validator' },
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
    modeTitle: 'Valida un PIN KRA de Kenia',
    modeValidate: 'Validar',
    modeBulk: 'Modo masivo',
    label: 'PIN KRA de Kenia (TIN de Kenia)',
    placeholder: 'Pega un PIN, por ejemplo: A123456789Z',
    sample: 'Números de ejemplo (solo ejemplos ilustrativos)',
    sampleKinds: { individual: 'Persona A', nonIndividual: 'Empresa P', invalidFirst: 'Primera letra incorrecta', invalidLong: 'Demasiado largo', invalidFinal: 'Dígito al final' },
    clear: 'Limpiar',
    copyNumber: 'Copiar número',
    downloadTxt: 'Descargar .txt',
    copied: '¡Copiado!',
    empty: 'Pega un PIN KRA de Kenia y el veredicto aparece aquí en vivo, con la letra del titular, el bloque de 9 dígitos y la letra final decodificados. Prueba el ejemplo ilustrativo: A123456789Z.',
    validTitle: 'Formato de PIN KRA válido',
    warningTitle: 'Advertencia: revisa este número',
    invalidTitle: 'PIN KRA inválido',
    validLine: 'Este PIN está bien formado y cada parte se decodifica sin problema. Eso es solo formato, no prueba de que la KRA lo haya emitido, de que esté activo o de que pertenezca a quien lo presenta, y la KRA no publica ningún algoritmo de carácter de control para la letra final.',
    breakdownTitle: 'Desglose del PIN',
    formatted: 'Forma canónica',
    compact: 'Forma compacta (sin separadores)',
    kind: 'Tipo de número',
    prefix: 'Letra del titular',
    holderType: 'Tipo de titular',
    serial: 'Bloque de dígitos',
    serialLength: 'Longitud del bloque de dígitos',
    checkChar: 'Letra final',
    checkCharNote: 'parte del número, sin algoritmo de control publicado',
    structureHint: 'Estructura: exactamente 11 caracteres, la letra A para una persona física o comerciante individual o P para una empresa, sociedad, fideicomiso, club, ONG u otra entidad no personal, luego 9 dígitos y 1 letra final, en mayúsculas y sin guiones ni espacios en la forma canónica.',
    referenceTitle: 'Referencia de formato',
    colCode: 'Formato',
    colMeaning: 'Significado',
    referenceNote: 'Ejemplo calculado: el ilustrativo A123456789Z se decodifica como letra del titular A (persona física o comerciante individual), bloque de dígitos 123456789 y letra final Z. El ilustrativo P123456789Z se decodifica igual con P para una entidad no personal. Ambos son solo ejemplos de formato, no números reales.',
    bulkLabel: 'Un PIN por línea (hasta 100)',
    bulkPlaceholder: 'A123456789Z\nP123456789Z\nX12345678\nA1234567890',
    bulkEmpty: 'Pega un PIN por línea arriba y los veredictos aparecen aquí, uno por línea, con la forma canónica y el tipo de titular.',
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
    note: 'Límites honestos: la KRA no publica ningún algoritmo de carácter de control para la letra final, así que esta herramienta comprueba solo formato y estructura. Un aprobado significa bien formado, nunca que la KRA haya emitido el número, que esté activo o que pertenezca a la persona que lo presenta. La comprobación oficial es el PIN Checker de KRA iTax en itax.kra.go.ke, que no necesita iniciar sesión: escribe el PIN y el sello de seguridad, luego Consult, para ver el estado. Un PIN activo no es un Tax Compliance Certificate, que tiene su propio verificador TCC separado. Un PIN es un dato personal, así que solo comprueba números que tengas derecho a manejar.',
    privacy: 'Privacidad: cada comprobación corre localmente en tu navegador. Nada de lo que escribes se sube, se guarda ni lo ve nadie más.',
    seeAlso: 'Más validadores',
    siblings: [
      { href: '/es/tools/validador-de-ghana-card-pin', label: 'Validador de PIN de Ghana Card' },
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

export default function KeKraValidatorTool({ lang = 'en' }) {
  const t = STR[lang] || STR.en;
  const [mode, setMode] = useState('validate');
  const [text, setText] = useState('A123456789Z');
  const [bulkText, setBulkText] = useState('');
  const [copied, setCopied] = useState('');

  const result = useMemo(
    () => (mode === 'validate' ? validateKeKra(text, lang) : null),
    [mode, text, lang],
  );
  const bulk = useMemo(
    () => (mode === 'bulk' ? bulkValidateKeKra(bulkText, lang) : null),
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
        result.finalLetter ? t.checkChar + ': ' + result.finalLetter + ' (' + t.checkCharNote + ')' : '',
        result.compact ? t.compact + ': ' + result.compact : '',
        ...(result.notes || []),
      ]
        .filter(Boolean)
        .join('\n') + '\n'
    : '';

  const bulkCsv = bulk
    ? 'number,verdict,canonical,compact,number_type,holder_letter,holder_type,digit_block,digit_block_length,final_letter,reason\n' +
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
            r.finalLetter || '',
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

  const referenceRows = KE_FORMATS.map((r) => ({ code: r.code, meaning: r[lang] || r.en }));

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
          <label htmlFor="kekra-input" style={labelStyle}>{t.label}</label>
          <input
            id="kekra-input"
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t.placeholder}
            style={{ ...inputStyle, marginTop: 6, letterSpacing: '0.04em' }}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12, alignItems: 'center' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{t.sample}:</span>
            {SAMPLE_KE_NUMBERS.map((s) => (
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
                      <tr><td style={tdStyle}>{t.holderType}</td><td style={tdStyle}><strong>{result.holderType}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.serial}</td><td style={tdStyle}><strong>{result.serial}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.serialLength}</td><td style={tdStyle}><strong>{result.serialLength}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.checkChar}</td><td style={tdStyle}><strong>{result.finalLetter}</strong> ({t.checkCharNote})</td></tr>
                    </tbody>
                  </table>
                </div>
                <p style={{ fontSize: '0.85rem', color: '#6b7280', margin: '8px 0 0' }}>{t.structureHint}</p>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => copyText(result.canonical, 'number')} style={primaryBtnStyle}>{copied === 'number' ? t.copied : t.copyNumber}</button>
                <button type="button" onClick={() => downloadFile('kenya-kra-pin-result.txt', singleTxt, 'text/plain;charset=utf-8')} style={btnStyle}>{t.downloadTxt}</button>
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
          <label htmlFor="kekra-bulk" style={labelStyle}>{t.bulkLabel}</label>
          <textarea
            id="kekra-bulk"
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
                <button type="button" onClick={() => downloadFile('kenya-kra-pin-results.csv', bulkCsv, 'text/csv;charset=utf-8')} style={btnStyle}>{t.downloadCsv}</button>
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
