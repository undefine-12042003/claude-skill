// Thư viện hình phẳng tự vẽ (không dính bản quyền). Mỗi hàm trả về {vb:[w,h], svg:'...'}.
// Thêm hình mới: thêm một hàm vào ART. Dùng path/rect/circle/ellipse/line có fill hoặc stroke; tránh clipPath/filter vì nét phác không đọc được.
const C = { navy:'#1f3a5f', blue:'#4a90e2', sky:'#cfe3fb', yellow:'#f7b52c', orange:'#ee7d31', red:'#d9434e', green:'#3fa37c', teal:'#2f8f9d', purple:'#6a5acd', grey:'#9aa5b1', light:'#e8edf3', dark:'#2b2f38', wood:'#b97a4b', white:'#ffffff' };
const pick = c => C[c] || c;
const P = (d, fill, x='') => `<path d="${d}" fill="${pick(fill)}" ${x}/>`;
const S = (d, stroke, w, x='') => `<path d="${d}" fill="none" stroke="${pick(stroke)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const R = (x, y, w, h, r, fill, e='') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${pick(fill)}" ${e}/>`;
const O = (x, y, r, fill, e='') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${pick(fill)}" ${e}/>`;
const E = (x, y, a, b, fill, e='') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${pick(fill)}" ${e}/>`;

const ARMS = { // [khuỷu, bàn tay] trái | phải
  idle:[[[108,325],[122,408]],[[292,325],[278,408]]], point:[[[108,325],[122,408]],[[330,285],[368,205]]],
  wave:[[[108,325],[122,408]],[[335,270],[330,160]]], wow:[[[84,300],[128,178]],[[316,300],[272,178]]],
  think:[[[112,335],[215,345]],[[300,340],[226,206]]], sad:[[[112,335],[140,420]],[[288,335],[260,420]]],
  cheer:[[[72,215],[88,95]],[[328,215],[312,95]]], cross:[[[112,335],[262,262]],[[288,335],[138,262]]],
  shrug:[[[92,315],[42,262]],[[308,315],[358,262]]], hold:[[[110,335],[165,362]],[[290,335],[235,362]]] };
const MOOD = { idle:'happy', point:'happy', wave:'happy', wow:'wow', think:'neutral', sad:'sad', cheer:'open', cross:'neutral', shrug:'worry', hold:'happy' };

function person(o = {}) {
  const pose = ARMS[o.pose] ? o.pose : 'idle', mood = o.mood || MOOD[pose];
  const skin = pick(o.skin || '#f6c7a1'), shade = pick(o.shade || '#e5a67c'), hair = pick(o.hairColor || '#3a2a25'), shirt = pick(o.shirt || 'yellow'), pants = pick(o.pants || 'navy');
  const style = o.hair || 'short', half = !!o.half; let s = '';
  if (style === 'long') s += P('M128 120 C120 40 280 40 272 120 L286 232 Q200 262 114 232 Z', hair);
  if (style === 'bun') s += O(200, 42, 27, hair);
  if (!half) s += S('M172 400 L168 570', pants, 50) + S('M228 400 L232 570', pants, 50) + P('M140 578 h54 v24 h-72 q0 -20 18 -24Z', 'dark') + P('M206 578 h54 q18 4 18 24 h-72Z', 'dark');
  s += R(180, 165, 40, 52, 14, shade);
  s += P(`M146 212 Q200 238 254 212 Q286 218 284 258 L272 ${half ? 440 : 425} H128 L116 258 Q114 218 146 212Z`, shirt);
  s += P('M172 208 Q200 246 228 208 L220 200 H180Z', skin);
  s += O(136, 124, 12, shade) + O(264, 124, 12, shade) + P('M138 112 C138 48 262 48 262 112 C262 168 232 192 200 192 C168 192 138 168 138 112Z', skin);
  // tóc
  if (style === 'curly') s += [[146,84],[160,60],[186,48],[214,47],[240,60],[255,85]].map(([x, y]) => O(x, y, 24, hair)).join('');
  else if (style === 'long' || style === 'bun') s += P('M134 122 C126 44 274 44 266 122 C258 92 236 82 214 78 C190 98 156 98 134 122Z', hair);
  else if (style !== 'bald') s += P('M134 112 C124 52 176 34 212 42 C256 38 276 74 266 114 C260 100 256 92 246 86 C214 96 180 92 158 80 C146 88 138 98 134 112Z', hair);
  // mặt
  const eye = mood === 'wow' ? 8 : 6, by = { wow:-10, worry:-4 }[mood] || 0;
  s += O(176, 122, eye, 'dark') + O(224, 122, eye, 'dark');
  const tilt = mood === 'sad' || mood === 'worry' ? 6 : 0;
  s += S(`M164 ${104 + by + tilt} Q175 ${97 + by} 187 ${103 + by - tilt}`, hair, 5) + S(`M213 ${103 + by - tilt} Q225 ${97 + by} 236 ${104 + by + tilt}`, hair, 5);
  s += S('M200 128 q-7 14 3 15', shade, 4);
  s += { happy:S('M180 158 Q200 175 220 158', '#a8483f', 5), open:P('M178 154 H222 Q218 180 200 180 Q182 180 178 154Z', '#a8483f'), wow:E(200, 164, 11, 15, '#a8483f'), sad:S('M183 168 Q200 154 217 168', '#a8483f', 5), worry:S('M184 164 q8 -7 16 0 t16 0', '#a8483f', 5), neutral:S('M186 162 H214', '#a8483f', 5) }[mood] || '';
  if (o.glasses) s += `<circle cx="176" cy="122" r="17" fill="none" stroke="#2b2f38" stroke-width="5"/><circle cx="224" cy="122" r="17" fill="none" stroke="#2b2f38" stroke-width="5"/>` + S('M193 120 H207', 'dark', 5);
  // tay
  ARMS[pose].forEach(([e, h], i) => { const sh = i ? [262, 242] : [138, 242];
    const m = [e[0] + (h[0] - e[0]) * .55, e[1] + (h[1] - e[1]) * .55];
    s += S(`M${m} L${h}`, skin, 25) + S(`M${sh} Q${e} ${m}`, shirt, 40) + S(`M${sh} Q${e} ${m}`, 'rgba(0,0,0,.09)', 40) + O(h[0], h[1], 18, skin);
    if (pose === 'point' && i) s += S(`M${h} L${h[0] + 14} ${h[1] - 34}`, skin, 11); });
  return { vb: half ? [400, 440] : [400, 610], svg: s };
}

