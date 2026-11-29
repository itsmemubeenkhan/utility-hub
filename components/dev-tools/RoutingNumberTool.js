'use client';
/* ABA Routing Number Validator: check one 9-digit routing number
   against the 3-7-1 weighted mod-10 checksum, compute a missing
   check digit from 8 digits, validate a bulk list, and decode the
   first two digits into the Federal Reserve district. A pass means
   "correctly formed" only: it does NOT prove the number is assigned
   to a real bank or that an account exists, and this tool never looks
   up a bank name. Routing numbers are strings, so a leading zero is
   kept. 100% in your browser, nothing is uploaded. */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  validateRouting,
  validateBulk,
  computeCheckDigit,
  abaSteps,
  SAMPLE_A,
  SAMPLE_B,
  SAMPLE_EXAMPLE,
  SAMPLE_BULK,
} from '@/lib/routing-number-utils';

const REASONS = {
  en: {
    empty: 'Empty input.',
    'illegal-character': 'Illegal character: only digits, spaces and hyphens are allowed.',
    'too-short': 'Too short: a routing number has exactly 9 digits.',
    'too-long': 'Too long: a routing number has exactly 9 digits.',
    'check-digit-fail': 'Check digit failed: the weighted sum is {sum}, which is not a multiple of 10. The correct last digit is {expected}.',
  },
  es: {
    empty: 'Entrada vacía.',
    'illegal-character': 'Carácter ilegal: solo se permiten dígitos, espacios y guiones.',
    'too-short': 'Demasiado corto: un número de ruta tiene exactamente 9 dígitos.',
    'too-long': 'Demasiado largo: un número de ruta tiene exactamente 9 dígitos.',
    'check-digit-fail': 'Falló el dígito de control: la suma ponderada es {sum}, que no es múltiplo de 10. El último dígito correcto es {expected}.',
  },
};

const KIND_LABELS = {
  en: {
    'federal-reserve': 'Federal Reserve District {prefix}: {district}',
    thrift: 'Thrift (credit union or savings bank), {district} district',
    electronic: 'Electronic transaction identifier, {district} district',
    'travellers-cheques': "Traveller's cheques",
    unassigned: 'Unassigned range: these first two digits do not map to a Federal Reserve district',
  },
  es: {
    'federal-reserve': 'Distrito {prefix} de la Reserva Federal: {district}',
    thrift: 'Entidad de ahorro (cooperativa de crédito o caja de ahorros), distrito de {district}',
    electronic: 'Identificador de transacción electrónica, distrito de {district}',
    'travellers-cheques': 'Cheques de viajero',
    unassigned: 'Rango no asignado: estos dos primeros dígitos no corresponden a un distrito de la Reserva Federal',
  },
};

