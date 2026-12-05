// WordChain's look: one place for every colour and measure the painter
// uses, so the game's identity — warm paper, a dark ink masthead, deep
// teal for the chain, amber for gold, orange for a BLAST — stays the same
// on every screen and is easy to retune without touching the drawing code.
//
// The identity is a letterpress broadsheet: the wordmark sits in a dark
// ink band across the top like a newspaper masthead, the board is cream
// paper, and the chain itself is drawn as six linked rings. The geometry
// the player touches — board position, tile size, button boxes — lives in
// config.js and is never changed here: a new look must never move a tile.
export const PAPER = '#f6efe3';
export const PANEL = '#fffdf6';
export const BOARD_BG = '#ece1c8';
export const TILE_BG = '#fff8e7';
export const TILE_EDGE = '#d8c9a3';

// The ink band: near-black warm brown, with cream type and an amber score.
export const INK = '#241a12';
export const BAND = '#241a12';
export const BAND_TEXT = '#f6efe3';
export const BAND_MUTED = '#c9bda1';
export const AMBER = '#e8a91c';
export const AMBER_DEEP = '#c98a12';

// The chain: deep teal for the path and the multiplier, a brighter teal
// for the word being built.
export const TEAL = '#0b6e6d';
export const TEAL_DARK = '#095857';
export const TEAL_BRIGHT = '#0e8a88';

// Gold tiles count double: amber fill, deep-amber edge and star.
export const GOLD = '#c98a12';
export const GOLD_BG = '#fdeec2';

// A BLAST is orange: the halo round the tiles about to pop, the burst
// badge, and the feedback line when a long word is ready to blast.
export const BLAST = '#c2571a';
export const BLAST_TINT = 'rgba(194, 87, 26, 0.16)';

// Feedback: green for a good word, red for a rejected one, muted for a
// plain note, orange when a BLAST is armed.
export const GOOD = '#2e7d32';
export const BAD = '#b3372a';
export const MUTED = '#7a6a52';

// The timer bar: a pale track on paper, teal while there is time, red in
// the last fifteen seconds.
export const TRACK = '#ddd2b8';
export const LOW_TIME = '#b3372a';

// The chain rings: a filled ring for each multiplier step already earned,
// a pale ring for the steps still to go.
export const RING_DONE = '#0b6e6d';
export const RING_TODO = '#e3d9c0';

// The dim veil over the board on the game-over screen.
export const VEIL = 'rgba(36, 26, 18, 0.55)';

// The masthead band's height and the title card's dark strip: the band is
// the game's signature, so every screen carries a strip of it.
export const BAND_H = 96;
export const TITLE_STRIP_H = 110;
export const OVER_STRIP_H = 86;
