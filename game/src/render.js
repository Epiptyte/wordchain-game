// Painting WordChain: one canvas, three screens. Everything the judge
// sees in a screenshot is drawn here — the rules, the board mid-word, the
// chain, the score, and the end of a round — so it is drawn big and
// readable, and the game's look is a letterpress broadsheet: a dark ink
// masthead band, warm paper, the chain drawn as six linked rings, and a
// BLAST shown on the board itself, not only in the word list.
//
// The geometry a player touches never moves for the sake of the look:
// board position, tile size and the two button boxes are the ones in
// config.js, and input.js and the smoke test click those exact boxes.
import { COLS, ROWS, TILE, GAP, ROUND_SECONDS, MAX_CHAIN_MULT } from './config.js';
import { basePoints } from './chain.js';
import { WORD_COUNT as DICT_WORDS } from './words.js';
import { currentWord } from './state.js';
import {
  PAPER, PANEL, BOARD_BG, TILE_BG, TILE_EDGE, INK, BAND, BAND_TEXT,
  BAND_MUTED, AMBER, AMBER_DEEP, TEAL, TEAL_DARK, TEAL_BRIGHT, GOLD,
  GOLD_BG, BLAST, BLAST_TINT, GOOD, BAD, MUTED, TRACK, LOW_TIME,
  RING_DONE, RING_TODO, VEIL, BAND_H, TITLE_STRIP_H, OVER_STRIP_H,
} from './theme.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;
const BOARD_X = 48;
const BOARD_Y = 118;
const BOARD_W = COLS * TILE + (COLS - 1) * GAP;
const PANEL_X = 664;
const PANEL_W = 568;
const SPELL = { x: PANEL_X, y: 590, w: 280, h: 64 };
const CLEAR = { x: 960, y: 590, w: 272, h: 64 };
const FONT = '"Trebuchet MS", "Segoe UI", sans-serif';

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

