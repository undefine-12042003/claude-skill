// Ví dụ: 14,8 giây đầu của tập "Cố lên". Vật chính là chiếc ghế đẩu, sức nặng là những bao tải.
export default async ({ THREE, canh, kho: K, moc, em, kep }) => {
  const { roi, lun, doan } = await import('/m/nhip.js');
  const V = K.vl, them = (...o) => (canh.add(...o), o[0]);

  /* ---- bối cảnh: gian bếp ban đêm, mở phía trước, không có trần ---- */
  them(K.tam(24, 24, V.gach({ lap: [5, 5] }), { quay: [-Math.PI / 2, 0, 0] }));
  const tuong = V.tuong('#4f7872', [3, 1.5]), men = V.gach({ mau: ['#e9e2d0'], tron_mau: true, o: 6, lap: [4, 1], bong: 0.22 });
  them(K.hop(16, 7, 0.2, tuong, { dau: [0, 0, -3.6], bo: 0.01 }));
  them(K.hop(0.2, 7, 12, tuong, { dau: [-6.2, 0, 2], bo: 0.01 }));
  them(K.hop(16, 0.28, 0.06, V.go('#3d2a1d', [6, 1]), { dau: [0, 0, -3.47] }));
  // kệ bếp + bồn rửa bên phải
  const go = V.go('#7b4c2c', [2, 1], 4), da = V.son(0xd9d3c6, 0.25), inox = V.kim_loai();
  them(K.hop(5.4, 1.62, 1.5, go, { dau: [4.1, 0, -2.75] }));
  for (let i = 0; i < 4; i++) them(K.hop(1.2, 1.25, 0.05, go, { dau: [2.12 + i * 1.32, 0.22, -1.98] }), K.hop(0.34, 0.035, 0.05, inox, { dau: [2.12 + i * 1.32, 1.3, -1.93] }));
  them(K.hop(1.55, 0.1, 1.6, da, { dau: [2.15, 1.62, -2.72] }), K.hop(1.9, 0.1, 1.6, da, { dau: [5.9, 1.62, -2.72] }), K.hop(2.1, 0.1, 0.2, da, { dau: [3.95, 1.62, -3.42] }), K.hop(2.1, 0.1, 0.2, da, { dau: [3.95, 1.62, -2.02] }));
  them(K.hop(5.6, 1.5, 0.05, men, { dau: [4.1, 1.72, -3.48], bo: 0.01 }));
  for (const [w, d, x, z] of [[2.0, 0.05, 3.95, -3.3], [2.0, 0.05, 3.95, -2.14], [0.05, 1.16, 2.95, -2.72], [0.05, 1.16, 4.95, -2.72]]) them(K.hop(w, 0.42, d, inox, { dau: [x, 1.32, z] }));
  them(K.hop(2, 0.04, 1.2, inox, { dau: [3.95, 1.3, -2.72] }));
  them(K.ong([[3.95, 1.7, -3.36], [3.95, 2.75, -3.36], [3.95, 3.0, -3.1], [3.95, 2.92, -2.8], [3.95, 2.7, -2.76]], 0.045, inox));
  // cửa sổ đêm
  them(K.hop(2.5, 1.9, 0.08, V.sang(0x27466b, 0.55), { dau: [4.1, 3.75, -3.5], do_bong: false }), K.hop(2.7, 0.1, 0.18, go, { dau: [4.1, 3.66, -3.45] }), K.hop(2.7, 0.1, 0.18, go, { dau: [4.1, 5.62, -3.45] }));
  for (const x of [2.8, 4.1, 5.4]) them(K.hop(0.1, 2, 0.18, go, { dau: [x, 3.7, -3.45] }));

  // kệ treo và đồ lặt vặt để tường không trống
  them(K.hop(2.4, 0.08, 0.5, go, { dau: [-4.2, 2.6, -3.2] }), K.hop(2.4, 0.08, 0.5, go, { dau: [-4.2, 3.7, -3.2] }));
  [[-5.1, 0.17, 0.46, 0xd8a33c], [-4.7, 0.14, 0.36, 0xb5493c], [-4.3, 0.17, 0.52, 0x466f8f], [-3.4, 0.13, 0.4, 0xe2d8c2]].forEach(([x, b, h, m]) => them(K.tru(b, b, h, V.nhua(m), { dau: [x, 2.68, -3.2] }), K.tru(b * 1.05, b * 1.05, 0.07, inox, { dau: [x, 2.68 + h, -3.2] })));
  for (let i = 0; i < 4; i++) { const d = them(K.to({})); d.position.set(-4.7, 3.78 + i * 0.09, -3.2); const e = them(K.to({ vien: 0xb5493c })); e.position.set(-3.8, 3.78 + i * 0.09, -3.2); }

  /* ---- đèn ---- */
  K.vom({ mau: 0x9fbbe0, cuong: 0.75, tam: [0, 1, -1], pham_vi: 8, huong: [0.15, 1, 0.75] });
  K.den_chinh({ mau: 0xffc88e, cuong: 190, vt: [0.7, 5.6, 1.5], nham: [0, 0.6, 0], goc: 0.72, vien: 0.8, ban_kinh: 0.3 });
  K.den_phu({ mau: 0xffb878, cuong: 9, vt: [4, 3.7, -1.5] });
  K.den_phu({ mau: 0xffa45e, cuong: 7, vt: [-2.6, 4.2, -1.6] });
  const den = them(K.den_tha({})); den.position.set(0.1, 4.6, -1.5);

  /* ---- nhân vật ---- */
  const thao = them(K.ghe_dau({ mau: 0x2e8a84 }));
  const ten = K.the({ rong: 0.36, cao: 0.22, dong: ['THẢO'], nen: '#efe0bd' }); thao.add(ten);
  const NGHE = moc('mười một giờ') - 0.35; // hết đoạn mở, dọn chữ khối đi

  // chữ CỐ LÊN rơi xuống, có mặt ngay ở khung hình đầu
  const chu = [them(K.chu('CỐ', { cao: 0.52, mau: 0xe5483a })), them(K.chu('LÊN!', { cao: 0.52, mau: 0xe5483a }))];
  const T1 = 0.2, T2 = moc('mệt thêm');
  const chu2 = them(K.chu('CỐ LÊN!', { cao: 0.36, mau: 0xf0a92e }));

  // ba bao việc trong ngày
  const T = [moc('đi làm'), moc('vào viện'), moc('tối về')];
  const bao = ['ĐI LÀM', 'VÀO VIỆN', 'VIỆC NHÀ'].map((s, i) => them(K.bao_tai({ nhan: s, hat: i + 2, rong: 1.3 - i * 0.08, cao: 0.56, mau: ['#b9945f', '#a98a63', '#c2a06c'][i] })));

  const gio = them(K.dong_ho({})); gio.position.set(-2.3, 3.6, -3.42);
  const lich = them(K.lich({ tuan: 4, rong: 1.35 })); lich.position.set(-0.5, 3.35, -3.44);

  // chồng chén trong bồn
  const chong = [];
  [[3.45, -2.85, 9], [4.05, -2.6, 13], [4.55, -2.9, 7]].forEach(([x, z, n], c) => { for (let i = 0; i < n; i++) { const o = them(i % 4 === 3 ? K.dia({ r: 0.33 }) : K.to({ vien: [0x3f6ea3, 0xb5493c, 0x3d8a62][(i + c) % 3] })); chong.push({ o, x, z, i, n }); } });
  const T3 = moc('còn một bồn chén') - 0.15;

  const nhin_tren = [0, 1.9, 0];
  return {
    dai: 14.8,
    nen: 0x0d141c,
    goc_may: [
      { t: 0, vt: [1.5, 0.75, 4.9], nhin: [0, 1.35, 0], goc: 41, den: { vt: [0.95, 0.7, 4.3] } },
      { t: moc('mà đôi khi') - 0.1, vt: [-1.15, 0.42, 1.75], nhin: [0.12, 0.72, 0], goc: 36, nghieng: -0.1, den: { vt: [-1.0, 0.45, 1.55] } },
      { t: moc('làm người ta') + 0.1, vt: [0.75, 0.3, 4.5], nhin: [0, 1.5, 0], goc: 48, nghieng: 0.06, den: { vt: [0.45, 0.25, 4.15] } },
      { t: moc('đó là câu') - 0.15, vt: [-0.9, 2.2, 5.7], nhin: [0, 1.25, 0], goc: 41, den: { vt: [-0.3, 1.9, 5.0] } },
      { t: moc('mười một giờ') + 0.05, vt: [-1.7, 3.35, -0.5], nhin: [-2.3, 3.5, -3.42], goc: 40, qua: [-2.4, 3.2, 2], den: { vt: [-2.1, 3.5, -0.9] } },
      { t: moc('thảo ngồi') + 0.05, vt: [2.4, 2.4, 5.8], nhin: [0.05, 1.45, -0.6], goc: 46, den: { vt: [1.7, 1.95, 4.9] } },
      { t: moc('ba cô nằm viện'), vt: [-0.1, 3.0, -0.1], nhin: [-0.5, 3.36, -3.4], goc: 43, den: { vt: [-0.45, 3.1, -0.4] } },
      { t: moc('sáng đi làm') - 0.05, vt: [-1.7, 1.35, 3.9], nhin: [0, 1.55, 0], goc: 42, den: { vt: [-1.0, 1.15, 3.9], nhin: nhin_tren } },
      { t: moc('còn một bồn chén') - 0.05, vt: [4.9, 2.5, 0.5], nhin: [4.0, 2.35, -2.7], goc: 50, qua: [2.5, 2.4, 2.5], den: { vt: [4.4, 2.2, 0.15] } },
    ],
    rung: [{ t: T1, luc: 0.07 }, { t: T2, luc: 0.09 }, ...T.map(t => ({ t, luc: 0.05 }))],
    nhan_manh: { 'mệt thêm': 'do', 'cố lên': 'vang', 'mười một giờ': 'vang', 'ba tuần': 'vang', 'một bồn chén': 'do' },
    nhan: [
      { a: moc('làm người ta') + 0.1, b: moc('đó là câu') - 0.12, dong: ['Cố lên...', { hop: 'mà mệt thêm?', mau: 'do' }] },
      { a: moc('thảo ngồi'), b: moc('ba cô nằm viện') - 0.1, dong: ['Câu chuyện minh họa'], nho: true, y: 0.065 },
      { a: moc('đã ba tuần') - 0.25, b: moc('sáng đi làm') + 0.12, dong: [{ hop: '21 ngày', mau: 'vang' }] },
    ],
    // nhạc lặng lúc mở, dày lên khi việc chồng việc
    nhac: { bpm: 84, doan: [{ t: 0, kieu: 'cang', luc: 0.55 }, { t: NGHE, kieu: 'tram', luc: 0.35 }, { t: T[0], kieu: 'tram', luc: 0.65 }] },
    tieng: [
      { t: T1, loai: 'roi' }, { t: T1 + 0.03, loai: 'go', am: 0.7 }, { t: moc('đôi khi'), loai: 'ket' },
      { t: T2, loai: 'roi', am: 1.1, cao: 0.85 }, { t: moc('mười một giờ') + 0.2, loai: 'tach' }, { t: moc('mười một giờ') + 0.7, loai: 'tach', cao: 0.9 },
      { t: moc('ba tuần') - 0.5, loai: 'giay' }, { t: moc('ba tuần') - 0.2, loai: 'giay', cao: 1.1 }, { t: moc('ba tuần') + 0.1, loai: 'giay', cao: 0.95 },
      ...T.map((t, i) => ({ t, loai: 'roi', am: 0.8, cao: 1.1 - i * 0.1 })), ...[0, 1, 2, 3, 4].map(i => ({ t: T3 + 0.12 + i * 0.13, loai: 'sanh', am: 0.7, cao: 1 + (i % 3) * 0.12 })),
    ],
    cap_nhat(t) {
      const dau = t < NGHE;
      // độ oằn của ghế = tổng sức nặng + dư chấn
      let k = dau ? 0.4 * doan(t, T1, T1 + 0.07) + 0.16 * lun(t, T1) + 0.4 * doan(t, T2, T2 + 0.07) + 0.18 * lun(t, T2)
        : T.reduce((s, x) => s + 0.29 * doan(t, x, x + 0.07) + 0.15 * lun(t, x), 0.04);
      thao.dat(kep(k, 0, 1.1)); ten.position.set(0, thao.mat - 0.24, 0.47); ten.rotation.z = 0.05 * Math.sin(t * 2.2) + 0.2 * k;
      chu.forEach(o => o.visible = dau); chu2.visible = dau;
      const m = thao.mat;
      chu[1].position.set(0, m + roi(t, T1, 0.3, 60, 0.05), 0); chu[1].rotation.z = -0.04;
      chu[0].position.set(-0.08, m + 0.57 + roi(t, T1 + 0.05, 0.42, 60, 0.05), 0); chu[0].rotation.z = 0.07;
      chu2.position.set(0.05, m + 1.3 + roi(t, T2, 3.5, 70, 0.05), 0.02); chu2.rotation.z = -0.1 * doan(t, T2, T2 + 0.1);
      let y = m;
      bao.forEach((b, i) => { b.visible = !dau && t > T[i] - 0.45; const n = lun(t, T[i], 30, 9); b.position.set([0, 0.07, -0.05][i], y + roi(t, T[i], 4, 60, 0.04), 0); b.rotation.set(0, [0.06, -0.1, 0.12][i], [0, 0.05, -0.05][i]); b.scale.set(1 + 0.1 * n, 1 - 0.18 * n, 1 + 0.1 * n); y += b.cao * 0.93 * (1 - 0.18 * n); });
      gio.dat(11 - 0.004 + 0.012 * doan(t, moc('mười một giờ') - 0.2, 7.6));
      lich.gach(21 * em.hai(doan(t, moc('ba cô nằm viện') + 0.15, moc.het('ba tuần') + 0.15)));
      chong.forEach(({ o, x, z, i, n }) => { const t0 = T3 + i * 0.055, l = 0.06 * i * Math.sin(i * 0.5 + n) * 0.35; o.position.set(x + l, 1.35 + i * 0.105 + roi(t, t0, 1.6, 50, 0.03), z + l * 0.5); o.rotation.set(0.05 * Math.sin(i * 2.1), i, 0.06 * Math.cos(i * 1.7)); o.visible = t > t0 - 0.3; });
    },
  };
};