const STR = {
  en: {
    singleTitle: 'Validate one routing number',
    singleLabel: 'Routing number',
    singlePlaceholder: 'Type or paste a 9-digit routing number...',
    valid: 'Correctly formed',
    invalid: 'Not valid',
    honestNote: 'A pass means the number is correctly formed only. It does NOT prove the number is assigned to a real bank or that an account exists: about 1 in 10 random 9-digit strings pass by luck, because any check digit has a 1 in 10 chance of matching. This tool never looks up a bank name, because it ships no routing-number directory. Never type a real routing number into a site you do not trust.',
    district: 'First two digits',
    districtNote: 'The first two digits name the Federal Reserve district, 01 to 12, or the thrift range 21 to 32, the electronic range 61 to 72, or 80 for traveller\u2019s cheques. Anything else is an unassigned range, shown as such and never judged.',
    length: 'Length',
    digits: 'digits',
    digitsCount: '{n} digits',
    charsCount: '{n} characters typed',
    abaTitle: 'How the 3-7-1 check worked',
    abaIntro: 'The 1st, 4th and 7th digits are multiplied by 3, the 2nd, 5th and 8th by 7, and the 3rd, 6th and 9th by 1. The weighted sum must be a multiple of 10.',
    abaPos: 'Position',
    abaDigit: 'Digit',
    abaWeight: 'Weight',
    abaProduct: 'Digit x weight',
    abaSum: 'Weighted sum',
    abaRemainder: 'Remainder when divided by 10',
    abaPass: 'Multiple of 10, so it passes.',
    abaFail: 'Not a multiple of 10, so it fails.',
    expectedCheck: 'The last digit should be {expected}.',
    computeTitle: 'Compute the check digit',
    computeLabel: 'First 8 digits',
    computePlaceholder: 'Type the first 8 digits...',
    computeResult: 'The 9th digit is {digit}, so the full routing number is {full}.',
    computeEmpty: 'Type 8 digits above to compute the 9th check digit.',
    computeInvalid: 'Enter exactly 8 digits, numbers only.',
    bulkTitle: 'Bulk validation',
    bulkLabel: 'Routing numbers, one per line (up to 100)',
    bulkPlaceholder: '021000021\n091000019\n...',
    bulkCounts: '{valid} valid · {invalid} invalid · {total} total',
    bulkLine: 'Line',
    bulkNumber: 'Number',
    bulkVerdict: 'Verdict',
    bulkDistrict: 'First two digits',
    bulkReason: 'Reason',
    downloadCsv: 'Download .csv',
    sample: 'Sample',
    sampleA: 'Sample: 021000021',
    sampleB: 'Sample: 091000019',
    sampleExample: 'Worked example: 123456780',
    sampleBulk: 'Bulk sample (5 numbers)',
    swap: 'Move to bulk',
    clear: 'Clear',
    copy: 'Copy result',
    copied: 'Copied!',
    download: 'Download .txt',
    emptySingle: 'Type a routing number above to check it. Use the samples, never a real routing number from a site you do not trust.',
    emptyBulk: 'Paste routing numbers above to validate them in bulk.',
    privacy: 'Privacy: validation, check-digit calculation, district decoding and the 3-7-1 working all run locally in your browser. Nothing you type is uploaded, stored or seen by anyone else.',
    seeAlso: 'More finance tools',
    siblings: [
      { href: '/tools/isbn-validator', label: 'ISBN Validator' },
      { href: '/tools/credit-card-validator', label: 'Credit Card Validator' },
      { href: '/tools/pay-stub-generator', label: 'Pay Stub Generator' },
      { href: '/tools/salary-paycheck-calculator', label: 'Salary Paycheck Calculator' },
    ],
  },
  es: {
    singleTitle: 'Validar un número de ruta',
    singleLabel: 'Número de ruta',
    singlePlaceholder: 'Escribe o pega un número de ruta de 9 dígitos...',
    valid: 'Bien formado',
    invalid: 'No válido',
    honestNote: 'Un aprobado significa solo que el número está bien formado. NO prueba que el número esté asignado a un banco real ni que exista una cuenta: aproximadamente 1 de cada 10 cadenas aleatorias de 9 dígitos pasa por suerte, porque cualquier dígito de control tiene una probabilidad de 1 entre 10 de coincidir. Esta herramienta nunca busca el nombre de un banco, porque no incluye un directorio de números de ruta. Nunca escribas un número de ruta real en un sitio en el que no confíes.',
    district: 'Primeros dos dígitos',
    districtNote: 'Los dos primeros dígitos nombran el distrito de la Reserva Federal, del 01 al 12, o el rango de ahorro del 21 al 32, el rango electrónico del 61 al 72, o el 80 para cheques de viajero. Cualquier otro valor es un rango no asignado, que se muestra como tal y nunca se juzga.',
    length: 'Longitud',
    digits: 'dígitos',
    digitsCount: '{n} dígitos',
    charsCount: '{n} caracteres escritos',
    abaTitle: 'Cómo funcionó la comprobación 3-7-1',
    abaIntro: 'El 1.er, 4.º y 7.º dígito se multiplican por 3, el 2.º, 5.º y 8.º por 7, y el 3.er, 6.º y 9.º por 1. La suma ponderada debe ser múltiplo de 10.',
    abaPos: 'Posición',
    abaDigit: 'Dígito',
    abaWeight: 'Peso',
    abaProduct: 'Dígito x peso',
    abaSum: 'Suma ponderada',
    abaRemainder: 'Resto al dividir entre 10',
    abaPass: 'Múltiplo de 10, así que pasa.',
    abaFail: 'No es múltiplo de 10, así que falla.',
    expectedCheck: 'El último dígito debería ser {expected}.',
    computeTitle: 'Calcular el dígito de control',
    computeLabel: 'Primeros 8 dígitos',
    computePlaceholder: 'Escribe los primeros 8 dígitos...',
    computeResult: 'El 9.º dígito es {digit}, así que el número de ruta completo es {full}.',
    computeEmpty: 'Escribe 8 dígitos arriba para calcular el 9.º dígito de control.',
    computeInvalid: 'Escribe exactamente 8 dígitos, solo números.',
    bulkTitle: 'Validación masiva',
    bulkLabel: 'Números de ruta, uno por línea (hasta 100)',
    bulkPlaceholder: '021000021\n091000019\n...',
    bulkCounts: '{valid} válidos · {invalid} inválidos · {total} en total',
    bulkLine: 'Línea',
    bulkNumber: 'Número',
    bulkVerdict: 'Veredicto',
    bulkDistrict: 'Primeros dos dígitos',
    bulkReason: 'Motivo',
    downloadCsv: 'Descargar .csv',
    sample: 'Ejemplo',
    sampleA: 'Ejemplo: 021000021',
    sampleB: 'Ejemplo: 091000019',
    sampleExample: 'Ejemplo trabajado: 123456780',
    sampleBulk: 'Ejemplo masivo (5 números)',
    swap: 'Mover a masiva',
    clear: 'Limpiar',
    copy: 'Copiar resultado',
    copied: '¡Copiado!',
    download: 'Descargar .txt',
    emptySingle: 'Escribe un número de ruta arriba para comprobarlo. Usa los ejemplos, nunca un número de ruta real de un sitio en el que no confíes.',
    emptyBulk: 'Pega números de ruta arriba para validarlos en masa.',
    privacy: 'Privacidad: la validación, el cálculo del dígito de control, la decodificación del distrito y el cálculo 3-7-1 corren localmente en tu navegador. Nada de lo que escribes se sube, se guarda ni lo ve nadie más.',
    seeAlso: 'Más herramientas de finanzas',
    siblings: [
      { href: '/es/tools/validador-de-isbn', label: 'Validador de ISBN' },
      { href: '/es/tools/validador-de-tarjeta-de-credito', label: 'Validador de Tarjeta de Crédito' },
      { href: '/es/tools/generador-de-recibo-de-pago', label: 'Generador de Recibo de Pago' },
      { href: '/es/tools/calculadora-de-salario', label: 'Calculadora de Salario' },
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
  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
  boxSizing: 'border-box',
};
const areaStyle = {
  width: '100%',
  minHeight: 110,
  padding: 12,
  borderRadius: 10,
  border: '1px solid #d1d5db',
  fontSize: '0.95rem',
  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
  boxSizing: 'border-box',
};
const tableStyle = { width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem', marginTop: 8 };
const thStyle = { textAlign: 'left', padding: '6px 8px', borderBottom: '2px solid #d1d5db', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' };
const tdStyle = { padding: '6px 8px', borderBottom: '1px solid #e5e7eb', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', verticalAlign: 'top' };

function reasonText(lang, result) {
  if (result.valid || !result.reason) return '';
  const tpl = (REASONS[lang] || REASONS.en)[result.reason] || result.reason;
  return tpl
    .replace('{sum}', result.aba ? String(result.aba.sum) : '')
    .replace('{expected}', result.expectedCheck ?? '');
}

function districtText(lang, prefix) {
  const labels = KIND_LABELS[lang] || KIND_LABELS.en;
  const tpl = labels[prefix.kind] || prefix.kind;
  return tpl
    .replace('{prefix}', prefix.prefix)
    .replace('{district}', prefix.district || '');
}

export default function RoutingNumberTool({ lang = 'en' }) {
  const t = STR[lang] || STR.en;
  const [input, setInput] = useState('');
  const [computeInput, setComputeInput] = useState('');
  const [bulk, setBulk] = useState('');
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => (input.trim() ? validateRouting(input) : null), [input]);
  const bulkResult = useMemo(() => (bulk.trim() ? validateBulk(bulk) : null), [bulk]);
  const digitCount = useMemo(() => input.replace(/[^0-9]/g, '').length, [input]);
  const computeDigits = useMemo(() => computeInput.replace(/[^0-9]/g, '').slice(0, 8), [computeInput]);
  const computedCheck = useMemo(
    () => (computeDigits.length === 8 ? computeCheckDigit(computeDigits) : null),
    [computeDigits],
  );
  const computeSteps = useMemo(
    () => (computedCheck !== null ? abaSteps(computeDigits + computedCheck) : null),
    [computeDigits, computedCheck],
  );

  const handleInput = (value) => {
    const digits = value.replace(/[^0-9]/g, '').slice(0, 9);
    setInput(digits);
  };

  const copySingle = async () => {
    if (!result) return;
    const lines = [
      result.cleaned || result.raw,
      (result.valid ? t.valid : t.invalid) + ' · ' + districtText(lang, result.prefix),
      result.valid
        ? t.district + ': ' + districtText(lang, result.prefix) + ' · ' + t.length + ': ' + result.digits + ' ' + t.digits + ' · ' + t.abaSum + ': ' + result.aba.sum
        : reasonText(lang, result),
    ].filter(Boolean);
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  const downloadSingle = () => {
    if (!result) return;
    const lines = [
      result.cleaned || result.raw,
      (result.valid ? t.valid : t.invalid) + ' · ' + districtText(lang, result.prefix),
      result.valid
        ? t.district + ': ' + districtText(lang, result.prefix) + ' · ' + t.length + ': ' + result.digits + ' ' + t.digits + ' · ' + t.abaSum + ': ' + result.aba.sum
        : reasonText(lang, result),
    ].filter(Boolean);
    const blob = new Blob([lines.join('\n') + '\n'], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'routing-number-validation-result.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadCsv = () => {
    if (!bulkResult) return;
    const rows = [['Number', t.bulkVerdict, t.bulkDistrict, t.bulkReason]];
    for (const r of bulkResult.results) {
      rows.push([r.line, r.valid ? t.valid : t.invalid, districtText(lang, r.prefix), r.valid ? '' : reasonText(lang, r)]);
    }
    const csv = rows.map((row) => row.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n');
    const blob = new Blob([csv + '\n'], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'routing-number-bulk-results.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <h2 style={{ fontSize: '1.15rem', margin: '0 0 8px' }}>{t.singleTitle}</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        <button type="button" onClick={() => setInput(SAMPLE_A)} style={btnStyle}>{t.sampleA}</button>
        <button type="button" onClick={() => setInput(SAMPLE_B)} style={btnStyle}>{t.sampleB}</button>
        <button type="button" onClick={() => setInput(SAMPLE_EXAMPLE)} style={btnStyle}>{t.sampleExample}</button>
        <button type="button" onClick={() => setBulk(SAMPLE_BULK)} style={btnStyle}>{t.sampleBulk}</button>
        <button
          type="button"
          onClick={() => { if (result) { setBulk((b) => (b.trim() ? b.trim() + '\n' : '') + result.cleaned); setInput(''); } }}
          disabled={!result}
          style={btnStyle}
        >
          {t.swap}
        </button>
        <button type="button" onClick={() => { setInput(''); setComputeInput(''); setBulk(''); }} style={btnStyle}>{t.clear}</button>
      </div>

      <label htmlFor="rn-input" style={labelStyle}>{t.singleLabel}</label>
      <input
        id="rn-input"
        value={input}
        onChange={(e) => handleInput(e.target.value)}
        placeholder={t.singlePlaceholder}
        inputMode="numeric"
        autoComplete="off"
        style={{ ...inputStyle, marginTop: 6 }}
      />
      <p style={{ color: '#6b7280', fontSize: '0.85rem', margin: '6px 0 0' }}>
        {t.digitsCount.replace('{n}', digitCount)} · {t.charsCount.replace('{n}', input.length)}
      </p>

      {result ? (
        <div style={{ marginTop: 16 }}>
          <p style={{ fontSize: '1.05rem', fontWeight: 700, margin: '0 0 8px', color: result.valid ? '#15803d' : '#b91c1c' }}>
            {result.valid ? '✓ ' + t.valid : '✗ ' + t.invalid}
          </p>
          {!result.valid && (
            <p style={{ fontSize: '0.95rem', color: '#374151', lineHeight: 1.7, margin: '0 0 8px' }}>{reasonText(lang, result)}</p>
          )}
          <dl style={{ fontSize: '0.95rem', lineHeight: 1.8, margin: '0 0 8px' }}>
            <div><dt style={{ display: 'inline', fontWeight: 600 }}>{t.district}: </dt><dd style={{ display: 'inline', margin: 0 }}>{districtText(lang, result.prefix)}</dd></div>
            <div><dt style={{ display: 'inline', fontWeight: 600 }}>{t.length}: </dt><dd style={{ display: 'inline', margin: 0, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>{result.digits} {t.digits}</dd></div>
          </dl>
          <p style={{ fontSize: '0.9rem', color: '#374151', lineHeight: 1.7, margin: '0 0 8px' }}>{t.districtNote}</p>
          <p style={{ fontSize: '0.9rem', color: '#374151', lineHeight: 1.7, margin: '0 0 12px', background: '#fef9c3', border: '1px solid #fde68a', borderRadius: 8, padding: '10px 12px' }}>
            {t.honestNote}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button type="button" onClick={copySingle} style={primaryBtnStyle}>{copied ? t.copied : t.copy}</button>
            <button type="button" onClick={downloadSingle} style={btnStyle}>{t.download}</button>
          </div>

          {result.aba && (
            <div style={{ marginTop: 24 }}>
              <h2 style={{ fontSize: '1.15rem', margin: '0 0 8px' }}>{t.abaTitle}</h2>
              <p style={{ fontSize: '0.95rem', color: '#374151', lineHeight: 1.7, margin: '0 0 12px' }}>{t.abaIntro}</p>
              <div style={{ overflowX: 'auto' }}>
                <table style={tableStyle}>
                  <thead>
                    <tr>
                      <th style={thStyle}>{t.abaPos}</th>
                      <th style={thStyle}>{t.abaDigit}</th>
                      <th style={thStyle}>{t.abaWeight}</th>
                      <th style={thStyle}>{t.abaProduct}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.aba.steps.map((s) => (
                      <tr key={s.position}>
                        <td style={tdStyle}>{s.position}</td>
                        <td style={tdStyle}>{s.digit}</td>
                        <td style={tdStyle}>{s.weight}</td>
                        <td style={tdStyle}>{s.product}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p style={{ fontSize: '0.95rem', marginTop: 12, lineHeight: 1.7 }}>
                {t.abaSum}: <strong style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>{result.aba.sum}</strong>
                {' · '}{t.abaRemainder}: <strong style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>{result.aba.sum % 10}</strong>
                {' · '}{result.aba.valid ? t.abaPass : t.abaFail}
              </p>
              {!result.valid && result.reason === 'check-digit-fail' && result.expectedCheck && (
                <p style={{ fontSize: '0.95rem', marginTop: 4 }}>{t.expectedCheck.replace('{expected}', result.expectedCheck)}</p>
              )}
            </div>
          )}
        </div>
      ) : (
        <p style={{ color: '#6b7280', fontSize: '0.9rem', marginTop: 12 }}>{t.emptySingle}</p>
      )}

      <div style={{ marginTop: 24 }}>
        <h2 style={{ fontSize: '1.15rem', margin: '0 0 8px' }}>{t.computeTitle}</h2>
        <label htmlFor="rn-compute" style={labelStyle}>{t.computeLabel}</label>
        <input
          id="rn-compute"
          value={computeInput}
          onChange={(e) => setComputeInput(e.target.value.replace(/[^0-9]/g, '').slice(0, 8))}
          placeholder={t.computePlaceholder}
          inputMode="numeric"
          autoComplete="off"
          style={{ ...inputStyle, marginTop: 6 }}
        />
        {computedCheck !== null && computeSteps ? (
          <div style={{ marginTop: 12 }}>
            <p style={{ fontSize: '1.05rem', fontWeight: 700, margin: '0 0 8px', color: '#15803d' }}>
              {t.computeResult.replace('{digit}', computedCheck).replace('{full}', computeDigits + computedCheck)}
            </p>
            <p style={{ fontSize: '0.95rem', marginTop: 4, lineHeight: 1.7 }}>
              {t.abaSum}: <strong style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>{computeSteps.sum}</strong>
              {' · '}{t.abaRemainder}: <strong style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>{computeSteps.sum % 10}</strong>
              {' · '}{t.abaPass}
            </p>
          </div>
        ) : (
          <p style={{ color: '#6b7280', fontSize: '0.9rem', marginTop: 12 }}>
            {computeDigits.length > 0 ? t.computeInvalid : t.computeEmpty}
          </p>
        )}
      </div>

      <div style={{ marginTop: 24 }}>
        <h2 style={{ fontSize: '1.15rem', margin: '0 0 8px' }}>{t.bulkTitle}</h2>
        <label htmlFor="rn-bulk" style={labelStyle}>{t.bulkLabel}</label>
        <textarea
          id="rn-bulk"
          value={bulk}
          onChange={(e) => setBulk(e.target.value)}
          placeholder={t.bulkPlaceholder}
          style={{ ...areaStyle, marginTop: 6 }}
        />
        {bulkResult ? (
          <div>
            <p style={{ color: '#374151', fontSize: '0.95rem', marginTop: 12 }}>
              {t.bulkCounts.replace('{valid}', bulkResult.valid).replace('{invalid}', bulkResult.invalid).replace('{total}', bulkResult.total)}
            </p>
            <div style={{ overflowX: 'auto' }}>
              <table style={tableStyle}>
                <thead>
                  <tr>
                    <th style={thStyle}>{t.bulkLine}</th>
                    <th style={thStyle}>{t.bulkNumber}</th>
                    <th style={thStyle}>{t.bulkVerdict}</th>
                    <th style={thStyle}>{t.bulkDistrict}</th>
                    <th style={thStyle}>{t.bulkReason}</th>
                  </tr>
                </thead>
                <tbody>
                  {bulkResult.results.map((r, i) => (
                    <tr key={i}>
                      <td style={tdStyle}>{i + 1}</td>
                      <td style={tdStyle}>{r.line}</td>
                      <td style={{ ...tdStyle, color: r.valid ? '#15803d' : '#b91c1c', fontWeight: 600 }}>{r.valid ? '✓ ' + t.valid : '✗ ' + t.invalid}</td>
                      <td style={tdStyle}>{districtText(lang, r.prefix)}</td>
                      <td style={tdStyle}>{r.valid ? '' : reasonText(lang, r)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
              <button type="button" onClick={downloadCsv} style={btnStyle}>{t.downloadCsv}</button>
            </div>
          </div>
        ) : (
          <p style={{ color: '#6b7280', fontSize: '0.9rem', marginTop: 12 }}>{t.emptyBulk}</p>
        )}
      </div>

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
