'use client';
/* Rwanda RRA TIN Validator: check the 9-digit RRA TIN
   shape (Taxpayer Identification Number, in Kinyarwanda
   inomero iranga usora, issued by the Rwanda Revenue
   Authority; RRA VSDC/EBM specifications define the TIN
   field as 9 characters and documented TINs begin with
   10, for example 100005050 in the EBM 2.1 user guide).
   One TIN per taxpayer, individuals and businesses in the
   same format; the VAT number of a VAT-registered taxpayer
   is the TIN, and a business TIN is also the company code
   on the RDB registration certificate. An optional EBM
   branch ID bhfId (00 head office, 01 and above branches)
   is decoded separately, as a hyphen suffix or 11 digits
   in total, and the verdict rests on the main 9 digits.
   Warning tiers cover a 9-digit number not starting with
   10, a sequential pattern, and the EBM no-TIN
   placeholders 000000000 and 999999999. No check digit has
   been published, so a pass is shape only, never proof it
   was issued, is registered or active, or belongs to the
   presenter. There is no public search by TIN; individuals
   retrieve their TIN via RRA Recognize or Search TIN by
   16-digit national ID or passport at etax.rra.gov.rw or
   rra.gov.rw. Samples are illustrative and made up, apart
   from the RRA guide example. Spaces, hyphens and dots are
   stripped, bulk mode checks up to 100 numbers with .csv
   download. A TIN is personal or business data, so only
   check numbers you are entitled to handle. 100% in your
   browser, nothing uploaded. */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  validateRwTin,
  bulkValidateRwTin,
  RW_FORMATS,
  SAMPLE_RW_NUMBERS,
} from '@/lib/rw-tin-utils';

