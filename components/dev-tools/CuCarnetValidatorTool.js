'use client';
/* Cuba Carnet de Identidad Validator: validate an 11-digit
   carnet number (for example 86120501247) and decode it.
   Digits 1 to 6 are the birth date YYMMDD, digit 7 is the
   century of birth (9 = 1800s, 0 to 5 = 1900s, 6 to 8 =
   2000s, with digit 5 flagged because one source puts it in
   the 2000s pool), digits 8 and 9 are a sequential number,
   digit 10 is sex (even male, odd female, 0 even) and digit
   11 is a control digit whose algorithm is not public, so it
   is shown but never verified. Spaces, hyphens or dots are
   accepted as separators; letters are rejected. A pass is
   correctly formed only, never proof the document exists or
   is registered. These numbers are personal data, so only
   check one you are entitled to handle. Bulk mode checks up
   to 100 numbers with .csv download. 100% in your browser,
   nothing uploaded. */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  validateCuCarnet,
  bulkValidateCuCarnet,
  CU_FORMATS,
  SAMPLE_CU_CARNETS,
} from '@/lib/cu-carnet-utils';

const STR = {
  en: {
    modeTitle: 'Validate a Cuba Carnet de Identidad number',
    modeValidate: 'Validate',
    modeBulk: 'Bulk mode',
    label: 'Carnet number (11 digits)',
    placeholder: 'Paste a number, for example: 86120501247',
    sample: 'Sample numbers (format examples only)',
    sampleKinds: { xx: '1900s sample', xxi: '2000s sample', digit5: 'Century digit 5 sample', xix: '1800s sample' },
    clear: 'Clear',
    copyNumber: 'Copy number',
    downloadTxt: 'Download .txt',
    copied: 'Copied!',
    empty: 'Paste an 11-digit Cuba carnet number and the verdict appears here live, with the birth date, century, sequential and sex decoded. Try the sample: 86120501247.',
    validTitle: 'Valid number',
    warningTitle: 'Warning: check this number',
    invalidTitle: 'Invalid number',
    validLine: 'This carnet number is correctly formed: the birth date is a real calendar date in its century and every part decodes cleanly. That is format only, not proof of registration, and the control digit cannot be verified.',
    breakdownTitle: 'Number breakdown',
    formatted: 'Carnet number',
    kind: 'Document',
    birthDate: 'Birth date',
    age: 'Age',
    century: 'Century digit',
    sequential: 'Sequential (digits 8-9)',
    sex: 'Sex (digit 10)',
    control: 'Control digit (digit 11)',
    controlValue: 'shown only, algorithm not public, not verified',
    altDate: 'Alternative birth date if digit 5 means 2000s',
    structureHint: 'Structure: 11 digits as YYMMDD plus a century digit (9 = 1800s, 0 to 5 = 1900s, 6 to 8 = 2000s), a 2-digit sequential that avoids duplicates for people born the same day, a sex digit (even male, odd female, 0 even) and a control digit whose algorithm is not public.',
    referenceTitle: 'Format reference',
    colCode: 'Format',
    colMeaning: 'Meaning',
    referenceNote: 'Worked example: 86120501247 decodes as born 1986-12-05 (century digit 0, so the 1900s), sequential 12, sex digit 4 (even, male) and control digit 7, which cannot be verified because its algorithm is not public. Sample numbers on this page are format examples only, not real documents.',
    bulkLabel: 'One number per line (up to 100)',
    bulkPlaceholder: '86120501247\n15062063458\n54031551246\n99123191234',
    bulkEmpty: 'Paste one number per line above and the verdicts appear here, one per line, with the decoded birth date and sex.',
    bulkCount: '{n} numbers: {v} valid, {w} with warnings, {i} invalid',
    bulkTruncated: 'Only the first 100 lines were checked.',
    copyAll: 'Copy all results',
    downloadCsv: 'Download .csv',
    colInput: 'Number',
    colVerdict: 'Verdict',
    colBirth: 'Birth date',
    colReason: 'Reason',
    verdictValid: 'Valid',
    verdictWarning: 'Warning',
    verdictInvalid: 'Invalid',
    note: 'Honest limits: the control digit algorithm is not public, so this tool checks format and structure only and never verifies that last digit. A pass means correctly formed, never that the document exists, is registered, or belongs to a holder. Century digit 5 is ambiguous between sources, so it always carries a warning with the alternative year. These numbers are personal data, so only check numbers you are entitled to handle.',
    privacy: 'Privacy: every check runs locally in your browser. Nothing you type is uploaded, stored or seen by anyone else.',
    seeAlso: 'More validators',
    siblings: [
      { href: '/tools/honduras-dni-validator', label: 'Honduras DNI Validator' },
      { href: '/tools/el-salvador-dui-validator', label: 'El Salvador DUI Validator' },
      { href: '/tools/costa-rica-cedula-validator', label: 'Costa Rica Cedula Validator' },
      { href: '/tools/panama-cedula-validator', label: 'Panama Cedula Validator' },
      { href: '/tools/nicaragua-cedula-validator', label: 'Nicaragua Cedula Validator' },
      { href: '/tools/dominican-rnc-validator', label: 'Dominican RNC Validator' },
    ],
  },
  es: {
    modeTitle: 'Valida un número de Carné de Identidad de Cuba',
    modeValidate: 'Validar',
    modeBulk: 'Modo masivo',
    label: 'Número de carné (11 dígitos)',
    placeholder: 'Pega un número, por ejemplo: 86120501247',
    sample: 'Números de ejemplo (solo ejemplos de formato)',
    sampleKinds: { xx: 'Ejemplo siglo XX', xxi: 'Ejemplo siglo XXI', digit5: 'Ejemplo dígito de siglo 5', xix: 'Ejemplo siglo XIX' },
    clear: 'Limpiar',
    copyNumber: 'Copiar número',
    downloadTxt: 'Descargar .txt',
    copied: '¡Copiado!',
    empty: 'Pega un número de carné de Cuba de 11 dígitos y el veredicto aparece aquí en vivo, con la fecha de nacimiento, el siglo, el secuencial y el sexo decodificados. Prueba el ejemplo: 86120501247.',
    validTitle: 'Número válido',
    warningTitle: 'Advertencia: revisa este número',
    invalidTitle: 'Número inválido',
    validLine: 'Este número de carné está bien formado: la fecha de nacimiento es una fecha real del calendario en su siglo y cada parte se decodifica sin problema. Eso es solo formato, no prueba de registro, y el dígito de control no se puede verificar.',
    breakdownTitle: 'Desglose del número',
    formatted: 'Número de carné',
    kind: 'Documento',
    birthDate: 'Fecha de nacimiento',
    age: 'Edad',
    century: 'Dígito de siglo',
    sequential: 'Secuencial (dígitos 8-9)',
    sex: 'Sexo (dígito 10)',
    control: 'Dígito de control (dígito 11)',
    controlValue: 'solo se muestra, algoritmo no público, no verificado',
    altDate: 'Fecha alternativa si el dígito 5 significa siglo XXI',
    structureHint: 'Estructura: 11 dígitos como AAMMDD más un dígito de siglo (9 = siglo XIX, del 0 al 5 = siglo XX, del 6 al 8 = siglo XXI), un secuencial de 2 dígitos que evita duplicados entre personas nacidas el mismo día, un dígito de sexo (par masculino, impar femenino, el 0 par) y un dígito de control cuyo algoritmo no es público.',
    referenceTitle: 'Referencia de formato',
    colCode: 'Formato',
    colMeaning: 'Significado',
    referenceNote: 'Ejemplo calculado: 86120501247 se decodifica como nacido el 1986-12-05 (dígito de siglo 0, así que el siglo XX), secuencial 12, dígito de sexo 4 (par, masculino) y dígito de control 7, que no se puede verificar porque su algoritmo no es público. Los números de ejemplo de esta página son solo ejemplos de formato, no documentos reales.',
    bulkLabel: 'Un número por línea (hasta 100)',
    bulkPlaceholder: '86120501247\n15062063458\n54031551246\n99123191234',
    bulkEmpty: 'Pega un número por línea arriba y los veredictos aparecen aquí, uno por línea, con la fecha de nacimiento y el sexo decodificados.',
    bulkCount: '{n} números: {v} válidos, {w} con advertencias, {i} inválidos',
    bulkTruncated: 'Solo se comprobaron las primeras 100 líneas.',
    copyAll: 'Copiar todos los resultados',
    downloadCsv: 'Descargar .csv',
    colInput: 'Número',
    colVerdict: 'Veredicto',
    colBirth: 'Fecha de nacimiento',
    colReason: 'Motivo',
    verdictValid: 'Válido',
    verdictWarning: 'Advertencia',
    verdictInvalid: 'Inválido',
    note: 'Límites honestos: el algoritmo del dígito de control no es público, así que esta herramienta comprueba solo formato y estructura y nunca verifica ese último dígito. Un aprobado significa bien formado, nunca que el documento exista, esté registrado, ni que pertenezca a un titular. El dígito de siglo 5 es ambiguo entre fuentes, así que siempre lleva una advertencia con el año alternativo. Estos números son datos personales, así que solo comprueba números que tengas derecho a manejar.',
    privacy: 'Privacidad: cada comprobación corre localmente en tu navegador. Nada de lo que escribes se sube, se guarda ni lo ve nadie más.',
    seeAlso: 'Más validadores',
    siblings: [
      { href: '/es/tools/validador-de-dni-honduras', label: 'Validador de DNI de Honduras' },
      { href: '/es/tools/validador-de-dui-el-salvador', label: 'Validador de DUI de El Salvador' },
      { href: '/es/tools/validador-de-cedula-costa-rica', label: 'Validador de Cédula de Costa Rica' },
      { href: '/es/tools/validador-de-cedula-panama', label: 'Validador de Cédula de Panamá' },
      { href: '/es/tools/validador-de-cedula-nicaragua', label: 'Validador de Cédula de Nicaragua' },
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

export default function CuCarnetValidatorTool({ lang = 'en' }) {
  const t = STR[lang] || STR.en;
  const [mode, setMode] = useState('validate');
  const [text, setText] = useState('86120501247');
  const [bulkText, setBulkText] = useState('');
  const [copied, setCopied] = useState('');

  const result = useMemo(
    () => (mode === 'validate' ? validateCuCarnet(text, lang) : null),
    [mode, text, lang],
  );
  const bulk = useMemo(
    () => (mode === 'bulk' ? bulkValidateCuCarnet(bulkText, lang) : null),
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
        result.birthDate ? t.birthDate + ': ' + result.birthDate : '',
        result.age != null ? t.age + ': ' + result.age : '',
        result.centuryDigit ? t.century + ': ' + result.centuryDigit + ' (' + result.centuryLabel + ')' : '',
        result.sequential ? t.sequential + ': ' + result.sequential : '',
        result.sexLabel ? t.sex + ': ' + result.sexDigit + ' (' + result.sexLabel + ')' : '',
        result.controlDigit ? t.control + ': ' + result.controlDigit + ' (' + t.controlValue + ')' : '',
        result.alternativeBirthDate ? t.altDate + ': ' + result.alternativeBirthDate : '',
        ...(result.notes || []),
      ]
        .filter(Boolean)
        .join('\n') + '\n'
    : '';

  const bulkCsv = bulk
    ? 'number,verdict,birth_date,age,century_digit,century,sequential,sex_digit,sex,control_digit,alternative_birth_date,reason\n' +
      bulk.rows
        .map((r) =>
          [
            r.input,
            r.status,
            r.birthDate || '',
            r.age != null ? r.age : '',
            r.centuryDigit || '',
            r.centuryLabel || '',
            r.sequential || '',
            r.sexDigit || '',
            r.sex || '',
            r.controlDigit || '',
            r.alternativeBirthDate || '',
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
            ? `${r.input} = ${t.verdictValid} (${r.birthDate}, ${r.sexLabel})`
            : `${r.input}: ${r.error || (r.warnings || []).join(' ') || verdictLabel(r.status)}`,
        )
        .join('\n')
    : '';

  const referenceRows = CU_FORMATS.map((r) => ({ code: r.code, meaning: r[lang] || r.en }));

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
          <label htmlFor="cucarnet-input" style={labelStyle}>{t.label}</label>
          <input
            id="cucarnet-input"
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t.placeholder}
            style={{ ...inputStyle, marginTop: 6, letterSpacing: '0.04em' }}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12, alignItems: 'center' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{t.sample}:</span>
            {SAMPLE_CU_CARNETS.map((s) => (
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
                      <tr><td style={tdStyle}>{t.kind}</td><td style={tdStyle}><strong>{result.kindLabel}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.birthDate}</td><td style={tdStyle}><strong>{result.birthDate}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.age}</td><td style={tdStyle}><strong>{result.age}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.century}</td><td style={tdStyle}><strong>{result.centuryDigit} ({result.centuryLabel})</strong></td></tr>
                      <tr><td style={tdStyle}>{t.sequential}</td><td style={tdStyle}><strong>{result.sequential}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.sex}</td><td style={tdStyle}><strong>{result.sexDigit} ({result.sexLabel})</strong></td></tr>
                      <tr><td style={tdStyle}>{t.control}</td><td style={tdStyle}><strong>{result.controlDigit}</strong> ({t.controlValue})</td></tr>
                      {result.alternativeBirthDate && (
                        <tr><td style={tdStyle}>{t.altDate}</td><td style={tdStyle}><strong>{result.alternativeBirthDate}</strong></td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <p style={{ fontSize: '0.85rem', color: '#6b7280', margin: '8px 0 0' }}>{t.structureHint}</p>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => copyText(result.canonical, 'number')} style={primaryBtnStyle}>{copied === 'number' ? t.copied : t.copyNumber}</button>
                <button type="button" onClick={() => downloadFile('cuba-carnet-result.txt', singleTxt, 'text/plain;charset=utf-8')} style={btnStyle}>{t.downloadTxt}</button>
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
          <label htmlFor="cucarnet-bulk" style={labelStyle}>{t.bulkLabel}</label>
          <textarea
            id="cucarnet-bulk"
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
                      <th style={thStyle}>{t.colBirth}</th>
                      <th style={thStyle}>{t.colReason}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bulk.rows.map((row, i) => (
                      <tr key={i}>
                        <td style={tdStyle}>{row.input}</td>
                        <td style={tdStyle}><strong style={{ color: verdictColor(row.status) }}>{verdictLabel(row.status)}</strong></td>
                        <td style={tdStyle}>{row.birthDate || ''}{row.sexLabel ? ' ' + row.sexLabel : ''}</td>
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
                <button type="button" onClick={() => downloadFile('cuba-carnet-results.csv', bulkCsv, 'text/csv;charset=utf-8')} style={btnStyle}>{t.downloadCsv}</button>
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
