// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh board — an autopilot finds words on the grid and
// spells them, following the chain rule — so every frame is what a short game
// really looks like, and a seeded game always gives the same frame.
import { findWord, pathWord } from './grid.js';
import { clearSelection, submitSelection, tick } from './state.js';

const PLAY_SECONDS = 45;
const STEP = 0.5;
const WORD_EVERY = 1.2;

/** Let the autopilot play for `seconds` of game time, spelling a word when it can. */
function autoPlay(game, seconds) {
  let elapsed = 0;
  let sinceWord = WORD_EVERY;
  while (elapsed < seconds && !game.over) {
    tick(game, STEP);
    elapsed += STEP;
    sinceWord += STEP;
    if (sinceWord >= WORD_EVERY) {
      sinceWord = 0;
      // A word that keeps the chain going first; when the board holds none,
      // any good word still scores — at x1, with the chain reset — exactly
      // as a player would break a dead chain on purpose.
      const path = findWord(game.grid, game.chain.lastLetter) ?? findWord(game.grid, null);
      if (path !== null) {
        game.selection = [...path];
        submitSelection(game, elapsed);
      }
    }
  }
  return elapsed;
}

/**
 * Set `game` to the named scene (start, play or end) and return the screen to
 * draw. The play scene leaves a word half-built on the board, mid-selection,
 * so the shot shows the path, the word and the chain at once.
 */
export function stageShot(name, game) {
  clearSelection(game);
  if (name !== 'play' && name !== 'end') {
    return 'title';
  }
  if (name === 'play') {
    const elapsed = autoPlay(game, PLAY_SECONDS);
    const path = findWord(game.grid, game.chain.lastLetter) ?? findWord(game.grid, null);
    if (path !== null) game.selection = [...path];
    const selWord = path !== null ? pathWord(game.grid, path) : '';
    const next = game.chain.lastLetter === null ? 'any letter' : `'${game.chain.lastLetter.toUpperCase()}'`;
    if (selWord.length >= 6) {
      game.feedback = { text: `${selWord.toUpperCase()} is ${selWord.length} letters — BLAST ready: SPELL pops the neighbours too.`, tone: 'good', until: Infinity };
    } else {
      const chainShown = Math.min(6, Math.max(1, game.chain.chain));
      const blastNote = game.chain.blasts > 0 ? ` · ${game.chain.blasts} BLAST${game.chain.blasts === 1 ? '' : 's'} so far` : '';
      game.feedback = { text: `Chain x${chainShown}${blastNote} — next word starts with ${next}.`, tone: 'info', until: Infinity };
    }
    return 'play';
  }
  autoPlay(game, 600);
  game.feedback = { text: '', tone: 'info', until: 0 };
  return 'over';
}
