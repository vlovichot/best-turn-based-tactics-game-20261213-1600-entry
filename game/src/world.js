// Ember Banner rules: initiative turn order, terrain-cost movement,
// range-checked attacks with counterattacks, healing, and enemy AI.

import { CLASSES, TERRAIN, CHAPTERS } from './units.js';

export const COLS = 12;
export const ROWS = 9;

let nextId = 1;
function makeUnit([cls, name, x, y], side) {
  const c = CLASSES[cls];
  return {
    id: nextId++, cls, name, side, x, y,
    hp: c.hp, maxHp: c.hp, atk: c.atk, def: c.def,
    move: c.move, range: c.range, spd: c.spd,
    acted: false, alive: true, flash: 0,
  };
}

export function newGame(chapter = 0) {
  const ch = CHAPTERS[chapter];
  const g = {
    chapter,
    title: ch.title,
    objective: ch.objective,
    map: ch.map,
    units: [
      ...ch.player.map((u) => makeUnit(u, 'player')),
      ...ch.enemy.map((u) => makeUnit(u, 'enemy')),
    ],
    round: 1,
    queue: [],
    activeId: null,
    phase: 'move',          // move | act | animating | won | lost | campaign
    reachable: new Map(),   // "x,y" -> cost
    targets: [],
    hover: null,
    log: [`${ch.title} — ${ch.objective}`],
    floats: [],             // floating damage numbers
    anim: null,             // {unit, fromX, fromY, t}
    aiTimer: 0,
    undoStack: null,
    time: 0,
    kills: 0,
  };
  startRound(g);
  return g;
}

export function tileAt(g, x, y) {
  if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return '#';
  return g.map[y][x];
}

export function unitAt(g, x, y) {
  return g.units.find((u) => u.alive && u.x === x && u.y === y) ?? null;
}

export function activeUnit(g) {
  return g.units.find((u) => u.id === g.activeId) ?? null;
}

function startRound(g) {
  g.queue = g.units
    .filter((u) => u.alive)
    .sort((a, b) => b.spd - a.spd || a.id - b.id)
    .map((u) => u.id);
  for (const u of g.units) u.acted = false;
  nextTurn(g);
}

function nextTurn(g) {
  if (checkEnd(g)) return;
  while (g.queue.length) {
    const id = g.queue.shift();
    const u = g.units.find((x) => x.id === id);
    if (!u || !u.alive || u.acted) continue;
    g.activeId = id;
    if (tileAt(g, u.x, u.y) === '+' && u.hp < u.maxHp) {
      u.hp = Math.min(u.maxHp, u.hp + 4);
      addFloat(g, u, '+4', '#8fe388');
    }
    g.phase = 'move';
    g.undoStack = null;
    computeReachable(g, u);
    computeTargets(g, u);
    if (u.side === 'enemy') g.aiTimer = 0.55;
    return;
  }
  g.round += 1;
  g.log.push(`— Round ${g.round} —`);
  startRound(g);
}

function checkEnd(g) {
  const enemies = g.units.some((u) => u.alive && u.side === 'enemy');
  const players = g.units.some((u) => u.alive && u.side === 'player');
  if (!enemies) {
    g.phase = g.chapter >= CHAPTERS.length - 1 ? 'campaign' : 'won';
    g.activeId = null;
    return true;
  }
  if (!players) {
    g.phase = 'lost';
    g.activeId = null;
    return true;
  }
  return false;
}

export function computeReachable(g, u) {
  const dist = new Map([[`${u.x},${u.y}`, 0]]);
  const frontier = [[u.x, u.y, 0]];
  while (frontier.length) {
    const [x, y, d] = frontier.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx; const ny = y + dy;
      const cost = TERRAIN[tileAt(g, nx, ny)].cost;
      if (cost > 90) continue;
      const nd = d + cost;
      if (nd > u.move) continue;
      const key = `${nx},${ny}`;
      if (dist.has(key) && dist.get(key) <= nd) continue;
      const occ = unitAt(g, nx, ny);
      if (occ && occ.side !== u.side) continue; // cannot pass through foes
      dist.set(key, nd);
      frontier.push([nx, ny, nd]);
    }
  }
  // cannot stop on an occupied tile
  for (const key of [...dist.keys()]) {
    const [x, y] = key.split(',').map(Number);
    const occ = unitAt(g, x, y);
    if (occ && occ.id !== u.id) dist.delete(key);
  }
  g.reachable = dist;
  return dist;
}

function rangeOf(g, u) {
  const [lo, hi] = u.range;
  const hillBonus = u.cls === 'archer' && tileAt(g, u.x, u.y) === 'H' ? 1 : 0;
  return [lo, hi + hillBonus];
}

export function computeTargets(g, u) {
  const [lo, hi] = rangeOf(g, u);
  g.targets = g.units.filter((t) => {
    if (!t.alive || t.id === u.id) return false;
    const d = Math.abs(t.x - u.x) + Math.abs(t.y - u.y);
    if (d < lo || d > hi) return false;
    if (u.cls === 'cleric' && t.side === u.side) return t.hp < t.maxHp;
    return t.side !== u.side;
  });
  return g.targets;
}

