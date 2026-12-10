'use client';
/* Venezuela RIF Validator: validate a RIF (Registro Único de
   Información Fiscal) with the SENIAT modulo 11 check digit (the
   letter carries a fixed value: V = 4, E = 8, J = 12, C = 12,
   P = 16, G = 20; the eight digits are multiplied by weights
   3, 2, 7, 6, 5, 4, 3, 2; sum = letter value + products, r = sum
   mod 11, digit = 11 - r when r > 1, otherwise 0), decode the
   holder type from the letter, show the digit-by-digit working
   table, compute a missing check digit from the letter plus eight
   digits, and bulk-validate up to 100 RIFs with .csv download. A
   valid check digit proves the RIF is correctly formed only,
   never that it is registered or active with the SENIAT: only the
   SENIAT confirms registration. A RIF is personal data, so only
   check one you are entitled to handle. 100% in your browser,
   nothing is uploaded. */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  validateVeRif,
  computeCheckDigit,
  bulkValidateVeRif,
  SAMPLE_VE_RIFS,
} from '@/lib/ve-rif-utils';

const STR = {
  en: {
    modeTitle: 'Validate a Venezuela RIF',
    modeValidate: 'Validate',
    modeCheckDigit: 'Check-digit mode',
    modeBulk: 'Bulk mode',
    rifLabel: 'RIF (letter + 8 digits + check digit)',
    rifPlaceholder: 'Paste a RIF, for example: J-30468971-3',
    sample: 'Sample RIFs',
    clear: 'Clear',
    copyRif: 'Copy RIF',
    downloadTxt: 'Download .txt',
    copied: 'Copied!',
    empty: 'Paste a Venezuela RIF and the verdict appears here live, with the step-by-step working table and the holder type decoded from the letter. Try the sample: J-30468971-3.',
    validTitle: 'Valid RIF',
    invalidTitle: 'Invalid RIF',
    validLine: 'The check digit matches. This RIF is correctly formed.',
    breakdownTitle: 'RIF breakdown',
    formatted: 'RIF',
    letter: 'Letter',
    letterValue: 'Letter value in the sum',
    holderType: 'Holder type',
    holderTypes: {
      venezuelan: 'Venezuelan person (persona natural venezolana)',
      foreign: 'Foreign person (persona natural extranjera)',
      company: 'Company or legal entity (persona jurídica)',
      commune: 'Commune or community council (comuna o consejo comunal)',
      passport: 'Passport holder (pasaporte)',
      government: 'Government body (ente gubernamental)',
    },
    holderTypeShort: {
      venezuelan: 'Venezuelan person',
      foreign: 'Foreign person',
      company: 'Company',
      commune: 'Commune',
      passport: 'Passport holder',
      government: 'Government body',
    },
    holderTypeHint: 'The letter is part of the number: V = 4, E = 8, J = 12, C = 12, P = 16, G = 20 in the check sum. Any other letter is invalid.',
    checkDigit: 'Check digit (last digit)',
    expectedCheckDigit: 'Expected check digit',
    weightedSum: 'Weighted sum (letter value + digit products)',
    remainder: 'Remainder (sum ÷ 11)',
    workingTitle: 'Step-by-step working (SENIAT modulo 11 check digit)',
    workingNote: 'Start with the letter value, multiply the eight digits by weights 3, 2, 7, 6, 5, 4, 3, 2, add the products, and divide the sum by 11. Check digit = 11 - remainder when the remainder is greater than 1, otherwise 0.',
    colPosition: '#',
    colDigit: 'Digit',
    colWeight: 'Weight',
    colProduct: 'Product',
    colRunningSum: 'Running sum',
    remainderEdge: 'Remainder {r} is 0 or 1, so the check digit is 0.',
    checkDigitTitle: 'Compute the missing check digit',
    checkDigitLabel: 'RIF without its check digit (the letter plus 8 digits)',
    checkDigitPlaceholder: 'Type the letter and digits, for example: J-30468971',
    checkDigitEmpty: 'Type the letter plus the eight digits and the complete RIF appears here, with the weighted sum shown.',
    checkDigitResult: 'Complete RIF',
    copyFull: 'Copy complete RIF',
    bulkLabel: 'One RIF per line (up to 100)',
    bulkPlaceholder: 'J-30468971-3\nJ-07013380-5',
    bulkEmpty: 'Paste one RIF per line above and the verdicts appear here, one per line, with the expected check digit for each row.',
    bulkCount: '{n} RIFs: {v} valid, {i} invalid',
    bulkTruncated: 'Only the first 100 lines were checked.',
    copyAll: 'Copy all results',
    downloadCsv: 'Download .csv',
    colInput: 'RIF',
    colVerdict: 'Verdict',
    colType: 'Type',
    colExpected: 'Expected',
    colReason: 'Reason',
    verdictValid: 'Valid',
    verdictInvalid: 'Invalid',
    note: 'A valid check digit proves the RIF is correctly formed only. It does not prove the RIF is registered with the SENIAT, active, or owned by the person or company on the invoice: only the SENIAT confirms registration, so check the record with the SENIAT before you rely on it. A RIF is personal data, so only check one you are entitled to handle, and never paste a RIF that belongs to someone else into a site you do not trust.',
    privacy: 'Privacy: every check runs locally in your browser. Nothing you type is uploaded, stored or seen by anyone else.',
    seeAlso: 'More validators',
    siblings: [
      { href: '/tools/paraguay-ruc-validator', label: 'Paraguay RUC Validator' },
      { href: '/tools/ruc-validator', label: 'Peru RUC Validator' },
      { href: '/tools/rfc-validator', label: 'RFC Validator' },
      { href: '/tools/curp-validator', label: 'CURP Validator' },
      { href: '/tools/clabe-validator', label: 'CLABE Validator' },
    ],
  },
  es: {
    modeTitle: 'Valida un RIF de Venezuela',
    modeValidate: 'Validar',
    modeCheckDigit: 'Modo de dígito de control',
    modeBulk: 'Modo masivo',
    rifLabel: 'RIF (letra + 8 dígitos + dígito de control)',
    rifPlaceholder: 'Pega un RIF, por ejemplo: J-30468971-3',
    sample: 'RIFs de ejemplo',
    clear: 'Limpiar',
    copyRif: 'Copiar RIF',
    downloadTxt: 'Descargar .txt',
    copied: '¡Copiado!',
    empty: 'Pega un RIF de Venezuela y el veredicto aparece aquí en vivo, con la tabla de cálculo paso a paso y el tipo de titular decodificado desde la letra. Prueba el ejemplo: J-30468971-3.',
    validTitle: 'RIF válido',
    invalidTitle: 'RIF inválido',
    validLine: 'El dígito de control coincide. Este RIF está bien formado.',
    breakdownTitle: 'Desglose del RIF',
    formatted: 'RIF',
    letter: 'Letra',
    letterValue: 'Valor de la letra en la suma',
    holderType: 'Tipo de titular',
    holderTypes: {
      venezuelan: 'Persona natural venezolana',
      foreign: 'Persona natural extranjera',
      company: 'Empresa o persona jurídica',
      commune: 'Comuna o consejo comunal',
      passport: 'Titular de pasaporte',
      government: 'Ente gubernamental',
    },
    holderTypeShort: {
      venezuelan: 'Persona venezolana',
      foreign: 'Persona extranjera',
      company: 'Empresa',
      commune: 'Comuna',
      passport: 'Pasaporte',
      government: 'Ente gubernamental',
    },
    holderTypeHint: 'La letra es parte del número: V = 4, E = 8, J = 12, C = 12, P = 16, G = 20 en la suma de control. Cualquier otra letra es inválida.',
    checkDigit: 'Dígito de control (último dígito)',
    expectedCheckDigit: 'Dígito de control esperado',
    weightedSum: 'Suma ponderada (valor de la letra + productos)',
    remainder: 'Residuo (suma ÷ 11)',
    workingTitle: 'Cálculo paso a paso (dígito de control de módulo 11 del SENIAT)',
    workingNote: 'Empieza con el valor de la letra, multiplica los ocho dígitos por los pesos 3, 2, 7, 6, 5, 4, 3, 2, suma los productos, y divide la suma entre 11. Dígito de control = 11 - residuo cuando el residuo es mayor que 1, si no es 0.',
    colPosition: '#',
    colDigit: 'Dígito',
    colWeight: 'Peso',
    colProduct: 'Producto',
    colRunningSum: 'Suma acumulada',
    remainderEdge: 'El residuo {r} es 0 o 1, así que el dígito de control es 0.',
    checkDigitTitle: 'Calcula el dígito de control faltante',
    checkDigitLabel: 'RIF sin su dígito de control (la letra más 8 dígitos)',
    checkDigitPlaceholder: 'Escribe la letra y los dígitos, por ejemplo: J-30468971',
    checkDigitEmpty: 'Escribe la letra más los ocho dígitos y el RIF completo aparece aquí, con la suma ponderada a la vista.',
    checkDigitResult: 'RIF completo',
    copyFull: 'Copiar RIF completo',
    bulkLabel: 'Un RIF por línea (hasta 100)',
    bulkPlaceholder: 'J-30468971-3\nJ-07013380-5',
    bulkEmpty: 'Pega un RIF por línea arriba y los veredictos aparecen aquí, uno por línea, con el dígito de control esperado para cada fila.',
    bulkCount: '{n} RIFs: {v} válidos, {i} inválidos',
    bulkTruncated: 'Solo se comprobaron las primeras 100 líneas.',
    copyAll: 'Copiar todos los resultados',
    downloadCsv: 'Descargar .csv',
    colInput: 'RIF',
    colVerdict: 'Veredicto',
    colType: 'Tipo',
    colExpected: 'Esperado',
    colReason: 'Motivo',
    verdictValid: 'Válido',
    verdictInvalid: 'Inválido',
    note: 'Un dígito de control válido prueba solo que el RIF está bien formado. No prueba que el RIF esté registrado en el SENIAT, activo, ni que pertenezca a la persona o empresa de la factura: solo el SENIAT confirma el registro, así que comprueba el registro ante el SENIAT antes de confiar en él. Un RIF es un dato personal, así que solo comprueba uno que tengas derecho a manejar, y nunca pegues el RIF de otra persona en un sitio en el que no confíes.',
    privacy: 'Privacidad: cada comprobación corre localmente en tu navegador. Nada de lo que escribes se sube, se guarda ni lo ve nadie más.',
    seeAlso: 'Más validadores',
    siblings: [
      { href: '/es/tools/validador-de-ruc-paraguay', label: 'Validador de RUC de Paraguay' },
      { href: '/es/tools/validador-de-ruc', label: 'Validador de RUC de Perú' },
      { href: '/es/tools/validador-de-rfc', label: 'Validador de RFC' },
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

function holderTypeLabel(result, t) {
  return t.holderTypes[result.holderKind] || '';
}

export default function VeRifValidatorTool({ lang = 'en' }) {
  const t = STR[lang] || STR.en;
  const [mode, setMode] = useState('validate');
  const [rifText, setRifText] = useState('J-30468971-3');
  const [base, setBase] = useState('J-30468971');
  const [bulkText, setBulkText] = useState('');
  const [copied, setCopied] = useState('');

  const result = useMemo(
    () => (mode === 'validate' ? validateVeRif(rifText, lang) : null),
    [mode, rifText, lang],
  );

  const checkResult = useMemo(
    () => (mode === 'checkdigit' ? computeCheckDigit(base) : null),
    [mode, base],
  );

  const bulk = useMemo(
    () => (mode === 'bulk' ? bulkValidateVeRif(bulkText, lang) : null),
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
    setRifText(sample);
  };

  const clearAll = () => {
    setRifText('');
    setBase('');
    setBulkText('');
  };

  const fullRif = checkResult && checkResult.rif ? checkResult.rif : '';

  const singleTxt = result && result.rif
    ? [
        result.rif,
        (result.valid ? t.verdictValid : t.verdictInvalid) +
          (result.error ? ': ' + result.error : ''),
        result.holderKind ? t.holderType + ': ' + holderTypeLabel(result, t) : '',
        result.checkDigit !== undefined ? t.checkDigit + ': ' + result.checkDigit : '',
        result.expectedCheckDigit !== undefined ? t.expectedCheckDigit + ': ' + result.expectedCheckDigit : '',
        result.sum !== undefined ? t.weightedSum + ': ' + result.sum : '',
      ]
        .filter(Boolean)
        .join('\n') + '\n'
    : '';

  const bulkCsv = bulk
    ? 'rif,valid,expected_check_digit,holder_type,reason\n' +
      bulk.rows
        .map((r) =>
          [
            r.input,
            r.valid ? 'valid' : 'invalid',
            r.expectedCheckDigit !== undefined ? r.expectedCheckDigit : '',
            r.holderKind || '',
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
          <label htmlFor="verif-input" style={labelStyle}>{t.rifLabel}</label>
          <input
            id="verif-input"
            type="text"
            value={rifText}
            onChange={(e) => setRifText(e.target.value)}
            placeholder={t.rifPlaceholder}
            style={{ ...inputStyle, marginTop: 6, letterSpacing: '0.04em' }}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12, alignItems: 'center' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{t.sample}:</span>
            {SAMPLE_VE_RIFS.map((s) => (
              <button key={s} type="button" onClick={() => loadSample(s)} style={btnStyle}>{s}</button>
            ))}
          </div>

          {result && result.rif ? (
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
                {result.valid ? t.validTitle : t.invalidTitle}
              </p>
              <p style={{ fontSize: '0.95rem', margin: '0 0 12px' }}>
                {result.valid ? t.validLine : result.error}
              </p>

              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: '10px 12px' }}>
                <p style={{ fontWeight: 700, margin: '0 0 6px' }}>{t.breakdownTitle}</p>
                <div style={{ overflowX: 'auto' }}>
                  <table style={tableStyle}>
                    <tbody>
                      <tr>
                        <td style={tdStyle}>{t.formatted}</td>
                        <td style={tdStyle}><strong>{result.rif}</strong></td>
                      </tr>
                      <tr>
                        <td style={tdStyle}>{t.letter}</td>
                        <td style={tdStyle}><strong>{result.letter}</strong></td>
                      </tr>
                      <tr>
                        <td style={tdStyle}>{t.holderType}</td>
                        <td style={tdStyle}><strong>{holderTypeLabel(result, t)}</strong></td>
                      </tr>
                      {result.letterValue !== undefined && (
                        <tr>
                          <td style={tdStyle}>{t.letterValue}</td>
                          <td style={tdStyle}><strong>{result.letterValue}</strong></td>
                        </tr>
                      )}
                      {result.checkDigit !== undefined && (
                        <tr>
                          <td style={tdStyle}>{t.checkDigit}</td>
                          <td style={tdStyle}><strong>{result.checkDigit}</strong></td>
                        </tr>
                      )}
                      {result.expectedCheckDigit !== undefined && (
                        <tr>
                          <td style={tdStyle}>{t.expectedCheckDigit}</td>
                          <td style={tdStyle}><strong>{result.expectedCheckDigit}</strong></td>
                        </tr>
                      )}
                      {result.sum !== undefined && (
                        <tr>
                          <td style={tdStyle}>{t.weightedSum}</td>
                          <td style={tdStyle}><strong>{result.sum}</strong></td>
                        </tr>
                      )}
                      {result.remainder !== undefined && (
                        <tr>
                          <td style={tdStyle}>{t.remainder}</td>
                          <td style={tdStyle}><strong>{result.remainder}</strong></td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <p style={{ fontSize: '0.85rem', color: '#6b7280', margin: '8px 0 0' }}>{t.holderTypeHint}</p>
              </div>

              {result.steps && (
                <div style={{ marginTop: 16 }}>
                  <p style={{ fontWeight: 700, margin: '0 0 4px' }}>{t.workingTitle}</p>
                  <p style={{ fontSize: '0.88rem', color: '#6b7280', margin: '0 0 4px' }}>{t.workingNote}</p>
                  <div style={{ overflowX: 'auto', maxHeight: 320, overflowY: 'auto' }}>
                    <table style={tableStyle}>
                      <thead>
                        <tr>
                          <th style={thStyle}>{t.colPosition}</th>
                          <th style={thStyle}>{t.colDigit}</th>
                          <th style={thStyle}>{t.colWeight}</th>
                          <th style={thStyle}>{t.colProduct}</th>
                          <th style={thStyle}>{t.colRunningSum}</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td style={tdStyle}>{result.letter}</td>
                          <td style={tdStyle}>{t.letter}</td>
                          <td style={tdStyle}></td>
                          <td style={tdStyle}>{result.letter} = {result.letterValue}</td>
                          <td style={tdStyle}>{result.letterValue}</td>
                        </tr>
                        {result.steps.map((s) => (
                          <tr key={s.position}>
                            <td style={tdStyle}>{s.position}</td>
                            <td style={tdStyle}>{s.digit}</td>
                            <td style={tdStyle}>× {s.weight}</td>
                            <td style={tdStyle}>{s.digit} × {s.weight} = {s.product}</td>
                            <td style={tdStyle}>{s.runningSum}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p style={{ fontSize: '0.92rem', margin: '8px 0 0' }}>
                    {result.remainder > 1 ? (
                      <span>
                        {result.sum} % 11 = <strong>{result.remainder}</strong>
                        {' → '}
                        11 - {result.remainder} = <strong>{result.rawDigit}</strong>
                        {result.rawDigit !== result.expectedCheckDigit && (
                          <span>
                            {' → '}
                            <strong>{result.expectedCheckDigit}</strong>
                          </span>
                        )}
                      </span>
                    ) : (
                      <span>
                        {result.sum} % 11 = <strong>{result.remainder}</strong>
                        {' → '}
                        {fill(t.remainderEdge, { r: result.remainder })}
                      </span>
                    )}
                  </p>
                </div>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => copyText(result.rif, 'rif')} style={primaryBtnStyle}>{copied === 'rif' ? t.copied : t.copyRif}</button>
                <button type="button" onClick={() => downloadFile('venezuela-rif-result.txt', singleTxt, 'text/plain;charset=utf-8')} style={btnStyle}>{t.downloadTxt}</button>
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
          <label htmlFor="verif-base" style={labelStyle}>{t.checkDigitLabel}</label>
          <input
            id="verif-base"
            type="text"
            value={base}
            onChange={(e) => setBase(e.target.value)}
            placeholder={t.checkDigitPlaceholder}
            style={{ ...inputStyle, marginTop: 6, letterSpacing: '0.04em' }}
          />
          {checkResult && checkResult.checkDigit !== undefined ? (
            <div style={{ marginTop: 16 }}>
              <p style={{ fontSize: '0.95rem', fontWeight: 600, margin: '0 0 4px' }}>{t.checkDigitResult}</p>
              <p style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0 0 4px', wordBreak: 'break-all', color: '#1d4ed8' }}>
                {fullRif}
              </p>
              <p style={{ fontSize: '0.92rem', margin: '0 0 8px' }}>
                {t.holderType}: <strong>{holderTypeLabel(checkResult, t)}</strong>
                {' · '}
                {t.weightedSum}: <strong>{checkResult.sum}</strong>
                {' → '}
                {t.checkDigit}: <strong>{checkResult.checkDigit}</strong>
              </p>
              <button type="button" onClick={() => copyText(fullRif, 'full')} style={primaryBtnStyle}>{copied === 'full' ? t.copied : t.copyFull}</button>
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
          <label htmlFor="verif-bulk" style={labelStyle}>{t.bulkLabel}</label>
          <textarea
            id="verif-bulk"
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
                      <th style={thStyle}>{t.colVerdict}</th>
                      <th style={thStyle}>{t.colType}</th>
                      <th style={thStyle}>{t.colExpected}</th>
                      <th style={thStyle}>{t.colReason}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bulk.rows.map((row, i) => (
                      <tr key={i}>
                        <td style={tdStyle}>{row.input}</td>
                        <td style={tdStyle}>
                          {row.valid ? (
                            <strong style={{ color: '#15803d' }}>{t.verdictValid}</strong>
                          ) : (
                            <strong style={{ color: '#b91c1c' }}>{t.verdictInvalid}</strong>
                          )}
                        </td>
                        <td style={tdStyle}>{row.holderKind ? t.holderTypeShort[row.holderKind] : ''}</td>
                        <td style={tdStyle}>{row.expectedCheckDigit !== undefined ? row.expectedCheckDigit : ''}</td>
                        <td style={tdStyle}>{row.valid ? '' : <span style={{ color: '#b91c1c' }}>{row.error}</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => copyText(bulkTextOut, 'bulk')} style={primaryBtnStyle}>{copied === 'bulk' ? t.copied : t.copyAll}</button>
                <button type="button" onClick={() => downloadFile('venezuela-rif-results.csv', bulkCsv, 'text/csv;charset=utf-8')} style={btnStyle}>{t.downloadCsv}</button>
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
