// Nhạc nền tự soạn bằng code: piano nỉ, nền dây, bass, nhịp nhẹ. Một mạch liên tục suốt video,
// không khí đổi theo đoạn ở đầu ô nhịp nên không bị đứt. Không dùng bản thu của ai.
import { ngau } from './nhip.js';

const HZ = 48000, TAU = Math.PI * 2, hz = n => 440 * 2 ** ((n - 69) / 12);
// mỗi hợp âm: [bass, ...các nốt], theo số MIDI. Các không khí cùng họ nốt nên nối vào nhau êm
export const KHONG_KHI = {
  tram: [[45, 57, 60, 64, 71], [41, 57, 60, 64, 67], [48, 55, 60, 64, 67], [43, 55, 59, 62, 69]],      // buồn, lặng
  cang: [[45, 57, 60, 64, 69], [38, 57, 60, 62, 65], [41, 57, 60, 65, 67], [40, 56, 59, 64, 71]],      // có vấn đề, dồn
  am: [[48, 55, 60, 64, 71], [43, 55, 59, 62, 67], [45, 57, 60, 64, 67], [41, 57, 60, 65, 69]],        // ấm, nhẹ lòng
  sang: [[41, 57, 60, 65, 72], [43, 59, 62, 67, 74], [48, 60, 64, 67, 72], [45, 60, 64, 69, 76]],      // mở ra, hy vọng
  bi_an: [[45, 57, 60, 64, 69], [41, 57, 60, 65, 69], [45, 57, 59, 64, 69], [40, 56, 59, 62, 68]],     // rình rập, sắp lộ
  vui: [[48, 60, 64, 67, 72], [45, 60, 64, 69, 72], [41, 57, 60, 65, 72], [43, 59, 62, 65, 71]],       // đời thường, tinh nghịch
};
const HINH = [[1, 3, 2, 4, 3, 2, 4, 3], [1, 2, 4, 3, 2, 4, 2, 3], [1, 3, 4, 2, 3, 4, 3, 2]];

function dan(g, f, dai, luc) { // piano nỉ: bồi âm tắt nhanh chậm khác nhau
  const n = Math.round(dai * HZ), sang = 0.35 + luc * 0.5;
  for (let h = 1; h <= 6; h++) {
    const w = TAU * f * h * Math.sqrt(1 + 0.0004 * h * h) / HZ; if (w > 1.2) break;
    const a = luc * sang ** (h - 1) / h ** 0.6, k = (1.3 + f / 420) * (0.7 + h * 0.45), c = 2 * Math.cos(w), giam = Math.exp(-k / HZ);
    let s1 = 0, s2 = -Math.sin(w), e = a; // dao động đệ quy, nhanh hơn gọi sin cho từng mẫu
    for (let i = 0; i < n; i++) { g[i] += s1 * e * Math.min(1, i / 260) * Math.min(1, (n - i) / 3000); const s = c * s1 - s2; s2 = s1; s1 = s; e *= giam; }
  }
}
function vang(x, tre) { // phòng vang nhỏ
  const n = x.length, r = new Float32Array(n);
  for (const [d, g] of [[1687, 0.8], [1931, 0.78], [2251, 0.76], [2557, 0.74]]) { const D = d + tre, b = new Float32Array(D); let l = 0; for (let i = 0, j = 0; i < n; i++, j = (j + 1) % D) { const y = b[j]; l += (y - l) * 0.35; b[j] = x[i] + l * g; r[i] += y * 0.25; } }
  for (const d of [557, 241]) { const D = d + (tre >> 1), b = new Float32Array(D); for (let i = 0, j = 0; i < n; i++, j = (j + 1) % D) { const y = b[j], v = r[i] + y * 0.5; b[j] = v; r[i] = y - v * 0.5; } }
  return r;
}

