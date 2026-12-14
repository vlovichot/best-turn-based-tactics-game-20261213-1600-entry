// Canvas painting for Ember Banner: the map, terrain, units with HP bars,
// movement and range highlights, the initiative queue, and the war log.

import { COLS, ROWS, tileAt, activeUnit, forecast } from './world.js';
import { CLASSES, TERRAIN } from './units.js';

export const TILE = 72;
export const OX = 16;
export const OY = 58;
const PANEL_X = OX + COLS * TILE + 14;

export function tileCenter(x, y) {
  return { cx: OX + x * TILE + TILE / 2, cy: OY + y * TILE + TILE / 2 };
}

export function draw(ctx, g) {
  ctx.fillStyle = '#1b1626';
  ctx.fillRect(0, 0, 1280, 720);
  drawHeader(ctx, g);
  drawMap(ctx, g);
  drawHighlights(ctx, g);
  drawUnits(ctx, g);
  drawFloats(ctx, g);
  drawPanel(ctx, g);
  if (g.phase === 'won' || g.phase === 'lost' || g.phase === 'campaign') drawEndCard(ctx, g);
}

function drawHeader(ctx, g) {
  ctx.fillStyle = '#ffd98f';
  ctx.font = 'bold 27px Georgia';
  ctx.fillText(`⚑ Ember Banner — ${g.title}`, 16, 36);
  ctx.font = '18px Georgia';
  ctx.fillStyle = '#cdbfa5';
  const foes = g.units.filter((u) => u.alive && u.side === 'enemy').length;
  ctx.fillText(`Round ${g.round} · ${foes} enemies remain`, 1010, 36);
}

const TILE_COLORS = {
  '.': ['#7d9b5a', '#749354'],
  'F': ['#4d7345', '#466a3f'],
  'H': ['#a08b5e', '#978254'],
  '~': ['#3e6b9e', '#38638f'],
  '+': ['#9a8a72', '#8f7f66'],
  '#': ['#5a5468', '#524c60'],
};

function drawMap(ctx, g) {
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const t = tileAt(g, x, y);
      const px = OX + x * TILE;
      const py = OY + y * TILE;
      ctx.fillStyle = TILE_COLORS[t][(x + y) % 2];
      ctx.fillRect(px, py, TILE, TILE);
      ctx.strokeStyle = 'rgba(20,16,30,.28)';
      ctx.strokeRect(px + 0.5, py + 0.5, TILE - 1, TILE - 1);
      const { cx, cy } = tileCenter(x, y);
      if (t === 'F') drawTree(ctx, cx, cy, x * 7 + y * 13);
      if (t === 'H') drawHill(ctx, cx, cy);
      if (t === '~') { drawWave(ctx, cx, cy, g.time, x + y); if ((x * 3 + y) % 4 === 0) drawReeds(ctx, cx - 22, cy + 8, x + y); }
      if (t === '+') drawFort(ctx, px, py);
      if (t === '#') drawWall(ctx, px, py);
    }
  }
  ctx.strokeStyle = '#0f0c18';
  ctx.lineWidth = 3;
  ctx.strokeRect(OX, OY, COLS * TILE, ROWS * TILE);
  ctx.lineWidth = 1;
}

function drawTree(ctx, cx, cy, seed) {
  for (const [dx, dy, s] of [[-14, 8, 1], [12, 12, 0.8], [0, -8, 1.15]]) {
    ctx.fillStyle = '#5d4023';
    ctx.fillRect(cx + dx - 2.5, cy + dy + 8 * s, 5, 12 * s);
    ctx.fillStyle = seed % 3 ? '#2f5c33' : '#38683c';
    ctx.beginPath();
    ctx.moveTo(cx + dx, cy + dy - 26 * s);
    ctx.lineTo(cx + dx - 15 * s, cy + dy + 12 * s);
    ctx.lineTo(cx + dx + 15 * s, cy + dy + 12 * s);
    ctx.closePath();
    ctx.fill();
  }
}

