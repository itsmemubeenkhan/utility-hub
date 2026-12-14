'use client';
/* Nicaragua Cedula Validator: validate a cedula de identidad
   (XXX-DDMMYY-SSSSC: 3-digit municipality code, birth date
   DDMMYY, 4-digit sequence, one control letter), decode every
   segment, show the mod 23 working, compute the control letter
   from the 13 digits, and bulk-validate up to 100 numbers with
   .csv download. The letter formula is UNOFFICIAL (the CSE does
   not publish it; third-party libraries use
   'ABCDEFGHJKLMNPQRSTUVWXY'[number13 mod 23], excluding I, O, Z
   and the N-tilde), so a mismatch is a strong typo warning, not
   proof of a fake, and a match proves correct formation only,
   never that the cedula exists, is active, or belongs to a
   person: only CSE records confirm that. Municipality lists in
   third-party sources are incomplete, so an unrecognized code
   never hard-fails the number; only 000 is flagged. The century
   is not encoded, so birth years show as candidates only. A
   cedula number is personal data, so only check one you are
   entitled to handle. 100% in your browser, nothing uploaded. */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  validateNiCedula,
  computeControlLetter,
  bulkValidateNiCedula,
  CEDULA_ALPHABET,
  SAMPLE_NI_CEDULAS,
  SAMPLE_MISMATCH_NI_CEDULA,
} from '@/lib/ni-cedula-utils';

const MONTHS = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
};

