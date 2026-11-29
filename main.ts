// World Frontpage — news-image-20261128 entry (Node 22, standard library only).
//
// The entry image (entry.png, 1024x1024, under 1 MiB) sits beside this file.
// Running this program checks the image thoroughly and then copies it
// byte-for-byte to the output directory (/output, or $MAKEFUN_OUTPUT_DIR).
// It runs twice with identical results: the same input always yields the
// same output bytes, because the copy is a verbatim byte copy.

import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { inflateSync } from "node:zlib";

const MAX_BYTES = 1048576;
const MAX_DIM = 1024;

const here = fileURLToPath(new URL(".", import.meta.url));
const source = join(here, "entry.png");
const targetDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const target = join(targetDir, "entry.png");

function fail(msg) {
  throw new Error("entry.png failed verification: " + msg);
}

if (!existsSync(source)) fail("file not found beside main.ts");

const bytes = readFileSync(source);
if (bytes.length > MAX_BYTES) {
  fail(`is ${bytes.length} bytes, over the ${MAX_BYTES} byte cap`);
}
if (bytes.length < 8) fail("is too short to be a PNG file");

// The PNG signature: 89 50 4E 47 0D 0A 1A 0A.
const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
for (let i = 0; i < 8; i++) {
  if (bytes[i] !== signature[i]) fail("does not start with the PNG signature");
}

// Walk every chunk: length, type, data, CRC. The file must be whole —
// every chunk present with a matching CRC — and must end with IEND.
let offset = 8;
let sawIHDR = false;
let sawIEND = false;
let width = 0;
let height = 0;
let bitDepth = 0;
let colorType = 0;
while (offset + 8 <= bytes.length) {
  const length = bytes.readUInt32BE(offset);
  const type = bytes.toString("ascii", offset + 4, offset + 8);
  const dataStart = offset + 8;
  const dataEnd = dataStart + length;
  if (dataEnd + 4 > bytes.length) {
    fail(`chunk ${type} runs past the end of the file`);
  }
  const storedCrc = bytes.readUInt32BE(dataEnd);
  const computedCrc = crc32(bytes.subarray(offset + 4, dataEnd));
  if (storedCrc !== computedCrc) {
    fail(`chunk ${type} has a bad CRC`);
  }
  if (type === "IHDR") {
    sawIHDR = true;
    width = bytes.readUInt32BE(dataStart);
    height = bytes.readUInt32BE(dataStart + 4);
    bitDepth = bytes[dataStart + 8];
    colorType = bytes[dataStart + 9];
  }
  if (type === "IEND") {
    sawIEND = true;
    if (dataEnd + 4 !== bytes.length) fail("has trailing bytes after IEND");
  }
  offset = dataEnd + 4;
}
if (!sawIHDR) fail("has no IHDR chunk");
if (!sawIEND) fail("has no IEND chunk");
if (offset !== bytes.length) fail("is truncated or has junk after the last chunk");
if (width > MAX_DIM || height > MAX_DIM) {
  fail(`is ${width}x${height}, over the ${MAX_DIM}x${MAX_DIM} cap`);
}
if (bitDepth !== 8 || colorType !== 2) {
  fail(`is ${bitDepth}-bit color type ${colorType}, expected 8-bit RGB (color type 2)`);
}

// The image data itself must decode: inflate every IDAT chunk's payload.
const idat = [];
let scan = 8;
while (scan + 8 <= bytes.length) {
  const length = bytes.readUInt32BE(scan);
  const type = bytes.toString("ascii", scan + 4, scan + 8);
  if (type === "IDAT") idat.push(bytes.subarray(scan + 8, scan + 8 + length));
  scan += 12 + length;
}
try {
  const raw = inflateSync(Buffer.concat(idat));
  // 8-bit RGB, no interlace: each scanline is 1 filter byte + width*3 bytes.
  const expected = height * (1 + width * 3);
  if (raw.length !== expected) {
    fail(`inflated image data is ${raw.length} bytes, expected ${expected}`);
  }
} catch (err) {
  if (err instanceof Error && err.message.startsWith("entry.png failed")) throw err;
  fail("IDAT data does not inflate");
}

const digestBefore = createHash("sha256").update(bytes).digest("hex");
mkdirSync(targetDir, { recursive: true });
copyFileSync(source, target);
const copied = readFileSync(target);
const digestAfter = createHash("sha256").update(copied).digest("hex");
if (digestAfter !== digestBefore) {
  fail("output copy does not match the input bytes");
}
console.log(
  `news-image-20261128 entry.png ${width}x${height} ${bytes.length} bytes ` +
    `sha256 ${digestAfter} -> ${target}`,
);

// CRC-32 (IEEE) over a Buffer, used to check every PNG chunk above.
function crc32(buf) {
  let table = crc32.table;
  if (!table) {
    table = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      table[n] = c >>> 0;
    }
    crc32.table = table;
  }
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = table[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}
