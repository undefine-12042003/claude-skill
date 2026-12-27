// Máy dựng: mỗi khung hình = trung bình của nhiều lần vẽ lệch nhau một chút
// (thời gian, điểm ảnh, ống kính, vị trí đèn). Một phép cộng dồn cho ra cùng lúc
// nhòe chuyển động, xóa phông, bóng đổ mềm, bóng khe và khử răng cưa.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { tao_kho } from './do_vat.js';
import { tai_phong_chu, ve_phu_de, ve_nhan, kiem_chu } from './chu.js';
import { em, kep, tron } from './nhip.js';

// nhịp máy trong một góc: đều | tới nơi rồi dừng | chậm rồi phóng | êm hai đầu
const NHIP = { deu: k => k, ham: em.ra, phong: em.vao, em: em.hai };
let SANG = 1;

const v3 = a => new THREE.Vector3(...a);
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };

const PHAI = /* glsl */`
varying vec2 u; uniform sampler2D a; uniform float n, hat, vien, phoi; uniform vec3 am;
float rnd(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + hat) * 43758.5453); }
vec3 aces(vec3 x){ x*=0.72; return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.,1.); }
void main(){
  vec3 c = texture2D(a,u).rgb / n * phoi * am;
  vec2 d = (u-.5)*vec2(1.,1.25); float r = dot(d,d);
  c *= 1. - vien*smoothstep(.12,.62,r);
  c = aces(c);
  c = mix(c*12.92, 1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055, step(.0031308,c));
  float l = dot(c, vec3(.299,.587,.114));
  c = mix(vec3(l), c, 1.06);
  c += (rnd(gl_FragCoord.xy)-.5)*.026*(1.-l*.6);
  gl_FragColor = vec4(c,1.);
}`;

