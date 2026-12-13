'use client';
/* Dominican Republic RNC Validator: validate a 9-digit company or
   foreigner RNC (Registro Nacional de Contribuyentes, written
   X-XX-XXXXX-X; first digit is the taxpayer type, 1 for-profit
   legal entity, 4 non-profit, 5 foreign individual; modulo 11
   check digit with weights 7, 9, 8, 6, 5, 4, 3, 2, remainder 0
   gives 2, remainder 1 gives 1, otherwise 11 minus remainder) or
   an 11-digit cedula used as a taxpayer number (XXX-XXXXXXX-X,
   Luhn modulo 10), show the digit-by-digit working table, compute
   a missing check digit from an 8-digit body, and bulk-validate
   up to 100 mixed numbers with .csv download. Input may carry
   spaces, hyphens or dots. A passing check digit proves the
   number is correctly formed only, never that it is registered or
   active with the DGII: only the DGII Consulta RNC confirms
   registry status, and known checksum exceptions mean a fail does
   not prove a number is fake. An RNC, especially a cedula, is
   personal data, so only check one you are entitled to handle.
   100% in your browser, nothing is uploaded. */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  validateDoRnc,
  computeCheckDigit,
  bulkValidateDoRnc,
  SAMPLE_DO_RNCS,
  SAMPLE_INVALID_DO_RNC,
} from '@/lib/do-rnc-utils';

