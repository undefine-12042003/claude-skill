// Dựng video hoặc ảnh xem thử.
//   node dung.mjs --tap <thư mục tập> --anh 0,1.5,3            ảnh từng thời điểm + bảng ghép
//   node dung.mjs --tap <thư mục tập> --nhap                    bản nháp 540x960, 15 hình/giây
//   node dung.mjs --tap <thư mục tập>                           bản cuối 1080x1920, 30 hình/giây
// Tùy chọn: --tu 0 --den 10 --rong 1080 --mau 16 --fps 30 --luong 3 --ra xuat/video.mp4 --lai --nhac bai.mp3 --khong-nhac
//   --chi-tieng xuat/video.mp4   chỉ trộn lại tiếng và nhạc cho video đã dựng, không vẽ lại hình
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn, execFileSync } from 'node:child_process';
import { GOC, doc_co, mo_may_chu, mo_trang } from './chung.mjs';
import { lam_tieng } from './tieng.mjs';

const co = doc_co();
if (!co.tap) { console.error('Thiếu --tap <thư mục tập>'); process.exit(1); }
const tap = path.resolve(co.tap), nhap = !!co.nhap;
for (const f of ['canh.js', 'tu.json']) if (!fs.existsSync(path.join(tap, f))) { console.error('Thiếu ' + path.join(tap, f)); process.exit(1); }
const rong = +(co.rong || (nhap || co.anh ? 540 : 1080)), cao = Math.round(rong * 16 / 9 / 2) * 2;
const mau = +(co.mau || (nhap ? 6 : 16)), fps = +(co.fps || (nhap ? 15 : 30));
const may_chu = await mo_may_chu(tap), mo = () => mo_trang({ cong: may_chu.cong, rong, cao, mau });

const t0 = Date.now(), p0 = await mo(), tin = await p0.trang.evaluate(() => window.THONG_TIN);
tin.loi_chu.forEach(x => console.warn('! ' + x));
const goc = tin.goc_may.map((g, i, a) => (a[i + 1]?.t ?? tin.dai) - g.t);
goc.forEach((d, i) => { if (d > 4) console.warn(`! Góc máy ${i} (t=${tin.goc_may[i].t.toFixed(2)}) giữ ${d.toFixed(1)}s, dài hơn nhịp của style này`); });
if (tin.tu_cuoi > tin.dai) console.warn(`! Lời đọc hết ở ${tin.tu_cuoi}s nhưng video chỉ dài ${tin.dai}s`);
console.log(`Tập dài ${tin.dai}s, ${goc.length} góc máy, trung bình ${(tin.dai / goc.length).toFixed(2)}s một góc, giữa ${[...goc].sort((a, b) => a - b)[goc.length >> 1].toFixed(2)}s`);
{ // nhịp: bao nhiêu góc mỗi 10 giây và dùng những kiểu chuyển nào
  const d10 = Array.from({ length: Math.ceil(tin.dai / 10) }, (_, i) => tin.goc_may.filter(g => g.t >= i * 10 && g.t < i * 10 + 10).length), kv = {};
  tin.goc_may.slice(1).forEach(g => kv[g.vao] = (kv[g.vao] || 0) + 1);
  console.log(`Góc mỗi 10 giây: ${d10.join(' ')}. Chuyển cảnh: ${Object.entries(kv).map(([k, v]) => `${k} ${v}`).join(', ')}`);
  tin.goc_may.forEach((g, i, a) => { if (i > 1 && !['cat', 'vut'].includes(g.vao) && g.vao === a[i - 1].vao) console.warn(`! Góc ${i - 1} và ${i} cùng vào bằng "${g.vao}", hiệu ứng lặp liền nhau`); if (a[i - 1]?.chia && g.vao === 'vut') console.warn(`! Góc ${i}: rời khung chia đôi thì dùng 'cat', đừng dùng vút`); });
  const manh = tin.goc_may.filter(g => !['cat', 'vut'].includes(g.vao)).length; if (goc.length >= 12 && manh > goc.length * 0.25) console.warn(`! ${manh}/${goc.length} góc dùng chuyển cảnh đặc biệt, nhiều quá sẽ hết tác dụng`);
}
const xem = path.join(tap, 'xem_thu'); 

