import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const inPath = path.join(
  root,
  "public/images/logo/du-tech-horizontal-white.png",
);
const backupPath = path.join(
  root,
  "public/images/logo/du-tech-horizontal-white.source.png",
);
const tempPath = path.join(
  root,
  "public/images/logo/du-tech-horizontal-white-trimmed.png",
);

const { data, info } = await sharp(inPath)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const { width, height, channels } = info;
const isWhite = (r, g, b, a) => a > 16 && r > 180 && g > 180 && b > 180;
const isColor = (r, g, b, a) =>
  a > 16 && r + g + b > 120 && Math.max(r, g, b) - Math.min(r, g, b) > 35;

let colorMax = 0;
let colorMin = width;

for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const i = (y * width + x) * channels;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];
    if (!isColor(r, g, b, a)) {
      continue;
    }
    colorMin = Math.min(colorMin, x);
    colorMax = Math.max(colorMax, x);
  }
}

const colWhite = new Array(width).fill(0);
for (let y = 0; y < height; y++) {
  for (let x = colorMax; x < width; x++) {
    const i = (y * width + x) * channels;
    if (isWhite(data[i], data[i + 1], data[i + 2], data[i + 3])) {
      colWhite[x]++;
    }
  }
}

const whiteColThreshold = 200;
let techRight = colorMax;
for (let x = width - 1; x >= colorMax; x--) {
  if (colWhite[x] >= whiteColThreshold) {
    techRight = x;
    break;
  }
}

const pad = 4;
const left = 0;
const right = Math.min(width - 1, techRight + pad);
const cropWidth = right - left + 1;

console.log("crop:", { left, cropWidth, height, techRight, colorMax });

if (!fs.existsSync(backupPath)) {
  fs.copyFileSync(inPath, backupPath);
  console.log("backup:", backupPath);
}

const sourcePath = fs.existsSync(backupPath) ? backupPath : inPath;

await sharp(sourcePath)
  .extract({ left, top: 0, width: cropWidth, height })
  .png()
  .toFile(tempPath);

fs.copyFileSync(tempPath, inPath);

const meta = await sharp(inPath).metadata();
console.log("updated logo:", meta.width, "x", meta.height);