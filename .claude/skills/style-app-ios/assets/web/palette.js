// Tính mọi sắc độ từ một màu chủ đạo. Cùng công thức với flutter/palette.dart.
// Trình duyệt: applyPalette(mode, '#E8638C') gán biến CSS lên <html>. mode: light | dark | system.
const palette = (() => {
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const hex = c => '#' + c.map(v => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('').toUpperCase();
  const lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const toHsl = ([r, g, b]) => { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, l = (M + m) / 2; let h = 0; if (d) h = M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l]; };
  const fromHsl = ([h, s, l]) => { l = Math.min(1, Math.max(0, l)); const f = n => { const k = (n + h / 30) % 12; return 255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))); }; return [f(0), f(8), f(4)]; };
  const W = [255, 255, 255], B = [0, 0, 0];
  const alpha = (c, t) => `rgba(${c.map(Math.round)},${t})`;

  return (mode, accent) => {
    const dark = mode === 'dark', a = rgb(accent), base = dark ? [12, 10, 12] : W, far = dark ? W : B;
    const blend = (t, on = base) => mix(on, a, t);
    const bg = blend(dark ? .05 : .06), bgEnd = blend(dark ? .17 : .16), soft = dark ? blend(.22, [23, 20, 23]) : blend(.14);
    const lightText = contrast(W, a) >= 3, [h, s, l] = toHsl(a);
    // Pha dần với đen hoặc trắng cho tới khi chữ màu nhấn đủ 4,5:1.
    let text = far;
    for (let t = 0; t < 1; t += .02) {
      const c = mix(fromHsl([h, s, l + ((dark ? 1 : 0) - l) * t]), mix(a, far, t), .5);
      if ([soft, bgEnd].every(o => contrast(c, o) >= 4.5)) { text = c; break; }
    }
    return {
      bg: hex(bg), 'bg-end': hex(bgEnd), wave: alpha(a, dark ? .06 : .05),
      card: alpha(W, dark ? .08 : .78), surface: dark ? alpha(W, .09) : hex(blend(.08)), sheet: hex(dark ? mix(bg, W, .06) : bg),
      text: dark ? '#F6F2F5' : '#2B2029', text2: dark ? '#A69FA6' : '#5F5760', text3: dark ? '#6A646B' : '#ACA3AB',
      accent, 'accent-end': hex(fromHsl([h, s, l + (lightText ? -.06 : .06)])), 'accent-text': hex(text), 'on-accent': lightText ? '#FFFFFF' : '#1C1C1E',
      'accent-soft': hex(soft), 'accent-soft-end': hex(mix(soft, a, dark ? .1 : .12)), 'accent-tint': alpha(a, dark ? .22 : .14),
      good: dark ? '#5CC98F' : '#1F7853', danger: dark ? '#FF7A71' : '#C9372F', warn: dark ? '#F2B84B' : '#9A6200',
      off: dark ? '#3D383D' : '#E2DAE0', tint: dark ? '22%' : '14%',
    };
  };
})();

function applyPalette(mode, accent) {
  const real = mode === 'system' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : mode;
  const root = document.documentElement, p = palette(real, accent);
  for (const [k, v] of Object.entries(p)) root.style.setProperty('--' + k, v);
  root.style.colorScheme = real;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', p.bg);
}

if (typeof module !== 'undefined') module.exports = palette;
