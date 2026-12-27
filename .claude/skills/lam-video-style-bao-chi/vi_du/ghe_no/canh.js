// Ví dụ trọn một video 28 giây: trường hợp 1 (nghịch lý), bối cảnh ben_song, nhạc nghich_ly.
// Nợ là chiếc ghe, lãi là chỗ rò, trả nợ là tát nước. Số liệu: vay 500 triệu, 10%/năm, 20 năm, trả đều.
export default async ({ THREE, canh, kho: K, moc, em, kep }) => {
  const { doan, roi, lun, dap, cung, lac, hien_ra, so_le } = await import('/m/nhip.js');
  const { nhac_mau } = await import('/m/mau_nhac.js'), { boi_canh } = await import('/m/boi_canh.js');
  const V = K.vl, B = boi_canh('ben_song', { THREE, canh, kho: K }), { ghe, gao } = B.o;

  /* ---- thùng nợ và chỗ rò, nằm trong ghe ---- */
  const go = V.go('#a8713f', [1, 1], 21), thung = K.nhom(K.hop(0.98, 1.16, 0.68, go), ...[-0.42, 0.42].map(x => K.hop(0.09, 1.19, 0.72, V.go('#7a4d2a', [1, 1], 22), { dau: [x, -0.015, 0] })));
  const nhan = K.the({ rong: 0.7, cao: 0.42, nen: '#f0e2c0', ve: (g, w, h) => { K.viet(g, 'NỢ', w / 2, h * 0.3, w * 0.7, h * 0.42, '#b5382c'); K.viet(g, '500 TRIỆU', w / 2, h * 0.74, w * 0.88, h * 0.26, '#2a2018'); } }); nhan.position.set(0, 0.87, 0.368); thung.add(nhan); ghe.add(thung);
  const RO = [0.62, -0.1, 0.12], tia_vl = new THREE.MeshPhysicalMaterial({ color: 0x4fb3bb, roughness: 0.12, transparent: true, opacity: 0.82, envMapIntensity: 0.7 }), tia = K.lam(new THREE.CylinderGeometry(0.02, 0.05, 1, 16).translate(0, 0.5, 0), tia_vl, { do_bong: false }); tia.position.set(...RO); ghe.add(tia);
  const giot = Array.from({ length: 16 }, () => { const o = K.lam(new THREE.SphereGeometry(0.022, 12, 8), tia_vl, { do_bong: false }); ghe.add(o); return o; });
  const nut = K.nhom(K.tru(0.08, 0.13, 0.44, V.go('#d9b27c', [1, 1], 23)), K.tru(0.145, 0.145, 0.07, V.son(0xc23f30), { dau: [0, 0.43, 0] })); ghe.add(nut);
  const van = Array.from({ length: 14 }, () => { const o = K.lam(new THREE.SphereGeometry(0.034, 12, 8), tia_vl, { do_bong: false }); canh.add(o); return o; }); // nước hất ra khỏi gáo

  /* ---- mười gáo trên cầu ván ---- */
  const gao10 = Array.from({ length: 10 }, (_, i) => { const o = K.to({ r: 0.15, vien: 0x7a5334 }), m = new THREE.MeshPhysicalMaterial({ color: 0x4f9aa0, roughness: 0.1, clearcoat: 1 }), n = K.lam(new THREE.CircleGeometry(0.128, 28).rotateX(-Math.PI / 2), m, { do_bong: false }); n.position.y = 0.088; o.add(n); o.n = n; o.position.set(-3.1 + ((i < 8 ? i % 4 : (i % 2) + 1) - 1.5) * 0.31, 0.7, 0.8 + Math.floor(i / 4) * 0.33); canh.add(o); return o; });
  const giay = K.the({ rong: 0.86, cao: 0.6, nen: '#f3e8cd', ve: (g, w, h) => { K.viet(g, 'HỢP ĐỒNG VAY', w / 2, h * 0.16, w * 0.8, h * 0.13, '#2a2018'); g.fillStyle = '#b9ab8c'; for (let i = 0; i < 3; i++) g.fillRect(w * 0.1, h * (0.3 + i * 0.1), w * (0.8 - i * 0.1), h * 0.025); g.fillStyle = '#f2c14e'; g.fillRect(w * 0.06, h * 0.64, w * 0.88, h * 0.2); K.viet(g, 'Phí trả trước hạn: ?', w / 2, h * 0.74, w * 0.8, h * 0.13, '#a02c20'); } }); giay.rotation.set(-Math.PI / 2, 0, 0.1); giay.position.set(-3.1, 0.712, 1.1); canh.add(giay);

  const T = { van: moc('mà nợ'), mon: moc('món nợ') - 0.1, ro: moc('còn lãi') - 0.05, vay: moc('vay 500') - 0.12, roi: moc('triệu'), thang: moc('mỗi tháng') - 0.05, tat: moc('tát ra') - 0.1, tam: moc('hơn tám'), ba: moc('ba năm') - 0.1, minh: moc('theo mình') - 0.1, bit: moc('bịt') - 0.1, nut: moc('trước'), them: moc('trả thêm') - 0.1, phi: moc('nhớ hỏi') - 0.1, ket: moc('ghe của bạn') - 0.25 };
  const LON = [5.1, 1.95, 5.4], VAO = [0.75, 0.0, 0.7];

  return {
    dai: moc.het('ở đâu') + 1.0, nen: B.nen,
    goc_may: [
      { t: 0, vt: LON, nhin: [0.35, 0.55, 0.3], goc: 36, den: { vt: [4.6, 1.75, 5.0] } },
      { t: T.van, vao: 'cat', vt: [2.5, 2.7, 2.6], nhin: [0.65, 0.2, 0.55], goc: 40, den: { vt: [2.2, 2.5, 2.4] }, nhip_may: 'phong' },
      { t: T.mon, vt: [0.9, 1.0, 3.9], nhin: [0.1, 0.55, 0.6], goc: 36, den: { vt: [0.5, 0.95, 3.5] }, nhip_may: 'ham' },
      { t: T.ro, vao: 'lao', vt: [1.75, 1.35, 1.75], nhin: [1.0, 0.1, 0.55], goc: 40, mo: 0.03, den: { vt: [1.6, 1.15, 1.6] } },
      { t: T.vay, vao: 'che', huong: 'trai', mau_che: 0x5d3a24, vt: [2.6, 1.3, 5.4], nhin: [0.2, 0.95, 0.5], goc: 40, den: { vt: [2.3, 1.2, 5.0] } },
      { t: T.thang, vao: 'cat', vt: [1.2, 1.5, 3.4], nhin: [0.2, 0.7, 0.6], goc: 38, den: { vt: [1.5, 1.6, 3.1] } },
      { t: T.tat, vt: [-3.05, 4.35, 2.5], nhin: [-3.1, 0.62, 1.1], goc: 38, den: { vt: [-3.1, 4.1, 2.25] }, nhip_may: 'ham' },
      { t: T.ba, vao: 'cat', vt: [4.4, 0.75, 4.6], nhin: [0.5, 0.6, 0.3], goc: 34, den: { vt: [3.9, 0.7, 4.7] } },
      { t: T.minh, vao: 'toi', vt: [2.9, 2.2, 3.6], nhin: [0.5, 0.3, 0.55], goc: 38, den: { vt: [2.4, 1.95, 3.1] }, nhip_may: 'em' },
      { t: T.bit, vao: 'cat', vt: [1.7, 1.25, 1.75], nhin: [1.0, 0.2, 0.6], goc: 40, mo: 0.026, den: { vt: [1.62, 1.15, 1.65] } },
      { t: T.them, vt: [3.7, 2.7, 3.8], nhin: [0.45, 0.35, 0.5], goc: 38, den: { vt: [3.9, 2.0, 4.4] } },
      { t: T.phi, vao: 'cat', vt: [-2.95, 3.1, 2.7], nhin: [-3.08, 0.72, 1.16], goc: 36, den: { vt: [-3.0, 2.8, 2.45] }, nhip_may: 'ham' },
      { t: T.ket, dai_vut: 0.55, vt: [5.0, 2.0, 5.5], nhin: [0.35, 0.85, 0.3], goc: 37, den: { vt: LON }, nhip_may: 'ham' },
    ],
    nhan_manh: { 'không': 'do', 'chỗ rò': 'do', '500 triệu': 'vang', 'gần 5 triệu': 'vang', 'hơn tám gáo': 'do', 'tiền lãi': 'do', 'liên tục': 'vang', 'trước': 'vang' },
    nhan: [
      { a: 0.25, b: T.mon - 0.1, dong: ['Trả hoài...', { hop: 'sao chưa vơi?', mau: 'do' }] },
      { a: T.vay + 0.2, b: T.tat - 0.15, dong: ['Ví dụ: 10%/năm, trả đều', { hop: '4,83 triệu/tháng', mau: 'vang' }] },
      { a: T.tam, b: T.ba - 0.12, dong: ['Tháng đầu tiên', { hop: '86% là lãi', mau: 'do' }] },
      { a: T.ba + 0.3, b: T.minh - 0.2, dong: ['Sau 3 năm', { hop: 'gốc giảm 5,5%', mau: 'vang' }] },
    ],
    nhac: nhac_mau('nghich_ly', { mo: 0, giai: T.vay, lat: T.minh, ket: T.them }, { lang: [{ a: T.minh - 0.35, b: T.bit, con: 0.15 }] }),
    tieng: [{ t: T.roi, loai: 'roi', am: 1.1 }, { t: T.ro + 0.3, loai: 'giay', am: 0.5, cao: 0.6 }, ...gao10.slice(0, 9).map((_, i) => ({ t: T.tam + i * 0.07, loai: 'bat', am: 0.35, cao: 1 + i * 0.05 })), { t: T.nut, loai: 'dap' }, { t: T.phi + 0.35, loai: 'giay' }, ...[0.55, 1.75].map(t => ({ t, loai: 'giay', am: 0.6, cao: 0.55 }))],
    rung: [{ t: T.roi, luc: 0.05 }, { t: T.nut, luc: 0.03 }],
    cap_nhat(t) {
      B.chay(t);
      const lui = t >= T.vay && t < T.tat, kin = t >= T.nut, cuoi = em.hai(doan(t, T.them, T.phi + 1.2));
      // mức chìm và mức nước trong ghe
      const chat = lui ? em.ra(doan(t, T.roi, T.roi + 0.16)) + 0.35 * lun(t, T.roi, 11, 3.2) : 1;
      ghe.chim(lui ? 0.12 + 0.78 * chat : 0.9 - 0.1 * em.hai(doan(t, T.ba + 0.4, T.ba + 2.2)) * (t >= T.ba) - 0.62 * cuoi); B.chay(t);
      ghe.nuoc(kep(lui ? 0.1 + 0.25 * doan(t, T.thang, T.tat) : 0.66 + 0.05 * Math.sin(t * 5.2) - 0.05 * doan(t, T.ba, T.minh) * (t >= T.ba) - 0.62 * cuoi, 0, 1));
      thung.position.set(-0.42, -0.17 + (lui ? roi(t, T.roi, 2.6, 60, 0.04) : 0), 0); thung.rotation.set(0, 0.04, lui ? lac(t, T.roi, 0.05) : 0.01); thung.visible = !lui || t > T.roi - 0.4;
      // tia rò
      const phun = kin ? 0 : lui ? doan(t, T.thang, T.thang + 0.5) : 1, cao = 0.42 + 0.05 * Math.sin(t * 17) + 0.03 * Math.sin(t * 29); tia.visible = phun > 0.01; tia.scale.set(1, Math.max(0.01, cao * phun), 1);
      giot.forEach((o, i) => { const k = (t * 1.7 + i / 16) % 1, a = i * 2.4; o.visible = phun > 0.5; const p = cung([RO[0], RO[1] + 0.35, RO[2]], [RO[0] + Math.cos(a) * 0.2, RO[1] + 0.1, RO[2] + Math.sin(a) * 0.17], 0.17, k); o.position.set(...p); o.scale.setScalar(0.5 + 0.5 * ((i * 7) % 5) / 5); });
      nut.visible = t > T.bit; nut.position.set(RO[0], RO[1] + 0.03 + dap(t, T.nut, 0.75, 99), RO[2]);
      // gáo tát nước: múc, đưa lên, hất ra mạn ngoài
      const P = 1.2, k = (t / P) % 1, len = em.hai(doan(k, 0.12, 0.45)), hat = em.hai(doan(k, 0.45, 0.62)), ve = em.hai(doan(k, 0.7, 1)), y0 = ghe.position.y;
      const tren_cau = t >= T.tat && t < T.ba; gao.visible = !tren_cau && !(t >= T.minh && t < T.them) && !(t >= T.phi && t < T.ket);
      const x = 1.32, G = [x, y0 + 0.12 + 0.85 * len - 0.85 * ve, 0.62 + 0.62 * hat - 0.62 * ve]; gao.position.set(...G); gao.rotation.set(1.5 * hat - 1.5 * ve, -0.35, 0.12);
      const nghi = (t > T.minh && t < T.them) || t > T.phi || lui && t < T.thang; if (nghi) { gao.position.set(1.36, y0 + 0.5, 0.62); gao.rotation.set(0, 0.5, 0.25); }
      van.forEach((o, i) => { const q = doan(k, 0.5 + i * 0.008, 0.86 + i * 0.008); o.visible = !nghi && !tren_cau && q > 0 && q < 1; o.position.set(...cung([x + 0.02 * (i % 5) - 0.04, y0 + 0.98, 1.3], [x + 0.35 * Math.sin(i * 2.3), 0, 2.0 + 0.5 * ((i * 5) % 7) / 7], 0.22, q)); o.scale.setScalar(0.6 + 0.7 * ((i * 3) % 4) / 4); });
      // mười gáo: chín cái chuyển đỏ (8,6 phần lãi), cái thứ chín đỏ hơn nửa
      gao10.forEach((o, i) => { o.visible = tren_cau; const t0 = T.tam + i * 0.07, r = i < 8 ? doan(t, t0, t0 + 0.12) : i === 8 ? 0.6 * doan(t, t0, t0 + 0.12) : 0; o.n.material.color.setRGB(0.08 + 0.72 * r, 0.32 - 0.27 * r, 0.35 - 0.31 * r); o.scale.setScalar(hien_ra(t, so_le(i, 10, T.tat + 0.1, 0.7), 0.3)); if (i < 9) o.position.y = 0.7 + 0.07 * Math.sin(Math.PI * doan(t, t0, t0 + 0.2)); });
      giay.visible = t >= T.phi - 0.4 && t < T.ket + 0.4;
      // ánh sáng: lặng đi ở "theo mình", ấm lên ở đoạn kết
      const buon = em.hai(doan(t, T.minh - 0.05, T.minh)) * (1 - em.hai(doan(t, T.nut, T.them + 0.6))); B.den.nang.intensity = 620 * (1 - 0.55 * buon + 0.25 * cuoi); B.den.am.intensity = 14 * (1 + 0.8 * cuoi);
    },
  };
};