function drawHill(ctx, cx, cy) {
  ctx.fillStyle = 'rgba(90,70,40,.55)';
  ctx.beginPath();
  ctx.moveTo(cx - 26, cy + 16);
  ctx.quadraticCurveTo(cx - 6, cy - 20, cx + 8, cy + 2);
  ctx.quadraticCurveTo(cx + 18, cy - 12, cx + 28, cy + 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8e0cc';
  ctx.beginPath();
  ctx.moveTo(cx - 12, cy - 8);
  ctx.quadraticCurveTo(cx - 6, cy - 20, cx + 1, cy - 9);
  ctx.quadraticCurveTo(cx - 5, cy - 4, cx - 12, cy - 8);
  ctx.fill();
}

function drawReeds(ctx, cx, cy, seed) {
  ctx.strokeStyle = '#2c4a34';
  ctx.lineWidth = 2.6;
  for (let i = -2; i <= 2; i++) {
    const x = cx + i * 11 + (seed % 5);
    ctx.beginPath();
    ctx.moveTo(x, cy + 26);
    ctx.quadraticCurveTo(x + i * 2, cy + 2, x + i * 4, cy - 20 - Math.abs(i) * -3);
    ctx.stroke();
  }
  ctx.lineWidth = 1;
}

function drawWave(ctx, cx, cy, time, seed) {
  ctx.strokeStyle = 'rgba(220,240,255,.55)';
  ctx.lineWidth = 2.4;
  for (const dy of [-12, 6]) {
    ctx.beginPath();
    for (let i = -24; i <= 24; i += 6) {
      const yy = cy + dy + Math.sin(time * 2.4 + seed + i * 0.22) * 3;
      if (i === -24) ctx.moveTo(cx + i, yy); else ctx.lineTo(cx + i, yy);
    }
    ctx.stroke();
  }
  ctx.lineWidth = 1;
}

function drawFort(ctx, px, py) {
  ctx.fillStyle = 'rgba(70,58,44,.5)';
  ctx.fillRect(px + 8, py + 8, TILE - 16, TILE - 16);
  ctx.strokeStyle = '#6e5c42';
  ctx.lineWidth = 3;
  ctx.strokeRect(px + 8, py + 8, TILE - 16, TILE - 16);
  ctx.fillStyle = '#c23b2a';
  ctx.beginPath();
  ctx.moveTo(px + TILE / 2, py + 12);
  ctx.lineTo(px + TILE / 2 + 18, py + 19);
  ctx.lineTo(px + TILE / 2, py + 26);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 1;
}

function drawWall(ctx, px, py) {
  ctx.fillStyle = '#6a6378';
  ctx.fillRect(px + 4, py + 14, TILE - 8, TILE - 24);
  ctx.fillStyle = '#7a7288';
  for (let i = 0; i < 3; i++) ctx.fillRect(px + 6 + i * 22, py + 6, 16, 14);
  ctx.strokeStyle = 'rgba(20,16,30,.5)';
  ctx.strokeRect(px + 4, py + 14, TILE - 8, TILE - 24);
}

function drawHighlights(ctx, g) {
  const u = activeUnit(g);
  if (!u || u.side !== 'player') return;
  if (g.phase === 'move') {
    for (const key of g.reachable.keys()) {
      const [x, y] = key.split(',').map(Number);
      ctx.fillStyle = 'rgba(90,170,255,.34)';
      ctx.fillRect(OX + x * TILE + 2, OY + y * TILE + 2, TILE - 4, TILE - 4);
    }
  }
  for (const t of g.targets) {
    const { cx, cy } = tileCenter(t.x, t.y);
    ctx.strokeStyle = t.side === 'enemy' ? '#ff5040' : '#8fe388';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(cx, cy, 31 + Math.sin(g.time * 5) * 2.5, 0, 6.29);
    ctx.stroke();
    ctx.lineWidth = 1;
    if (t.side === 'enemy' && g.phase === 'act') {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 17px Georgia';
      ctx.textAlign = 'center';
      ctx.fillText(`-${forecast(g, u, t)}`, cx, cy - 38);
      ctx.textAlign = 'left';
    }
  }
  if (g.hover) {
    ctx.strokeStyle = 'rgba(255,246,224,.85)';
    ctx.lineWidth = 2.4;
    ctx.strokeRect(OX + g.hover.x * TILE + 2, OY + g.hover.y * TILE + 2, TILE - 4, TILE - 4);
    ctx.lineWidth = 1;
  }
}

function drawUnits(ctx, g) {
  const u = activeUnit(g);
  for (const unit of g.units) {
    if (!unit.alive) continue;
    let { cx, cy } = tileCenter(unit.x, unit.y);
    if (g.anim && g.anim.unit.id === unit.id) {
      const a = g.anim;
      const from = tileCenter(a.fromX, a.fromY);
      const t = Math.min(1, a.t);
      cx = from.cx + (cx - from.cx) * t;
      cy = from.cy + (cy - from.cy) * t - Math.sin(t * 3.14) * 10;
    }
    const cls = CLASSES[unit.cls];
    const isActive = u && unit.id === u.id;
    // shadow + disc
    ctx.fillStyle = 'rgba(15,12,24,.4)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 24, 24, 8, 0, 0, 6.29);
    ctx.fill();
    if (isActive) {
      ctx.strokeStyle = '#ffd23c';
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.arc(cx, cy, 30 + Math.sin(g.time * 4.4) * 2, 0, 6.29);
      ctx.stroke();
      ctx.lineWidth = 1;
      ctx.fillStyle = '#ffd23c';
      ctx.beginPath();
      ctx.moveTo(cx - 9, cy - 46 + Math.sin(g.time * 4.4) * 3);
      ctx.lineTo(cx + 9, cy - 46 + Math.sin(g.time * 4.4) * 3);
      ctx.lineTo(cx, cy - 34 + Math.sin(g.time * 4.4) * 3);
      ctx.closePath();
      ctx.fill();
    }
    const grad = ctx.createRadialGradient(cx - 8, cy - 10, 4, cx, cy, 28);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.25, cls.color);
    grad.addColorStop(1, unit.side === 'player' ? '#274b73' : '#6e2626');
    ctx.fillStyle = unit.flash > 0 ? '#ff6a55' : grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 25, 0, 6.29);
    ctx.fill();
    ctx.strokeStyle = unit.side === 'player' ? '#bcd6f5' : '#f0b0a0';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.fillStyle = '#fff8ea';
    ctx.font = '29px Georgia';
    ctx.textAlign = 'center';
    ctx.fillText(cls.icon, cx, cy + 10);
    ctx.font = 'bold 14px Georgia';
    ctx.fillStyle = '#fff8ea';
    ctx.shadowColor = 'rgba(0,0,0,.7)';
    ctx.shadowBlur = 4;
    ctx.fillText(unit.name, cx, cy - 30);
    ctx.shadowBlur = 0;
    ctx.textAlign = 'left';
    // HP bar
    const w = 48;
    ctx.fillStyle = 'rgba(10,10,18,.75)';
    ctx.fillRect(cx - w / 2, cy + 28, w, 8);
    const frac = unit.hp / unit.maxHp;
    ctx.fillStyle = frac > 0.55 ? '#7fc95e' : frac > 0.28 ? '#e8b13c' : '#e23b2e';
    ctx.fillRect(cx - w / 2 + 1, cy + 29, (w - 2) * frac, 6);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px Georgia';
    ctx.textAlign = 'center';
    ctx.fillText(`${unit.hp}`, cx, cy + 36);
    ctx.textAlign = 'left';
    if (unit.acted && !isActive) {
      ctx.fillStyle = 'rgba(20,16,30,.38)';
      ctx.beginPath();
      ctx.arc(cx, cy, 25, 0, 6.29);
      ctx.fill();
    }
  }
}

