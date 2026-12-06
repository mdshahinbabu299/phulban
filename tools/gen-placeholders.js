// One-off generator: writes placeholder flower photos (SVG, 1600x1067 & 800x533)
// Night-garden mood so the site looks intentional before real photos arrive.
"use strict";
const fs = require("fs");
const path = require("path");

const flowers = [
  { key: "rose", bn: "গোলাপ", en: "Rose", color: "#ff758f", deep: "#8a2a3d" },
  { key: "lotus", bn: "পদ্ম", en: "Lotus", color: "#ffb3c6", deep: "#8a3a55" },
  { key: "gondhoraj", bn: "গন্ধরাজ", en: "Night Jasmine", color: "#f2ecdf", deep: "#6d6455" },
  { key: "shiuli", bn: "শিউলি", en: "Shiuli", color: "#eaf4ec", deep: "#5f6d64" },
  { key: "sunflower", bn: "সূর্যমুখী", en: "Sunflower", color: "#ffd166", deep: "#8a6a2a" },
  { key: "tuberose", bn: "রজনীগন্ধা", en: "Tuberose", color: "#d8efe6", deep: "#54706a" },
];

function petalGroup(color, deep, cx, cy, scale, petalCount) {
  let petals = "";
  const step = 360 / petalCount;
  for (let i = 0; i < petalCount; i++) {
    const a = (i * step * Math.PI) / 180;
    // teardrop petal rotated around bloom center
    const px = cx + Math.cos(a) * 60 * scale;
    const py = cy + Math.sin(a) * 60 * scale;
    petals += `<ellipse cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" rx="${(34 * scale).toFixed(1)}" ry="${(15 * scale).toFixed(1)}" transform="rotate(${(i * step).toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)})" fill="url(#pet)" opacity="0.9"/>`;
  }
  return petals;
}

function makeSvg(f, w, h) {
  const cx = w / 2;
  const cy = h / 2;
  const scale = w / 1600;
  const petals =
    petalGroup(f.color, f.deep, cx, cy, 1.15, 7) +
    petalGroup(f.color, f.deep, cx, cy, 0.75, 5) +
    `<circle cx="${cx}" cy="${cy}" r="${46 * scale}" fill="url(#core)"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#070d0f"/>
    <stop offset="60%" stop-color="#0c1a1a"/>
    <stop offset="100%" stop-color="#0a1416"/>
  </linearGradient>
  <radialGradient id="moon" cx="50%" cy="42%" r="55%">
    <stop offset="0%" stop-color="#22423c"/>
    <stop offset="100%" stop-color="#0c1a1a"/>
  </radialGradient>
  <radialGradient id="glow" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="${f.color}" stop-opacity="0.32"/>
    <stop offset="100%" stop-color="${f.color}" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="pet" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="${f.color}"/>
    <stop offset="100%" stop-color="${f.deep}"/>
  </linearGradient>
  <radialGradient id="core" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="${f.color}" stop-opacity="0.85"/>
    <stop offset="100%" stop-color="${f.deep}" stop-opacity="0.4"/>
  </radialGradient>
</defs>
<rect width="${w}" height="${h}" fill="url(#bg)"/>
<rect width="${w}" height="${h}" fill="url(#moon)"/>
<circle cx="${cx}" cy="${cy}" r="${w * 0.34}" fill="url(#glow)"/>
${petals}
<text x="${cx}" y="${h - 34 * scale}" text-anchor="middle" font-family="serif" font-size="${26 * scale}" fill="#8fa8a0" opacity="0.75">${f.bn} · ${f.en} — placeholder photo</text>
</svg>`;
}

const dir = path.join(__dirname, "..", "images");
fs.mkdirSync(dir, { recursive: true });
for (const f of flowers) {
  fs.writeFileSync(path.join(dir, `${f.key}-1600.svg`), makeSvg(f, 1600, 1067));
  fs.writeFileSync(path.join(dir, `${f.key}-800.svg`), makeSvg(f, 800, 533));
}
console.log("wrote 12 placeholder images");
