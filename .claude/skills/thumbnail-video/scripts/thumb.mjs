#!/usr/bin/env node
// thumbnail-video: init | make   (Node >= 22, Chrome, ffmpeg; không cần npm install)
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url)), [,, cmd, dir] = process.argv;
const die = m => { console.error('Lỗi: ' + m); process.exit(1); };
if (!['init', 'make'].includes(cmd) || !dir) die('dùng: thumb.mjs <init|make> <thư-mục-dự-án>');
const proj = resolve(dir), conf = join(proj, 'thumb.json');
if (cmd === 'init') { mkdirSync(proj, { recursive:true }); if (existsSync(conf)) die('đã có thumb.json, không ghi đè'); copyFileSync(join(HERE, '../assets/thumb.mau.json'), conf); console.log('Đã tạo ' + conf); process.exit(0); }
let cfg; try { cfg = JSON.parse(readFileSync(conf, 'utf8')); } catch (e) { die('không đọc được thumb.json: ' + e.message); }
const artFile = join(HERE, '../../video-hd-w5n/scripts/art.mjs');
const art = existsSync(artFile) ? (await import(pathToFileURL(artFile).href)).art : () => { throw Error('hình "art" cần skill video-hd-w5n; dùng "src" thay thế'); };

// Vùng an toàn: lề trái, trên, phải, dưới. TikTok không công bố số chính thức, đây là mức chừa rộng tay cho nút và caption.
const KIND = { youtube:{ W:1920, H:1080, safe:[50, 40, 50, 40] }, tiktok:{ W:1080, H:1920, safe:[60, 250, 60, 450] } };
const MIME = { '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.webp':'image/webp', '.svg':'image/svg+xml' };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const uri = (m, d) => `data:${m};base64,${Buffer.from(d).toString('base64')}`;
const FONT = cfg.font || "'Baloo 2','Be Vietnam Pro','SF Pro Rounded','Nunito','Arial Black',Arial,sans-serif";