export function forecast(g, attacker, defender) {
  const terrainDef = TERRAIN[tileAt(g, defender.x, defender.y)].def;
  const effDef = attacker.cls === 'mage'
    ? Math.floor((defender.def + terrainDef) / 2)
    : defender.def + terrainDef;
  return Math.max(1, attacker.atk - effDef);
}

function addFloat(g, unit, text, color) {
  g.floats.push({ x: unit.x, y: unit.y, text, color, age: 0 });
}

function strike(g, attacker, defender) {
  const dmg = forecast(g, attacker, defender);
  defender.hp -= dmg;
  defender.flash = 0.35;
  addFloat(g, defender, `-${dmg}`, defender.side === 'player' ? '#ff8a7a' : '#ffd98f');
  g.log.push(`${attacker.name} hits ${defender.name} for ${dmg}.`);
  if (defender.hp <= 0) {
    defender.alive = false;
    defender.hp = 0;
    if (defender.side === 'enemy') g.kills += 1;
    g.log.push(`${defender.name} falls!`);
    addFloat(g, defender, '✕', '#ff5040');
  }
}

export function doAttack(g, target) {
  const u = activeUnit(g);
  if (!u || !target.alive) return;
  if (u.cls === 'cleric' && target.side === u.side) {
    const healed = Math.min(12, target.maxHp - target.hp);
    target.hp += healed;
    addFloat(g, target, `+${healed}`, '#8fe388');
    g.log.push(`${u.name} mends ${target.name} for ${healed}.`);
  } else {
    strike(g, u, target);
    // counterattack if the defender survives and can reach back
    if (target.alive) {
      const [lo, hi] = rangeOf(g, target);
      const d = Math.abs(target.x - u.x) + Math.abs(target.y - u.y);
      if (d >= lo && d <= hi && target.cls !== 'cleric') {
        g.log.push(`${target.name} counters!`);
        strike(g, target, u);
      }
    }
  }
  endTurn(g);
}

export function doMove(g, x, y) {
  const u = activeUnit(g);
  if (!u || !g.reachable.has(`${x},${y}`)) return false;
  g.undoStack = { x: u.x, y: u.y };
  g.anim = { unit: u, fromX: u.x, fromY: u.y, toX: x, toY: y, t: 0 };
  u.x = x;
  u.y = y;
  g.phase = 'act';
  g.reachable = new Map();
  computeTargets(g, u);
  return true;
}

export function undoMove(g) {
  const u = activeUnit(g);
  if (!u || g.phase !== 'act' || !g.undoStack) return;
  u.x = g.undoStack.x;
  u.y = g.undoStack.y;
  g.undoStack = null;
  g.phase = 'move';
  computeReachable(g, u);
  computeTargets(g, u);
}

export function endTurn(g) {
  const u = activeUnit(g);
  if (u) u.acted = true;
  g.targets = [];
  g.reachable = new Map();
  nextTurn(g);
}

// ---- enemy AI: advance on the weakest reachable foe, prefer cover ----
function aiAct(g) {
  const u = activeUnit(g);
  if (!u) return;
  const foes = g.units.filter((t) => t.alive && t.side === 'player');
  if (!foes.length) return;
  computeReachable(g, u);
  let best = null;
  for (const key of g.reachable.keys()) {
    const [x, y] = key.split(',').map(Number);
    const cover = TERRAIN[tileAt(g, x, y)].def;
    for (const foe of foes) {
      const d = Math.abs(foe.x - x) + Math.abs(foe.y - y);
      const [lo, hi] = u.range;
      const canHit = d >= lo && d <= hi;
      const dmg = canHit ? Math.max(1, u.atk - foe.def - TERRAIN[tileAt(g, foe.x, foe.y)].def) : 0;
      const kill = canHit && dmg >= foe.hp ? 60 : 0;
      const score = kill + (canHit ? 30 + dmg * 2 - foe.hp * 0.4 : -d * 3) + cover * 2.5;
      if (!best || score > best.score) best = { x, y, foe: canHit ? foe : null, score };
    }
  }
  if (best && (best.x !== u.x || best.y !== u.y)) doMove(g, best.x, best.y);
  else { g.phase = 'act'; computeTargets(g, u); }
  const targets = computeTargets(g, u).filter((t) => t.side === 'player');
  if (targets.length) {
    targets.sort((a, b) => a.hp - b.hp);
    doAttack(g, targets[0]);
  } else {
    endTurn(g);
  }
}

export function update(g, dt) {
  g.time += dt;
  for (const u of g.units) u.flash = Math.max(0, u.flash - dt);
  g.floats = g.floats.filter((f) => (f.age += dt) < 1.25);
  if (g.anim) {
    g.anim.t += dt * 3.2;
    if (g.anim.t >= 1) g.anim = null;
  }
  const u = activeUnit(g);
  if (u && u.side === 'enemy' && g.phase !== 'won' && g.phase !== 'lost') {
    g.aiTimer -= dt;
    if (g.aiTimer <= 0) aiAct(g);
  }
}
