/**
 * A printed flyer for a school notice board: store/flyer/deviatak-letak-a4.pdf (A4) and
 * deviatak-letak-a4-spadavka.pdf (216 × 303 mm, 3 mm bleed on every side, for a print shop).
 * The page is the cover of an exercise book with a name label, like the app icon; text and QR
 * codes are vectors and the pictures have about 400 dpi or more, so it also prints well on A3.
 *
 * Headless Chrome turns the HTML below into the PDF. Needs Google Chrome and the internet (the fonts
 * Playwrite SK – Slovak school handwriting – and Sofia Sans come from Google Fonts, both open licence).
 * Run: node scripts/make-flyer.js
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { toQR } = require('toqr'); // comes with Expo (the QR code of `npm start`)

const ROOT = path.join(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'store', 'flyer');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const FONTS =
  'https://fonts.googleapis.com/css2?family=Playwrite+SK:wght@400&family=Sofia+Sans:wght@400..900&family=Sofia+Sans+Extra+Condensed:wght@700..900&display=block';

const APP_STORE = 'https://apps.apple.com/app/id6819262826';
const GOOGLE_PLAY = 'https://play.google.com/store/apps/details?id=sk.stefanhudzik.prijimacky';

const dataUri = (file, type) => `data:${type};base64,${fs.readFileSync(path.join(ROOT, file)).toString('base64')}`;
const screen = (name) => dataUri(`store/screenshots/raw/${name}.png`, 'image/png');

/** A QR code as one SVG path, with the quiet zone of 4 modules the standard asks for. */
function qr(url) {
  const cells = toQR(url, 0); // 0 = error correction M
  const n = Math.sqrt(cells.length);
  let d = '';
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (!cells[y * n + x]) continue;
      let w = 1;
      while (x + w < n && cells[y * n + x + w]) w++;
      d += `M${x} ${y}h${w}v1h-${w}z`;
      x += w;
    }
  }
  return `<svg class="qr" viewBox="-4 -4 ${n + 8} ${n + 8}" shape-rendering="crispEdges"><path d="${d}"/></svg>`;
}

/** Squared paper w × h mm with a red margin line – real lines, because Chrome puts an SVG pattern into the PDF as a blurry picture. */
function squared(w, h) {
  let d = '';
  for (let x = 5; x < w; x += 5) d += `M${x} 0V${h}`;
  for (let y = 5; y < h; y += 5) d += `M0 ${y}H${w}`;
  return `<svg class="grid" viewBox="0 0 ${w} ${h}"><path d="${d}" stroke="#c9d8ee" stroke-width="0.22"/><path d="M10 0V${h}" stroke="#e08a80" stroke-width="0.5"/></svg>`;
}

const tick = '<svg viewBox="0 0 24 24"><path d="M3 13.5 9.2 20 21.5 4.5"/></svg>';
const phone = (name, cls) => `<div class="phone ${cls}"><div class="glass"><img src="${screen(name)}" alt=""><i></i></div></div>`;

