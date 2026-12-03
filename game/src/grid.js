// The letter grid: what it holds, how tiles pop and refill, and how a word is
// found on it (the autopilot that stages screenshots uses the same search a
// player does by eye).
import { COLS, ROWS, GOLD_CHANCE, LETTER_BAG, MAX_WORD } from './config.js';
import { WORDS, isWord } from './words.js';

/** Every prefix of every dictionary word, so the search prunes dead paths early. */
const PREFIXES = new Set();
for (const word of WORDS) {
  for (let i = 1; i < word.length; i += 1) PREFIXES.add(word.slice(0, i));
}

/** A fresh tile: a letter from the bag, gold sometimes (double letter points). */
function drawTile(random) {
  return { letter: random.pick(LETTER_BAG), gold: random.chance(GOLD_CHANCE) };
}

/** A fresh board, dealt from `random`. */
export function createGrid(random) {
  const cells = [];
  for (let row = 0; row < ROWS; row += 1) {
    const line = [];
    for (let col = 0; col < COLS; col += 1) line.push(drawTile(random));
    cells.push(line);
  }
  return { random, cells };
}

const VOWELS = 'aeiou';

/**
 * Keep at least `min` vowels on the board: swap consonant tiles for vowels.
 * A board starved of vowels is how dead boards happen, so the refill keeps
 * a floor instead of trusting the bag alone. Gold flags stay as they are.
 */
export function ensureVowels(grid, min = 4) {
  let vowels = 0;
  const consonants = [];
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const tile = grid.cells[row][col];
      if (VOWELS.includes(tile.letter)) vowels += 1;
      else consonants.push(tile);
    }
  }
  while (vowels < min && consonants.length > 0) {
    const tile = consonants.splice(grid.random.int(consonants.length), 1)[0];
    tile.letter = VOWELS[grid.random.int(VOWELS.length)];
    vowels += 1;
  }
}

/** The tile at (row, col), or null outside the board. */
export function tileAt(grid, row, col) {
  if (row < 0 || row >= ROWS || col < 0 || col >= COLS) return null;
  return grid.cells[row][col];
}

/** True when two cells touch, sides or corners included. */
export function areAdjacent(a, b) {
  return Math.abs(a.row - b.row) <= 1 && Math.abs(a.col - b.col) <= 1 &&
    !(a.row === b.row && a.col === b.col);
}

/** The word spelled by a path of cells, in order. */
export function pathWord(grid, path) {
  return path.map((cell) => grid.cells[cell.row][cell.col].letter).join('');
}

/**
 * Pop the tiles on `path`: tiles above fall down and fresh ones drop in from
 * the top, so the board is always full.
 */
export function popPath(grid, path) {
  const taken = new Set(path.map((cell) => `${cell.row},${cell.col}`));
  for (let col = 0; col < COLS; col += 1) {
    const kept = [];
    for (let row = ROWS - 1; row >= 0; row -= 1) {
      if (!taken.has(`${row},${col}`)) kept.push(grid.cells[row][col]);
    }
    let row = ROWS - 1;
    for (const tile of kept) {
      grid.cells[row][col] = tile;
      row -= 1;
    }
    while (row >= 0) {
      grid.cells[row][col] = drawTile(grid.random);
      row -= 1;
    }
  }
}

/**
 * Find a word on the board: a path of adjacent, never-reused tiles spelling a
 * dictionary word. Prefers a word starting with `startLetter` (the chain
 * rule) and longer words over shorter ones. Returns the path, or null.
 */
export function findWord(grid, startLetter) {
  const wanted = startLetter === null ? null : startLetter;
  for (let length = MAX_WORD; length >= 3; length -= 1) {
    for (let row = 0; row < ROWS; row += 1) {
      for (let col = 0; col < COLS; col += 1) {
        const first = grid.cells[row][col].letter;
        if (wanted !== null && first !== wanted) continue;
        const found = searchFrom(grid, row, col, length, wanted !== null);
        if (found !== null) return found;
      }
    }
  }
  return null;
}

/** Depth-first search for a word of `length` starting at (row, col). */
function searchFrom(grid, row, col, length, mustStartHere) {
  const used = new Set([`${row},${col}`]);
  const path = [{ row, col }];
  return extend(grid, path, used, length);
}

function extend(grid, path, used, length) {
  if (path.length === length) {
    return isWord(pathWord(grid, path)) ? [...path] : null;
  }
  // Prune: no dictionary word starts with the letters picked so far.
  if (!PREFIXES.has(pathWord(grid, path))) return null;
  const last = path[path.length - 1];
  for (let dr = -1; dr <= 1; dr += 1) {
    for (let dc = -1; dc <= 1; dc += 1) {
      if (dr === 0 && dc === 0) continue;
      const row = last.row + dr;
      const col = last.col + dc;
      if (row < 0 || row >= ROWS || col < 0 || col >= COLS) continue;
      if (used.has(`${row},${col}`)) continue;
      used.add(`${row},${col}`);
      path.push({ row, col });
      const found = extend(grid, path, used, length);
      if (found !== null) return found;
      path.pop();
      used.delete(`${row},${col}`);
    }
  }
  return null;
}
