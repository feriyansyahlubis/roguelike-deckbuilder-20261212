// main.ts — CINDERPATH entry packager (Node 22, no dependencies).
//
// Copies game/ and screenshots/ next to this file into the output
// directory (MAKEFUN_OUTPUT_DIR, default /output) and writes dossier.json
// with the vendored makefun-game library. The copy is sorted and
// byte-for-byte, so two runs over the same tree produce identical output.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

mkdirSync(outDir, { recursive: true });
for (const part of ['game', 'screenshots']) {
  cpSync(join(here, part), join(outDir, part), {
    recursive: true,
    force: true,
    dereference: false,
  });
}

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log('CINDERPATH packaged to ' + outDir +
            ' (dossier.json ' + dossier.length + ' bytes)');
