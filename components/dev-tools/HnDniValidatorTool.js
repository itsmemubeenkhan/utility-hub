'use client';
/* Honduras DNI and RTN Validator: validate a DNI (Documento
   Nacional de Identificacion, issued by the RNP, 13 digits
   grouped 4-4-5 as DDMM-YYYY-SSSSS, for example
   0801-1990-12345) with a department, municipality, year of
   inscription and correlative decode, or a 14-digit RTN
   (Registro Tributario Nacional, SAR). A natural person RTN
   is the 13-digit DNI plus one extra SAR-assigned digit, so a
   14-digit entry whose first 13 digits decode as a plausible
   DNI is reported as consistent with a natural-person RTN;
   otherwise it is format only and may be a company RTN. The
   type is auto-detected from the cleaned digit count; hyphens,
   spaces or dots are accepted as separators and letters are
   rejected. Special first-four codes 0890 (naturalized
   citizens) and 0880 (dual nationality) skip the municipality
   check, and an unknown municipality code is a warning because
   the RNP may use other special codes. There is no public
   check digit for the DNI: a pass is correctly formed only,
   never proof the document exists or is registered. Only RNP
   records confirm a DNI, and the SAR official verification is
   the real check for an RTN. These numbers are personal data,
   so only check one you are entitled to handle. Bulk mode
   checks up to 100 numbers with .csv download. 100% in your
   browser, nothing uploaded. */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  validateHnDni,
  bulkValidateHnDni,
  HN_FORMATS,
  HN_DEPARTMENTS,
  SAMPLE_HN_DNIS,
} from '@/lib/hn-dni-utils';

