// One round of WordChain: the board, the chain, the clock, and the word the
// player is building. The interactive loop and the screenshot autopilot both
// drive a round through these functions, so a screenshot shows a real game.
import { COLS, ROWS, ROUND_SECONDS } from './config.js';
import { createRandom } from './random.js';
import { areAdjacent, createGrid, ensureVowels, findWord, pathWord, popPath, tileAt } from './grid.js';
import { createChain, submitWord } from './chain.js';

/** A fresh round from `seed`: a new board, an empty chain, a full clock. */
export function createGame(seed) {
  const random = createRandom(seed);
  const game = {
    seed,
    random,
    grid: createGrid(random),
    chain: createChain(),
    selection: [],
    timeLeft: ROUND_SECONDS,
    over: false,
    newBest: false,
    feedback: { text: 'Spell a word — click or drag tiles, then SPELL.', tone: 'info', until: 0 },
  };
  // A round never starts on a dead board: keep a vowel floor and re-deal
  // until some word is possible (with a real dictionary this is immediate).
  ensureVowels(game.grid, 4);
  let tries = 0;
  while (findWord(game.grid, null) === null && tries < 50) {
    game.grid = createGrid(random);
    ensureVowels(game.grid, 4);
    tries += 1;
  }
  return game;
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
 * a feedback message. Returns the scoring result. Refuses when the round is
 * already over, and never leaves a board with no word on it: after a pop the
 * refill keeps a vowel floor, and a board with no word at all is re-dealt.
 */
export function submitSelection(game, now) {
  if (game.over) {
    return { ok: false, points: 0, mult: 1, message: "Time's up — start a new round." };
  }
  const word = currentWord(game);
  const tiles = game.selection.map((cell) => game.grid.cells[cell.row][cell.col]);
  const result = submitWord(game.chain, word, tiles);
  game.feedback = { text: result.message, tone: result.ok ? 'good' : 'bad', until: now + 2.5 };
  if (result.ok) {
    let pop = game.selection;
    const blasted = word.length >= 6;
    if (blasted) {
      const seen = new Set(pop.map((c) => `${c.row},${c.col}`));
      const blast = [...pop];
      for (const cell of pop) {
        for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          const r = cell.row + dr;
          const c = cell.col + dc;
          if (r >= 0 && r < ROWS && c >= 0 && c < COLS && !seen.has(`${r},${c}`)) {
            seen.add(`${r},${c}`);
            blast.push({ row: r, col: c });
          }
        }
      }
      pop = blast;
    }
    popPath(game.grid, pop);
    game.selection = [];
    ensureVowels(game.grid, 4);
    let tries = 0;
    while (findWord(game.grid, null) === null && tries < 10) {
      game.grid = createGrid(game.random);
      ensureVowels(game.grid, 4);
      tries += 1;
    }
    if (tries > 0) {
      game.feedback = { text: 'No words left — shuffling!', tone: 'info', until: now + 2.5 };
    } else if (blasted) {
      game.feedback = { text: `${result.message} — BLAST! Neighbour tiles pop too.`, tone: 'good', until: now + 2.5 };
    }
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
