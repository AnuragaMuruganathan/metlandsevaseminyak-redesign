// Resizes the hotel's original images into public/img. Usage: node scripts/optimize-images.mjs <raw-dir>
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";
const raw = process.argv[2];
const out = "public/img";
const files = fs.readdirSync(raw);
const find = (p) => files.find((f) => f === p + ".webp" || (f.startsWith(p + "-") && f.length === p.length + 14));
const big = ["sky-lounge-new-4","main-pool-1","beach-spot-new-1","manolia-restaurant-1","manolia-restaurant-4","nayan-spa-1","sky-lounge-new-1"];
const mid = ["deluxe-pool-view-1","deluxe-pool-view-3","deluxe-pool-view-2","deluxe-pool-view-5","seva-suites-1","seva-suites-2","seva-suites-3","family-suites-1","family-suites-2","family-suites-3","deluxe-room-1","deluxe-room-2","deluxe-room-3","deluxe-executive-4","deluxe-executive-2","deluxe-executive-3","sky-lounge-new-2","gym-sky-lounge-3","nayan-spa-3","nayan-spa-5","nayan-spa-4","manolia-restaurant-3","beach-spot-new-2","beach-spot-new-3","balihome-costume-3","balihome-costume-2","making-canang-3","balinese-dance","cafe-del-mar-bali-dining-terrace","atlas-beach-1","finns-beach-2","luna-beach-club-bali-cliffside-pool","canna-bali-1","waterbom-1","devdan-2","meeting-room-u-shape","transport-2"];
const small = ["ota-award-2026-1","ota-award-2026-2","ota-award-2026-3","ota-award-2","ota-award-4","ota-award-6"];
const meta = {};
for (const [list, w, q] of [[big, 1800, 72], [mid, 1100, 72], [small, 560, 78]])
  for (const n of list) {
    const f = find(n);
    if (!f) { console.error("missing", n); continue; }
    const img = sharp(path.join(raw, f), { limitInputPixels: false }).rotate();
    const i = await img.clone().resize({ width: w, withoutEnlargement: true }).webp({ quality: q }).toFile(`${out}/${n}.webp`);
    if (w > 600) await img.clone().resize({ width: w > 1200 ? 900 : 640, withoutEnlargement: true }).webp({ quality: 70 }).toFile(`${out}/${n}-s.webp`);
    meta[n] = [i.width, i.height];
  }
// Logo: trimmed, colours untouched
const logo = path.join(raw, files.find((f) => f.startsWith("logo-metland")));
const l = await sharp(logo).trim().resize({ width: 720 }).webp({ quality: 92, alphaQuality: 95 }).toFile(`${out}/logo.webp`);
meta.logo = [l.width, l.height];
fs.writeFileSync("components/image-sizes.json", JSON.stringify(meta));
console.log(Object.keys(meta).length, JSON.stringify(meta.logo));
