---
name: lam-video-style-bao-chi
description: Dựng video dọc TikTok/Reels/Shorts kiểu "báo chí 3D", trong đó một đồ vật đóng vai nhân vật, máy quay bay liên tục qua một thế giới 3D, số liệu hóa thành đồ vật, phụ đề chạy từng từ. Dùng khi người dùng nói "lam-video-style-bao-chi", "style báo chí", "video 3D giải thích", hoặc muốn dựng lời đọc có sẵn thành video kiểu này.
---

# Làm video style báo chí

Từ một lời đọc (file giọng + mốc thời gian) dựng ra video 1080x1920 kiểu phóng sự giải thích 3D. Mọi hình do code tự dựng, tiếng động tự tổng hợp, nên không vướng bản quyền ảnh hay nhạc.

## Bản chất của style

Đây là **hoạt hình 3D ẩn dụ**, không phải slide chữ, không phải ghép ảnh báo. Năm điều làm nên nó:

1. **Một đồ vật là nhân vật chính.** Người không xuất hiện, đồ vật gánh thay cảm xúc của người. Nó có dấu nhận dạng (màu, thẻ tên, vết mòn) và đi suốt video.
2. **Mỗi ý là một hành động nhìn thấy được.** Tắt tiếng vẫn hiểu. "Mệt thêm" là chân ghế oằn xuống, không phải chữ "MỆT THÊM".
3. **Máy quay không đứng yên.** Khoảng 1,5 đến 2,5 giây đổi góc một lần, chuyển bằng cú vút nhòe trong cùng một thế giới. Cắt thẳng chỉ dùng khi muốn giật mình.
4. **Con số thành vật.** 21 ngày là 21 dấu gạch trên lịch. Nhãn chữ phía trên chỉ để chốt con số hoặc kết luận.
5. **Phụ đề chạy từng từ**, một dòng, từ đang đọc nằm trong ô trắng, từ khóa màu vàng hoặc đỏ.

Đọc [tham_khao/phan_tich_style.md](tham_khao/phan_tich_style.md) trước khi viết cảnh: cấu trúc kể chuyện, nhịp, màu, chữ, tiếng, và cách nghĩ ra ẩn dụ.

## Cần có

- Lời đọc đã duyệt, một file giọng cả bài (`giong_day_du.wav`), và mốc theo câu: `moc_thoi_gian.json` hoặc `.srt`. Chưa có giọng thì tạo giọng trước; hình luôn chạy theo giọng.
- Máy có Node 20+, ffmpeg, Google Chrome. Máy có card đồ họa thì dựng nhanh hơn nhiều.
- Cài một lần: `cd <skill>/bo_dung && npm install`. Nếu skill nằm ở chỗ chỉ đọc, chép cả thư mục `bo_dung` ra nơi ghi được rồi dùng bản đó.

## Các bước

**1. Đổi mốc câu thành mốc từng từ**

```bash
node <skill>/bo_dung/moc.mjs --moc <tập>/moc_thoi_gian.json --giong <tập>/giong_day_du.wav --ra <tập>/tu.json
```

Mốc trong câu là ước tính theo độ dài chữ, dấu ngắt được khớp với khoảng lặng thật trong giọng.

**2. Viết bảng phân cảnh trước khi viết code.** Chọn vật chính và một bối cảnh, rồi lập bảng: cụm lời | thấy gì | vật đổi trạng thái thế nào | góc máy | nhãn | tiếng. Mỗi góc phải trả lời được "tắt tiếng thì người xem hiểu gì?". Ghi vào `<tập>/phan_canh.md`.

**3. Viết `<tập>/canh.js`.** Chép khung từ [vi_du/co_len_mo_dau/canh.js](vi_du/co_len_mo_dau/canh.js), tra hàm ở [tham_khao/viet_canh.md](tham_khao/viet_canh.md). Làm từng cảnh kể chuyện một, xem ảnh rồi mới sang cảnh sau.

**4. Xem ảnh tĩnh, sửa, lặp lại**

```bash
node <skill>/bo_dung/dung.mjs --tap <tập> --anh goc --rong 360 --mau 8   # một ảnh cho mỗi góc máy
node <skill>/bo_dung/dung.mjs --tap <tập> --anh 0,1.2,3.4                # thời điểm tự chọn
```

Mở `<tập>/xem_thu/bang.jpg` và nhìn thật. Luôn xem khung 0: nó là thứ người lướt thấy đầu tiên.

**5. Dựng nháp** rồi xem lại nhịp: `dung.mjs --tap <tập> --nhap`

**6. Dựng bản cuối:** `dung.mjs --tap <tập> --luong 3` ra `<tập>/xuat/video.mp4`. Bị ngắt giữa chừng thì chạy lại đúng lệnh đó, đoạn nào xong rồi được dùng lại.

Video đã dựng rồi mà chỉ muốn đổi nhạc hay tiếng động thì dùng `--chi-tieng xuat/video.mp4 --ra xuat/video_nhac.mp4`, không phải vẽ lại hình. Cách khai báo nhạc ở [tham_khao/viet_canh.md](tham_khao/viet_canh.md), mục "Nhạc nền".

## Soát trước khi giao

- [ ] Khung 0 có vật chính và chuyện đang xảy ra, không trống, không đen.
- [ ] Mỗi góc có một thứ chuyển động có nghĩa, không góc nào giữ quá 4 giây.
- [ ] Phụ đề không đè lên thẻ, số hay chữ trong cảnh; nhãn không đè chữ khối.
- [ ] Không có gì quan trọng ở 12% bên phải và 18% dưới cùng (nút và mô tả của TikTok).
- [ ] Dấu tiếng Việt đúng ở phụ đề, nhãn, thẻ và chữ khối.
- [ ] Số trên hình khớp số trong lời và khớp nguồn. Chuyện hư cấu có dòng "Câu chuyện minh họa".
- [ ] Có nhạc nền liền mạch từ đầu tới cuối, đổi không khí theo chặng chuyện, không át giọng.
- [ ] Nghe lại: tiếng động đúng lúc va chạm, giọng luôn rõ hơn tiếng động.
- [ ] `ffprobe` cho đúng 1080x1920, 30 hình/giây, thời lượng khớp giọng.

## Ranh giới

Học cách kể và cách quay, **không chép**: không dùng lại cảnh, vật chính, nhân vật phụ, câu chữ hay âm thanh của video mẫu, không lấy tên hay dấu của kênh khác. Không dùng logo, giao diện tờ báo hay tổ chức có thật để video trông như tin của họ. Số liệu phải có nguồn, ghi nguồn trong mô tả. Giọng máy thì nhắc người dùng bật nhãn nội dung AI khi đăng. Không tự đăng.
