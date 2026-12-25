---
name: thumbnail-video
description: Làm ảnh bìa (thumbnail) cho YouTube 16:9 và TikTok 9:16 bằng hình phẳng, chữ to có dấu tiếng Việt, kèm bảng xem thử ở cỡ nhỏ và tự kiểm tra chữ tràn hay bị nút che. Dùng khi người dùng cần "thumbnail", "ảnh bìa video", "ảnh đại diện video", "cover TikTok", "làm lại thumbnail", kể cả khi họ chỉ đưa video hoặc tiêu đề và nói "làm ảnh cho video này".
---

# thumbnail-video

Viết `thumb.json`, công cụ vẽ ra ảnh JPG. Cần Node >= 22, Google Chrome, ffmpeg.

```bash
T=~/.claude/skills/thumbnail-video/scripts/thumb.mjs
node $T init <dự-án>    # tạo thumb.json mẫu chạy được ngay
node $T make <dự-án>    # ra <dự-án>/xuat/thumbnail_youtube_1.jpg, thumbnail_tiktok_1.jpg...
```

`make` in cảnh báo và tạo `<dự-án>/xem_thumbnail_nho.png`: ảnh thu nhỏ đúng cỡ người xem thấy khi lướt. Hãy mở cả ảnh lớn lẫn bảng này. Ảnh đẹp ở cỡ lớn mà không đọc được ở cỡ nhỏ là ảnh hỏng.

## Quy trình

1. Đọc kịch bản hoặc xem khung hình của video. Tìm **một** khoảnh khắc căng nhất: hỏng, bất ngờ, đối lập, câu hỏi.
2. Nghĩ 2 phương án khác nhau về ý, không chỉ khác màu: một bản đánh vào cảm xúc hoặc sự cố, một bản đánh vào câu hỏi hoặc lựa chọn. Khác ý thì so sánh mới biết người xem thích gì.
3. Mỗi phương án làm cho cả hai nền tảng. Bản TikTok xếp lại theo chiều dọc, không cắt từ bản ngang.
4. Chạy `make`, xem ảnh, sửa đến khi hết cảnh báo và đọc được ở cỡ nhỏ.

## Điều làm ảnh bìa hiệu quả

- **3-5 chữ, thật to.** Chữ bổ sung cho tiêu đề, không lặp lại: tiêu đề hỏi "AWS là gì?", ảnh nói "1 lỗi, sập khắp nơi".
- **Một nhân vật có cảm xúc rõ** và một vật chính, đều to. Từ ba vật nhỏ trở lên là thành rối.
- **Tương phản mạnh:** nền rực hoặc nền tối, chữ trắng hoặc vàng viền đen, một từ khóa đặt trong `box` đỏ.
- **Cùng phong cách với video:** dùng lại nhân vật và hình của dự án, để người bấm vào thấy đúng thứ được hứa.
- **Trung thực.** Không hứa điều video không có, không dùng logo hãng hay mặt người thật khi người dùng chưa cung cấp.

## Cú pháp

Tọa độ: YouTube 1920×1080, TikTok 1080×1920; `x`,`y` là **tâm**. Mục viết sau nằm trên.

| Mục | Ví dụ |
|---|---|
| Nền | `"bg": {"color":"#ffd400","color2":"#ff9d1e","rays":"rgba(255,255,255,.28)","center":[1400,560]}` |
| Hình có sẵn | `{"art":"person","x":1400,"y":640,"w":760,"half":true,"pose":"wow"}`: mọi hình và tùy chọn của `video-hd-w5n` (xem `references/board.md` của skill đó) |
| Hình trong dự án | `{"src":"hinh/server.svg","x","y","w","rotate","flip"}`: SVG, PNG, JPG |
| Chữ | `{"text":"SẬP\nKHẮP NƠI","x","y","size":280,"color":"#fff","rotate":-4}`; `box`: màu nền chữ; `stroke`: màu viền hoặc `false`; `align`: left, right |
| Nét nhấn | `{"shape":"arrow","from":[x,y],"to":[x,y],"bend":0.2}`; `circle`, `cross`, `check` với `x,y,w,h`; `rect` làm mảng màu; `color`, `stroke` |

Hình mặc định có viền trắng kiểu nhãn dán; tắt bằng `"outline": false`. Font riêng: đặt `"font"` ở gốc file (font phải cài trên máy).

## Vùng cần chừa

- **YouTube:** góc phải dưới bị nhãn thời lượng che. File dưới 2 MB (công cụ tự nén).
- **TikTok:** trên cùng, dưới cùng và mép phải có nút và caption; lưới trang cá nhân chỉ hiện phần giữa. Để chữ trong y 250-1470. TikTok không công bố con số chính thức, đây là mức chừa rộng tay.
