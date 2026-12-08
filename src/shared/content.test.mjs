import assert from 'node:assert/strict';
import test from 'node:test';
import { BASE_WORDS } from './baseWords.ts';
import { EXTRA_WORDS } from './extraWords.ts';

const COUNTRY_CODES = new Set([
  'ca',
  'gl',
  'mx',
  'ht',
  'pe',
  'br',
  'fi',
  'ru',
  'cz',
  'de',
  'fr',
  'es',
  'it',
  'gr',
  'ie',
  'se',
  'nl',
  'no',
  'is',
  'ke',
  'ao',
  'za',
  'iq',
  'ir',
  'in',
  'pk',
  'bd',
  'cn',
  'jp',
  'kr',
  'id',
  'il',
  'au',
  'nz',
]);

const ALL_WORDS = [...BASE_WORDS, ...EXTRA_WORDS];

test('the bank contains a full year of words', () => {
  assert.equal(BASE_WORDS.length, 63);
  assert.equal(EXTRA_WORDS.length, 302);
  assert.equal(ALL_WORDS.length, 365);
});

test('word ids are unique', () => {
  const ids = ALL_WORDS.map((word) => word.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('every word has a valid home and thread', () => {
  for (const word of ALL_WORDS) {
    assert.ok(word.id.length > 0, `${word.word} needs an id`);
    assert.ok(word.word.length > 0, `${word.id} needs a display word`);
    assert.ok(word.language.length > 0, `${word.id} needs a language`);
    assert.ok(word.family.length > 0, `${word.id} needs a family`);
    assert.ok(word.literal.length > 0, `${word.id} needs a literal`);
    assert.ok(word.note.length > 0, `${word.id} needs a note`);
    assert.ok(
      COUNTRY_CODES.has(word.countryCode),
      `${word.id} has unknown country ${word.countryCode}`
    );
    assert.ok(
      word.threadId.startsWith(`${word.countryCode}-`),
      `${word.id} thread ${word.threadId} does not match ${word.countryCode}`
    );
  }
});

test('every country has at least one word', () => {
  const countriesWithWords = new Set(ALL_WORDS.map((word) => word.countryCode));
  assert.equal(countriesWithWords.size, COUNTRY_CODES.size);
});