if (co.anh) {
  fs.mkdirSync(xem, { recursive: true });
  const ds = co.anh === 'goc' ? tin.goc_may.map((g, i) => g.t + Math.min(goc[i] * 0.6, goc[i] - 0.05)) : String(co.anh).split(',').map(Number), ten = [];
  for (const t of ds) { const f = path.join(xem, `t${t.toFixed(2).padStart(6, '0')}.jpg`); fs.writeFileSync(f, Buffer.from(await p0.trang.evaluate(([t, f]) => window.ve(t, Math.round(t * f), f), [t, 30]), 'base64')); ten.push(f); }
  const cot = Math.min(ds.length, +(co.cot || 5)), hang = Math.ceil(ds.length / cot), w = Math.min(rong, Math.floor(1800 / cot / 2) * 2), h = Math.round(w * 16 / 9 / 2) * 2;
  const bang = path.join(xem, 'bang.jpg'), vao = ten.flatMap(f => ['-i', f]);
  const loc = ten.map((_, i) => `[${i}]scale=${w}:${h}[v${i}]`).join(';') + (ten.length > 1 ? ';' + ten.map((_, i) => `[v${i}]`).join('') + `xstack=inputs=${ten.length}:fill=black:layout=${ten.map((_, i) => `${i % cot * w}_${Math.floor(i / cot) * h}`).join('|')}[o]` : ';[v0]copy[o]');
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...vao, '-filter_complex', loc, '-map', '[o]', '-frames:v', '1', '-q:v', '3', bang]);
  await p0.dong(); may_chu.dong();
  console.log(`${ds.length} ảnh, ${((Date.now() - t0) / 1000).toFixed(0)}s. Bảng ghép: ${bang}\n` + ds.map((t, i) => `  ô ${i + 1}: ${t.toFixed(2)}s`).join('\n'));
  process.exit(0);
}

function tron_tieng(wav, a, b) {
  const giong = co.giong ? path.resolve(co.giong) : path.join(tap, 'giong_day_du.wav');
  if (!fs.existsSync(giong)) console.warn('! Không thấy file giọng, video chỉ có nhạc và tiếng động: ' + giong);
  const nhac = co['khong-nhac'] ? false : co.nhac ? { ...(tin.nhac || {}), file: path.resolve(co.nhac) } : tin.nhac?.file ? { ...tin.nhac, file: path.resolve(tap, tin.nhac.file) } : tin.nhac ?? undefined;
  lam_tieng({ giong: fs.existsSync(giong) ? giong : null, tieng: tin.tieng, goc_may: tin.goc_may, nhac, dai: tin.dai, tu: a, den: b, ra: wav });
}
const AM = ['-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart'];

if (co['chi-tieng']) {
  await p0.dong(); may_chu.dong();
  const vao = path.resolve(tap, co['chi-tieng']), ra = path.resolve(tap, co.ra || vao.replace(/\.mp4$/, '_nhac.mp4')), wav = ra + '.wav';
  if (ra === vao) { console.error('--ra phải khác file đầu vào'); process.exit(1); }
  const d = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=duration', '-select_streams', 'v:0', '-of', 'csv=p=0', vao]).toString().split(/[,\n]/)[0], a = +(co.tu || 0);
  tron_tieng(wav, a, a + d);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', vao, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', ...AM, ra], { stdio: 'inherit' }); fs.unlinkSync(wav);
  console.log(ra); process.exit(0);
}

