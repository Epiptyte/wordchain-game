// Pointer and keyboard input: tiles are picked by click or drag, words are
// spelled with Enter, the selection is cleared with Esc.
import { tileAtPoint, buttonAtPoint } from './render.js';

/**
 * Wire the canvas to `handlers`: onTile(row, col) when a tile is picked,
 * onSpell() for SPELL / Enter, onClear() for CLEAR / Esc, onBack() for
 * Backspace, onTap() for a click anywhere (title and game-over screens).
 */
export function createInput(canvas, handlers) {
  let dragging = false;

  function point(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  function pick(event) {
    const { x, y } = point(event);
    const button = buttonAtPoint(x, y);
    if (button === 'spell') {
      handlers.onSpell();
      return true;
    }
    if (button === 'clear') {
      handlers.onClear();
      return true;
    }
    const tile = tileAtPoint(x, y);
    if (tile !== null) {
      handlers.onTile(tile.row, tile.col);
      return true;
    }
    return false;
  }

  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    dragging = true;
    if (!pick(event)) handlers.onTap();
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const { x, y } = point(event);
    const tile = tileAtPoint(x, y);
    if (tile !== null) handlers.onTile(tile.row, tile.col);
  });
  canvas.addEventListener('pointerup', () => {
    dragging = false;
  });
  canvas.addEventListener('pointercancel', () => {
    dragging = false;
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      handlers.onSpell();
      event.preventDefault();
    } else if (event.key === 'Escape') {
      handlers.onClear();
      event.preventDefault();
    } else if (event.key === 'Backspace') {
      handlers.onBack();
      event.preventDefault();
    }
  });
}
