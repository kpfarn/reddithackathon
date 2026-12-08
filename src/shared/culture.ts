export type CulturalItem = {
  name: string;
  emoji: string;
};

/**
 * Small, everyday celebrations of each country in the word bank.
 *
 * Deliberately avoids sacred, ceremonial, and religious objects. These are
 * revealed only after a run, alongside the word that carried them.
 */
const ITEMS: Record<string, CulturalItem> = {
  ca: { name: 'Hockey puck', emoji: '🏒' },
  gl: { name: 'Dog sled', emoji: '🛷' },
  mx: { name: 'Cacao', emoji: '🍫' },
  ht: { name: 'Mango', emoji: '🥭' },
  pe: { name: 'Potato', emoji: '🥔' },
  br: { name: 'Football', emoji: '⚽' },
  fi: { name: 'Sauna bucket', emoji: '🪣' },
  ru: { name: 'Chess set', emoji: '♟️' },
  cz: { name: 'Marionette', emoji: '🎭' },
  de: { name: 'Pretzel', emoji: '🥨' },
  fr: { name: 'Bicycle', emoji: '🚲' },
  es: { name: 'Guitar', emoji: '🎸' },
  it: { name: 'Espresso cup', emoji: '☕' },
  gr: { name: 'Olive oil', emoji: '🫒' },
  ie: { name: 'Tin whistle', emoji: '🎶' },
  se: { name: 'Dala horse', emoji: '🐴' },
  nl: { name: 'Tulip', emoji: '🌷' },
  no: { name: 'Skis', emoji: '🎿' },
  is: { name: 'Wool sweater', emoji: '🧶' },
  ke: { name: 'Running shoe', emoji: '👟' },
  ao: { name: 'Basketball', emoji: '🏀' },
  za: { name: 'Rooibos tea', emoji: '🫖' },
  iq: { name: 'Dates', emoji: '🌴' },
  ir: { name: 'Saffron', emoji: '🌸' },
  in: { name: 'Cricket bat', emoji: '🏏' },
  pk: { name: 'Field hockey stick', emoji: '🏑' },
  bd: { name: 'Rickshaw', emoji: '🛺' },
  cn: { name: 'Tea set', emoji: '🍵' },
  jp: { name: 'Karaoke microphone', emoji: '🎤' },
  kr: { name: 'Taekwondo belt', emoji: '🥋' },
  id: { name: 'Batik scarf', emoji: '🧣' },
  il: { name: 'Cherry tomato', emoji: '🍅' },
  au: { name: 'Surfboard', emoji: '🏄' },
  nz: { name: 'Rugby ball', emoji: '🏉' },
};

const FALLBACK: CulturalItem = { name: 'Local postcard', emoji: '💌' };

export const getCulturalItem = (countryCode: string): CulturalItem =>
  ITEMS[countryCode] ?? FALLBACK;
