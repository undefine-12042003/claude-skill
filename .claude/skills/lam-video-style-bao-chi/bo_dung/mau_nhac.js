// Mẫu nhạc theo loại video. nhac_mau('vach_tran', { mo: 0, giai: 12, lat: 58, ket: 100 }) trả về { bpm, doan, lang }
// Mốc là giây (lấy bằng moc(...)): mo = mở, giai = giải thích, lat = chỗ lật lại, ket = kết luận. Thiếu mốc nào thì bỏ chặng đó.
export const MAU_NHAC = {
  nghich_ly:  { bpm: 88, mo: ['cang', 0.55], giai: ['vui', 0.5], lat: ['tram', 0.35], ket: ['am', 0.6] },
  giai_thich: { bpm: 84, mo: ['bi_an', 0.45], giai: ['am', 0.4], lat: ['cang', 0.5], ket: ['sang', 0.55] },
  ho_so:      { bpm: 92, mo: ['bi_an', 0.6], giai: ['cang', 0.5], lat: ['bi_an', 0.4], ket: ['sang', 0.7] },
  vach_tran:  { bpm: 80, mo: ['bi_an', 0.4], giai: ['bi_an', 0.5], lat: ['cang', 0.62], ket: ['tram', 0.3] },
  lich_su:    { bpm: 76, mo: ['tram', 0.45], giai: ['bi_an', 0.4], lat: ['cang', 0.6], ket: ['tram', 0.5] },
  doi_song:   { bpm: 78, mo: ['tram', 0.4], giai: ['am', 0.35], lat: ['tram', 0.3], ket: ['am', 0.55] },
  gia_dinh:   { bpm: 74, mo: ['am', 0.4], giai: ['am', 0.35], lat: ['tram', 0.3], ket: ['sang', 0.45] },
  ke_chuyen:  { bpm: 80, mo: ['cang', 0.45], giai: ['tram', 0.35], lat: ['tram', 0.25], ket: ['am', 0.6] },
  tin_nong:   { bpm: 100, mo: ['cang', 0.72], giai: ['cang', 0.55], lat: ['bi_an', 0.5], ket: ['cang', 0.65] },
  hai_huoc:   { bpm: 104, mo: ['vui', 0.65], giai: ['vui', 0.55], lat: ['bi_an', 0.4], ket: ['vui', 0.7] },
  dem_buoc:   { bpm: 90, mo: ['cang', 0.55], giai: ['bi_an', 0.45], lat: ['cang', 0.65], ket: ['tram', 0.45] },
};
export function nhac_mau(ten, moc, them = {}) {
  const m = MAU_NHAC[ten]; if (!m) throw new Error(`Không có mẫu nhạc "${ten}". Có: ${Object.keys(MAU_NHAC).join(', ')}`);
  const doan = ['mo', 'giai', 'lat', 'ket'].filter(k => moc[k] !== undefined || k === 'mo').map(k => ({ t: moc[k] ?? 0, kieu: m[k][0], luc: m[k][1] }));
  doan.forEach((d, i) => { if (i && d.t <= doan[i - 1].t) throw new Error(`nhac_mau: mốc phải tăng dần, xem lại mốc thứ ${i + 1}`); });
  return { bpm: m.bpm, doan, ...them };
}
