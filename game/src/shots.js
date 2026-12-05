// The screenshot scenes behind ?shot=start|play|end. Each one plays the
// real rules forward from a fresh board — an autopilot finds words on the
// grid and spells them, following the chain rule — so every frame is what a
// short game really looks like, and a seeded game always gives the same
// frame.
//
// The two scenes are staged at different paces on purpose. The play scene
// is a busy mid-game at 45 seconds: the autopilot spells quickly, so the
// cover shows a full chain, a rich word list and several BLASTs. The end
// scene is a whole round played the way a person plays it — about one word
// every three seconds — so the end screen's word count reads like a human
// round (twenty-odd words) instead of a machine-gun sixty.
import { findWord, pathWord } from './grid.js';
import { clearSelection, submitSelection, tick } from './state.js';

const PLAY_SECONDS = 45;
const STEP = 0.5;
const PLAY_WORD_EVERY = 1.2;
const END_WORD_EVERY = 3.2;

/**
 * Let the autopilot play for `seconds` of game time, spelling a word every
 * `wordEvery` seconds when it can. A word that keeps the chain going comes
 * first; when the board holds none, any good word still scores — at x1,
 * with the chain reset — exactly as a player would break a dead chain on
 * purpose.
 */
function autoPlay(game, seconds, wordEvery) {
  let elapsed = 0;
  let sinceWord = wordEvery;
  while (elapsed < seconds && !game.over) {
    tick(game, STEP);
    elapsed += STEP;
    sinceWord += STEP;
    if (sinceWord >= wordEvery) {
      sinceWord = 0;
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
 * Set `game` to the named scene (start, play or end) and return the screen
 * to draw. The play scene leaves a word half-built on the board, mid-
 * selection, so the shot shows the path, the word and the chain at once;
 * a 6-7 letter selection is staged with the BLAST feedback line, so the
 * cover shows the blast about to happen.
 */
export function stageShot(name, game) {
  clearSelection(game);
  if (name !== 'play' && name !== 'end') {
    return 'title';
  }
  if (name === 'play') {
    autoPlay(game, PLAY_SECONDS, PLAY_WORD_EVERY);
    const path = findWord(game.grid, game.chain.lastLetter) ?? findWord(game.grid, null);
    if (path !== null) game.selection = [...path];
    const selWord = path !== null ? pathWord(game.grid, path) : '';
    const next = game.chain.lastLetter === null ? 'any letter' : `'${game.chain.lastLetter.toUpperCase()}'`;
    if (selWord.length >= 6) {
      game.feedback = { text: `${selWord.toUpperCase()} is ${selWord.length} letters — BLAST ready: SPELL pops the neighbours too.`, tone: 'blast', until: Infinity };
    } else {
      const chainShown = Math.min(6, Math.max(1, game.chain.chain));
      const blastNote = game.chain.blasts > 0 ? ` · ${game.chain.blasts} BLAST${game.chain.blasts === 1 ? '' : 's'} so far` : '';
      game.feedback = { text: `Chain x${chainShown}${blastNote} — next word starts with ${next}.`, tone: 'info', until: Infinity };
    }
    return 'play';
  }
  autoPlay(game, 600, END_WORD_EVERY);
  game.feedback = { text: '', tone: 'info', until: 0 };
  return 'over';
}
