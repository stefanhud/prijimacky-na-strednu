/**
 * A vertical promo video (1080 × 1920, 30 fps, H.264, no sound – add music in the social app) from the
 * website's animated phone („Ako to funguje“ in website/site): the same CSS animation, laid out for
 * Reels / TikTok / Shorts with the app name on top, a caption that follows the scenes and the
 * unofficial notice at the bottom. Writes store/promo/deviatak-promo-1080x1920.mp4, which ends on the
 * website address; with --stores (once the app is in the stores) deviatak-promo-stores-1080x1920.mp4,
 * which ends on „Zadarmo v App Store a Google Play“.
 *
 * Headless Chrome renders the page (served from website/site) at 540 × 960 CSS px with device scale 2;
 * every frame seeks all CSS animations to its time, so the video doesn't depend on render speed.
 * Needs Google Chrome and ffmpeg (brew install ffmpeg), Node ≥ 22 (built-in WebSocket).
 * Run: node scripts/make-promo-video.js
 * Single frames to check the layout: node scripts/make-promo-video.js --stills 2,9,17,21,24 (PNGs in the
 * system temp folder).
 */
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const SITE = path.join(__dirname, '..', 'website', 'site');
const OUT_DIR = path.join(__dirname, '..', 'store', 'promo');
const STORES = process.argv.includes('--stores');
const OUT = path.join(OUT_DIR, STORES ? 'deviatak-promo-stores-1080x1920.mp4' : 'deviatak-promo-1080x1920.mp4');
// The caption under the end card: the website, or the stores once the app is public there.
const ENDING = STORES ? { text: 'Zadarmo v App Store a Google Play', url: false } : { text: 'test9.stevoserver.work', url: true };
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const FPS = 30;
// One 25 s loop of the website animation: from the moment the first scene has faded in to just
// before the end card fades out; the last frame is then held.
const START = 0.3;
const END = 24.5;
const HOLD = 1.5;

