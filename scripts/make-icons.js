/**
 * Draws the app icon in the „Zošit“ style – two school exercise books (math purple behind, SJL
 * coral in front, each with a darker spine and a white name label) lying on a ruled notebook page
 * with a red margin line; a red teacher's tick on the front label – as SVG and writes every image
 * the Expo config, the stores and the website use:
 *   assets/images/icon.png, android-icon-*.png, splash-icon.png, favicon.png
 *   assets/expo.icon/Assets/*.svg (layers of the iOS 26 Icon Composer icon; settings in icon.json)
 *   store/google-play/icon-512.png, feature-graphic.png (Play Store listing)
 *   website/site/img/icon.png, apple-touch-icon.png, favicon.png, og.png
 *
 * Preview the iOS 26 icon (light, dark, tinted) with Xcode's ictool, e.g.
 *   "/Applications/Xcode.app/Contents/Applications/Icon Composer.app/Contents/Executables/ictool" \
 *     assets/expo.icon --export-image --output-file /tmp/icon.png --platform iOS --rendition Dark \
 *     --width 1024 --height 1024 --scale 1
 *
 * Run: npm i --no-save sharp && node scripts/make-icons.js
 * (sharp is not a project dependency – it is only needed to render the PNGs.)
 */
const fs = require('fs');
const path = require('path');

require('./sharp-fonts'); // the feature graphic and og.png have text
const sharp = require('sharp');

const ROOT = path.join(__dirname, '..');
const OUT_IMAGES = path.join(ROOT, 'assets', 'images');
const OUT_LAYERS = path.join(ROOT, 'assets', 'expo.icon', 'Assets');
const OUT_PLAY = path.join(ROOT, 'store', 'google-play');
const OUT_WEB = path.join(ROOT, 'website', 'site');

const C = {
  paper: '#FBF8F1',
  rule: '#D3DAF0',
  margin: '#EBA59B',
  ink: '#1F2A5C',
  label: '#FFFEFA',
  labelRule: '#D6DCEF',
  math: '#7F77DD',
  mathEdge: '#534AB7',
  sjl: '#D85A30',
  sjlEdge: '#993C1D',
  red: '#C8372D',
};

const svg = (body, w = 1024, h = 1024) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;

/** The ruled page: blue lines every 74 px and the red margin line (no fill – the fill is the paper). */
const paperLines = () =>
  Array.from({ length: 12 }, (_, i) => `<rect x="0" y="${120 + i * 74}" width="1024" height="6" fill="${C.rule}"/>`).join('') +
  `<rect x="164" y="0" width="7" height="1024" fill="${C.margin}"/>`;

const W = 430; // notebook width
const H = 560; // notebook height, including the darker bottom edge
const R = 34; // corner radius
const EDGE = 18; // the darker bottom edge (a stack of pages), like the app's chunky tiles

/**
 * One exercise book centred on (cx, cy), turned by `angle` degrees: the cover, a darker spine on
 * the left, the bottom edge and a white name label with two ruled lines. `mono`: white silhouette.
 */
function notebook(id, cx, cy, angle, cover, edge, { mono = false } = {}) {
  const x = -W / 2;
  const y = -H / 2;
  const fill = (c) => (mono ? '#FFFFFF' : c);
  const label = mono
    ? ''
    : `<rect x="-120" y="-190" width="280" height="150" rx="18" fill="${C.label}"/>
       <rect x="-92" y="-136" width="224" height="7" rx="3" fill="${C.labelRule}"/>
       <rect x="-92" y="-90" width="224" height="7" rx="3" fill="${C.labelRule}"/>`;
  return `<g transform="translate(${cx} ${cy}) rotate(${angle})">
    <clipPath id="${id}"><rect x="${x}" y="${y}" width="${W}" height="${H}" rx="${R}"/></clipPath>
    <g clip-path="url(#${id})">
      <rect x="${x}" y="${y}" width="${W}" height="${H}" fill="${fill(edge)}"/>
      <rect x="${x}" y="${y}" width="${W}" height="${H - EDGE}" rx="${R}" fill="${fill(cover)}"/>
      ${mono ? '' : `<rect x="${x}" y="${y}" width="58" height="${H}" fill="#000000" opacity="0.18"/>`}
    </g>
    ${label}
  </g>`;
}

const BACK = { cx: 430, cy: 470, angle: -10 };
const FRONT = { cx: 580, cy: 548, angle: 7 };
const back = (opts) => notebook('back', BACK.cx, BACK.cy, BACK.angle, C.math, C.mathEdge, opts);
const front = (opts) => notebook('front', FRONT.cx, FRONT.cy, FRONT.angle, C.sjl, C.sjlEdge, opts);

/** The teacher's tick, in the front book's own coordinates, so it turns with the book. */
const tick = (color = C.red) =>
  `<g transform="translate(${FRONT.cx} ${FRONT.cy}) rotate(${FRONT.angle})">
    <path d="M-78 -118 L-18 -58 L128 -238" fill="none" stroke="${color}" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/>
  </g>`;

/** Both books and the tick, at scale s around the canvas centre (the group's own centre is about (510, 520)). */
const mark = (s = 1, body = back() + front() + tick()) =>
  `<g transform="translate(512 512) scale(${s}) translate(-510 -520)">${body}</g>`;

