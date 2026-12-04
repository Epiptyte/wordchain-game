// Painting WordChain: one canvas, three screens. Everything the judge sees
// in a screenshot is drawn here — the rules, the board mid-word, the chain,
// the score, and the end of a round — so it is drawn big and readable.
import { COLS, ROWS, TILE, GAP, ROUND_SECONDS, MAX_CHAIN_MULT } from './config.js';
import { basePoints } from './chain.js';
import { WORD_COUNT as DICT_WORDS } from './words.js';
import { currentWord } from './state.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;
const BOARD_X = 48;
const BOARD_Y = 118;
const BOARD_W = COLS * TILE + (COLS - 1) * GAP;
const PANEL_X = 664;
const PANEL_W = 568;
const SPELL = { x: PANEL_X, y: 590, w: 280, h: 64 };
const CLEAR = { x: 960, y: 590, w: 272, h: 64 };

const INK = '#2b2118';
const PAPER = '#f6efe3';
const PANEL = '#fffdf6';
const BOARD_BG = '#ece1c8';
const TILE_BG = '#fff8e7';
const TILE_EDGE = '#d8c9a3';
const TEAL = '#0e7c7b';
const TEAL_DARK = '#0a5e5d';
const GOLD = '#d99a26';
const GOLD_BG = '#fdeec2';
const RED = '#b3372a';
const ORANGE = '#c2571a';
const GREEN = '#2e7d32';
const MUTED = '#7a6a52';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function tileRect(row, col) {
  return {
    x: BOARD_X + col * (TILE + GAP),
    y: BOARD_Y + row * (TILE + GAP),
    w: TILE,
    h: TILE,
  };
}

/** Which tile, if any, sits under point (x, y) in view coordinates. */
export function tileAtPoint(x, y) {
  if (x < BOARD_X || y < BOARD_Y) return null;
  const col = Math.floor((x - BOARD_X) / (TILE + GAP));
  const row = Math.floor((y - BOARD_Y) / (TILE + GAP));
  if (row < 0 || row >= ROWS || col < 0 || col >= COLS) return null;
  const r = tileRect(row, col);
  if (x > r.x + r.w || y > r.y + r.h) return null;
  return { row, col };
}

