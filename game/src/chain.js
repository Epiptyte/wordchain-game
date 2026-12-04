// The chain rule and the score: the twist that makes WordChain its own game.
//
// Every word after the first must start with the last letter of the word
// before it. A word that keeps the chain going grows the multiplier (up to
// x6); a word that breaks it still scores, but the chain — and the
// multiplier — fall back to x1. So the board is read twice: once for any
// good word, and once for a word starting with one exact letter.
// A 6-7 letter word also BLASTS: its orthogonal neighbours pop with it,
// so long words reshape the board. Each word remembers whether it blasted,
// so the panel and the end screen can show it.
import { LETTER_POINTS, MAX_CHAIN_MULT, MIN_WORD } from './config.js';
import { isWord, letterPoints } from './words.js';

/** A fresh scoring state: no chain yet, no words found. */
export function createChain() {
  return {
    score: 0,
    chain: 0,
    bestChain: 0,
    longestWord: '',
    words: [],
    lastLetter: null,
    goldHits: 0,
    blasts: 0,
  };
}

/** Points for `word` before the multiplier: letter points plus a length bonus. */
export function basePoints(word, tiles) {
  let points = 0;
  for (let i = 0; i < word.length; i += 1) {
    let p = letterPoints(word[i]);
    if (tiles && tiles[i] && tiles[i].gold) p *= 2;
    points += p;
  }
  points += Math.max(0, word.length - MIN_WORD) * 4;
  return points;
}

/**
 * Score `word` and update the chain. Returns what the player is told:
 * whether it counted, the points, the multiplier, and the message to show.
 * `tiles` are the word's tiles, for gold doubling; `lastLetter` is the
 * letter the chain demands, or null before the first word.
 */
export function submitWord(chain, word, tiles) {
  if (word.length < MIN_WORD) {
    return { ok: false, points: 0, mult: 1, message: `Too short — words need ${MIN_WORD}+ letters.` };
  }
  if (!isWord(word)) {
    return { ok: false, points: 0, mult: 1, message: `"${word.toUpperCase()}" is not in the word list.` };
  }
  const continues = chain.lastLetter === null || word[0] === chain.lastLetter;
  const mult = continues ? Math.min(chain.chain + 1, MAX_CHAIN_MULT) : 1;
  const base = basePoints(word, tiles);
  const points = base * mult;
  const blast = word.length >= 6;
  if (tiles) chain.goldHits += tiles.filter((t) => t.gold).length;
  chain.chain = continues ? chain.chain + 1 : 1;
  chain.bestChain = Math.max(chain.bestChain, chain.chain);
  chain.score += points;
  chain.words.push({ word, points, mult, base, blast });
  if (blast) chain.blasts += 1;
  if (word.length > chain.longestWord.length) chain.longestWord = word;
  chain.lastLetter = word[word.length - 1];
  const message = continues
    ? (chain.chain > 1 ? `CHAIN x${mult}! ${word.toUpperCase()} +${points}` : `${word.toUpperCase()} +${points}`)
    : `Chain broken — ${word.toUpperCase()} +${points} at x1`;
  return { ok: true, points, mult, message };
}

/** The letter the next word must start with, or null before the first word. */
export function requiredLetter(chain) {
  return chain.lastLetter;
}
