// Tiếng động tự tổng hợp (không dùng file âm thanh của ai), trộn với giọng đọc.
// tieng: [{ t, loai, am: 1, cao: 1 }]. Tiếng vút của máy quay được thêm tự động.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { ngau } from './nhip.js';

const HZ = 48000, TAU = Math.PI * 2;
const tao = (dai, f) => { const a = new Float32Array(Math.round(dai * HZ)); for (let i = 0; i < a.length; i++) a[i] = f(i / HZ, i); return a; };
function loc(a, f0, f1 = f0, q = 0.8, kieu = 'bp') { // bộ lọc trạng thái, tần số trượt từ f0 tới f1
  let l = 0, b = 0; const n = a.length, r = new Float32Array(n);
  for (let i = 0; i < n; i++) { const f = 2 * Math.sin(Math.PI * Math.min(f0 * (f1 / f0) ** (i / n), HZ / 7) / HZ); const h = a[i] - l - b / q; b += f * h; l += f * b; r[i] = kieu === 'lp' ? l : kieu === 'hp' ? h : b; }
  return r;
}
const on = (dai, seed) => { const R = ngau(seed); return tao(dai, () => R() * 2 - 1); };
const nhan = (a, f) => a.map((v, i) => v * f(i / HZ));
const cong = (...x) => { const n = Math.max(...x.map(a => a.length)), r = new Float32Array(n); x.forEach(a => a.forEach((v, i) => r[i] += v)); return r; };
const tat = k => t => Math.exp(-t * k) * Math.min(1, t * 900);
const am = (f, k, dai, truot = 0) => { let p = 0; return tao(dai, t => { p += TAU * f * (1 + truot * Math.exp(-t * 30)) / HZ; return Math.sin(p) * tat(k)(t); }); };

export const LOAI = {
  vut: (c, dai = 0.42) => { const d = dai + 0.18; return nhan(loc(on(d, 3), 350 * c, 1900 * c, 1.1), t => 0.55 * Math.sin(Math.PI * Math.min(1, t / d)) ** 2.2); },
  roi: c => cong(am(58 * c, 11, 0.6, 1.6).map(v => v * 0.95), nhan(loc(on(0.25, 5), 900 * c, 200, 0.7, 'lp'), t => 0.8 * tat(28)(t))),
  go: c => cong(am(310 * c, 45, 0.18, 0.5).map(v => v * 0.5), nhan(loc(on(0.1, 6), 1500 * c, 700, 1.2), t => 0.6 * tat(60)(t))),
  bat: c => am(520 * c, 38, 0.15, -0.45).map(v => v * 0.5),
  ting: c => cong(am(1320 * c, 6, 0.9).map(v => v * 0.2), am(1980 * c, 9, 0.7).map(v => v * 0.12), am(3300 * c, 16, 0.4).map(v => v * 0.05)),
  sanh: c => cong(...[2100, 3170, 4730, 6200].map((f, i) => am(f * c, 14 + i * 7, 0.45).map(v => v * 0.13 / (1 + i * 0.4))), nhan(loc(on(0.05, 7), 5000, 4000, 1), t => 0.3 * tat(120)(t))),
  giay: c => nhan(loc(on(0.24, 8), 3200 * c, 5200 * c, 0.9), t => 0.28 * Math.sin(Math.PI * Math.min(1, t / 0.24)) * (0.55 + 0.45 * Math.sin(t * 190))),
  tach: c => nhan(loc(on(0.03, 9), 2600 * c, 1800, 2), t => 0.55 * tat(190)(t)),
  ket: c => { const R = ngau(10); let p = 0, f = 160 * c; return tao(0.55, t => { f += (R() - 0.5) * 9; p += f / HZ; return ((p % 1) * 2 - 1) * 0.16 * Math.sin(Math.PI * Math.min(1, t / 0.55)) * (0.4 + 0.6 * Math.abs(Math.sin(t * 34))); }); },
  rung: c => tao(0.42, t => Math.sin(TAU * 165 * c * t) * 0.3 * (Math.sin(TAU * 26 * t) > -0.2 ? 1 : 0.1) * Math.min(1, t * 50, (0.42 - t) * 30)),
};

export function lam_tieng({ giong, tieng, goc_may, tu, den, ra }) {
  const n = Math.round((den - tu) * HZ), nen = new Float32Array(n), kho = {};
  const dat = (loai, t, v = 1, c = 1, dai) => {
    if (!LOAI[loai]) throw new Error(`Không có tiếng "${loai}". Có: ${Object.keys(LOAI).join(', ')}`);
    const a = kho[[loai, c, dai]] ??= LOAI[loai](c, dai); let o = Math.round((t - tu) * HZ); for (let i = 0; i < a.length; i++, o++) if (o >= 0 && o < n) nen[o] += a[i] * v;
  };
  goc_may.forEach((g, i) => { if (i && g.vao !== 'cat') dat('vut', g.t - g.dai_vut / 2 - 0.09, 0.5, 0.9 + (i * 37 % 10) / 40, g.dai_vut); });
  for (const x of tieng) dat(x.loai, x.t, x.am ?? 1, x.cao ?? 1);
  const R = ngau(77); let p = 0; for (let i = 0; i < n; i++) { p += ((R() * 2 - 1) - p) * 0.02; nen[i] += p * 0.022; } // tiếng nền phòng rất khẽ
  if (giong) {
    const b = execFileSync('ffmpeg', ['-v', 'error', '-ss', String(tu), '-t', String(den - tu), '-i', giong, '-ac', '1', '-ar', String(HZ), '-f', 'f32le', '-'], { maxBuffer: 1 << 30 });
    const v = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~3))); let dinh = 0; for (const x of v) dinh = Math.max(dinh, Math.abs(x)); const k = dinh ? 0.8 / dinh : 1;
    let e = 0; for (let i = 0; i < n; i++) { const x = (v[i] || 0) * k; e = Math.max(Math.abs(x), e * 0.99985); nen[i] = nen[i] * (1 - 0.45 * Math.min(1, e * 2.5)) * 1.5 + x; }
  }
  const pcm = Buffer.alloc(44 + n * 2); pcm.write('RIFF', 0); pcm.writeUInt32LE(36 + n * 2, 4); pcm.write('WAVEfmt ', 8); pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(1, 22); pcm.writeUInt32LE(HZ, 24); pcm.writeUInt32LE(HZ * 2, 28); pcm.writeUInt16LE(2, 32); pcm.writeUInt16LE(16, 34); pcm.write('data', 36); pcm.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) pcm.writeInt16LE(Math.round(Math.tanh(nen[i]) * 32000), 44 + i * 2);
  fs.writeFileSync(ra, pcm);
}
