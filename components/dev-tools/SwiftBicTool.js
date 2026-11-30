'use client';
/* SWIFT/BIC Code Validator: check one 8- or 11-character BIC
   against the ISO 9362 structure, decode the bank code, country
   code (with country name from ISO 3166-1), location code and branch
   code, flag test BICs and passive participants, and validate a
   bulk list. A pass means "correctly formed" only: a BIC has NO
   check digit, so a mistyped letter can still pass, and a pass does
   NOT prove the bank exists, is registered with SWIFT, or is
   active. Confirming registration needs the official SWIFT BIC
   directory at swift.com. This tool ships NO bank-name directory:
   country names only. 100% in your browser, nothing is uploaded. */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  validateBic,
  validateBulk,
  SAMPLE_A,
  SAMPLE_B,
  SAMPLE_C,
  SAMPLE_BULK,
} from '@/lib/swift-bic-utils';

const REASONS = {
  en: {
    empty: 'Empty input.',
    'illegal-character': 'Illegal character "{char}" at position {position}: only letters, digits, spaces and hyphens are allowed.',
    'too-short': 'Too short: a BIC has 8 or 11 characters.',
    'too-long': 'Too long: a BIC has 8 or 11 characters.',
    'invalid-length': 'Wrong length: a BIC has 8 or 11 characters, never {length}.',
    'bad-bank-code': 'Bank code problem: character "{char}" at position {position} is not a letter. The first 4 characters must be letters A to Z.',
    'bad-country-code': 'Country code problem: character "{char}" at position {position} is not a letter. Characters 5 and 6 must be letters A to Z.',
    'unknown-country': 'Unknown country code: no ISO 3166-1 country uses this code.',
    'bad-location-code': 'Location code problem: character "{char}" at position {position} is not a letter or digit. Characters 7 and 8 must be letters or digits.',
    'bad-branch-code': 'Branch code problem: character "{char}" at position {position} is not a letter or digit. Characters 9 to 11 must be letters or digits.',
  },
  es: {
    empty: 'Entrada vacía.',
    'illegal-character': 'Carácter ilegal "{char}" en la posición {position}: solo se permiten letras, dígitos, espacios y guiones.',
    'too-short': 'Demasiado corto: un BIC tiene 8 u 11 caracteres.',
    'too-long': 'Demasiado largo: un BIC tiene 8 u 11 caracteres.',
    'invalid-length': 'Longitud incorrecta: un BIC tiene 8 u 11 caracteres, nunca {length}.',
    'bad-bank-code': 'Problema en el código de banco: el carácter "{char}" en la posición {position} no es una letra. Los primeros 4 caracteres deben ser letras de la A a la Z.',
    'bad-country-code': 'Problema en el código de país: el carácter "{char}" en la posición {position} no es una letra. Los caracteres 5 y 6 deben ser letras de la A a la Z.',
    'unknown-country': 'Código de país desconocido: ningún país ISO 3166-1 usa este código.',
    'bad-location-code': 'Problema en el código de ubicación: el carácter "{char}" en la posición {position} no es una letra o dígito. Los caracteres 7 y 8 deben ser letras o dígitos.',
    'bad-branch-code': 'Problema en el código de sucursal: el carácter "{char}" en la posición {position} no es una letra o dígito. Los caracteres 9 a 11 deben ser letras o dígitos.',
  },
};

const LOCATION_LABELS = {
  en: {
    test: 'Test BIC: the second location character is 0, so this code is for testing only, never for live payments.',
    passive: 'Passive SWIFT participant: the second location character is 1, so this institution receives through SWIFT but does not send.',
    live: 'Live, active participant: the second location character is neither 0 nor 1.',
  },
  es: {
    test: 'BIC de prueba: el segundo carácter de ubicación es 0, así que este código es solo para pruebas, nunca para pagos reales.',
    passive: 'Participante pasivo de SWIFT: el segundo carácter de ubicación es 1, así que esta institución recibe por SWIFT pero no envía.',
    live: 'Participante activo: el segundo carácter de ubicación no es ni 0 ni 1.',
  },
};

