// Reusable CDP screenshot tool for the running RITE SPA.
// node _shot.mjs <route> <out> <w> <h> <mobile:0|1> <full:0|1>
import { spawn } from 'node:child_process';
import http from 'node:http';
import net from 'node:net';
import fs from 'node:fs';
import WS from 'ws';

const route = process.argv[2];
const out = process.argv[3];
const width = parseInt(process.argv[4] || '1440', 10);
const height = parseInt(process.argv[5] || '900', 10);
const mobile = process.argv[6] === '1';
const full = process.argv[7] === '1';
const base = process.env.SHOT_BASE || 'http://localhost:5173';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 9400 + Math.floor(Math.random() * 500);
const getJSON = (p) => new Promise((res, rej) => http.get({ host: '127.0.0.1', port: PORT, path: p }, (r) => { let d = ''; r.on('data', c => d += c); r.on('end', () => res(JSON.parse(d))); }).on('error', rej));
const waitPort = (port) => new Promise((res) => { const t = setInterval(() => { const s = net.connect(port, '127.0.0.1'); s.on('connect', () => { s.destroy(); clearInterval(t); res(); }); s.on('error', () => s.destroy()); }, 150); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const tmp = `${process.env.TEMP}/cdp_${Date.now()}_${PORT}`;
const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${PORT}`, `--user-data-dir=${tmp}`, '--no-first-run', '--no-default-browser-check', '--force-device-scale-factor=1', `--window-size=${width},${height}`, 'about:blank']);
await waitPort(PORT); await sleep(500);
const page = (await getJSON('/json')).find(t => t.type === 'page');
const ws = new WS(page.webSocketDebuggerUrl, { perMessageDeflate: false });
let id = 0; const pend = new Map(); const errors = [];
const send = (m, p = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
ws.on('message', m => { const o = JSON.parse(m); if (o.id && pend.has(o.id)) { pend.get(o.id)(o.result); pend.delete(o.id); } if (o.method === 'Runtime.consoleAPICalled' && o.params.type === 'error') errors.push(o.params.args.map(a => a.value || a.description || '').join(' ')); });
await new Promise(r => ws.on('open', r));
await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
await send('Page.navigate', { url: `${base}${route}` });
await sleep(6000);
const overflow = (await send('Runtime.evaluate', { expression: 'Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - window.innerWidth', returnByValue: true })).result.value;
let clip;
if (full) { const lm = await send('Page.getLayoutMetrics'); const cs = lm.cssContentSize || lm.contentSize; clip = { x: 0, y: 0, width, height: Math.ceil(cs.height), scale: 1 }; }
const shot = await send('Page.captureScreenshot', full ? { format: 'png', clip, captureBeyondViewport: true } : { format: 'png' });
fs.writeFileSync(out, Buffer.from(shot.data, 'base64'));
console.log(`OK ${out} overflow=${overflow} errors=${errors.length}`);
ws.close(); chrome.kill(); process.exit(0);
