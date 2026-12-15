'use client';
/* Panama Cedula Validator: validate a cedula de identidad
   personal (PREFIX-TOMO-ASIENTO, for example 8-926-1601),
   decode the prefix (numeric 1 to 13 province or comarca of
   birth registration, PE born abroad, N naturalized, E
   foreigner with legal domicile, legacy AV/PI suffix forms),
   and bulk-validate up to 100 numbers with .csv download.
   There is NO published check digit, so this is format and
   structure validation only: a pass means well formed, never
   that the cedula exists, is active, or belongs to a person.
   Only Tribunal Electoral records confirm that. The hyphens
   matter because tomo and asiento have variable length, so a
   compact digit string is ambiguous and rejected. Some sources
   say prefixes 10 to 13 and the AV/PI suffixes are not in
   official published lists, so the decode follows common
   published tables and older cedulas may differ. A trailing
   RUC DV is stripped, noted, and never validated. A cedula
   number is personal data, so only check one you are entitled
   to handle. 100% in your browser, nothing uploaded. */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  validatePaCedula,
  bulkValidatePaCedula,
  PA_PROVINCES,
  PA_LETTER_PREFIXES,
  PA_LEGACY_SUFFIXES,
  SAMPLE_PA_CEDULAS,
  SAMPLE_WARNING_PA_CEDULA,
} from '@/lib/pa-cedula-utils';

