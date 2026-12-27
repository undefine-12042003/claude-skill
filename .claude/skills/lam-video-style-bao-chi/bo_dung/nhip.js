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
export function ngau(hat) { let s = hat * 2654435761 >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