export async function khoi_dong() {
  const q = new URLSearchParams(location.search), rong = +q.get('rong'), cao = +q.get('cao'), mau_goc = +q.get('mau');
  await tai_phong_chu();
  const tu = await (await fetch('/d/tu.json')).json();
  const moc = tao_moc(tu);

  const r = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  r.setPixelRatio(1); r.setSize(rong, cao, false);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  r.outputColorSpace = THREE.LinearSRGBColorSpace;
  if (!r.extensions.get('EXT_color_buffer_float')) throw new Error('Máy không vẽ được ảnh số thực (EXT_color_buffer_float)');

  const canh = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(r);
  canh.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  canh.environmentIntensity = 0.3;
  const may = new THREE.PerspectiveCamera(40, rong / cao, 0.03, 200);
  const den = [];
  const kho = tao_kho({ THREE, canh, den, r });
  const { default: tao } = await import('/d/canh.js');
  const tap = await tao({ THREE, canh, kho, moc, em, kep, tron });
  if (!tap?.goc_may?.length || !tap.dai) throw new Error('canh.js phải trả về { dai, goc_may: [...] }');
  const gm = tap.goc_may;
  const DAI = { vut: 0.42, cat: 0, lia: 0.36, lao: 0.36, che: 0.42, toi: 0.5 };
  gm.forEach((g, i) => { if (g.vao && !(g.vao in DAI)) throw new Error(`goc_may[${i}]: không có kiểu chuyển "${g.vao}". Có: ${Object.keys(DAI).join(', ')}`); });
  gm.forEach((g, i) => { if (i && g.t <= gm[i - 1].t) throw new Error(`goc_may[${i}] có t=${g.t} không lớn hơn góc trước`); });

  // cộng dồn cần trộn số thực; máy nào không có thì dùng nửa chính xác
  const op = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false, type: r.extensions.get('EXT_float_blend') ? THREE.FloatType : THREE.HalfFloatType };
  const A = new THREE.WebGLRenderTarget(rong, cao, { ...op, depthBuffer: true, type: THREE.HalfFloatType });
  const B = new THREE.WebGLRenderTarget(rong, cao, op);
  const phang = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const vert = 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }';
  const cong = new THREE.ShaderMaterial({ vertexShader: vert, uniforms: { a: { value: A.texture } }, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, depthTest: false, depthWrite: false,
    fragmentShader: 'varying vec2 u; uniform sampler2D a; void main(){ gl_FragColor=vec4(min(texture2D(a,u).rgb,vec3(24.)),1.); }' });
  const s = { ...{ phoi_sang: 1, vien_toi: 0.62, am: [1.03, 1, 0.955] }, ...(tap.mau_phim || {}) };
  const cuoi = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: PHAI, depthTest: false, depthWrite: false,
    uniforms: { a: { value: B.texture }, n: { value: mau_goc }, hat: { value: 0 }, vien: { value: s.vien_toi }, phoi: { value: s.phoi_sang }, am: { value: v3(s.am) } } });
  const tam = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), cong), c2 = new THREE.Scene(); c2.add(tam);

  const ra = document.createElement('canvas'); ra.width = rong; ra.height = cao;
  const g2 = ra.getContext('2d');
  // tấm che ống kính cho kiểu chuyển 'che': mặc định là một khối bo tròn, hoặc vật riêng của cảnh (g.vat_che)
  const che = new THREE.Group(), khoi_che = kho.hop(1, 1, 0.12, kho.vl.nhua(0x888888, 0.5), { bo: 0.05, do_bong: false, nhan_bong: false }); khoi_che.geometry.translate(0, -0.5, 0); che.add(khoi_che); che.visible = false; canh.add(che);
  const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3();

  // Vị trí máy quay là hàm của t: trong một góc thì trôi chậm, giữa hai góc thì vút
  function tu_the(i, t) {
    const g = gm[i], het = gm[i + 1]?.t ?? tap.dai, k0 = (t - g.t) / Math.max(0.01, het - g.t);
    return the_cua(g, g.nhip_may ? NHIP[g.nhip_may](kep(k0)) : kep(k0, -0.3, 1.3), t);
  }
  function the_cua(g, k, t) {
    const D = g.den || {}, o = g.theo ? g.theo(t) : null, dich = a => o ? a.map((x, j) => x + o[j]) : a;
    const lay = (a, b) => b ? a.map((x, j) => x + (b[j] - x) * k) : a;
    return { vt: dich(lay(g.vt, D.vt)), nhin: dich(lay(g.nhin, D.nhin)), goc: tron(g.goc ?? 40, D.goc ?? g.goc ?? 40, k), net: g.net, mo: g.mo ?? 0.012, nghieng: tron(g.nghieng ?? 0, D.nghieng ?? g.nghieng ?? 0, k) };
  }
  const kieu = i => gm[i].vao || 'vut';
  // góc đang giữ ở thời điểm t; cú vút tính từ nửa trước, các kiểu khác đổi góc đúng ở mốc t
  const goc_o = t => { let i = 0; while (i + 1 < gm.length && t >= gm[i + 1].t - (kieu(i + 1) === 'vut' ? vut(i + 1) / 2 : 0)) i++; return i; };
  // tc = giờ của khung hình: chọn góc theo tc để một khung không trộn hai cảnh khi cắt
  function dat_may(t, tc = t, phu = null) {
    const i = goc_o(tc); let p = phu ? the_cua(phu, tu_k(phu, i, t), t) : tu_the(i, t);
    const v = vut(i), n = i + 1, vn = n < gm.length && kieu(n) !== 'vut' ? vut(n) : 0;
    che.visible = false; SANG = 1;
    // s: 0 xa chỗ đổi, 1 ngay chỗ đổi. dau: +1 đang rời góc cũ, -1 đang vào góc mới
    let c = null; if (vn && t > gm[n].t - vn / 2) c = { g: gm[n], v: vn, s: kep(1 - (gm[n].t - t) / (vn / 2)), dau: 1 };
    else if (i && v && kieu(i) !== 'vut' && t < gm[i].t + v / 2) c = { g: gm[i], v, s: kep(1 - (t - gm[i].t) / (v / 2)), dau: -1 };
    if (c && !phu) {
      const e = c.s ** 3, kc = c.g.vao, xa = p.vt.map((x, j) => x - p.nhin[j]);
      if (kc === 'lia') { // lia: quay đầu máy, đổi cảnh giữa lúc nhòe
        const [hx, hy] = { trai: [1, 0], phai: [-1, 0], len: [0, 1], xuong: [0, -1] }[c.g.huong || 'phai'], a = 1.15 * e * c.dau, L = Math.hypot(...xa);
        X.set(...xa).negate().normalize(); Y.set(0, 1, 0); Z.crossVectors(X, Y).normalize(); Y.crossVectors(Z, X);
        X.multiplyScalar(Math.cos(a)).addScaledVector(Z, -hx * Math.sin(a)).addScaledVector(Y, hy * Math.sin(a));
        p.nhin = [p.vt[0] + X.x * L, p.vt[1] + X.y * L, p.vt[2] + X.z * L]; p.net = undefined; p.mo *= 0.3;
      } else if (kc === 'lao') { // lao: phóng vào góc cũ, bung ra ở góc mới
        const f = c.dau > 0 ? 1 - 0.55 * e : 1 + 0.35 * e; p.vt = p.nhin.map((x, j) => x + xa[j] * f); p.goc *= c.dau > 0 ? 1 + 0.25 * e : 1 - 0.2 * e; if (p.net) p.net = undefined;
      } else if (kc === 'toi') SANG = c.dau > 0 ? 1 - kep(c.s * 1.6) : kep((1 - c.s) * 2.2) ** 1.5; // tắt đèn rồi bật đèn
      else if (kc === 'che') p.che = { g: c.g, x: c.dau * (1 - c.s) };
    }
    if (i && v && kieu(i) === 'vut' && !phu && t < gm[i].t + v / 2) {
      const k = em.vut((t - (gm[i].t - v / 2)) / v), o = tu_the(i - 1, t), qua = gm[i].qua;
      const L = (a, b) => a.map((x, j) => tron(x, b[j], k));
      const vt = qua ? o.vt.map((x, j) => (1 - k) * (1 - k) * x + 2 * k * (1 - k) * qua[j] + k * k * p.vt[j]) : L(o.vt, p.vt);
      p = { vt, nhin: L(o.nhin, p.nhin), goc: tron(o.goc, p.goc, k), mo: tron(o.mo, p.mo, k), nghieng: tron(o.nghieng, p.nghieng, k), net: undefined };
    }
    // rung tay rất nhẹ + rung khi có va chạm
    const rg = (f, h) => Math.sin(t * f + h) * 0.5 + Math.sin(t * f * 1.7 + h * 2.1) * 0.5;
    let R = 0.004; for (const x of tap.rung || []) { const d = t - x.t; if (d >= 0 && d < 0.6) R += (x.luc ?? 0.05) * Math.exp(-d * 9) * Math.abs(Math.sin(d * 60 + 1)); }
    may.position.set(p.vt[0] + rg(1.9, 1) * R, p.vt[1] + rg(2.3, 4) * R, p.vt[2]);
    X.set(...p.nhin); X.x += rg(1.6, 2) * R; X.y += rg(2.1, 5) * R;
    may.fov = p.goc; may.up.set(Math.sin(p.nghieng), Math.cos(p.nghieng), 0); may.lookAt(X);
    if (p.che) { // vật lướt sát ống kính, kín khung đúng lúc đổi cảnh
      may.updateMatrixWorld(); const z = 0.55, h = 2 * Math.tan(may.fov * Math.PI / 360) * z, w = h * may.aspect, g = p.che.g, [dx, dy] = { trai: [-1, 0], phai: [1, 0], len: [0, 1], xuong: [0, -1] }[g.huong || 'trai'], q = -p.che.x;
      khoi_che.visible = !g.vat_che; khoi_che.material.color.set(g.mau_che ?? 0x23262c); khoi_che.scale.set(dx ? w * 2 : w * 1.5, dy ? h * 2 : h * 1.4, 1);
      for (const o of che.children) if (o !== khoi_che) o.visible = o === g.vat_che; if (g.vat_che && g.vat_che.parent !== che) che.add(g.vat_che);
      che.position.copy(may.position); che.quaternion.copy(may.quaternion); che.translateZ(-z); che.translateX(dx * q * w * 1.6); che.translateY(dy * q * h * 1.6); che.rotateZ(0.12 * q); che.visible = true;
    }
    return { net: p.net ? may.position.distanceTo(v3(p.net)) : may.position.distanceTo(X), mo: p.mo };
  }
  const vut = i => gm[i].vao === 'cat' ? 0 : gm[i].dai_vut ?? DAI[gm[i].vao || 'vut'];
  const tu_k = (g, i, t) => { const a = gm[i].t, b = gm[i + 1]?.t ?? tap.dai, k = kep((t - a) / Math.max(0.01, b - a)); return g.nhip_may ? NHIP[g.nhip_may](k) : k; };

  const dang_vut = t => gm.some((g, i) => i && ['vut', 'lia', 'che'].includes(kieu(i)) && Math.abs(t - g.t) < vut(i) / 2 * 0.8);
  function khung(t, so, fps) {
    // đang chuyển cảnh nhanh thì vẽ dày hơn để vệt nhòe liền, không thành bóng ma
    const mau = dang_vut(t) ? mau_goc * 3 : mau_goc; cuoi.uniforms.n.value = mau;
    let sang_tb = 0; r.setRenderTarget(B); r.setClearColor(0, 1); r.clear();
    for (let i = 0; i < mau; i++) {
      const ts = Math.max(0, t + ((i + 0.5) / mau - 0.5) * 0.62 / fps);
      tap.cap_nhat?.(ts);
      den.forEach(d => d.lech(halton(i + 1, 3), halton(i + 1, 2), (i + 0.5) / mau, ts));
      r.setRenderTarget(A); r.setClearColor(tap.nen ?? 0x0c1016, 1); r.clear(); r.autoClear = false;
      const doi = gm[goc_o(t)].chia, nua = doi ? cao / 2 : cao;
      for (const [phu, y0] of doi ? [[null, nua], [doi, 0]] : [[null, 0]]) {
      may.aspect = rong / nua; may.updateProjectionMatrix();
      const { net, mo } = dat_may(ts, t, phu); if (!phu) sang_tb += SANG / mau;
      may.updateMatrixWorld();
      // ống kính: dời máy trên một đĩa nhỏ, giữ nguyên mặt phẳng nét
      const go = halton(i + 1, 2) * Math.PI * 2, ro = Math.sqrt(halton(i + 1, 3)) * mo * Math.min(net, 6) * 0.5;
      const ox = Math.cos(go) * ro, oy = Math.sin(go) * ro;
      const cao2 = 2 * Math.tan(may.fov * Math.PI / 360) * net, rong2 = cao2 * may.aspect;
      may.setViewOffset(rong, nua, halton(i + 1, 5) - 0.5 - ox / rong2 * rong, halton(i + 1, 7) - 0.5 + oy / cao2 * nua, rong, nua);
      may.matrixWorld.extractBasis(X, Y, Z);
      may.position.addScaledVector(X, ox).addScaledVector(Y, oy);
      A.viewport.set(0, y0, rong, nua); A.scissor.set(0, y0, rong, nua); A.scissorTest = !!doi; r.setRenderTarget(A); r.render(canh, may);
      may.clearViewOffset();
      }
      A.viewport.set(0, 0, rong, cao); A.scissor.set(0, 0, rong, cao); A.scissorTest = false;
      tam.material = cong; r.autoClear = false; r.setRenderTarget(B); r.render(c2, phang); r.autoClear = true;
    }
    cuoi.uniforms.phoi.value = s.phoi_sang * sang_tb * (tap.sang ? tap.sang(t) : 1);
    cuoi.uniforms.hat.value = (so * 7.13) % 61;
    tam.material = cuoi; r.setRenderTarget(null); r.render(c2, phang);
    g2.drawImage(r.domElement, 0, 0);
    if (gm[goc_o(t)].chia) { g2.fillStyle = '#0b0d10'; g2.fillRect(0, cao / 2 - cao * 0.002, rong, cao * 0.004); }
    if (!tap.tat_phu_de) ve_phu_de(g2, rong, cao, t, tu, tap.nhan_manh || {});
    ve_nhan(g2, rong, cao, t, tap.nhan || []);
  }
  window.THONG_TIN = { dai: tap.dai, tieng: tap.tieng || [], nhac: tap.nhac ?? null, goc_may: gm.map(g => ({ t: g.t, vao: g.vao || 'vut', dai_vut: g.vao === 'cat' ? 0 : g.dai_vut ?? DAI[g.vao || 'vut'], tieng_vut: g.tieng_vut, chia: !!g.chia })), nhan: tap.nhan || [], loi_chu: kiem_chu(g2, tu, tap.nhan || [], tap.nhan_manh || {}), tu_cuoi: tu.tu.at(-1)?.b };
  window.ve = (t, so, fps, chat = 0.93) => { khung(t, so, fps); const e = r.getContext().getError(); if (e) throw new Error('WebGL lỗi ' + e); return ra.toDataURL('image/jpeg', chat).slice(23); };
}

const gon = s => s.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, '').replace(/\s+/g, ' ').trim();
// moc('cố lên') = lúc bắt đầu đọc cụm đó; moc('cố lên', 2) = lần thứ hai; moc.het('...') = lúc đọc xong
function tao_moc({ tu, cau }) {
  const w = tu.map(x => gon(x.w));
  const tim = (cum, lan = 1) => {
    const c = gon(cum).split(' ');
    for (let i = 0, n = 0; i <= w.length - c.length; i++) if (c.every((x, j) => w[i + j] === x) && ++n === lan) return [i, i + c.length - 1];
    throw new Error(`Không thấy cụm "${cum}" (lần ${lan}) trong tu.json`);
  };
  const m = (c, l) => tu[tim(c, l)[0]].a;
  m.het = (c, l) => tu[tim(c, l)[1]].b;
  m.cau = i => cau[i];
  m.canh = n => { const c = cau.filter(x => x.canh === n); if (!c.length) throw new Error('Không có cảnh ' + n); return { a: c[0].a, b: c.at(-1).b }; };
  return m;
}
