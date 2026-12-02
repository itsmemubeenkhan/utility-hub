'use client';
/* URL Slug Generator: turn any title into a clean, SEO-friendly slug.
   Lowercase by default, accents transliterated (Café -> cafe),
   punctuation and emoji stripped, runs of spaces or punctuation
   collapsed to a single hyphen, no leading or trailing hyphen.
   Options: separator (hyphen / underscore), lowercase toggle,
   stop-word removal (English or Spanish lists), max length cut at a
   whole word, base URL for a full-URL preview. Bulk mode takes one
   title per line and makes repeats unique with -2, -3 suffixes, with
   .txt and .csv download. Live SEO checks warn past 75 characters,
   note removed stop words, and flag any year in the slug. 100% in
   your browser, nothing is uploaded. */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  slugify,
  bulkSlugify,
  countStopWordsRemoved,
  seoChecks,
  joinFullUrl,
  toCsv,
  SAMPLE_TITLES_EN,
  SAMPLE_TITLES_ES,
} from '@/lib/slug-utils';

const STR = {
  en: {
    modeTitle: 'Turn a title into a URL slug',
    modeSingle: 'Single title',
    modeBulk: 'Bulk mode',
    titleLabel: 'Title or product name',
    titlePlaceholder: 'Type or paste a title here, for example: 10 Best Café Recipes (2026)!',
    bulkLabel: 'One title per line',
    bulkPlaceholder: '10 Best Café Recipes (2026)!\nThe Best Guide to Home Coffee\nHow to Grow Tomatoes: A Beginner’s Guide',
    separator: 'Separator',
    hyphen: 'Hyphen (-)',
    underscore: 'Underscore (_)',
    lowercase: 'Lowercase (recommended)',
    stopWords: 'Remove stop words',
    stopLang: 'Stop-word language',
    langEn: 'English',
    langEs: 'Spanish',
    maxLength: 'Max length (0 = no cap)',
    maxHint: 'Cuts at a whole word, never in the middle of one.',
    baseUrl: 'Base URL (for the full-URL preview)',
    basePlaceholder: 'https://www.example.com/blog',
    sample: 'Sample titles',
    swap: 'Swap slug into title',
    clear: 'Clear',
    slugLabel: 'Your slug',
    fullUrlLabel: 'Full URL',
    empty: 'Type a title above and the slug appears here live. Try the sample: 10 Best Café Recipes (2026)! becomes 10-best-cafe-recipes-2026.',
    emptyBulk: 'Paste one title per line above and the slugs appear here, one per line, with repeats made unique.',
    checksTitle: 'SEO checks',
    checkLengthOk: 'Length: {chars} characters, {words} words. Short and readable.',
    checkLengthWarn: 'Length: {chars} characters. Past 75 characters, search results cut long slugs off. Shorten it with stop-word removal or a max length.',
    checkStopWords: 'Stop words removed: {n}. The slug is shorter and cleaner.',
    checkStopWordsNone: 'No stop words removed. Turn on stop-word removal for a shorter slug.',
    checkDateOk: 'No date in the slug. The link stays fresh next year.',
    checkDateWarn: 'The slug contains a year. A date in the address ages the page, so remove it unless the year is the point of the page.',
    copySlug: 'Copy slug',
    copyUrl: 'Copy full URL',
    copySlugs: 'Copy all slugs',
    copied: 'Copied!',
    downloadTxt: 'Download .txt',
    downloadCsv: 'Download .csv',
    bulkTitle: 'Title',
    bulkSlug: 'Slug',
    bulkCount: '{n} slugs',
    longRow: 'long',
    note: 'Slugs are unique only inside your own batch: check your site before publishing if a slug may already exist, and never change a published slug without a redirect, because every old link and bookmark to it breaks.',
    privacy: 'Privacy: every slug is built locally in your browser. Nothing you type is uploaded, stored or seen by anyone else.',
    seeAlso: 'More text tools',
    siblings: [
      { href: '/tools/url-encoder-decoder', label: 'URL Encoder & Decoder' },
      { href: '/tools/case-converter', label: 'Case Converter' },
      { href: '/tools/word-counter', label: 'Word Counter' },
    ],
  },
  es: {
    modeTitle: 'Convierte un título en un slug URL',
    modeSingle: 'Un título',
    modeBulk: 'Modo masivo',
    titleLabel: 'Título o nombre de producto',
    titlePlaceholder: 'Escribe o pega un título aquí, por ejemplo: ¡10 Mejores Recetas de Café (2026)!',
    bulkLabel: 'Un título por línea',
    bulkPlaceholder: '¡10 Mejores Recetas de Café (2026)!\nLa Mejor Guía del Café en Casa\nCómo Cultivar Tomates: Guía para Principiantes',
    separator: 'Separador',
    hyphen: 'Guion (-)',
    underscore: 'Guion bajo (_)',
    lowercase: 'Minúsculas (recomendado)',
    stopWords: 'Quitar palabras vacías',
    stopLang: 'Idioma de palabras vacías',
    langEn: 'Inglés',
    langEs: 'Español',
    maxLength: 'Longitud máxima (0 = sin límite)',
    maxHint: 'Recorta en una palabra completa, nunca en medio de una palabra.',
    baseUrl: 'URL base (para ver la URL completa)',
    basePlaceholder: 'https://www.ejemplo.com/blog',
    sample: 'Títulos de ejemplo',
    swap: 'Poner el slug como título',
    clear: 'Limpiar',
    slugLabel: 'Tu slug',
    fullUrlLabel: 'URL completa',
    empty: 'Escribe un título arriba y el slug aparece aquí en vivo. Prueba el ejemplo: ¡10 Mejores Recetas de Café (2026)! se convierte en 10-mejores-recetas-de-cafe-2026.',
    emptyBulk: 'Pega un título por línea arriba y los slugs aparecen aquí, uno por línea, con los repetidos hechos únicos.',
    checksTitle: 'Comprobaciones SEO',
    checkLengthOk: 'Longitud: {chars} caracteres, {words} palabras. Corto y legible.',
    checkLengthWarn: 'Longitud: {chars} caracteres. Más de 75 caracteres, los resultados de búsqueda cortan los slugs largos. Acórtalo con la quita de palabras vacías o una longitud máxima.',
    checkStopWords: 'Palabras vacías quitadas: {n}. El slug es más corto y limpio.',
    checkStopWordsNone: 'No se quitaron palabras vacías. Activa la quita de palabras vacías para un slug más corto.',
    checkDateOk: 'Sin fecha en el slug. El enlace se mantiene fresco el año que viene.',
    checkDateWarn: 'El slug contiene un año. Una fecha en la dirección envejece la página, así que quítala a menos que el año sea el tema de la página.',
    copySlug: 'Copiar slug',
    copyUrl: 'Copiar URL completa',
    copySlugs: 'Copiar todos los slugs',
    copied: '¡Copiado!',
    downloadTxt: 'Descargar .txt',
    downloadCsv: 'Descargar .csv',
    bulkTitle: 'Título',
    bulkSlug: 'Slug',
    bulkCount: '{n} slugs',
    longRow: 'largo',
    note: 'Los slugs son únicos solo dentro de tu propio lote: revisa tu sitio antes de publicar si un slug puede existir ya, y nunca cambies un slug publicado sin una redirección, porque todos los enlaces y marcadores antiguos se rompen.',
    privacy: 'Privacidad: cada slug se crea localmente en tu navegador. Nada de lo que escribes se sube, se guarda ni lo ve nadie más.',
    seeAlso: 'Más herramientas de texto',
    siblings: [
      { href: '/es/tools/codificador-decodificador-url', label: 'Codificador y Decodificador de URL' },
      { href: '/es/tools/convertidor-de-mayusculas', label: 'Convertidor de Mayúsculas' },
      { href: '/es/tools/contador-de-palabras', label: 'Contador de Palabras' },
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
const checkOkStyle = { fontSize: '0.92rem', margin: '4px 0', color: '#166534' };
const checkWarnStyle = { fontSize: '0.92rem', margin: '4px 0', color: '#b45309' };
const checkNoteStyle = { fontSize: '0.92rem', margin: '4px 0', color: '#374151' };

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

export default function SlugGeneratorTool({ lang = 'en' }) {
  const t = STR[lang] || STR.en;
  const samples = lang === 'es' ? SAMPLE_TITLES_ES : SAMPLE_TITLES_EN;
  const [mode, setMode] = useState('single');
  const [title, setTitle] = useState('');
  const [bulkText, setBulkText] = useState('');
  const [separator, setSeparator] = useState('-');
  const [lowercase, setLowercase] = useState(true);
  const [removeStop, setRemoveStop] = useState(false);
  const [stopLang, setStopLang] = useState(lang === 'es' ? 'es' : 'en');
  const [maxLength, setMaxLength] = useState('0');
  const [baseUrl, setBaseUrl] = useState('https://www.theutilityhub.online');
  const [copied, setCopied] = useState('');

  const options = useMemo(() => ({
    separator,
    lowercase,
    removeStopWords: removeStop,
    stopWords: stopLang,
    maxLength: Number(maxLength) || 0,
  }), [separator, lowercase, removeStop, stopLang, maxLength]);

  const slug = useMemo(
    () => (mode === 'single' ? slugify(title, options) : ''),
    [mode, title, options],
  );
  const stopRemoved = useMemo(
    () => (mode === 'single' ? countStopWordsRemoved(title, options) : 0),
    [mode, title, options],
  );
  const checks = useMemo(
    () => (mode === 'single' && slug ? seoChecks(slug, { separator, stopWordsRemoved: stopRemoved }) : null),
    [mode, slug, separator, stopRemoved],
  );
  const fullUrl = useMemo(() => joinFullUrl(baseUrl, slug), [baseUrl, slug]);
  const bulkRows = useMemo(
    () => (mode === 'bulk' ? bulkSlugify(bulkText.split('\n'), options) : []),
    [mode, bulkText, options],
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

  const loadSample = () => {
    if (mode === 'single') {
      setTitle(samples[0]);
    } else {
      setBulkText(samples.join('\n'));
    }
  };

  const swap = () => {
    if (mode === 'single' && slug) {
      setTitle(slug);
    } else if (mode === 'bulk' && bulkRows.length) {
      setBulkText(bulkRows.map((r) => r.slug).join('\n'));
    }
  };

  const clearAll = () => {
    setTitle('');
    setBulkText('');
  };

  const downloadTxt = () => {
    if (mode === 'single') {
      if (slug) downloadFile('slug.txt', slug + '\n', 'text/plain;charset=utf-8');
    } else if (bulkRows.length) {
      downloadFile('slugs.txt', bulkRows.map((r) => r.slug).join('\n') + '\n', 'text/plain;charset=utf-8');
    }
  };

  const downloadCsvFile = () => {
    if (mode === 'single') {
      if (slug) downloadFile('slug.csv', toCsv([[t.bulkTitle, t.bulkSlug], [title, slug]]), 'text/csv;charset=utf-8');
    } else if (bulkRows.length) {
      downloadFile('slugs.csv', toCsv([[t.bulkTitle, t.bulkSlug], ...bulkRows.map((r) => [r.title, r.slug])]), 'text/csv;charset=utf-8');
    }
  };

  return (
    <div>
      <h2 style={{ fontSize: '1.15rem', margin: '0 0 8px' }}>{t.modeTitle}</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        <button type="button" onClick={() => setMode('single')} style={mode === 'single' ? primaryBtnStyle : btnStyle}>{t.modeSingle}</button>
        <button type="button" onClick={() => setMode('bulk')} style={mode === 'bulk' ? primaryBtnStyle : btnStyle}>{t.modeBulk}</button>
        <button type="button" onClick={loadSample} style={btnStyle}>{t.sample}</button>
        <button type="button" onClick={swap} style={btnStyle}>{t.swap}</button>
        <button type="button" onClick={clearAll} style={btnStyle}>{t.clear}</button>
      </div>

      {mode === 'single' ? (
        <div>
          <label htmlFor="sg-title" style={labelStyle}>{t.titleLabel}</label>
          <input
            id="sg-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t.titlePlaceholder}
            style={{ ...inputStyle, marginTop: 6 }}
          />
        </div>
      ) : (
        <div>
          <label htmlFor="sg-bulk" style={labelStyle}>{t.bulkLabel}</label>
          <textarea
            id="sg-bulk"
            rows={6}
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            placeholder={t.bulkPlaceholder}
            style={{ ...inputStyle, marginTop: 6, fontFamily: 'inherit', resize: 'vertical' }}
          />
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginTop: 12 }}>
        <div>
          <label htmlFor="sg-sep" style={labelStyle}>{t.separator}</label>
          <select id="sg-sep" value={separator} onChange={(e) => setSeparator(e.target.value)} style={{ ...inputStyle, marginTop: 6 }}>
            <option value="-">{t.hyphen}</option>
            <option value="_">{t.underscore}</option>
          </select>
        </div>
        <div>
          <label htmlFor="sg-max" style={labelStyle}>{t.maxLength}</label>
          <input
            id="sg-max"
            type="number"
            min="0"
            value={maxLength}
            onChange={(e) => setMaxLength(e.target.value)}
            style={{ ...inputStyle, marginTop: 6 }}
          />
          <p style={{ color: '#6b7280', fontSize: '0.82rem', margin: '4px 0 0' }}>{t.maxHint}</p>
        </div>
        <div>
          <label htmlFor="sg-base" style={labelStyle}>{t.baseUrl}</label>
          <input
            id="sg-base"
            type="text"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            placeholder={t.basePlaceholder}
            style={{ ...inputStyle, marginTop: 6 }}
          />
        </div>
        {removeStop && (
          <div>
            <label htmlFor="sg-stoplang" style={labelStyle}>{t.stopLang}</label>
            <select id="sg-stoplang" value={stopLang} onChange={(e) => setStopLang(e.target.value)} style={{ ...inputStyle, marginTop: 6 }}>
              <option value="en">{t.langEn}</option>
              <option value="es">{t.langEs}</option>
            </select>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 12 }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.95rem', fontWeight: 600 }}>
          <input type="checkbox" checked={lowercase} onChange={(e) => setLowercase(e.target.checked)} />
          {t.lowercase}
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.95rem', fontWeight: 600 }}>
          <input type="checkbox" checked={removeStop} onChange={(e) => setRemoveStop(e.target.checked)} />
          {t.stopWords}
        </label>
      </div>

      {mode === 'single' ? (
        slug ? (
          <div style={{ marginTop: 16 }}>
            <p style={{ fontSize: '0.95rem', fontWeight: 600, margin: '0 0 4px' }}>{t.slugLabel}</p>
            <p style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0 0 8px', wordBreak: 'break-all', color: '#1d4ed8' }}>{slug}</p>
            {baseUrl.trim() && (
              <p style={{ fontSize: '0.95rem', margin: '0 0 8px', wordBreak: 'break-all', color: '#334155' }}>
                {t.fullUrlLabel}: {fullUrl}
              </p>
            )}
            {checks && (
              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: '10px 12px', marginTop: 12 }}>
                <p style={{ fontWeight: 700, margin: '0 0 6px' }}>{t.checksTitle}</p>
                <p style={checks.tooLong ? checkWarnStyle : checkOkStyle}>
                  {checks.tooLong
                    ? fill(t.checkLengthWarn, { chars: checks.chars })
                    : fill(t.checkLengthOk, { chars: checks.chars, words: checks.words })}
                </p>
                <p style={checks.stopWordsRemoved > 0 ? checkOkStyle : checkNoteStyle}>
                  {checks.stopWordsRemoved > 0
                    ? fill(t.checkStopWords, { n: checks.stopWordsRemoved })
                    : t.checkStopWordsNone}
                </p>
                <p style={checks.hasYear ? checkWarnStyle : checkOkStyle}>
                  {checks.hasYear ? t.checkDateWarn : t.checkDateOk}
                </p>
              </div>
            )}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
              <button type="button" onClick={() => copyText(slug, 'slug')} style={primaryBtnStyle}>{copied === 'slug' ? t.copied : t.copySlug}</button>
              {baseUrl.trim() && (
                <button type="button" onClick={() => copyText(fullUrl, 'url')} style={btnStyle}>{copied === 'url' ? t.copied : t.copyUrl}</button>
              )}
              <button type="button" onClick={downloadTxt} style={btnStyle}>{t.downloadTxt}</button>
              <button type="button" onClick={downloadCsvFile} style={btnStyle}>{t.downloadCsv}</button>
            </div>
          </div>
        ) : (
          <p style={{ color: '#6b7280', fontSize: '0.9rem', marginTop: 16 }}>{t.empty}</p>
        )
      ) : bulkRows.length ? (
        <div style={{ marginTop: 16 }}>
          <p style={{ fontSize: '0.95rem', fontWeight: 700, margin: '0 0 4px' }}>
            {fill(t.bulkCount, { n: bulkRows.length })}
          </p>
          <div style={{ overflowX: 'auto' }}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>{t.bulkTitle}</th>
                  <th style={thStyle}>{t.bulkSlug}</th>
                </tr>
              </thead>
              <tbody>
                {bulkRows.map((row, i) => (
                  <tr key={i}>
                    <td style={tdStyle}>{row.title}</td>
                    <td style={tdStyle}>
                      <strong>{row.slug || '—'}</strong>
                      {row.slug.length > 75 && (
                        <span style={{ color: '#b45309', fontSize: '0.82rem' }}> ({t.longRow}: {row.slug.length})</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
            <button type="button" onClick={() => copyText(bulkRows.map((r) => r.slug).join('\n'), 'slugs')} style={primaryBtnStyle}>{copied === 'slugs' ? t.copied : t.copySlugs}</button>
            <button type="button" onClick={downloadTxt} style={btnStyle}>{t.downloadTxt}</button>
            <button type="button" onClick={downloadCsvFile} style={btnStyle}>{t.downloadCsv}</button>
          </div>
        </div>
      ) : (
        <p style={{ color: '#6b7280', fontSize: '0.9rem', marginTop: 16 }}>{t.emptyBulk}</p>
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