const TYPES = { '.html': 'text/html', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.txt': 'text/plain' };

function serveSite() {
  const server = http.createServer((req, res) => {
    let file = path.join(SITE, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!file.startsWith(SITE)) return res.writeHead(403).end();
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file)) return res.writeHead(404).end();
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

function launchChrome() {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'promo-chrome-'));
  const chrome = spawn(CHROME, [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${profile}`,
    '--hide-scrollbars',
    '--force-color-profile=srgb',
    '--no-first-run',
    'about:blank',
  ]);
  return new Promise((resolve, reject) => {
    let log = '';
    chrome.stderr.on('data', (chunk) => {
      log += chunk;
      const match = log.match(/DevTools listening on (ws:\/\/\S+)/);
      if (match) resolve({ chrome, port: new URL(match[1]).port, profile });
    });
    chrome.on('exit', (code) => reject(new Error(`Chrome exited (${code}):\n${log}`)));
  });
}

/** A minimal Chrome DevTools Protocol client for one page. */
async function connect(port) {
  const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });
  let nextId = 1;
  const pending = new Map();
  const listeners = new Map();
  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
    } else if (msg.method && listeners.has(msg.method)) {
      listeners.get(msg.method)(msg.params);
      listeners.delete(msg.method);
    }
  };
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = nextId++;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
  const once = (method) => new Promise((resolve) => listeners.set(method, resolve));
  const evaluate = async (expression) => {
    const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };
  return { send, once, evaluate, close: () => ws.close() };
}

// Runs in the page: keeps only the phone and lays the video out around it. The caption shows the
// title of the step that belongs to the current scene (the steps beside the phone on the website),
// then the ENDING with the end card.
const LAYOUT = `(() => {
  const ending = ${JSON.stringify(ENDING)};
  const phone = document.querySelector('.phone');
  const steps = [...document.querySelectorAll('.promo-steps h3')].map((h) => h.textContent.trim());
  const captions = [...steps, ending.text];
  const icon = document.querySelector('.hero img').getAttribute('src');
  const style = document.createElement('style');
  style.textContent = \`
    body.video { width: 540px; height: 960px; margin: 0; overflow: hidden; }
    .v-head { position: absolute; top: 58px; left: 0; right: 0; text-align: center; }
    .v-head img { width: 58px; height: 58px; border-radius: 13px; border: 1.5px solid var(--border); box-shadow: 0 6px 16px rgba(31, 42, 92, 0.16); }
    .v-head h1 { margin: 10px 0 2px; font-size: 32px; line-height: 1.1; letter-spacing: -0.2px; }
    .v-head p { margin: 0; color: var(--muted); font-size: 15px; }
    .v-caps { position: absolute; top: 198px; left: 20px; right: 20px; height: 40px; }
    .v-caps p { position: absolute; inset: 0; margin: 0; text-align: center; font: 600 23px/40px var(--serif); opacity: 0; }
    .v-caps span { padding: 0 2px; background: linear-gradient(var(--highlight), var(--highlight)) no-repeat 0 75% / 0 55%; }
    .v-caps p.url span { color: var(--math-edge); font-family: var(--sans); font-weight: 700; font-size: 21px; }
    .video .phone { position: absolute; top: 254px; left: 120px; }
    .v-note { position: absolute; bottom: 30px; left: 30px; right: 30px; margin: 0; text-align: center; color: var(--muted); font-size: 12px; }
    .v-caps p:nth-child(1) { animation: v-cap1 25s infinite; }
    .v-caps p:nth-child(2) { animation: v-cap2 25s infinite; }
    .v-caps p:nth-child(3) { animation: v-cap3 25s infinite; }
    .v-caps p:nth-child(4) { animation: v-cap4 25s infinite; }
    .v-caps p:nth-child(5) { animation: v-cap5 25s infinite; }
    .v-caps p:nth-child(1) span { animation: v-hl1 25s infinite; }
    .v-caps p:nth-child(2) span { animation: v-hl2 25s infinite; }
    .v-caps p:nth-child(3) span { animation: v-hl3 25s infinite; }
    .v-caps p:nth-child(4) span { animation: v-hl4 25s infinite; }
    .v-caps p:nth-child(5):not(.url) span { animation: v-hl5 25s infinite; }
    @keyframes v-cap1 { 0% { opacity: 1; } 26.4% { opacity: 1; } 28%, 100% { opacity: 0; } }
    @keyframes v-cap2 { 0%, 28% { opacity: 0; } 29.6%, 50.4% { opacity: 1; } 52%, 100% { opacity: 0; } }
    @keyframes v-cap3 { 0%, 52% { opacity: 0; } 53.6%, 70.4% { opacity: 1; } 72%, 100% { opacity: 0; } }
    @keyframes v-cap4 { 0%, 72% { opacity: 0; } 73.6%, 85.6% { opacity: 1; } 87.2%, 100% { opacity: 0; } }
    @keyframes v-cap5 { 0%, 87.2% { opacity: 0; } 88.8%, 100% { opacity: 1; } }
    @keyframes v-hl1 { 0%, 1.6% { background-size: 0 55%; } 4.4%, 100% { background-size: 100% 55%; } }
    @keyframes v-hl2 { 0%, 29.6% { background-size: 0 55%; } 32.4%, 100% { background-size: 100% 55%; } }
    @keyframes v-hl3 { 0%, 53.6% { background-size: 0 55%; } 56.4%, 100% { background-size: 100% 55%; } }
    @keyframes v-hl4 { 0%, 73.6% { background-size: 0 55%; } 76.4%, 100% { background-size: 100% 55%; } }
    @keyframes v-hl5 { 0%, 88.8% { background-size: 0 55%; } 91.6%, 100% { background-size: 100% 55%; } }
  \`;
  document.head.append(style);
  const el = (tag, props = {}, children = []) => {
    const e = Object.assign(document.createElement(tag), props);
    e.append(...children);
    return e;
  };
  const head = el('div', { className: 'v-head' }, [
    el('img', { src: icon, alt: '' }),
    el('h1', { textContent: 'Deviatak – Test9' }),
    el('p', { textContent: 'Príprava na Testovanie 9 z matematiky a slovenčiny' }),
  ]);
  const caps = el('div', { className: 'v-caps' }, captions.map((text, i) => el('p', { className: i === captions.length - 1 && ending.url ? 'url' : '' }, [el('span', { textContent: text })])));
  const note = el('p', { className: 'v-note', textContent: 'Neoficiálna cvičná aplikácia, nie je spojená s NIVaM.' });
  // .promo holds the loop length the phone's animations use
  const promo = el('div', { className: 'promo' }, [phone]);
  document.body.replaceChildren(head, caps, promo, note);
  document.body.className = 'video';
  window.seek = (t) => { for (const a of document.getAnimations()) { a.pause(); a.currentTime = t * 1000; } };
  return Promise.all([document.fonts.ready, ...[...document.images].map((img) => img.decode())]).then(() => document.getAnimations().length);
})()`;

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const server = await serveSite();
  const { chrome, port, profile } = await launchChrome();
  try {
    const page = await connect(port);
    await page.send('Page.enable');
    await page.send('Emulation.setDeviceMetricsOverride', { width: 540, height: 960, deviceScaleFactor: 2, mobile: false });
    await page.send('Emulation.setEmulatedMedia', {
      features: [
        { name: 'prefers-color-scheme', value: 'light' },
        { name: 'prefers-reduced-motion', value: 'no-preference' },
      ],
    });
    const loaded = page.once('Page.loadEventFired');
    await page.send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/` });
    await loaded;
    const animations = await page.evaluate(LAYOUT);
    console.log(`${animations} animations on the page`);

    const stills = process.argv.includes('--stills') ? process.argv[process.argv.indexOf('--stills') + 1].split(',').map(Number) : null;
    if (stills) {
      for (const t of stills) {
        await page.evaluate(`seek(${t})`);
        const { data } = await page.send('Page.captureScreenshot', { format: 'png' });
        const file = path.join(os.tmpdir(), `promo-${t}.png`);
        fs.writeFileSync(file, Buffer.from(data, 'base64'));
        console.log(file);
      }
      return;
    }

    const ffmpeg = spawn('ffmpeg', [
      '-y', '-loglevel', 'error',
      '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
      '-vf', `tpad=stop_mode=clone:stop_duration=${HOLD},format=yuv420p`,
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-r', String(FPS),
      '-movflags', '+faststart',
      OUT,
    ], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise((resolve, reject) => ffmpeg.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited with ${code}`)))));

    const frames = Math.round((END - START) * FPS);
    for (let i = 0; i <= frames; i++) {
      await page.evaluate(`seek(${(START + i / FPS).toFixed(4)})`);
      const { data } = await page.send('Page.captureScreenshot', { format: 'png' });
      if (!ffmpeg.stdin.write(Buffer.from(data, 'base64'))) await new Promise((resolve) => ffmpeg.stdin.once('drain', resolve));
      if (i % FPS === 0) process.stdout.write(`\r${Math.round((i / frames) * 100)} %`);
    }
    ffmpeg.stdin.end();
    await done;
    page.close();
    const mb = (fs.statSync(OUT).size / 1e6).toFixed(1);
    console.log(`\r${path.relative(process.cwd(), OUT)}: ${(END - START + HOLD).toFixed(1)} s, ${mb} MB`);
  } finally {
    const exited = new Promise((resolve) => chrome.once('exit', resolve));
    chrome.kill();
    await exited;
    server.close();
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
