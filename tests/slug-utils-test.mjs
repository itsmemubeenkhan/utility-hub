import assert from 'node:assert/strict';
import {
  slugify,
  truncateSlug,
  bulkSlugify,
  countStopWordsRemoved,
  hasYear,
  seoChecks,
  joinFullUrl,
  toCsv,
  STOP_WORDS_EN,
  STOP_WORDS_ES,
  SAMPLE_TITLES_EN,
  SAMPLE_TITLES_ES,
} from '/home/hatch/workspace/utility-hub/lib/slug-utils.js';

let n = 0;
const t = (name, fn) => { fn(); n += 1; };

t('basic title to slug', () => assert.equal(slugify('Hello World'), 'hello-world'));
t('accents transliterated: Café -> cafe', () => assert.equal(slugify('Café con Leche'), 'cafe-con-leche'));
t('verified sample EN', () => assert.equal(slugify('10 Best Café Recipes (2026)!'), '10-best-cafe-recipes-2026'));
t('verified sample ES', () => assert.equal(slugify('¡10 Mejores Recetas de Café (2026)!'), '10-mejores-recetas-de-cafe-2026'));
t('punctuation and emoji removed', () => assert.equal(slugify('Hello 👋 World!!! How are you?'), 'hello-world-how-are-you'));
t('runs collapse to one hyphen', () => assert.equal(slugify('a   ---   b___c'), 'a-b-c'));
t('no leading or trailing hyphens', () => assert.equal(slugify('  --Hello--  '), 'hello'));
t('numbers kept', () => assert.equal(slugify('Top 10 in 2026'), 'top-10-in-2026'));
t('underscore separator', () => assert.equal(slugify('Hello World', { separator: '_' }), 'hello_world'));
t('lowercase off keeps capitals', () => assert.equal(slugify('Hello World', { lowercase: false }), 'Hello-World'));
t('non-decomposing letters mapped', () => assert.equal(slugify('Straße & Œuvre'), 'strasse-oeuvre'));
t('ñ transliterates to n', () => assert.equal(slugify('Mañana'), 'manana'));
t('empty and punctuation-only give empty slug', () => {
  assert.equal(slugify(''), '');
  assert.equal(slugify('!!!'), '');
});
t('EN stop words removed', () => assert.equal(
  slugify('The Best Guide to Home Coffee', { removeStopWords: true }),
  'best-guide-home-coffee',
));
t('ES stop words removed', () => assert.equal(
  slugify('La Mejor Guía del Café en Casa', { removeStopWords: true, stopWords: 'es' }),
  'mejor-guia-cafe-casa',
));
t('stop words off keeps everything', () => assert.equal(
  slugify('The Best Guide to Home Coffee', { removeStopWords: false }),
  'the-best-guide-to-home-coffee',
));
t('all stop words leaves empty slug', () => assert.equal(
  slugify('The and Of', { removeStopWords: true }),
  '',
));
t('stop words removed count', () => assert.equal(
  countStopWordsRemoved('The Best Guide to Home Coffee', { removeStopWords: true }),
  2,
));
t('stop words count is 0 when switch off', () => assert.equal(
  countStopWordsRemoved('The Best Guide', { removeStopWords: false }),
  0,
));
t('max length cuts at whole word', () => assert.equal(
  slugify('The Best Guide to Home Coffee', { maxLength: 12 }),
  'the-best',
));
t('max length keeps slug under limit', () => {
  const s = slugify('The Best Guide to Home Coffee', { maxLength: 20 });
  assert.ok(s.length <= 20, 'got ' + s);
  assert.equal(s, 'the-best-guide-to');
});
t('max length 0 means no cap', () => assert.equal(
  slugify('The Best Guide to Home Coffee', { maxLength: 0 }),
  'the-best-guide-to-home-coffee',
));
t('truncateSlug hard-cuts a long first word', () => assert.equal(truncateSlug('supercalifragilistic', 10), 'supercalif'));
t('truncateSlug keeps exact fit', () => assert.equal(truncateSlug('hello-world', 11), 'hello-world'));
t('bulk dedupes repeats with -2, -3', () => assert.deepEqual(
  bulkSlugify(['Hello World', 'Hello World!', 'Hello World']),
  [
    { title: 'Hello World', slug: 'hello-world' },
    { title: 'Hello World!', slug: 'hello-world-2' },
    { title: 'Hello World', slug: 'hello-world-3' },
  ],
));
t('bulk skips blank lines', () => assert.deepEqual(
  bulkSlugify(['Hello', '', '   ', 'World']),
  [
    { title: 'Hello', slug: 'hello' },
    { title: 'World', slug: 'world' },
  ],
));
t('bulk underscore suffix', () => assert.deepEqual(
  bulkSlugify(['A B', 'A B'], { separator: '_' }),
  [
    { title: 'A B', slug: 'a_b' },
    { title: 'A B', slug: 'a_b_2' },
  ],
));
t('bulk empty slug rows stay empty', () => assert.deepEqual(
  bulkSlugify(['!!!', 'Hello']),
  [
    { title: '!!!', slug: '' },
    { title: 'Hello', slug: 'hello' },
  ],
));
t('hasYear detects 2026', () => assert.equal(hasYear('10-best-cafe-recipes-2026'), true));
t('hasYear false without a year', () => assert.equal(hasYear('best-guide-home-coffee'), false));
t('seoChecks flags length past 75', () => {
  const long = slugify('A very long title that keeps going and going and going and going and going on and on');
  const c = seoChecks(long);
  assert.equal(c.tooLong, true);
  assert.ok(c.chars > 75, 'got ' + c.chars);
});
t('seoChecks short slug is fine', () => {
  const c = seoChecks('hello-world', { stopWordsRemoved: 0 });
  assert.equal(c.tooLong, false);
  assert.equal(c.hasYear, false);
  assert.equal(c.chars, 11);
  assert.equal(c.words, 2);
});
t('seoChecks reports stop words removed', () => {
  const c = seoChecks('best-guide-home-coffee', { stopWordsRemoved: 2 });
  assert.equal(c.stopWordsRemoved, 2);
});
t('joinFullUrl joins base and slug', () => assert.equal(
  joinFullUrl('https://www.theutilityhub.online', 'hello-world'),
  'https://www.theutilityhub.online/hello-world',
));
t('joinFullUrl strips trailing slashes', () => assert.equal(
  joinFullUrl('https://example.com/blog///', 'hello-world'),
  'https://example.com/blog/hello-world',
));
t('joinFullUrl without base returns slug', () => assert.equal(joinFullUrl('', 'hello-world'), 'hello-world'));
t('joinFullUrl without slug returns base with slash', () => assert.equal(
  joinFullUrl('https://example.com', ''),
  'https://example.com/',
));
t('toCsv escapes quotes', () => assert.equal(
  toCsv([['Title', 'Slug'], ['Say "hi"', 'say-hi']]),
  '"Title","Slug"\n"Say ""hi""","say-hi"\n',
));
t('stop word lists are non-empty', () => {
  assert.ok(STOP_WORDS_EN.includes('the'));
  assert.ok(STOP_WORDS_EN.includes('of'));
  assert.ok(STOP_WORDS_ES.includes('el'));
  assert.ok(STOP_WORDS_ES.includes('de'));
});
t('sample titles slugify to the verified slugs', () => {
  assert.equal(slugify(SAMPLE_TITLES_EN[0]), '10-best-cafe-recipes-2026');
  assert.equal(slugify(SAMPLE_TITLES_EN[1]), 'the-best-guide-to-home-coffee');
  assert.equal(slugify(SAMPLE_TITLES_ES[0]), '10-mejores-recetas-de-cafe-2026');
  assert.equal(slugify(SAMPLE_TITLES_ES[1]), 'la-mejor-guia-del-cafe-en-casa');
});

console.log('slug-utils: ' + n + ' assertions passed');