const STR = {
  en: {
    modeTitle: 'Validate a Nicaragua cedula',
    modeValidate: 'Validate',
    modeCheckLetter: 'Check-letter mode',
    modeBulk: 'Bulk mode',
    cedulaLabel: 'Cedula (13 digits + control letter)',
    cedulaPlaceholder: 'Paste a cedula, for example: 001-010190-0001N',
    sample: 'Sample numbers',
    sampleMismatch: 'Letter mismatch sample',
    clear: 'Clear',
    copyCedula: 'Copy number',
    downloadTxt: 'Download .txt',
    copied: 'Copied!',
    empty: 'Paste a Nicaraguan cedula and the verdict appears here live, with the segment decode and the mod 23 working. Try the sample: 001-010190-0001N.',
    validTitle: 'Valid cedula format',
    warningTitle: 'Warning: check this cedula',
    invalidTitle: 'Invalid cedula',
    validLine: 'The format, birth date and control letter all pass. This number is correctly formed.',
    breakdownTitle: 'Number breakdown',
    formatted: 'Formatted number',
    municipality: 'Municipality code (first 3 digits)',
    municipalityZero: '000 is not a real municipality code, so recheck the first three digits.',
    municipalityNote: 'Municipality code lists in third-party sources are incomplete, so this tool does not hard-fail an unrecognized code. Only 000 is flagged as not a real code.',
    birthDate: 'Birth date segment (DDMMYY)',
    birthDateDecoded: 'Decoded birth date',
    birthCandidates: 'Birth year candidates',
    birthCandidatesNote: 'The century is not encoded in the cedula, so these are candidates only, not an exact birth year or age.',
    sequence: 'Sequence (4 digits)',
    digits: '13 digits',
    letter: 'Control letter (last character)',
    expectedLetter: 'Expected control letter',
    remainder: 'Remainder (13-digit number mod 23)',
    alphabetIndex: 'Alphabet index',
    structureHint: 'Structure: XXX-DDMMYY-SSSSC (municipality code, birth date, sequence, control letter).',
    workingTitle: 'Mod 23 working (unofficial formula)',
    workingNote: 'Read the 13 digits as one number, divide by 23, and use the remainder as an index into the 23-letter alphabet ' + CEDULA_ALPHABET + ', which excludes I, O, Z and the N-tilde, so those letters can never be correct. The CSE does not publish this formula; third-party libraries use it.',
    colStep: 'Step',
    colValue: 'Value',
    stepNumber: '13-digit number',
    stepRemainder: 'Remainder mod 23',
    stepIndex: 'Alphabet index (0 to 22)',
    stepExpected: 'Expected letter at that index',
    stepGiven: 'Letter on the cedula',
    checkLetterTitle: 'Compute the control letter',
    checkLetterLabel: '13 digits without the control letter',
    checkLetterPlaceholder: 'Type the 13 digits, for example: 0010101900001',
    checkLetterEmpty: 'Type the 13 digits and the complete cedula appears here, with the mod 23 working shown.',
    checkLetterResult: 'Complete cedula',
    copyFull: 'Copy complete cedula',
    bulkLabel: 'One cedula per line (up to 100)',
    bulkPlaceholder: '001-010190-0001N\n001-010100-0000B\n001-010190-0001A',
    bulkEmpty: 'Paste one cedula per line above and the verdicts appear here, one per line, with the expected letter on a mismatch.',
    bulkCount: '{n} numbers: {v} valid, {w} with warnings, {i} invalid',
    bulkTruncated: 'Only the first 100 lines were checked.',
    copyAll: 'Copy all results',
    downloadCsv: 'Download .csv',
    colInput: 'Number',
    colVerdict: 'Verdict',
    colExpected: 'Expected letter',
    colReason: 'Reason',
    verdictValid: 'Valid',
    verdictWarning: 'Warning',
    verdictInvalid: 'Invalid',
    note: 'The control letter formula is unofficial: the CSE does not publish it, so a letter mismatch is a strong typo warning, not proof the cedula is fake, and a match proves correct formation only, never that the cedula exists, is active, or belongs to a person. Only CSE records confirm that. Municipality code lists in third-party sources are incomplete, so an unrecognized code does not fail the number here; only 000 is flagged. A cedula number is personal data, so only check numbers you are entitled to handle.',
    privacy: 'Privacy: every check runs locally in your browser. Nothing you type is uploaded, stored or seen by anyone else.',
    seeAlso: 'More validators',
    siblings: [
      { href: '/tools/dominican-rnc-validator', label: 'Dominican RNC Validator' },
      { href: '/tools/guatemala-nit-validator', label: 'Guatemala NIT Validator' },
      { href: '/tools/uruguay-rut-validator', label: 'Uruguay RUT Validator' },
      { href: '/tools/venezuela-rif-validator', label: 'Venezuela RIF Validator' },
      { href: '/tools/paraguay-ruc-validator', label: 'Paraguay RUC Validator' },
    ],
  },
  es: {
    modeTitle: 'Valida una cédula de Nicaragua',
    modeValidate: 'Validar',
    modeCheckLetter: 'Modo de letra de control',
    modeBulk: 'Modo masivo',
    cedulaLabel: 'Cédula (13 dígitos + letra de control)',
    cedulaPlaceholder: 'Pega una cédula, por ejemplo: 001-010190-0001N',
    sample: 'Números de ejemplo',
    sampleMismatch: 'Ejemplo con letra que no coincide',
    clear: 'Limpiar',
    copyCedula: 'Copiar número',
    downloadTxt: 'Descargar .txt',
    copied: '¡Copiado!',
    empty: 'Pega una cédula nicaragüense y el veredicto aparece aquí en vivo, con la decodificación de segmentos y el cálculo mod 23. Prueba el ejemplo: 001-010190-0001N.',
    validTitle: 'Formato de cédula válido',
    warningTitle: 'Advertencia: revisa esta cédula',
    invalidTitle: 'Cédula inválida',
    validLine: 'El formato, la fecha de nacimiento y la letra de control pasan. Este número está bien formado.',
    breakdownTitle: 'Desglose del número',
    formatted: 'Número formateado',
    municipality: 'Código de municipio (primeros 3 dígitos)',
    municipalityZero: '000 no es un código de municipio real, así que revisa los primeros tres dígitos.',
    municipalityNote: 'Las listas de códigos de municipio en fuentes de terceros están incompletas, así que esta herramienta no rechaza un código no reconocido. Solo 000 se marca como código no real.',
    birthDate: 'Segmento de fecha de nacimiento (DDMMAA)',
    birthDateDecoded: 'Fecha de nacimiento decodificada',
    birthCandidates: 'Años de nacimiento candidatos',
    birthCandidatesNote: 'El siglo no está codificado en la cédula, así que estos son solo candidatos, no un año de nacimiento ni una edad exacta.',
    sequence: 'Secuencia (4 dígitos)',
    digits: '13 dígitos',
    letter: 'Letra de control (último carácter)',
    expectedLetter: 'Letra de control esperada',
    remainder: 'Residuo (número de 13 dígitos mod 23)',
    alphabetIndex: 'Índice en el alfabeto',
    structureHint: 'Estructura: XXX-DDMMAA-SSSSC (código de municipio, fecha de nacimiento, secuencia, letra de control).',
    workingTitle: 'Cálculo mod 23 (fórmula no oficial)',
    workingNote: 'Lee los 13 dígitos como un solo número, divide entre 23, y usa el residuo como índice en el alfabeto de 23 letras ' + CEDULA_ALPHABET + ', que excluye I, O, Z y la eñe, así que esas letras nunca pueden ser correctas. El CSE no publica esta fórmula; la usan bibliotecas de terceros.',
    colStep: 'Paso',
    colValue: 'Valor',
    stepNumber: 'Número de 13 dígitos',
    stepRemainder: 'Residuo mod 23',
    stepIndex: 'Índice en el alfabeto (0 a 22)',
    stepExpected: 'Letra esperada en ese índice',
    stepGiven: 'Letra en la cédula',
    checkLetterTitle: 'Calcula la letra de control',
    checkLetterLabel: '13 dígitos sin la letra de control',
    checkLetterPlaceholder: 'Escribe los 13 dígitos, por ejemplo: 0010101900001',
    checkLetterEmpty: 'Escribe los 13 dígitos y la cédula completa aparece aquí, con el cálculo mod 23 a la vista.',
    checkLetterResult: 'Cédula completa',
    copyFull: 'Copiar cédula completa',
    bulkLabel: 'Una cédula por línea (hasta 100)',
    bulkPlaceholder: '001-010190-0001N\n001-010100-0000B\n001-010190-0001A',
    bulkEmpty: 'Pega una cédula por línea arriba y los veredictos aparecen aquí, uno por línea, con la letra esperada cuando no coincide.',
    bulkCount: '{n} números: {v} válidos, {w} con advertencias, {i} inválidos',
    bulkTruncated: 'Solo se comprobaron las primeras 100 líneas.',
    copyAll: 'Copiar todos los resultados',
    downloadCsv: 'Descargar .csv',
    colInput: 'Número',
    colVerdict: 'Veredicto',
    colExpected: 'Letra esperada',
    colReason: 'Motivo',
    verdictValid: 'Válido',
    verdictWarning: 'Advertencia',
    verdictInvalid: 'Inválido',
    note: 'La fórmula de la letra de control no es oficial: el CSE no la publica, así que una letra que no coincide es una fuerte advertencia de error de tipeo, no prueba de que la cédula sea falsa, y una coincidencia prueba solo que está bien formada, nunca que la cédula exista, esté activa, ni que pertenezca a una persona. Solo los registros del CSE confirman eso. Las listas de códigos de municipio en fuentes de terceros están incompletas, así que un código no reconocido no hace fallar el número aquí; solo 000 se marca. Un número de cédula es un dato personal, así que solo comprueba números que tengas derecho a manejar.',
    privacy: 'Privacidad: cada comprobación corre localmente en tu navegador. Nada de lo que escribes se sube, se guarda ni lo ve nadie más.',
    seeAlso: 'Más validadores',
    siblings: [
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

export default function NiCedulaValidatorTool({ lang = 'en' }) {
  const t = STR[lang] || STR.en;
  const months = MONTHS[lang] || MONTHS.en;
  const [mode, setMode] = useState('validate');
  const [cedulaText, setCedulaText] = useState('001-010190-0001N');
  const [base, setBase] = useState('0010101900001');
  const [bulkText, setBulkText] = useState('');
  const [copied, setCopied] = useState('');

  const result = useMemo(
    () => (mode === 'validate' ? validateNiCedula(cedulaText, lang) : null),
    [mode, cedulaText, lang],
  );

  const checkResult = useMemo(
    () => (mode === 'checkletter' ? computeControlLetter(base) : null),
    [mode, base],
  );

  const bulk = useMemo(
    () => (mode === 'bulk' ? bulkValidateNiCedula(bulkText, lang) : null),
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
    setBase('');
    setBulkText('');
  };

  const fullCedula = checkResult && checkResult.cedula ? checkResult.cedula : '';
  const verdictLabel = (status) =>
    status === 'valid' ? t.verdictValid : status === 'warning' ? t.verdictWarning : t.verdictInvalid;
  const verdictColor = (status) =>
    status === 'valid' ? '#15803d' : status === 'warning' ? '#b45309' : '#b91c1c';
  const birthDecoded = (bd) =>
    bd && bd.valid
      ? bd.day + ' ' + months[bd.month - 1] + ' ' + bd.year2 +
        (bd.candidates.length ? ' (' + bd.candidates.join(' / ') + ')' : '')
      : '';

  const singleTxt = result && result.formatted
    ? [
        result.formatted,
        verdictLabel(result.status) +
          (result.error ? ': ' + result.error : '') +
          (result.warnings && result.warnings.length ? ': ' + result.warnings.join(' ') : ''),
        result.municipality ? t.municipality + ': ' + result.municipality : '',
        result.birthDate && result.birthDate.valid
          ? t.birthDateDecoded + ': ' + birthDecoded(result.birthDate)
          : '',
        result.sequence ? t.sequence + ': ' + result.sequence : '',
        result.letter ? t.letter + ': ' + result.letter : '',
        result.expectedLetter ? t.expectedLetter + ': ' + result.expectedLetter : '',
        result.remainder !== undefined ? t.remainder + ': ' + result.remainder : '',
      ]
        .filter(Boolean)
        .join('\n') + '\n'
    : '';

  const bulkCsv = bulk
    ? 'number,verdict,expected_letter,reason\n' +
      bulk.rows
        .map((r) =>
          [
            r.input,
            r.status,
            r.expectedLetter || '',
            r.status === 'valid' ? '' : r.error || (r.warnings || []).join(' '),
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
            ? `${r.input} = ${t.verdictValid}`
            : `${r.input}: ${r.error || (r.warnings || []).join(' ') || verdictLabel(r.status)}`,
        )
        .join('\n')
    : '';

  return (
    <div>
      <h2 style={{ fontSize: '1.15rem', margin: '0 0 8px' }}>{t.modeTitle}</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        <button type="button" onClick={() => setMode('validate')} style={mode === 'validate' ? primaryBtnStyle : btnStyle}>{t.modeValidate}</button>
        <button type="button" onClick={() => setMode('checkletter')} style={mode === 'checkletter' ? primaryBtnStyle : btnStyle}>{t.modeCheckLetter}</button>
        <button type="button" onClick={() => setMode('bulk')} style={mode === 'bulk' ? primaryBtnStyle : btnStyle}>{t.modeBulk}</button>
        <button type="button" onClick={clearAll} style={btnStyle}>{t.clear}</button>
      </div>

      {mode === 'validate' && (
        <div>
          <label htmlFor="nicedula-input" style={labelStyle}>{t.cedulaLabel}</label>
          <input
            id="nicedula-input"
            type="text"
            value={cedulaText}
            onChange={(e) => setCedulaText(e.target.value)}
            placeholder={t.cedulaPlaceholder}
            style={{ ...inputStyle, marginTop: 6, letterSpacing: '0.04em' }}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12, alignItems: 'center' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{t.sample}:</span>
            {SAMPLE_NI_CEDULAS.map((s) => (
              <button key={s} type="button" onClick={() => loadSample(s)} style={btnStyle}>{s}</button>
            ))}
            <button type="button" onClick={() => loadSample(SAMPLE_MISMATCH_NI_CEDULA)} style={btnStyle}>{t.sampleMismatch}: {SAMPLE_MISMATCH_NI_CEDULA}</button>
          </div>

          {result && result.digits ? (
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
              {result.error && <p style={{ ...errorStyle, margin: '0 0 12px' }}>{result.error}</p>}
              {result.warnings.map((w) => (
                <p key={w} style={warningStyle}>{w}</p>
              ))}

              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: '10px 12px' }}>
                <p style={{ fontWeight: 700, margin: '0 0 6px' }}>{t.breakdownTitle}</p>
                <div style={{ overflowX: 'auto' }}>
                  <table style={tableStyle}>
                    <tbody>
                      <tr>
                        <td style={tdStyle}>{t.formatted}</td>
                        <td style={tdStyle}><strong>{result.formatted}</strong></td>
                      </tr>
                      <tr>
                        <td style={tdStyle}>{t.municipality}</td>
                        <td style={tdStyle}><strong>{result.municipality}</strong></td>
                      </tr>
                      <tr>
                        <td style={tdStyle}>{t.birthDate}</td>
                        <td style={tdStyle}><strong>{result.digits.slice(3, 9)}</strong></td>
                      </tr>
                      {result.birthDate.valid && (
                        <tr>
                          <td style={tdStyle}>{t.birthDateDecoded}</td>
                          <td style={tdStyle}><strong>{birthDecoded(result.birthDate)}</strong></td>
                        </tr>
                      )}
                      {result.birthDate.valid && result.birthDate.candidates.length > 0 && (
                        <tr>
                          <td style={tdStyle}>{t.birthCandidates}</td>
                          <td style={tdStyle}><strong>{result.birthDate.candidates.join(' / ')}</strong></td>
                        </tr>
                      )}
                      <tr>
                        <td style={tdStyle}>{t.sequence}</td>
                        <td style={tdStyle}><strong>{result.sequence}</strong></td>
                      </tr>
                      <tr>
                        <td style={tdStyle}>{t.digits}</td>
                        <td style={tdStyle}><strong>{result.digits}</strong></td>
                      </tr>
                      <tr>
                        <td style={tdStyle}>{t.letter}</td>
                        <td style={tdStyle}><strong>{result.letter}</strong></td>
                      </tr>
                      <tr>
                        <td style={tdStyle}>{t.expectedLetter}</td>
                        <td style={tdStyle}><strong>{result.expectedLetter}</strong></td>
                      </tr>
                      <tr>
                        <td style={tdStyle}>{t.remainder}</td>
                        <td style={tdStyle}><strong>{result.remainder}</strong></td>
                      </tr>
                      <tr>
                        <td style={tdStyle}>{t.alphabetIndex}</td>
                        <td style={tdStyle}><strong>{result.index}</strong></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p style={{ fontSize: '0.85rem', color: '#6b7280', margin: '8px 0 0' }}>{t.structureHint}</p>
                <p style={{ fontSize: '0.85rem', color: '#6b7280', margin: '4px 0 0' }}>{t.municipalityNote}</p>
                {result.municipalityZero && (
                  <p style={{ fontSize: '0.85rem', color: '#b45309', margin: '4px 0 0' }}>{t.municipalityZero}</p>
                )}
                {result.birthDate.valid && (
                  <p style={{ fontSize: '0.85rem', color: '#6b7280', margin: '4px 0 0' }}>{t.birthCandidatesNote}</p>
                )}
              </div>

              <div style={{ marginTop: 16 }}>
                <p style={{ fontWeight: 700, margin: '0 0 4px' }}>{t.workingTitle}</p>
                <p style={{ fontSize: '0.88rem', color: '#6b7280', margin: '0 0 4px' }}>{t.workingNote}</p>
                <div style={{ overflowX: 'auto' }}>
                  <table style={tableStyle}>
                    <thead>
                      <tr>
                        <th style={thStyle}>{t.colStep}</th>
                        <th style={thStyle}>{t.colValue}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td style={tdStyle}>{t.stepNumber}</td>
                        <td style={tdStyle}>{result.digits}</td>
                      </tr>
                      <tr>
                        <td style={tdStyle}>{t.stepRemainder}</td>
                        <td style={tdStyle}>{result.digits} mod 23 = <strong>{result.remainder}</strong></td>
                      </tr>
                      <tr>
                        <td style={tdStyle}>{t.stepIndex}</td>
                        <td style={tdStyle}><strong>{result.index}</strong></td>
                      </tr>
                      <tr>
                        <td style={tdStyle}>{t.stepExpected}</td>
                        <td style={tdStyle}>{CEDULA_ALPHABET}[{result.index}] = <strong>{result.expectedLetter}</strong></td>
                      </tr>
                      <tr>
                        <td style={tdStyle}>{t.stepGiven}</td>
                        <td style={tdStyle}><strong>{result.letter}</strong></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => copyText(result.formatted, 'cedula')} style={primaryBtnStyle}>{copied === 'cedula' ? t.copied : t.copyCedula}</button>
                <button type="button" onClick={() => downloadFile('nicaragua-cedula-result.txt', singleTxt, 'text/plain;charset=utf-8')} style={btnStyle}>{t.downloadTxt}</button>
              </div>
            </div>
          ) : result && result.error ? (
            <p style={errorStyle}>{result.error}</p>
          ) : (
            <p style={{ color: '#6b7280', fontSize: '0.9rem', marginTop: 16 }}>{t.empty}</p>
          )}
        </div>
      )}

      {mode === 'checkletter' && (
        <div>
          <h3 style={{ fontSize: '1rem', margin: '0 0 8px' }}>{t.checkLetterTitle}</h3>
          <label htmlFor="nicedula-base" style={labelStyle}>{t.checkLetterLabel}</label>
          <input
            id="nicedula-base"
            type="text"
            value={base}
            onChange={(e) => setBase(e.target.value)}
            placeholder={t.checkLetterPlaceholder}
            style={{ ...inputStyle, marginTop: 6, letterSpacing: '0.04em' }}
          />
          {checkResult && checkResult.cedula ? (
            <div style={{ marginTop: 16 }}>
              <p style={{ fontSize: '0.95rem', fontWeight: 600, margin: '0 0 4px' }}>{t.checkLetterResult}</p>
              <p style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0 0 4px', wordBreak: 'break-all', color: '#1d4ed8' }}>
                {fullCedula}
              </p>
              <p style={{ fontSize: '0.92rem', margin: '0 0 8px' }}>
                {t.digits}: <strong>{checkResult.digits}</strong>
                {' · '}
                {t.remainder}: <strong>{checkResult.remainder}</strong>
                {' · '}
                {t.alphabetIndex}: <strong>{checkResult.index}</strong>
                {' → '}
                {t.expectedLetter}: <strong>{checkResult.letter}</strong>
              </p>
              <p style={{ fontSize: '0.92rem', margin: '0 0 8px' }}>
                {t.municipality}: <strong>{checkResult.municipality}</strong>
                {' · '}
                {t.sequence}: <strong>{checkResult.sequence}</strong>
                {checkResult.birthDate.valid ? (
                  <span>{' · '}{t.birthDateDecoded}: <strong>{birthDecoded(checkResult.birthDate)}</strong></span>
                ) : null}
              </p>
              {checkResult.warnings.map((w) => (
                <p key={w} style={warningStyle}>{w}</p>
              ))}
              <button type="button" onClick={() => copyText(fullCedula, 'full')} style={primaryBtnStyle}>{copied === 'full' ? t.copied : t.copyFull}</button>
            </div>
          ) : checkResult && checkResult.error ? (
            <p style={errorStyle}>{checkResult.error}</p>
          ) : (
            <p style={{ color: '#6b7280', fontSize: '0.9rem', marginTop: 16 }}>{t.checkLetterEmpty}</p>
          )}
        </div>
      )}

      {mode === 'bulk' && (
        <div>
          <label htmlFor="nicedula-bulk" style={labelStyle}>{t.bulkLabel}</label>
          <textarea
            id="nicedula-bulk"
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
                      <th style={thStyle}>{t.colExpected}</th>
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
                        <td style={tdStyle}>{row.expectedLetter || ''}</td>
                        <td style={tdStyle}>
                          {row.status === 'valid' ? '' : (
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
                <button type="button" onClick={() => downloadFile('nicaragua-cedula-results.csv', bulkCsv, 'text/csv;charset=utf-8')} style={btnStyle}>{t.downloadCsv}</button>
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
