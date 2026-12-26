// Chữ: phụ đề chạy từng từ, nhãn số liệu phía trên, và chữ khối 3D
import * as THREE from 'three';
import * as opentype from 'opentype';

const PHONG = {};
export async function tai_phong_chu() {
  for (const [ten, f] of [['PhuDe', 'Montserrat-ExtraBold'], ['Nhan', 'Baloo2-ExtraBold']]) {
    const b = await (await fetch(`/m/phong_chu/${f}.ttf`)).arrayBuffer();
    const p = await new FontFace(ten, b.slice(0)).load(); document.fonts.add(p);
    PHONG[ten] = opentype.parse(b);
  }
}
export const MAU = { trang: '#ffffff', vang: '#f0b94a', do: '#ef5b4c', xanh: '#6fc7a4', muc: '#15171b' };
const gon = s => s.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}%\s]/gu, '').trim();
const hien = w => w.normalize('NFC').toUpperCase().replace(/^["“'(]+|["”'),.;:!…]+$/gu, '');

// Chia từ thành dòng: tối đa 6 từ hoặc 26 ký tự, ưu tiên ngắt ở dấu câu
let NHO;
function chia({ tu }) {
  if (NHO) return NHO;
  const d = []; let c = [];
  tu.forEach((x, i) => {
    c.push(i);
    const dai = c.map(j => hien(tu[j].w)).join(' ').length, sau = tu[i + 1] ? hien(tu[i + 1].w).length + 1 : 99;
    let toi_ngat = 0; for (let j = i + 1; j < tu.length; j++) { toi_ngat++; if (tu[j].ngat) break; }
    if (x.het || (x.ngat && c.length >= 2) || c.length >= 6 || dai + sau > 26 || (c.length >= 4 && toi_ngat >= 2 && toi_ngat + c.length > 6 && toi_ngat <= 4)) { d.push(c); c = []; }
  });
  if (c.length) d.push(c);
  return NHO = d;
}
let NHO_MAU;
function to_mau({ tu }, nm) {
  if (NHO_MAU) return NHO_MAU;
  const m = Array(tu.length).fill(null), w = tu.map(x => gon(x.w));
  for (const [cum, mau] of Object.entries(nm)) {
    const c = gon(cum).split(/\s+/); let co = false;
    for (let i = 0; i <= w.length - c.length; i++) if (c.every((x, j) => w[i + j] === x)) { co = true; c.forEach((_, j) => m[i + j] = MAU[mau] || mau); }
    if (!co) console.warn(`nhan_manh: không thấy "${cum}" trong lời đọc`);
  }
  return NHO_MAU = m;
}
const hop = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };

export function ve_phu_de(g, W, H, t, bo, nm) {
  const { tu } = bo, D = chia(bo), mau = to_mau(bo, nm);
  let k = -1; for (let i = 0; i < D.length; i++) if (tu[D[i][0]].a - 0.06 <= t) k = i;
  if (k < 0) return;
  const d = D[k], cuoi = tu[d.at(-1)].b;
  if (t > cuoi + 0.45) return;
  const co = W * 0.0465, y = H * 0.792, cach = co * 0.36;
  g.save(); g.font = `${co}px PhuDe`; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  const chu = d.map(i => hien(tu[i].w)), rg = chu.map(s => g.measureText(s).width);
  const tong = rg.reduce((a, b) => a + b, 0) + cach * (d.length - 1), nho = Math.min(1, W * 0.86 / tong);
  g.translate(W / 2, y); g.scale(nho, nho);
  let x = -tong / 2;
  d.forEach((i, j) => {
    const dang = t >= tu[i].a - 0.03 && (t < (d[j + 1] !== undefined ? tu[d[j + 1]].a - 0.03 : cuoi + 0.45)), xong = t >= tu[i].a - 0.03;
    const m = mau[i];
    if (dang) {
      const b = Math.min(1, (t - tu[i].a + 0.03) / 0.08), s = 0.9 + 0.1 * b, px = co * 0.2;
      g.save(); g.translate(x + rg[j] / 2, -co * 0.35); g.scale(s, s);
      g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = co * 0.25; g.fillStyle = m || '#fff';
      hop(g, -rg[j] / 2 - px, -co * 0.68, rg[j] + 2 * px, co * 1.36, co * 0.24); g.fill();
      g.shadowBlur = 0; g.fillStyle = m === MAU.do ? '#fff' : MAU.muc; g.fillText(chu[j], -rg[j] / 2, co * 0.35); g.restore();
    } else {
      g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = co * 0.22; g.shadowOffsetY = co * 0.04;
      g.globalAlpha = xong ? 1 : 0.55; g.fillStyle = m || '#fff'; g.fillText(chu[j], x, 0);
      g.globalAlpha = 1; g.shadowBlur = 0; g.shadowOffsetY = 0;
    }
    x += rg[j] + cach;
  });
  g.restore();
}

// nhan: [{ a, b, dong: ['chữ trắng', { hop: 'chữ trong hộp', mau: 'vang' }], nho: true }]
export function ve_nhan(g, W, H, t, ds) {
  for (const n of ds) {
    if (t < n.a || t > n.b) continue;
    const co = W * (n.nho ? 0.036 : 0.056), cao = co * 1.42; let y = H * (n.y ?? 0.105);
    n.dong.forEach((d, i) => {
      const o = typeof d === 'string' ? { chu: d } : d, s = (o.hop ?? o.chu).normalize('NFC');
      const v = Math.min(1, Math.max(0, (t - n.a - i * 0.12) / 0.16)), r = Math.min(1, (n.b - t) / 0.12), e = 1 - (1 - v) ** 3;
      g.save(); g.globalAlpha = e * r; g.translate(W / 2, y + (1 - e) * co * 0.5);
      g.font = `${co}px Nhan`; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      if (o.hop) {
        const w = g.measureText(s).width; g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = co * 0.3;
        g.fillStyle = MAU[o.mau || 'vang']; hop(g, -w / 2 - co * 0.3, -co * 0.98, w + co * 0.6, co * 1.34, co * 0.12); g.fill();
        g.shadowBlur = 0; g.fillStyle = o.mau === 'do' ? '#fff' : MAU.muc; g.fillText(s, 0, 0);
      } else {
        g.lineJoin = 'round'; g.lineWidth = co * 0.2; g.strokeStyle = 'rgba(16,18,22,.82)'; g.strokeText(s, 0, 0);
        g.fillStyle = MAU[o.mau || 'trang']; g.fillText(s, 0, 0);
      }
      g.restore(); y += cao;
    });
  }
}

export function kiem_chu(g, bo, nhan, nm) {
  const loi = [], D = chia(bo); to_mau(bo, nm);
  g.save(); g.font = '100px PhuDe';
  for (const d of D) { const w = d.map(i => hien(bo.tu[i].w)).join(' '), r = g.measureText(w).width / 100 * 0.0465; if (r > 0.95) loi.push(`Phụ đề phải thu nhỏ: "${w}"`); }
  g.font = '100px Nhan';
  nhan.forEach((n, i) => {
    if (n.b - n.a < 1) loi.push(`Nhãn ${i} chỉ hiện ${(n.b - n.a).toFixed(2)}s, khó đọc kịp`);
    for (const d of n.dong) { const s = typeof d === 'string' ? d : d.hop ?? d.chu, r = g.measureText(s).width / 100 * (n.nho ? 0.036 : 0.056); if (r > 0.84) loi.push(`Nhãn quá rộng (${Math.round(r * 100)}% khung): "${s}"`); }
  });
  for (let i = 0; i < nhan.length; i++) for (let j = i + 1; j < nhan.length; j++) if (nhan[i].a < nhan[j].b && nhan[j].a < nhan[i].b && Math.abs((nhan[i].y ?? 0.105) - (nhan[j].y ?? 0.105)) < 0.12) loi.push(`Nhãn ${i} và ${j} hiện chồng lên nhau`);
  g.restore(); return loi;
}

// Chữ khối 3D, có đủ dấu tiếng Việt. Gốc tọa độ ở giữa cạnh đáy.
export function hinh_chu(chuoi, { cao = 1, day = 0.25, vat = 0.02, phong = 'Nhan' } = {}) {
  const f = PHONG[phong], tl = cao / (f.tables.os2.sCapHeight || 700);
  const hinh = [];
  let x = 0;
  const gl = f.stringToGlyphs(chuoi.normalize('NFC'));
  gl.forEach((k, i) => {
    const s = new THREE.ShapePath();
    for (const c of k.getPath(0, 0, f.unitsPerEm).commands) {
      const X = v => (v + x) * tl, Y = v => -v * tl;
      if (c.type === 'M') s.moveTo(X(c.x), Y(c.y));
      else if (c.type === 'L') s.lineTo(X(c.x), Y(c.y));
      else if (c.type === 'Q') s.quadraticCurveTo(X(c.x1), Y(c.y1), X(c.x), Y(c.y));
      else if (c.type === 'C') s.bezierCurveTo(X(c.x1), Y(c.y1), X(c.x2), Y(c.y2), X(c.x), Y(c.y));
    }
    if (s.subPaths.length) hinh.push(...s.toShapes());
    x += k.advanceWidth + (gl[i + 1] ? f.getKerningValue(k, gl[i + 1]) : 0);
  });
  const g = new THREE.ExtrudeGeometry(hinh, { depth: day, bevelEnabled: vat > 0, bevelThickness: vat, bevelSize: vat, bevelSegments: 3, curveSegments: 8 });
  g.computeBoundingBox(); const b = g.boundingBox;
  g.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -day / 2);
  return g;
}
