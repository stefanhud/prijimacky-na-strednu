/**
 * Draws the app icon – a graduation cap on the math purple with a coral tassel and two sparkles –
 * as SVG and writes every image the Expo config uses:
 *   assets/images/icon.png, android-icon-*.png, splash-icon.png, favicon.png
 *   assets/expo.icon/Assets/*.svg (layers of the iOS 26 Icon Composer icon; settings in icon.json)
 *   store/google-play/icon-512.png, feature-graphic.png (Play Store listing)
 *
 * Run: npm i --no-save sharp && node scripts/make-icons.js
 * (sharp is not a project dependency – it is only needed to render the PNGs.)
 */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ASSETS = path.join(__dirname, '..', 'assets');
const OUT_IMAGES = path.join(ASSETS, 'images');
const OUT_LAYERS = path.join(ASSETS, 'expo.icon', 'Assets');
const OUT_PLAY = path.join(__dirname, '..', 'store', 'google-play');

const C = {
  top: '#8E87E6',
  bottom: '#6C64D0',
  purple: '#7F77DD',
  board: '#FFFFFF',
  boardEdge: '#D6D1F6',
  base: '#ECE9FC',
  baseShade: '#DCD7F8',
  coral: '#D85A30',
  coralEdge: '#993C1D',
  amber: '#FFC857',
};

const star = (cx, cy, r) =>
  `M${cx} ${cy - r} Q${cx} ${cy} ${cx + r} ${cy} Q${cx} ${cy} ${cx} ${cy + r} Q${cx} ${cy} ${cx - r} ${cy} Q${cx} ${cy} ${cx} ${cy - r}Z`;

// Cap: board is a diamond (top 286, sides at 420, front 554) with a 26 px chunky edge.
const capParts = (mono = false) => {
  const f = (c) => (mono ? '#FFFFFF' : c);
  return `
  <path d="M330 470 L330 628 C330 628 420 698 512 698 C604 698 694 628 694 628 L694 470 Z" fill="${f(C.base)}"/>
  <path d="M330 600 C330 600 420 668 512 668 C604 668 694 600 694 600 L694 628 C694 628 604 698 512 698 C420 698 330 628 330 628 Z" fill="${f(C.baseShade)}"/>
  <path d="M182 420 L512 554 L842 420 L842 446 L512 580 L182 446 Z" fill="${f(C.boardEdge)}"/>
  <path d="M512 286 L842 420 L512 554 L182 420 Z" fill="${f(C.board)}"/>`;
};

const tasselParts = (mono = false) => {
  const f = (c) => (mono ? '#FFFFFF' : c);
  return `
  <path d="M512 420 L740 461 L740 600" fill="none" stroke="${f(C.coral)}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="512" cy="420" r="26" fill="${f(C.coral)}"/>
  <rect x="726" y="590" width="28" height="22" rx="6" fill="${f(C.coralEdge)}"/>
  <path d="M718 610 H762 L776 698 Q778 712 764 712 H716 Q702 712 704 698 Z" fill="${f(C.coral)}"/>`;
};

const sparkleParts = () => `
  <path d="${star(238, 236, 62)}" fill="#FFFFFF" opacity="0.92"/>
  <path d="${star(820, 238, 36)}" fill="${C.amber}"/>`;

const svg = (body, defs = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">${defs}${body}</svg>`;

const gradient = `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="${C.top}"/><stop offset="1" stop-color="${C.bottom}"/></linearGradient></defs>`;

/** The mark centred on (512, cy) at scale s (the cap's own centre is about (512, 498)). */
const scaled = (s, body, cy = 512) => `<g transform="translate(512 ${cy}) scale(${s}) translate(-512 -498)">${body}</g>`;

/** The cap on the full icon: a bit larger and lower than drawn, so it sits in the optical centre. */
const big = (body) => scaled(1.1, body, 534);
const mark = () => big(capParts() + tasselParts());

const files = {
  // iOS fallback / Expo Go / store: full bleed, the system rounds the corners.
  'icon.png': svg(`<rect width="1024" height="1024" fill="url(#bg)"/>${sparkleParts()}${mark()}`, gradient),
  // Android adaptive icon: the foreground must fit the central safe circle (66 of 108 dp).
  'android-icon-foreground.png': svg(scaled(0.78, capParts() + tasselParts())),
  'android-icon-background.png': svg(`<rect width="1024" height="1024" fill="url(#bg)"/>${scaled(0.78, sparkleParts())}`, gradient),
  'android-icon-monochrome.png': svg(scaled(0.78, capParts(true) + tasselParts(true))),
  // Splash and favicon: the icon as a rounded tile on a transparent background.
  'splash-icon.png': svg(
    `<clipPath id="tile"><rect width="1024" height="1024" rx="230"/></clipPath>
     <g clip-path="url(#tile)"><rect width="1024" height="1024" fill="url(#bg)"/>${sparkleParts()}${mark()}</g>`,
    gradient,
  ),
  // Icon Composer layers (iOS 26): same artwork, one SVG per layer on the 1024 canvas.
  'cap.svg': svg(big(capParts())),
  'tassel.svg': svg(big(tasselParts())),
  'sparkles.svg': svg(sparkleParts()),
};

/** Play Store feature graphic, 1024 × 500: the icon tile on the left, the name and subject line on the right. */
const featureGraphic = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="500" viewBox="0 0 1024 500">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${C.top}"/><stop offset="1" stop-color="${C.bottom}"/></linearGradient></defs>
  <rect width="1024" height="500" fill="url(#bg)"/>
  <path d="${star(905, 92, 34)}" fill="${C.amber}"/>
  <path d="${star(968, 410, 22)}" fill="#FFFFFF" opacity="0.85"/>
  <g transform="translate(70 90) scale(0.3125)">
    <rect width="1024" height="1024" rx="230" fill="#FFFFFF" opacity="0.14"/>
    ${sparkleParts()}${mark()}
  </g>
  <g font-family="Arial Rounded MT Bold, Helvetica Neue, Arial, sans-serif" fill="#FFFFFF">
    <text x="440" y="222" font-size="64" font-weight="700">Prijímačky</text>
    <text x="440" y="292" font-size="64" font-weight="700">na strednú</text>
    <text x="442" y="352" font-size="27" opacity="0.92">Matematika a slovenčina · Testovanie 9</text>
  </g>
</svg>`;

const SIZES = { 'android-icon-monochrome.png': 432, 'android-icon-foreground.png': 512, 'android-icon-background.png': 512 };

(async () => {
  for (const [name, content] of Object.entries(files)) {
    if (name.endsWith('.svg')) {
      fs.writeFileSync(path.join(OUT_LAYERS, name), content);
      continue;
    }
    const size = SIZES[name] ?? 1024;
    await sharp(Buffer.from(content)).resize(size, size).png().toFile(path.join(OUT_IMAGES, name));
  }
  await sharp(Buffer.from(files['splash-icon.png'])).resize(48, 48).png().toFile(path.join(OUT_IMAGES, 'favicon.png'));
  // Play Store: 512 × 512 icon (Play rounds the corners itself) and a feature graphic without transparency.
  fs.mkdirSync(OUT_PLAY, { recursive: true });
  await sharp(Buffer.from(files['icon.png'])).resize(512, 512).png().toFile(path.join(OUT_PLAY, 'icon-512.png'));
  await sharp(Buffer.from(featureGraphic)).flatten({ background: C.purple }).png().toFile(path.join(OUT_PLAY, 'feature-graphic.png'));
  console.log('Hotovo: assets/images, assets/expo.icon/Assets a store/google-play');
})();
