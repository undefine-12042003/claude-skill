# Viết `canh.js`

```js
export default async ({ THREE, canh, kho: K, moc, em, kep, tron }) => {
  const { roi, lun, doan, ngau } = await import('/m/nhip.js');
  // dựng vật một lần ở đây, thêm vào `canh`
  return {
    dai: 118.6,              // giây, nên dài hơn lời đọc 0,5 đến 1 giây
    nen: 0x0d141c,           // màu ngoài bối cảnh
    goc_may: [...], nhan: [...], tieng: [...], rung: [...],
    nhan_manh: { 'cố lên': 'vang', 'mệt thêm': 'do' },   // tô mọi lần cụm này xuất hiện
    cap_nhat(t) { /* đặt vị trí mọi vật theo t */ },
  };
};
```

**Luật quan trọng nhất: `cap_nhat(t)` chỉ phụ thuộc vào `t`.** Mỗi khung được vẽ nhiều lần ở các thời điểm sát nhau, và nhiều luồng dựng các đoạn khác nhau cùng lúc. Không cộng dồn (`x += ...`), không `Math.random()`, không `Date.now()`. Cần ngẫu nhiên thì `ngau(hạt)` lúc dựng vật. Vật nào ẩn hiện thì đặt `visible` ở mọi lần gọi.

Đơn vị: 1 = khoảng nửa mét. Trục y hướng lên, máy thường nhìn về phía z âm. Bối cảnh làm như hộp mở: có sàn, hai ba bức tường, **không trần**, để ánh sáng vòm lọt vào.

## Mốc theo lời đọc

Không gõ số giây bằng tay, hãy neo vào lời để khi thu lại giọng thì hình tự khớp.

| Gọi | Trả về |
|---|---|
| `moc('mười một giờ')` | lúc bắt đầu đọc cụm đó |
| `moc('cố lên', 3)` | lần xuất hiện thứ ba |
| `moc.het('ba tuần')` | lúc đọc xong |
| `moc.canh(4)` | `{a, b}` của cảnh 4 (cần `moc_thoi_gian.json`) |

Va chạm rơi đúng **đầu** từ nói về nó. Máy nên tới nơi sớm hơn lời khoảng 0,1 giây.

## Góc máy

```js
{ t, vt: [x,y,z], nhin: [x,y,z], goc: 42,       // vị trí, điểm nhìn, góc ống kính (độ)
  den: { vt, nhin, goc, nghieng },              // trôi chậm tới đây trong lúc giữ góc
  vao: 'cat', dai_vut: 0.42, qua: [x,y,z],      // kiểu chuyển vào góc này; độ dài; vút vòng qua điểm này
  nhip_may: 'ham',                              // deu | ham | phong | em: cách máy trôi trong góc
  theo: t => [x,y,z],                           // cộng vào vt và nhin: máy bám theo vật
  chia: { vt, nhin, goc, den, nhip_may },       // nửa dưới khung là góc máy thứ hai
  tieng_vut: 0.5,                               // độ lớn tiếng chuyển, 0 là tắt
  mo: 0.012, net: [x,y,z], nghieng: 0.06 }      // độ xóa phông; điểm lấy nét; nghiêng máy (radian)
```

`vao`: `vut` (mặc định, bay liền), `cat`, `lia` (`huong`: trai, phai, len, xuong), `lao`, `che` (`huong`, `mau_che` hoặc `vat_che: <vật riêng, rộng khoảng 0,5, cao khoảng 0,9>`), `toi`. Chọn kiểu nào thì xem [nhip_chuyen_canh.md](nhip_chuyen_canh.md). `lia`, `lao`, `che`, `toi` đổi cảnh đúng ở `t`, không bay xuyên thế giới, nên hai nơi có thể ở rất xa nhau.

Khung chia đôi: mỗi nửa rộng gần bằng cao nên thấy rộng hơn, đưa máy lại gần. Phụ đề nằm ở nửa dưới, chừa chỗ cho nó. Vào và ra bằng `cat`. Dựng lâu gấp đôi.

`sang: t => 1` (cạnh `cap_nhat`) nhân độ sáng cả khung, dùng cho đèn chớp hoặc tối dần.

`t` là giữa cú vút. Mặc định lấy nét ở `nhin`. Cảnh cận macro tăng `mo` lên 0,03; cảnh rộng giảm còn 0,006. Khung dọc rất hẹp: ở `goc: 42`, đứng cách d thì bề ngang thấy được chỉ khoảng 0,43 d.