const html = (bleed) => `<!doctype html>
<html lang="sk"><head><meta charset="utf-8"><title>Deviatak – Test9</title>
<link rel="stylesheet" href="${FONTS}">
<style>
  @page { size: ${210 + 2 * bleed}mm ${297 + 2 * bleed}mm; margin: 0 }
  :root {
    --math: #5a4fc3; --math-edge: #3f3699; --sjl: #c94d24; --sjl-edge: #9a3917;
    --paper: #fbf8f1; --ink: #1f2a5c; --pen: #2340a8; --red: #c8372d; --note: #ffe680;
  }
  * { box-sizing: border-box; margin: 0; padding: 0 }
  html { -webkit-print-color-adjust: exact; print-color-adjust: exact }
  body { position: relative; width: ${210 + 2 * bleed}mm; height: ${297 + 2 * bleed}mm; overflow: hidden; background: var(--math);
    font-family: 'Sofia Sans', sans-serif; color: var(--paper) }
  .hand { font-family: 'Playwrite SK', cursive; color: var(--pen) }

  /* the cover: math purple above, SJL coral below, a darker spine */
  .cover { position: absolute; inset: 0 }
  .cover .sjl { position: absolute; left: 0; right: 0; bottom: 0; height: ${62 + bleed}mm; background: var(--sjl) }
  .cover .spine { position: absolute; left: 0; top: 0; bottom: 0; width: ${9 + bleed}mm; background: var(--math-edge) }
  .cover .spine b { position: absolute; left: 0; right: 0; bottom: 0; height: ${62 + bleed}mm; background: var(--sjl-edge) }

  .page { position: absolute; left: ${bleed}mm; top: ${bleed}mm; width: 210mm; height: 297mm }
  .page > * { position: absolute }

  /* the name label */
  .label { left: 21mm; top: 13mm; width: 176mm; height: 45mm; background: var(--paper); border-radius: 2.5mm; box-shadow: 0 1.1mm 0 var(--math-edge) }
  .label::before { content: ''; position: absolute; inset: 1.8mm; border: 0.5mm solid var(--red); border-radius: 1.4mm }
  .label div { position: absolute; left: 8mm; right: 8mm; border-bottom: 0.3mm solid #b9b3a3 }
  .label small { position: absolute; left: 0; bottom: 1mm; font-size: 9pt; color: #6b6f86 }
  .label .name { top: 5mm; height: 21.5mm }
  .label .name span { position: absolute; left: 18mm; bottom: -3.4mm; font-size: 40pt; line-height: 1.6; white-space: nowrap }
  .label .subject { top: 27mm; height: 12mm; right: 52mm }
  .label .class { top: 27mm; height: 12mm; left: 130mm }
  .label .subject span, .label .class span { position: absolute; bottom: -1.5mm; font-size: 15pt; line-height: 1.6; white-space: nowrap }
  .label .subject span { left: 18mm } .label .class span { left: 15mm }

  h1 { left: 20.5mm; top: 63mm; width: 180mm; font: 800 37pt/1 'Sofia Sans', sans-serif; letter-spacing: -0.01em }
  h1 b { display: block; font: 900 122pt/0.86 'Sofia Sans Extra Condensed', sans-serif; letter-spacing: -0.005em; white-space: nowrap; color: var(--note) }

  .facts { left: 21mm; top: 122mm; width: 86mm; list-style: none }
  .facts li { position: relative; padding-left: 11mm; margin-bottom: 5.4mm; font-size: 15.5pt; line-height: 1.22; font-weight: 500 }
  .facts li b { display: block; font-weight: 800; font-size: 17.5pt; white-space: nowrap }
  .facts svg { position: absolute; left: 0; top: 0.6mm; width: 7.4mm; height: 7.4mm; fill: none; stroke: var(--note); stroke-width: 3.6; stroke-linecap: round; stroke-linejoin: round }

  .phone { width: 55mm; background: #14161f; border-radius: 9mm; padding: 1.7mm }
  .glass { position: relative; overflow: hidden; border-radius: 7.4mm; aspect-ratio: 1206 / 2622 }
  .glass img { display: block; width: 100% }
  .glass i { position: absolute; left: 35%; top: 1.3%; width: 30%; height: 3.6%; border-radius: 3mm; background: #000 }
  .front { left: 107mm; top: 119mm; transform: rotate(-4deg) }
  .back { left: 147mm; top: 126mm; transform: rotate(6deg) }

  .sticky { left: 139mm; top: 120mm; width: 47mm; height: 30mm; padding: 6.2mm 0 0; background: var(--note); border-bottom: 1mm solid #e9c94a; color: #3a3000; transform: rotate(4deg); text-align: center; line-height: 1.15 }
  .sticky span { display: block; font-size: 12.5pt; font-weight: 600 }
  .sticky strong { display: block; font-size: 23pt; font-weight: 900; margin-top: 0.6mm; white-space: nowrap }

  /* a sheet of squared paper with the codes */
  .sheet { left: 15mm; top: 205mm; width: 186mm; height: 77mm; background: var(--paper); box-shadow: 0 1.2mm 0 rgba(60, 20, 10, 0.35); overflow: hidden }
  .sheet > * { position: absolute }
  .sheet .grid { inset: 0; width: 100%; height: 100% }
  .scan { left: 15mm; top: 7mm; width: 64mm }
  .scan .hand { font-size: 21pt; line-height: 1.75; white-space: nowrap }
  .scan p { color: var(--ink); font-size: 13pt; line-height: 1.3; font-weight: 500; margin-top: 2mm }
  .stamp { left: 17mm; top: 52mm; padding: 1.2mm 4.5mm 0.6mm; border: 1.1mm solid var(--red); border-radius: 2.4mm; color: var(--red); font-size: 27pt; line-height: 1.15; font-weight: 900; letter-spacing: 0.05em; transform: rotate(-5deg) }
  .store { top: 4mm; width: 47mm; text-align: center; color: var(--ink) }
  .store h2 { font-size: 17pt; line-height: 1.2; font-weight: 800 }
  .store .qr { display: block; width: 47mm; height: 47mm; margin: 0.8mm 0 2.4mm; background: #fff; border: 0.3mm solid #b9b3a3; border-radius: 1.5mm }
  .store.ios { left: 82mm } .store.android { left: 134mm }
  .badge { display: block; height: 12mm; margin: 0 auto }
  /* Google's picture has transparent space above and below the badge: 192 of its 250 px are the badge */
  .badge.play { height: 15.63mm; margin-top: -1.81mm }

  .foot { left: 15mm; right: 9mm; top: 284.8mm; font-size: 9pt; line-height: 1.25; font-weight: 500; text-align: center }
  .foot small { display: block; font-size: 5.8pt; margin-top: 0.5mm }
</style></head><body>
<div class="cover"><div class="sjl"></div><div class="spine"><b></b></div></div>
<div class="page">
  <div class="label">
    <div class="name"><small>Meno</small><span class="hand">Deviatak – Test9</span></div>
    <div class="subject"><small>Predmet</small><span class="hand">matematika a slovenčina</span></div>
    <div class="class"><small>Trieda</small><span class="hand">9.</span></div>
  </div>
  <h1>Priprav sa v mobile na <b>Testovanie 9</b></h1>
  <ul class="facts">
    <li>${tick}<b>Matematika aj slovenčina</b>26 tém z každého predmetu</li>
    <li>${tick}<b>Cvičné testy</b>30 úloh s časomierou</li>
    <li>${tick}<b>Vysvetlené riešenia</b>a opakovanie vlastných chýb</li>
    <li>${tick}<b>Bez reklám</b>a bez registrácie</li>
  </ul>
  ${phone('02-uloha', 'back')}
  ${phone('01-domov', 'front')}
  <div class="sticky"><span>Testovanie 9</span><strong>17. 3. 2027</strong></div>
  <div class="sheet">
    ${squared(186, 77)}
    <div class="scan"><div class="hand">Naskenuj kód</div><p>fotoaparátom v&nbsp;mobile.<br>Nejde to? Vyhľadaj si<br>aplikáciu <b>Deviatak – Test9</b>.</p></div>
    <div class="stamp">ZADARMO</div>
    <div class="store ios"><h2>iPhone</h2>${qr(APP_STORE)}<img class="badge" src="${dataUri('website/site/img/badge-app-store.svg', 'image/svg+xml')}" alt=""></div>
    <div class="store android"><h2>Android</h2>${qr(GOOGLE_PLAY)}<img class="badge play" src="${dataUri('website/site/img/badge-google-play.png', 'image/png')}" alt=""></div>
  </div>
  <p class="foot"><b>Neoficiálna aplikácia, nie je spojená s NIVaM.</b> Viac na <b>test9.stevoserver.work</b><small>Apple, logo Apple, iPhone a App Store sú ochranné známky spoločnosti Apple Inc. Google Play a logo Google Play sú ochranné známky spoločnosti Google LLC.</small></p>
</div>
</body></html>`;

fs.mkdirSync(OUT_DIR, { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'flyer-'));
for (const [name, bleed] of [['deviatak-letak-a4', 0], ['deviatak-letak-a4-spadavka', 3]]) {
  const page = path.join(tmp, `${name}.html`);
  const out = path.join(OUT_DIR, `${name}.pdf`);
  fs.writeFileSync(page, html(bleed));
  execFileSync(CHROME, ['--headless=new', `--user-data-dir=${path.join(tmp, 'profile')}`, '--no-first-run', '--no-pdf-header-footer', '--virtual-time-budget=15000', `--print-to-pdf=${out}`, `file://${page}`], { stdio: 'ignore' });
  console.log(`${path.relative(ROOT, out)} – ${(fs.statSync(out).size / 1e6).toFixed(1)} MB`);
}
fs.rmSync(tmp, { recursive: true, force: true });
