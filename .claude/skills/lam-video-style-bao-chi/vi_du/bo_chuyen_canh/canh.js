// Mẫu: đủ 6 kiểu chuyển cảnh và khung chia đôi, mỗi kiểu một câu. Không có giọng, chỉ có nhạc và tiếng động.
// Chép từng đoạn goc_may sang tập của mình; bối cảnh ở đây cố ý đơn giản.
export default async ({ canh, kho: K, moc, em }) => {
  const { doan, dap, lac, so_le } = await import('/m/nhip.js');
  const { nhac_mau } = await import('/m/mau_nhac.js');
  const V = K.vl, them = (...o) => (canh.add(...o), o[0]);

  /* ---- hai góc của cùng một xưởng: bàn cân bên trái (x = 0), bàn giấy bên phải (x = 9) ---- */
  them(K.tam(40, 24, V.gach({ mau: ['#b9a98d', '#4d6a70', '#8f5a41'], lap: [8, 5] }), { quay: [-Math.PI / 2, 0, 0] }));
  them(K.hop(9.5, 6.5, 0.2, V.tuong('#3f6a70', [2, 1.5]), { dau: [0, 0, -2.6], bo: 0.01 }), K.hop(10, 6.5, 0.2, V.tuong('#8a4a3a', [2, 1.5]), { dau: [9.8, 0, -2.6], bo: 0.01 }));
  const go = V.go('#8a5a36', [2, 1], 4), sam = V.go('#4d3323', [2, 1], 6);
  const ban = (x, m) => them(K.nhom(K.hop(4.2, 0.14, 1.9, m, { dau: [0, 1.3, 0] }), ...[[-1.9, -0.75], [1.9, -0.75], [-1.9, 0.75], [1.9, 0.75]].map(([a, b]) => K.hop(0.15, 1.3, 0.15, m, { dau: [a, 0, b] })))).position.set(x, 0, 0);
  ban(0, go); ban(9, sam);
  them(K.hop(3.4, 0.09, 0.5, sam, { dau: [0, 3.9, -2.25] }), K.hop(3.4, 0.09, 0.5, go, { dau: [9, 4.1, -2.25] }));
  [[-1.2, 0.18, 0.5, 0xd29a3a], [-0.7, 0.14, 0.36, 0xb5493c], [0.5, 0.2, 0.58, 0xd8cdb4], [1.1, 0.15, 0.42, 0x6a9a7c]].forEach(([x, b, h, m], i) => them(K.tru(b, b, h, V.nhua(m), { dau: [x, 3.99, -2.25] }), K.tru(b, b, h * 0.8, V.nhua(m), { dau: [9.9 - i * 0.5, 4.19, -2.25] })));

  K.vom({ mau: 0xa9c0dc, cuong: 0.85, tam: [4.5, 1, 0], pham_vi: 11, huong: [0.1, 1, 0.8] });
  const den_a = K.den_chinh({ mau: 0xffcb94, cuong: 170, vt: [1.2, 6, 3], nham: [0, 1.4, 0], goc: 0.62, vien: 0.8 }), den_b = K.den_chinh({ mau: 0xffe2bd, cuong: 170, vt: [7.6, 6, 3], nham: [9, 1.4, 0], goc: 0.62, vien: 0.8 });
  K.den_phu({ mau: 0xffa45e, cuong: 6, vt: [-2.4, 3.2, -1.2] }); K.den_phu({ mau: 0xff9a5a, cuong: 6, vt: [11.4, 3.4, -1.2] });

  /* ---- đạo cụ ---- */
  const can = them(K.can_dia({})); can.position.set(0, 1.44, 0);
  const xu = V.kim_loai(0xd8a53e, 0.28), dong = i => K.tru(0.15, 0.15, 0.045, i % 3 ? xu : V.kim_loai(0xc08c2f, 0.3));
  const it = K.chong({ tao: dong, n: 3, day: 0.048, lech: 0.012 }), nhieu = K.chong({ tao: dong, n: 12, day: 0.048, lech: 0.02, hat: 9 }); can.trai.add(it); can.phai.add(nhieu); it.den(3);
  const bien = them(K.bien_lat({ truoc: 'TƯỞNG RẺ', sau: 'HÓA RA ĐẮT', rong: 1.7, cao: 0.62 })); bien.position.set(9, 2.55, -0.55);
  them(K.hop(0.07, 0.95, 0.07, sam, { dau: [8.3, 1.4, -0.62] }), K.hop(0.07, 0.95, 0.07, sam, { dau: [9.7, 1.4, -0.62] }));
  const giay = them(K.the({ rong: 1.05, cao: 0.74, nen: '#eee3c9', ve: (g, w, h) => { K.viet(g, 'HÓA ĐƠN', w / 2, h * 0.2, w * 0.8, h * 0.2, '#2a2018'); g.fillStyle = '#b8a888'; for (let i = 0; i < 4; i++) g.fillRect(w * 0.1, h * (0.4 + i * 0.13), w * (0.5 - (i % 2) * 0.12), h * 0.03); } })); giay.rotation.x = -Math.PI / 2; giay.position.set(9, 1.45, 0.42);
  const vet = them(K.tam(0.6, 0.3, V.anh(K.anh(512, 256, (g, w, h) => { g.strokeStyle = g.fillStyle = '#c0301f'; g.lineWidth = 16; g.strokeRect(14, 14, w - 28, h - 28); K.viet(g, 'ĐÃ TRẢ', w / 2, h / 2, w * 0.8, h * 0.5, '#c0301f'); }), { transparent: true }), { do_bong: false })); vet.rotation.set(-Math.PI / 2, 0, 0.16); vet.position.set(9.2, 1.462, 0.58);
  const dau = them(K.con_dau({}));

  const T = [0, 1, 2, 3, 4, 5, 6, 7].map(i => moc.canh(i + 1).a - 0.12), DAU = moc('đổi chuyện'), LAT = moc('chỗ lật');
  const NGHIENG = t => -0.55 * em.hai(doan(t, -0.6, 0.35)) + 1.5 * em.hai(doan(t, 0.5, 1.5)) + lac(t, 1.5, 0.35, 9, 2.6);

  return {
    dai: 17.8, nen: 0x10161b,
    goc_may: [
      { t: 0, vt: [0.5, 2.7, 5.2], nhin: [0, 2.35, 0], goc: 40, den: { vt: [0.2, 2.6, 4.7], nhin: [0, 2.3, 0] }, nhip_may: 'ham' },
      { t: T[1], vt: [-2.2, 3.5, 4.2], nhin: [0.1, 2.3, 0], goc: 40, den: { vt: [-1.6, 3.2, 4.2] } },                                           // vút (mặc định): cùng một thế giới
      { t: T[2], vao: 'lao', vt: [0.95, 2.35, 2.1], nhin: [0.72, 2.0, 0], goc: 36, mo: 0.03, den: { vt: [0.75, 2.2, 1.9] } },                      // lao: vào chi tiết
      { t: T[3], vao: 'lia', huong: 'phai', vt: [8.2, 2.5, 4.6], nhin: [9, 2.2, 0], goc: 40, den: { vt: [8.7, 2.5, 4.3] } },                       // lia: sang nơi khác
      { t: T[4], vao: 'che', huong: 'trai', mau_che: 0x7a2f25, vt: [9.8, 3.1, 2.2], nhin: [9.05, 1.5, 0.4], goc: 38, mo: 0.02, den: { vt: [9.5, 2.9, 2.0] } }, // che: đổi sang ý khác
      { t: T[5], vao: 'toi', vt: [9, 2.3, 4.3], nhin: [9, 2.45, -0.5], goc: 36, den: { vt: [9, 2.45, 3.7] }, nhip_may: 'phong' },                  // tối: để dành chỗ lật
      { t: T[6], vao: 'cat', vt: [0, 2.6, 4.0], nhin: [0, 2.3, 0], goc: 38, den: { vt: [0.3, 2.6, 3.8] },
        chia: { vt: [9, 2.5, 2.9], nhin: [9, 2.3, -0.4], goc: 38, den: { vt: [8.8, 2.5, 2.7] } } },                                             // chia đôi: so sánh
      { t: T[7], vao: 'cat', vt: [8.2, 1.75, 3.7], nhin: [9, 2.45, -0.5], goc: 44, mo: 0.02, den: { vt: [8.6, 1.8, 3.4] }, nhip_may: 'ham' },          // cắt thẳng: chốt
    ],
    nhan_manh: { 'vút': 'vang', 'lao': 'vang', 'lia': 'vang', 'che': 'vang', 'tắt đèn': 'vang', 'chia đôi': 'vang', 'cắt thẳng': 'vang' },
    nhac: nhac_mau('nghich_ly', { mo: 0, giai: T[2], lat: T[5], ket: T[6] }, { lang: [{ a: T[5] - 0.1, b: LAT, con: 0.1 }] }),
    tieng: [...[0, 3, 6, 9].map(i => ({ t: so_le(i, 12, 0.35, 0.9) + 0.1, loai: 'xu', am: 0.6, cao: 1 + i * 0.02 })), { t: 1.5, loai: 'ket', am: 0.6 }, { t: DAU, loai: 'dap' }, { t: LAT, loai: 'lat' }, { t: LAT + 0.32, loai: 'go' }],
    rung: [{ t: DAU, luc: 0.035 }],
    cap_nhat(t) {
      can.nghieng(Math.max(-1, Math.min(1.05, NGHIENG(t))));
      let n = 0; for (let i = 0; i < 12; i++) n += doan(t, so_le(i, 12, 0.35, 0.9) - 0.05, so_le(i, 12, 0.35, 0.9) + 0.12); nhieu.den(n);
      bien.lat(em.hai(doan(t, LAT, LAT + 0.36))); bien.rotation.x = lac(t, LAT + 0.36, 0.12);
      const h = dap(t, DAU, 1.1); dau.position.set(9.2, 1.465 + h, 0.58); dau.visible = t > T[4] && t < T[5]; vet.visible = t >= DAU;
    },
  };
};
