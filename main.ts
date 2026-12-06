// Entry for make.fun's news-image-20261206 (Node 22, standard library only): writes the page for Sunday 6 December
// 2026, drawn ahead of time by edition/render.ts, to /output/entry.png. No clock, no network, no randomness: two runs
// write the same bytes. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const LIMITS = { bytes: 1_048_576, width: 1024, height: 1024 };

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (const b of bytes) c = CRC_TABLE[(c ^ b) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** Why the gate would refuse this PNG, or null when every chunk is whole, its checksum right, and it ends in IEND. */
function pngProblem(png: Buffer): string | null {
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (!signature.every((v, i) => png[i] === v)) return 'not a PNG';
  if (png.length > LIMITS.bytes) return `${png.length} bytes, over ${LIMITS.bytes}`;
  const width = png.readUInt32BE(16), height = png.readUInt32BE(20);
  if (width > LIMITS.width || height > LIMITS.height) return `${width}x${height}, over ${LIMITS.width}x${LIMITS.height}`;
  for (let at = 8; at < png.length;) {
    if (at + 12 > png.length) return `chunk at byte ${at} runs past the end`;
    const length = png.readUInt32BE(at);
    const type = png.toString('latin1', at + 4, at + 8);
    const end = at + 12 + length;
    if (end > png.length) return `${type} chunk runs past the end`;
    if (crc32(png.subarray(at + 4, at + 8 + length)) !== png.readUInt32BE(at + 8 + length)) return `${type} chunk checksum is wrong`;
    if (type === 'IEND') return end === png.length ? null : 'bytes after IEND';
    at = end;
  }
  return 'no IEND chunk';
}

const picture = readFileSync(new URL('./entry.png', import.meta.url));
const problem = pngProblem(picture);
if (problem) {
  console.error(`main.ts: entry.png would be refused by the gate (${problem}); nothing written`);
  process.exit(1);
}
writeFileSync(join(process.env.MAKEFUN_OUTPUT_DIR ?? '/output', 'entry.png'), picture);
