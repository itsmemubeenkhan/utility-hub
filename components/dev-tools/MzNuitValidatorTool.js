'use client';
/* Mozambique NUIT Validator: check the 9-digit Numero Unico de
   Identificacao Tributaria issued by the Autoridade Tributaria
   (AT): taxpayer-type digit (1 pessoas singulares, individuals;
   4 pessoas colectivas, collective entities), 7-digit serial
   and check digit. The AT does not publish the check-digit
   algorithm; the rule used here (weights 8, 9, 4, 5, 6, 7, 8, 9,
   sum modulo 11, remainder mapped through "01234567891") was
   reverse-engineered from issued numbers and the AT lookup, so
   a checksum failure most likely means a typing error and the
   AT record is authoritative. Other first digits warn as an
   unknown or unusual type. The BI national ID (12 digits plus a
   letter), the NUEL legal-entity registry number and the NUIB
   bank identity number (15 characters) are different numbers.
   A pass proves internal consistency only, never that the NUIT
   was issued, is registered or active, or belongs to the
   presenter. Samples are generated with a correct checksum and
   are illustrative. Bulk mode checks up to 100 numbers with
   .csv download. 100% in your browser, nothing uploaded. */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  validateMzNuit,
  bulkValidateMzNuit,
  MZ_FORMATS,
  SAMPLE_MZ_NUMBERS,
} from '@/lib/mz-nuit-utils';

