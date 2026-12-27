// Kho đồ vật và chất liệu. Tất cả tự dựng bằng hình khối và canvas, không dùng ảnh hay mô hình của ai.
// Đơn vị: 1 = khoảng nửa mét. Hàm trả về THREE.Object3D, gốc ở giữa đáy trừ khi ghi khác.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { hinh_chu } from './chu.js';
import { ngau } from './nhip.js';

export function tao_kho({ canh, den, r }) {
  const max = r.capabilities.getMaxAnisotropy();
  const K = {};

  /* ---------- ảnh vẽ bằng canvas ---------- */
  K.anh = (w, h, ve, { lap, mau = true } = {}) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); ve(g, w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = mau ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = max;
    if (lap) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...lap); }
    return t;
  };
  const hat = (g, w, h, n, a, seed, mau = v => `rgba(${v},${v},${v},`) => { const R = ngau(seed); for (let i = 0; i < n; i++) { g.fillStyle = mau(R() > 0.5 ? 255 : 0) + (R() * a).toFixed(3) + ')'; const s = 0.5 + R() * 2.2; g.fillRect(R() * w, R() * h, s, s); } };
  const loang = (g, w, h, n, a, seed) => { const R = ngau(seed); for (let i = 0; i < n; i++) { const x = R() * w, y = R() * h, q = 30 + R() * w * 0.25, d = g.createRadialGradient(x, y, 0, x, y, q), v = R() > 0.5 ? 255 : 0; d.addColorStop(0, `rgba(${v},${v},${v},${R() * a})`); d.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = d; g.fillRect(0, 0, w, h); } };

  /* ---------- chất liệu ---------- */
  const std = o => new THREE.MeshPhysicalMaterial(o);
  K.vl = {
    son: (mau, bong = 0.42) => std({ color: mau, roughness: bong, clearcoat: 0.25, clearcoatRoughness: 0.35, bumpMap: K.anh(512, 512, (g, w, h) => { g.fillStyle = '#888'; g.fillRect(0, 0, w, h); loang(g, w, h, 40, 0.12, 5); hat(g, w, h, 9000, 0.1, 6); }, { mau: false, lap: [2, 2] }), bumpScale: 0.6 }),
    nhua: (mau, bong = 0.3) => std({ color: mau, roughness: bong, clearcoat: 0.5, clearcoatRoughness: 0.2 }),
    kim_loai: (mau = 0xb9bcc0, bong = 0.32) => std({ color: mau, metalness: 1, roughness: bong, envMapIntensity: 2.6 }),
    su: (mau = 0xf4f1ea) => std({ color: mau, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08 }),
    kinh: () => std({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.18, envMapIntensity: 2 }),
    sang: (mau = 0xffd9a0, luc = 3) => new THREE.MeshBasicMaterial({ color: new THREE.Color(mau).multiplyScalar(luc) }),
    go: (mau = '#8a5a34', lap = [1, 1], seed = 3) => {
      const ve = m => (g, w, h) => {
        g.fillStyle = m ? mau : '#999'; g.fillRect(0, 0, w, h); const R = ngau(seed);
        for (let i = 0; i < 260; i++) { const y = R() * h, d = 0.5 + R() * 2.4, b = R() * 10, f = 1 + R() * 2, v = R() > 0.65 ? 255 : 0; g.strokeStyle = `rgba(${v},${v * 0.8},${v * 0.55},${R() * (v ? 0.1 : 0.22)})`; g.lineWidth = d; g.beginPath(); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x / w * Math.PI * 2 * f + i) * b); g.stroke(); }
        loang(g, w, h, 20, 0.1, seed + 1); hat(g, w, h, 5000, 0.08, seed + 2);
      };
      return std({ map: K.anh(1024, 1024, ve(true), { lap }), bumpMap: K.anh(1024, 1024, ve(false), { lap, mau: false }), bumpScale: 1.1, roughness: 0.55, clearcoat: 0.18, clearcoatRoughness: 0.4 });
    },
    vai_bo: (mau = '#b9945f') => {
      const ve = m => (g, w, h) => {
        g.fillStyle = m ? mau : '#777'; g.fillRect(0, 0, w, h); const R = ngau(11), n = 64, s = w / n;
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = ((i + j) % 2 ? 1 : 0.78) * (0.85 + R() * 0.3); g.fillStyle = `rgba(${m ? '60,38,14' : '0,0,0'},${Math.max(0, 1.05 - v) * 0.75})`; g.fillRect(i * s, j * s, s, s); g.fillStyle = 'rgba(255,240,210,.12)'; if ((i + j) % 2) g.fillRect(i * s, j * s + s * 0.3, s, s * 0.3); else g.fillRect(i * s + s * 0.3, j * s, s * 0.3, s); }
        loang(g, w, h, 24, 0.12, 12);
      };
      return std({ map: K.anh(1024, 1024, ve(true), { lap: [3, 2] }), bumpMap: K.anh(1024, 1024, ve(false), { lap: [3, 2], mau: false }), bumpScale: 2.5, roughness: 0.95, sheen: 0.4, sheenRoughness: 0.7 });
    },
    tuong: (mau = '#56706b', lap = [2, 2]) => {
      const ve = m => (g, w, h) => { g.fillStyle = m ? mau : '#888'; g.fillRect(0, 0, w, h); loang(g, w, h, 90, m ? 0.09 : 0.16, 21); hat(g, w, h, 26000, 0.07, 22); };
      return std({ map: K.anh(1024, 1024, ve(true), { lap }), bumpMap: K.anh(1024, 1024, ve(false), { lap, mau: false }), bumpScale: 1.6, roughness: 0.88 });
    },
    gach: ({ mau = ['#d8cdb8', '#5d7f78', '#a4573f'], o = 4, lap = [4, 4], bong = 0.4, tron_mau = false } = {}) => {
      const ve = m => (g, w, h) => {
        const s = w / o, R = ngau(31);
        for (let i = 0; i < o; i++) for (let j = 0; j < o; j++) {
          const x = i * s, y = j * s, v = R() * 18 - 9;
          g.fillStyle = m ? mau[0] : '#aaa'; g.fillRect(x, y, s, s);
          if (m && !tron_mau) {
            g.save(); g.beginPath(); g.rect(x, y, s, s); g.clip(); g.fillStyle = mau[1];
            for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { g.beginPath(); g.arc(x + a * s, y + b * s, s * 0.34, 0, 7); g.fill(); }
            g.fillStyle = mau[2]; g.translate(x + s / 2, y + s / 2); g.rotate(Math.PI / 4); g.fillRect(-s * 0.15, -s * 0.15, s * 0.3, s * 0.3); g.restore();
          }
          if (m) { g.fillStyle = v > 0 ? `rgba(255,255,255,${v / 100})` : `rgba(0,0,0,${-v / 60})`; g.fillRect(x, y, s, s); }
          g.strokeStyle = m ? 'rgba(40,36,32,.75)' : '#222'; g.lineWidth = s * 0.022; g.strokeRect(x, y, s, s);
        }
        loang(g, w, h, 40, m ? 0.1 : 0.03, 32); hat(g, w, h, 12000, 0.06, 33);
      };
      return std({ map: K.anh(1024, 1024, ve(true), { lap }), bumpMap: K.anh(1024, 1024, ve(false), { lap, mau: false }), bumpScale: 1.8, roughness: bong, clearcoat: 0.35, clearcoatRoughness: 0.25 });
    },
    anh: (t, o = {}) => std({ map: t, roughness: 0.75, ...o }),
  };

  /* ---------- khối cơ bản ---------- */
  K.lam = (g, m, { dau = [0, 0, 0], quay = [0, 0, 0], do_bong = true, nhan_bong = true } = {}) => { const o = new THREE.Mesh(g, m); o.position.set(...dau); o.rotation.set(...quay); o.castShadow = do_bong; o.receiveShadow = nhan_bong; return o; };
  K.nhom = (...o) => { const g = new THREE.Group(); g.add(...o); return g; };
  K.hop = (w, h, d, m, o = {}) => { const r2 = Math.min(o.bo ?? 0.02, w / 2.01, h / 2.01, d / 2.01), g = new RoundedBoxGeometry(w, h, d, 3, r2); g.translate(0, h / 2, 0); return K.lam(g, m, o); };
  K.tru = (r1, r2, h, m, o = {}) => { const g = new THREE.CylinderGeometry(r2, r1, h, o.canh ?? 40); g.translate(0, h / 2, 0); return K.lam(g, m, o); };
  K.tien = (diem, m, o = {}) => K.lam(new THREE.LatheGeometry(diem.map(p => new THREE.Vector2(...p)), 56), m, o);
  K.ong = (diem, rr, m, o = {}) => K.lam(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(diem.map(p => new THREE.Vector3(...p))), 48, rr, 12), m, o);
  K.tam = (w, h, m, o = {}) => K.lam(new THREE.PlaneGeometry(w, h), m, o);

  /* ---------- đồ vật ---------- */
  // Ghế đẩu gỗ. .dat(k): 0 đứng thẳng, 1 oằn hết cỡ. .mat = cao độ mặt ghế
  K.ghe_dau = ({ mau = 0x2f7f7a, cao = 1.1, rong = 0.46 } = {}) => {
    const m = K.vl.son(mau), mon = K.vl.go('#b07a48', [1, 1], 8), g = new THREE.Group(), chan = [], day = 0.1;
    const tren = K.tien([[0, 0], [rong * 0.92, 0], [rong, 0.02], [rong, day - 0.025], [rong - 0.03, day], [0, day - 0.012]], m); g.add(tren);
    const vong = K.lam(new THREE.TorusGeometry(rong - 0.012, 0.014, 10, 56).rotateX(Math.PI / 2), mon); vong.position.y = day - 0.012; tren.add(vong);
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + i * Math.PI / 2, ge = new THREE.CylinderGeometry(0.052, 0.038, cao, 14, 24); ge.translate(0, cao / 2, 0);
      const c = K.lam(ge, m); c.rotation.y = -a; c.userData.goc = ge.attributes.position.array.slice(); chan.push(c); g.add(c);
    }
    const ngang = [0, 1].map(i => { const o = K.lam(new THREE.CylinderGeometry(0.024, 0.024, rong * 1.62, 10).rotateZ(Math.PI / 2), m); o.rotation.y = Math.PI / 4 + i * Math.PI / 2; g.add(o); return o; });
    g.dat = k => {
      const ha = k * 0.3, H = cao - ha;
      chan.forEach((c, i) => { const p = c.geometry.attributes.position, G = c.userData.goc; for (let j = 0; j < p.count; j++) { const y = G[j * 3 + 1] / cao, cong = Math.sin(y * Math.PI) * k * (0.34 + 0.05 * (i % 2)); p.setXYZ(j, G[j * 3] + rong * 0.72 + (1 - y) * 0.13 + cong, y * H, G[j * 3 + 2]); } p.needsUpdate = true; c.geometry.computeVertexNormals(); });
      tren.position.y = H; ngang.forEach((o, i) => { o.position.y = H * (0.4 + i * 0.07); const x = 1 + k * 0.42; o.scale.set(x, 1, x); }); g.mat = H + day; return g;
    };
    g.tren = tren; return g.dat(0);
  };
  // Bao tải nằm, gốc ở đáy bao. nhan = chữ in trên bao
  K.bao_tai = ({ rong = 1.15, cao = 0.5, sau = 0.8, nhan, mau, mau_chu = '#3a2413', hat: seed = 1 } = {}) => {
    const ge = new THREE.SphereGeometry(1, 72, 48), p = ge.attributes.position, R = ngau(seed), ph = [R() * 6, R() * 6, R() * 6];
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const mu = (v, e) => Math.sign(v) * Math.abs(v) ** e;
      const X = mu(x, 0.5), Z = mu(z, 0.62), Y = mu(y, 0.8);
      const n = 1 + 0.03 * Math.sin(X * 7 + ph[0]) * Math.cos(Z * 6 + ph[1]) + 0.018 * Math.sin(X * 17 + Y * 9 + ph[2]);
      const bop = 1 - 0.32 * Math.abs(X) ** 5;
      p.setXYZ(i, X * rong / 2 * n, (Y * cao / 2 * bop * n) * (Y < 0 ? 0.72 : 1) + cao * 0.36, Z * sau / 2 * n * (1 - 0.12 * Math.abs(X) ** 6));
    }
    ge.computeVertexNormals(); ge.computeBoundingBox(); ge.translate(0, -ge.boundingBox.min.y, 0);
    const m = K.vl.vai_bo(mau), o = K.lam(ge, m), g = K.nhom(o);
    if (nhan) { // mảnh vải in chữ, ôm theo mặt trước của bao
      const t = K.anh(1024, 384, (c, w, h) => { c.fillStyle = '#efe3c8'; c.fillRect(0, 0, w, h); hat(c, w, h, 9000, 0.1, 41); c.strokeStyle = mau_chu; c.lineWidth = 10; c.setLineDash([26, 16]); c.strokeRect(22, 22, w - 44, h - 44); K.viet(c, nhan, w / 2, h / 2, w * 0.82, 210, mau_chu); });
      const w = rong * 0.62, h = w * 0.375, pg = new THREE.PlaneGeometry(w, h, 24, 10), q = pg.attributes.position, tia = new THREE.Raycaster(), y0 = cao * 0.42;
      o.updateMatrixWorld(true);
      for (let i = 0; i < q.count; i++) { tia.set(new THREE.Vector3(q.getX(i), q.getY(i) + y0, 5), new THREE.Vector3(0, 0, -1)); const c = tia.intersectObject(o)[0]; q.setXYZ(i, q.getX(i), q.getY(i) + y0, (c ? c.point.z : sau / 2) + 0.012); }
      pg.computeVertexNormals(); g.add(K.lam(pg, K.vl.anh(t, { roughness: 0.95 }), { do_bong: false }));
    }
    g.cao = cao * 0.72; return g;
  };
  // Viết chữ vừa khung, giữa điểm (x, y)
  K.viet = (c, s, x, y, rong, co, mau = '#15171b', phong = 'Nhan') => { s = String(s).normalize('NFC'); c.font = `${co}px ${phong}`; const w = c.measureText(s).width; if (w > rong) c.font = `${co * rong / w}px ${phong}`; c.fillStyle = mau; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const m = c.measureText('H'); c.fillText(s, x, y + m.actualBoundingBoxAscent / 2); };
  // Chữ khối 3D
  K.chu = (s, { cao = 1, day = 0.28, mau = 0xe8483a, vat = 0.025, phong, vl } = {}) => K.lam(hinh_chu(s, { cao, day, vat, phong }), vl || K.vl.nhua(mau, 0.34));
  // Thẻ giấy; ve(g, w, h) hoặc dong = ['...'] . Gốc ở giữa thẻ
  K.the = ({ rong = 0.5, cao = 0.32, nen = '#d9bd8f', dong = [], mau = '#2a2018', ve, day = 0.012 } = {}) => {
    const t = K.anh(1024, Math.round(1024 * cao / rong), (g, w, h) => { g.fillStyle = nen; g.fillRect(0, 0, w, h); loang(g, w, h, 12, 0.06, 51); hat(g, w, h, 6000, 0.05, 52); if (ve) ve(g, w, h); else dong.forEach((s, i) => K.viet(g, s, w / 2, h * (i + 0.5 + 0.2) / (dong.length + 0.4), w * 0.86, h * 0.72 / dong.length, mau)); });
    const giay = std({ color: nen, roughness: 0.9 }), anh = K.vl.anh(t, { roughness: 0.85 });
    return K.lam(new THREE.BoxGeometry(rong, cao, day), [giay, giay, giay, giay, anh, giay]);
  };
  // Đồng hồ treo tường, gốc ở tâm. .dat(gio)
  K.dong_ho = ({ r: b = 0.6, vien = 0xc9473a } = {}) => {
    const t = K.anh(1024, 1024, (g, w) => { const c = w / 2; g.fillStyle = '#f3ead6'; g.fillRect(0, 0, w, w); loang(g, w, w, 14, 0.05, 61); for (let i = 0; i < 60; i++) { g.save(); g.translate(c, c); g.rotate(i * Math.PI / 30); g.fillStyle = '#26221d'; const l = i % 5 ? 14 : 38; g.fillRect(i % 5 ? -2.5 : -6, -c * 0.93, i % 5 ? 5 : 12, l); g.restore(); } for (let i = 1; i <= 12; i++) K.viet(g, i, c + Math.sin(i * Math.PI / 6) * c * 0.71, c - Math.cos(i * Math.PI / 6) * c * 0.71, 200, 118, '#26221d'); });
    const g = new THREE.Group(), m = K.lam(new THREE.CircleGeometry(b * 0.93, 64), K.vl.anh(t, { roughness: 0.6 })); m.position.z = 0.05;
    g.add(K.lam(new THREE.CylinderGeometry(b, b, 0.09, 64).rotateX(Math.PI / 2), K.vl.nhua(vien)), m, K.lam(new THREE.TorusGeometry(b * 0.96, 0.05, 16, 72), K.vl.nhua(vien), { dau: [0, 0, 0.05] }));
    const den_ = K.vl.nhua(0x1d1b19), kim = (l, w, z, vl) => { const q = new THREE.BoxGeometry(w, l, 0.014); q.translate(0, l * 0.42, 0); const o = K.lam(q, vl, { dau: [0, 0, z] }); g.add(o); return o; };
    const h = kim(b * 0.52, 0.05, 0.075, den_), p = kim(b * 0.76, 0.032, 0.095, den_), s = kim(b * 0.82, 0.012, 0.11, K.vl.nhua(vien));
    g.add(K.lam(new THREE.CylinderGeometry(0.035, 0.035, 0.08, 24).rotateX(Math.PI / 2), den_, { dau: [0, 0, 0.09] }));
    g.dat = x => { h.rotation.z = -x * Math.PI / 6; p.rotation.z = -x * Math.PI * 2; s.rotation.z = -x * 60 * Math.PI * 2; return g; };
    return g.dat(10.15);
  };
  // Lịch treo: gạch dần n ngày. .gach(n)
  K.lich = ({ tieu_de = 'THÁNG 12', rong = 1.1, tuan = 5, mau = '#c43b30' } = {}) => {
    const W = 896, H = Math.round(W * (0.36 + tuan * 0.17)), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); let cu = -1;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = max; const cao = rong * H / W, giay = std({ color: 0xf2ead9, roughness: 0.9 });
    const o = K.nhom(K.lam(new THREE.BoxGeometry(rong, cao, 0.05), [giay, giay, giay, giay, K.vl.anh(t, { roughness: 0.85 }), giay]), K.hop(rong * 1.04, 0.07, 0.09, K.vl.kim_loai(0x8c8f93), { dau: [0, cao / 2 - 0.04, 0.01] }));
    const x0 = W * 0.06, y0 = W * 0.3, sx = W * 0.88 / 7, sy = W * 0.165;
    o.o_ngay = i => [((x0 + (i % 7 + 0.5) * sx) / W - 0.5) * rong, (0.5 - (y0 + (Math.floor(i / 7) + 0.5) * sy) / H) * cao, 0.03];
    o.gach = n => {
      n = Math.round(n * 12) / 12; if (n === cu) return o; cu = n;
      g.fillStyle = '#f5eedd'; g.fillRect(0, 0, W, H); loang(g, W, H, 10, 0.04, 71); g.fillStyle = mau; g.fillRect(0, 0, W, W * 0.22); K.viet(g, tieu_de, W / 2, W * 0.12, W * 0.85, W * 0.13, '#fff');
      for (let i = 0; i < tuan * 7; i++) {
        const x = x0 + (i % 7 + 0.5) * sx, y = y0 + (Math.floor(i / 7) + 0.5) * sy; K.viet(g, i + 1, x, y, sx, sy * 0.56, i % 7 === 6 ? mau : '#2a2622');
        const k = Math.min(1, Math.max(0, n - i)); if (!k) continue;
        g.strokeStyle = 'rgba(200,38,30,.92)'; g.lineWidth = sx * 0.09; g.lineCap = 'round'; const u = sx * 0.36, a = Math.min(1, k * 2), b2 = Math.max(0, k * 2 - 1);
        g.beginPath(); g.moveTo(x - u, y - u); g.lineTo(x - u + 2 * u * a, y - u + 2 * u * a); if (b2) { g.moveTo(x + u, y - u); g.lineTo(x + u - 2 * u * b2, y - u + 2 * u * b2); } g.stroke();
      }
      t.needsUpdate = true; return o;
    };
    return o.gach(0);
  };
  // Điện thoại đứng, gốc ở tâm. .man(khoa, ve(g, w, h)) chỉ vẽ lại khi khoa đổi
  K.dien_thoai = ({ cao = 1.5, mau = 0x23262c, sang = 1.5 } = {}) => {
    const rong = cao * 0.48, c = document.createElement('canvas'); c.width = 720; c.height = 1560; const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = max; let cu = null;
    const man = new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(1, 1, 1).multiplyScalar(sang) }), o = K.nhom(K.lam(new RoundedBoxGeometry(rong, cao, cao * 0.05, 6, cao * 0.024), K.vl.nhua(mau, 0.25)), K.lam(new THREE.PlaneGeometry(rong * 0.93, cao * 0.95), man, { dau: [0, 0, cao * 0.0262], do_bong: false }));
    o.man = (k, ve) => { if (k !== cu) { cu = k; g.clearRect(0, 0, 720, 1560); g.fillStyle = '#11151c'; g.fillRect(0, 0, 720, 1560); ve?.(g, 720, 1560); t.needsUpdate = true; } return o; };
    o.do_sang = x => { man.color.setScalar(x); return o; };
    // bong bóng tin nhắn; ben = 'trai' | 'phai'
    o.tin = (s, y, { ben = 'trai', nen = ben === 'phai' ? '#3f7df0' : '#eceff3', mau = ben === 'phai' ? '#fff' : '#1b1e24', co = 62, rong: R = 500 } = {}) => {
      g.font = `${co}px Nhan`; const d = ['']; for (const w of s.normalize('NFC').split(' ')) { const q = (d.at(-1) + ' ' + w).trim(); if (g.measureText(q).width > R && d.at(-1)) d.push(w); else d[d.length - 1] = q; }
      const w = Math.max(...d.map(x => g.measureText(x).width)) + 72, h = d.length * co * 1.22 + 44, x = ben === 'phai' ? 720 - 40 - w : 40;
      g.fillStyle = nen; g.beginPath(); g.roundRect(x, y, w, h, 44); g.fill(); g.fillStyle = mau; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; d.forEach((l, i) => g.fillText(l, x + 36, y + 22 + co * 0.93 + i * co * 1.22)); return y + h + 26;
    };
    return o.man('tat');
  };
  // Bong bóng thoại khối, gốc ở đuôi bóng
  K.bong_bong = (s, { rong = 1.7, cao = 0.75, nen = 0xf5f2ea, mau = '#1b1e24', duoi = 'trai' } = {}) => {
    const h = new THREE.Shape(), q = cao * 0.36, w = rong / 2, d = duoi === 'trai' ? -1 : 1, y0 = cao * 0.28;
    h.moveTo(-w + q, y0); if (d < 0) { h.lineTo(-w * 0.55, y0); h.lineTo(-w * 0.72, 0); h.lineTo(-w * 0.18, y0); } else { h.lineTo(w * 0.18, y0); h.lineTo(w * 0.72, 0); h.lineTo(w * 0.55, y0); }
    h.lineTo(w - q, y0); h.absarc(w - q, y0 + q, q, -Math.PI / 2, 0); h.lineTo(w, y0 + cao - q); h.absarc(w - q, y0 + cao - q, q, 0, Math.PI / 2); h.lineTo(-w + q, y0 + cao); h.absarc(-w + q, y0 + cao - q, q, Math.PI / 2, Math.PI); h.lineTo(-w, y0 + q); h.absarc(-w + q, y0 + q, q, Math.PI, Math.PI * 1.5);
    const ge = new THREE.ExtrudeGeometry(h, { depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4, curveSegments: 16 }); ge.translate(-d * w * 0.72, 0, -0.06);
    const t = K.anh(1024, Math.round(1024 * cao / rong), (g, W, H) => K.viet(g, s, W / 2, H / 2, W * 0.84, H * 0.42, mau));
    const c = K.lam(new THREE.PlaneGeometry(rong, cao), K.vl.anh(t, { transparent: true, roughness: 0.6 }), { dau: [-d * w * 0.72, y0 + cao / 2, 0.095], do_bong: false });
    return K.nhom(K.lam(ge, K.vl.nhua(nen, 0.4)), c);
  };
  K.to = ({ r: b = 0.26, vien = 0x3f6ea3 } = {}) => K.nhom(K.tien([[0, 0.02], [b * 0.42, 0.02], [b * 0.44, 0], [b * 0.5, 0], [b * 0.52, 0.035], [b * 0.8, b * 0.32], [b, b * 0.72], [b * 0.97, b * 0.735], [b * 0.76, b * 0.36], [b * 0.4, 0.06], [0, 0.05]], K.vl.su()), K.lam(new THREE.TorusGeometry(b * 0.965, 0.009, 8, 56).rotateX(Math.PI / 2), K.vl.su(vien), { dau: [0, b * 0.66, 0] }));
  K.dia = ({ r: b = 0.34 } = {}) => K.tien([[0, 0.015], [b * 0.5, 0.015], [b * 0.55, 0], [b * 0.6, 0.004], [b, 0.055], [b * 0.985, 0.068], [b * 0.58, 0.028], [0, 0.024]], K.vl.su());
  // Đèn thả: gốc ở miệng chao
  K.den_tha = ({ mau = 0x2d6b62, day = 4 } = {}) => K.nhom(K.tien([[0.46, 0], [0.44, 0.02], [0.3, 0.2], [0.09, 0.3], [0.07, 0.42], [0, 0.43]], Object.assign(K.vl.son(mau, 0.35), { side: THREE.DoubleSide })), K.lam(new THREE.SphereGeometry(0.12, 24, 16), K.vl.sang(0xffc98a, 9), { dau: [0, 0.07, 0], do_bong: false }), K.tru(0.012, 0.012, day, K.vl.nhua(0x1a1a1a), { dau: [0, 0.42, 0] }));
  // Cửa mở được: .mo(k) 0 đóng, 1 mở. Gốc ở giữa đáy khung
  K.cua = ({ rong = 1.7, cao = 3.6, mau = '#7a4e30' } = {}) => {
    const v = K.vl.go(mau, [1, 2], 14), kh = K.vl.go('#4a2f1e', [1, 2], 15), ban = new THREE.Group(); ban.position.x = -rong / 2;
    ban.add(K.hop(rong, cao, 0.09, v, { dau: [rong / 2, 0, 0] })); for (const y of [0.35, 1.95]) for (const z of [-1, 1]) ban.add(K.hop(rong * 0.68, 1.25, 0.04, v, { dau: [rong / 2, y, z * 0.045], bo: 0.02 }));
    for (const z of [-1, 1]) ban.add(K.lam(new THREE.SphereGeometry(0.075, 24, 16), K.vl.kim_loai(0xc9a15a, 0.25), { dau: [rong - 0.16, cao * 0.47, z * 0.12] }));
    const g = K.nhom(ban, K.hop(0.14, cao + 0.14, 0.2, kh, { dau: [-rong / 2 - 0.08, 0, 0] }), K.hop(0.14, cao + 0.14, 0.2, kh, { dau: [rong / 2 + 0.08, 0, 0] }), K.hop(rong + 0.3, 0.14, 0.2, kh, { dau: [0, cao + 0.01, 0] }));
    g.mo = k => { ban.rotation.y = -k * 1.9; return g; }; return g;
  };

  /* ---------- đạo cụ cho con số ---------- */
  // Biển hai mặt: .lat(0) thấy mặt trước, .lat(1) thấy mặt sau. Gốc ở tâm. Dùng cho "tưởng là A, thật ra là B"
  K.bien_lat = ({ truoc = 'A', sau = 'B', rong = 1.2, cao = 0.6, mau = ['#b5392f', '#2f7d57'], chu = '#fff6e2', vien = 0x3a2a1c } = {}) => {
    const mat = (s, m) => K.vl.anh(K.anh(1024, Math.round(1024 * cao / rong), (g, w, h) => { g.fillStyle = m; g.fillRect(0, 0, w, h); loang(g, w, h, 14, 0.07, 81); hat(g, w, h, 7000, 0.05, 82); g.strokeStyle = chu; g.lineWidth = w * 0.012; g.strokeRect(w * 0.03, w * 0.03, w * 0.94, h - w * 0.06); K.viet(g, s, w / 2, h / 2, w * 0.82, h * 0.6, chu); }), { roughness: 0.6 });
    const A = K.lam(new THREE.PlaneGeometry(rong, cao), mat(truoc, mau[0]), { dau: [0, 0, 0.041], do_bong: false }), B = K.lam(new THREE.PlaneGeometry(rong, cao), mat(sau, mau[1]), { dau: [0, 0, -0.041], quay: [Math.PI, 0, 0], do_bong: false });
    const q = K.nhom(K.hop(rong + 0.07, cao + 0.07, 0.075, K.vl.go('#5d3f29', [1, 1], 17), { dau: [0, -(cao + 0.07) / 2, 0], bo: 0.02 }), A, B), g = K.nhom(q); void vien;
    g.lat = k => { q.rotation.x = -k * Math.PI; return g; }; return g;
  };
  // Con dấu gỗ, gốc ở mặt dấu. Độ cao lấy từ dap(t, t0)
  K.con_dau = ({ r: b = 0.2, mau = 0x9c3b2e } = {}) => K.nhom(K.tru(b, b, 0.09, K.vl.nhua(mau, 0.6)), K.tien([[0, 0.09], [b * 0.92, 0.09], [b * 0.9, 0.17], [b * 0.34, 0.26], [b * 0.26, 0.44], [b * 0.46, 0.56], [b * 0.5, 0.68], [b * 0.3, 0.79], [0, 0.81]], K.vl.go('#8a5a34', [1, 1], 18)));
  // Cân đĩa. .nghieng(k): -1 đĩa trái nặng, 1 đĩa phải nặng. .trai / .phai là nhóm để đặt đồ lên đĩa
  K.can_dia = ({ cao = 1.7, rong = 1.5, mau = 0xb98d45 } = {}) => {
    const m = K.vl.kim_loai(mau, 0.3), g = K.nhom(K.tien([[0, 0], [0.42, 0], [0.42, 0.05], [0.3, 0.1], [0.06, 0.16], [0.045, cao], [0, cao]], m)), don = K.nhom(K.hop(rong, 0.05, 0.06, m, { dau: [0, -0.025, 0] }), K.lam(new THREE.SphereGeometry(0.075, 24, 16), m)); don.position.y = cao; g.add(don);
    const dia = [-1, 1].map(s => { const d = new THREE.Group(), day = cao * 0.52, R2 = rong * 0.27; for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; d.add(K.ong([[0, 0, 0], [Math.cos(a) * R2 * 0.5, -day / 2, Math.sin(a) * R2 * 0.5], [Math.cos(a) * R2, -day, Math.sin(a) * R2]], 0.007, m)); } d.add(K.tien([[0, -day - 0.05], [R2 * 0.6, -day - 0.045], [R2, -day], [R2 * 0.97, -day + 0.012], [R2 * 0.58, -day - 0.03], [0, -day - 0.035]], Object.assign(K.vl.kim_loai(mau, 0.3), { side: THREE.DoubleSide }))); const mat = new THREE.Group(); mat.position.y = -day - 0.03; d.add(mat); d.mat = mat; d.s = s; g.add(d); return d; });
    g.trai = dia[0].mat; g.phai = dia[1].mat; g.nghieng = k => { const a = -k * 0.3; don.rotation.z = a; dia.forEach(d => d.position.set(Math.cos(a) * rong / 2 * d.s, cao + Math.sin(a) * rong / 2 * d.s, 0)); return g; }; return g.nghieng(0);
  };
  // Chồng vật giống nhau. .den(n) hiện n cái (n lẻ: cái trên cùng đang rơi xuống). tao(i) trả về vật, gốc ở đáy
  K.chong = ({ tao, n = 10, day = 0.08, lech = 0.02, hat: seed = 5 } = {}) => {
    const R = ngau(seed), g = new THREE.Group(), ds = Array.from({ length: n }, (_, i) => { const o = tao(i); o.userData.x = (R() - 0.5) * lech * 2; o.userData.z = (R() - 0.5) * lech * 2; o.rotation.y = (R() - 0.5) * 0.12; g.add(o); return o; });
    g.den = m => { ds.forEach((o, i) => { const k = Math.min(1, Math.max(0, m - i)); o.visible = k > 0; o.position.set(o.userData.x, i * day + (1 - k) ** 2 * 0.7, o.userData.z); }); g.cao = Math.min(n, m) * day; return g; }; return g.den(0);
  };

  /* ---------- đèn ---------- */
  // Đèn chính có bóng mềm. ban_kinh càng lớn bóng càng mềm
  K.den_chinh = ({ mau = 0xffd3a1, cuong = 60, vt = [0, 5, 0], nham = [0, 0, 0], goc = 0.9, vien = 0.6, ban_kinh = 0.25, bong = 2048 } = {}) => {
    const d = new THREE.SpotLight(mau, cuong, 0, goc, vien, 2); d.castShadow = true; d.shadow.mapSize.set(bong, bong); d.shadow.bias = -0.0004; d.shadow.normalBias = 0.02; d.shadow.camera.near = 0.2; d.shadow.camera.far = 40;
    d.vt = [...vt]; d.target.position.set(...nham); canh.add(d, d.target);
    den.push({ lech: (a, b) => { const g = b * Math.PI * 2, q = Math.sqrt(a) * ban_kinh; d.position.set(d.vt[0] + Math.cos(g) * q, d.vt[1] + (a - 0.5) * ban_kinh * 0.3, d.vt[2] + Math.sin(g) * q); } }); return d;
  };
  // Ánh sáng vòm: mỗi lần vẽ chiếu từ một hướng khác, cộng lại thành sáng dịu và bóng khe
  K.vom = ({ mau = 0x9db8d6, cuong = 1.1, tam = [0, 1, 0], pham_vi = 9, huong = [0, 1, 0.35], bong = 1024 } = {}) => {
    const d = new THREE.DirectionalLight(mau, cuong * Math.PI * 0.5); d.castShadow = true; d.shadow.mapSize.set(bong, bong); d.shadow.bias = -0.0008; d.shadow.normalBias = 0.04; const c = d.shadow.camera; c.left = c.bottom = -pham_vi; c.right = c.top = pham_vi; c.near = 0.1; c.far = 60; canh.add(d, d.target); d.tam = [...tam];
    const H = new THREE.Vector3(...huong).normalize(), U = new THREE.Vector3(1, 0, 0).cross(H).normalize(), V = H.clone().cross(U), D = new THREE.Vector3();
    den.push({ lech: (a, b, k) => { const s = Math.sqrt(k), g = b * Math.PI * 2, z = Math.sqrt(1 - s * s * 0.92); D.copy(H).multiplyScalar(z).addScaledVector(U, Math.cos(g) * s).addScaledVector(V, Math.sin(g) * s); d.target.position.set(...d.tam); d.position.set(...d.tam).addScaledVector(D, 25); d.target.updateMatrixWorld(); } }); return d;
  };
  // Đèn phụ không bóng, rẻ, để hắt màu
  K.den_phu = ({ mau = 0xffffff, cuong = 10, vt = [0, 2, 0], xa = 0 } = {}) => { const d = new THREE.PointLight(mau, cuong, xa, 2); d.position.set(...vt); canh.add(d); return d; };
  K.gop = mergeGeometries;
  return K;
}