export const ART = {
  person,
  blob: (o = {}) => ({ vb:[600, 460], svg:P('M72 120 C130 10 260 60 350 28 C480 -10 600 110 572 250 C550 380 440 450 300 432 C170 450 60 410 30 300 C10 230 36 180 72 120Z', o.color || 'sky') }),
  bulb: (o = {}) => ({ vb:[200, 280], svg:P('M100 50 C52 50 26 86 26 122 C26 160 62 178 68 208 H132 C138 178 174 160 174 122 C174 86 148 50 100 50Z', o.color || 'yellow') + S('M82 208 L74 138 L100 156 L126 138 L118 208', 'white', 6) + R(68, 212, 64, 14, 7, 'grey') + R(72, 230, 56, 14, 7, 'grey') + R(82, 248, 36, 14, 7, 'dark') + S('M100 30 V8 M36 56 L20 40 M164 56 L180 40', 'orange', 8) }),
  laptop: (o = {}) => ({ vb:[320, 220], svg:R(46, 12, 228, 158, 12, 'navy') + R(58, 24, 204, 132, 5, o.color || 'sky') + R(78, 44, 84, 12, 6, 'blue') + R(78, 68, 130, 9, 4, 'white') + R(78, 86, 110, 9, 4, 'white') + O(222, 118, 20, 'yellow') + P('M14 174 H306 L294 198 Q292 204 284 204 H36 Q28 204 26 198Z', 'grey') + R(130, 174, 60, 8, 4, 'light') }),
  phone: (o = {}) => ({ vb:[180, 330], svg:R(10, 10, 160, 310, 24, 'dark') + R(22, 34, 136, 256, 8, o.color || 'sky') + R(38, 56, 104, 74, 10, 'white') + P('M78 76 L108 93 L78 110Z', 'red') + R(38, 148, 104, 12, 6, 'blue') + R(38, 172, 76, 12, 6, 'white') + R(38, 196, 90, 12, 6, 'white') + O(90, 305, 8, 'grey') }),
  desk: (o = {}) => ({ vb:[700, 210], svg:R(10, 10, 680, 30, 8, 'light') + R(34, 40, 632, 160, 4, o.color || 'blue') + P('M34 40 H420 L300 200 H34Z', 'rgba(255,255,255,.14)') + R(500, 74, 130, 44, 6, 'sky') + O(565, 96, 7, 'navy') }),
  plant: (o = {}) => ({ vb:[180, 300], svg:P('M90 205 C20 190 10 110 24 70 C70 100 92 150 90 205Z', 'teal') + P('M90 205 C160 190 172 110 156 70 C112 100 88 150 90 205Z', 'green') + P('M90 205 C52 130 66 50 90 14 C114 50 128 130 90 205Z', '#58c0a0') + S('M90 205 V60', 'teal', 4) + P('M42 200 H138 L126 288 H54Z', o.color || 'orange') + R(36, 194, 108, 20, 6, 'red') }),
  sofa: (o = {}) => { const c = o.color || 'blue'; return { vb:[460, 240], svg:R(56, 16, 348, 140, 34, c) + P('M230 24 V150', 'none', 'stroke="rgba(0,0,0,.18)" stroke-width="4"') + R(80, 112, 300, 62, 16, c) + R(80, 112, 300, 62, 16, 'rgba(255,255,255,.25)') + R(14, 86, 78, 118, 28, c) + R(368, 86, 78, 118, 28, c) + R(100, 66, 70, 58, 12, 'white') + R(290, 66, 70, 58, 12, 'white') + R(50, 200, 16, 30, 4, 'wood') + R(394, 200, 16, 30, 4, 'wood') }; },
  trophy: () => ({ vb:[240, 280], svg:S('M66 50 H24 Q22 122 82 126 M174 50 H216 Q218 122 158 126', 'orange', 13) + P('M58 20 H182 C184 110 168 160 120 164 C72 160 56 110 58 20Z', 'yellow') + P('M120 44 l12 26 28 3 -21 19 6 28 -25 -14 -25 14 6 -28 -21 -19 28 -3Z', 'white') + R(108, 162, 24, 44, 3, 'orange') + R(76, 204, 88, 22, 6, 'orange') + R(58, 226, 124, 40, 6, 'navy') }),
  road: (o = {}) => ({ vb:[600, 460], svg:P('M210 452 C420 380 470 350 300 300 C150 256 190 216 330 188 C420 168 420 140 366 118 L382 112 C480 140 474 186 372 212 C264 240 260 256 370 288 C560 344 540 400 400 452Z', o.color || 'navy') + S('M306 448 C480 376 496 336 330 292 C200 250 236 226 350 200 C436 178 430 146 374 116', 'white', 4, 'stroke-dasharray="18 16"') + S('M374 114 V20', 'dark', 7) + P('M376 20 L446 44 L376 68Z', 'red') }),
  chart: () => ({ vb:[340, 260], svg:R(8, 8, 324, 244, 14, 'light') + R(50, 150, 40, 72, 4, 'sky') + R(110, 116, 40, 106, 4, 'blue') + R(170, 136, 40, 86, 4, 'yellow') + R(230, 66, 40, 156, 4, 'orange') + S('M36 226 H304', 'navy', 6) + S('M60 116 L128 78 L190 98 L262 36', 'red', 7) + P('M250 24 L280 24 L272 52Z', 'red') }),
  board: (o = {}) => ({ vb:[300, 380], svg:R(16, 34, 268, 336, 18, o.color || 'navy') + R(36, 56, 228, 294, 6, 'white') + R(96, 16, 108, 44, 12, 'yellow') + O(150, 24, 9, 'white') + [150, 210, 270].map(y => R(56, y, 30, 30, 5, 'sky') + S(`M62 ${y + 15} l8 9 14 -18`, 'blue', 5) + R(102, y + 4, 136, 8, 4, 'grey') + R(102, y + 19, 92, 8, 4, 'light')).join('') }),
  books: () => ({ vb:[280, 200], svg:R(14, 140, 252, 46, 8, 'navy') + R(210, 146, 50, 34, 3, 'white') + R(34, 92, 214, 48, 8, 'teal') + R(40, 98, 44, 36, 3, 'white') + R(24, 48, 220, 44, 8, 'red') + R(190, 53, 48, 34, 3, 'white') + P('M96 48 V84 L108 74 L120 84 V48Z', 'yellow') }),
  search: () => ({ vb:[240, 240], svg:S('M156 156 L216 216', 'wood', 26) + O(100, 100, 78, 'navy') + O(100, 100, 60, 'sky') + S('M66 92 Q74 64 104 60', 'white', 10) }),
  target: () => ({ vb:[260, 250], svg:O(120, 134, 104, 'red') + O(120, 134, 78, 'white') + O(120, 134, 52, 'red') + O(120, 134, 25, 'white') + S('M122 132 L222 34', 'dark', 8) + P('M210 24 L244 6 L242 34 L256 40 L226 58 L206 46Z', 'yellow') }),
  clock: () => ({ vb:[220, 220], svg:O(110, 110, 100, 'navy') + O(110, 110, 82, 'white') + S('M110 38 V50 M110 170 V182 M38 110 H50 M170 110 H182', 'grey', 7) + S('M110 110 V62', 'dark', 9) + S('M110 110 L146 130', 'red', 8) + O(110, 110, 9, 'dark') }),
  money: () => ({ vb:[280, 220], svg:R(30, 20, 230, 110, 10, 'green') + R(44, 34, 202, 82, 6, '#8fd3b6') + O(145, 75, 28, 'green') + [[70, 170], [130, 182], [190, 170]].map(([x, y]) => E(x, y + 12, 44, 18, 'orange') + E(x, y, 44, 18, 'yellow')).join('') }),
  door: (o = {}) => ({ vb:[240, 340], svg:R(20, 14, 200, 316, 6, 'light') + P('M40 34 H200 V330 H40Z', '#fff3c9') + P('M40 34 L146 60 V318 L40 330Z', o.color || 'teal') + O(130, 192, 8, 'yellow') }),
  frame: () => ({ vb:[220, 260], svg:R(8, 8, 204, 244, 6, 'navy') + R(24, 24, 172, 212, 3, 'sky') + O(74, 78, 24, 'yellow') + P('M24 236 V178 L84 122 L130 176 L156 150 L196 192 V236Z', 'teal') + P('M24 236 L104 186 L196 236Z', 'green') }),
  question: (o = {}) => ({ vb:[160, 250], svg:S('M34 78 C34 6 130 8 128 76 C126 122 80 120 80 168', o.color || 'red', 30) + O(80, 222, 18, o.color || 'red') }),
  heart: (o = {}) => ({ vb:[240, 220], svg:P('M120 206 C20 136 8 84 24 50 C44 10 100 14 120 58 C140 14 196 10 216 50 C232 84 220 136 120 206Z', o.color || 'red') + S('M50 74 Q54 48 78 44', 'white', 9) }),
  gear: (o = {}) => ({ vb:[220, 220], svg:Array.from({ length:8 }, (_, i) => R(92, 6, 36, 44, 8, o.color || 'grey', `transform="rotate(${i * 45} 110 110)"`)).join('') + O(110, 110, 78, o.color || 'grey') + O(110, 110, 34, 'white') }),
  house: (o = {}) => ({ vb:[280, 260], svg:R(48, 110, 184, 138, 4, o.color || '#fff0d0') + P('M140 14 L266 122 H14Z', 'red') + R(116, 168, 50, 80, 4, 'wood') + R(66, 142, 38, 38, 3, 'sky') + R(178, 142, 38, 38, 3, 'sky') + O(156, 210, 4, 'yellow') }),
  burst: (o = {}) => ({ vb:[320, 240], svg:P('M160 6 L188 56 L236 22 L236 74 L306 68 L260 112 L316 146 L250 152 L268 212 L206 178 L166 236 L142 180 L76 218 L84 160 L6 156 L64 116 L12 70 L82 78 L88 24 L132 60Z', o.color || 'yellow', 'stroke="#2b2f38" stroke-width="6" stroke-linejoin="round"') + `<text x="160" y="142" text-anchor="middle" font-family="SF Pro Rounded, Arial Black, Arial" font-weight="900" font-size="58" fill="#d9434e">${String(o.label || 'WOW!').replace(/[<&]/g, '')}</text>` }),
  rocket: () => ({ vb:[220, 340], svg:P('M76 236 Q110 340 144 236Z', 'orange') + P('M92 236 Q110 300 128 236Z', 'yellow') + P('M62 150 L18 226 L66 222Z', 'red') + P('M158 150 L202 226 L154 222Z', 'red') + P('M110 10 C176 70 172 170 148 240 H72 C48 170 44 70 110 10Z', 'light') + P('M110 10 C136 34 150 60 156 88 H64 C70 60 84 34 110 10Z', 'red') + O(110, 134, 28, 'navy') + O(110, 134, 18, 'sky') })
};
export function art(name, opts) { const f = ART[name]; if (!f) throw Error(`Không có hình "${name}". Có sẵn: ${Object.keys(ART).join(', ')}`); return f(opts); }