const STR = {
  en: {
    modeTitle: 'Validate a Mozambique NUIT',
    modeValidate: 'Validate',
    modeBulk: 'Bulk mode',
    label: 'NUIT (9 digits: type digit, 7-digit serial, check digit)',
    placeholder: 'Paste a number, for example: 135792462',
    sample: 'Sample numbers (generated with a correct checksum, illustrative only)',
    sampleKinds: { individual: 'Individual', collective: 'Collective entity', remainderTen: 'Remainder 10 case', unknownType: 'Unknown type digit', badChecksum: 'Bad checksum', biLike: 'BI shape' },
    clear: 'Clear',
    copyNumber: 'Copy number',
    downloadTxt: 'Download .txt',
    copied: 'Copied!',
    empty: 'Paste a NUIT and the verdict appears here live, with the taxpayer type and checksum decoded. Try the illustrative example: 135792462.',
    validTitle: 'Valid NUIT format and checksum',
    warningTitle: 'Warning: check this number',
    invalidTitle: 'Invalid NUIT',
    validLine: 'This number is 9 digits with a documented taxpayer type and its check digit matches the reverse-engineered rule. That proves internal consistency only, not that it was issued, that it is registered or active, or that it belongs to the presenter; the AT record is authoritative.',
    breakdownTitle: 'Number breakdown',
    formatted: 'Grouped form',
    canonical: 'Canonical form',
    compact: 'Compact form (no separators)',
    kind: 'Number type',
    typeDigit: 'Taxpayer-type digit',
    holderType: 'Holder type',
    serial: 'Serial (7 digits)',
    digitCount: 'Digit count',
    checkDigit: 'Check digit',
    expectedCheckDigit: 'Expected check digit',
    checksum: 'Checksum',
    checksumPass: 'Passes (reverse-engineered rule)',
    checksumFail: 'Fails (likely a typing error)',
    structureHint: 'Structure: 9 digits made of a taxpayer-type digit, a 7-digit serial and a check digit. Type 1 is pessoas singulares (individuals) and type 4 is pessoas colectivas (collective entities); other first digits are undocumented here and warn. The check digit uses weights 8, 9, 4, 5, 6, 7, 8, 9 on the first 8 digits, sum modulo 11, remainder mapped through "01234567891" so remainder 10 is written as 1. The AT does not publish the algorithm; it was reverse-engineered from issued numbers and the AT lookup.',
    referenceTitle: 'Format reference',
    colCode: 'Format',
    colMeaning: 'Meaning',
    referenceNote: 'Worked example: the illustrative 102938471 has first 8 digits 10293847; weighted by 8, 9, 4, 5, 6, 7, 8, 9 the sum is 230, and 230 modulo 11 is 10, which the mapping writes as check digit 1. The illustrative 135792463 fails because the expected check digit for 13579246 is 2, and 123456789012A is the BI shape (12 digits plus a letter), not a NUIT.',
    bulkLabel: 'One Mozambique number per line (up to 100)',
    bulkPlaceholder: '135792462\n424681350\n102938471\n123456789012A',
    bulkEmpty: 'Paste one Mozambique number per line above and the verdicts appear here, one per line, with the canonical form and type.',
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
    note: 'Honest limits: a pass proves the 9 digits are internally consistent, never that the NUIT was issued, that it is registered or active, or that it belongs to the person presenting it. The AT does not publish the check-digit algorithm, so the AT record is authoritative. Do not confuse the NUIT with the BI national ID number (12 digits plus a letter), the NUEL legal-entity registry number or the NUIB bank identity number (15 characters). NUIT registration is free. A NUIT is personal or business data, so only check numbers you are entitled to handle.',
    privacy: 'Privacy: every check runs locally in your browser. Nothing you type is uploaded, stored or seen by anyone else.',
    seeAlso: 'More validators',
    siblings: [
      { href: '/tools/botswana-tin-validator', label: 'Botswana BURS TIN Validator' },
      { href: '/tools/rwanda-tin-validator', label: 'Rwanda RRA TIN Validator' },
      { href: '/tools/zimbabwe-tin-validator', label: 'Zimbabwe ZIMRA TIN Validator' },
      { href: '/tools/nigeria-tin-validator', label: 'Nigeria TIN / Tax ID Validator' },
      { href: '/tools/south-africa-tax-number-validator', label: 'South Africa SARS Tax Number Validator' },
      { href: '/tools/kenya-kra-pin-validator', label: 'Kenya KRA PIN Validator' },
      { href: '/tools/ghana-card-pin-validator', label: 'Ghana Card PIN Validator' },
      { href: '/tools/guatemala-nit-validator', label: 'Guatemala NIT Validator' },
      { href: '/tools/routing-number-validator', label: 'Routing Number Validator' },
      { href: '/tools/swift-bic-code-validator', label: 'SWIFT BIC Code Validator' },
    ],
  },
  es: {
    modeTitle: 'Valida un NUIT de Mozambique',
    modeValidate: 'Validar',
    modeBulk: 'Modo masivo',
    label: 'NUIT (9 dígitos: dígito de tipo, serial de 7 dígitos, dígito de control)',
    placeholder: 'Pega un número, por ejemplo: 135792462',
    sample: 'Números de ejemplo (generados con dígito de control correcto, solo ilustrativos)',
    sampleKinds: { individual: 'Persona individual', collective: 'Entidad colectiva', remainderTen: 'Caso resto 10', unknownType: 'Dígito de tipo desconocido', badChecksum: 'Dígito de control malo', biLike: 'Forma BI' },
    clear: 'Limpiar',
    copyNumber: 'Copiar número',
    downloadTxt: 'Descargar .txt',
    copied: '¡Copiado!',
    empty: 'Pega un NUIT y el veredicto aparece aquí en vivo, con el tipo de contribuyente y el dígito de control decodificados. Prueba el ejemplo ilustrativo: 135792462.',
    validTitle: 'Formato y dígito de control de NUIT válidos',
    warningTitle: 'Advertencia: revisa este número',
    invalidTitle: 'NUIT inválido',
    validLine: 'Este número tiene 9 dígitos con un tipo de contribuyente documentado y su dígito de control coincide con la regla deducida por ingeniería inversa. Eso prueba solo consistencia interna, no que haya sido emitido, que esté registrado o activo, o que pertenezca a quien lo presenta; el registro de la AT es la autoridad.',
    breakdownTitle: 'Desglose del número',
    formatted: 'Forma agrupada',
    canonical: 'Forma canónica',
    compact: 'Forma compacta (sin separadores)',
    kind: 'Tipo de número',
    typeDigit: 'Dígito de tipo de contribuyente',
    holderType: 'Tipo de titular',
    serial: 'Serial (7 dígitos)',
    digitCount: 'Cantidad de dígitos',
    checkDigit: 'Dígito de control',
    expectedCheckDigit: 'Dígito de control esperado',
    checksum: 'Dígito de control (checksum)',
    checksumPass: 'Pasa (regla por ingeniería inversa)',
    checksumFail: 'Falla (probable error de tecleo)',
    structureHint: 'Estructura: 9 dígitos formados por un dígito de tipo de contribuyente, un serial de 7 dígitos y un dígito de control. El tipo 1 es pessoas singulares (personas individuales) y el tipo 4 es pessoas colectivas (entidades colectivas); otros primeros dígitos no están documentados aquí y advierten. El dígito de control usa pesos 8, 9, 4, 5, 6, 7, 8, 9 sobre los primeros 8 dígitos, suma módulo 11, resto mapeado con "01234567891" así que un resto de 10 se escribe como 1. La AT no publica el algoritmo; fue deducido por ingeniería inversa de números emitidos y de la consulta de la AT.',
    referenceTitle: 'Referencia de formato',
    colCode: 'Formato',
    colMeaning: 'Significado',
    referenceNote: 'Ejemplo calculado: el ilustrativo 102938471 tiene primeros 8 dígitos 10293847; con pesos 8, 9, 4, 5, 6, 7, 8, 9 la suma es 230, y 230 módulo 11 es 10, que el mapeo escribe como dígito de control 1. El ilustrativo 135792463 falla porque el dígito de control esperado para 13579246 es 2, y 123456789012A es la forma BI (12 dígitos más una letra), no un NUIT.',
    bulkLabel: 'Un número de Mozambique por línea (hasta 100)',
    bulkPlaceholder: '135792462\n424681350\n102938471\n123456789012A',
    bulkEmpty: 'Pega un número de Mozambique por línea arriba y los veredictos aparecen aquí, uno por línea, con la forma canónica y el tipo.',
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
    note: 'Límites honestos: un aprobado prueba que los 9 dígitos son internamente consistentes, nunca que el NUIT haya sido emitido, que esté registrado o activo, o que pertenezca a la persona que lo presenta. La AT no publica el algoritmo del dígito de control, así que el registro de la AT es la autoridad. No confundas el NUIT con el número de identidad nacional BI (12 dígitos más una letra), el NUEL del registro de entidades jurídicas ni el NUIB de identidad bancaria (15 caracteres). El registro del NUIT es gratuito. Un NUIT es un dato personal o comercial, así que solo comprueba números que tengas derecho a manejar.',
    privacy: 'Privacidad: cada comprobación corre localmente en tu navegador. Nada de lo que escribes se sube, se guarda ni lo ve nadie más.',
    seeAlso: 'Más validadores',
    siblings: [
      { href: '/es/tools/validador-tin-botsuana', label: 'Validador de TIN de BURS de Botsuana' },
      { href: '/es/tools/validador-tin-ruanda', label: 'Validador de TIN de la RRA de Ruanda' },
      { href: '/es/tools/validador-tin-zimbabue', label: 'Validador de TIN de ZIMRA de Zimbabue' },
      { href: '/es/tools/validador-tin-nigeria', label: 'Validador de TIN / Tax ID de Nigeria' },
      { href: '/es/tools/validador-numero-tributario-sudafrica', label: 'Validador de Número Tributario SARS de Sudáfrica' },
      { href: '/es/tools/validador-pin-kra-kenia', label: 'Validador de PIN KRA de Kenia' },
      { href: '/es/tools/validador-de-ghana-card-pin', label: 'Validador de PIN de Ghana Card' },
      { href: '/es/tools/validador-de-nit-guatemala', label: 'Validador de NIT de Guatemala' },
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

export default function MzNuitValidatorTool({ lang = 'en' }) {
  const t = STR[lang] || STR.en;
  const [mode, setMode] = useState('validate');
  const [text, setText] = useState('135792462');
  const [bulkText, setBulkText] = useState('');
  const [copied, setCopied] = useState('');

  const result = useMemo(
    () => (mode === 'validate' ? validateMzNuit(text, lang) : null),
    [mode, text, lang],
  );
  const bulk = useMemo(
    () => (mode === 'bulk' ? bulkValidateMzNuit(bulkText, lang) : null),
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
        result.typeDigit ? t.typeDigit + ': ' + result.typeDigit : '',
        result.prefixMeaning || '',
        result.holderType ? t.holderType + ': ' + result.holderType : '',
        result.serial ? t.serial + ': ' + result.serial : '',
        result.digitCount != null ? t.digitCount + ': ' + result.digitCount : '',
        result.checkDigit ? t.checkDigit + ': ' + result.checkDigit : '',
        result.expectedCheckDigit ? t.expectedCheckDigit + ': ' + result.expectedCheckDigit : '',
        result.checksumValid != null ? t.checksum + ': ' + (result.checksumValid ? t.checksumPass : t.checksumFail) : '',
        result.compact ? t.compact + ': ' + result.compact : '',
        ...(result.notes || []),
      ]
        .filter(Boolean)
        .join('\n') + '\n'
    : '';

  const bulkCsv = bulk
    ? 'number,verdict,canonical,compact,number_type,type_digit,holder_type,serial,digit_count,check_digit,expected_check_digit,checksum_valid,reason\n' +
      bulk.rows
        .map((r) =>
          [
            r.input,
            r.status,
            r.canonical || '',
            r.compact || '',
            r.kind || '',
            r.typeDigit || '',
            r.holderType || '',
            r.serial || '',
            r.digitCount != null ? r.digitCount : '',
            r.checkDigit || '',
            r.expectedCheckDigit || '',
            r.checksumValid != null ? String(r.checksumValid) : '',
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

  const referenceRows = MZ_FORMATS.map((r) => ({ code: r.code, meaning: r[lang] || r.en }));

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
          <label htmlFor="mznuit-input" style={labelStyle}>{t.label}</label>
          <input
            id="mznuit-input"
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t.placeholder}
            style={{ ...inputStyle, marginTop: 6, letterSpacing: '0.04em' }}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12, alignItems: 'center' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{t.sample}:</span>
            {SAMPLE_MZ_NUMBERS.map((s) => (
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
                      <tr><td style={tdStyle}>{t.canonical}</td><td style={tdStyle}><strong>{result.canonical}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.formatted}</td><td style={tdStyle}><strong>{result.formatted}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.compact}</td><td style={tdStyle}><strong>{result.compact}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.kind}</td><td style={tdStyle}><strong>{result.kindLabel}</strong></td></tr>
                      {result.typeDigit ? (
                        <tr><td style={tdStyle}>{t.typeDigit}</td><td style={tdStyle}><strong>{result.typeDigit}</strong>{result.prefixMeaning ? ' (' + result.prefixMeaning + ')' : ''}</td></tr>
                      ) : (
                        <tr><td style={tdStyle}>{t.kind}</td><td style={tdStyle}>{result.prefixMeaning}</td></tr>
                      )}
                      <tr><td style={tdStyle}>{t.holderType}</td><td style={tdStyle}><strong>{result.holderType}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.serial}</td><td style={tdStyle}><strong>{result.serial}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.digitCount}</td><td style={tdStyle}><strong>{result.digitCount}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.checkDigit}</td><td style={tdStyle}><strong>{result.checkDigit || ''}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.expectedCheckDigit}</td><td style={tdStyle}><strong>{result.expectedCheckDigit || ''}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.checksum}</td><td style={tdStyle}><strong>{result.checksumValid ? t.checksumPass : t.checksumFail}</strong></td></tr>
                    </tbody>
                  </table>
                </div>
                <p style={{ fontSize: '0.85rem', color: '#6b7280', margin: '8px 0 0' }}>{t.structureHint}</p>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => copyText(result.canonical, 'number')} style={primaryBtnStyle}>{copied === 'number' ? t.copied : t.copyNumber}</button>
                <button type="button" onClick={() => downloadFile('mozambique-nuit-result.txt', singleTxt, 'text/plain;charset=utf-8')} style={btnStyle}>{t.downloadTxt}</button>
              </div>
            </div>
          ) : result && result.error && text.trim() ? (
            <div style={{ marginTop: 16 }}>
              <p style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0 0 4px', color: verdictColor('invalid') }}>{t.invalidTitle}</p>
              <p style={{ ...errorStyle, margin: 0 }}>{result.error}</p>
              {(result.warnings || []).map((w) => (
                <p key={w} style={{ ...warningStyle, marginTop: 8 }}>{w}</p>
              ))}
              {result.kindLabel && (
                <p style={{ fontSize: '0.92rem', margin: '8px 0 0', color: '#374151' }}>{result.kindLabel}</p>
              )}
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
          <label htmlFor="mznuit-bulk" style={labelStyle}>{t.bulkLabel}</label>
          <textarea
            id="mznuit-bulk"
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
                <button type="button" onClick={() => downloadFile('mozambique-nuit-results.csv', bulkCsv, 'text/csv;charset=utf-8')} style={btnStyle}>{t.downloadCsv}</button>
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
