// Ember Fjord Mail Run — hand-in program (Node 22, standard library only).
// Copies game/ and screenshots/ beside this file into /output (or
// MAKEFUN_OUTPUT_DIR outside the grader) and writes dossier.json with the
// vendored make.fun library, under the scorer's caps from the kit:
// dossier text at most 163840 bytes, at most 4 screenshots of at most
// 262144 bytes each, game/ at most 993 entries and 50331648 bytes, and
// every game/ path at most 1000 bytes.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { closeSync, lstatSync, openSync, readdirSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`dossier written to ${join(out, 'dossier.json')}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`dossier refused: ${err.message}`);
  console.error(refusalReport(out, caps));
  process.exitCode = 1;
}

// Walk the copied tree and name every cap it breaks, so a local run shows
// all problems at once instead of only the library's first refusal.
function refusalReport(root: string, c: DossierCaps): string {
  const lines: string[] = [];
  let gameFiles = 0;
  let gameBytes = 0;
  const walk = (dir: string, rel: string): void => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      const relPath = rel ? `${rel}/${name}` : name;
      const stats = lstatSync(path);
      gameFiles++;
      if (Buffer.byteLength(relPath) > (c.game_path_max_bytes ?? Infinity)) {
        lines.push(`path too long: game/${relPath}`);
      }
      if (stats.isDirectory()) walk(path, relPath);
      else gameBytes += stats.size;
    }
  };
  walk(join(root, 'game'), '');
  if (gameFiles > (c.game_max_files ?? Infinity)) {
    lines.push(`game/ has ${gameFiles} entries, cap ${c.game_max_files}`);
  }
  if (gameBytes > (c.game_max_bytes ?? Infinity)) {
    lines.push(`game/ is ${gameBytes} bytes, cap ${c.game_max_bytes}`);
  }
  const shotsDir = join(root, 'screenshots');
  if (existsSync(shotsDir)) {
    const shots = readdirSync(shotsDir).filter((n) => !n.startsWith('.'));
    if (shots.length > (c.screenshots?.max ?? Infinity)) {
      lines.push(`screenshots/ has ${shots.length} files, cap ${c.screenshots?.max}`);
    }
    for (const name of shots) {
      const path = join(shotsDir, name);
      const stats = lstatSync(path);
      if (stats.size > (c.screenshots?.max_bytes ?? Infinity)) {
        lines.push(`screenshot ${name} is ${stats.size} bytes, cap ${c.screenshots?.max_bytes}`);
      }
      const fd = openSync(path, 'r');
      const head = Buffer.alloc(8);
      readSync(fd, head, 0, 8, 0);
      closeSync(fd);
      const isJpeg = head[0] === 0xff && head[1] === 0xd8;
      const isPng = head.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
      if (!isJpeg && !isPng) lines.push(`screenshot ${name} is not a PNG or JPEG`);
    }
  }
  return lines.length ? lines.join('\n') : '(no further cap violations found)';
}
