/**
 * Store screenshots: each simulator screenshot from store/screenshots/raw (iPhone 18 Pro, 1206 × 2622)
 * is placed on the subject colour with a short Slovak caption above it, in the sizes the stores take
 * (App Store sizes checked 2026-10-11 in Apple's „Screenshot specifications“):
 *   store/screenshots/app-store-1206x2622/  the REQUIRED App Store size: „iPhone with Dynamic Island
 *                                           (medium display)“ – iPhone 15 Pro … 18 Pro
 *   store/screenshots/app-store-1320x2868/  optional: „iPhone with Dynamic Island (large display)“ – Pro Max
 *   store/screenshots/google-play/          1080 × 1920 (9:16 – Play rejects images taller than 2:1)
 * PNG, RGB without an alpha channel (App Store Connect rejects transparency).
 *
 * The raw screenshots come from the iOS simulator with a seeded demo profile („Ema“, 7-day
 * streak) – see docs/google-play.md. Run: npm i --no-save sharp && node scripts/make-screenshots.js
 */
const fs = require('fs');
const path = require('path');

// The captions use Charter, a serif close to the app's New York (which sharp can't load: a hidden
// system font). sharp needs a fontconfig file to find system fonts at all.
require('./sharp-fonts');
const sharp = require('sharp');

const ROOT = path.join(__dirname, '..', 'store', 'screenshots');
const RAW = path.join(ROOT, 'raw');

const PURPLE = ['#8E87E6', '#6C64D0'];
const CORAL = ['#E8794F', '#C24E25'];

/**
 * Store order: the first two or three are what most people see. The App Store takes up to 10,
 * Google Play up to 8 (the first 8 here).
 * Task shots are opened in Expo Go with the development-only link drill?task=<id>,… (src/app/drill.tsx):
 * 02 data-v-praxi:mc:7 (answered), 09 obsah-v-sieti:mc:12, 10 ciselna-os:mc:18 (answered).
 */
const SHOTS = [
  { file: '01-domov.png', colors: PURPLE, caption: ['Príprava na Testovanie 9', 'z matematiky a slovenčiny'] },
  { file: '02-uloha.png', colors: PURPLE, caption: ['Okamžitá kontrola', 's vysvetlením riešenia'] },
  { file: '09-obrazky.png', colors: PURPLE, caption: ['Úlohy s obrázkami,', 'grafmi aj tabuľkami'] },
  { file: '03-obsah.png', colors: PURPLE, caption: ['Všetky témy z testu,', 'v každej zbieraj hviezdy'] },
  { file: '05-ukazka.png', colors: CORAL, caption: ['Vyše 50 ukážok na čítanie', 'vrátane slovenských klasikov'] },
  { file: '07-oslava.png', colors: CORAL, caption: ['Denný cieľ, séria', 'a nové hviezdy'] },
  { file: '04-pripravenost.png', colors: PURPLE, caption: ['Pripravenosť na test', 'a plán do marca'] },
  { file: '06-ukazka-uloha.png', colors: CORAL, caption: ['Čítanie s porozumením', 'a vysvetlenie každej odpovede'] },
  { file: '10-ciselna-os.png', colors: PURPLE, caption: ['Číselná os, postupnosti', 'aj logické úlohy'] },
  { file: '08-odznaky.png', colors: PURPLE, caption: ['Odznaky', 'za pravidelné učenie'] },
];

/** How many screenshots each store takes. */
const MAX_SHOTS = { 'app-store-1206x2622': 10, 'app-store-1320x2868': 10, 'google-play': 8 };

/** Raw shots copied to the website (in this order). */
const WEB_SHOTS = ['01-domov', '02-uloha', '05-ukazka', '07-oslava'];

const SIZES = {
  'app-store-1206x2622': { width: 1206, height: 2622, top: 512, font: 76, line: 96, radius: 64, bottom: 82 },
  'app-store-1320x2868': { width: 1320, height: 2868, top: 560, font: 83, line: 105, radius: 70, bottom: 90 },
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
    <g font-family="Charter, Georgia, serif" font-size="${font}" font-weight="700" fill="#FFFFFF">${text}</g>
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
    fs.rmSync(out, { recursive: true, force: true }); // no stale files from an older set
    fs.mkdirSync(out, { recursive: true });
    const shots = SHOTS.slice(0, MAX_SHOTS[dir]);
    for (const [i, s] of shots.entries()) {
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
      const file = path.join(out, name);
      await sharp(image).flatten({ background: s.colors[1] }).removeAlpha().png().toFile(file);
      const meta = await sharp(file).metadata();
      if (meta.width !== size.width || meta.height !== size.height || meta.hasAlpha) {
        throw new Error(`${dir}/${name}: ${meta.width} × ${meta.height}, alpha ${meta.hasAlpha}`);
      }
    }
    console.log(`store/screenshots/${dir}: ${shots.length}`);
  }

  // Small copies of four raw shots for the website's "Ako to vyzerá" strip (shown about 210 px wide).
  const web = path.join(__dirname, '..', 'website', 'site', 'img');
  for (const name of WEB_SHOTS) {
    await sharp(path.join(RAW, `${name}.png`)).resize({ width: 420 }).webp({ quality: 80 }).toFile(path.join(web, `screen-${name}.webp`));
  }
  console.log(`website/site/img: ${WEB_SHOTS.length} screen-*.webp`);
})();