const STR = {
  en: {
    modeTitle: 'Validate a Rwanda RRA TIN',
    modeValidate: 'Validate',
    modeBulk: 'Bulk mode',
    label: 'RRA TIN (optionally with EBM branch code)',
    placeholder: 'Paste a number, for example: 100123456',
    sample: 'Sample numbers (illustrative and made up only)',
    sampleKinds: { tin: 'TIN', rraGuide: 'RRA guide example', branch: 'TIN with branch', unusual: 'Unusual start', sequential: 'Sequential warning', ebmZero: 'EBM zero placeholder', ebmNine: 'EBM nine placeholder', placeholder: 'Placeholder' },
    clear: 'Clear',
    copyNumber: 'Copy number',
    downloadTxt: 'Download .txt',
    copied: 'Copied!',
    empty: 'Paste an RRA TIN and the verdict appears here live, with the number shape decoded. Try the illustrative made-up example: 100123456.',
    validTitle: 'Valid RRA TIN format',
    warningTitle: 'Warning: check this number',
    invalidTitle: 'Invalid RRA TIN',
    validLine: 'This number has the documented 9-digit TIN shape starting with 10. No check digit has been published for it, so that proves shape only, not that it was issued, that it is registered or active, or that it belongs to the presenter.',
    breakdownTitle: 'Number breakdown',
    formatted: 'Grouped form',
    canonical: 'Canonical form',
    compact: 'Compact form (no separators)',
    kind: 'Number type',
    prefix: 'First two digits',
    holderType: 'Holder type',
    serial: 'Remaining 7 digits',
    digitCount: 'Digit count',
    branchId: 'Branch ID bhfId (separate from TIN)',
    branchForm: 'TIN with branch code',
    checkDigit: 'Check digit',
    noCheckDigit: 'None published (format check only)',
    structureHint: 'Structure: the TIN is exactly 9 digits starting with 10 in documented examples, issued by the Rwanda Revenue Authority (RRA), with no letters and no country prefix. Individuals and businesses share the same format, and the VAT number of a VAT-registered taxpayer is the TIN. An EBM branch ID bhfId (00 head office, 01 and above branches) can travel with the TIN but is not part of it. Sixteen digits is a national ID shape, not a TIN.',
    referenceTitle: 'Format reference',
    colCode: 'Format',
    colMeaning: 'Meaning',
    referenceNote: 'Worked example: the illustrative 100123456 has 9 digits starting with 10, so it passes the TIN shape check, and 100123456-00 decodes the same TIN with head-office branch bhfId 00. The illustrative 200123456 has 9 digits but an undocumented start, so it warns. The sequential 123456789 is flagged as illustrative-looking, 000000000 is the EBM no-TIN placeholder, and 111111111 is an invalid placeholder.',
    bulkLabel: 'One Rwanda number per line (up to 100)',
    bulkPlaceholder: '100123456\n100005050\n100123456-00\n200123456',
    bulkEmpty: 'Paste one Rwanda number per line above and the verdicts appear here, one per line, with the canonical form and type.',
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
    note: 'Honest limits: a pass proves the number has the right shape, never that it was issued, that it is registered or active, or that it belongs to the person presenting it. No check digit has been published for the RRA TIN, and there is no public search by TIN to confirm another taxpayer. Individuals retrieve their own TIN through the RRA Recognize or Search TIN service by 16-digit national ID or passport. Official services are at etax.rra.gov.rw and rra.gov.rw, and the EBM support call centre is 3004. A TIN is personal or business data, so only check numbers you are entitled to handle.',
    privacy: 'Privacy: every check runs locally in your browser. Nothing you type is uploaded, stored or seen by anyone else.',
    seeAlso: 'More validators',
    siblings: [
      { href: '/tools/zimbabwe-tin-validator', label: 'Zimbabwe ZIMRA TIN Validator' },
      { href: '/tools/nigeria-tin-validator', label: 'Nigeria TIN / Tax ID Validator' },
      { href: '/tools/south-africa-tax-number-validator', label: 'South Africa SARS Tax Number Validator' },
      { href: '/tools/kenya-kra-pin-validator', label: 'Kenya KRA PIN Validator' },
      { href: '/tools/ghana-card-pin-validator', label: 'Ghana Card PIN Validator' },
      { href: '/tools/bolivia-ci-validator', label: 'Bolivia CI Validator' },
      { href: '/tools/cuba-carnet-validator', label: 'Cuba Carnet Validator' },
      { href: '/tools/honduras-dni-validator', label: 'Honduras DNI Validator' },
      { href: '/tools/el-salvador-dui-validator', label: 'El Salvador DUI Validator' },
      { href: '/tools/costa-rica-cedula-validator', label: 'Costa Rica Cedula Validator' },
      { href: '/tools/panama-cedula-validator', label: 'Panama Cedula Validator' },
      { href: '/tools/nicaragua-cedula-validator', label: 'Nicaragua Cedula Validator' },
      { href: '/tools/guatemala-nit-validator', label: 'Guatemala NIT Validator' },
      { href: '/tools/dominican-rnc-validator', label: 'Dominican RNC Validator' },
      { href: '/tools/paraguay-ruc-validator', label: 'Paraguay RUC Validator' },
      { href: '/tools/venezuela-rif-validator', label: 'Venezuela RIF Validator' },
      { href: '/tools/routing-number-validator', label: 'Routing Number Validator' },
      { href: '/tools/swift-bic-code-validator', label: 'SWIFT BIC Code Validator' },
    ],
  },
  es: {
    modeTitle: 'Valida un TIN de la RRA de Ruanda',
    modeValidate: 'Validar',
    modeBulk: 'Modo masivo',
    label: 'TIN de la RRA (opcionalmente con código de sucursal EBM)',
    placeholder: 'Pega un número, por ejemplo: 100123456',
    sample: 'Números de ejemplo (solo ilustrativos e inventados)',
    sampleKinds: { tin: 'TIN', rraGuide: 'Ejemplo de la guía RRA', branch: 'TIN con sucursal', unusual: 'Inicio inusual', sequential: 'Advertencia secuencial', ebmZero: 'Relleno EBM de ceros', ebmNine: 'Relleno EBM de nueves', placeholder: 'Relleno' },
    clear: 'Limpiar',
    copyNumber: 'Copiar número',
    downloadTxt: 'Descargar .txt',
    copied: '¡Copiado!',
    empty: 'Pega un TIN de la RRA y el veredicto aparece aquí en vivo, con la forma del número decodificada. Prueba el ejemplo ilustrativo inventado: 100123456.',
    validTitle: 'Formato de TIN de la RRA válido',
    warningTitle: 'Advertencia: revisa este número',
    invalidTitle: 'TIN de la RRA inválido',
    validLine: 'Este número tiene la forma documentada de TIN de 9 dígitos que empieza con 10. No se ha publicado dígito de control para él, así que eso prueba solo la forma, no que haya sido emitido, que esté registrado o activo, o que pertenezca a quien lo presenta.',
    breakdownTitle: 'Desglose del número',
    formatted: 'Forma agrupada',
    canonical: 'Forma canónica',
    compact: 'Forma compacta (sin separadores)',
    kind: 'Tipo de número',
    prefix: 'Dos primeros dígitos',
    holderType: 'Tipo de titular',
    serial: '7 dígitos restantes',
    digitCount: 'Cantidad de dígitos',
    branchId: 'ID de sucursal bhfId (separado del TIN)',
    branchForm: 'TIN con código de sucursal',
    checkDigit: 'Dígito de control',
    noCheckDigit: 'Ninguno publicado (solo comprobación de formato)',
    structureHint: 'Estructura: el TIN tiene exactamente 9 dígitos que empiezan con 10 en los ejemplos documentados, emitido por la Rwanda Revenue Authority (RRA), sin letras y sin prefijo de país. Personas y empresas comparten el mismo formato, y el número de IVA de un contribuyente registrado es el TIN. Un ID de sucursal EBM bhfId (00 oficina principal, 01 y más sucursales) puede acompañar al TIN pero no es parte de él. Dieciséis dígitos es forma de cédula nacional, no de TIN.',
    referenceTitle: 'Referencia de formato',
    colCode: 'Formato',
    colMeaning: 'Significado',
    referenceNote: 'Ejemplo calculado: el ilustrativo 100123456 tiene 9 dígitos que empiezan con 10, así que pasa la comprobación de forma del TIN, y 100123456-00 decodifica el mismo TIN con sucursal de oficina principal bhfId 00. El ilustrativo 200123456 tiene 9 dígitos pero un inicio no documentado, así que advierte. El secuencial 123456789 se marca como de aspecto ilustrativo, 000000000 es el relleno EBM de sin TIN, y 111111111 es un relleno inválido.',
    bulkLabel: 'Un número de Ruanda por línea (hasta 100)',
    bulkPlaceholder: '100123456\n100005050\n100123456-00\n200123456',
    bulkEmpty: 'Pega un número de Ruanda por línea arriba y los veredictos aparecen aquí, uno por línea, con la forma canónica y el tipo.',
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
    note: 'Límites honestos: un aprobado prueba que el número tiene la forma correcta, nunca que haya sido emitido, que esté registrado o activo, o que pertenezca a la persona que lo presenta. No se ha publicado dígito de control para el TIN de la RRA, y no hay búsqueda pública por TIN para confirmar a otro contribuyente. Las personas recuperan su propio TIN con el servicio Recognize o Search TIN de la RRA usando su cédula nacional de 16 dígitos o pasaporte. Los servicios oficiales están en etax.rra.gov.rw y rra.gov.rw, y el centro de llamadas de soporte EBM es 3004. Un TIN es un dato personal o comercial, así que solo comprueba números que tengas derecho a manejar.',
    privacy: 'Privacidad: cada comprobación corre localmente en tu navegador. Nada de lo que escribes se sube, se guarda ni lo ve nadie más.',
    seeAlso: 'Más validadores',
    siblings: [
      { href: '/es/tools/validador-tin-zimbabue', label: 'Validador de TIN de ZIMRA de Zimbabue' },
      { href: '/es/tools/validador-tin-nigeria', label: 'Validador de TIN / Tax ID de Nigeria' },
      { href: '/es/tools/validador-numero-tributario-sudafrica', label: 'Validador de Número Tributario SARS de Sudáfrica' },
      { href: '/es/tools/validador-pin-kra-kenia', label: 'Validador de PIN KRA de Kenia' },
      { href: '/es/tools/validador-de-ghana-card-pin', label: 'Validador de PIN de Ghana Card' },
      { href: '/es/tools/validador-de-ci-bolivia', label: 'Validador de CI de Bolivia' },
      { href: '/es/tools/validador-de-carnet-de-identidad-cuba', label: 'Validador de Carné de Cuba' },
      { href: '/es/tools/validador-de-dni-honduras', label: 'Validador de DNI de Honduras' },
      { href: '/es/tools/validador-de-dui-el-salvador', label: 'Validador de DUI de El Salvador' },
      { href: '/es/tools/validador-de-cedula-costa-rica', label: 'Validador de Cédula de Costa Rica' },
      { href: '/es/tools/validador-de-cedula-panama', label: 'Validador de Cédula de Panamá' },
      { href: '/es/tools/validador-de-cedula-nicaragua', label: 'Validador de Cédula de Nicaragua' },
      { href: '/es/tools/validador-de-nit-guatemala', label: 'Validador de NIT de Guatemala' },
      { href: '/es/tools/validador-de-rnc-dominicano', label: 'Validador de RNC Dominicano' },
      { href: '/es/tools/validador-de-ruc-paraguay', label: 'Validador de RUC de Paraguay' },
      { href: '/es/tools/validador-de-rif-venezuela', label: 'Validador de RIF de Venezuela' },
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

export default function RwTinValidatorTool({ lang = 'en' }) {
  const t = STR[lang] || STR.en;
  const [mode, setMode] = useState('validate');
  const [text, setText] = useState('100123456');
  const [bulkText, setBulkText] = useState('');
  const [copied, setCopied] = useState('');

  const result = useMemo(
    () => (mode === 'validate' ? validateRwTin(text, lang) : null),
    [mode, text, lang],
  );
  const bulk = useMemo(
    () => (mode === 'bulk' ? bulkValidateRwTin(bulkText, lang) : null),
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
        result.prefix ? t.prefix + ': ' + result.prefix : '',
        result.prefixMeaning || '',
        result.holderType ? t.holderType + ': ' + result.holderType : '',
        result.serial ? t.serial + ': ' + result.serial : '',
        result.digitCount != null ? t.digitCount + ': ' + result.digitCount : '',
        result.branchId ? t.branchId + ': ' + result.branchId + (result.branchMeaning ? ' (' + result.branchMeaning + ')' : '') : '',
        result.branchForm ? t.branchForm + ': ' + result.branchForm : '',
        t.checkDigit + ': ' + t.noCheckDigit,
        result.compact ? t.compact + ': ' + result.compact : '',
        ...(result.notes || []),
      ]
        .filter(Boolean)
        .join('\n') + '\n'
    : '';

  const bulkCsv = bulk
    ? 'number,verdict,canonical,compact,number_type,first_two_digits,holder_type,remaining_digits,digit_count,branch_id,branch_form,reason\n' +
      bulk.rows
        .map((r) =>
          [
            r.input,
            r.status,
            r.canonical || '',
            r.compact || '',
            r.kind || '',
            r.prefix || '',
            r.holderType || '',
            r.serial || '',
            r.digitCount != null ? r.digitCount : '',
            r.branchId || '',
            r.branchForm || '',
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

  const referenceRows = RW_FORMATS.map((r) => ({ code: r.code, meaning: r[lang] || r.en }));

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
          <label htmlFor="rwtin-input" style={labelStyle}>{t.label}</label>
          <input
            id="rwtin-input"
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t.placeholder}
            style={{ ...inputStyle, marginTop: 6, letterSpacing: '0.04em' }}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12, alignItems: 'center' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{t.sample}:</span>
            {SAMPLE_RW_NUMBERS.map((s) => (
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
                      {result.prefix ? (
                        <tr><td style={tdStyle}>{t.prefix}</td><td style={tdStyle}><strong>{result.prefix}</strong>{result.prefixMeaning ? ' (' + result.prefixMeaning + ')' : ''}</td></tr>
                      ) : (
                        <tr><td style={tdStyle}>{t.kind}</td><td style={tdStyle}>{result.prefixMeaning}</td></tr>
                      )}
                      <tr><td style={tdStyle}>{t.holderType}</td><td style={tdStyle}><strong>{result.holderType}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.serial}</td><td style={tdStyle}><strong>{result.serial}</strong></td></tr>
                      <tr><td style={tdStyle}>{t.digitCount}</td><td style={tdStyle}><strong>{result.digitCount}</strong></td></tr>
                      {result.branchId && (
                        <tr><td style={tdStyle}>{t.branchId}</td><td style={tdStyle}><strong>{result.branchId}</strong>{result.branchMeaning ? ' (' + result.branchMeaning + ')' : ''}</td></tr>
                      )}
                      {result.branchForm && (
                        <tr><td style={tdStyle}>{t.branchForm}</td><td style={tdStyle}><strong>{result.branchForm}</strong></td></tr>
                      )}
                      <tr><td style={tdStyle}>{t.checkDigit}</td><td style={tdStyle}><strong>{t.noCheckDigit}</strong></td></tr>
                    </tbody>
                  </table>
                </div>
                <p style={{ fontSize: '0.85rem', color: '#6b7280', margin: '8px 0 0' }}>{t.structureHint}</p>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => copyText(result.canonical, 'number')} style={primaryBtnStyle}>{copied === 'number' ? t.copied : t.copyNumber}</button>
                <button type="button" onClick={() => downloadFile('rwanda-rra-tin-result.txt', singleTxt, 'text/plain;charset=utf-8')} style={btnStyle}>{t.downloadTxt}</button>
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
          <label htmlFor="rwtin-bulk" style={labelStyle}>{t.bulkLabel}</label>
          <textarea
            id="rwtin-bulk"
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
                <button type="button" onClick={() => downloadFile('rwanda-rra-tin-results.csv', bulkCsv, 'text/csv;charset=utf-8')} style={btnStyle}>{t.downloadCsv}</button>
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
