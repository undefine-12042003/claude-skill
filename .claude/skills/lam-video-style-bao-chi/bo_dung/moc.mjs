// Đổi mốc theo câu (moc_thoi_gian.json hoặc .srt) + file giọng thành mốc theo TỪNG TỪ: tu.json
// node moc.mjs --moc moc_thoi_gian.json --giong giong_day_du.wav --ra tu.json
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { doc_co } from './chung.mjs';

const co = doc_co();
if (!co.moc || !co.ra) { console.error('Cần --moc và --ra (nên có thêm --giong)'); process.exit(1); }

const giay = s => { const [h, m, x] = s.replace(',', '.').split(':'); return +h * 3600 + +m * 60 + +x; };
function doc_cau(duong) {
  const s = fs.readFileSync(duong, 'utf8');
  if (/\.srt$/i.test(duong)) return s.replace(/\r/g, '').trim().split(/\n\n+/).map(k => {
    const d = k.split('\n'), i = d.findIndex(x => x.includes('-->'));
    const [a, b] = d[i].split('-->').map(x => giay(x.trim()));
    return { loi: d.slice(i + 1).join(' '), a, b, canh: null };
  });
  return JSON.parse(s).canh.flatMap(c => c.cau.map(x => ({ loi: x.loi, a: x.bat_dau, b: x.ket_thuc, canh: c.canh })));
}

// Khoảng lặng trong giọng, dùng để khớp dấu phẩy với chỗ ngắt thật
let lang = [];
if (co.giong) {
  const hz = 16000, buoc = 160;
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', co.giong, '-ac', '1', '-ar', String(hz), '-f', 's16le', '-'], { maxBuffer: 1 << 30 });
  const n = Math.floor(raw.length / 2 / buoc), rms = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < buoc; j++) { const v = raw.readInt16LE((i * buoc + j) * 2) / 32768; s += v * v; } rms[i] = Math.sqrt(s / buoc); }
  const nguong = Math.max(0.004, [...rms].sort((a, b) => a - b)[Math.floor(n * 0.9)] * 0.06);
  for (let i = 0, d = -1; i <= n; i++) {
    const im = i < n && rms[i] < nguong;
    if (im && d < 0) d = i;
    if (!im && d >= 0) { if (i - d >= 9) lang.push([d / 100, i / 100]); d = -1; }
  }
}

const tu = [], cau_ra = [];
for (const c of doc_cau(co.moc)) {
  const chu = c.loi.normalize('NFC').split(/\s+/).filter(Boolean);
  // cụm = phần giữa hai dấu ngắt trong câu
  const cum = [[]];
  chu.forEach((w, i) => { cum.at(-1).push(w); if (/[,.;:?!…]["”']?$/.test(w) && i < chu.length - 1) cum.push([]); });
  const nang = q => q.reduce((s, w) => s + w.replace(/[^\p{L}\p{N}]/gu, '').length + 1.6, 0);
  const can = cum.length - 1, tong = nang(chu);
  // với mỗi dấu ngắt, tìm khoảng lặng gần vị trí ước tính nhất, giữ đúng thứ tự
  const trong = lang.filter(([x, y]) => x > c.a + 0.12 && y < c.b - 0.08);
  let ngat = [], tich = 0, tu_i = 0;
  for (let k = 0; k < can; k++) {
    tich += nang(cum[k]);
    const du = c.a + (c.b - c.a) * tich / tong;
    let tot = -1, diem = 1e9;
    for (let i = tu_i; i <= trong.length - (can - k); i++) {
      const [x, y] = trong[i], d = Math.abs((x + y) / 2 - du) - (y - x) * 1.5;
      if (d < diem) { diem = d; tot = i; }
    }
    if (tot < 0) { ngat = null; break; }
    ngat.push(trong[tot]); tu_i = tot + 1;
  }
  const bien = [];
  if (ngat) { let a = c.a; for (const [x, y] of ngat) { bien.push([a, x]); a = y; } bien.push([a, c.b]); }
  else { let a = c.a; for (const q of cum) { const b = a + (c.b - c.a) * nang(q) / tong; bien.push([a, b]); a = b; } }
  const dau = tu.length;
  cum.forEach((q, k) => {
    const [a, b] = bien[k], T = nang(q); let x = a;
    for (const w of q) { const d = (b - a) * nang([w]) / T; tu.push({ w, a: +x.toFixed(3), b: +(x + d).toFixed(3) }); x += d; }
    tu.at(-1).ngat = true;
  });
  tu.at(-1).het = true;
  cau_ra.push({ loi: c.loi, canh: c.canh, a: c.a, b: c.b, tu: [dau, tu.length] });
}
for (let i = 1; i < tu.length; i++) if (tu[i].a < tu[i - 1].b - 0.002) console.warn(`Chú ý: từ "${tu[i].w}" (${tu[i].a}) chồng lên từ trước`);
fs.writeFileSync(co.ra, JSON.stringify({ cau: cau_ra, tu }, null, 1));
console.log(`${co.ra}: ${cau_ra.length} câu, ${tu.length} từ, hết ở ${tu.at(-1).b}s, ${lang.length} khoảng lặng`);