// doan: [{ t, kieu, luc }], luc 0..1 là độ dày của bản nhạc. Trả về [trái, phải] cho cả bài
export function soan({ dai, bpm = 84, doan = [{ t: 0, kieu: 'tram', luc: 0.5 }], hat = 1 }) {
  const n = Math.ceil(dai * HZ), L = new Float32Array(n), P = new Float32Array(n), V = new Float32Array(n), R = ngau(hat);
  const o = 240 / bpm, tam = o / 8;
  for (const d of doan) if (!KHONG_KHI[d.kieu]) throw new Error(`Không có không khí nhạc "${d.kieu}". Có: ${Object.keys(KHONG_KHI).join(', ')}`);
  const tai = t => { let k = 0; doan.forEach((d, i) => { if (t + o / 2 >= d.t) k = i; }); return doan[k]; };
  const cong = (g, t, a, lech, v) => { const s = Math.round(t * HZ); for (let i = 0; i < g.length && s + i < n; i++) { const x = g[i] * a; L[s + i] += x * (1 - lech * 0.6); P[s + i] += x * (1 + lech * 0.6); V[s + i] += x * v; } };
  let truoc = null, bac = 0;
  for (let b = 0; b * o < dai; b++) {
    const t0 = b * o, d = tai(t0), luc = d.luc ?? 0.5; if (d !== truoc) { bac = 0; truoc = d; }
    const H = KHONG_KHI[d.kieu][bac++ % 4], cuoi = t0 + o >= dai - 0.4, hinh = HINH[Math.floor(R() * 3)];
    // nền dây giữ mạch, gối lên ô sau
    const nd = Math.round((o + 1.3) * HZ), nen = new Float32Array(nd);
    for (const m of H.slice(1)) for (const lech of [-0.05, 0.05]) { const w = TAU * hz(m + lech) / HZ, p = R() * 6.28; for (let i = 0; i < nd; i++) { const s = i / HZ, e = Math.min(1, s / 0.9) * Math.min(1, (o + 1.3 - s) / 1.3), x = w * i + p; nen[i] += (Math.sin(x) + 0.28 * Math.sin(2 * x) + 0.1 * Math.sin(3 * x)) * e * 0.02; } }
    cong(nen, t0, 0.8 + luc * 0.5, 0, 0.5);
    const tr = new Float32Array(nd), wb = TAU * hz(H[0]) / HZ; for (let i = 0; i < nd; i++) { const s = i / HZ; tr[i] = (Math.sin(wb * i) + 0.35 * Math.sin(2 * wb * i)) * Math.min(1, s / 0.03) * Math.exp(-s * 0.7) * Math.min(1, (o + 1.3 - s) / 1.2); }
    cong(tr, t0, 0.1 + luc * 0.07, 0, 0.05);
    for (let k = 0; k < 8; k++) {
      if (cuoi && k) break;                                  // ô cuối: một hợp âm rồi ngân
      if (luc < 0.35 && k % 2) continue;                     // mỏng: chỉ đánh phách
      const t = t0 + k * tam + (R() - 0.5) * 0.012, manh = (k === 0 ? 1 : k === 4 ? 0.82 : 0.6) * (0.9 + R() * 0.2) * (0.5 + luc * 0.5);
      for (const m of cuoi ? H.slice(1) : [H[hinh[k]] + (luc > 0.6 && k % 4 === 2 ? 12 : 0)]) { const g = new Float32Array(Math.round(2.6 * HZ)); dan(g, hz(m), 2.6, manh); cong(g, Math.max(0, t), 0.2, (m - 64) / 16, 0.55); }
    }
    if (luc > 0.45 && !cuoi) for (const [k, a] of luc > 0.7 ? [[0, 1], [3, 0.5], [4, 0.85], [7, 0.45]] : [[0, 0.9], [4, 0.6]]) { const g = new Float32Array(Math.round(0.35 * HZ)); let p = 0; for (let i = 0; i < g.length; i++) { const s = i / HZ; p += TAU * (48 + 60 * Math.exp(-s * 45)) / HZ; g[i] = Math.sin(p) * Math.exp(-s * 13); } cong(g, t0 + k * tam, 0.24 * a, 0, 0); }
    if (luc > 0.6 && !cuoi) for (let k = 0; k < 8; k++) { const g = new Float32Array(2600); let q = 0; for (let i = 0; i < g.length; i++) { const x = R() * 2 - 1; g[i] = (x - q) * Math.exp(-i / 520) * Math.min(1, i / 90); q = x; } cong(g, t0 + k * tam, k % 2 ? 0.03 : 0.014, k % 2 ? 0.5 : -0.4, 0.3); }
  }
  const a = vang(V, 0), c = vang(V, 83); let s = 0;
  for (let i = 0; i < n; i++) { const e = Math.min(1, i / 1200, (n - i) / (1.2 * HZ)); L[i] = (L[i] + a[i] * 0.55) * e; P[i] = (P[i] + c[i] * 0.55) * e; s += L[i] * L[i] + P[i] * P[i]; }
  const k = 0.1 / Math.sqrt(s / (2 * n)); for (let i = 0; i < n; i++) { L[i] *= k; P[i] *= k; } // chuẩn về -20 dBFS
  return [L, P];
}