const STR = {
  en: {
    singleTitle: 'Validate one SWIFT/BIC code',
    singleLabel: 'SWIFT/BIC code',
    singlePlaceholder: 'Type or paste a SWIFT/BIC code...',
    valid: 'Correctly formed',
    invalid: 'Not valid',
    honestNote: 'A pass means the code is correctly formed only. It does NOT prove the bank exists, is registered with SWIFT, or is active, and a BIC has no check digit, so a mistyped letter can still pass. Confirming a BIC needs the official SWIFT BIC directory at swift.com. This tool never looks up a bank name, because it ships no bank directory: it maps country codes to country names only. Never type a real BIC into a site you do not trust.',
    breakdownTitle: 'What each part means',
    bankCode: 'Bank code (characters 1-4)',
    countryCode: 'Country code (characters 5-6)',
    locationCode: 'Location code (characters 7-8)',
    branchCode: 'Branch code (characters 9-11)',
    noBranch: 'No branch code: this 8-character form is the primary office.',
    length: 'Length',
    chars: 'characters',
    charsCount: '{n} characters typed',
    bulkTitle: 'Bulk validation',
    bulkLabel: 'SWIFT/BIC codes, one per line (up to 100)',
    bulkPlaceholder: 'DEUTDEFF500\nCHASUS33XXX\n...',
    bulkCounts: '{valid} valid · {invalid} invalid · {total} total',
    bulkLine: 'Line',
    bulkCode: 'Code',
    bulkVerdict: 'Verdict',
    bulkCountry: 'Country',
    bulkReason: 'Reason',
    downloadCsv: 'Download .csv',
    sample: 'Sample',
    sampleA: 'Sample: DEUTDEFF500',
    sampleB: 'Sample: CHASUS33XXX',
    sampleC: 'Sample: DEUTDEFF',
    sampleBulk: 'Bulk sample (5 codes)',
    swap: 'Move to bulk',
    clear: 'Clear',
    copy: 'Copy result',
    copied: 'Copied!',
    download: 'Download .txt',
    emptySingle: 'Type a SWIFT/BIC code above to check it. Use the samples, never a real code from a site you do not trust.',
    emptyBulk: 'Paste SWIFT/BIC codes above to validate them in bulk.',
    privacy: 'Privacy: validation, country lookup and field decoding all run locally in your browser. Nothing you type is uploaded, stored or seen by anyone else.',
    seeAlso: 'More finance tools',
    siblings: [
      { href: '/tools/routing-number-validator', label: 'ABA Routing Number Validator' },
      { href: '/tools/credit-card-validator', label: 'Credit Card Validator' },
      { href: '/tools/isbn-validator', label: 'ISBN Validator' },
      { href: '/tools/pay-stub-generator', label: 'Pay Stub Generator' },
    ],
  },
  es: {
    singleTitle: 'Validar un código SWIFT/BIC',
    singleLabel: 'Código SWIFT/BIC',
    singlePlaceholder: 'Escribe o pega un código SWIFT/BIC...',
    valid: 'Bien formado',
    invalid: 'No válido',
    honestNote: 'Un aprobado significa solo que el código está bien formado. NO prueba que el banco exista, esté registrado en SWIFT, o esté activo, y un BIC no tiene dígito de control, así que una letra mal escrita puede pasar. Confirmar un BIC necesita el directorio oficial de BIC de SWIFT en swift.com. Esta herramienta nunca busca el nombre de un banco, porque no incluye un directorio de bancos: solo relaciona códigos de país con nombres de país. Nunca escribas un BIC real en un sitio en el que no confíes.',
    breakdownTitle: 'Qué significa cada parte',
    bankCode: 'Código de banco (caracteres 1-4)',
    countryCode: 'Código de país (caracteres 5-6)',
    locationCode: 'Código de ubicación (caracteres 7-8)',
    branchCode: 'Código de sucursal (caracteres 9-11)',
    noBranch: 'Sin código de sucursal: esta forma de 8 caracteres es la oficina principal.',
    length: 'Longitud',
    chars: 'caracteres',
    charsCount: '{n} caracteres escritos',
    bulkTitle: 'Validación masiva',
    bulkLabel: 'Códigos SWIFT/BIC, uno por línea (hasta 100)',
    bulkPlaceholder: 'DEUTDEFF500\nCHASUS33XXX\n...',
    bulkCounts: '{valid} válidos · {invalid} inválidos · {total} en total',
    bulkLine: 'Línea',
    bulkCode: 'Código',
    bulkVerdict: 'Veredicto',
    bulkCountry: 'País',
    bulkReason: 'Motivo',
    downloadCsv: 'Descargar .csv',
    sample: 'Ejemplo',
    sampleA: 'Ejemplo: DEUTDEFF500',
    sampleB: 'Ejemplo: CHASUS33XXX',
    sampleC: 'Ejemplo: DEUTDEFF',
    sampleBulk: 'Ejemplo masivo (5 códigos)',
    swap: 'Mover a masiva',
    clear: 'Limpiar',
    copy: 'Copiar resultado',
    copied: '¡Copiado!',
    download: 'Descargar .txt',
    emptySingle: 'Escribe un código SWIFT/BIC arriba para comprobarlo. Usa los ejemplos, nunca un código real de un sitio en el que no confíes.',
    emptyBulk: 'Pega códigos SWIFT/BIC arriba para validarlos en masa.',
    privacy: 'Privacidad: la validación, la búsqueda de país y la decodificación de campos corren localmente en tu navegador. Nada de lo que escribes se sube, se guarda ni lo ve nadie más.',
    seeAlso: 'Más herramientas de finanzas',
    siblings: [
      { href: '/es/tools/validador-de-numero-de-ruta', label: 'Validador de Número de Ruta' },
      { href: '/es/tools/validador-de-tarjeta-de-credito', label: 'Validador de Tarjeta de Crédito' },
      { href: '/es/tools/validador-de-isbn', label: 'Validador de ISBN' },
      { href: '/es/tools/generador-de-recibo-de-pago', label: 'Generador de Recibo de Pago' },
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
    .replace('{char}', result.offending ? result.offending.char : '')
    .replace('{position}', result.offending ? String(result.offending.position) : '')
    .replace('{length}', String(result.length));
}

function locationText(lang, location) {
  if (!location || !location.kind) return '';
  const labels = LOCATION_LABELS[lang] || LOCATION_LABELS.en;
  return labels[location.kind] || location.label;
}

export default function SwiftBicTool({ lang = 'en' }) {
  const t = STR[lang] || STR.en;
  const [input, setInput] = useState('');
  const [bulk, setBulk] = useState('');
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => (input.trim() ? validateBic(input) : null), [input]);
  const bulkResult = useMemo(() => (bulk.trim() ? validateBulk(bulk) : null), [bulk]);

  const handleInput = (value) => {
    setInput(value.replace(/[^A-Za-z0-9\s-]/g, '').toUpperCase().slice(0, 14));
  };

  const copySingle = async () => {
    if (!result) return;
    const lines = [
      result.cleaned || result.raw,
      result.valid ? t.valid : t.invalid,
      result.valid
        ? t.bankCode + ': ' + result.bankCode + ' · ' + t.countryCode + ': ' + result.countryCode + ' (' + result.countryName + ') · ' + t.locationCode + ': ' + result.location.code + ' · ' + t.branchCode + ': ' + (result.branch.code || 'XXX')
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
      result.valid ? t.valid : t.invalid,
      result.valid
        ? t.bankCode + ': ' + result.bankCode + ' · ' + t.countryCode + ': ' + result.countryCode + ' (' + result.countryName + ') · ' + t.locationCode + ': ' + result.location.code + ' · ' + t.branchCode + ': ' + (result.branch.code || 'XXX')
        : reasonText(lang, result),
    ].filter(Boolean);
    const blob = new Blob([lines.join('\n') + '\n'], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'swift-bic-validation-result.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadCsv = () => {
    if (!bulkResult) return;
    const rows = [['Code', t.bulkVerdict, t.bulkCountry, t.bulkReason]];
    for (const r of bulkResult.results) {
      rows.push([r.line, r.valid ? t.valid : t.invalid, r.valid ? r.countryName : '', r.valid ? '' : reasonText(lang, r)]);
    }
    const csv = rows.map((row) => row.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n');
    const blob = new Blob([csv + '\n'], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'swift-bic-bulk-results.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <h2 style={{ fontSize: '1.15rem', margin: '0 0 8px' }}>{t.singleTitle}</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        <button type="button" onClick={() => setInput(SAMPLE_A)} style={btnStyle}>{t.sampleA}</button>
        <button type="button" onClick={() => setInput(SAMPLE_B)} style={btnStyle}>{t.sampleB}</button>
        <button type="button" onClick={() => setInput(SAMPLE_C)} style={btnStyle}>{t.sampleC}</button>
        <button type="button" onClick={() => setBulk(SAMPLE_BULK)} style={btnStyle}>{t.sampleBulk}</button>
        <button
          type="button"
          onClick={() => { if (result) { setBulk((b) => (b.trim() ? b.trim() + '\n' : '') + result.cleaned); setInput(''); } }}
          disabled={!result}
          style={btnStyle}
        >
          {t.swap}
        </button>
        <button type="button" onClick={() => { setInput(''); setBulk(''); }} style={btnStyle}>{t.clear}</button>
      </div>

      <label htmlFor="bic-input" style={labelStyle}>{t.singleLabel}</label>
      <input
        id="bic-input"
        value={input}
        onChange={(e) => handleInput(e.target.value)}
        placeholder={t.singlePlaceholder}
        autoComplete="off"
        style={{ ...inputStyle, marginTop: 6 }}
      />
      <p style={{ color: '#6b7280', fontSize: '0.85rem', margin: '6px 0 0' }}>
        {result ? result.length + ' ' + t.chars : t.charsCount.replace('{n}', input.length)}
      </p>

      {result ? (
        <div style={{ marginTop: 16 }}>
          <p style={{ fontSize: '1.05rem', fontWeight: 700, margin: '0 0 8px', color: result.valid ? '#15803d' : '#b91c1c' }}>
            {result.valid ? '✓ ' + t.valid : '✗ ' + t.invalid}
          </p>
          {!result.valid && (
            <p style={{ fontSize: '0.95rem', color: '#374151', lineHeight: 1.7, margin: '0 0 8px' }}>{reasonText(lang, result)}</p>
          )}
          {result.valid && (
            <div style={{ marginTop: 8 }}>
              <h3 style={{ fontSize: '1.05rem', margin: '0 0 8px' }}>{t.breakdownTitle}</h3>
              <div style={{ overflowX: 'auto' }}>
                <table style={tableStyle}>
                  <tbody>
                    <tr>
                      <td style={tdStyle}>{t.bankCode}</td>
                      <td style={tdStyle}><strong>{result.bankCode}</strong></td>
                    </tr>
                    <tr>
                      <td style={tdStyle}>{t.countryCode}</td>
                      <td style={tdStyle}><strong>{result.countryCode}</strong> ({result.countryName})</td>
                    </tr>
                    <tr>
                      <td style={tdStyle}>{t.locationCode}</td>
                      <td style={tdStyle}><strong>{result.location.code}</strong> ({locationText(lang, result.location)})</td>
                    </tr>
                    <tr>
                      <td style={tdStyle}>{t.branchCode}</td>
                      <td style={tdStyle}>{result.branch.code ? (<span><strong>{result.branch.code}</strong> ({result.branch.label})</span>) : t.noBranch}</td>
                    </tr>
                    <tr>
                      <td style={tdStyle}>{t.length}</td>
                      <td style={tdStyle}>{result.length} {t.chars}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
          <p style={{ fontSize: '0.9rem', color: '#374151', lineHeight: 1.7, margin: '16px 0 12px', background: '#fef9c3', border: '1px solid #fde68a', borderRadius: 8, padding: '10px 12px' }}>
            {t.honestNote}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button type="button" onClick={copySingle} style={primaryBtnStyle}>{copied ? t.copied : t.copy}</button>
            <button type="button" onClick={downloadSingle} style={btnStyle}>{t.download}</button>
          </div>
        </div>
      ) : (
        <p style={{ color: '#6b7280', fontSize: '0.9rem', marginTop: 12 }}>{t.emptySingle}</p>
      )}

      <div style={{ marginTop: 24 }}>
        <h2 style={{ fontSize: '1.15rem', margin: '0 0 8px' }}>{t.bulkTitle}</h2>
        <label htmlFor="bic-bulk" style={labelStyle}>{t.bulkLabel}</label>
        <textarea
          id="bic-bulk"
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
                    <th style={thStyle}>{t.bulkCode}</th>
                    <th style={thStyle}>{t.bulkVerdict}</th>
                    <th style={thStyle}>{t.bulkCountry}</th>
                    <th style={thStyle}>{t.bulkReason}</th>
                  </tr>
                </thead>
                <tbody>
                  {bulkResult.results.map((r, i) => (
                    <tr key={i}>
                      <td style={tdStyle}>{i + 1}</td>
                      <td style={tdStyle}>{r.line}</td>
                      <td style={{ ...tdStyle, color: r.valid ? '#15803d' : '#b91c1c', fontWeight: 600 }}>{r.valid ? '✓ ' + t.valid : '✗ ' + t.invalid}</td>
                      <td style={tdStyle}>{r.valid ? r.countryName : ''}</td>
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
