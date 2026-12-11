// Makes the app icons (PNG + favicon.ico) with no extra packages:
// a teal square with a small "merit list" card whose second row is yellow
// (yellow = you). Run: node scripts/make-icons.mjs
import { writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

const TEAL = [0x0f, 0x5e, 0x63, 255];
const PAPER = [0xf6, 0xf7, 0xf9, 255];
const RULE = [0xda, 0xdf, 0xe8, 255];
const YOU = [0xff, 0xe4, 0x5c, 255];
const INK = [0x1e, 0x22, 0x30, 255];

const CRC = new Uint32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
function chunk(type, data) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}

/** @param inset share of the side left as teal margin around the card (bigger for maskable). */
function draw(size, inset) {
  const px = new Uint8Array(size * size * 4);
  const fill = (x0, y0, x1, y1, c) => {
    for (let y = Math.max(0, Math.round(y0)); y < Math.min(size, Math.round(y1)); y++)
      for (let x = Math.max(0, Math.round(x0)); x < Math.min(size, Math.round(x1)); x++) px.set(c, (y * size + x) * 4);
  };
  fill(0, 0, size, size, TEAL);
  const a = size * inset;
  const b = size * (1 - inset);
  fill(a, a, b, b, PAPER);
  const rows = 4;
  const rowH = (b - a) / rows;
  const line = Math.max(1, size * 0.012);
  for (let i = 0; i < rows; i++) {
    const top = a + i * rowH;
    if (i === 1) fill(a, top, b, top + rowH, YOU);
    // rank square and a bar for the name
    const pad = rowH * 0.3;
    fill(a + pad, top + pad, a + pad + rowH * 0.4, top + rowH - pad, INK);
    fill(a + rowH * 1.0, top + rowH * 0.42, b - rowH * 0.9, top + rowH * 0.58, INK);
    fill(b - rowH * 0.7, top + pad, b - pad, top + rowH - pad, INK);
    if (i > 0) fill(a, top - line / 2, b, top + line / 2, RULE);
  }
  return px;
}

function png(size, inset) {
  const px = draw(size, inset);
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    Buffer.from(px.buffer, y * size * 4, size * 4).copy(raw, y * (size * 4 + 1) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

/** favicon.ico holding one 32×32 PNG. */
function ico(pngData) {
  const head = Buffer.alloc(22);
  head.writeUInt16LE(0, 0);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(1, 4);
  head[6] = 32;
  head[7] = 32;
  head.writeUInt16LE(1, 10);
  head.writeUInt16LE(32, 12);
  head.writeUInt32LE(pngData.length, 14);
  head.writeUInt32LE(22, 18);
  return Buffer.concat([head, pngData]);
}

writeFileSync("public/icons/icon-192.png", png(192, 0.14));
writeFileSync("public/icons/icon-512.png", png(512, 0.14));
// Maskable icons are cropped to a circle on Android, so the card sits inside the safe zone.
writeFileSync("public/icons/icon-maskable-512.png", png(512, 0.24));
writeFileSync("app/apple-icon.png", png(180, 0.14));
writeFileSync("app/favicon.ico", ico(png(32, 0.1)));
console.log("icons written");