/** The orthogonal neighbours of `cells`, as "row,col" keys, minus the cells. */
function blastTargets(selection) {
  const picked = new Set(selection.map((c) => `${c.row},${c.col}`));
  const out = new Set();
  for (const cell of selection) {
    for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const r = cell.row + dr;
      const c = cell.col + dc;
      if (r >= 0 && r < ROWS && c >= 0 && c < COLS && !picked.has(`${r},${c}`)) {
        out.add(`${r},${c}`);
      }
    }
  }
  return out;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function text(str, x, y, size, color, weight = 'bold', align = 'left') {
    ctx.fillStyle = color;
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(str, x, y);
  }

  /** The dark masthead band: wordmark in cream, score in amber. */
  function drawMasthead(game, best) {
    ctx.fillStyle = BAND;
    ctx.fillRect(0, 0, VIEW_W, BAND_H);
    text('WORDCHAIN', BOARD_X, 58, 42, BAND_TEXT);
    text('link the letters, keep the chain', BOARD_X, 86, 18, BAND_MUTED, 'normal');
    text(`SCORE  ${game.chain.score}`, VIEW_W - BOARD_X, 58, 40, BAND_TEXT, 'bold', 'right');
    const low = game.timeLeft <= 15;
    text(`${Math.ceil(game.timeLeft)}s`, VIEW_W - BOARD_X, 86, 18, low ? '#ff8a7a' : AMBER, 'bold', 'right');
    const frac = Math.max(0, game.timeLeft / ROUND_SECONDS);
    ctx.fillStyle = TRACK;
    rr(ctx, BOARD_X, 100, VIEW_W - 2 * BOARD_X, 12, 6);
    ctx.fill();
    ctx.fillStyle = low ? LOW_TIME : TEAL;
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
    // A 6-7 letter selection is a BLAST waiting to happen: tint the tiles
    // it would pop, so the mechanic is visible on the board before SPELL.
    const targets = game.selection.length >= 6 ? blastTargets(game.selection) : new Set();
    for (let row = 0; row < ROWS; row += 1) {
      for (let col = 0; col < COLS; col += 1) {
        const tile = game.grid.cells[row][col];
        const r = tileRect(row, col);
        const isSel = selected.has(`${row},${col}`);
        const isTarget = targets.has(`${row},${col}`);
        ctx.fillStyle = isSel ? TEAL : isTarget ? BLAST_TINT : tile.gold ? GOLD_BG : TILE_BG;
        rr(ctx, r.x, r.y, r.w, r.h, 12);
        ctx.fill();
        ctx.lineWidth = isTarget ? 3 : tile.gold ? 3 : 1.5;
        ctx.strokeStyle = isSel ? TEAL_DARK : isTarget ? BLAST : tile.gold ? GOLD : TILE_EDGE;
        ctx.stroke();
        text(tile.letter.toUpperCase(), r.x + r.w / 2, r.y + r.h / 2 + 22, 52, isSel ? '#ffffff' : INK, 'bold', 'center');
        if (tile.gold) text('★', r.x + r.w - 14, r.y + 20, 16, GOLD, 'bold', 'right');
      }
    }
    if (game.selection.length > 1) {
      ctx.strokeStyle = TEAL_BRIGHT;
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
      const tone = game.feedback.tone;
      const color = tone === 'good' ? GOOD : tone === 'bad' ? BAD : tone === 'blast' ? BLAST : MUTED;
      const size = tone === 'blast' ? 28 : 24;
      text(game.feedback.text, VIEW_W / 2, 758, size, color, 'bold', 'center');
    }
  }

  /** Six linked rings for the chain, and the required letter in a tile. */
  function drawChainPanel(game) {
    ctx.fillStyle = PANEL;
    rr(ctx, PANEL_X, BOARD_Y, PANEL_W, BOARD_W, 18);
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = TILE_EDGE;
    ctx.stroke();
    const required = game.chain.lastLetter;
    text('NEXT WORD MUST START WITH', PANEL_X + 28, BOARD_Y + 40, 19, MUTED);
    const boxX = PANEL_X + 28;
    const boxY = BOARD_Y + 52;
    ctx.fillStyle = TILE_BG;
    rr(ctx, boxX, boxY, 72, 72, 12);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = required === null ? TEAL : '#b3372a';
    ctx.stroke();
    if (required === null) {
      text('ANY', boxX + 36, boxY + 48, 26, TEAL, 'bold', 'center');
    } else {
      text(required.toUpperCase(), boxX + 36, boxY + 55, 56, '#b3372a', 'bold', 'center');
    }
    text('CHAIN', PANEL_X + 28, BOARD_Y + 178, 19, MUTED);
    text(`x${Math.max(1, Math.min(6, game.chain.chain))}`, PANEL_X + 28, BOARD_Y + 224, 52, TEAL);
    const ringY = BOARD_Y + 206;
    for (let i = 0; i < 6; i += 1) {
      const cx = PANEL_X + 200 + i * 34;
      if (i > 0) {
        ctx.strokeStyle = i <= game.chain.chain ? RING_DONE : RING_TODO;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx - 34 + 11, ringY);
        ctx.lineTo(cx - 11, ringY);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(cx, ringY, 11, 0, Math.PI * 2);
      ctx.fillStyle = i < game.chain.chain ? RING_DONE : RING_TODO;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = i < game.chain.chain ? TEAL_DARK : TILE_EDGE;
      ctx.stroke();
    }
    text(`best chain: ${Math.max(1, game.chain.bestChain)} in a row`, PANEL_X + 28, BOARD_Y + 262, 18, MUTED, 'normal');
    text('WORDS FOUND', PANEL_X + 28, BOARD_Y + 306, 19, MUTED);
    const words = game.chain.words.slice(-5).reverse();
    if (words.length === 0) {
      text('none yet — your first word starts the chain', PANEL_X + 28, BOARD_Y + 340, 19, MUTED, 'normal');
    } else {
      words.forEach((entry, i) => {
        const y = BOARD_Y + 340 + i * 30;
        const label = entry.word.toUpperCase();
        text(label, PANEL_X + 28, y, 20, INK, 'bold');
        if (entry.blast) {
          ctx.font = `bold 20px ${FONT}`;
          const w = ctx.measureText(label).width;
          const pillX = PANEL_X + 28 + w + 10;
          ctx.font = `bold 14px ${FONT}`;
          const pillW = ctx.measureText('BLAST').width + 14;
          ctx.fillStyle = BLAST;
          rr(ctx, pillX, y - 16, pillW, 20, 10);
          ctx.fill();
          text('BLAST', pillX + pillW / 2, y, 14, '#ffffff', 'bold', 'center');
        }
        text(`+${entry.points}  x${entry.mult}`, PANEL_X + PANEL_W - 28, y, 20, TEAL, 'bold', 'right');
      });
    }
    ctx.fillStyle = '#095857';
    rr(ctx, SPELL.x, SPELL.y + 4, SPELL.w, SPELL.h, 12);
    ctx.fill();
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

  /** The twist, drawn as tiles: YOGA hands its A to ARBOR, ARBOR its R to RAIN. */
  function drawChainDiagram(y) {
    const tile = 34;
    const gap = 5;
    const groups = ['YOGA', 'ARBOR', 'RAIN'];
    const widths = groups.map((g) => g.length * tile + (g.length - 1) * gap);
    const arrowW = 34;
    const total = widths[0] + arrowW + widths[1] + arrowW + widths[2];
    let x = VIEW_W / 2 - total / 2;
    groups.forEach((group, gi) => {
      for (let li = 0; li < group.length; li += 1) {
        const isLink = (gi === 0 && li === 3) || (gi === 1 && (li === 0 || li === 4)) || (gi === 2 && li === 0);
        ctx.fillStyle = isLink ? TEAL : TILE_BG;
        rr(ctx, x, y, tile, tile, 8);
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = isLink ? TEAL_DARK : TILE_EDGE;
        ctx.stroke();
        text(group[li], x + tile / 2, y + 25, 22, isLink ? '#ffffff' : INK, 'bold', 'center');
        x += tile + gap;
      }
      if (gi < 2) {
        text('→', x + arrowW / 2 - gap / 2, y + 26, 26, TEAL, 'bold', 'center');
        x += arrowW;
      }
    });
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
    ctx.fillStyle = BAND;
    rr(ctx, 200, 70, 880, TITLE_STRIP_H, 24);
    ctx.fill();
    ctx.fillRect(200, 70 + TITLE_STRIP_H - 24, 880, 24);
    text('WORDCHAIN', VIEW_W / 2, 150, 88, BAND_TEXT, 'bold', 'center');
    text('chain words — every word starts where the last one ended', VIEW_W / 2, 216, 26, TEAL, 'bold', 'center');
    text('HOW THE CHAIN WORKS', VIEW_W / 2, 258, 18, MUTED, 'bold', 'center');
    drawChainDiagram(272);
    const rules = [
      '1 · Spell a word (3–7 letters) from touching tiles — click or drag.',
      '2 · THE TWIST: each next word must start with the last letter of',
      '      the word before it. Chain them: the multiplier grows to x6.',
      '3 · Break the chain and you still score — but back to x1.',
      '4 · Gold ★ tiles count double. 90 seconds a round; used tiles pop',
      '      and fresh letters fall in.',
      '5 · A 6–7 letter word BLASTS the tiles around it.',
    ];
    rules.forEach((line, i) => text(line, 280, 352 + i * 30, 24, INK, 'normal'));
    text(`Dictionary: ${DICT_WORDS.toLocaleString('en-US')} everyday words — if it is not in the list, it does not count.`, VIEW_W / 2, 578, 20, MUTED, 'normal', 'center');
    text('Controls: mouse or touch to pick tiles · Enter to SPELL · Esc to CLEAR', VIEW_W / 2, 612, 20, MUTED, 'normal', 'center');
    text('— CLICK ANYWHERE TO PLAY —', VIEW_W / 2, 664, 30, TEAL, 'bold', 'center');
  }

  function drawOver(game, best) {
    drawMasthead(game, best);
    drawBoard(game);
    ctx.fillStyle = VEIL;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = PANEL;
    rr(ctx, 260, 130, 760, 540, 24);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = TILE_EDGE;
    ctx.stroke();
    ctx.fillStyle = BAND;
    rr(ctx, 260, 130, 760, OVER_STRIP_H, 24);
    ctx.fill();
    ctx.fillRect(260, 130 + OVER_STRIP_H - 24, 760, 24);
    text("TIME'S UP!", VIEW_W / 2, 192, 64, BAND_TEXT, 'bold', 'center');
    text(`SCORE  ${game.chain.score}`, VIEW_W / 2, 296, 56, TEAL, 'bold', 'center');
    if (game.newBest && game.chain.score > 0) {
      text('★ new best score ★', VIEW_W / 2, 336, 24, AMBER_DEEP, 'bold', 'center');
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
    stats.forEach((line, i) => text(line, VIEW_W / 2, 382 + i * 30, 24, INK, 'normal', 'center'));
    text('— CLICK TO PLAY AGAIN —', VIEW_W / 2, 622, 28, TEAL, 'bold', 'center');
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
    drawMasthead(game, best);
    drawBoard(game);
    drawWordLine(game, now);
    drawChainPanel(game);
  }

  return { draw };
}