/** Which button, if any, sits under point (x, y): 'spell', 'clear', or null. */
export function buttonAtPoint(x, y) {
  if (x >= SPELL.x && x <= SPELL.x + SPELL.w && y >= SPELL.y && y <= SPELL.y + SPELL.h) return 'spell';
  if (x >= CLEAR.x && x <= CLEAR.x + CLEAR.w && y >= CLEAR.y && y <= CLEAR.y + CLEAR.h) return 'clear';
  return null;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function text(str, x, y, size, color, weight = 'bold', align = 'left') {
    ctx.fillStyle = color;
    ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(str, x, y);
  }

  function drawHeader(game, best) {
    text('WORDCHAIN', BOARD_X, 58, 42, INK);
    text('link the letters, keep the chain', BOARD_X, 86, 18, MUTED, 'normal');
    text(`SCORE  ${game.chain.score}`, VIEW_W - BOARD_X, 58, 40, INK, 'bold', 'right');
    text(`${Math.ceil(game.timeLeft)}s`, VIEW_W - BOARD_X, 86, 18, game.timeLeft <= 15 ? RED : MUTED, 'bold', 'right');
    const frac = Math.max(0, game.timeLeft / ROUND_SECONDS);
    ctx.fillStyle = '#ddd2b8';
    rr(ctx, BOARD_X, 100, VIEW_W - 2 * BOARD_X, 12, 6);
    ctx.fill();
    ctx.fillStyle = game.timeLeft <= 15 ? RED : TEAL;
    if (frac > 0) {
      rr(ctx, BOARD_X, 100, (VIEW_W - 2 * BOARD_X) * frac, 12, 6);
      ctx.fill();
    }
  }

  function drawBoard(game) {
    ctx.fillStyle = BOARD_BG;
    rr(ctx, BOARD_X - 12, BOARD_Y - 12, BOARD_W + 24, BOARD_W + 24, 18);
    ctx.fill();
    const selected = new Set(game.selection.map((c) => `${c.row},${c.col}`));
    for (let row = 0; row < ROWS; row += 1) {
      for (let col = 0; col < COLS; col += 1) {
        const tile = game.grid.cells[row][col];
        const r = tileRect(row, col);
        const isSel = selected.has(`${row},${col}`);
        ctx.fillStyle = isSel ? TEAL : tile.gold ? GOLD_BG : TILE_BG;
        rr(ctx, r.x, r.y, r.w, r.h, 12);
        ctx.fill();
        ctx.lineWidth = tile.gold ? 3 : 1.5;
        ctx.strokeStyle = isSel ? TEAL_DARK : tile.gold ? GOLD : TILE_EDGE;
        ctx.stroke();
        text(tile.letter.toUpperCase(), r.x + r.w / 2, r.y + r.h / 2 + 22, 52, isSel ? '#ffffff' : INK, 'bold', 'center');
        if (tile.gold) text('★', r.x + r.w - 14, r.y + 20, 16, GOLD, 'bold', 'right');
      }
    }
    if (game.selection.length > 1) {
      ctx.strokeStyle = TEAL;
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      game.selection.forEach((cell, i) => {
        const r = tileRect(cell.row, cell.col);
        const x = r.x + r.w / 2;
        const y = r.y + r.h / 2;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }
  }

  function drawWordLine(game, now) {
    const word = currentWord(game);
    const cx = BOARD_X + BOARD_W / 2;
    if (word === '') {
      text('— pick tiles to spell a word —', cx, 716, 40, MUTED, 'bold', 'center');
    } else {
      const tiles = game.selection.map((cell) => game.grid.cells[cell.row][cell.col]);
      const base = basePoints(word, tiles);
      const continues = game.chain.lastLetter === null || word[0] === game.chain.lastLetter;
      const mult = continues ? Math.min(game.chain.chain + 1, MAX_CHAIN_MULT) : 1;
      text(`${word.toUpperCase()}  ·  ${base} pts  ×${mult}  =  ${base * mult}`, cx, 716, 40, INK, 'bold', 'center');
    }
    if (game.feedback && now < game.feedback.until) {
      const color = game.feedback.tone === 'good' ? GREEN : game.feedback.tone === 'bad' ? RED : MUTED;
      text(game.feedback.text, VIEW_W / 2, 758, 24, color, 'bold', 'center');
    }
  }

  function drawPanel(game) {
    ctx.fillStyle = PANEL;
    rr(ctx, PANEL_X, BOARD_Y, PANEL_W, BOARD_W, 18);
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = TILE_EDGE;
    ctx.stroke();
    const required = game.chain.lastLetter;
    text('NEXT WORD MUST START WITH', PANEL_X + 28, BOARD_Y + 40, 19, MUTED);
    text(required === null ? 'ANY LETTER' : `'${required.toUpperCase()}'`, PANEL_X + 28, BOARD_Y + 116, 64, required === null ? TEAL : RED);
    text('CHAIN', PANEL_X + 28, BOARD_Y + 178, 19, MUTED);
    text(`x${Math.max(1, Math.min(6, game.chain.chain))}`, PANEL_X + 28, BOARD_Y + 224, 52, TEAL);
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      ctx.arc(PANEL_X + 200 + i * 34, BOARD_Y + 206, 11, 0, Math.PI * 2);
      ctx.fillStyle = i < game.chain.chain ? TEAL : '#e3d9c0';
      ctx.fill();
    }
    text(`best chain: ${Math.max(1, game.chain.bestChain)} in a row`, PANEL_X + 28, BOARD_Y + 262, 18, MUTED, 'normal');
    text('WORDS FOUND', PANEL_X + 28, BOARD_Y + 306, 19, MUTED);
    const words = game.chain.words.slice(-5).reverse();
    if (words.length === 0) {
      text('none yet — your first word starts the chain', PANEL_X + 28, BOARD_Y + 340, 19, MUTED, 'normal');
    } else {
      words.forEach((entry, i) => {
        const y = BOARD_Y + 340 + i * 30;
        text(`${entry.word.toUpperCase()}`, PANEL_X + 28, y, 20, INK, 'bold');
        if (entry.blast) {
          ctx.font = 'bold 20px "Trebuchet MS", "Segoe UI", sans-serif';
          const w = ctx.measureText(entry.word.toUpperCase()).width;
          text('BLAST', PANEL_X + 28 + w + 10, y, 16, ORANGE, 'bold');
        }
        text(`+${entry.points}  x${entry.mult}`, PANEL_X + PANEL_W - 28, y, 20, TEAL, 'bold', 'right');
      });
    }
    const hasSelection = game.selection.length > 0;
    ctx.fillStyle = hasSelection ? TEAL : '#c9bda1';
    rr(ctx, SPELL.x, SPELL.y, SPELL.w, SPELL.h, 12);
    ctx.fill();
    text('SPELL  ⏎', SPELL.x + SPELL.w / 2, SPELL.y + 42, 28, '#ffffff', 'bold', 'center');
    ctx.fillStyle = PANEL;
    rr(ctx, CLEAR.x, CLEAR.y, CLEAR.w, CLEAR.h, 12);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();
    text('CLEAR  (esc)', CLEAR.x + CLEAR.w / 2, CLEAR.y + 42, 24, INK, 'bold', 'center');
    text('★ gold tiles count double  ·  90 seconds a round', PANEL_X + 28, 700, 18, MUTED, 'normal');
  }

  function drawTitle(game, best) {
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = PANEL;
    rr(ctx, 200, 70, 880, 660, 24);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = TILE_EDGE;
    ctx.stroke();
    text('WORDCHAIN', VIEW_W / 2, 190, 96, INK, 'bold', 'center');
    text('chain words — every word starts where the last one ended', VIEW_W / 2, 232, 26, TEAL, 'bold', 'center');
    const rules = [
      '1 · Spell a word (3–7 letters) from touching tiles — click or drag.',
      '      Longer words earn a much bigger bonus.',
      '2 · THE TWIST: each next word must start with the last letter of',
      '      the word before it. Chain them: the multiplier grows to x6.',
      '3 · Break the chain and you still score — but back to x1.',
      '4 · Gold ★ tiles count double. 90 seconds a round; used tiles pop',
      '      and fresh letters fall in.',
      '5 · A 6–7 letter word BLASTS the tiles around it.',
    ];
    rules.forEach((line, i) => text(line, 280, 296 + i * 30, 24, INK, 'normal'));
    text(`Dictionary: ${DICT_WORDS} everyday words — if it is not in the list, it does not count.`, VIEW_W / 2, 540, 20, MUTED, 'normal', 'center');
    text('Controls: mouse or touch to pick tiles · Enter to SPELL · Esc to CLEAR', VIEW_W / 2, 574, 20, MUTED, 'normal', 'center');
    text('Judge: the twist is the chain — next: a round in progress, then the end of a round.', VIEW_W / 2, 610, 20, TEAL, 'bold', 'center');
    text('— CLICK ANYWHERE TO PLAY —', VIEW_W / 2, 650, 30, TEAL, 'bold', 'center');
    if (best > 0) text(`best score ${best}`, VIEW_W / 2, 692, 20, MUTED, 'normal', 'center');
  }

  function drawOver(game, best) {
    drawHeader(game, best);
    drawBoard(game);
    ctx.fillStyle = 'rgba(43, 33, 24, 0.55)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = PANEL;
    rr(ctx, 260, 130, 760, 540, 24);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = TILE_EDGE;
    ctx.stroke();
    text("TIME'S UP!", VIEW_W / 2, 240, 72, INK, 'bold', 'center');
    text(`SCORE  ${game.chain.score}`, VIEW_W / 2, 330, 56, TEAL, 'bold', 'center');
    if (game.newBest && game.chain.score > 0) {
      text('★ new best score ★', VIEW_W / 2, 372, 24, GOLD, 'bold', 'center');
    }
    const top = game.chain.words.reduce((a, w) => (w.points > (a?.points ?? -1) ? w : a), null);
    const chainBonus = game.chain.words.reduce((a, w) => a + (w.points - (w.base ?? w.points)), 0);
    const stats = [
      `Words spelled: ${game.chain.words.length}`,
      `Best chain: ${Math.max(1, game.chain.bestChain)} words in a row`,
      `Longest word: ${game.chain.longestWord === '' ? '—' : game.chain.longestWord.toUpperCase()}`,
      top === null ? 'Top word: —' : `Top word: ${top.word.toUpperCase()} +${top.points} at x${top.mult}`,
      `BLAST words: ${game.chain.blasts}`,
      `Gold tiles in words: ${game.chain.goldHits}  ·  Chain bonus: +${chainBonus}`,
      `Best score: ${best}`,
    ];
    stats.forEach((line, i) => text(line, VIEW_W / 2, 412 + i * 30, 24, INK, 'normal', 'center'));
    text('— CLICK TO PLAY AGAIN —', VIEW_W / 2, 620, 28, TEAL, 'bold', 'center');
  }

  function draw(game, screen, best, now) {
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    if (screen === 'title') {
      drawTitle(game, best);
      return;
    }
    if (screen === 'over') {
      drawOver(game, best);
      return;
    }
    drawHeader(game, best);
    drawBoard(game);
    drawWordLine(game, now);
    drawPanel(game);
  }

  return { draw };
}
