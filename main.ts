// Gobble Run — The Great Thanksgiving Escape (turkey-run-game-01, Node 22, stdlib only).
// The game is this directory's game/ folder: plain static files a desktop browser loads
// offline (game/index.html and its ES modules, no library, no network request). This program
// hands it in: it copies game/ and screenshots/ from beside this file to /output and writes
// /output/dossier.json, the summary the judge reads, with the vendored make.fun library.
// It refuses to package a broken entry (no index.html, no screenshots) instead of handing
// in an empty game.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// A packaged entry without its playable page or without any real screenshot is not
// an entry at all: fail here, loudly, instead of handing the grader an empty game.
const indexFile = join(here, 'game', 'index.html');
if (!existsSync(indexFile) || !statSync(indexFile).isFile()) {
  throw new Error('refusing to package: game/index.html is missing');
}
const shotDir = join(here, 'screenshots');
if (!existsSync(shotDir)) {
  throw new Error('refusing to package: screenshots/ is missing');
}
const shots = readdirSync(shotDir).filter((name) => !name.startsWith('.'));
if (shots.length < 3 || shots.length > 4) {
  throw new Error(`refusing to package: expected 3 or 4 screenshots, found ${shots.length}`);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(shotDir, join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB of game
// files, in all, or a path under game/ over 1000 bytes: game/ counts beside /output's own 1000-entry cap, its
// screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);

// The dossier is the judge's view of the entry: confirm it landed and that every
// screenshot copied over is a real, non-empty file before declaring success.
const dossierFile = join(out, 'dossier.json');
if (!existsSync(dossierFile) || statSync(dossierFile).size === 0) {
  throw new Error('refusing to package: dossier.json was not written');
}
for (const shot of shots) {
  const copied = join(out, 'screenshots', shot);
  if (!existsSync(copied) || statSync(copied).size === 0) {
    throw new Error(`refusing to package: screenshot ${shot} did not copy over`);
  }
}

console.log(`packaged Gobble Run: ${shots.length} screenshots, game/ + dossier.json in ${out}`);