const STR = {
  en: {
    modeTitle: 'Validate a Dominican RNC or cedula',
    modeValidate: 'Validate',
    modeCheckDigit: 'Check-digit mode',
    modeBulk: 'Bulk mode',
    rncLabel: 'RNC (9 digits) or cedula (11 digits)',
    rncPlaceholder: 'Paste an RNC, for example: 4-01-50625-4',
    sample: 'Sample numbers',
    sampleInvalid: 'Invalid sample',
    clear: 'Clear',
    copyRnc: 'Copy number',
    downloadTxt: 'Download .txt',
    copied: 'Copied!',
    empty: 'Paste a Dominican RNC or cedula and the verdict appears here live, with the step-by-step working table. Try the sample: 4-01-50625-4, the DGII own RNC.',
    validTitle: 'Valid RNC',
    validCedulaTitle: 'Valid cedula (taxpayer number)',
    invalidTitle: 'Invalid number',
    validLine: 'The check digit matches. This number is correctly formed.',
    kindRnc: 'Company / foreigner RNC (9 digits)',
    kindCedula: 'Cedula used as taxpayer number (11 digits)',
    breakdownTitle: 'Number breakdown',
    formatted: 'Formatted number',
    kind: 'Kind',
    typeDigit: 'Type digit (first digit)',
    typeMeaning: 'Taxpayer type',
    types: {
      forProfit: '1 = for-profit legal entity',
      nonProfit: '4 = non-profit entity',
      foreignIndividual: '5 = foreign individual',
      unrecognized: 'Unrecognized type digit (known types are 1, 4 and 5). The check digit still decides the verdict, but recheck the first digit against the source document.',
      cedula: 'Dominican individual (cedula as taxpayer number)',
    },
    serial: 'Serial digits',
    body: 'Body (digits before the check digit)',
    structureHint: 'Structure: an RNC is X-XX-XXXXX-X (type digit, seven serial digits, check digit). A Dominican individual uses the 11-digit cedula XXX-XXXXXXX-X as the taxpayer number instead.',
    checkDigit: 'Check digit (last digit)',
    expectedCheckDigit: 'Expected check digit',
    weightedSum: 'Weighted sum',
    luhnSum: 'Luhn total',
    remainder: 'Remainder (sum divided by 11)',
    luhnRemainder: 'Remainder (total divided by 10)',
    workingTitle: 'Step-by-step working (modulo 11 check digit)',
    workingNote: 'Multiply the first eight digits by the weights 7, 9, 8, 6, 5, 4, 3 and 2 and add the products. Remainder 0 gives check digit 2, remainder 1 gives 1, otherwise the check digit is 11 minus the remainder.',
    luhnTitle: 'Step-by-step working (Luhn modulo 10)',
    luhnNote: 'Double every second digit starting from the second digit from the right, subtract 9 from any doubled value over 9, and add everything. The total must divide exactly by 10.',
    colPosition: '#',
    colDigit: 'Digit',
    colWeight: 'Weight',
    colDoubled: 'Doubled?',
    colProduct: 'Product',
    colContribution: 'Contribution',
    colRunningSum: 'Running sum',
    yes: 'Yes (x2)',
    no: 'No (x1)',
    checkDigitTitle: 'Compute the missing check digit',
    checkDigitLabel: 'RNC body without its check digit (8 digits)',
    checkDigitPlaceholder: 'Type the body digits, for example: 40150625',
    checkDigitEmpty: 'Type the 8 body digits and the complete RNC appears here, with the weighted sum shown.',
    checkDigitResult: 'Complete RNC',
    copyFull: 'Copy complete RNC',
    bulkLabel: 'One number per line (up to 100, RNCs and cedulas mixed)',
    bulkPlaceholder: '4-01-50625-4\n1-31-09819-3\n001-1391820-5',
    bulkEmpty: 'Paste one number per line above and the verdicts appear here, one per line, with the expected check digit for each row.',
    bulkCount: '{n} numbers: {v} valid, {i} invalid',
    bulkTruncated: 'Only the first 100 lines were checked.',
    copyAll: 'Copy all results',
    downloadCsv: 'Download .csv',
    colInput: 'Number',
    colKind: 'Kind',
    colVerdict: 'Verdict',
    colExpected: 'Expected',
    colReason: 'Reason',
    verdictValid: 'Valid',
    verdictInvalid: 'Invalid',
    kindShortRnc: 'RNC',
    kindShortCedula: 'Cedula',
    note: 'A passing check digit proves the number is correctly formed only. It does not prove the RNC is registered with the DGII, active, or owned by the person or company on the invoice: only the DGII Consulta RNC (the official registry lookup) confirms registration and status, so check there before you rely on it. Some real RNCs and cedulas are known checksum exceptions, so a checksum fail does not prove a number is fake or nonexistent either. An RNC, especially a cedula, is personal data, so only check one you are entitled to handle.',
    privacy: 'Privacy: every check runs locally in your browser. Nothing you type is uploaded, stored or seen by anyone else.',
    seeAlso: 'More validators',
    siblings: [
      { href: '/tools/guatemala-nit-validator', label: 'Guatemala NIT Validator' },
      { href: '/tools/uruguay-rut-validator', label: 'Uruguay RUT Validator' },
      { href: '/tools/venezuela-rif-validator', label: 'Venezuela RIF Validator' },
      { href: '/tools/paraguay-ruc-validator', label: 'Paraguay RUC Validator' },
      { href: '/tools/rfc-validator', label: 'RFC Validator' },
      { href: '/tools/clabe-validator', label: 'CLABE Validator' },
    ],
  },
  es: {
    modeTitle: 'Valida un RNC o una cédula dominicana',
    modeValidate: 'Validar',
    modeCheckDigit: 'Modo de dígito verificador',
    modeBulk: 'Modo masivo',
    rncLabel: 'RNC (9 dígitos) o cédula (11 dígitos)',
    rncPlaceholder: 'Pega un RNC, por ejemplo: 4-01-50625-4',
    sample: 'Números de ejemplo',
    sampleInvalid: 'Ejemplo inválido',
    clear: 'Limpiar',
    copyRnc: 'Copiar número',
    downloadTxt: 'Descargar .txt',
    copied: '¡Copiado!',
    empty: 'Pega un RNC o una cédula dominicana y el veredicto aparece aquí en vivo, con la tabla de cálculo paso a paso. Prueba el ejemplo: 4-01-50625-4, el propio RNC de la DGII.',
    validTitle: 'RNC válido',
    validCedulaTitle: 'Cédula válida (número tributario)',
    invalidTitle: 'Número inválido',
    validLine: 'El dígito verificador coincide. Este número está bien formado.',
    kindRnc: 'RNC de empresa / extranjero (9 dígitos)',
    kindCedula: 'Cédula usada como número tributario (11 dígitos)',
    breakdownTitle: 'Desglose del número',
    formatted: 'Número formateado',
    kind: 'Tipo de número',
    typeDigit: 'Dígito de tipo (primer dígito)',
    typeMeaning: 'Tipo de contribuyente',
    types: {
      forProfit: '1 = persona jurídica con fines de lucro',
      nonProfit: '4 = entidad sin fines de lucro',
      foreignIndividual: '5 = persona física extranjera',
      unrecognized: 'Dígito de tipo no reconocido (los tipos conocidos son 1, 4 y 5). El dígito verificador decide el veredicto, pero revisa el primer dígito contra el documento original.',
      cedula: 'Persona física dominicana (cédula como número tributario)',
    },
    serial: 'Dígitos del serial',
    body: 'Cuerpo (dígitos antes del verificador)',
    structureHint: 'Estructura: un RNC es X-XX-XXXXX-X (dígito de tipo, siete dígitos de serial, dígito verificador). Una persona física dominicana usa en cambio su cédula de 11 dígitos XXX-XXXXXXX-X como número tributario.',
    checkDigit: 'Dígito verificador (último dígito)',
    expectedCheckDigit: 'Dígito verificador esperado',
    weightedSum: 'Suma ponderada',
    luhnSum: 'Total de Luhn',
    remainder: 'Residuo (suma dividida entre 11)',
    luhnRemainder: 'Residuo (total dividido entre 10)',
    workingTitle: 'Cálculo paso a paso (dígito verificador de módulo 11)',
    workingNote: 'Multiplica los primeros ocho dígitos por los pesos 7, 9, 8, 6, 5, 4, 3 y 2 y suma los productos. Residuo 0 da verificador 2, residuo 1 da 1, y en los demás casos el verificador es 11 menos el residuo.',
    luhnTitle: 'Cálculo paso a paso (Luhn módulo 10)',
    luhnNote: 'Duplica cada segundo dígito empezando por el segundo desde la derecha, resta 9 a todo valor duplicado mayor que 9, y suma todo. El total debe dividirse exactamente entre 10.',
    colPosition: '#',
    colDigit: 'Dígito',
    colWeight: 'Peso',
    colDoubled: '¿Duplicado?',
    colProduct: 'Producto',
    colContribution: 'Aporte',
    colRunningSum: 'Suma acumulada',
    yes: 'Sí (x2)',
    no: 'No (x1)',
    checkDigitTitle: 'Calcula el dígito verificador faltante',
    checkDigitLabel: 'Cuerpo del RNC sin su dígito verificador (8 dígitos)',
    checkDigitPlaceholder: 'Escribe los dígitos del cuerpo, por ejemplo: 40150625',
    checkDigitEmpty: 'Escribe los 8 dígitos del cuerpo y el RNC completo aparece aquí, con la suma ponderada a la vista.',
    checkDigitResult: 'RNC completo',
    copyFull: 'Copiar RNC completo',
    bulkLabel: 'Un número por línea (hasta 100, RNCs y cédulas mezclados)',
    bulkPlaceholder: '4-01-50625-4\n1-31-09819-3\n001-1391820-5',
    bulkEmpty: 'Pega un número por línea arriba y los veredictos aparecen aquí, uno por línea, con el dígito verificador esperado para cada fila.',
    bulkCount: '{n} números: {v} válidos, {i} inválidos',
    bulkTruncated: 'Solo se comprobaron las primeras 100 líneas.',
    copyAll: 'Copiar todos los resultados',
    downloadCsv: 'Descargar .csv',
    colInput: 'Número',
    colKind: 'Tipo',
    colVerdict: 'Veredicto',
    colExpected: 'Esperado',
    colReason: 'Motivo',
    verdictValid: 'Válido',
    verdictInvalid: 'Inválido',
    kindShortRnc: 'RNC',
    kindShortCedula: 'Cédula',
    note: 'Un dígito verificador que pasa prueba solo que el número está bien formado. No prueba que el RNC esté registrado en la DGII, activo, ni que pertenezca a la persona o empresa de la factura: solo la Consulta RNC de la DGII (la consulta oficial del registro) confirma registro y estado, así que compruébalo allí antes de confiar en él. Algunos RNCs y cédulas reales son excepciones conocidas de suma de control, así un fallo tampoco prueba que un número sea falso o inexistente. Un RNC, sobre todo una cédula, es un dato personal, así que solo comprueba uno que tengas derecho a manejar.',
    privacy: 'Privacidad: cada comprobación corre localmente en tu navegador. Nada de lo que escribes se sube, se guarda ni lo ve nadie más.',
    seeAlso: 'Más validadores',
    siblings: [
      { href: '/es/tools/validador-de-nit-guatemala', label: 'Validador de NIT de Guatemala' },
      { href: '/es/tools/validador-de-rut-uruguay', label: 'Validador de RUT de Uruguay' },
      { href: '/es/tools/validador-de-rif-venezuela', label: 'Validador de RIF de Venezuela' },
      { href: '/es/tools/validador-de-ruc-paraguay', label: 'Validador de RUC de Paraguay' },
      { href: '/es/tools/validador-de-rfc', label: 'Validador de RFC' },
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

export default function DoRncValidatorTool({ lang = 'en' }) {
  const t = STR[lang] || STR.en;
  const [mode, setMode] = useState('validate');
  const [rncText, setRncText] = useState('4-01-50625-4');
  const [base, setBase] = useState('40150625');
  const [bulkText, setBulkText] = useState('');
  const [copied, setCopied] = useState('');

  const result = useMemo(
    () => (mode === 'validate' ? validateDoRnc(rncText, lang) : null),
    [mode, rncText, lang],
  );

  const checkResult = useMemo(
    () => (mode === 'checkdigit' ? computeCheckDigit(base) : null),
    [mode, base],
  );

  const bulk = useMemo(
    () => (mode === 'bulk' ? bulkValidateDoRnc(bulkText, lang) : null),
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
    setRncText(sample);
  };

  const clearAll = () => {
    setRncText('');
    setBase('');
    setBulkText('');
  };

  const fullRnc = checkResult && checkResult.rnc ? checkResult.rnc : '';
  const isCedula = result && result.kind === 'cedula';

  const singleTxt = result && result.formatted
    ? [
        result.formatted,
        (result.valid ? t.verdictValid : t.verdictInvalid) +
          (result.error ? ': ' + result.error : ''),
        result.kind ? t.kind + ': ' + (isCedula ? t.kindCedula : t.kindRnc) : '',
        result.typeKey ? t.typeMeaning + ': ' + t.types[result.typeKey] : '',
        result.body ? t.body + ': ' + result.body : '',
        result.checkDigit ? t.checkDigit + ': ' + result.checkDigit : '',
        result.expectedCheckDigit
          ? t.expectedCheckDigit + ': ' + result.expectedCheckDigit
          : '',
        result.sum !== undefined ? (isCedula ? t.luhnSum : t.weightedSum) + ': ' + result.sum : '',
      ]
        .filter(Boolean)
        .join('\n') + '\n'
    : '';

  const bulkCsv = bulk
    ? 'number,kind,valid,expected_check_digit,reason\n' +
      bulk.rows
        .map((r) =>
          [
            r.input,
            r.kind || '',
            r.valid ? 'valid' : 'invalid',
            r.expectedCheckDigit || '',
            r.valid ? '' : r.error || '',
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
          r.valid
            ? `${r.input} = ${t.verdictValid}`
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
          <label htmlFor="dornc-input" style={labelStyle}>{t.rncLabel}</label>
          <input
            id="dornc-input"
            type="text"
            value={rncText}
            onChange={(e) => setRncText(e.target.value)}
            placeholder={t.rncPlaceholder}
            style={{ ...inputStyle, marginTop: 6, letterSpacing: '0.04em' }}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12, alignItems: 'center' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{t.sample}:</span>
            {SAMPLE_DO_RNCS.map((s) => (
              <button key={s} type="button" onClick={() => loadSample(s)} style={btnStyle}>{s}</button>
            ))}
            <button type="button" onClick={() => loadSample(SAMPLE_INVALID_DO_RNC)} style={btnStyle}>{t.sampleInvalid}: {SAMPLE_INVALID_DO_RNC}</button>
          </div>

          {result && result.kind ? (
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
                {result.valid ? (isCedula ? t.validCedulaTitle : t.validTitle) : t.invalidTitle}
              </p>
              <p style={{ fontSize: '0.95rem', margin: '0 0 12px' }}>
                {result.valid ? t.validLine : result.error}
              </p>
              {result.typeKey === 'unrecognized' && (
                <p style={{ fontSize: '0.92rem', margin: '0 0 12px', color: '#b45309' }}>{t.types.unrecognized}</p>
              )}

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
                        <td style={tdStyle}>{t.kind}</td>
                        <td style={tdStyle}><strong>{isCedula ? t.kindCedula : t.kindRnc}</strong></td>
                      </tr>
                      {result.typeDigit && (
                        <tr>
                          <td style={tdStyle}>{t.typeDigit}</td>
                          <td style={tdStyle}><strong>{result.typeDigit}</strong></td>
                        </tr>
                      )}
                      <tr>
                        <td style={tdStyle}>{t.typeMeaning}</td>
                        <td style={tdStyle}><strong>{t.types[result.typeKey]}</strong></td>
                      </tr>
                      <tr>
                        <td style={tdStyle}>{t.serial}</td>
                        <td style={tdStyle}><strong>{result.serial}</strong></td>
                      </tr>
                      <tr>
                        <td style={tdStyle}>{t.body}</td>
                        <td style={tdStyle}><strong>{result.body}</strong></td>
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
                        <td style={tdStyle}>{isCedula ? t.luhnSum : t.weightedSum}</td>
                        <td style={tdStyle}><strong>{result.sum}</strong></td>
                      </tr>
                      <tr>
                        <td style={tdStyle}>{isCedula ? t.luhnRemainder : t.remainder}</td>
                        <td style={tdStyle}><strong>{result.remainder}</strong></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p style={{ fontSize: '0.85rem', color: '#6b7280', margin: '8px 0 0' }}>{t.structureHint}</p>
              </div>

              {result.steps && (
                <div style={{ marginTop: 16 }}>
                  <p style={{ fontWeight: 700, margin: '0 0 4px' }}>{isCedula ? t.luhnTitle : t.workingTitle}</p>
                  <p style={{ fontSize: '0.88rem', color: '#6b7280', margin: '0 0 4px' }}>{isCedula ? t.luhnNote : t.workingNote}</p>
                  <div style={{ overflowX: 'auto', maxHeight: 380, overflowY: 'auto' }}>
                    <table style={tableStyle}>
                      <thead>
                        <tr>
                          <th style={thStyle}>{t.colPosition}</th>
                          <th style={thStyle}>{t.colDigit}</th>
                          <th style={thStyle}>{isCedula ? t.colDoubled : t.colWeight}</th>
                          <th style={thStyle}>{isCedula ? t.colContribution : t.colProduct}</th>
                          <th style={thStyle}>{t.colRunningSum}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.steps.map((s) => (
                          <tr key={s.position}>
                            <td style={tdStyle}>{s.position}</td>
                            <td style={tdStyle}>{s.digit}</td>
                            <td style={tdStyle}>{isCedula ? (s.doubled ? t.yes : t.no) : '× ' + s.weight}</td>
                            <td style={tdStyle}>{isCedula ? s.contribution : s.digit + ' × ' + s.weight + ' = ' + s.product}</td>
                            <td style={tdStyle}>{s.runningSum}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p style={{ fontSize: '0.92rem', margin: '8px 0 0' }}>
                    {isCedula ? (
                      <span>
                        {result.sum} mod 10 = <strong>{result.remainder}</strong>
                        {' = ' + t.expectedCheckDigit + ' ' + result.expectedCheckDigit}
                      </span>
                    ) : (
                      <span>
                        {result.sum} mod 11 = <strong>{result.remainder}</strong>
                        {' → ' + t.expectedCheckDigit + ' ' + result.expectedCheckDigit}
                      </span>
                    )}
                  </p>
                </div>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => copyText(result.formatted, 'rnc')} style={primaryBtnStyle}>{copied === 'rnc' ? t.copied : t.copyRnc}</button>
                <button type="button" onClick={() => downloadFile('dominican-rnc-result.txt', singleTxt, 'text/plain;charset=utf-8')} style={btnStyle}>{t.downloadTxt}</button>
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
          <label htmlFor="dornc-base" style={labelStyle}>{t.checkDigitLabel}</label>
          <input
            id="dornc-base"
            type="text"
            value={base}
            onChange={(e) => setBase(e.target.value)}
            placeholder={t.checkDigitPlaceholder}
            style={{ ...inputStyle, marginTop: 6, letterSpacing: '0.04em' }}
          />
          {checkResult && checkResult.rnc ? (
            <div style={{ marginTop: 16 }}>
              <p style={{ fontSize: '0.95rem', fontWeight: 600, margin: '0 0 4px' }}>{t.checkDigitResult}</p>
              <p style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0 0 4px', wordBreak: 'break-all', color: '#1d4ed8' }}>
                {fullRnc}
              </p>
              <p style={{ fontSize: '0.92rem', margin: '0 0 8px' }}>
                {t.body}: <strong>{checkResult.body}</strong>
                {' · '}
                {t.weightedSum}: <strong>{checkResult.sum}</strong>
                {' · '}
                {t.remainder}: <strong>{checkResult.remainder}</strong>
                {' → '}
                {t.checkDigit}: <strong>{checkResult.checkDigit}</strong>
              </p>
              <p style={{ fontSize: '0.92rem', margin: '0 0 8px' }}>{t.types[checkResult.typeKey]}</p>
              <button type="button" onClick={() => copyText(fullRnc, 'full')} style={primaryBtnStyle}>{copied === 'full' ? t.copied : t.copyFull}</button>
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
          <label htmlFor="dornc-bulk" style={labelStyle}>{t.bulkLabel}</label>
          <textarea
            id="dornc-bulk"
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
                      <th style={thStyle}>{t.colKind}</th>
                      <th style={thStyle}>{t.colVerdict}</th>
                      <th style={thStyle}>{t.colExpected}</th>
                      <th style={thStyle}>{t.colReason}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bulk.rows.map((row, i) => (
                      <tr key={i}>
                        <td style={tdStyle}>{row.input}</td>
                        <td style={tdStyle}>{row.kind === 'cedula' ? t.kindShortCedula : row.kind === 'rnc' ? t.kindShortRnc : ''}</td>
                        <td style={tdStyle}>
                          {row.valid ? (
                            <strong style={{ color: '#15803d' }}>{t.verdictValid}</strong>
                          ) : (
                            <strong style={{ color: '#b91c1c' }}>{t.verdictInvalid}</strong>
                          )}
                        </td>
                        <td style={tdStyle}>{row.expectedCheckDigit || ''}</td>
                        <td style={tdStyle}>{row.valid ? '' : <span style={{ color: '#b91c1c' }}>{row.error}</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => copyText(bulkTextOut, 'bulk')} style={primaryBtnStyle}>{copied === 'bulk' ? t.copied : t.copyAll}</button>
                <button type="button" onClick={() => downloadFile('dominican-rnc-results.csv', bulkCsv, 'text/csv;charset=utf-8')} style={btnStyle}>{t.downloadCsv}</button>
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