function drawFloats(ctx, g) {
  ctx.font = 'bold 24px Georgia';
  ctx.textAlign = 'center';
  for (const f of g.floats) {
    const { cx, cy } = tileCenter(f.x, f.y);
    ctx.globalAlpha = 1 - f.age / 1.25;
    ctx.fillStyle = f.color;
    ctx.shadowColor = 'rgba(0,0,0,.8)';
    ctx.shadowBlur = 5;
    ctx.fillText(f.text, cx, cy - 34 - f.age * 34);
  }
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
  ctx.textAlign = 'left';
}

function drawPanel(ctx, g) {
  const x = PANEL_X;
  const w = 1280 - x - 14;
  ctx.fillStyle = 'rgba(30,24,44,.92)';
  ctx.beginPath();
  ctx.roundRect(x, OY, w, ROWS * TILE, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,150,.4)';
  ctx.stroke();
  let y = OY + 30;
  ctx.fillStyle = '#ffd98f';
  ctx.font = 'bold 20px Georgia';
  ctx.fillText('Turn order', x + 16, y);
  y += 12;
  const u = activeUnit(g);
  const order = [u, ...g.queue.map((id) => g.units.find((t) => t.id === id))]
    .filter((t, i, arr) => t && t.alive && arr.indexOf(t) === i)
    .slice(0, 7);
  for (const t of order) {
    y += 30;
    const isActive = u && t.id === u.id;
    if (isActive) {
      ctx.fillStyle = 'rgba(255,210,60,.18)';
      ctx.beginPath();
      ctx.roundRect(x + 8, y - 22, w - 16, 28, 7);
      ctx.fill();
    }
    ctx.fillStyle = CLASSES[t.cls].color;
    ctx.beginPath();
    ctx.arc(x + 26, y - 7, 11, 0, 6.29);
    ctx.fill();
    ctx.fillStyle = '#fff8ea';
    ctx.font = '15px Georgia';
    ctx.textAlign = 'center';
    ctx.fillText(CLASSES[t.cls].icon, x + 26, y - 2);
    ctx.textAlign = 'left';
    ctx.font = isActive ? 'bold 17px Georgia' : '17px Georgia';
    ctx.fillStyle = t.side === 'player' ? '#cfe4ff' : '#ffc4b4';
    ctx.fillText(`${t.name} · ${CLASSES[t.cls].name}`, x + 46, y);
    ctx.fillStyle = '#cdbfa5';
    ctx.font = '15px Georgia';
    ctx.fillText(`${t.hp}/${t.maxHp}`, x + w - 62, y);
  }
  y += 34;
  ctx.strokeStyle = 'rgba(255,214,150,.3)';
  ctx.beginPath();
  ctx.moveTo(x + 14, y - 14);
  ctx.lineTo(x + w - 14, y - 14);
  ctx.stroke();
  if (u) {
    const cls = CLASSES[u.cls];
    ctx.fillStyle = '#ffd98f';
    ctx.font = 'bold 21px Georgia';
    ctx.fillText(`${u.name} — ${cls.name}`, x + 16, y + 12);
    ctx.font = '16px Georgia';
    ctx.fillStyle = '#e8dcc2';
    const lines = [
      `HP ${u.hp}/${u.maxHp}   ATK ${u.atk}   DEF ${u.def}`,
      `Move ${u.move}   Range ${u.range[0]}–${u.range[1]}   Speed ${u.spd}`,
      `${TERRAIN[tileAt(g, u.x, u.y)].name} (+${TERRAIN[tileAt(g, u.x, u.y)].def} def) · ${cls.desc}`,
    ];
    lines.forEach((line, i) => ctx.fillText(line, x + 16, y + 40 + i * 24));
    y += 40 + lines.length * 24;
    ctx.font = 'bold 17px Georgia';
    ctx.fillStyle = u.side === 'player' ? '#a8d8ff' : '#ffab96';
    const prompt = u.side === 'enemy' ? 'Enemy is moving…'
      : g.phase === 'move' ? '➤ Click a blue tile to move'
      : g.targets.length ? '➤ Click a ringed target, or W to wait'
      : '➤ No target in range — W to wait, U to undo';
    ctx.fillText(prompt, x + 16, y + 8);
    y += 26;
  }
  y += 16;
  ctx.fillStyle = '#ffd98f';
  ctx.font = 'bold 18px Georgia';
  ctx.fillText('War log', x + 16, y);
  ctx.font = '15px Georgia';
  ctx.fillStyle = '#cdbfa5';
  g.log.slice(-6).forEach((line, i) => {
    ctx.fillText(line.length > 42 ? line.slice(0, 42) + '…' : line, x + 16, y + 24 + i * 21);
  });
}

