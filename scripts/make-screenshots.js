/**
 * Store screenshots: each simulator screenshot from store/screenshots/raw (iPhone, 1206 × 2622) is
 * placed on the subject colour with a short Slovak caption above it, in the sizes the stores take:
 *   store/screenshots/app-store/*.png    1320 × 2868 (iPhone 6.9″, the required App Store size)
 *   store/screenshots/google-play/*.png  1080 × 1920 (9:16 – Play rejects images taller than 2:1)
 *
 * The raw screenshots come from the iOS simulator with a seeded demo profile („Ema“, 7-day
 * streak) – see docs/google-play.md. Run: npm i --no-save sharp && node scripts/make-screenshots.js
 */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = path.join(__dirname, '..', 'store', 'screenshots');
const RAW = path.join(ROOT, 'raw');

const PURPLE = ['#8E87E6', '#6C64D0'];
const CORAL = ['#E8794F', '#C24E25'];

/** Store order: the first two or three are what most people see. */
const SHOTS = [
  { file: '01-domov.png', colors: PURPLE, caption: ['Príprava na Testovanie 9', 'z matematiky a slovenčiny'] },
  { file: '02-uloha.png', colors: PURPLE, caption: ['Okamžitá kontrola', 's vysvetlením riešenia'] },
  { file: '03-cesta.png', colors: PURPLE, caption: ['Cesta k testu:', 'zbieraj hviezdy v každej téme'] },
  { file: '05-ukazka.png', colors: CORAL, caption: ['49 ukážok na čítanie', 'vrátane slovenských klasikov'] },
  { file: '07-oslava.png', colors: CORAL, caption: ['Denný cieľ, séria', 'a nové hviezdy'] },
  { file: '04-pripravenost.png', colors: PURPLE, caption: ['Pripravenosť na test', 'a plán do marca'] },
  { file: '08-odznaky.png', colors: PURPLE, caption: ['Odznaky', 'za pravidelné učenie'] },
  { file: '06-ukazka-uloha.png', colors: CORAL, caption: ['Čítanie s porozumením', 'a vysvetlenie každej odpovede'] },
];

const SIZES = {
  'app-store': { width: 1320, height: 2868, top: 560, font: 92, line: 112, radius: 70, bottom: 90 },
  'google-play': { width: 1080, height: 1920, top: 380, font: 64, line: 78, radius: 46, bottom: 50 },
};

const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function background({ width, height, top, font, line }, colors, caption) {
  const y0 = top / 2 - ((caption.length - 1) * line) / 2 + font * 0.35;
  const text = caption
    .map((l, i) => `<text x="${width / 2}" y="${y0 + i * line}" text-anchor="middle">${escape(l)}</text>`)
    .join('');
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${colors[0]}"/><stop offset="1" stop-color="${colors[1]}"/></linearGradient></defs>
    <rect width="${width}" height="${height}" fill="url(#bg)"/>
    <g font-family="SF Pro Rounded, Arial Rounded MT Bold, Helvetica Neue, Arial, sans-serif" font-size="${font}" font-weight="700" fill="#FFFFFF">${text}</g>
  </svg>`);
}

async function framed(file, size) {
  const { width, height, top, radius, bottom } = size;
  const maxHeight = height - top - bottom;
  const meta = await sharp(file).metadata();
  const h = maxHeight;
  const w = Math.round((meta.width / meta.height) * h);
  const mask = Buffer.from(`<svg width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="${radius}" ry="${radius}"/></svg>`);
  const shot = await sharp(file).resize(w, h).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
  const shadow = await sharp(
    Buffer.from(`<svg width="${w + 80}" height="${h + 80}"><rect x="40" y="52" width="${w}" height="${h}" rx="${radius}" fill="#000" opacity="0.28"/></svg>`),
  )
    .blur(18)
    .png()
    .toBuffer();
  return { shot, shadow, left: Math.round((width - w) / 2), w, h };
}

(async () => {
  for (const [dir, size] of Object.entries(SIZES)) {
    const out = path.join(ROOT, dir);
    fs.mkdirSync(out, { recursive: true });
    for (const [i, s] of SHOTS.entries()) {
      const { shot, shadow, left } = await framed(path.join(RAW, s.file), size);
      const name = `${String(i + 1).padStart(2, '0')}-${s.file.replace(/^\d+-/, '')}`;
      const image = await sharp(background(size, s.colors, s.caption))
        .composite([
          { input: shadow, left: left - 40, top: size.top - 40 },
          { input: shot, left, top: size.top },
        ])
        .png()
        .toBuffer();
      // App Store Connect rejects screenshots with an alpha channel; sharp composites last, so flatten in a second pass.
      await sharp(image).flatten({ background: s.colors[1] }).removeAlpha().png().toFile(path.join(out, name));
    }
    console.log(`store/screenshots/${dir}: ${SHOTS.length}`);
  }
})();
