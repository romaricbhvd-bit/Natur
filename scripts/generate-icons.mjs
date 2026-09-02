// Generates the Nutrika PWA icons as PNGs using only Node built-ins.
// Run: node scripts/generate-icons.mjs
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "public", "icons");
mkdirSync(outDir, { recursive: true });

/* ---------- minimal PNG encoder (RGBA, no deps) ---------- */

let crcTable;
function crc32(buf) {
  if (!crcTable) {
    crcTable = new Int32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      crcTable[n] = c;
    }
  }
  let c = -1;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePng(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  const stride = width * 4 + 1;
  const raw = Buffer.alloc(stride * height);
  const src = Buffer.from(rgba.buffer, rgba.byteOffset, rgba.byteLength);
  for (let y = 0; y < height; y++) {
    raw[y * stride] = 0; // filter: none
    src.copy(raw, y * stride + 1, y * width * 4, (y + 1) * width * 4);
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([sig, chunk("IHDR", ihdr), chunk("IDAT", idat), chunk("IEND", Buffer.alloc(0))]);
}

/* ---------- icon drawing ---------- */

function lerp(a, b, t) {
  return Math.round(a + (b - a) * t);
}

function drawIcon(size, { maskable = false } = {}) {
  const S = size;
  const px = new Uint8Array(S * S * 4);
  const r = S * 0.22;
  // Maskable icons keep the artwork inside the 80% safe zone.
  const safeInset = S * (maskable ? 0.1 : 0.02);

  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = (y * S + x) * 4;
      const cx = Math.max(Math.abs(x - S / 2) - (S / 2 - r), 0);
      const cy = Math.max(Math.abs(y - S / 2) - (S / 2 - r), 0);
      if (Math.hypot(cx, cy) > r) {
        px[i + 3] = 0;
        continue;
      }
      // vertical gradient #1A6B3C → #124F2C
      const t = y / S;
      px[i] = lerp(0x1a, 0x12, t);
      px[i + 1] = lerp(0x6b, 0x4f, t);
      px[i + 2] = lerp(0x3c, 0x2c, t);
      px[i + 3] = 255;
    }
  }

  // Leaf (white) + vein & stem (gold), rotated 45° so it points down-right.
  const cx = S / 2;
  const cy = S * 0.5;
  const cosA = Math.cos(Math.PI / 4);
  const sinA = Math.sin(Math.PI / 4);
  const leafRx = S * 0.17;
  const leafRy = S * 0.3;
  const veinW = S * 0.024;
  const stemX = S * 0.045;
  const stemW = S * 0.036;

  for (let y = Math.floor(safeInset); y < S - safeInset; y++) {
    for (let x = Math.floor(safeInset); x < S - safeInset; x++) {
      const dx = x - cx;
      const dy = y - cy;
      // rotate by -45°
      const rx = dx * cosA + dy * sinA;
      const ry = -dx * sinA + dy * cosA;
      const i = (y * S + x) * 4;
      if (px[i + 3] === 0) continue;

      const inLeaf = (rx * rx) / (leafRx * leafRx) + (ry * ry) / (leafRy * leafRy) <= 1;
      const inVein = Math.abs(rx) <= veinW && Math.abs(ry) <= leafRy * 0.93;
      const inStem = Math.abs(rx - stemX) <= stemW && ry >= leafRy - S * 0.015 && ry <= leafRy + S * 0.13;

      if (inVein || inStem) {
        px[i] = 0xc8;
        px[i + 1] = 0x92;
        px[i + 2] = 0x2a;
      } else if (inLeaf) {
        px[i] = 0xff;
        px[i + 1] = 0xfb;
        px[i + 2] = 0xf5;
      }
    }
  }

  return encodePng(S, S, px);
}

const targets = [
  ["icon-192.png", 192, {}],
  ["icon-512.png", 512, {}],
  ["apple-touch-icon.png", 180, {}],
  ["maskable-512.png", 512, { maskable: true }],
];

for (const [name, size, opts] of targets) {
  writeFileSync(join(outDir, name), drawIcon(size, opts));
  console.log("✓", "public/icons/" + name);
}
