import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const inPath = path.join(
  root,
  "public/images/logo/du-tech-horizontal-white.png",
);

const { data, info } = await sharp(inPath)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const { width, height, channels } = info;
const isWhite = (r, g, b, a) => a > 16 && r > 180 && g > 180 && b > 180;
const isColor = (r, g, b, a) =>
  a > 16 && r + g + b > 120 && Math.max(r, g, b) - Math.min(r, g, b) > 35;

let whiteMax = 0;
let whiteMin = width;
let colorMax = 0;
let colorMin = width;

for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const i = (y * width + x) * channels;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];
    if (isWhite(r, g, b, a)) {
      whiteMin = Math.min(whiteMin, x);
      whiteMax = Math.max(whiteMax, x);
    }
    if (isColor(r, g, b, a)) {
      colorMin = Math.min(colorMin, x);
      colorMax = Math.max(colorMax, x);
    }
  }
}

console.log("white x:", whiteMin, "-", whiteMax);
console.log("color x:", colorMin, "-", colorMax);
let techMax = 0;
let techMin = width;
for (let y = 0; y < height; y++) {
  for (let x = colorMax; x < width; x++) {
    const i = (y * width + x) * channels;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];
    if (isWhite(r, g, b, a)) {
      techMin = Math.min(techMin, x);
      techMax = Math.max(techMax, x);
    }
  }
}

const colWhite = new Array(width).fill(0);
for (let y = 0; y < height; y++) {
  for (let x = 406; x < width; x++) {
    const i = (y * width + x) * channels;
    if (isWhite(data[i], data[i + 1], data[i + 2], data[i + 3])) {
      colWhite[x]++;
    }
  }
}

let right = 406;
for (let x = width - 1; x >= 406; x--) {
  if (colWhite[x] >= 8) {
    right = x;
    break;
  }
}

console.log("tech right (col hits>=8):", right, "of", width);
const peaks = [];
for (let x = 406; x < width; x++) {
  if (colWhite[x] >= 40) {
    peaks.push({ x, n: colWhite[x] });
  }
}
console.log("peaks>=40:", peaks.slice(0, 5), "...", peaks.slice(-5));
console.log("last peak", peaks.at(-1));

for (const thr of [200, 150, 120, 100]) {
  let edge = 406;
  for (let x = width - 1; x >= 406; x--) {
    if (colWhite[x] >= thr) {
      edge = x;
      break;
    }
  }
  console.log("edge thr", thr, "->", edge, "hits", colWhite[edge]);
}