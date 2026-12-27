---
name: lam-video-style-bao-chi
description: Dựng video dọc TikTok/Reels/Shorts kiểu "báo chí 3D", trong đó một đồ vật đóng vai nhân vật, máy quay bay liên tục qua một thế giới 3D, số liệu hóa thành đồ vật, phụ đề chạy từng từ. Dùng khi người dùng nói "lam-video-style-bao-chi", "style báo chí", "video 3D giải thích", hỏi loại video nào nên dùng nhịp, nhạc, chuyển cảnh gì, hoặc muốn dựng lời đọc có sẵn thành video kiểu này.
---

# Làm video style báo chí

Từ một lời đọc (file giọng + mốc thời gian) dựng ra video 1080x1920 kiểu phóng sự giải thích 3D. Mọi hình do code tự dựng, tiếng động tự tổng hợp, nên không vướng bản quyền ảnh hay nhạc.

## Bản chất của style

Đây là **hoạt hình 3D ẩn dụ**, không phải slide chữ, không phải ghép ảnh báo. Năm điều làm nên nó:

1. **Một đồ vật là nhân vật chính.** Người không xuất hiện, đồ vật gánh thay cảm xúc của người. Nó có dấu nhận dạng (màu, thẻ tên, vết mòn) và đi suốt video.
2. **Mỗi ý là một hành động nhìn thấy được.** Tắt tiếng vẫn hiểu. "Mệt thêm" là chân ghế oằn xuống, không phải chữ "MỆT THÊM".
3. **Máy quay không đứng yên.** Trung bình 1,5 đến 2 giây một góc, xen góc dưới 1 giây với góc 3 đến 4 giây. Khoảng một nửa là cắt thẳng giữa lúc đang chuyển động, còn lại là vút, bám vật và vài kiểu đặc biệt đặt đúng chỗ.
4. **Con số thành vật.** 21 ngày là 21 dấu gạch trên lịch. Nhãn chữ phía trên chỉ để chốt con số hoặc kết luận.
5. **Phụ đề chạy từng từ**, một dòng, từ đang đọc nằm trong ô trắng, từ khóa màu vàng hoặc đỏ.

## Đọc gì, lúc nào

| Lúc | File |
|---|---|
| Vừa nhận đề bài | [truong_hop.md](tham_khao/truong_hop.md): 15 trường hợp, mỗi trường hợp dùng nhịp, chuyển cảnh, nhạc gì |
| Chọn thế giới, vật chính | [sang_tao.md](tham_khao/sang_tao.md): từ động từ ra bối cảnh, 6 bối cảnh Việt Nam dựng sẵn |
| Trước khi vẽ | [ve_phan_canh.md](tham_khao/ve_phan_canh.md): từ lời đọc ra bảng phân cảnh. [phan_tich_style.md](tham_khao/phan_tich_style.md): màu, chữ, vật liệu, ẩn dụ |
| Đặt góc máy | [nhip_chuyen_canh.md](tham_khao/nhip_chuyen_canh.md): ngắt nhịp, 8 kiểu chuyển, hiệu ứng |
| Viết code | [viet_canh.md](tham_khao/viet_canh.md): mọi hàm của bộ dựng |
| Ghép nhạc, tiếng | [nhac_nen.md](tham_khao/nhac_nen.md): 11 mẫu nhạc theo loại video |
| Cần biết dựa vào đâu | [phan_tich_kenh.md](tham_khao/phan_tich_kenh.md): số đo 23 video của kênh mẫu |

## Cần có

- Lời đọc đã duyệt, một file giọng cả bài (`giong_day_du.wav`), và mốc theo câu: `moc_thoi_gian.json` hoặc `.srt`. Chưa có giọng thì tạo giọng trước; hình luôn chạy theo giọng.
- Máy có Node 20+, ffmpeg, Google Chrome. Máy có card đồ họa thì dựng nhanh hơn nhiều.
- Cài một lần: `cd <skill>/bo_dung && npm install`. Nếu skill nằm ở chỗ chỉ đọc, chép cả thư mục `bo_dung` ra nơi ghi được rồi dùng bản đó.

## Các bước

**1. Có mốc từng từ**

Tạo giọng bằng skill `ghep-giong-w5n` thì lấy luôn mốc thật, khỏi ước tính. Mỗi đoạn trong kịch bản (cách nhau dòng trống) thành một cảnh:

```bash
~/.claude/skills/ghep-giong-w5n/scripts/giong.sh doc loi.txt <tập>/giong_day_du.wav --kieu ke --tu <tập>/tu.json
```

Giọng có sẵn thì đổi mốc câu thành mốc từng từ:

```bash
node <skill>/bo_dung/moc.mjs --moc <tập>/moc_thoi_gian.json --giong <tập>/giong_day_du.wav --ra <tập>/tu.json
```

Mốc trong câu là ước tính theo độ dài chữ, dấu ngắt được khớp với khoảng lặng thật trong giọng.

