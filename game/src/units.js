// Unit classes and the three chapters of Ember Banner.
// range is [min, max] in Manhattan tiles; spd decides turn order.

export const CLASSES = {
  knight:  { name: 'Knight',  icon: '♞', hp: 30, atk: 11, def: 5, move: 4, range: [1, 1], spd: 5, color: '#4a7fc9', desc: 'Armored front line' },
  cavalry: { name: 'Cavalry', icon: '♘', hp: 24, atk: 10, def: 3, move: 6, range: [1, 1], spd: 8, color: '#5aa469', desc: 'Fast flanker' },
  archer:  { name: 'Archer',  icon: '➶', hp: 19, atk: 9,  def: 2, move: 4, range: [2, 3], spd: 7, color: '#c9a24b', desc: 'Shoots over the line' },
  mage:    { name: 'Mage',    icon: '✦', hp: 17, atk: 13, def: 1, move: 4, range: [1, 2], spd: 6, color: '#9a5fc9', desc: 'Ignores half of defense' },
  cleric:  { name: 'Cleric',  icon: '✚', hp: 20, atk: 6,  def: 2, move: 4, range: [1, 2], spd: 6, color: '#e8e3d5', desc: 'Heals allies for 12' },
  brigand: { name: 'Brigand', icon: '♟', hp: 22, atk: 9,  def: 2, move: 5, range: [1, 1], spd: 6, color: '#b3543e', desc: 'Roadside cutthroat' },
  spearman:{ name: 'Spearman',icon: '♜', hp: 26, atk: 9,  def: 4, move: 4, range: [1, 1], spd: 4, color: '#a04a5e', desc: 'Holds the choke point' },
  hexer:   { name: 'Hexer',   icon: '☾', hp: 16, atk: 11, def: 1, move: 4, range: [1, 2], spd: 7, color: '#7a3e6e', desc: 'Curses from the trees' },
  warlord: { name: 'Warlord', icon: '♚', hp: 42, atk: 14, def: 6, move: 4, range: [1, 1], spd: 5, color: '#8c2f2f', desc: 'Break the banner, end it' },
};

// Terrain: . plain, F forest (+2 def, costs 2), H hill (+1 def, +1 range for archers, costs 2),
// ~ water (impassable), + fort (+3 def, heals 4 at turn start), # wall (impassable)
export const TERRAIN = {
  '.': { name: 'Plain',  cost: 1, def: 0 },
  'F': { name: 'Forest', cost: 2, def: 2 },
  'H': { name: 'Hill',   cost: 2, def: 1 },
  '~': { name: 'River',  cost: 99, def: 0 },
  '+': { name: 'Fort',   cost: 1, def: 3 },
  '#': { name: 'Wall',   cost: 99, def: 0 },
};

export const CHAPTERS = [
  {
    title: 'Chapter I — The Ford',
    objective: 'Rout the brigands holding the river ford.',
    map: [
      '....F..~~...',
      '..F....~~.F.',
      '.....H.~~...',
      '.F......~~..',
      '....FF...~~.',
      '..H......~~F',
      '......F..~~.',
      '.F....H..~~.',
      '....F....~~.',
    ],
    player: [
      ['knight', 'Bram', 2, 4], ['cavalry', 'Sera', 1, 6], ['archer', 'Wren', 1, 3],
      ['mage', 'Odile', 0, 5], ['cleric', 'Mina', 0, 4],
    ],
    enemy: [
      ['brigand', 'Rook', 8, 2], ['brigand', 'Vex', 9, 5], ['spearman', 'Hald', 8, 4],
      ['hexer', 'Morla', 10, 3], ['brigand', 'Pike', 9, 7],
    ],
  },
  {
    title: 'Chapter II — Ashwood',
    objective: 'Break the ambush in the burnt forest. Mind the hexers.',
    map: [
      '.FF...F...F.',
      'F..H....F...',
      '..F..##...F.',
      '....F##..H..',
      '.H....+.....',
      '...F....F.F.',
      'F....H......',
      '..F.....FF..',
      '.F..F....H..',
    ],
    player: [
      ['knight', 'Bram', 1, 4], ['cavalry', 'Sera', 0, 6], ['archer', 'Wren', 0, 3],
      ['mage', 'Odile', 1, 5], ['cleric', 'Mina', 0, 4],
    ],
    enemy: [
      ['brigand', 'Ash', 8, 1], ['hexer', 'Morla', 10, 2], ['spearman', 'Hald', 7, 4],
      ['brigand', 'Cinder', 9, 6], ['hexer', 'Sable', 11, 5], ['brigand', 'Rook', 10, 7],
    ],
  },
  {
    title: 'Chapter III — The Banner',
    objective: 'Defeat Warlord Kael beneath his own banner.',
    map: [
      '....H....H..',
      '..F..##...F.',
      '.....##.....',
      '.F...++...F.',
      '.....++.....',
      '..H......H..',
      '....F..F....',
      '.F........F.',
      '....H..H....',
    ],
    player: [
      ['knight', 'Bram', 4, 7], ['cavalry', 'Sera', 2, 8], ['archer', 'Wren', 3, 8],
      ['mage', 'Odile', 5, 8], ['cleric', 'Mina', 4, 8],
    ],
    enemy: [
      ['warlord', 'Kael', 5, 3], ['spearman', 'Hald', 4, 4], ['spearman', 'Bors', 6, 4],
      ['hexer', 'Morla', 3, 2], ['archer', 'Vex', 7, 2], ['brigand', 'Ash', 2, 4],
      ['brigand', 'Cinder', 8, 4],
    ],
  },
];