const tu = +(co.tu || 0), den = Math.min(+(co.den || tin.dai), tin.dai), n0 = Math.round(tu * fps), n1 = Math.round(den * fps);
const ra = path.resolve(tap, co.ra || (nhap ? 'xuat/nhap.mp4' : 'xuat/video.mp4')); fs.mkdirSync(path.dirname(ra), { recursive: true });
// Khóa theo nội dung: sửa cảnh hoặc bộ dựng thì đoạn cũ tự bỏ, máy tắt giữa chừng thì chạy lại sẽ làm tiếp
const dau = crypto.createHash('sha1');
const KHONG_VE = new Set(['package.json', 'package-lock.json', 'tieng.mjs', 'nhac.mjs', 'moc.mjs', 'dung.mjs', 'chung.mjs', 'moc_thoi_gian.json', 'mau_nhac.js']); // đổi mấy file này không làm hình khác đi
const gom = d => fs.readdirSync(d).filter(f => /\.(m?js|html|json)$/.test(f) && !KHONG_VE.has(f)).sort().forEach(f => dau.update(f).update(fs.readFileSync(path.join(d, f))));
gom(GOC); gom(tap); dau.update([rong, mau, fps].join());
const tam = path.join(tap, 'tam_dung', dau.digest('hex').slice(0, 12)); if (co.lai) fs.rmSync(tam, { recursive: true, force: true }); fs.mkdirSync(tam, { recursive: true });
const DOAN = fps * 3, viec = []; for (let a = Math.floor(n0 / DOAN) * DOAN; a < n1; a += DOAN) viec.push([Math.max(a, n0), Math.min(a + DOAN, n1)]);
const file = ([a, b]) => path.join(tam, `${String(a).padStart(6, '0')}_${String(b).padStart(6, '0')}.mp4`);
const con = viec.filter(v => !fs.existsSync(file(v))), tong = con.reduce((s, [a, b]) => s + b - a, 0); let xong = 0; const t1 = Date.now();
if (con.length < viec.length) console.log(`Dùng lại ${viec.length - con.length}/${viec.length} đoạn đã dựng`);

async function tho(p) {
  for (let v; (v = con.shift());) {
    const f = file(v), nh = f.replace('.mp4', '.dang.mp4');
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps), '-i', '-', '-vf', 'scale=in_range=pc:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', nhap ? '24' : '20', '-maxrate', '14M', '-bufsize', '28M', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', nh], { stdio: ['pipe', 'inherit', 'inherit'] });
    const het = new Promise((ok, hu) => ff.on('close', c => c ? hu(new Error('ffmpeg lỗi ' + c)) : ok()));
    for (let i = v[0]; i < v[1]; i++) {
      const b = Buffer.from(await p.trang.evaluate(([t, i, f]) => window.ve(t, i, f, 0.95), [i / fps, i, fps]), 'base64');
      if (!ff.stdin.write(b)) await new Promise(ok => ff.stdin.once('drain', ok));
      if (++xong % 30 === 0) { const s = (Date.now() - t1) / 1000 / xong; console.log(`${xong}/${tong} hình, ${s.toFixed(2)}s/hình, còn khoảng ${Math.ceil(s * (tong - xong) / 60)} phút`); }
    }
    ff.stdin.end(); await het; fs.renameSync(nh, f);
  }
  await p.dong();
}
const luong = Math.min(+(co.luong || 2), Math.max(1, con.length));
await Promise.all([tho(p0), ...Array.from({ length: luong - 1 }, async () => tho(await mo()))]);
may_chu.dong();

const ds = path.join(tam, 'ds.txt'); fs.writeFileSync(ds, viec.map(v => `file '${file(v).replace(/'/g, "'\\''")}'`).join('\n'));
const wav = path.join(tam, `tieng_${n0}_${n1}.wav`); tron_tieng(wav, n0 / fps, n1 / fps);
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', ds, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', ...AM, ra], { stdio: 'inherit' });
console.log(`${ra}\n${((n1 - n0) / fps).toFixed(2)}s, ${rong}x${cao}, ${fps} hình/giây, ${(fs.statSync(ra).size / 1e6).toFixed(1)} MB, dựng ${((Date.now() - t0) / 60000).toFixed(1)} phút`);
