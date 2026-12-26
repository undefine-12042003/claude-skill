---
name: video-hd-w5n
description: Làm video whiteboard animation Full HD/4K kiểu kênh Web5ngay (Tri Kỷ Cảm Xúc) - bàn tay cầm bút vẽ nét rồi hình hiện màu, viết chữ, camera lia trên bảng trắng vô tận, có giọng đọc tiếng Việt và phụ đề .srt. Dùng khi người dùng muốn "làm video whiteboard", "video vẽ tay", "video animate kiểu web5ngay / w5n", "video giải thích có tay vẽ", "biến bài viết / kịch bản thành video hoạt hình", hoặc nhắc tới video-hd-w5n, kể cả khi họ chỉ đưa một chủ đề và nói "làm video kiểu đó".
---

# video-hd-w5n

Biến chủ đề hoặc kịch bản thành MP4 whiteboard animation. Bạn viết một file `board.json` (lời đọc + hình cần vẽ); engine lo giọng, căn giờ, bàn tay, camera, render.

Cần: Node >= 22, Google Chrome, ffmpeg. Không cần `npm install`. Giọng mặc định là VieNeu-TTS chạy trên máy.

```bash
W=~/.claude/skills/video-hd-w5n/scripts/w5n.mjs
node $W init   <dự-án>                      # tạo board.json mẫu chạy được ngay
node $W voice  <dự-án>                      # tạo giọng (chỉ tạo lại câu đã đổi)
node $W check  <dự-án>                      # bảng thời gian + cảnh báo chồng chữ, tràn khung, đứng hình
node $W still  <dự-án> xem.jpg [1.5,3,8]    # bảng ảnh; bỏ mốc = cuối mỗi nhịp
node $W render <dự-án> video.mp4 [--scale 2] [--jobs 4]   # 1080p; --scale 2 = 4K; kèm .srt
node $W art    <dự-án>                      # art.jpg: xem mọi hình có sẵn
```

## Quy trình

1. **Chốt đầu vào.** Chủ đề, độ dài, giọng. Thiếu thì tự chọn mặc định hợp lý (60-90 giây, giọng Hải Đăng) và nói rõ, đừng hỏi dồn.
2. **Viết lời trước, hình sau.** Trong phong cách này lời dẫn dắt, hình chạy theo. Văn nói, xưng hô thân mật, mỗi nhịp 1-2 câu (khoảng 5-10 giây). Viết số bằng chữ để giọng đọc đúng. Mở bằng một câu hỏi hoặc điều nghịch lý; kết bằng một ý để nhớ. Số liệu hay nghiên cứu phải có nguồn thật.
3. **Phân cảnh vào `board.json`.** Đọc [references/board.md](references/board.md) để biết cú pháp, và [references/phong-cach.md](references/phong-cach.md) để biết nhịp, bố cục, màu. Bắt đầu từ `init` rồi thay nội dung.
4. **`voice` rồi `check`.** Sửa hết cảnh báo, hoặc biết chắc vì sao bỏ qua.
5. **`still` và nhìn ảnh thật sự.** Xem cuối mỗi nhịp, thêm vài mốc giữa lúc đang vẽ. Tìm: chữ bị che, hình lệch, khung trống quá nửa, nhân vật cụt.
6. **`render`,** rồi trích vài khung từ MP4 và dùng ffprobe kiểm tra độ dài, có tiếng. Gửi video kèm ghi chú ngắn.

## Những điều làm nên phong cách

- **Mỗi khái niệm được vẽ đúng lúc nó được nhắc tới.** Dùng `"at": "cụm từ trong lời đọc"` để neo hình vào lời. Đây là thứ giữ mắt người xem, quan trọng hơn hình đẹp.
- **Có tiếng là có nét vẽ (bắt buộc).** Tiếng vừa cất lên thì tay phải bắt đầu vẽ ngay, và vẽ liên tục đến hết câu. Không bao giờ để khung trống hay hình đứng yên khi đang có giọng đọc. Engine tự lo phần lớn (`lienTuc`, xem board.md): lia máy trong lúc im tiếng, vẽ trước hình không neo `at`, kéo dài nét, thêm gạch chân, tô dạ quang, khung, tia sáng. Nhưng nét nhấn chỉ để lấp chỗ hở: nhịp dài hơn 8 giây thì phải có từ 3 thứ để vẽ trở lên.
- **Mục đầu của mỗi nhịp đừng neo `at` vào cụm từ ở giữa hay cuối câu.** Đó là nguyên nhân chính gây khung trống. Muốn giữ chữ chốt tới cuối câu thì đặt một hình không có `at` để vẽ trong lúc chờ.
- `check` in ra "Có tiếng X s, trong đó tay không vẽ Y s". Y phải dưới 12% của X và không còn dòng "CÓ TIẾNG MÀ KHÔNG VẼ". Chưa đạt thì chưa render.
- **Tích lũy, không xóa.** Hình cũ ở lại khi hình mới xuất hiện cạnh nó; đầy khung thì lia sang `frame` mới. Tránh `fade` trừ khi thật cần.
- **Chữ là từ khóa,** 2-5 từ, không chép lại lời đọc.
- **Nền trắng, hình phẳng màu tươi.** Hình ghép nhiều món (người + bàn + cây + mảng nền `blob`) trông giàu hơn hẳn một biểu tượng lẻ.

## Hình minh họa

Theo thứ tự ưu tiên:
1. `art` có sẵn: nhân vật đổi được dáng, tóc, màu áo, nét mặt; hơn 20 đồ vật. Ghép nhiều cái trong một `draw`.
2. Tự vẽ SVG phẳng vào thư mục dự án rồi dùng `src`. Hình dùng lại nhiều thì thêm hàm vào `scripts/art.mjs`.
3. Ảnh người dùng đưa (SVG tốt nhất; PNG/JPG nền trắng hoặc trong suốt cũng được, engine tự tách nét).

Muốn tải hình từ mạng thì hỏi người dùng trước và kiểm tra giấy phép. Không chép hình, tay vẽ, nhạc, logo hay lời của Web5ngay: skill này học kỹ thuật, không sao chép nội dung.
