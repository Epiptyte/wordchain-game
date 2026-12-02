// WordChain: the numbers that shape a round. One place, so tuning never hunts
// through the game code.
export const COLS = 6;
export const ROWS = 6;
export const TILE = 86;
export const GAP = 8;
export const ROUND_SECONDS = 90;
export const MIN_WORD = 3;
export const MAX_WORD = 7;
export const MAX_CHAIN_MULT = 5;
export const BEST_KEY = 'wordchain-best';

// Letter points: ordinary letters 1, uncommon 2, rare 3.
export const LETTER_POINTS = {
  a: 1, b: 2, c: 2, d: 1, e: 1, f: 2, g: 2, h: 2, i: 1, j: 3, k: 3,
  l: 1, m: 2, n: 1, o: 1, p: 2, q: 3, r: 1, s: 1, t: 1, u: 1, v: 3,
  w: 2, x: 3, y: 2, z: 3,
};

// The bag new tiles are drawn from: each letter's count is its rough English
// frequency, with enough vowels that a board stays playable.
export const LETTER_BAG =
  'aaaaaaaaaaaa' + 'eeeeeeeeeeee' + 'iiiiiiii' + 'oooooooo' + 'uuuu' +
  'nnnnnnnn' + 'rrrrrr' + 'tttttt' + 'llll' + 'ssss' + 'dddd' + 'gggg' +
  'bbbb' + 'cccc' + 'mmmm' + 'pppp' + 'ffff' + 'hhhh' + 'wwww' + 'yyyy' +
  'kk' + 'vv' + 'xx' + 'zz' + 'jj' + 'qq';

/** Chance a fresh tile is gold (worth double letter points). */
export const GOLD_CHANCE = 0.08;
