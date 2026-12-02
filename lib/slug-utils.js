/* Pure URL slug helpers (no DOM, so they run in both browser and
   node). A slug is the readable tail of a URL: lowercase by default,
   accents transliterated, punctuation and emoji removed, runs of
   spaces or punctuation collapsed to a single separator, no leading
   or trailing separator.

   Transliteration: NFKD decomposes accented letters (é -> e plus a
   combining mark, ñ -> n plus a combining mark) and the combining
   marks are stripped. A few letters do not decompose (ß, æ, œ, đ,
   ð, þ, ł, ø, å) and are mapped by hand first. Verified (node,
   2026-12-02):
     'Café con Leche' -> 'cafe-con-leche'
     '10 Best Café Recipes (2026)!' -> '10-best-cafe-recipes-2026'
     '¡10 Mejores Recetas de Café (2026)!' -> '10-mejores-recetas-de-cafe-2026'
     'The Best Guide to Home Coffee' with stop words -> 'best-guide-home-coffee'
     'La Mejor Guía del Café en Casa' with ES stop words -> 'mejor-guia-cafe-casa'
     'Straße & Œuvre' -> 'strasse-oeuvre'
   Bulk dedupe: repeats of the same slug get -2, -3 suffixes.
   Max length cuts at a whole word, never in the middle of one. */

export const STOP_WORDS_EN = [
  'a', 'an', 'the', 'and', 'or', 'but', 'of', 'for', 'to', 'in', 'on',
  'with', 'at', 'by', 'from', 'as', 'is', 'are', 'was', 'were', 'be',
  'it', 'its', 'this', 'that', 'these', 'those', 'into', 'over', 'under',
  'between', 'through', 'after', 'before', 'about', 'per', 'via',
];

export const STOP_WORDS_ES = [
  'el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'de', 'del',
  'en', 'y', 'o', 'a', 'con', 'para', 'por', 'que', 'se', 'su', 'sus',
  'al', 'lo', 'como', 'es', 'son', 'esta', 'este', 'esto', 'esa', 'ese',
];

const STOP_SETS = {
  en: new Set(STOP_WORDS_EN),
  es: new Set(STOP_WORDS_ES),
};

/* Letters NFKD cannot decompose, mapped by hand before normalizing. */
const EXTRA_MAP = {
  'ß': 'ss', 'æ': 'ae', 'œ': 'oe', 'đ': 'd', 'ð': 'd',
  'þ': 'th', 'ł': 'l', 'ø': 'o', 'å': 'a',
  'Æ': 'AE', 'Œ': 'OE', 'Đ': 'D', 'Ð': 'D',
  'Þ': 'TH', 'Ł': 'L', 'Ø': 'O', 'Å': 'A',
};

export const SAMPLE_TITLES_EN = [
  '10 Best Café Recipes (2026)!',
  'The Best Guide to Home Coffee',
  'How to Grow Tomatoes: A Beginner\u2019s Guide',
];

export const SAMPLE_TITLES_ES = [
  '¡10 Mejores Recetas de Café (2026)!',
  'La Mejor Guía del Café en Casa',
  'Cómo Cultivar Tomates: Guía para Principiantes',
];

export function stopWordsFor(lang) {
  return STOP_SETS[lang] || STOP_SETS.en;
}

/* Cut a slug to at most maxLength characters at a whole word: keep
   the longest prefix that ends at a separator. When the first word
   alone is longer than the limit, hard-cut it (nothing else fits).
   maxLength 0 or negative means no cap. */
export function truncateSlug(slug, maxLength, separator = '-') {
  const s = String(slug || '');
  const max = Number(maxLength);
  if (!Number.isFinite(max) || max <= 0 || s.length <= max) return s;
  const cut = s.slice(0, max);
  const idx = cut.lastIndexOf(separator);
  if (idx > 0) return cut.slice(0, idx);
  return cut.replace(new RegExp('\\' + separator + '+$'), '');
}

export function slugify(text, options = {}) {
  const separator = options.separator === '_' ? '_' : '-';
  const lowercase = options.lowercase !== false;
  const removeStopWords = options.removeStopWords === true;
  const stopLang = options.stopWords || 'en';
  const maxLength = options.maxLength || 0;

  let s = String(text ?? '');
  s = s.replace(/[ßæœđðþłøåÆŒĐÐÞŁØÅ]/g, (c) => EXTRA_MAP[c] || c);
  s = s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
  if (lowercase) s = s.toLowerCase();
  s = s.replace(/[^a-zA-Z0-9]+/g, separator);
  s = s.replace(new RegExp('^\\' + separator + '+|\\' + separator + '+$', 'g'), '');
  if (!s) return '';

  if (removeStopWords) {
    const stop = stopWordsFor(stopLang);
    const words = s.split(separator).filter((w) => !stop.has(w.toLowerCase()));
    s = words.join(separator);
    if (!s) return '';
  }

  return truncateSlug(s, maxLength, separator);
}

/* How many stop words a slugify run removed, so the UI can say so.
   Compares the word list before and after stop-word removal. */
export function countStopWordsRemoved(text, options = {}) {
  if (!options.removeStopWords) return 0;
  const separator = options.separator === '_' ? '_' : '-';
  const before = slugify(text, { ...options, removeStopWords: false, maxLength: 0 });
  const after = slugify(text, { ...options, maxLength: 0 });
  const countWords = (s) => (s ? s.split(separator).filter(Boolean).length : 0);
  return Math.max(0, countWords(before) - countWords(after));
}

/* One title per line in, one slug per line out. Blank lines are
   skipped. A slug that repeats an earlier one in the same batch gets
   a -2, -3 suffix (with the chosen separator), so every row is
   unique. A title that slugifies to nothing keeps an empty slug. */
export function bulkSlugify(titles, options = {}) {
  const separator = options.separator === '_' ? '_' : '-';
  const used = new Set();
  const rows = [];
  for (const raw of titles) {
    const title = String(raw ?? '').trim();
    if (!title) continue;
    const base = slugify(title, options);
    let slug = base;
    if (base) {
      let n = 2;
      while (used.has(slug)) {
        slug = base + separator + n;
        n += 1;
      }
      used.add(slug);
    }
    rows.push({ title, slug });
  }
  return rows;
}

/* True when the slug contains a year (19xx or 20xx): a date in the
   address ages the page, so the UI flags it as a tip. */
export function hasYear(slug) {
  return /(19|20)\d{2}/.test(String(slug || ''));
}

/* Live SEO checks for one slug. Returns plain facts; the component
   turns them into localized messages. */
export function seoChecks(slug, options = {}) {
  const s = String(slug || '');
  const separator = options.separator === '_' ? '_' : '-';
  const words = s ? s.split(separator).filter(Boolean).length : 0;
  return {
    chars: s.length,
    words,
    tooLong: s.length > 75,
    hasYear: hasYear(s),
    stopWordsRemoved: Number(options.stopWordsRemoved || 0),
  };
}

export function joinFullUrl(baseUrl, slug) {
  const base = String(baseUrl || '').trim().replace(/\/+$/, '');
  const s = String(slug || '').trim();
  if (!base) return s;
  if (!s) return base + '/';
  return base + '/' + s;
}

export function toCsv(rows) {
  const esc = (c) => '"' + String(c ?? '').replace(/"/g, '""') + '"';
  return rows.map((row) => row.map(esc).join(',')).join('\n') + '\n';
}