function picture(e) {
  let href, ratio;
  if (e.src) {
    const f = join(proj, e.src), ext = extname(f).toLowerCase(); if (!existsSync(f)) throw Error('không thấy ' + e.src); if (!MIME[ext]) throw Error('không hỗ trợ ' + ext);
    if (ext === '.svg') { let s = readFileSync(f, 'utf8').replace(/<\?xml[^>]*>|<!DOCTYPE[^>]*>/g, ''); const v = s.match(/viewBox=["']([^"']+)/)?.[1].trim().split(/[\s,]+/).map(Number); if (!v) throw Error(e.src + ' thiếu viewBox'); ratio = v[3] / v[2]; s = s.replace(/<svg([^>]*)>/, (_, a) => `<svg${a.replace(/\s(width|height)=["'][^"']*["']/g, '')} width="${v[2]}" height="${v[3]}">`); href = uri(MIME[ext], s); }
    else { const [w, h] = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', f], { encoding:'utf8' }).stdout.trim().split(',').map(Number); ratio = h / w; href = uri(MIME[ext], readFileSync(f)); }
  } else { const a = art(e.art, e); ratio = a.vb[1] / a.vb[0]; href = uri(MIME['.svg'], `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${a.vb.join(' ')}" width="${a.vb[0]}" height="${a.vb[1]}">${a.svg}</svg>`); }
  const w = e.w || 400, h = w * ratio, t = `translate(${e.x} ${e.y}) rotate(${e.rotate || 0}) scale(${e.flip ? -1 : 1} 1)`;
  return `<g data-k="hình" data-n="${esc(e.art || e.src)}" transform="${t}"${e.outline === false ? '' : ' filter="url(#vien)"'}><image x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" preserveAspectRatio="none" href="${href}"/></g>`;
}
function words(e) {
  const size = e.size || 180, lh = size * 1.24, L = String(e.text).split('\n'), ax = { left:'start', right:'end' }[e.align] || 'middle';
  const t = L.map((s, i) => `<text x="0" y="${(i - (L.length - 1) / 2) * lh + size * .35}" text-anchor="${ax}" font-size="${size}" font-weight="${e.weight || 900}" fill="${e.color || '#fff'}" ${e.stroke === false || e.box ? '' : `stroke="${e.stroke || '#14181f'}" stroke-width="${e.strokeWidth || size * .16}" stroke-linejoin="round" paint-order="stroke"`}>${esc(s)}</text>`).join('');
  return `<g data-k="chữ" data-size="${size}" data-n="${esc(e.text)}" ${e.box ? `data-box="${e.box}"` : ''} transform="translate(${e.x} ${e.y}) rotate(${e.rotate || 0})">${t}</g>`;
}
function shape(e) {
  const c = e.color || '#ffd400', sw = e.stroke || 26, wrap = d => `<g data-k="nét"><path d="${d}" fill="none" stroke="#14181f" stroke-width="${sw * 1.7}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  if (e.shape === 'arrow') { const [a, b] = [e.from, e.to], dx = b[0] - a[0], dy = b[1] - a[1], k = e.bend ?? .2, cx = (a[0] + b[0]) / 2 - dy * k, cy = (a[1] + b[1]) / 2 + dx * k, an = Math.atan2(b[1] - cy, b[0] - cx), s = Math.min(110, Math.hypot(dx, dy) * .35), q = o => `${b[0] - s * Math.cos(an + o)} ${b[1] - s * Math.sin(an + o)}`; return wrap(`M${a}Q${cx} ${cy} ${b}M${q(.6)}L${b}L${q(-.6)}`); }
  const w = e.w || 300, h = e.h || w, l = e.x - w / 2, t = e.y - h / 2;
  if (e.shape === 'cross') return wrap(`M${l} ${t}L${l + w} ${t + h}M${l + w} ${t}L${l} ${t + h}`);
  if (e.shape === 'check') return wrap(`M${l} ${e.y}L${e.x - w * .12} ${t + h}L${l + w} ${t}`);
  if (e.shape === 'circle') return wrap(`M${l} ${e.y}a${w / 2} ${h / 2} 0 1 1 ${w} 0a${w / 2} ${h / 2} 0 1 1 ${-w} 0Z`);
  if (e.shape === 'rect') return `<rect data-k="nền" x="${l}" y="${t}" width="${w}" height="${h}" rx="${e.r || 0}" fill="${c}"${e.rotate ? ` transform="rotate(${e.rotate} ${e.x} ${e.y})"` : ''}/>`;
  throw Error('shape phải là arrow | circle | cross | check | rect');
}
function page(b, K) {
  const { W, H } = K, bg = { color:'#ffd400', ...b.bg }; let r = '';
  if (bg.rays) { const [cx, cy] = bg.center || [W / 2, H / 2], R = W + H; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, c = a + Math.PI / 16; r += `<path d="M${cx} ${cy}L${cx + R * Math.cos(a)} ${cy + R * Math.sin(a)}L${cx + R * Math.cos(c)} ${cy + R * Math.sin(c)}Z" fill="${bg.rays}"/>`; } }
  const body = (b.items || []).map((e, i) => { try { return e.text ? words(e) : e.shape ? shape(e) : e.art || e.src ? picture(e) : (() => { throw Error('cần text | art | src | shape'); })(); } catch (x) { throw Error(`${b.name}, mục ${i + 1}: ${x.message}`); } }).join('');
  const o = Math.round(Math.min(W, H) * .011);
  return `<!doctype html><meta charset="utf-8"><style>body{margin:0}text{font-family:${FONT}}</style><svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><linearGradient id="nen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg.color}"/><stop offset="1" stop-color="${bg.color2 || bg.color}"/></linearGradient><filter id="vien" x="-15%" y="-15%" width="130%" height="130%"><feMorphology in="SourceAlpha" operator="dilate" radius="${o}"/><feGaussianBlur stdDeviation="1"/><feComponentTransfer result="a"><feFuncA type="linear" slope="3"/></feComponentTransfer><feFlood flood-color="#fff"/><feComposite in2="a" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><rect width="${W}" height="${H}" fill="url(#nen)"/>${r}${body}</svg>
<script>for(const g of document.querySelectorAll('[data-box]')){const b=g.getBBox(),p=+g.dataset.size*.16,r=document.createElementNS('http://www.w3.org/2000/svg','rect');for(const[k,v]of Object.entries({x:b.x-p*1.6,y:b.y+b.height*.02-p*.2,width:b.width+p*3.2,height:b.height*.98+p*.4,rx:p,fill:g.dataset.box}))r.setAttribute(k,v);g.prepend(r)}</script>`;
}
const AUDIT = K => `(()=>{const o=[],S=${JSON.stringify(K)},T=[...document.querySelectorAll('[data-k="chữ"]')].map(g=>({n:g.dataset.n.replace(/\\n/g,' '),s:+g.dataset.size,r:g.getBoundingClientRect()})),[a,b,c,d]=S.safe;
for(const t of T){const r=t.r;if(r.left<a||r.top<b||r.right>S.W-c||r.bottom>S.H-d)o.push('chữ "'+t.n+'" ra ngoài vùng an toàn: x '+Math.round(r.left)+'..'+Math.round(r.right)+', y '+Math.round(r.top)+'..'+Math.round(r.bottom)+' (cần x '+a+'..'+(S.W-c)+', y '+b+'..'+(S.H-d)+')');
if(t.s<110)o.push('chữ "'+t.n+'" cỡ '+t.s+' khó đọc trên điện thoại, nên từ 110');
if(S.W>S.H&&r.right>S.W-270&&r.bottom>S.H-130)o.push('chữ "'+t.n+'" nằm dưới nhãn thời lượng của YouTube (góc phải dưới)')}
for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++){const p=T[i].r,q=T[j].r,h=Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top);if(Math.min(p.right,q.right)-Math.max(p.left,q.left)>10&&h>Math.min(T[i].s,T[j].s)*.5)o.push('chữ "'+T[i].n+'" đè lên "'+T[j].n+'"')}
const n=T.map(t=>t.n).join(' ').trim().split(/\\s+/).length;if(n>8)o.push('tổng '+n+' chữ, nên từ 3 đến 7');return o})()`;

const list = [...(cfg.youtube || []).map((b, i) => ['youtube', b, i]), ...(cfg.tiktok || []).map((b, i) => ['tiktok', b, i])]; if (!list.length) die('thumb.json cần mảng youtube và/hoặc tiktok');
const bin = process.env.CHROME || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(existsSync); if (!bin) die('không thấy Chrome, đặt biến CHROME');
const out = join(proj, cfg.out || 'xuat'), tmp = mkdtempSync(join(tmpdir(), 'thumb-')); mkdirSync(out, { recursive:true });
const ff = a => { const r = spawnSync('ffmpeg', ['-y', '-v', 'error', ...a], { encoding:'utf8' }); if (r.status) throw Error('ffmpeg: ' + r.stderr.slice(-400)); };
let ch, bad = 0;
try {
  ch = spawn(bin, ['--headless=new', '--remote-debugging-port=0', '--no-first-run', '--hide-scrollbars', '--force-color-profile=srgb', `--user-data-dir=${join(tmp, 'u')}`, 'about:blank'], { stdio:['ignore', 'ignore', 'pipe'] });
  const url = await new Promise((r, j) => { let s = ''; ch.stderr.on('data', d => { s += d; const m = s.match(/ws:\/\/\S+/); if (m) r(m[0]); }); ch.on('exit', () => j(Error('Chrome thoát: ' + s.slice(-300)))); ch.on('error', j); });
  const tabs = await (await fetch(`http://${new URL(url).host}/json`)).json(), ws = new WebSocket(tabs.find(x => x.type === 'page').webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0; const q = new Map(); ws.onmessage = e => { const m = JSON.parse(e.data); q.get(m.id)?.(m); q.delete(m.id); };
  const send = (method, params = {}) => new Promise((r, j) => { q.set(++id, m => m.error ? j(Error(method + ': ' + m.error.message)) : r(m.result)); ws.send(JSON.stringify({ id, method, params })); });
  const ev = async x => { const r = await send('Runtime.evaluate', { expression:x, returnByValue:true, awaitPromise:true }); if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || 'lỗi trang'); return r.result.value; };
  const small = [];
  for (const [kind, b, i] of list) {
    const K = KIND[kind]; b.name = `${kind}_${i + 1}`; const f = join(tmp, b.name + '.html'); writeFileSync(f, page(b, K));
    await send('Emulation.setDeviceMetricsOverride', { width:K.W, height:K.H, deviceScaleFactor:1, mobile:false }); await send('Page.navigate', { url:pathToFileURL(f).href });
    for (let n = 0; !(await ev(`location.href.endsWith('${b.name}.html')&&document.readyState=='complete'`).catch(() => 0)); n++) { if (n > 200) throw Error('trang không tải được'); await new Promise(r => setTimeout(r, 50)); }
    await ev('document.fonts.ready.then(()=>Promise.all([...document.querySelectorAll("image")].map(i=>i.decode?.().catch(()=>{})))).then(()=>1)');
    const png = join(tmp, b.name + '.png'), jpg = join(out, `thumbnail_${b.name}.jpg`); writeFileSync(png, Buffer.from((await send('Page.captureScreenshot', { format:'png' })).data, 'base64'));
    for (let qv = 2; ; qv += 2) { ff(['-i', png, '-pix_fmt', 'yuvj444p', '-q:v', qv, jpg]); if (statSync(jpg).size < 2e6 || qv > 20) break; } // YouTube: dưới 2 MB
    const w = await ev(AUDIT(K)); bad += w.length; console.log(`${jpg}  ${K.W}x${K.H}, ${(statSync(jpg).size / 1024).toFixed(0)} KB${w.length ? '\n- ' + w.join('\n- ') : '  ổn'}`); small.push([kind, png]);
  }
  // Bảng xem thử ở đúng cỡ nhỏ người xem thấy: YouTube 246x138 và 120x68; TikTok ô lưới 3:4
  const inp = small.flatMap(s => ['-i', s[1]]), fl = small.map(([k], i) => k === 'youtube' ? `[${i}]split[a${i}][b${i}];[a${i}]scale=246:138,pad=266:200:10:10:white[c${i}];[b${i}]scale=120:68,pad=140:200:10:10:white[d${i}];[c${i}][d${i}]hstack[o${i}]` : `[${i}]crop=1080:1440,scale=135:180,pad=406:200:10:10:white[o${i}]`);
  const sheet = join(proj, 'xem_thumbnail_nho.png'); ff([...inp, '-filter_complex', fl.join(';') + ';' + small.map((_, i) => `[o${i}]`).join('') + (small.length > 1 ? `vstack=${small.length}` : 'null') + '[v]', '-map', '[v]', '-frames:v', '1', '-update', '1', sheet]); console.log('Xem cỡ nhỏ: ' + sheet);
  console.log(bad ? `Còn ${bad} điểm cần xem lại.` : 'Không có cảnh báo.');
} catch (e) { console.error('Lỗi: ' + e.message); process.exitCode = 1; }
finally { if (ch && ch.exitCode === null) { await new Promise(r => { ch.on('exit', r); ch.kill(); }); } rmSync(tmp, { recursive:true, force:true, maxRetries:8, retryDelay:200 }); }
process.exit(process.exitCode || 0);
