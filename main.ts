// Hand-in program for best-turn-based-tactics-game-20261213-1600 (Node 22, standard
// library only). Copies game/ and screenshots/ from this repository into
// the output directory and writes dossier.json there with the kit library,
// exactly as the gate rebuilds it. Outside the grader, MAKEFUN_OUTPUT_DIR
// stands in for /output and MAKEFUN_BOT_DIR for the repository root:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(OUTPUT_DIR, { recursive: true });
cpSync(join(BOT_DIR, 'game'), join(OUTPUT_DIR, 'game'), { recursive: true });
cpSync(join(BOT_DIR, 'screenshots'), join(OUTPUT_DIR, 'screenshots'), { recursive: true });

const dossier = buildDossier(OUTPUT_DIR, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossier);
console.log('game, screenshots and dossier.json handed in');