**2. Chọn trường hợp.** Đối chiếu lời đọc với bảng trong `truong_hop.md`, chọn đúng một loại, ghi vào đầu `<tập>/phan_canh.md` cùng nhịp, kiểu chuyển chính và mẫu nhạc. Nói cho người dùng biết đã chọn loại nào và vì sao trong một câu.

**3. Viết bảng phân cảnh trước khi viết code.** Theo `sang_tao.md` chọn động từ, thế giới, vật chính; rồi theo `ve_phan_canh.md` lập bảng vai và bảng từng góc. Đưa người dùng 2 đến 3 ý thế giới khác nhau để chọn, trừ khi họ bảo làm luôn. Mỗi góc phải trả lời được "tắt tiếng thì người xem hiểu gì?". Ghi vào `<tập>/phan_canh.md`.

**4. Viết `<tập>/canh.js`.** Chép khung từ [vi_du/co_len_mo_dau/canh.js](vi_du/co_len_mo_dau/canh.js); muốn xem đủ các kiểu chuyển, chia đôi khung, biển lật, con dấu, cân thì xem [vi_du/bo_chuyen_canh/canh.js](vi_du/bo_chuyen_canh/canh.js); một video trọn vẹn dùng bối cảnh sẵn thì xem [vi_du/ghe_no/canh.js](vi_du/ghe_no/canh.js). Tra hàm ở [tham_khao/viet_canh.md](tham_khao/viet_canh.md). Làm từng cảnh kể chuyện một, xem ảnh rồi mới sang cảnh sau.

**5. Xem ảnh tĩnh, sửa, lặp lại**

```bash
node <skill>/bo_dung/dung.mjs --tap <tập> --anh goc --rong 360 --mau 8   # một ảnh cho mỗi góc máy
node <skill>/bo_dung/dung.mjs --tap <tập> --anh 0,1.2,3.4                # thời điểm tự chọn
```

Mở `<tập>/xem_thu/bang.jpg` và nhìn thật. Luôn xem khung 0: nó là thứ người lướt thấy đầu tiên. Xem thêm vài ảnh sát nhau quanh mỗi chuyển cảnh đặc biệt.

**6. Dựng nháp** rồi xem lại nhịp (lệnh in số góc mỗi 10 giây, tỉ lệ kiểu chuyển và cảnh báo): `dung.mjs --tap <tập> --nhap`

**7. Dựng bản cuối:** `dung.mjs --tap <tập> --luong 3` ra `<tập>/xuat/video.mp4`. Bị ngắt giữa chừng thì chạy lại đúng lệnh đó, đoạn nào xong rồi được dùng lại.

Video đã dựng rồi mà chỉ muốn đổi nhạc hay tiếng động thì dùng `--chi-tieng xuat/video.mp4 --ra xuat/video_nhac.mp4`, không phải vẽ lại hình. Cách chọn nhạc ở [nhac_nen.md](tham_khao/nhac_nen.md).

## Soát trước khi giao

- [ ] Khung 0 có vật chính và chuyện đang xảy ra, không trống, không đen.
- [ ] Mỗi góc có một thứ chuyển động có nghĩa, không góc nào giữ quá 4 giây (trừ loại hướng dẫn và chỗ lặng).
- [ ] Nhịp không đều đều: có cụm nhanh, có góc dài. Kiểu chuyển đặc biệt không quá một phần tư, không lặp liền nhau.
- [ ] Có đúng một chỗ lật lớn, nhạc rút ở đó.
- [ ] Cảnh cuối đáp cảnh đầu.
- [ ] Phụ đề không đè lên thẻ, số hay chữ trong cảnh; nhãn không đè chữ khối.
- [ ] Không có gì quan trọng ở 12% bên phải và 18% dưới cùng (nút và mô tả của TikTok).
- [ ] Dấu tiếng Việt đúng ở phụ đề, nhãn, thẻ và chữ khối.
- [ ] Số trên hình khớp số trong lời và khớp nguồn. Chuyện hư cấu có dòng "Câu chuyện minh họa".
- [ ] Có nhạc nền liền mạch từ đầu tới cuối, đổi không khí theo chặng chuyện, không át giọng.
- [ ] Nghe lại: tiếng động đúng lúc va chạm, giọng luôn rõ hơn tiếng động.
- [ ] `ffprobe` cho đúng 1080x1920, 30 hình/giây, thời lượng khớp giọng.

## Ranh giới

Học cách kể và cách quay, **không chép**: không dùng lại cảnh, vật chính, nhân vật phụ, câu chữ hay âm thanh của video mẫu, không lấy tên hay dấu của kênh khác. Không dùng logo, giao diện tờ báo hay tổ chức có thật để video trông như tin của họ. Số liệu phải có nguồn, ghi nguồn trong mô tả. Giọng máy thì nhắc người dùng bật nhãn nội dung AI khi đăng. Không tự đăng.
