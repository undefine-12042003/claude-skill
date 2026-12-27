// Hàm nhịp: mọi chuyển động là hàm của t, không dùng Math.random hay biến nhớ giữa các khung
export const kep = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const tron = (a, b, k) => a + (b - a) * k;
export const doan = (t, a, b) => kep((t - a) / (b - a));
export const em = {
  ra: k => 1 - (1 - kep(k)) ** 3,
  vao: k => kep(k) ** 3,
  hai: k => { k = kep(k); return k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; },
  vut: k => { k = kep(k); return k < 0.5 ? 8 * k ** 4 : 1 - 8 * (1 - k) ** 4; },
  nay: k => { k = kep(k); return k === 0 || k === 1 ? k : 1 + 2 ** (-9 * k) * Math.sin((k * 8 - 0.75) * 2.094); },
};
// Rơi từ độ cao h, chạm đất đúng lúc t0, nảy nhẹ một lần. Trả về độ cao.
export function roi(t, t0, h = 4, g = 60, nay = 0.12) {
  const d = t - t0;
  if (d < 0) return Math.min(h, 0.5 * g * d * d);
  const T = 2 * Math.sqrt(2 * h * nay * nay / g);
  return d < T ? g * d * (T - d) / 2 : 0;
}
// Lún rồi bật sau va chạm ở t0: 0 trước va chạm, đỉnh 1 ngay sau, tắt dần
export const lun = (t, t0, f = 26, tat = 7) => t < t0 ? 0 : Math.exp(-(t - t0) * tat) * Math.cos((t - t0) * f) * Math.min(1, (t - t0) * 40);
/* ---- hành động hay dùng ---- */
// Bật ra tại chỗ: 0 trước t0, vọt quá 1 rồi về 1. Dùng cho scale
export const hien_ra = (t, t0, d = 0.4) => t <= t0 ? 0.0001 : em.nay(doan(t, t0, t0 + d));
// Con dấu / búa: độ cao, 0 đúng lúc t0, giữ một nhịp rồi nhấc lên
export const dap = (t, t0, h = 1.2, giu = 0.14) => t < t0 ? h * (1 - em.vao(doan(t, t0 - 0.16, t0))) : h * em.hai(doan(t, t0 + giu, t0 + giu + 0.3));
// Điểm trên cung ném từ p tới q, đỉnh cao thêm h, k từ 0 đến 1
export const cung = (p, q, h, k) => p.map((x, j) => tron(x, q[j], k) + (j === 1 ? 4 * h * k * (1 - k) : 0));
// Rung lắc tắt dần quanh 0, bắt đầu ở t0: gắn vào rotation
export const lac = (t, t0, luc = 0.15, f = 22, tat = 5) => t < t0 ? 0 : luc * Math.sin((t - t0) * f) * Math.exp(-(t - t0) * tat);
// Số chạy từ x tới y trong khoảng a..b, dừng êm
export const dem = (t, a, b, x, y, buoc = 1) => Math.round(tron(x, y, em.ra(doan(t, a, b))) / buoc) * buoc;
// Mốc của vật thứ i khi cho cả đàn vào lần lượt trong khoảng dai giây, nhanh dần
export const so_le = (i, n, t0, dai) => t0 + dai * (n > 1 ? 1 - (1 - i / (n - 1)) ** 1.6 : 0);
export function ngau(hat) { let s = hat * 2654435761 >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