/** Android monochrome: white books with the front book outlined by a gap, labels cut out, the tick white. */
const monochrome = () =>
  mark(
    0.68,
    `<mask id="m"><rect width="1024" height="1024" fill="#FFFFFF"/>
       <g transform="translate(${FRONT.cx} ${FRONT.cy}) rotate(${FRONT.angle})">
         <rect x="${-W / 2 - 14}" y="${-H / 2 - 14}" width="${W + 28}" height="${H + 28}" rx="${R + 14}" fill="#000000"/>
       </g></mask>
     <g mask="url(#m)">${back({ mono: true })}</g>
     <mask id="l"><rect width="1024" height="1024" fill="#FFFFFF"/>
       <g transform="translate(${FRONT.cx} ${FRONT.cy}) rotate(${FRONT.angle})"><rect x="-120" y="-190" width="280" height="150" rx="18" fill="#000000"/></g></mask>
     <g mask="url(#l)">${front({ mono: true })}</g>
     ${tick('#FFFFFF')}`,
  );

const page = `<rect width="1024" height="1024" fill="${C.paper}"/>${paperLines()}`;
const fullIcon = `${page}${mark()}`;
/** The icon as a rounded tile on a transparent background (favicon, website). */
const tile = `<clipPath id="tile"><rect width="1024" height="1024" rx="230"/></clipPath><g clip-path="url(#tile)">${fullIcon}</g>`;

const files = {
  // iOS fallback / Expo Go / store: full bleed, the system rounds the corners.
  'icon.png': svg(fullIcon),
  // Android adaptive icon: the foreground must fit the central safe circle (66 of 108 dp).
  'android-icon-foreground.png': svg(mark(0.68)),
  'android-icon-background.png': svg(page),
  'android-icon-monochrome.png': svg(monochrome()),
  // Splash: only the books on the splash background colour (paper, or the chalkboard in dark mode).
  'splash-icon.png': svg(mark(1.12)),
  // Icon Composer layers (iOS 26): one SVG per layer on the 1024 canvas; the paper is the fill in icon.json.
  'tick.svg': svg(tick()),
  'notebook-sjl.svg': svg(front()),
  'notebook-math.svg': svg(back()),
  'paper.svg': svg(paperLines()),
};

/** A wide banner (Play feature graphic, link preview): the ruled page, the books left, the name right. */
function banner(w, h, { title, sub, markScale, markX, textX, titleSize, subSize }) {
  const lines = Array.from({ length: Math.ceil(h / 56) }, (_, i) => `<rect x="0" y="${40 + i * 56}" width="${w}" height="3" fill="${C.rule}"/>`).join('');
  const titleY = h / 2 - titleSize * 0.15;
  return svg(
    `<rect width="${w}" height="${h}" fill="${C.paper}"/>${lines}<rect x="${Math.round(w * 0.06)}" y="0" width="4" height="${h}" fill="${C.margin}"/>
     <g transform="translate(${markX} ${h / 2}) scale(${markScale}) translate(-510 -520)">${back()}${front()}${tick()}</g>
     <g font-family="Charter, Georgia, serif" fill="${C.ink}">
       <text x="${textX}" y="${titleY - titleSize * 0.55}" font-size="${titleSize}" font-weight="700">${title[0]}</text>
       <text x="${textX}" y="${titleY + titleSize * 0.55}" font-size="${titleSize}" font-weight="700">${title[1]}</text>
       <text x="${textX + 2}" y="${titleY + titleSize * 0.55 + subSize * 2}" font-size="${subSize}" font-family="Helvetica Neue, Arial, sans-serif" fill="#555C7D">${sub}</text>
     </g>`,
    w,
    h,
  );
}

const featureGraphic = banner(1024, 500, {
  title: ['Prijímačky', 'na strednú'],
  sub: 'Matematika a slovenčina · Testovanie 9',
  markScale: 0.56,
  markX: 245,
  textX: 470,
  titleSize: 68,
  subSize: 27,
});
const ogImage = banner(1200, 630, {
  title: ['Prijímačky', 'na strednú'],
  sub: 'Matematika a slovenčina · Testovanie 9',
  markScale: 0.7,
  markX: 300,
  textX: 590,
  titleSize: 80,
  subSize: 31,
});

const SIZES = { 'android-icon-monochrome.png': 432, 'android-icon-foreground.png': 512, 'android-icon-background.png': 512 };

const png = (content, size) => sharp(Buffer.from(content)).resize(size, size).png();

(async () => {
  for (const [name, content] of Object.entries(files)) {
    if (name.endsWith('.svg')) {
      fs.writeFileSync(path.join(OUT_LAYERS, name), content);
      continue;
    }
    await png(content, SIZES[name] ?? 1024).toFile(path.join(OUT_IMAGES, name));
  }
  // Old layers of the graduation-cap icon.
  for (const old of ['cap.svg', 'tassel.svg', 'sparkles.svg']) fs.rmSync(path.join(OUT_LAYERS, old), { force: true });
  await png(svg(tile), 48).toFile(path.join(OUT_IMAGES, 'favicon.png'));

  // Play Store: 512 × 512 icon (Play rounds the corners itself) and a feature graphic without transparency.
  fs.mkdirSync(OUT_PLAY, { recursive: true });
  await png(files['icon.png'], 512).toFile(path.join(OUT_PLAY, 'icon-512.png'));
  await sharp(Buffer.from(featureGraphic)).flatten({ background: C.paper }).png().toFile(path.join(OUT_PLAY, 'feature-graphic.png'));

  // Website: the tile on the page, the home-screen icon (iOS rounds it), favicon and link preview.
  await png(svg(tile), 512).toFile(path.join(OUT_WEB, 'img', 'icon.png'));
  await png(files['icon.png'], 180).flatten({ background: C.paper }).toFile(path.join(OUT_WEB, 'apple-touch-icon.png'));
  await png(svg(tile), 64).toFile(path.join(OUT_WEB, 'favicon.png'));
  await sharp(Buffer.from(ogImage)).flatten({ background: C.paper }).png().toFile(path.join(OUT_WEB, 'og.png'));

  console.log('Hotovo: assets/images, assets/expo.icon/Assets, store/google-play a website/site');
})();
