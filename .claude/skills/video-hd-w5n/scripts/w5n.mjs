#!/usr/bin/env node
// video-hd-w5n: init | voice | check | still | render  (Node >= 22, Chrome, ffmpeg; không cần npm install)
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync, copyFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { cpus, homedir, tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { art, ART } from './art.mjs';
const HERE = dirname(fileURLToPath(import.meta.url)), SKILL = dirname(HERE);
const [,, cmd, projArg, ...rest] = process.argv;
const die = m => { console.error('Lỗi: ' + m); process.exit(1); };
const flag = (n, d) => { const i = rest.indexOf('--' + n); return i < 0 ? d : rest[i + 1]; };
if (!cmd || !projArg) die('dùng: w5n.mjs <init|voice|check|still|render> <thư-mục-dự-án> [...]');
const proj = resolve(projArg), at = p => join(proj, p);
const sh = (c, a) => { const r = spawnSync(c, a, { encoding:'utf8', maxBuffer:1e8 }); if (r.error || r.status) throw Error(`${c}: ${r.error?.message || r.stderr.slice(-800)}`); return r.stdout; };

if (cmd === 'init') {
  mkdirSync(proj, { recursive:true }); if (existsSync(at('board.json'))) die('đã có board.json, không ghi đè');
  copyFileSync(join(SKILL, 'assets/board.mau.json'), at('board.json')); console.log('Đã tạo ' + at('board.json')); process.exit(0);
}
let board; try { board = JSON.parse(readFileSync(at('board.json'), 'utf8')); } catch (e) { die('không đọc được board.json: ' + e.message); }
const cfg = { fps:30, width:1920, height:1080, background:'#ffffff', ...board };
const voice = { engine:'vieneu', name:'Hải Đăng', speed:1, ...board.voice };

// ---------- Giọng đọc ----------
const hash = b => createHash('sha1').update(JSON.stringify([voice.engine, voice.name, voice.speed, b.say])).digest('hex').slice(0, 10);
const wavOf = b => b.audio ? at(b.audio) : voice.engine === 'none' || !b.say ? null : at(`voice/${b.id}-${hash(b)}.wav`);
function makeVoice() {
  const todo = cfg.beats.filter(b => b.say && !b.audio && voice.engine !== 'none' && !existsSync(wavOf(b)));
  if (!todo.length) return console.log('Giọng: đã đủ.');
  mkdirSync(at('voice'), { recursive:true }); const raw = b => wavOf(b) + '.raw.wav';
  if (voice.engine === 'say') for (const b of todo) sh('say', ['-v', voice.name === 'Hải Đăng' ? 'Linh' : voice.name, '--data-format=LEI16@44100', '-o', raw(b), b.say]);
  else if (voice.engine === 'vieneu') {
    const py = voice.python || process.env.VIENEU_PYTHON || [join(homedir(), 'WORK/VieNeu-TTS/.venv/bin/python')].find(existsSync);
    if (!py) die('không thấy VieNeu-TTS. Đặt voice.python hoặc biến VIENEU_PYTHON, hoặc dùng voice.engine "say".');
    const r = spawnSync(py, [join(HERE, 'voice.py')], { input:JSON.stringify({ voice:voice.name, items:todo.map(b => ({ text:b.say, out:raw(b) })) }), stdio:['pipe', 'inherit', 'inherit'] });
    if (r.status) die('VieNeu-TTS lỗi, xem log ở trên.');
  } else die('voice.engine phải là vieneu | say | none');
  const trim = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse';
  for (const b of todo) { sh('ffmpeg', ['-y', '-v', 'error', '-i', raw(b), '-af', `${trim},atempo=${voice.speed},apad=pad_dur=0.05`, '-ar', '48000', '-ac', '1', wavOf(b)]); rmSync(raw(b)); }
  console.log(`Giọng: tạo ${todo.length} câu.`);
}
const durOf = f => +sh('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]);

// ---------- Dòng thời gian ----------
const weight = s => [...s].reduce((n, c) => n + (/[.!?…]/.test(c) ? 7 : /[,;:]/.test(c) ? 4 : 1), 0); // dấu câu = nghỉ
const TALL = cfg.height > cfg.width, VW = TALL ? 1080 : 1920, VH = TALL ? 1920 : 1080; // khổ khung vẽ: ngang 1920x1080, dọc 1080x1920
const PITCH = TALL ? [1480, 2400] : [2400, 1400], MIME = { '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.webp':'image/webp', '.svg':'image/svg+xml' };
const b64 = (m, d) => `data:${m};base64,${Buffer.from(d).toString('base64')}`;
function loadPart(p, dx, dy, ctx) {
  const w = p.w || 500, o = { x:(p.x ?? VW / 2) + dx, y:(p.y ?? VH / 2) + dy, w };
  if (p.src) {
    const f = at(p.src); if (!existsSync(f)) throw Error(`${ctx}: không thấy ${p.src}`);
    const ext = extname(f).toLowerCase(); if (!MIME[ext]) throw Error(`${ctx}: không hỗ trợ ${ext}`);
    const buf = readFileSync(f); if (ext !== '.svg') return { ...o, h:w, bitmap:true, uri:b64(MIME[ext], buf) };
    let s = buf.toString('utf8').replace(/<\?xml[^>]*>|<!DOCTYPE[^>]*>/g, ''); const vb = s.match(/viewBox=["']([^"']+)/), n = k => parseFloat((s.match(new RegExp(`<svg[^>]*\\s${k}=["']([\\d.]+)`)) || [])[1]);
    const v = vb ? vb[1].trim().split(/[\s,]+/).map(Number) : [0, 0, n('width'), n('height')]; if (v.some(x => !Number.isFinite(x))) throw Error(`${ctx}: ${p.src} thiếu viewBox`);
    // trình duyệt cần width/height để dựng ảnh nét
    s = s.replace(/<svg([^>]*)>/, (_, a) => `<svg${a.replace(/\s(width|height)=["'][^"']*["']/g, '')} width="${v[2]}" height="${v[3]}">`);
    return { ...o, h:w * v[3] / v[2], vb:v, src:s, uri:b64(MIME['.svg'], s) };
  }
  const a = art(p.art, p), [vw, vh] = a.vb, inner = p.flip ? `<g transform="translate(${vw} 0) scale(-1 1)">${a.svg}</g>` : a.svg;
  const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vw} ${vh}" width="${vw}" height="${vh}">${inner}</svg>`;
  return { ...o, h:w * vh / vw, vb:[0, 0, vw, vh], src:s, uri:b64(MIME['.svg'], s) };
}
const defDur = a => a.dur ?? (a.text ? Math.min(2.4, Math.max(.6, a.text.length * .085)) : a.shape ? ({ cloud:1.3, bubble:1.2, circle:.8 }[a.shape] || .6) : a.fade ? .3 : a.blink ? 3 : a.cam ? .9 : a.wait != null ? a.wait : 2);
// ---------- Vẽ liên tục: có tiếng là có nét vẽ (tắt bằng "lienTuc": false) ----------
const LT = cfg.lienTuc !== false, NGHI = .08, HO = .5; // HO: khoảng hở tối đa giữa hai nét khi đang có tiếng
const veDuoc = a => a.wait == null && !a.cam && !a.fade && !a.blink && !a.instant;
const daiToiDa = (a, d) => a.dur > 2 ? a.dur : a.text ? Math.max(d, Math.min(2.6, a.text.length * .12)) : a.draw ? Math.max(d, [].concat(a.draw).some(p => p.src && !/svg$/i.test(p.src)) ? 2.8 : 2.2) : a.shape ? d * 1.5 : d;
function xepLienTuc(acts, vd, k) { // trả về [bắt đầu, dài, xong] theo đúng thứ tự của acts
  const L = [], nhom = []; let c = 0, daVe = false;
  acts.forEach((x, i) => { const { a } = x, p = nhom.at(-1), bong = p && ['bubble', 'cloud'].includes(acts[p[0]].a.shape); // chú thích hiện sẵn và nội dung trong bong bóng đi cùng hình trước nó
    if (p && a.at == null && (a.instant || (bong && !a.wait && !a.draw?.length))) p.push(i); else nhom.push([i]); });
  const doi = acts.some(({ a }) => a.cam || a.fade || a.blink), tuDo = g => { const { a } = acts[g[0]]; return a.at == null && a.draw && !a.instant; };
  while (nhom.length) {
    const g = nhom[0], x = acts[g[0]], ve = veDuoc(x.a), d0 = Math.max(.4, x.d * k), muon = x.a.at == null ? 0 : Math.max(0, x.s - (ve ? Math.min(.35, d0 * .4) : 0)); let lay = g, tran = Infinity, st = Math.max(c, muon);
    if (vd && st - c > HO && ve) { const j = doi ? -1 : nhom.findIndex((h, i) => i && tuDo(h)); // chưa tới lúc: vẽ trước một hình không neo, không có thì khung trống phải vẽ ngay
      if (j > 0 && st - c > .9) { lay = nhom[j]; tran = st - c - NGHI; st = c; } else if (!daVe) st = c; }
    nhom.splice(nhom.indexOf(lay), 1);
    for (const i of lay) { const { a, d } = acts[i], s0 = i === lay[0] ? st : c, du = a.instant ? d : a.dur && !vd || a.cam || a.fade || a.wait != null ? d : Math.min(Math.max(.4, d * k), Math.max(.8, tran)); if (!a.blink) c = s0 + (a.instant ? 0 : du + (a.fade ? 0 : NGHI)); L[i] = [s0, du, c]; if (veDuoc(a)) daVe = true; }
  }
  return L;
}
function lapKhoangHo(acts, L, vd, truoc) { // kéo dài nét đang vẽ, phần còn lại thêm nét nhấn quanh thứ đã vẽ
  const nhan = [], dung = {}, ds = acts.map((x, i) => ({ ...x, i })).filter(x => veDuoc(x.a)).sort((x, y) => L[x.i][0] - L[y.i][0]); let conHo = 0;
  const kho = (het) => { const r = []; for (const x of [...ds].reverse()) if (L[x.i][0] + L[x.i][1] <= het + .01) { const a = x.a, hinh = a.draw && ![].concat(a.draw).some(p => p.src && !/svg$/i.test(p.src));
      if (a.text) a.text.split('\n').forEach((_, n) => r.push([0, 'gach', x.i, n], [2, 'to', x.i, n])); else if (hinh) r.push([1, 'tia', x.i, 0], [3, 'nen', x.i, 0], [4, 'sao', x.i, 0], [5, 'tia', x.i, 1], [6, 'sao', x.i, 1]); else if (a.draw) { const p = [].concat(a.draw)[0]; r.push([1, 'khung', x.i, 0], [6, 'vien', x.i, 0]); if ((p.x ?? VW / 2) - p.w / 2 > 75 && (p.x ?? VW / 2) + p.w / 2 < VW - 75) r.push([3, 'ngoac', x.i, 0], [4, 'ngoac', x.i, 1]); } }
    acts.forEach((x, i) => { if (x.a.instant && x.a.text && L[i][0] <= het) r.push([5, 'gach', i, 0]); });
    return r.filter(z => !dung[z.slice(1)]).sort((a, b) => a[0] - b[0]); };
  const lap = (a, b) => { let c = a; while (b - c > HO) { const z = kho(c)[0]; if (!z) { const cuoi = nhan.at(-1); if (cuoi && c > a && b - c < 1.3) { cuoi.d += b - c; return; } conHo = Math.max(conHo, b - c); return; } dung[z.slice(1)] = 1;
      const n = Math.max(1, Math.ceil((b - c) / 1.5)), toi = { to:1.5, khung:1.7, vien:1.5, ngoac:1.1, nen:1.1 }[z[1]] || .9, du = Math.min(toi, Math.max(.45, (b - c) / n - NGHI)); nhan.push({ kieu:z[1], cua:z[2], so:z[3], s:c, d:du }); c += du + NGHI; } };
  ds.forEach((x, n) => { const e = L[x.i], sau = Math.min(ds[n + 1] ? L[ds[n + 1].i][0] : vd, Math.max(vd, e[0])), ho = sau - (e[0] + e[1]); if (ho > NGHI * 2 && !x.a.giuNhip) { const du = Math.min(daiToiDa(x.a, e[1]), sau - e[0] - NGHI); if (du > e[1]) { e[2] += du - e[1]; e[1] = du; } } if (sau - (e[0] + e[1] + NGHI) > HO) lap(e[0] + e[1] + NGHI, sau); });
  if (!ds.length && vd > HO) conHo = vd; return { nhan, conHo };
}
function timeline() {
  const items = [], cams = [], audio = [], subs = [], warn = [], byId = {}, dem = { tieng:0, ho:0 }; let t = 0, fr = null, ranh = 0; // ranh: phần cuối nhịp trước không còn vẽ, không còn tiếng
  if (!cfg.beats?.length) throw Error('beats trống');
  const seen = new Set; let cam0;
  cfg.beats.forEach((b, bi) => {
    b.id = String(b.id ?? bi + 1); if (seen.has(b.id)) throw Error('trùng id nhịp ' + b.id); seen.add(b.id);
    const frame = b.frame || fr || [0, 0], O = [frame[0] * PITCH[0], frame[1] * PITCH[1]], full = [O[0] + VW / 2, O[1] + VH / 2, VW]; let cur0 = 0;
    if (!cam0) cam0 = full; else if (frame.join() !== fr.join()) { const lia = cfg.panDur || (LT ? .7 : .9), som = LT ? Math.min(.45, ranh) : 0; cams.push({ start:t - som, dur:lia, to:full }); cur0 = LT ? 0 : lia + .05; } // lia trong lúc im tiếng, tay vẽ ngay khi có tiếng
    fr = frame;
    const wav = wavOf(b), vd = wav ? (existsSync(wav) ? durOf(wav) : null) : b.say ? weight(b.say) / 15 : 0;
    if (vd === null) throw Error(`nhịp ${b.id} chưa có giọng: chạy lệnh voice trước`);
    const tw = b.say ? weight(b.say) : 1, acts = (b.do || []).map(a => {
      let s = a.at ?? 0; if (typeof s === 'string') { const i = (b.say || '').toLowerCase().indexOf(s.toLowerCase()); if (i < 0) throw Error(`nhịp ${b.id}: không thấy cụm "${s}" trong lời đọc`); s = weight(b.say.slice(0, i)) / tw * vd; }
      return { a, s, d:defDur(a) }; });
    const lay = k => { if (LT) return xepLienTuc(acts, vd, k); let c = cur0; return acts.map(({ a, s, d }) => { const st = Math.max(c, s), du = a.dur || a.cam || a.fade ? d : Math.max(.4, d * k); if (!a.blink) c = st + du + (a.fade ? 0 : .08); return [st, du, c]; }); };
    const gap = b.gap ?? .35, want = vd + gap; let k = 1, L = lay(1); const end = l => Math.max(0, ...l.map(x => x[2]));
    while (vd && end(L) > want && k > .6) L = lay(k -= .05);
    const them = LT && vd ? lapKhoangHo(acts, L, vd) : { nhan:[], conHo:0 };
    if (them.conHo) warn.push(`[${b.id}] CÓ TIẾNG MÀ KHÔNG VẼ ${them.conHo.toFixed(1)}s: thêm hình hoặc chi tiết để vẽ`);
    const e = end(L); if (vd && e > want + .5) warn.push(`[${b.id}] hình dài hơn lời ${(e - vd).toFixed(1)}s: bớt hình, đặt "at" sớm hơn, hoặc tách nhịp`);
    const dur = Math.max(want, e + (vd ? .15 : b.hold ?? 1));
    if (!LT) { const starts = [0, ...L.map(x => x[2]), dur].sort((x, y) => x - y); for (let i = 1; i < starts.length; i++) if (starts[i] - starts[i - 1] > 5.5 && !acts.some(x => x.a.blink)) { warn.push(`[${b.id}] hình đứng yên ${(starts[i] - starts[i - 1]).toFixed(1)}s: thêm chi tiết để vẽ`); break; } }
    const cuaMuc = {};
    acts.forEach(({ a }, i) => {
      const start = t + L[i][0], du = L[i][1], ctx = `nhịp ${b.id}, mục ${i + 1}`, mv = p => p && [p[0] + O[0], p[1] + O[1]];
      if (a.cam) { const c = a.cam; cams.push({ start, dur:du, ...(c.fit ? { fit:c.fit } : { to:c === 'reset' ? full : [(c.x ?? VW / 2) + O[0], (c.y ?? VH / 2) + O[1], c.w || VW] }) }); return; }
      if (a.wait != null) return;
      if (a.fade || a.blink) { for (const id of [].concat(a.fade || a.blink)) { if (!byId[id]) throw Error(`${ctx}: không có id "${id}"`); (byId[id][a.fade ? 'fades' : 'blinks'] ||= []).push({ start, dur:du }); } return; }
      const it = { id:a.id, beat:b.id, frame:O, start, dur:du, instant:a.instant, over:a.over };
      if (a.text) Object.assign(it, { kind:'text', text:a.text, x:(a.x ?? VW / 2) + O[0], y:(a.y ?? VH / 2) + O[1], size:a.size || 72, color:a.color, weight:a.weight, align:a.align });
      else if (a.shape) Object.assign(it, { kind:'shape', shape:a.shape, x:(a.x ?? VW / 2) + O[0], y:(a.y ?? VH / 2) + O[1], w:a.w, h:a.h, from:mv(a.from), to:mv(a.to), tail:mv(a.tail), bend:a.bend, color:a.color, fill:a.fill, stroke:a.stroke, bumps:a.bumps, d:a.d });
      else if (a.draw) { const ps = [].concat(a.draw); Object.assign(it, { kind:'draw', parts:ps.map(p => loadPart(p, O[0] + (a.dx || 0), O[1] + (a.dy || 0), ctx)) }); it.x = it.parts[0].x; it.y = it.parts[0].y; }
      else throw Error(`${ctx}: cần một trong text | draw | shape | cam | fade | blink | wait`);
      if (a.shape === 'arrow' && !(a.from && a.to)) throw Error(`${ctx}: arrow cần from và to`);
      cuaMuc[i] = it;
      if (a.id) { if (byId[a.id]) throw Error(`trùng id "${a.id}"`); byId[a.id] = it; } items.push(it);
    });
    for (const z of them.nhan) { const g = cuaMuc[z.cua]; g.khoa ??= `${b.id}:${z.cua}`; items.push({ kind:'nhan', kieu:z.kieu, so:z.so, cua:g.khoa, beat:b.id, frame:O, start:t + z.s, dur:z.d, x:0, y:0 }); }
    const ve = items.filter(x => x.beat === b.id && !x.instant).sort((x, y) => x.start - y.start); ve.forEach((x, i) => { const y = ve[i + 1]; if (y && y.start - (x.start + x.dur) < .12) x.handHold = y.handKeep = true; }); // tay không rút ra giữa hai nét liền nhau
    if (vd) { let p = t; for (const x of ve) { dem.ho += Math.max(0, Math.min(x.start, t + vd) - p); p = Math.max(p, Math.min(t + vd, x.start + x.dur)); } dem.ho += t + vd - p; dem.tieng += vd; } ranh = dur - Math.max(vd, ...ve.map(x => x.start + x.dur - t));
    if (wav) audio.push({ f:wav, t }); if (b.say) { const sn = b.say.match(/[^,.!?…;:]+[,.!?…;:]*\s*/g) || [b.say], ln = []; for (const s of sn) { if (ln.length && (ln.at(-1) + s).length < 60) ln[ln.length - 1] += s; else ln.push(s); } let x = 0; for (const s of ln) { const y = x + weight(s) / tw * vd; subs.push([t + x, t + y, s.trim()]); x = y; } }
    b._t = [t, dur]; t += dur;
  });
  if (cfg.subs) subs.splice(0, subs.length, ...cfg.subs);
  const h = { show:true, scale:.95, skin:'#c98d63', light:'#dfa87f', shade:'#ab7049', deep:'#7a4a2e', nail:'#eec0a2', ...cfg.hand };
  h.svg = readFileSync(h.file ? at(h.file) : join(SKILL, `assets/tay/${h.style || 'E'}.svg`), 'utf8').replace(/\{\{(\w+)\}\}/g, (_, k) => h[k]);
  return { data:{ tall:TALL, burn:cfg.burnSubs ? { list:subs, y:VH * .745, size:50, chars:TALL ? 30 : 52, ...(TALL ? {} : { y:985 }), ...cfg.burnSubs } : null, width:cfg.width, height:cfg.height, background:cfg.background, font:cfg.font || "'Baloo 2','Be Vietnam Pro','SF Pro Rounded','Nunito','Arial',sans-serif", sketch:{ color:'#747c87', width:3, ...cfg.sketch }, hand:h, cam0, cams, items }, audio, subs, warn, dem, end:t };
}

// ---------- Chrome qua CDP ----------
const chromeBin = process.env.CHROME || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(existsSync);
async function openPage(data, tmp, i, scale = 1) {
  if (!chromeBin) throw Error('không thấy Chrome, đặt biến CHROME');
  const fonts = existsSync(at('fonts')) ? readdirSync(at('fonts')).filter(f => /\.(ttf|otf|woff2?)$/i.test(f)).map(f => { const m = f.replace(/\.\w+$/, '').split('-'), w = { thin:100, light:300, regular:400, medium:500, semibold:600, bold:700, extrabold:800, black:900 }[(m[1] || '').toLowerCase()]; return `@font-face{font-family:'${m[0].replace(/_/g, ' ')}';font-weight:${w || '100 900'};src:url(${b64('font/' + extname(f).slice(1), readFileSync(at('fonts/' + f)))})}`; }).join('') : '';
  const html = join(tmp, `p${i}.html`); writeFileSync(html, readFileSync(join(HERE, 'player.html'), 'utf8').replace('/*FONTS*/', () => fonts));
  const ch = spawn(chromeBin, ['--headless=new', '--remote-debugging-port=0', '--no-first-run', '--hide-scrollbars', '--force-color-profile=srgb', `--user-data-dir=${join(tmp, 'u' + i)}`, 'about:blank'], { stdio:['ignore', 'ignore', 'pipe'] });
  const url = await new Promise((r, j) => { let s = ''; ch.stderr.on('data', d => { s += d; const m = s.match(/ws:\/\/\S+/); if (m) r(m[0]); }); ch.on('exit', () => j(Error('Chrome thoát: ' + s.slice(-300)))); ch.on('error', j); });
  const list = await (await fetch(`http://${new URL(url).host}/json`)).json(), ws = new WebSocket(list.find(x => x.type === 'page').webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0; const q = new Map(); ws.onmessage = e => { const m = JSON.parse(e.data); q.get(m.id)?.(m); q.delete(m.id); };
  const send = (method, params = {}) => new Promise((r, j) => { q.set(++id, m => m.error ? j(Error(method + ': ' + m.error.message)) : r(m.result)); ws.send(JSON.stringify({ id, method, params })); });
  const ev = async x => { const r = await send('Runtime.evaluate', { expression:x, returnByValue:true, awaitPromise:true }); if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  await send('Emulation.setDeviceMetricsOverride', { width:cfg.width, height:cfg.height, deviceScaleFactor:scale, mobile:false });
  await send('Page.navigate', { url:pathToFileURL(html).href }); for (let n = 0; ; n++) { if (await ev('document.readyState=="complete"&&typeof setup=="function"').catch(() => 0)) break; if (n > 100) throw Error('trang không tải được'); await new Promise(r => setTimeout(r, 50)); }
  await ev(`setup(${JSON.stringify(data)})`); let last, buf;
  const shot = async t => { const s = await ev(`seek(${t})`); if (s !== last || !buf) { buf = Buffer.from((await send('Page.captureScreenshot', { format:'jpeg', quality:95 })).data, 'base64'); last = s; } return buf; };
  return { ev, shot, close:() => new Promise(r => { ch.on('exit', r); ch.kill(); }) };
}
const ff = a => { const p = spawn('ffmpeg', ['-y', '-v', 'error', ...a], { stdio:['pipe', 'inherit', 'inherit'] }); p.stdin.on('error', () => {}); p.done = new Promise((r, j) => p.on('exit', c => c ? j(Error('ffmpeg ' + c)) : r())); return p; };
const put = async (p, b) => { if (!p.stdin.write(b)) await Promise.race([new Promise(r => p.stdin.once('drain', r)), p.done]); };
const ts = t => { const m = Math.round(t * 1000), z = (n, l = 2) => String(n).padStart(l, '0'); return `${z(m / 3600000 | 0)}:${z((m / 60000 | 0) % 60)}:${z((m / 1000 | 0) % 60)},${z(m % 1000, 3)}`; };

const tmp = mkdtempSync(join(tmpdir(), 'w5n-')), pages = [];
try {
  if (cmd === 'art') { // bảng xem trước toàn bộ hình có sẵn
    cfg.beats = [{ id:'1', do:[] }]; const n = Object.keys(ART); cfg.beats[0].do = [{ instant:true, draw:n.map((a, i) => ({ art:a, x:150 + (i % 7) * 270, y:130 + (i / 7 | 0) * 265, w:150 })) }];
  }
  if (cmd === 'voice') { cfg.beats.forEach((b, i) => b.id = String(b.id ?? i + 1)); makeVoice(); }
  else if (['check', 'still', 'render', 'art'].includes(cmd)) {
    if (cmd === 'render') { cfg.beats.forEach((b, i) => b.id = String(b.id ?? i + 1)); makeVoice(); }
    const T = timeline();
    if (cmd === 'art') { pages.push(await openPage(T.data, tmp, 0)); writeFileSync(at('art.jpg'), await pages[0].shot(5)); console.log(at('art.jpg')); }
    if (cmd === 'check') {
      pages.push(await openPage(T.data, tmp, 0)); for (const b of cfg.beats) console.log(`${b.id.padEnd(8)} ${b._t[0].toFixed(1).padStart(6)}s  dài ${b._t[1].toFixed(1)}s  ${(b.say || '').slice(0, 60)}`);
      const w = [...T.warn, ...await pages[0].ev('audit()')]; console.log(`Có tiếng ${T.dem.tieng.toFixed(1)}s, trong đó tay không vẽ ${T.dem.ho.toFixed(1)}s.`); console.log(`Tổng ${T.end.toFixed(1)}s. ${w.length ? 'Cần xem lại:\n- ' + w.join('\n- ') : 'Không có cảnh báo.'}`);
    }
    if (cmd === 'still') { // still out.jpg [t1,t2,...]  | mặc định: cuối mỗi nhịp
      const out = resolve(rest[0]?.startsWith('--') || !rest[0] ? at('xem_truoc.jpg') : rest[0]), arg = rest[1] && !rest[1].startsWith('--') ? rest[1].split(',').map(Number) : cfg.beats.map(b => b._t[0] + b._t[1] - .05);
      const cols = arg.length === 1 ? 1 : +flag('cols', arg.length < 5 ? 2 : 4), w = arg.length === 1 ? cfg.width : Math.round(1920 / cols);
      pages.push(await openPage(T.data, tmp, 0)); const p = ff(['-f', 'image2pipe', '-c:v', 'mjpeg', '-i', '-', '-vf', `scale=${w}:-2,tile=${cols}x${Math.ceil(arg.length / cols)}:padding=6:color=gray`, '-frames:v', '1', '-update', '1', out]);
      for (const t of arg) await put(p, await pages[0].shot(t)); p.stdin.end(); await p.done; console.log(out + '  mốc: ' + arg.map(x => x.toFixed(1)).join(', '));
    }
    if (cmd === 'render') {
      const out = resolve(rest[0] && !rest[0].startsWith('--') ? rest[0] : at('video.mp4')), F = Math.ceil(T.end * cfg.fps), N = Math.min(+flag('jobs', Math.min(6, Math.max(1, cpus().length >> 1))), Math.ceil(F / 60)), scale = +flag('scale', 1), t0 = Date.now(), seg = [];
      if (T.warn.length) console.log('Lưu ý:\n- ' + T.warn.join('\n- ')); let done = 0, pct = 0;
      await Promise.all(Array.from({ length:N }, async (_, i) => {
        const pg = await openPage(T.data, tmp, i, scale); pages.push(pg); seg[i] = join(tmp, i + '.mp4');
        const p = ff(['-f', 'image2pipe', '-framerate', cfg.fps, '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=in_range=full:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-tune', 'animation', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', seg[i]]);
        for (let k = Math.floor(F * i / N); k < Math.floor(F * (i + 1) / N); k++) { await put(p, await pg.shot(k / cfg.fps)); done++; if (done / F * 10 >= pct + 1) console.log(`${++pct * 10}%`); } p.stdin.end(); await p.done;
      }));
      writeFileSync(join(tmp, 'l.txt'), seg.map(s => `file '${s}'`).join('\n'));
      const a = ['-f', 'concat', '-safe', '0', '-i', join(tmp, 'l.txt')], fl = []; T.audio.forEach((x, i) => { a.push('-i', x.f); fl.push(`[${i + 1}:a]aresample=48000,aformat=channel_layouts=mono,adelay=${Math.round(x.t * 1000)}[a${i}]`); });
      const has = T.audio.length, dur = (F / cfg.fps).toFixed(3); let map = null;
      if (has) { fl.push(T.audio.map((_, i) => `[a${i}]`).join('') + `amix=inputs=${has}:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,apad,atrim=0:${dur}[v]`); map = '[v]'; }
      if (cfg.music?.file) { const n = has + 1; a.push('-stream_loop', '-1', '-i', at(cfg.music.file)); const m = `[${n}:a]aresample=48000,volume=${cfg.music.volume ?? .1},atrim=0:${dur},afade=t=out:st=${Math.max(0, dur - 2)}:d=2`; fl.push(has ? `${m}[m];[v][m]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.84:level=0[o]` : `${m}[o]`); map = '[o]'; }
      mkdirSync(dirname(out), { recursive:true });
      const p = ff([...a, ...(fl.length ? ['-filter_complex', fl.join(';'), '-map', '0:v', '-map', map, '-c:a', 'aac', '-b:a', '192k'] : []), '-c:v', 'copy', '-t', dur, '-movflags', '+faststart', out]); p.stdin.end(); await p.done;
      if (T.subs.length) writeFileSync(out.replace(/\.\w+$/, '.srt'), T.subs.map((s, i) => `${i + 1}\n${ts(s[0])} --> ${ts(s[1])}\n${s[2]}\n`).join('\n'));
      console.log(`Xong ${out} (${dur}s, ${cfg.width * scale}x${cfg.height * scale}, render ${((Date.now() - t0) / 1000).toFixed(0)}s)`);
    }
  } else throw Error('lệnh không hợp lệ: ' + cmd);
} catch (e) { console.error('Lỗi: ' + e.message); process.exitCode = 1; }
finally { await Promise.all(pages.map(p => p.close())); rmSync(tmp, { recursive:true, force:true, maxRetries:8, retryDelay:200 }); }
if (process.exitCode) process.exit();
