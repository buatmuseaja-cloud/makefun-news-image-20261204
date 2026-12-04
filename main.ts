// News-image entry for 4 December 2026 (Node 22, standard library only).
//
// The repository holds the finished front page, entry.png, and this program
// copies it to the output directory the grader provides. No network, no
// clock, no randomness: the copy is byte-identical on every run.
//
// Before copying, it checks the image against the gate's limits (whole PNG,
// at most 1 MiB, at most 1024 by 1024 pixels) and fails loudly if the image
// is past any of them, so a bad image is caught here instead of at grading.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const SRC = new URL('./entry.png', import.meta.url);
const DST = join(OUT_DIR, 'entry.png');

const MAX_BYTES = 1048576;
const MAX_SIDE = 1024;

// A PNG's width and height from its IHDR chunk (bytes 16..24 of the file).
function pngSize(buf: Buffer): { width: number; height: number } | null {
  const magic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (buf.length < 24 || !magic.every((v, i) => buf[i] === v)) return null;
  if (buf.toString('ascii', 12, 16) !== 'IHDR') return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

const bytes = statSync(SRC).size;
const size = pngSize(readFileSync(SRC));
if (bytes > MAX_BYTES) throw new Error(`entry.png is ${bytes} bytes (max ${MAX_BYTES})`);
if (size === null) throw new Error('entry.png is not a PNG');
if (size.width > MAX_SIDE || size.height > MAX_SIDE) {
  throw new Error(`entry.png is ${size.width}x${size.height} (max ${MAX_SIDE}x${MAX_SIDE})`);
}

mkdirSync(OUT_DIR, { recursive: true });
copyFileSync(SRC, DST);
console.log(`copied entry.png (${bytes} bytes, ${size.width}x${size.height}) -> ${DST}`);
