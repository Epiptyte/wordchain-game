// Boot and the one loop: input is read as it comes, the clock advances in
// real time, and the renderer paints what is there. The game moves between
// three screens: title, play and game over.
//
// ?seed=N fixes the board. ?shot=start|play|end (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, ROUND_SECONDS } from './config.js';
import { createGame, clearSelection, selectTile, submitSelection, tick, unselectLast } from './state.js';
import { createInput } from './input.js';
import { createRenderer, VIEW_W, VIEW_H } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const renderer = createRenderer(canvas);
let game = createGame(seed);
let screen = 'title';
let best = readBest();
let startedWithSeed = false;

// A small handle for automated checks (and for a player poking at the game
// from the console): the live round and the screen it is on.
window.__wordchain = {
  get game() { return game; },
  get screen() { return screen; },
  get best() { return best; },
};

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function nowSeconds() {
  return performance.now() / 1000;
}

function startRound() {
  // The first round of a ?seed=N visit uses that seed, so a fixed board can
  // be replayed; later rounds deal a fresh random board.
  const useSeed = !startedWithSeed && Number.isInteger(seedParam);
  startedWithSeed = true;
  game = createGame(useSeed ? seedParam : Math.floor(Math.random() * 4294967296));
  screen = 'play';
  announce('Round started. 90 seconds. Spell a word to start the chain.');
}

function announce(message) {
  status.textContent = message;
}

function runShot(name) {
  screen = stageShot(name, game);
  if (screen === 'over') best = Math.max(best, game.chain.score);
  let painted = 0;
  function paint() {
    renderer.draw(game, screen, best, 0);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  createInput(canvas, {
    onTile(row, col) {
      if (screen !== 'play') return;
      selectTile(game, row, col);
    },
    onSpell() {
      if (screen === 'title') {
        startRound();
        return;
      }
      if (screen === 'over') {
        startRound();
        return;
      }
      if (game.selection.length === 0) return;
      const result = submitSelection(game, nowSeconds());
      if (result.ok) announce(result.message);
    },
    onClear() {
      if (screen === 'play') clearSelection(game);
    },
    onBack() {
      if (screen === 'play') unselectLast(game);
    },
    onTap() {
      if (screen === 'title' || screen === 'over') startRound();
    },
  });

  let last = performance.now();
  function frame(nowMs) {
    const dt = Math.min(0.25, (nowMs - last) / 1000);
    last = nowMs;
    if (screen === 'play') {
      tick(game, dt);
      if (game.over) {
        screen = 'over';
        if (game.chain.score > best) {
          best = game.chain.score;
          saveBest(best);
        }
        announce(`Time's up. Score ${game.chain.score}, best chain x${Math.max(1, game.chain.bestChain)}.`);
      }
    }
    renderer.draw(game, screen, best, nowSeconds());
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (shot !== null) runShot(shot);
else runGame();
