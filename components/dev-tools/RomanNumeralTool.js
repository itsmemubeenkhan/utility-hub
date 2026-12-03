'use client';
/* Roman Numeral Converter: two-way live conversion between 1-3999 and
   Roman numerals, with a symbol breakdown, strict validation that
   rejects non-canonical forms (IIII -> IV, VV -> X, IC -> XCIX) and
   suggests the standard form, a date mode that turns a day, month and
   year into a dotted Roman date (30/11/2026 -> XXX.XI.MMXXVI), a
   clickable 1 to 100 reference chart, and a batch mode that converts
   one value per line in either direction. 100% in your browser,
   nothing is uploaded. */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  toRoman,
  fromRoman,
  breakdown,
  toRomanDate,
  SAMPLE_NUMBERS,
} from '@/lib/roman-numerals-utils';

const STR = {
  en: {
    modeTitle: 'Convert numbers and Roman numerals',
    modeConvert: 'Convert',
    modeDate: 'Date mode',
    modeBatch: 'Batch mode',
    numberLabel: 'Number (1 to 3999)',
    romanLabel: 'Roman numeral',
    numberPlaceholder: 'Type a number, for example: 1994',
    romanPlaceholder: 'Type a numeral, for example: MCMXCIV',
    breakdownTitle: 'Symbol breakdown',
    equals: 'equals',
    empty: 'Type a number from 1 to 3999, or paste a Roman numeral, and the conversion appears here live. Try the sample: 1994 becomes MCMXCIV.',
    rangeError: 'Enter a whole number from 1 to 3999. Roman numerals have no zero and no symbol above M, so the range stops at 3999.',
    useSuggestion: 'Use {suggestion}',
    sample: 'Sample values',
    swap: 'Swap direction',
    clear: 'Clear',
    copyResult: 'Copy result',
    copied: 'Copied!',
    dateTitle: 'Turn a date into Roman numerals',
    dayLabel: 'Day',
    monthLabel: 'Month',
    yearLabel: 'Year (1 to 3999)',
    dateEmpty: 'Enter a day, month and year and the Roman date appears here. Try 30 / 11 / 2026 and you get XXX.XI.MMXXVI.',
    dateResult: 'Roman date',
    copyDate: 'Copy Roman date',
    batchLabel: 'One value per line',
    batchPlaceholder: '1994\nMCMXCIV\n2026\nXLII',
    batchEmpty: 'Paste one number or numeral per line above and the conversions appear here, one per line, in either direction.',
    batchCount: '{n} conversions',
    copyAll: 'Copy all results',
    downloadTxt: 'Download .txt',
    chartTitle: 'Roman numerals 1 to 100',
    chartHint: 'Click any row to load it into the converter.',
    chartNumber: 'Number',
    chartRoman: 'Roman numeral',
    note: 'Roman numerals have no zero and no symbol above M, so this tool covers 1 to 3999. IIII is flagged as non-standard on purpose: the standard form is IV, except on clock faces, where IIII is a centuries-old tradition.',
    privacy: 'Privacy: every conversion runs locally in your browser. Nothing you type is uploaded, stored or seen by anyone else.',
    seeAlso: 'More converters',
    siblings: [
      { href: '/tools/unix-timestamp-converter', label: 'Unix Timestamp Converter' },
      { href: '/tools/binary-to-text-converter', label: 'Binary to Text Converter' },
      { href: '/tools/case-converter', label: 'Case Converter' },
    ],
  },
  es: {
    modeTitle: 'Convierte números y numerales romanos',
    modeConvert: 'Convertir',
    modeDate: 'Modo fecha',
    modeBatch: 'Modo masivo',
    numberLabel: 'Número (1 a 3999)',
    romanLabel: 'Numeral romano',
    numberPlaceholder: 'Escribe un número, por ejemplo: 1994',
    romanPlaceholder: 'Escribe un numeral, por ejemplo: MCMXCIV',
    breakdownTitle: 'Desglose de símbolos',
    equals: 'es igual a',
    empty: 'Escribe un número del 1 al 3999, o pega un numeral romano, y la conversión aparece aquí en vivo. Prueba el ejemplo: 1994 se convierte en MCMXCIV.',
    rangeError: 'Escribe un número entero del 1 al 3999. Los números romanos no tienen cero ni símbolo por encima de M, así que el rango se detiene en 3999.',
    useSuggestion: 'Usar {suggestion}',
    sample: 'Valores de ejemplo',
    swap: 'Cambiar dirección',
    clear: 'Limpiar',
    copyResult: 'Copiar resultado',
    copied: '¡Copiado!',
    dateTitle: 'Convierte una fecha a números romanos',
    dayLabel: 'Día',
    monthLabel: 'Mes',
    yearLabel: 'Año (1 a 3999)',
    dateEmpty: 'Escribe un día, un mes y un año y la fecha romana aparece aquí. Prueba con 30 / 11 / 2026 y obtienes XXX.XI.MMXXVI.',
    dateResult: 'Fecha romana',
    copyDate: 'Copiar fecha romana',
    batchLabel: 'Un valor por línea',
    batchPlaceholder: '1994\nMCMXCIV\n2026\nXLII',
    batchEmpty: 'Pega un número o numeral por línea arriba y las conversiones aparecen aquí, una por línea, en cualquier dirección.',
    batchCount: '{n} conversiones',
    copyAll: 'Copiar todos los resultados',
    downloadTxt: 'Descargar .txt',
    chartTitle: 'Números romanos del 1 al 100',
    chartHint: 'Haz clic en cualquier fila para cargarla en el conversor.',
    chartNumber: 'Número',
    chartRoman: 'Numeral romano',
    note: 'Los números romanos no tienen cero ni símbolo por encima de M, así que esta herramienta cubre del 1 al 3999. IIII se marca como no estándar a propósito: la forma estándar es IV, excepto en las esferas de los relojes, donde IIII es una tradición de siglos.',
    privacy: 'Privacidad: cada conversión corre localmente en tu navegador. Nada de lo que escribes se sube, se guarda ni lo ve nadie más.',
    seeAlso: 'Más conversores',
    siblings: [
      { href: '/es/tools/convertidor-de-timestamp-unix', label: 'Convertidor de Timestamp Unix' },
      { href: '/es/tools/convertidor-de-binario-a-texto', label: 'Convertidor de Binario a Texto' },
      { href: '/es/tools/convertidor-de-mayusculas', label: 'Convertidor de Mayúsculas' },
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

export default function RomanNumeralTool({ lang = 'en' }) {
  const t = STR[lang] || STR.en;
  const [mode, setMode] = useState('convert');
  const [numText, setNumText] = useState('1994');
  const [romanText, setRomanText] = useState('MCMXCIV');
  const [convertError, setConvertError] = useState('');
  const [suggestion, setSuggestion] = useState('');
  const [day, setDay] = useState('30');
  const [month, setMonth] = useState('11');
  const [year, setYear] = useState('2026');
  const [batchText, setBatchText] = useState('');
  const [copied, setCopied] = useState('');

  const numValue = useMemo(() => {
    if (!numText.trim()) return null;
    const n = Number(numText.trim());
    return Number.isInteger(n) ? n : null;
  }, [numText]);

  const parts = useMemo(
    () => (numValue !== null && numValue >= 1 && numValue <= 3999 ? breakdown(numValue) : []),
    [numValue],
  );

  const dateResult = useMemo(
    () => (mode === 'date' ? toRomanDate(day, month, year) : null),
    [mode, day, month, year],
  );

  const batchRows = useMemo(() => {
    if (mode !== 'batch') return [];
    return batchText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        if (/^\d+$/.test(line)) {
          const n = Number(line);
          const roman = toRoman(n);
          return roman
            ? { input: line, output: roman, error: '' }
            : { input: line, output: '', error: t.rangeError };
        }
        const decoded = fromRoman(line);
        return decoded.value !== undefined
          ? { input: line, output: String(decoded.value), error: '' }
          : { input: line, output: '', error: decoded.error };
      });
  }, [mode, batchText, t.rangeError]);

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

  const onNumberChange = (value) => {
    setNumText(value);
    setSuggestion('');
    if (!value.trim()) {
      setRomanText('');
      setConvertError('');
      return;
    }
    const n = Number(value.trim());
    if (!Number.isInteger(n) || n < 1 || n > 3999) {
      setRomanText('');
      setConvertError(t.rangeError);
      return;
    }
    setRomanText(toRoman(n));
    setConvertError('');
  };

  const onRomanChange = (value) => {
    const upper = value.toUpperCase();
    setRomanText(upper);
    setSuggestion('');
    if (!upper.trim()) {
      setNumText('');
      setConvertError('');
      return;
    }
    const decoded = fromRoman(upper);
    if (decoded.value !== undefined) {
      setNumText(String(decoded.value));
      setConvertError('');
    } else {
      setNumText('');
      setConvertError(decoded.error);
      if (decoded.suggestion) setSuggestion(decoded.suggestion);
    }
  };

  const applySuggestion = () => {
    if (suggestion) onRomanChange(suggestion);
  };

  const loadSample = (n) => {
    setMode('convert');
    onNumberChange(String(n));
  };

  const swapDirection = () => {
    if (romanText && numText) {
      onRomanChange(romanText);
    }
  };

  const clearAll = () => {
    setNumText('');
    setRomanText('');
    setConvertError('');
    setSuggestion('');
    setBatchText('');
  };

  const chartRows = useMemo(() => {
    const rows = [];
    for (let n = 1; n <= 100; n += 1) rows.push({ n, roman: toRoman(n) });
    return rows;
  }, []);

  const resultText = romanText || (numValue !== null ? toRoman(numValue) : '');

  return (
    <div>
      <h2 style={{ fontSize: '1.15rem', margin: '0 0 8px' }}>{t.modeTitle}</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        <button type="button" onClick={() => setMode('convert')} style={mode === 'convert' ? primaryBtnStyle : btnStyle}>{t.modeConvert}</button>
        <button type="button" onClick={() => setMode('date')} style={mode === 'date' ? primaryBtnStyle : btnStyle}>{t.modeDate}</button>
        <button type="button" onClick={() => setMode('batch')} style={mode === 'batch' ? primaryBtnStyle : btnStyle}>{t.modeBatch}</button>
        <button type="button" onClick={swapDirection} style={btnStyle}>{t.swap}</button>
        <button type="button" onClick={clearAll} style={btnStyle}>{t.clear}</button>
      </div>

      {mode === 'convert' && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
            <div>
              <label htmlFor="rn-num" style={labelStyle}>{t.numberLabel}</label>
              <input
                id="rn-num"
                type="text"
                inputMode="numeric"
                value={numText}
                onChange={(e) => onNumberChange(e.target.value)}
                placeholder={t.numberPlaceholder}
                style={{ ...inputStyle, marginTop: 6 }}
              />
            </div>
            <div>
              <label htmlFor="rn-roman" style={labelStyle}>{t.romanLabel}</label>
              <input
                id="rn-roman"
                type="text"
                value={romanText}
                onChange={(e) => onRomanChange(e.target.value)}
                placeholder={t.romanPlaceholder}
                style={{ ...inputStyle, marginTop: 6, textTransform: 'uppercase' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12, alignItems: 'center' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{t.sample}:</span>
            {SAMPLE_NUMBERS.map((n) => (
              <button key={n} type="button" onClick={() => loadSample(n)} style={btnStyle}>{n}</button>
            ))}
          </div>

          {convertError ? (
            <div style={{ marginTop: 16 }}>
              <p style={errorStyle}>{convertError}</p>
              {suggestion && (
                <button type="button" onClick={applySuggestion} style={{ ...primaryBtnStyle, marginTop: 8 }}>
                  {fill(t.useSuggestion, { suggestion })}
                </button>
              )}
            </div>
          ) : resultText ? (
            <div style={{ marginTop: 16 }}>
              <p style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0 0 8px', wordBreak: 'break-all', color: '#1d4ed8' }}>
                {numText && romanText ? `${numText} = ${romanText}` : resultText}
              </p>
              {parts.length > 0 && (
                <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: '10px 12px' }}>
                  <p style={{ fontWeight: 700, margin: '0 0 6px' }}>{t.breakdownTitle}</p>
                  <p style={{ fontSize: '0.95rem', margin: 0 }}>
                    {parts.map((p, i) => (
                      <span key={i}>
                        {i > 0 ? ' + ' : ''}
                        <strong>{p.symbol}</strong> ({p.value})
                      </span>
                    ))}
                    {' = '}
                    <strong>{numValue}</strong>
                  </p>
                </div>
              )}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => copyText(romanText || resultText, 'result')} style={primaryBtnStyle}>{copied === 'result' ? t.copied : t.copyResult}</button>
              </div>
            </div>
          ) : (
            <p style={{ color: '#6b7280', fontSize: '0.9rem', marginTop: 16 }}>{t.empty}</p>
          )}
        </div>
      )}

      {mode === 'date' && (
        <div>
          <h3 style={{ fontSize: '1rem', margin: '0 0 8px' }}>{t.dateTitle}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 12 }}>
            <div>
              <label htmlFor="rn-day" style={labelStyle}>{t.dayLabel}</label>
              <input id="rn-day" type="number" min="1" max="31" value={day} onChange={(e) => setDay(e.target.value)} style={{ ...inputStyle, marginTop: 6 }} />
            </div>
            <div>
              <label htmlFor="rn-month" style={labelStyle}>{t.monthLabel}</label>
              <input id="rn-month" type="number" min="1" max="12" value={month} onChange={(e) => setMonth(e.target.value)} style={{ ...inputStyle, marginTop: 6 }} />
            </div>
            <div>
              <label htmlFor="rn-year" style={labelStyle}>{t.yearLabel}</label>
              <input id="rn-year" type="number" min="1" max="3999" value={year} onChange={(e) => setYear(e.target.value)} style={{ ...inputStyle, marginTop: 6 }} />
            </div>
          </div>
          {dateResult && dateResult.roman ? (
            <div style={{ marginTop: 16 }}>
              <p style={{ fontSize: '0.95rem', fontWeight: 600, margin: '0 0 4px' }}>{t.dateResult}</p>
              <p style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0 0 8px', wordBreak: 'break-all', color: '#1d4ed8' }}>{dateResult.roman}</p>
              <button type="button" onClick={() => copyText(dateResult.roman, 'date')} style={primaryBtnStyle}>{copied === 'date' ? t.copied : t.copyDate}</button>
            </div>
          ) : dateResult && dateResult.error ? (
            <p style={errorStyle}>{dateResult.error}</p>
          ) : (
            <p style={{ color: '#6b7280', fontSize: '0.9rem', marginTop: 16 }}>{t.dateEmpty}</p>
          )}
        </div>
      )}

      {mode === 'batch' && (
        <div>
          <label htmlFor="rn-batch" style={labelStyle}>{t.batchLabel}</label>
          <textarea
            id="rn-batch"
            rows={6}
            value={batchText}
            onChange={(e) => setBatchText(e.target.value)}
            placeholder={t.batchPlaceholder}
            style={{ ...inputStyle, marginTop: 6, fontFamily: 'inherit', resize: 'vertical' }}
          />
          {batchRows.length ? (
            <div style={{ marginTop: 16 }}>
              <p style={{ fontSize: '0.95rem', fontWeight: 700, margin: '0 0 4px' }}>
                {fill(t.batchCount, { n: batchRows.length })}
              </p>
              <div style={{ overflowX: 'auto' }}>
                <table style={tableStyle}>
                  <thead>
                    <tr>
                      <th style={thStyle}>Input</th>
                      <th style={thStyle}>Result</th>
                    </tr>
                  </thead>
                  <tbody>
                    {batchRows.map((row, i) => (
                      <tr key={i}>
                        <td style={tdStyle}>{row.input}</td>
                        <td style={tdStyle}>
                          {row.output ? <strong>{row.output}</strong> : <span style={{ color: '#b91c1c' }}>{row.error}</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button
                  type="button"
                  onClick={() => copyText(batchRows.map((r) => (r.output ? `${r.input} = ${r.output}` : `${r.input}: ${r.error}`)).join('\n'), 'batch')}
                  style={primaryBtnStyle}
                >
                  {copied === 'batch' ? t.copied : t.copyAll}
                </button>
                <button
                  type="button"
                  onClick={() => downloadFile('roman-numerals.txt', batchRows.map((r) => (r.output ? `${r.input} = ${r.output}` : `${r.input}: ${r.error}`)).join('\n') + '\n', 'text/plain;charset=utf-8')}
                  style={btnStyle}
                >
                  {t.downloadTxt}
                </button>
              </div>
            </div>
          ) : (
            <p style={{ color: '#6b7280', fontSize: '0.9rem', marginTop: 16 }}>{t.batchEmpty}</p>
          )}
        </div>
      )}

      <div style={{ marginTop: 20 }}>
        <p style={{ fontWeight: 700, margin: '0 0 4px' }}>{t.chartTitle}</p>
        <p style={{ color: '#6b7280', fontSize: '0.85rem', margin: '0 0 4px' }}>{t.chartHint}</p>
        <div style={{ overflowX: 'auto', maxHeight: 320, overflowY: 'auto' }}>
          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={thStyle}>{t.chartNumber}</th>
                <th style={thStyle}>{t.chartRoman}</th>
              </tr>
            </thead>
            <tbody>
              {chartRows.map((row) => (
                <tr key={row.n} onClick={() => loadSample(row.n)} style={{ cursor: 'pointer' }}>
                  <td style={tdStyle}>{row.n}</td>
                  <td style={tdStyle}><strong>{row.roman}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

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
