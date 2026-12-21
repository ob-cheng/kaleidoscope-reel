// Draws every frame of scene.html in Chrome and turns them into ../kaleido-reel.mp4. macOS only (mux.swift).
//   python3 -m http.server 5173 --bind 127.0.0.1   (in the project folder), then   node make/render.mjs
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const here = import.meta.dirname, tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'reel-')), port = 9378, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${tmp}/profile`, '--window-size=1920,1080', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
try {
  let page; for (let i = 0; i < 50 && !page; i++) { await wait(200); page = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).then((l) => l.find((t) => t.type === 'page')).catch(() => {}); }
  const ws = new WebSocket(page.webSocketDebuggerUrl), waiting = new Map(); let id = 0; await new Promise((r) => { ws.onopen = r; });
  ws.onmessage = (e) => { const d = JSON.parse(e.data); if (d.id) waiting.get(d.id)?.(d.result ?? d); };
  const send = (method, params = {}) => new Promise((done) => { waiting.set(++id, done); ws.send(JSON.stringify({ id, method, params })); });
  const run = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result.value; };
  await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
  const open = async () => { await send('Page.navigate', { url: `http://127.0.0.1:5173/make/scene.html` }); for (let i = 0; !(await run('!!window.reel').catch(() => false)); i++) { if (i > 300) throw new Error('scene.html did not load'); await wait(200); } };
  await open();
  const n = await run('reel.END'); fs.writeFileSync(`${tmp}/sound.wav`, Buffer.from(await run('reel.sound()'), 'base64'));
  for (let f = 0; f < n; f++) fs.writeFileSync(`${tmp}/${String(f).padStart(4, '0')}.png`, Buffer.from(await run(`reel.draw(${f}), reel.image()`), 'base64'));
  execFileSync('swift', ['-suppress-warnings', `${here}/mux.swift`, tmp, `${tmp}/reel.mp4`], { stdio: 'inherit' }); fs.copyFileSync(`${tmp}/reel.mp4`, `${here}/../kaleido-reel.mp4`);
} finally { chrome.kill(); await wait(500); fs.rmSync(tmp, { recursive: true, force: true }); }