const STR = {
  en: {
    modeTitle: 'Validate a Panama cedula',
    modeValidate: 'Validate',
    modeBulk: 'Bulk mode',
    cedulaLabel: 'Cedula (PREFIX-TOMO-ASIENTO)',
    cedulaPlaceholder: 'Paste a cedula, for example: 8-926-1601',
    sample: 'Sample numbers',
    sampleWarning: 'Legacy warning sample',
    clear: 'Clear',
    copyCedula: 'Copy number',
    downloadTxt: 'Download .txt',
    copied: 'Copied!',
    empty: 'Paste a Panama cedula and the verdict appears here live, with the prefix, tomo and asiento decode. Try the sample: 8-926-1601.',
    validTitle: 'Valid cedula format',
    warningTitle: 'Warning: check this cedula',
    invalidTitle: 'Invalid cedula',
    validLine: 'The structure checks out and the prefix decodes cleanly. This number is well formed. Panama publishes no check digit, so this is a format pass only.',
    breakdownTitle: 'Number breakdown',
    formatted: 'Canonical number',
    kind: 'Kind',
    prefix: 'Prefix',
    prefixMeaning: 'Prefix meaning',
    province: 'Province or comarca',
    suffix: 'Legacy suffix',
    tomo: 'Tomo (libro)',
    asiento: 'Asiento (partida)',
    orderNumber: 'Order number',
    eMiddle: 'Province code where the application originated',
    structureHint: 'Structure: PREFIX-TOMO-ASIENTO. The numeric prefix is the province or comarca of birth registration, not residence. Hyphens matter because tomo and asiento have variable length.',
    prefixTableTitle: 'Prefix reference',
    colPrefix: 'Prefix',
    colMeaning: 'Meaning',
    prefixTableNote: 'Some sources say prefixes 10 to 13 and the AV/PI suffixes are not in official published lists, so this table follows common published tables and older cedulas may differ.',
    bulkLabel: 'One cedula per line (up to 100)',
    bulkPlaceholder: '8-926-1601\nPE-5-687\n10-AV-1234-12345',
    bulkEmpty: 'Paste one cedula per line above and the verdicts appear here, one per line, with the decoded prefix.',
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
    note: 'Panama publishes no check digit for the cedula, so this tool checks format and structure only. A pass means the number is well formed, never that it exists, is active, or belongs to a person. Only Tribunal Electoral records confirm that. A natural person RUC is the cedula number plus a 2-digit DV assigned by the DGI; the DV cannot be computed from a published algorithm, so a trailing DV here is noted and never validated. A cedula number is personal data, so only check numbers you are entitled to handle.',
    privacy: 'Privacy: every check runs locally in your browser. Nothing you type is uploaded, stored or seen by anyone else.',
    seeAlso: 'More validators',
    siblings: [
      { href: '/tools/nicaragua-cedula-validator', label: 'Nicaragua Cedula Validator' },
      { href: '/tools/dominican-rnc-validator', label: 'Dominican RNC Validator' },
      { href: '/tools/guatemala-nit-validator', label: 'Guatemala NIT Validator' },
      { href: '/tools/uruguay-rut-validator', label: 'Uruguay RUT Validator' },
      { href: '/tools/venezuela-rif-validator', label: 'Venezuela RIF Validator' },
      { href: '/tools/paraguay-ruc-validator', label: 'Paraguay RUC Validator' },
    ],
  },
  es: {
    modeTitle: 'Valida una cédula de Panamá',
    modeValidate: 'Validar',
    modeBulk: 'Modo masivo',
    cedulaLabel: 'Cédula (PREFIJO-TOMO-ASIENTO)',
    cedulaPlaceholder: 'Pega una cédula, por ejemplo: 8-926-1601',
    sample: 'Números de ejemplo',
    sampleWarning: 'Ejemplo antiguo con advertencia',
    clear: 'Limpiar',
    copyCedula: 'Copiar número',
    downloadTxt: 'Descargar .txt',
    copied: '¡Copiado!',
    empty: 'Pega una cédula de Panamá y el veredicto aparece aquí en vivo, con la decodificación de prefijo, tomo y asiento. Prueba el ejemplo: 8-926-1601.',
    validTitle: 'Formato de cédula válido',
    warningTitle: 'Advertencia: revisa esta cédula',
    invalidTitle: 'Cédula inválida',
    validLine: 'La estructura pasa y el prefijo se decodifica limpio. Este número está bien formado. Panamá no publica dígito verificador, así que esto es solo un aprobado de formato.',
    breakdownTitle: 'Desglose del número',
    formatted: 'Número canónico',
    kind: 'Tipo',
    prefix: 'Prefijo',
    prefixMeaning: 'Significado del prefijo',
    province: 'Provincia o comarca',
    suffix: 'Sufijo antiguo',
    tomo: 'Tomo (libro)',
    asiento: 'Asiento (partida)',
    orderNumber: 'Número de orden',
    eMiddle: 'Código de provincia donde se originó la solicitud',
    structureHint: 'Estructura: PREFIJO-TOMO-ASIENTO. El prefijo numérico es la provincia o comarca de registro de nacimiento, no de residencia. Los guiones importan porque el tomo y el asiento tienen longitud variable.',
    prefixTableTitle: 'Referencia de prefijos',
    colPrefix: 'Prefijo',
    colMeaning: 'Significado',
    prefixTableNote: 'Algunas fuentes dicen que los prefijos 10 a 13 y los sufijos AV/PI no están en listas oficiales publicadas, así que esta tabla sigue las tablas comunes publicadas y las cédulas antiguas pueden diferir.',
    bulkLabel: 'Una cédula por línea (hasta 100)',
    bulkPlaceholder: '8-926-1601\nPE-5-687\n10-AV-1234-12345',
    bulkEmpty: 'Pega una cédula por línea arriba y los veredictos aparecen aquí, uno por línea, con el prefijo decodificado.',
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
    note: 'Panamá no publica dígito verificador para la cédula, así que esta herramienta comprueba solo formato y estructura. Un aprobado significa que el número está bien formado, nunca que exista, esté activo, ni que pertenezca a una persona. Solo los registros del Tribunal Electoral confirman eso. El RUC de persona natural es el número de cédula más un DV de 2 dígitos asignado por la DGI; el DV no se puede calcular con un algoritmo publicado, así que un DV al final aquí se anota y nunca se valida. Un número de cédula es un dato personal, así que solo comprueba números que tengas derecho a manejar.',
    privacy: 'Privacidad: cada comprobación corre localmente en tu navegador. Nada de lo que escribes se sube, se guarda ni lo ve nadie más.',
    seeAlso: 'Más validadores',
    siblings: [
      { href: '/es/tools/validador-de-cedula-nicaragua', label: 'Validador de Cédula de Nicaragua' },
      { href: '/es/tools/validador-de-rnc-dominicano', label: 'Validador de RNC Dominicano' },
      { href: '/es/tools/validador-de-nit-guatemala', label: 'Validador de NIT de Guatemala' },
      { href: '/es/tools/validador-de-rut-uruguay', label: 'Validador de RUT de Uruguay' },
      { href: '/es/tools/validador-de-rif-venezuela', label: 'Validador de RIF de Venezuela' },
      { href: '/es/tools/validador-de-ruc-paraguay', label: 'Validador de RUC de Paraguay' },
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

export default function PaCedulaValidatorTool({ lang = 'en' }) {
  const t = STR[lang] || STR.en;
  const [mode, setMode] = useState('validate');
  const [cedulaText, setCedulaText] = useState('8-926-1601');
  const [bulkText, setBulkText] = useState('');
  const [copied, setCopied] = useState('');

  const result = useMemo(
    () => (mode === 'validate' ? validatePaCedula(cedulaText, lang) : null),
    [mode, cedulaText, lang],
  );

  const bulk = useMemo(
    () => (mode === 'bulk' ? bulkValidatePaCedula(bulkText, lang) : null),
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
        result.prefix ? t.prefix + ': ' + result.prefix : '',
        result.prefixMeaning ? t.prefixMeaning + ': ' + result.prefixMeaning : '',
        result.suffix ? t.suffix + ': ' + result.suffix + ' (' + result.suffixMeaning + ')' : '',
        result.tomo ? t.tomo + ': ' + result.tomo : '',
        result.asiento ? t.asiento + ': ' + result.asiento : '',
        ...(result.notes || []),
      ]
        .filter(Boolean)
        .join('\n') + '\n'
    : '';

  const bulkCsv = bulk
    ? 'number,verdict,canonical,kind,prefix_meaning,reason\n' +
      bulk.rows
        .map((r) =>
          [
            r.input,
            r.status,
            r.canonical || '',
            r.kind || '',
            r.prefixMeaning || '',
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

  const prefixRows = [
    ...PA_PROVINCES.map((p) => ({ code: String(p.code), meaning: p.name })),
    ...PA_LETTER_PREFIXES.map((p) => ({ code: p.code, meaning: p[lang] || p.en })),
    ...PA_LEGACY_SUFFIXES.map((s) => ({
      code: '1-13 + ' + s.code,
      meaning: s[lang] || s.en,
    })),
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
          <label htmlFor="pacedula-input" style={labelStyle}>{t.cedulaLabel}</label>
          <input
            id="pacedula-input"
            type="text"
            value={cedulaText}
            onChange={(e) => setCedulaText(e.target.value)}
            placeholder={t.cedulaPlaceholder}
            style={{ ...inputStyle, marginTop: 6, letterSpacing: '0.04em' }}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12, alignItems: 'center' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{t.sample}:</span>
            {SAMPLE_PA_CEDULAS.map((s) => (
              <button key={s} type="button" onClick={() => loadSample(s)} style={btnStyle}>{s}</button>
            ))}
            <button type="button" onClick={() => loadSample(SAMPLE_WARNING_PA_CEDULA)} style={btnStyle}>{t.sampleWarning}: {SAMPLE_WARNING_PA_CEDULA}</button>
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
                        <td style={tdStyle}>{t.kind}</td>
                        <td style={tdStyle}><strong>{result.kindLabel}</strong></td>
                      </tr>
                      <tr>
                        <td style={tdStyle}>{t.prefix}</td>
                        <td style={tdStyle}><strong>{result.prefix}</strong></td>
                      </tr>
                      <tr>
                        <td style={tdStyle}>{t.prefixMeaning}</td>
                        <td style={tdStyle}><strong>{result.prefixMeaning}</strong></td>
                      </tr>
                      {result.provinceName && result.kind === 'foreigner' && (
                        <tr>
                          <td style={tdStyle}>{t.province}</td>
                          <td style={tdStyle}><strong>{result.provinceCode} = {result.provinceName}</strong></td>
                        </tr>
                      )}
                      {result.suffix && (
                        <tr>
                          <td style={tdStyle}>{t.suffix}</td>
                          <td style={tdStyle}><strong>{result.suffix} ({result.suffixMeaning})</strong></td>
                        </tr>
                      )}
                      <tr>
                        <td style={tdStyle}>{result.kind === 'foreigner' ? t.eMiddle : t.tomo}</td>
                        <td style={tdStyle}><strong>{result.tomo}</strong></td>
                      </tr>
                      <tr>
                        <td style={tdStyle}>{result.kind === 'foreigner' ? t.orderNumber : t.asiento}</td>
                        <td style={tdStyle}><strong>{result.asiento}</strong></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p style={{ fontSize: '0.85rem', color: '#6b7280', margin: '8px 0 0' }}>{t.structureHint}</p>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => copyText(result.canonical, 'cedula')} style={primaryBtnStyle}>{copied === 'cedula' ? t.copied : t.copyCedula}</button>
                <button type="button" onClick={() => downloadFile('panama-cedula-result.txt', singleTxt, 'text/plain;charset=utf-8')} style={btnStyle}>{t.downloadTxt}</button>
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
            <p style={{ fontWeight: 700, margin: '0 0 4px' }}>{t.prefixTableTitle}</p>
            <div style={{ overflowX: 'auto' }}>
              <table style={tableStyle}>
                <thead>
                  <tr>
                    <th style={thStyle}>{t.colPrefix}</th>
                    <th style={thStyle}>{t.colMeaning}</th>
                  </tr>
                </thead>
                <tbody>
                  {prefixRows.map((row) => (
                    <tr key={row.code}>
                      <td style={tdStyle}><strong>{row.code}</strong></td>
                      <td style={tdStyle}>{row.meaning}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p style={{ fontSize: '0.85rem', color: '#6b7280', margin: '8px 0 0' }}>{t.prefixTableNote}</p>
          </div>
        </div>
      )}

      {mode === 'bulk' && (
        <div>
          <label htmlFor="pacedula-bulk" style={labelStyle}>{t.bulkLabel}</label>
          <textarea
            id="pacedula-bulk"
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
                            <span>{row.prefixMeaning || ''}{(row.notes || []).length ? ' ' + row.notes.join(' ') : ''}</span>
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
                <button type="button" onClick={() => downloadFile('panama-cedula-results.csv', bulkCsv, 'text/csv;charset=utf-8')} style={btnStyle}>{t.downloadCsv}</button>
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