const STR = {
  en: {
    modeTitle: 'Validate a Honduras DNI or RTN',
    modeValidate: 'Validate',
    modeBulk: 'Bulk mode',
    dniLabel: 'DNI (13 digits) or RTN (14 digits)',
    dniPlaceholder: 'Paste a number, for example: 0801-1990-12345',
    sample: 'Sample numbers',
    sampleKinds: { dni: 'DNI sample', rtn: 'RTN sample', 'dni-special': 'Special code sample', 'rtn-company': 'Company RTN format sample' },
    clear: 'Clear',
    copyNumber: 'Copy number',
    copyDigits: 'Copy digits only',
    downloadTxt: 'Download .txt',
    copied: 'Copied!',
    empty: 'Paste a Honduras DNI (13 digits) or RTN (14 digits) and the verdict appears here live, with the type detected and the department decoded. Try the sample: 0801-1990-12345.',
    validTitle: 'Valid number',
    warningTitle: 'Warning: check this number',
    invalidTitle: 'Invalid number',
    validLineDni: 'This DNI is correctly formed: the department, municipality, year and correlative all decode cleanly. That is format only, not proof of registration.',
    validLineRtn: 'This RTN is consistent with a natural-person RTN: the first 13 digits decode as a plausible DNI, plus one extra SAR-assigned digit.',
    breakdownTitle: 'Number breakdown',
    formatted: 'Canonical number',
    digitsOnly: 'Digits only',
    kind: 'Detected type',
    department: 'Department',
    municipality: 'Municipality code',
    specialCode: 'Special code',
    year: 'Year of inscription',
    correlative: 'Correlative',
    dniPart: 'DNI inside the RTN',
    extraDigit: 'Extra RTN digit',
    structureHint: 'Structure: a DNI is 13 digits grouped 4-4-5 (DDMM-YYYY-SSSSS): department code 01 to 18, municipality code, year of inscription (usually the birth year, but legally the inscription year), then a 5-digit correlative. An RTN is 14 digits: for a natural person it is the DNI plus one extra SAR-assigned digit. The type is auto-detected from the digit count.',
    referenceTitle: 'Format reference',
    colCode: 'Format',
    colMeaning: 'Meaning',
    departmentTitle: 'Department codes 01 to 18',
    colDeptCode: 'Code',
    colDeptName: 'Department',
    referenceNote: 'Worked example: 0801-1990-12345 decodes as department 08 (Francisco Morazán), municipality 01, year of inscription 1990 and correlative 12345. The special first-four codes 0890 (naturalized citizens) and 0880 (dual nationality) skip the municipality check, and an unknown municipality code is a warning, not hard invalid, because the RNP may use other special codes. There is no public check digit for the DNI.',
    bulkLabel: 'One number per line (up to 100)',
    bulkPlaceholder: '0801-1990-12345\n0801-1990-123456\n0890-1990-12345\n1901-1990-123456',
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
    note: 'Honest limits: there is no public check digit for the DNI, so this tool checks format and structure only. A pass means correctly formed, never that the document exists, is registered, or belongs to a holder: only RNP records confirm a DNI. For an RTN, a natural-person match only shows the first 13 digits decode as a plausible DNI plus an extra SAR-assigned digit, and a company-format result cannot be decoded further; neither verifies registration or active status, and the SAR official verification is the real check. These numbers are personal data, so only check numbers you are entitled to handle.',
    privacy: 'Privacy: every check runs locally in your browser. Nothing you type is uploaded, stored or seen by anyone else.',
    seeAlso: 'More validators',
    siblings: [
      { href: '/tools/el-salvador-dui-validator', label: 'El Salvador DUI Validator' },
      { href: '/tools/guatemala-nit-validator', label: 'Guatemala NIT Validator' },
      { href: '/tools/nicaragua-cedula-validator', label: 'Nicaragua Cedula Validator' },
      { href: '/tools/costa-rica-cedula-validator', label: 'Costa Rica Cedula Validator' },
      { href: '/tools/panama-cedula-validator', label: 'Panama Cedula Validator' },
      { href: '/tools/dominican-rnc-validator', label: 'Dominican RNC Validator' },
    ],
  },
  es: {
    modeTitle: 'Valida un DNI o RTN de Honduras',
    modeValidate: 'Validar',
    modeBulk: 'Modo masivo',
    dniLabel: 'DNI (13 dígitos) o RTN (14 dígitos)',
    dniPlaceholder: 'Pega un número, por ejemplo: 0801-1990-12345',
    sample: 'Números de ejemplo',
    sampleKinds: { dni: 'Ejemplo de DNI', rtn: 'Ejemplo de RTN', 'dni-special': 'Ejemplo de código especial', 'rtn-company': 'Ejemplo de formato RTN de empresa' },
    clear: 'Limpiar',
    copyNumber: 'Copiar número',
    copyDigits: 'Copiar solo dígitos',
    downloadTxt: 'Descargar .txt',
    copied: '¡Copiado!',
    empty: 'Pega un DNI de Honduras (13 dígitos) o un RTN (14 dígitos) y el veredicto aparece aquí en vivo, con el tipo detectado y el departamento decodificado. Prueba el ejemplo: 0801-1990-12345.',
    validTitle: 'Número válido',
    warningTitle: 'Advertencia: revisa este número',
    invalidTitle: 'Número inválido',
    validLineDni: 'Este DNI está bien formado: el departamento, el municipio, el año y el correlativo se decodifican sin problema. Eso es solo formato, no prueba de registro.',
    validLineRtn: 'Este RTN es consistente con un RTN de persona natural: los primeros 13 dígitos se decodifican como un DNI plausible, más un dígito extra asignado por el SAR.',
    breakdownTitle: 'Desglose del número',
    formatted: 'Número canónico',
    digitsOnly: 'Solo dígitos',
    kind: 'Tipo detectado',
    department: 'Departamento',
    municipality: 'Código de municipio',
    specialCode: 'Código especial',
    year: 'Año de inscripción',
    correlative: 'Correlativo',
    dniPart: 'DNI dentro del RTN',
    extraDigit: 'Dígito extra del RTN',
    structureHint: 'Estructura: un DNI tiene 13 dígitos agrupados 4-4-5 (DDMM-AAAA-SSSSS): código de departamento del 01 al 18, código de municipio, año de inscripción (normalmente el año de nacimiento, pero legalmente el año de inscripción) y un correlativo de 5 dígitos. Un RTN tiene 14 dígitos: para una persona natural es el DNI más un dígito extra asignado por el SAR. El tipo se detecta automáticamente por la cantidad de dígitos.',
    referenceTitle: 'Referencia de formato',
    colCode: 'Formato',
    colMeaning: 'Significado',
    departmentTitle: 'Códigos de departamento del 01 al 18',
    colDeptCode: 'Código',
    colDeptName: 'Departamento',
    referenceNote: 'Ejemplo calculado: 0801-1990-12345 se decodifica como departamento 08 (Francisco Morazán), municipio 01, año de inscripción 1990 y correlativo 12345. Los códigos especiales de los primeros cuatro, 0890 (ciudadanos naturalizados) y 0880 (doble nacionalidad), omiten la comprobación de municipio, y un código de municipio desconocido es una advertencia, no un inválido duro, porque el RNP puede usar otros códigos especiales. No existe un dígito verificador público para el DNI.',
    bulkLabel: 'Un número por línea (hasta 100)',
    bulkPlaceholder: '0801-1990-12345\n0801-1990-123456\n0890-1990-12345\n1901-1990-123456',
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
    note: 'Límites honestos: no existe un dígito verificador público para el DNI, así que esta herramienta comprueba solo formato y estructura. Un aprobado significa bien formado, nunca que el documento exista, esté registrado, ni que pertenezca a un titular: solo los registros del RNP confirman un DNI. Para un RTN, una coincidencia de persona natural solo muestra que los primeros 13 dígitos se decodifican como un DNI plausible más un dígito extra asignado por el SAR, y un resultado de formato de empresa no se puede decodificar más; ninguno verifica registro ni estado activo, y la verificación oficial del SAR es la comprobación real. Estos números son datos personales, así que solo comprueba números que tengas derecho a manejar.',
    privacy: 'Privacidad: cada comprobación corre localmente en tu navegador. Nada de lo que escribes se sube, se guarda ni lo ve nadie más.',
    seeAlso: 'Más validadores',
    siblings: [
      { href: '/es/tools/validador-de-dui-el-salvador', label: 'Validador de DUI de El Salvador' },
      { href: '/es/tools/validador-de-nit-guatemala', label: 'Validador de NIT de Guatemala' },
      { href: '/es/tools/validador-de-cedula-nicaragua', label: 'Validador de Cédula de Nicaragua' },
      { href: '/es/tools/validador-de-cedula-costa-rica', label: 'Validador de Cédula de Costa Rica' },
      { href: '/es/tools/validador-de-cedula-panama', label: 'Validador de Cédula de Panamá' },
      { href: '/es/tools/validador-de-rnc-dominicano', label: 'Validador de RNC Dominicano' },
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

export default function HnDniValidatorTool({ lang = 'en' }) {
  const t = STR[lang] || STR.en;
  const [mode, setMode] = useState('validate');
  const [dniText, setDniText] = useState('0801-1990-12345');
  const [bulkText, setBulkText] = useState('');
  const [copied, setCopied] = useState('');

  const result = useMemo(
    () => (mode === 'validate' ? validateHnDni(dniText, lang) : null),
    [mode, dniText, lang],
  );

  const bulk = useMemo(
    () => (mode === 'bulk' ? bulkValidateHnDni(bulkText, lang) : null),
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
    setDniText(sample);
  };

  const clearAll = () => {
    setDniText('');
    setBulkText('');
  };

  const verdictLabel = (status) =>
    status === 'valid' ? t.verdictValid : status === 'warning' ? t.verdictWarning : t.verdictInvalid;
  const verdictColor = (status) =>
    status === 'valid' ? '#15803d' : status === 'warning' ? '#b45309' : '#b91c1c';

  const departmentLine = result && result.departmentCode
    ? result.departmentName
      ? result.departmentCode + ' ' + result.departmentName
      : result.departmentCode
    : '';

  const singleTxt = result && result.canonical
    ? [
        result.canonical,
        verdictLabel(result.status) +
          (result.warnings && result.warnings.length ? ': ' + result.warnings.join(' ') : ''),
        result.kindLabel ? t.kind + ': ' + result.kindLabel : '',
        result.digits ? t.digitsOnly + ': ' + result.digits : '',
        departmentLine ? t.department + ': ' + departmentLine : '',
        result.municipalityCode ? t.municipality + ': ' + result.municipalityCode : '',
        result.specialCode ? t.specialCode + ': ' + result.specialCode + ' (' + result.specialMeaning + ')' : '',
        result.year ? t.year + ': ' + result.year : '',
        result.correlative ? t.correlative + ': ' + result.correlative : '',
        result.kind === 'rtn' && result.dniCanonical ? t.dniPart + ': ' + result.dniCanonical : '',
        result.rtnExtraDigit != null ? t.extraDigit + ': ' + result.rtnExtraDigit : '',
        ...(result.notes || []),
      ]
        .filter(Boolean)
        .join('\n') + '\n'
    : '';

  const bulkCsv = bulk
    ? 'number,verdict,canonical,digits,type,department_code,department,municipality_code,special_code,year,correlative,dni_part,extra_digit,reason\n' +
      bulk.rows
        .map((r) =>
          [
            r.input,
            r.status,
            r.canonical || '',
            r.digits || '',
            r.rtnKind ? r.kind + '-' + r.rtnKind : r.kind || '',
            r.departmentCode || '',
            r.departmentName || '',
            r.municipalityCode || '',
            r.specialCode || '',
            r.year || '',
            r.correlative || '',
            r.dniCanonical || '',
            r.rtnExtraDigit != null ? r.rtnExtraDigit : '',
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

  const referenceRows = HN_FORMATS.map((r) => ({ code: r.code, meaning: r[lang] || r.en }));
  const departmentRows = Object.entries(HN_DEPARTMENTS);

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
          <label htmlFor="hndni-input" style={labelStyle}>{t.dniLabel}</label>
          <input
            id="hndni-input"
            type="text"
            value={dniText}
            onChange={(e) => setDniText(e.target.value)}
            placeholder={t.dniPlaceholder}
            style={{ ...inputStyle, marginTop: 6, letterSpacing: '0.04em' }}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12, alignItems: 'center' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{t.sample}:</span>
            {SAMPLE_HN_DNIS.map((s) => (
              <button key={s.value} type="button" onClick={() => loadSample(s.value)} style={btnStyle}>{t.sampleKinds[s.kind]}: {s.value}</button>
            ))}
          </div>

          {result && result.canonical && result.status !== 'invalid' ? (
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
                {result.status === 'valid' ? t.validTitle : t.warningTitle}
              </p>
              {result.status === 'valid' && (
                <p style={{ fontSize: '0.95rem', margin: '0 0 12px' }}>{result.kind === 'rtn' ? t.validLineRtn : t.validLineDni}</p>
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
                      {departmentLine && (
                        <tr>
                          <td style={tdStyle}>{t.department}</td>
                          <td style={tdStyle}><strong>{departmentLine}</strong></td>
                        </tr>
                      )}
                      {result.municipalityCode && (
                        <tr>
                          <td style={tdStyle}>{t.municipality}</td>
                          <td style={tdStyle}><strong>{result.municipalityCode}</strong></td>
                        </tr>
                      )}
                      {result.specialCode && (
                        <tr>
                          <td style={tdStyle}>{t.specialCode}</td>
                          <td style={tdStyle}><strong>{result.specialCode} ({result.specialMeaning})</strong></td>
                        </tr>
                      )}
                      {result.year && (
                        <tr>
                          <td style={tdStyle}>{t.year}</td>
                          <td style={tdStyle}><strong>{result.year}</strong></td>
                        </tr>
                      )}
                      {result.correlative && (
                        <tr>
                          <td style={tdStyle}>{t.correlative}</td>
                          <td style={tdStyle}><strong>{result.correlative}</strong></td>
                        </tr>
                      )}
                      {result.kind === 'rtn' && result.dniCanonical && (
                        <tr>
                          <td style={tdStyle}>{t.dniPart}</td>
                          <td style={tdStyle}><strong>{result.dniCanonical}</strong></td>
                        </tr>
                      )}
                      {result.rtnExtraDigit != null && (
                        <tr>
                          <td style={tdStyle}>{t.extraDigit}</td>
                          <td style={tdStyle}><strong>{result.rtnExtraDigit}</strong></td>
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
                <button type="button" onClick={() => downloadFile('honduras-dni-result.txt', singleTxt, 'text/plain;charset=utf-8')} style={btnStyle}>{t.downloadTxt}</button>
              </div>
            </div>
          ) : result && result.error && dniText.trim() ? (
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
            <p style={{ fontWeight: 700, margin: '16px 0 4px' }}>{t.departmentTitle}</p>
            <div style={{ overflowX: 'auto' }}>
              <table style={tableStyle}>
                <thead>
                  <tr>
                    <th style={thStyle}>{t.colDeptCode}</th>
                    <th style={thStyle}>{t.colDeptName}</th>
                  </tr>
                </thead>
                <tbody>
                  {departmentRows.map(([code, name]) => (
                    <tr key={code}>
                      <td style={tdStyle}><strong>{code}</strong></td>
                      <td style={tdStyle}>{name}</td>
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
          <label htmlFor="hndni-bulk" style={labelStyle}>{t.bulkLabel}</label>
          <textarea
            id="hndni-bulk"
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
                <button type="button" onClick={() => downloadFile('honduras-dni-results.csv', bulkCsv, 'text/csv;charset=utf-8')} style={btnStyle}>{t.downloadCsv}</button>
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
