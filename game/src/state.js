// One round of WordChain: the board, the chain, the clock, and the word the
// player is building. The interactive loop and the screenshot autopilot both
// drive a round through these functions, so a screenshot shows a real game.
import { COLS, ROWS, ROUND_SECONDS } from './config.js';
import { createRandom } from './random.js';
import { areAdjacent, createGrid, pathWord, popPath, tileAt } from './grid.js';
import { createChain, submitWord } from './chain.js';

/** A fresh round from `seed`: a new board, an empty chain, a full clock. */
export function createGame(seed) {
  const random = createRandom(seed);
  return {
    seed,
    random,
    grid: createGrid(random),
    chain: createChain(),
    selection: [],
    timeLeft: ROUND_SECONDS,
    over: false,
    feedback: { text: 'Spell a word — click or drag tiles, then SPELL.', tone: 'info', until: 0 },
  };
}

/** The word the selection spells right now ('' when nothing is selected). */
export function currentWord(game) {
  return pathWord(game.grid, game.selection);
}

/**
 * Add a tile to the selection: the first tile always joins; later ones must
 * touch the last tile picked and must not be picked already. Clicking the
 * last tile again takes it back off.
 */
export function selectTile(game, row, col) {
  if (tileAt(game.grid, row, col) === null) return false;
  const last = game.selection[game.selection.length - 1];
  if (last && last.row === row && last.col === col) {
    game.selection.pop();
    return true;
  }
  if (game.selection.some((cell) => cell.row === row && cell.col === col)) return false;
  if (last && !areAdjacent(last, { row, col })) return false;
  game.selection.push({ row, col });
  return true;
}

/** Drop the last tile from the selection. */
export function unselectLast(game) {
  game.selection.pop();
}

/** Clear the whole selection. */
export function clearSelection(game) {
  game.selection = [];
}

/**
 * Spell the selected word: score it, pop its tiles when it counts, and leave
 * a feedback message. Returns the scoring result.
 */
export function submitSelection(game, now) {
  const word = currentWord(game);
  const tiles = game.selection.map((cell) => game.grid.cells[cell.row][cell.col]);
  const result = submitWord(game.chain, word, tiles);
  game.feedback = { text: result.message, tone: result.ok ? 'good' : 'bad', until: now + 2.5 };
  if (result.ok) {
    popPath(game.grid, game.selection);
    game.selection = [];
  }
  return result;
}

/** Advance the clock by `dt` seconds; the round ends at zero. */
export function tick(game, dt) {
  if (game.over) return;
  game.timeLeft -= dt;
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    game.over = true;
  }
}
