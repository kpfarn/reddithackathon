/**
 * Mother Tongue content bank.
 *
 * Etymologies are deliberately short and simplified. The `literal` field is
 * the older sense of the word, not a full dictionary definition. When a word's
 * origin is disputed, the note says so instead of pretending certainty.
 */

export type Region = 'Americas' | 'Europe' | 'Africa' | 'Asia' | 'Oceania';

export type CountryMeta = {
  code: string;
  name: string;
  flag: string;
  region: Region;
};

export type WordEntry = {
  id: string;
  word: string;
  language: string;
  family: string;
  countryCode: string;
  threadId: string;
  literal: string;
  note: string;
};

export type CountryContent = CountryMeta & {
  threads: {
    id: string;
    language: string;
    wordCount: number;
  }[];
};

export const REGION_ORDER: Region[] = [
  'Americas',
  'Europe',
  'Africa',
  'Asia',
  'Oceania',
];

export const COUNTRY_LIST: CountryMeta[] = [
  // Americas
  { code: 'ca', name: 'Canada', flag: '🇨🇦', region: 'Americas' },
  { code: 'gl', name: 'Greenland', flag: '🇬🇱', region: 'Americas' },
  { code: 'mx', name: 'Mexico', flag: '🇲🇽', region: 'Americas' },
  { code: 'ht', name: 'Haiti', flag: '🇭🇹', region: 'Americas' },
  { code: 'pe', name: 'Peru', flag: '🇵🇪', region: 'Americas' },
  { code: 'br', name: 'Brazil', flag: '🇧🇷', region: 'Americas' },

  // Europe
  { code: 'fi', name: 'Finland', flag: '🇫🇮', region: 'Europe' },
  { code: 'ru', name: 'Russia', flag: '🇷🇺', region: 'Europe' },
  { code: 'cz', name: 'Czechia', flag: '🇨🇿', region: 'Europe' },
  { code: 'de', name: 'Germany', flag: '🇩🇪', region: 'Europe' },
  { code: 'fr', name: 'France', flag: '🇫🇷', region: 'Europe' },
  { code: 'es', name: 'Spain', flag: '🇪🇸', region: 'Europe' },
  { code: 'it', name: 'Italy', flag: '🇮🇹', region: 'Europe' },
  { code: 'gr', name: 'Greece', flag: '🇬🇷', region: 'Europe' },
  { code: 'ie', name: 'Ireland', flag: '🇮🇪', region: 'Europe' },
  { code: 'se', name: 'Sweden', flag: '🇸🇪', region: 'Europe' },
  { code: 'nl', name: 'Netherlands', flag: '🇳🇱', region: 'Europe' },
  { code: 'no', name: 'Norway', flag: '🇳🇴', region: 'Europe' },
  { code: 'is', name: 'Iceland', flag: '🇮🇸', region: 'Europe' },

  // Africa
  { code: 'ke', name: 'Kenya', flag: '🇰🇪', region: 'Africa' },
  { code: 'ao', name: 'Angola', flag: '🇦🇴', region: 'Africa' },
  { code: 'za', name: 'South Africa', flag: '🇿🇦', region: 'Africa' },

  // Asia
  { code: 'iq', name: 'Iraq', flag: '🇮🇶', region: 'Asia' },
  { code: 'ir', name: 'Iran', flag: '🇮🇷', region: 'Asia' },
  { code: 'in', name: 'India', flag: '🇮🇳', region: 'Asia' },
  { code: 'pk', name: 'Pakistan', flag: '🇵🇰', region: 'Asia' },
  { code: 'bd', name: 'Bangladesh', flag: '🇧🇩', region: 'Asia' },
  { code: 'cn', name: 'China', flag: '🇨🇳', region: 'Asia' },
  { code: 'jp', name: 'Japan', flag: '🇯🇵', region: 'Asia' },
  { code: 'kr', name: 'South Korea', flag: '🇰🇷', region: 'Asia' },
  { code: 'id', name: 'Indonesia', flag: '🇮🇩', region: 'Asia' },
  { code: 'il', name: 'Israel', flag: '🇮🇱', region: 'Asia' },

  // Oceania
  { code: 'au', name: 'Australia', flag: '🇦🇺', region: 'Oceania' },
  { code: 'nz', name: 'New Zealand', flag: '🇳🇿', region: 'Oceania' },
];

