#!/usr/bin/env node
// In biến màu của landing.css cho một màu nhấn: node mau.mjs '#4A8FE7'
const accent = process.argv[2];
if (!/^#[0-9a-f]{6}$/i.test(accent ?? '')) { console.error("Cách dùng: node mau.mjs '#RRGGBB'"); process.exit(1); }
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const hex = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const a = rgb(accent), W = [255, 255, 255], B = [0, 0, 0];
// Pha dần với đen hoặc trắng tới khi chữ đạt 4,5:1 trên mọi nền có thể đặt.
const readable = (to, on) => { for (let t = 0; t <= 1; t += .01) { const c = mix(a, to, t); if (on.every(o => contrast(c, o) >= 4.5)) return c; } return to; };
const softL = mix(W, a, .12), softD = mix(B, a, .19);
const show = (name, soft, ac, extra = '') => console.log(`${name} { --ac: ${hex(ac)}; --acs: ${hex(soft)};${extra} }`);
show(':root', softL, readable(B, [W, rgb('#F5F5F7'), softL]), ` --acf: ${accent.toUpperCase()}; --on: ${contrast(W, a) >= 3 ? '#FFFFFF' : '#1C1C1E'};`);
show('html[data-theme="dark"]', softD, readable(W, [B, rgb('#1C1C1E'), softD]));
