// Ember Banner entry point: mouse/keyboard input and the frame loop.

import {
  newGame, update, activeUnit, doMove, doAttack, endTurn, undoMove,
  unitAt, COLS, ROWS,
} from './world.js';
import { draw, TILE, OX, OY } from './render.js';

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
let g = newGame(0);
window.EmberBanner = () => g; // devtools handle
window.EmberBannerNew = (chapter) => { g = newGame(chapter); return g; };

function eventTile(e) {
  const rect = canvas.getBoundingClientRect();
  const px = (e.clientX - rect.left) * (1280 / rect.width);
  const py = (e.clientY - rect.top) * (720 / rect.height);
  const x = Math.floor((px - OX) / TILE);
  const y = Math.floor((py - OY) / TILE);
  if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return null;
  return { x, y };
}

canvas.addEventListener('pointermove', (e) => { g.hover = eventTile(e); });

canvas.addEventListener('click', (e) => {
  if (g.phase === 'won' || g.phase === 'lost' || g.phase === 'campaign') {
    advance();
    return;
  }
  const tile = eventTile(e);
  const u = activeUnit(g);
  if (!tile || !u || u.side !== 'player') return;
  const clicked = unitAt(g, tile.x, tile.y);
  if (clicked && g.targets.some((t) => t.id === clicked.id)) {
    doAttack(g, clicked);
    return;
  }
  if (g.phase === 'move' && g.reachable.has(`${tile.x},${tile.y}`)) {
    doMove(g, tile.x, tile.y);
  }
});

function advance() {
  if (g.phase === 'won') g = newGame(g.chapter + 1);
  else if (g.phase === 'campaign') g = newGame(0);
  else if (g.phase === 'lost') g = newGame(g.chapter);
}

window.addEventListener('keydown', (e) => {
  const u = activeUnit(g);
  if (e.code === 'Space') { e.preventDefault(); advance(); }
  if (!u || u.side !== 'player') return;
  if (e.code === 'KeyW') endTurn(g);
  if (e.code === 'KeyU') undoMove(g);
});

let prev = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - prev) / 1000);
  prev = now;
  update(g, dt);
  draw(ctx, g);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
