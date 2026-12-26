import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

export const GOC = path.dirname(fileURLToPath(import.meta.url));

export function doc_co(argv = process.argv.slice(2)) {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith('--')) { o._.push(argv[i]); continue; }
    const k = argv[i].slice(2);
    o[k] = argv[i + 1] === undefined || argv[i + 1].startsWith('--') ? true : argv[++i];
  }
  return o;
}

const KIEU = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };

// Máy chủ tĩnh chỉ nghe ở 127.0.0.1: /m/ là bộ dựng, /d/ là thư mục tập
export function mo_may_chu(du_an) {
  const goc = { m: GOC, d: path.resolve(du_an) };
  const s = http.createServer((q, r) => {
    const u = decodeURIComponent(new URL(q.url, 'http://x').pathname), g = goc[u[1]];
    const f = g && u[2] === '/' ? path.join(g, u.slice(3)) : null;
    if (!f || !(f + path.sep).startsWith(g + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': KIEU[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' });
    fs.createReadStream(f).pipe(r);
  });
  return new Promise(ok => s.listen(0, '127.0.0.1', () => ok({ cong: s.address().port, dong: () => { s.closeAllConnections(); s.close(); } })));
}

const CHROME = [process.env.CHROME,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'];

export async function mo_trang({ cong, rong, cao, mau }) {
  const { chromium } = await import('playwright-core');
  const exe = CHROME.find(x => x && fs.existsSync(x));
  if (!exe) throw new Error('Không thấy Google Chrome. Đặt biến CHROME=/duong/dan/chrome');
  const args = process.platform === 'darwin' ? ['--use-angle=metal', '--ignore-gpu-blocklist']
    : process.platform === 'linux' ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] : ['--ignore-gpu-blocklist'];
  const tr = await chromium.launch({ executablePath: exe, headless: true, args });
  const p = await tr.newPage({ viewport: { width: 640, height: 360 } });
  const loi = [];
  p.on('pageerror', e => loi.push(e.stack || String(e)));
  p.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !/favicon|GPU stall/.test(m.text() + m.location().url)) console.warn('  [trang]', m.text().slice(0, 400)); });
  await p.goto(`http://127.0.0.1:${cong}/m/trang.html?rong=${rong}&cao=${cao}&mau=${mau}`);
  try { await p.waitForFunction(() => window.SAN_SANG || window.HONG, null, { timeout: 120000 }); }
  catch (e) { throw new Error('Trang không tải xong: ' + (loi.join('\n') || e.message)); }
  const h = await p.evaluate(() => window.HONG);
  if (h) { await tr.close(); throw new Error(h); }
  return { trang: p, dong: () => tr.close() };
}