const COUNTRY_BY_CODE = new Map(COUNTRY_LIST.map((c) => [c.code, c]));

export const getCountryMeta = (code: string): CountryMeta => {
  const country = COUNTRY_BY_CODE.get(code);
  if (country) return country;
  return { code, name: code.toUpperCase(), flag: '🏳️', region: 'Asia' };
};

export const WORDS: WordEntry[] = [
  // Iraq
  {
    id: 'algebra',
    word: 'algebra',
    language: 'Arabic',
    family: 'Semitic',
    countryCode: 'iq',
    threadId: 'iq-arabic',
    literal: 'reunion of broken parts',
    note: "al-Khwarizmi's 9th-century treatise gave English both the word and the method.",
  },
  {
    id: 'kebab',
    word: 'kebab',
    language: 'Persian',
    family: 'Iranian',
    countryCode: 'ir',
    threadId: 'ir-persian',
    literal: 'roasted meat',
    note: 'From Persian kabāb, roasted meat.',
  },

  // Iran
  {
    id: 'checkmate',
    word: 'checkmate',
    language: 'Persian',
    family: 'Iranian',
    countryCode: 'ir',
    threadId: 'ir-persian',
    literal: 'the king is dead',
    note: "From Persian shāh māt, 'the king is dead' — though the king is only stuck.",
  },

  // India
  {
    id: 'yoga',
    word: 'yoga',
    language: 'Sanskrit',
    family: 'Indo-Aryan',
    countryCode: 'in',
    threadId: 'in-sanskrit',
    literal: 'to yoke, to join',
    note: 'The same root idea as joining mind and body — or a team of oxen.',
  },
  {
    id: 'shampoo',
    word: 'shampoo',
    language: 'Hindi',
    family: 'Indo-Aryan',
    countryCode: 'in',
    threadId: 'in-hindi',
    literal: 'press, massage',
    note: 'Originally a Hindi verb for pressing and massaging the scalp.',
  },
  {
    id: 'bungalow',
    word: 'bungalow',
    language: 'Gujarati',
    family: 'Indo-Aryan',
    countryCode: 'in',
    threadId: 'in-gujarati',
    literal: 'Bengali-style house',
    note: "From Gujarati baṅglo, 'a house in the Bengal style.'",
  },
  {
    id: 'curry',
    word: 'curry',
    language: 'Tamil',
    family: 'Dravidian',
    countryCode: 'in',
    threadId: 'in-tamil',
    literal: 'sauce',
    note: 'From Tamil kari, a sauce or relish — not a fixed spice blend.',
  },

  // Pakistan
  {
    id: 'khaki',
    word: 'khaki',
    language: 'Urdu',
    family: 'Indo-Aryan',
    countryCode: 'pk',
    threadId: 'pk-urdu',
    literal: 'dust-colored',
    note: "From Urdu khāk, 'dust' — the color of British Indian uniforms.",
  },

  // Bangladesh
  {
    id: 'dinghy',
    word: 'dinghy',
    language: 'Bengali',
    family: 'Indo-Aryan',
    countryCode: 'bd',
    threadId: 'bd-bengali',
    literal: 'small boat',
    note: 'A small Bengali boat word that sailed into English.',
  },

  // Mexico
  {
    id: 'chocolate',
    word: 'chocolate',
    language: 'Nahuatl',
    family: 'Uto-Aztecan',
    countryCode: 'mx',
    threadId: 'mx-nahuatl',
    literal: 'bitter drink',
    note: "Nahuatl xocolātl, often glossed as 'bitter drink.'",
  },
  {
    id: 'cigar',
    word: 'cigar',
    language: 'Maya',
    family: 'Mayan',
    countryCode: 'mx',
    threadId: 'mx-maya',
    literal: 'to smoke',
    note: "From Maya sik'ar, 'to smoke.'",
  },

  // Peru
  {
    id: 'jerky',
    word: 'jerky',
    language: 'Quechua',
    family: 'Quechuan',
    countryCode: 'pe',
    threadId: 'pe-quechua',
    literal: 'dried meat',
    note: "From Quechua ch'arki, meat dried in the Andes.",
  },

  // Haiti
  {
    id: 'hammock',
    word: 'hammock',
    language: 'Taíno',
    family: 'Arawakan',
    countryCode: 'ht',
    threadId: 'ht-taino',
    literal: 'net',
    note: 'Taíno hamaka, a net used for sleeping.',
  },
  {
    id: 'hurricane',
    word: 'hurricane',
    language: 'Taíno',
    family: 'Arawakan',
    countryCode: 'ht',
    threadId: 'ht-taino',
    literal: 'storm god',
    note: 'From Hurakán, a Taíno storm deity.',
  },

  // Canada
  {
    id: 'kayak',
    word: 'kayak',
    language: 'Inuit',
    family: 'Eskimo-Aleut',
    countryCode: 'ca',
    threadId: 'ca-inuit',
    literal: "hunter's boat",
    note: 'Inuit qajaq, a hunter’s boat built for cold water.',
  },
  {
    id: 'moccasin',
    word: 'moccasin',
    language: 'Cree',
    family: 'Algonquian',
    countryCode: 'ca',
    threadId: 'ca-cree',
    literal: 'shoe',
    note: 'From Cree maskisin, a soft leather shoe.',
  },

  // Greenland
  {
    id: 'anorak',
    word: 'anorak',
    language: 'Inuit',
    family: 'Eskimo-Aleut',
    countryCode: 'gl',
    threadId: 'gl-inuit',
    literal: 'garment',
    note: 'Inuit annoraaq, a hooded garment built for wind.',
  },

  // Kenya
  {
    id: 'safari',
    word: 'safari',
    language: 'Swahili',
    family: 'Bantu',
    countryCode: 'ke',
    threadId: 'ke-swahili',
    literal: 'journey',
    note: "Swahili safar, 'a journey' — originally from Arabic.",
  },

  // Angola
  {
    id: 'zombie',
    word: 'zombie',
    language: 'Kimbundu',
    family: 'Bantu',
    countryCode: 'ao',
    threadId: 'ao-kimbundu',
    literal: 'spirit of the dead',
    note: 'Kimbundu nzambi, a spirit of the dead, via Haitian Creole.',
  },

  // South Africa
  {
    id: 'trek',
    word: 'trek',
    language: 'Afrikaans',
    family: 'Germanic',
    countryCode: 'za',
    threadId: 'za-afrikaans',
    literal: 'journey',
    note: 'From Afrikaans trek, a journey by ox-wagon.',
  },
  {
    id: 'ubuntu',
    word: 'ubuntu',
    language: 'Zulu',
    family: 'Bantu',
    countryCode: 'za',
    threadId: 'za-zulu',
    literal: 'humanity',
    note: 'A Nguni word often translated “humanity toward others.”',
  },

  // Czechia
  {
    id: 'robot',
    word: 'robot',
    language: 'Czech',
    family: 'Slavic',
    countryCode: 'cz',
    threadId: 'cz-czech',
    literal: 'forced labor',
    note: "Čapek's 1920 play R.U.R. gave us robota, 'forced labor.'",
  },
  {
    id: 'pistol',
    word: 'pistol',
    language: 'Czech',
    family: 'Slavic',
    countryCode: 'cz',
    threadId: 'cz-czech',
    literal: 'whistle',
    note: "From Czech píšťala, 'whistle' — a small firearm named for its shape.",
  },

  // Finland
  {
    id: 'sauna',
    word: 'sauna',
    language: 'Finnish',
    family: 'Uralic',
    countryCode: 'fi',
    threadId: 'fi-finnish',
    literal: 'bathhouse',
    note: 'A Finnish bathhouse, and the only Finnish word many English speakers know.',
  },

  // Russia
  {
    id: 'vodka',
    word: 'vodka',
    language: 'Russian',
    family: 'Slavic',
    countryCode: 'ru',
    threadId: 'ru-russian',
    literal: 'little water',
    note: "A diminutive of voda, 'water' — literally 'little water.'",
  },
  {
    id: 'tundra',
    word: 'tundra',
    language: 'Russian',
    family: 'Slavic',
    countryCode: 'ru',
    threadId: 'ru-russian',
    literal: 'treeless plain',
    note: 'From Russian tundra, a treeless plain.',
  },

  // Italy
  {
    id: 'piano',
    word: 'piano',
    language: 'Italian',
    family: 'Romance',
    countryCode: 'it',
    threadId: 'it-italian',
    literal: 'soft-loud',
    note: "Short for pianoforte, 'soft-loud' — the instrument can do both.",
  },
  {
    id: 'quarantine',
    word: 'quarantine',
    language: 'Italian',
    family: 'Romance',
    countryCode: 'it',
    threadId: 'it-italian',
    literal: 'forty days',
    note: 'From quaranta giorni, the forty days ships were kept at anchor.',
  },
  {
    id: 'malaria',
    word: 'malaria',
    language: 'Italian',
    family: 'Romance',
    countryCode: 'it',
    threadId: 'it-italian',
    literal: 'bad air',
    note: "From mala aria, 'bad air' — the old theory of the disease.",
  },
  {
    id: 'forum',
    word: 'forum',
    language: 'Latin',
    family: 'Italic',
    countryCode: 'it',
    threadId: 'it-latin',
    literal: 'marketplace',
    note: 'A Latin marketplace and public square.',
  },

  // Greece
  {
    id: 'democracy',
    word: 'democracy',
    language: 'Greek',
    family: 'Hellenic',
    countryCode: 'gr',
    threadId: 'gr-greek',
    literal: 'people power',
    note: "Dēmos, 'people,' plus kratos, 'power.'",
  },
  {
    id: 'marathon',
    word: 'marathon',
    language: 'Greek',
    family: 'Hellenic',
    countryCode: 'gr',
    threadId: 'gr-greek',
    literal: 'fennel field',
    note: 'Named for the plain of Marathon; the race commemorates a messenger.',
  },

  // Germany
  {
    id: 'kindergarten',
    word: 'kindergarten',
    language: 'German',
    family: 'Germanic',
    countryCode: 'de',
    threadId: 'de-german',
    literal: "children's garden",
    note: "Literally 'children's garden.'",
  },
  {
    id: 'chutzpah',
    word: 'chutzpah',
    language: 'Yiddish',
    family: 'Germanic',
    countryCode: 'de',
    threadId: 'de-yiddish',
    literal: 'audacity',
    note: 'Yiddish, from Hebrew ḥutspā — audacity that can be admired or deplored.',
  },

  // France
  {
    id: 'restaurant',
    word: 'restaurant',
    language: 'French',
    family: 'Romance',
    countryCode: 'fr',
    threadId: 'fr-french',
    literal: 'restoring',
    note: "From restaurer, 'to restore' — a place that restores you.",
  },
  {
    id: 'menhir',
    word: 'menhir',
    language: 'Breton',
    family: 'Celtic',
    countryCode: 'fr',
    threadId: 'fr-breton',
    literal: 'long stone',
    note: "Breton maen hir, 'long stone.'",
  },

  // Spain
  {
    id: 'siesta',
    word: 'siesta',
    language: 'Spanish',
    family: 'Romance',
    countryCode: 'es',
    threadId: 'es-spanish',
    literal: 'sixth hour',
    note: 'From sexta hora, the sixth hour after dawn.',
  },
  {
    id: 'tornado',
    word: 'tornado',
    language: 'Spanish',
    family: 'Romance',
    countryCode: 'es',
    threadId: 'es-spanish',
    literal: 'thunderstorm',
    note: "From Spanish tronada, 'thunderstorm.'",
  },

  // Ireland
  {
    id: 'whiskey',
    word: 'whiskey',
    language: 'Irish',
    family: 'Celtic',
    countryCode: 'ie',
    threadId: 'ie-irish',
    literal: 'water of life',
    note: "Irish uisce beatha, 'water of life.'",
  },
  {
    id: 'slogan',
    word: 'slogan',
    language: 'Irish',
    family: 'Celtic',
    countryCode: 'ie',
    threadId: 'ie-irish',
    literal: 'battle cry',
    note: 'From sluagh-ghairm, a Gaelic battle cry.',
  },

  // Sweden
  {
    id: 'ombudsman',
    word: 'ombudsman',
    language: 'Swedish',
    family: 'Germanic',
    countryCode: 'se',
    threadId: 'se-swedish',
    literal: 'representative',
    note: "Swedish ombud, 'representative,' plus man.",
  },

  // Netherlands
  {
    id: 'yacht',
    word: 'yacht',
    language: 'Dutch',
    family: 'Germanic',
    countryCode: 'nl',
    threadId: 'nl-dutch',
    literal: 'hunt',
    note: "From Dutch jacht, 'hunt' — a fast ship for chasing.",
  },
  {
    id: 'cookie',
    word: 'cookie',
    language: 'Dutch',
    family: 'Germanic',
    countryCode: 'nl',
    threadId: 'nl-dutch',
    literal: 'little cake',
    note: "From Dutch koekje, 'little cake.'",
  },

  // Norway
  {
    id: 'fjord',
    word: 'fjord',
    language: 'Norwegian',
    family: 'Germanic',
    countryCode: 'no',
    threadId: 'no-norwegian',
    literal: 'inlet',
    note: 'Norwegian fjord, a long, narrow inlet.',
  },
  {
    id: 'ski',
    word: 'ski',
    language: 'Norwegian',
    family: 'Germanic',
    countryCode: 'no',
    threadId: 'no-norwegian',
    literal: 'split wood',
    note: 'From Old Norse skíð, a split piece of wood.',
  },

  // Iceland
  {
    id: 'geyser',
    word: 'geyser',
    language: 'Icelandic',
    family: 'Germanic',
    countryCode: 'is',
    threadId: 'is-icelandic',
    literal: 'to gush',
    note: "From Geysir, an Icelandic hot spring whose name means 'to gush.'",
  },
  {
    id: 'saga',
    word: 'saga',
    language: 'Icelandic',
    family: 'Germanic',
    countryCode: 'is',
    threadId: 'is-icelandic',
    literal: 'story',
    note: "Icelandic saga, 'a story.'",
  },

  // Japan
  {
    id: 'sushi',
    word: 'sushi',
    language: 'Japanese',
    family: 'Japonic',
    countryCode: 'jp',
    threadId: 'jp-japanese',
    literal: 'vinegared rice',
    note: "Literally 'vinegared rice' — the fish is optional.",
  },
  {
    id: 'tsunami',
    word: 'tsunami',
    language: 'Japanese',
    family: 'Japonic',
    countryCode: 'jp',
    threadId: 'jp-japanese',
    literal: 'harbor wave',
    note: "Tsu, 'harbor,' plus nami, 'wave.'",
  },
  {
    id: 'karaoke',
    word: 'karaoke',
    language: 'Japanese',
    family: 'Japonic',
    countryCode: 'jp',
    threadId: 'jp-japanese',
    literal: 'empty orchestra',
    note: "Kara, 'empty,' plus oke, 'orchestra.'",
  },
  {
    id: 'emoji',
    word: 'emoji',
    language: 'Japanese',
    family: 'Japonic',
    countryCode: 'jp',
    threadId: 'jp-japanese',
    literal: 'picture character',
    note: "E, 'picture,' plus moji, 'character.'",
  },

  // China
  {
    id: 'ketchup',
    word: 'ketchup',
    language: 'Hokkien',
    family: 'Sinitic',
    countryCode: 'cn',
    threadId: 'cn-hokkien',
    literal: 'fish sauce',
    note: 'Hokkien kê-tsiap, a fermented fish sauce.',
  },
  {
    id: 'dim-sum',
    word: 'dim sum',
    language: 'Cantonese',
    family: 'Sinitic',
    countryCode: 'cn',
    threadId: 'cn-cantonese',
    literal: 'touch the heart',
    note: "Cantonese dim2 sam1, 'touch the heart.'",
  },
  {
    id: 'tofu',
    word: 'tofu',
    language: 'Mandarin',
    family: 'Sinitic',
    countryCode: 'cn',
    threadId: 'cn-mandarin',
    literal: 'bean curd',
    note: "Mandarin dòufu, 'bean curd.'",
  },

  // South Korea
  {
    id: 'taekwondo',
    word: 'taekwondo',
    language: 'Korean',
    family: 'Koreanic',
    countryCode: 'kr',
    threadId: 'kr-korean',
    literal: 'foot-hand-way',
    note: "Tae, 'foot'; kwon, 'hand'; do, 'way.'",
  },
  {
    id: 'kimchi',
    word: 'kimchi',
    language: 'Korean',
    family: 'Koreanic',
    countryCode: 'kr',
    threadId: 'kr-korean',
    literal: 'fermented vegetables',
    note: 'Korean kimchi, fermented vegetables.',
  },

  // Indonesia
  {
    id: 'orangutan',
    word: 'orangutan',
    language: 'Malay',
    family: 'Austronesian',
    countryCode: 'id',
    threadId: 'id-malay',
    literal: 'forest person',
    note: "Malay orang hutan, 'forest person.'",
  },
  {
    id: 'batik',
    word: 'batik',
    language: 'Javanese',
    family: 'Austronesian',
    countryCode: 'id',
    threadId: 'id-javanese',
    literal: 'wax writing',
    note: "Javanese amba, 'write,' plus titik, 'dot.'",
  },

  // Australia
  {
    id: 'kangaroo',
    word: 'kangaroo',
    language: 'Guugu Yimithirr',
    family: 'Pama-Nyungan',
    countryCode: 'au',
    threadId: 'au-guugu',
    literal: 'large kangaroo',
    note: 'From Guugu Yimithirr gangurru, a large kangaroo.',
  },
  {
    id: 'boomerang',
    word: 'boomerang',
    language: 'Dharug',
    family: 'Pama-Nyungan',
    countryCode: 'au',
    threadId: 'au-dharug',
    literal: 'hunting stick',
    note: 'From Dharug bugur, a hunting stick.',
  },

  // New Zealand
  {
    id: 'mana',
    word: 'mana',
    language: 'Maori',
    family: 'Austronesian',
    countryCode: 'nz',
    threadId: 'nz-maori',
    literal: 'spiritual power',
    note: 'Maori mana, spiritual power or prestige.',
  },

  // Israel
  {
    id: 'kosher',
    word: 'kosher',
    language: 'Hebrew',
    family: 'Semitic',
    countryCode: 'il',
    threadId: 'il-hebrew',
    literal: 'fit, proper',
    note: "Hebrew kashér, 'fit' or 'proper.'",
  },

  // Brazil
  {
    id: 'jaguar',
    word: 'jaguar',
    language: 'Tupi',
    family: 'Tupian',
    countryCode: 'br',
    threadId: 'br-tupi',
    literal: 'beast of prey',
    note: "Tupi yaguara, 'beast of prey.'",
  },
];

const threadsByCountry = new Map<
  string,
  Map<string, { id: string; language: string; wordCount: number }>
>();

for (const word of WORDS) {
  const threads =
    threadsByCountry.get(word.countryCode) ??
    new Map<string, { id: string; language: string; wordCount: number }>();
  const existing = threads.get(word.threadId);
  if (existing) {
    existing.wordCount += 1;
  } else {
    threads.set(word.threadId, {
      id: word.threadId,
      language: word.language,
      wordCount: 1,
    });
  }
  threadsByCountry.set(word.countryCode, threads);
}

export const COUNTRIES: CountryContent[] = COUNTRY_LIST.flatMap((meta) => {
  const threads = threadsByCountry.get(meta.code);
  if (!threads) return [];
  return [{ ...meta, threads: [...threads.values()] }];
});

export const TOTAL_THREADS = COUNTRIES.reduce(
  (total, country) => total + country.threads.length,
  0
);

export const TOTAL_WORDS = WORDS.length;

export const getWord = (id: string): WordEntry | undefined =>
  WORDS.find((word) => word.id === id);