function drawEndCard(ctx, g) {
  ctx.fillStyle = 'rgba(10,10,22,.66)';
  ctx.fillRect(0, 0, 1280, 720);
  const cx = 640;
  ctx.textAlign = 'center';
  ctx.font = 'bold 54px Georgia';
  if (g.phase === 'campaign') {
    ctx.fillStyle = '#ffd98f';
    ctx.fillText('⚑ The banner falls — campaign won!', cx, 290);
    ctx.font = '25px Georgia';
    ctx.fillStyle = '#ffe9c4';
    ctx.fillText(`All three chapters cleared in ${g.round} rounds of the final battle. The ford is free.`, cx, 344);
    ctx.fillText('Press Space to play the campaign again.', cx, 402);
  } else if (g.phase === 'won') {
    ctx.fillStyle = '#ffd98f';
    ctx.fillText('⚑ Victory!', cx, 290);
    ctx.font = '25px Georgia';
    ctx.fillStyle = '#ffe9c4';
    ctx.fillText(`${g.title} cleared in ${g.round} rounds · ${g.kills} enemies routed.`, cx, 344);
    ctx.fillText('Press Space for the next chapter.', cx, 402);
  } else {
    ctx.fillStyle = '#ff8a7a';
    ctx.fillText('The banner is lost…', cx, 290);
    ctx.font = '25px Georgia';
    ctx.fillStyle = '#ffe9c4';
    ctx.fillText('Your company has fallen. Press Space to refight this chapter.', cx, 344);
  }
  ctx.textAlign = 'left';
}