## Nhãn, tiếng, rung

```js
nhan:  [{ a, b, dong: ['Dòng trắng', { hop: 'Dòng chốt', mau: 'vang' }], nho: false, y: 0.105 }]
tieng: [{ t, loai: 'roi', am: 1, cao: 1 }]
rung:  [{ t, luc: 0.05 }]
```

Tiếng có sẵn: `roi` va nặng, `go` gõ gỗ, `sanh` chén sứ, `ting` báo tin, `rung` điện thoại rung, `giay` giấy, `tach` tích tắc, `bat` bật ra, `ket` cót két, `dap` đóng dấu, `xu` tiền xu, `lat` biển lật, `tat` công tắc, `dang` dâng dần 1,1 giây, `vut`. Tiếng vút của máy được thêm tự động.

## Nhạc nền

Nhanh nhất là lấy mẫu theo loại video bằng `nhac_mau()`, xem [nhac_nen.md](nhac_nen.md). Dưới đây là cách khai báo tay.

Luôn có nhạc: thiếu nhạc thì các góc máy nghe rời nhau. Nhạc tự soạn bằng code, chạy một mạch suốt video, tự nhỏ lại khi có giọng. Không khai báo gì thì vẫn có bản trầm mặc định.

```js
nhac: { bpm: 84, am: 1, doan: [
  { t: 0, kieu: 'cang', luc: 0.5 },
  { t: moc.canh(2).a, kieu: 'tram', luc: 0.35 },
  { t: moc.canh(7).a, kieu: 'am', luc: 0.55 },
  { t: moc.canh(9).a, kieu: 'sang', luc: 0.75 } ] }
```

- `kieu`: `tram` buồn lặng, `cang` có vấn đề, `am` nhẹ lòng, `sang` mở ra, `bi_an` rình rập, `vui` tinh nghịch. Đổi không khí theo **chặng của câu chuyện**, 3 đến 5 lần cho 2 phút, không đổi theo từng góc máy. Chỗ đổi tự dời về đầu ô nhịp gần nhất.
- `luc` 0 đến 1 là độ dày: dưới 0,35 chỉ có piano thưa và nền dây; trên 0,45 thêm trống mềm; trên 0,6 thêm nhịp lách tách. Hạ `luc` ở chỗ xúc động nhất.
- `lang: [{ a, b, con: 0.1 }]` rút nhạc trong khoảng đó để một câu đứng riêng.
- `am` là độ lớn. `hat` đổi số để ra biến tấu khác.
- Dùng bài có sẵn: `nhac: { file: 'nhac.mp3', tu: 12 }`, chỉ khi người dùng có quyền dùng bài đó.

Chỉnh nhạc hay tiếng động thì không cần vẽ lại hình:

```bash
node <skill>/bo_dung/dung.mjs --tap <tập> --chi-tieng xuat/video.mp4 --ra xuat/video_nhac.mp4
```

## Hàm nhịp

| Hàm | Dùng để |
|---|---|
| `doan(t, a, b)` | 0 tới 1 trong khoảng a đến b |
| `em.ra / vao / hai / vut / nay` | làm mềm: tới nơi êm, tăng tốc, hai đầu êm, rất gắt, nảy lò xo |
| `roi(t, t0, h, g, nay)` | độ cao của vật rơi, chạm đúng lúc `t0` |
| `lun(t, t0)` | lún rồi rung tắt dần sau va chạm |
| `hien_ra(t, t0, d)` | bật ra vọt quá cỡ rồi về, dùng cho `scale` |
| `dap(t, t0, h)` | độ cao con dấu, chạm đúng `t0`, giữ một nhịp rồi nhấc |
| `lac(t, t0, luc)` | rung lắc tắt dần, dùng cho `rotation` |
| `cung(p, q, h, k)` | điểm trên đường ném từ p tới q |
| `dem(t, a, b, x, y)` | số chạy từ x tới y, dừng êm |
| `so_le(i, n, t0, dai)` | mốc vào của vật thứ i trong đàn n vật |

## Kho đồ vật `K`

