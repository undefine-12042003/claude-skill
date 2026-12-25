#!/usr/bin/env node
// Kiểm tra noi_dung_dang.txt trước khi giao: kiem.mjs <file.txt> [video.mp4]
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const [,, file, video] = process.argv; if (!file) { console.error('dùng: kiem.mjs <noi_dung_dang.txt> [video.mp4]'); process.exit(1); }
const raw = readFileSync(file, 'utf8').normalize('NFC'), bad = [], info = [], sec = {}; let p = '', k = '';
for (const l of raw.split(/\r?\n/)) { let m; if ((m = l.match(/^=+\s*(YOUTUBE|TIKTOK)\s*=+$/))) { p = m[1]; k = ''; sec[p] = {}; } else if (p && (m = l.match(/^\[([^\]—(]+?)\s*(?:[—(].*)?\]$/))) { k = m[1].trim(); sec[p][k] = ''; } else if (p && k) sec[p][k] += l + '\n'; }
const get = (a, b) => { const v = sec[a]?.[b]?.trim(); if (!v) bad.push(`${a}: thiếu mục [${b}]`); return v || ''; };
const tags = s => s.match(/(?<![\p{L}\p{N}_&/])#[^\s#]+/gu) || [], len = s => [...s].length, list = s => s.split('\n').map(x => x.replace(/^\d+[.)]\s*/, '').trim()).filter(Boolean);
const hashtags = (a, s, max) => { const t = tags(s), low = t.map(x => x.toLowerCase()); if (!t.length) bad.push(`${a}: chưa có hashtag`); if (t.length > max) bad.push(`${a}: ${t.length} hashtag, tối đa ${max}`); for (const x of t) if (!/^#[\p{L}\p{N}_]+$/u.test(x)) bad.push(`${a}: hashtag "${x}" có ký tự lạ`); if (new Set(low).size < low.length) bad.push(`${a}: trùng hashtag`); return t.length; };

if (sec.YOUTUBE) {
  const ti = list(get('YOUTUBE', 'TIÊU ĐỀ')), d = get('YOUTUBE', 'MÔ TẢ'), tg = get('YOUTUBE', 'THẺ TAG'); if (ti.length < 3) bad.push('YOUTUBE: nên có ít nhất 3 tiêu đề để chọn');
  for (const t of ti) { if (len(t) > 100) bad.push(`YOUTUBE: tiêu đề ${len(t)} ký tự, tối đa 100: ${t}`); else if (len(t) > 70) bad.push(`YOUTUBE: tiêu đề ${len(t)} ký tự, trên 70 dễ bị cắt: ${t}`); if (/[<>]/.test(t)) bad.push('YOUTUBE: tiêu đề có < hoặc >'); }
  const B = Buffer.byteLength(d); if (B > 5000) bad.push(`YOUTUBE: mô tả ${B} byte, tối đa 5000 (chữ có dấu tốn 2-3 byte)`); if (/[<>]/.test(d)) bad.push('YOUTUBE: mô tả có < hoặc >');
  if (len(tg) > 500) bad.push(`YOUTUBE: thẻ tag ${len(tg)} ký tự, tối đa 500`); const h = hashtags('YOUTUBE', d, 15);
  const c = [...d.matchAll(/^(?:(\d+):)?(\d{1,2}):(\d\d)\s+\S/gm)].map(m => (+m[1] || 0) * 3600 + +m[2] * 60 + +m[3]);
  if (c.length) { if (c[0]) bad.push('YOUTUBE: mốc chương đầu phải là 0:00'); if (c.length < 3) bad.push('YOUTUBE: cần ít nhất 3 chương'); c.slice(1).forEach((x, i) => { if (x - c[i] < 10) bad.push(`YOUTUBE: chương ở giây ${c[i]} ngắn hơn 10 giây hoặc sai thứ tự`); });
    if (video) { const r = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video], { encoding:'utf8' }), n = +r.stdout; if (!n) bad.push('không đọc được thời lượng video ' + video); else if (n - c.at(-1) < 10) bad.push(`YOUTUBE: chương cuối ở giây ${c.at(-1)}, video dài ${n.toFixed(0)} giây`); } }
  info.push(`YouTube: ${ti.length} tiêu đề (${ti.map(len).join(', ')} ký tự), mô tả ${B}/5000 byte, tag ${len(tg)}/500, ${h} hashtag, ${c.length} chương`);
}
if (sec.TIKTOK) {
  get('TIKTOK', 'TIÊU ĐỀ'); const c = get('TIKTOK', 'CAPTION'), h = hashtags('TIKTOK', c, 5); if (c.length > 2200) bad.push(`TIKTOK: caption ${c.length} ký tự, tối đa 2200`);
  const first = c.split('\n')[0]; if (len(first) > 100) bad.push(`TIKTOK: dòng đầu ${len(first)} ký tự, nên dưới 100 vì phần sau bị ẩn sau chữ "thêm"`); info.push(`TikTok: caption ${c.length}/2200 ký tự, ${h}/5 hashtag`);
}
if (!sec.YOUTUBE && !sec.TIKTOK) bad.push('không thấy phần ===== YOUTUBE ===== hoặc ===== TIKTOK =====');
for (const m of raw.matchAll(/TODO|XXX|\{\{.*?\}\}|<[^>\n]{2,40}>/g)) bad.push('còn chỗ chưa điền: ' + m[0]);
console.log(info.join('\n')); console.log(bad.length ? 'Cần sửa:\n- ' + bad.join('\n- ') : 'Đạt, không có lỗi.'); process.exit(bad.length ? 1 : 0);