| Vật | Điều khiển |
|---|---|
| `K.ghe_dau({mau, cao, rong})` | `.dat(k)` độ oằn 0 đến 1, `.mat` cao độ mặt ghế |
| `K.bao_tai({nhan, rong, cao, sau, hat})` | `.cao`; bóp dẹt bằng `scale` |
| `K.chu('CỐ LÊN!', {cao, day, mau})` | chữ khối, gốc giữa đáy |
| `K.dien_thoai({cao})` | `.man(khoa, (g,w,h) => {...})`, `.do_sang(x)`, `.tin(chữ, y, {ben})` gọi trong `.man` |
| `K.bong_bong(chữ, {rong, cao, duoi})` | bong bóng thoại khối, gốc ở đuôi |
| `K.dong_ho({r})` | `.dat(11.5)` là 11 giờ rưỡi |
| `K.lich({tieu_de, tuan})` | `.gach(n)` gạch n ngày |
| `K.cua({rong, cao})` | `.mo(k)` 0 đóng, 1 mở |
| `K.the({rong, cao, dong, nen, ve})` | thẻ giấy, gốc ở tâm |
| `K.bien_lat({truoc, sau, rong, cao, mau})` | `.lat(k)` 0 mặt trước, 1 mặt sau; gốc ở tâm |
| `K.con_dau({r})` | gốc ở mặt dấu, độ cao lấy từ `dap` |
| `K.can_dia({cao, rong})` | `.nghieng(k)` -1 trái nặng, 1 phải nặng; đặt đồ vào `.trai`, `.phai` |
| `K.chong({tao: i => vật, n, day})` | `.den(m)` hiện m cái, cái cuối đang rơi; `.cao` |
| `K.to()`, `K.dia()`, `K.den_tha()` | chén, đĩa, đèn thả |

Khối cơ bản để ghép vật mới: `K.hop(w,h,d,vl,{bo,dau,quay})`, `K.tru(r_dưới,r_trên,h,vl)`, `K.tien([[r,y],...],vl)` tiện tròn, `K.ong([[x,y,z],...],r,vl)`, `K.tam(w,h,vl)`, `K.nhom(...)`.

Chất liệu `K.vl`: `son`, `nhua`, `kim_loai`, `su`, `kinh`, `go`, `vai_bo`, `tuong`, `gach`, `sang` (tự phát sáng), `anh(texture)`. Vẽ mặt riêng bằng `K.anh(w, h, (g,w,h) => {...})` và `K.viet(g, chữ, x, y, rộng, cỡ, màu)`.

Đèn: mỗi bối cảnh cần một `K.vom` (sáng dịu từ mọi hướng, chỉ một cái cho cả video) và một `K.den_chinh` (đèn chính có bóng mềm). Thêm `K.den_phu` để hắt màu, không bóng nên rẻ. Đổi đèn theo cảnh bằng cách sửa `.intensity`, `.vt`, `.tam` trong `cap_nhat`.

Vật ghép đẹp hơn khi có: cạnh bo tròn, hai chất liệu trở lên, một chi tiết nhỏ (đinh ốc, viền, vết mòn, tem). Khối trơn một màu nhìn như đồ chơi chưa xong.

**Bối cảnh dựng sẵn:** `boi_canh('ben_song' | 'cho_dem' | 'tap_hoa' | 'san_thuong' | 'duong_que' | 'lop_hoc', { THREE, canh, kho: K })`, xem [sang_tao.md](sang_tao.md).

**Hình từ bên ngoài:** chỉ dùng thứ người dùng tự có hoặc giấy phép CC0 (ví dụ Poly Haven, ambientCG), để trong thư mục tập, nạp qua `/d/ten_file`, và ghi nguồn vào `nguon_hinh.txt`. Không cần cũng làm được.

## Dựng nhanh hay đẹp

`--mau` là số lần vẽ cho mỗi khung: 6 để xem thử, 16 cho bản cuối, 24 nếu vật nhanh còn thấy bóng ma. Lúc vút, lia, che bộ dựng tự vẽ dày gấp ba. `--luong` là số trình duyệt chạy song song: máy có card đồ họa thử 3. `cap_nhat` đổi canvas càng ít càng nhanh, nên dùng khóa trong `.man`.

## Lỗi hay gặp

- *Chữ khối tràn khung:* giảm `cao` hoặc lùi máy, đừng thu nhỏ cả cảnh.
- *Hình mờ cả khung:* điểm nét sai, đặt `net` vào vật cần rõ.
- *Vật rơi mà ghế không phản ứng:* cộng thêm `lun(t, t0)` vào độ oằn, thêm `rung` và tiếng `roi`.
- *`Không thấy cụm`:* cụm phải đúng từng chữ trong lời đọc, không cần dấu câu.
