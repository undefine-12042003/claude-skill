---
name: lam-video
description: Quy trình trọn gói làm một video tiếng Việt từ chủ đề đến lúc sẵn sàng đăng - viết kịch bản, dựng video whiteboard, gửi người dùng duyệt, làm thumbnail YouTube và TikTok, soạn tiêu đề, mô tả, hashtag vào file txt. Dùng khi người dùng nói "làm video về...", "tạo 1 video", "làm trọn bộ video", "làm video để đăng YouTube/TikTok", hoặc đưa chủ đề, bài viết, kịch bản, file giọng đọc và muốn ra video đăng được. Nếu chỉ cần ảnh bìa thì dùng thumbnail-video, chỉ cần tiêu đề và mô tả thì dùng noi-dung-dang-video, chỉ cần dựng hình thì dùng video-hd-w5n.
---

# Làm một video, từ chủ đề đến bộ file để đăng

Skill này điều phối ba skill khác. Mỗi bước có skill riêng lo chi tiết, nên hãy gọi chúng thay vì tự làm lại:

| Bước | Skill | Kết quả |
|---|---|---|
| Dựng video | `video-hd-w5n` | `video.mp4`, `video.srt` |
| Ảnh bìa | `thumbnail-video` | `thumbnail_youtube_*.jpg`, `thumbnail_tiktok_*.jpg` |
| Nội dung đăng | `noi-dung-dang-video` | `noi_dung_dang.txt` |

## Thư mục

```
<dự-án>/
  kich_ban.md      lời đọc + nguồn số liệu
  board.json       phân cảnh, hình riêng, giọng đọc
  thumb.json
  xuat/            chỉ chứa thứ người dùng cần để đăng
```

Đặt dự án theo chỗ người dùng nói; không nói thì tạo `video/<ten-chu-de>/` trong thư mục đang làm việc. Đã có dự án cho chủ đề đó thì làm tiếp, không tạo mới và không ghi đè bản video cũ: đặt tên `video_v2.mp4`, để người dùng còn so sánh.

## Quy trình

1. **Chốt đầu vào.** Chủ đề, người xem, độ dài, giọng. Thiếu gì thì chọn mặc định và nói ra: người mới bắt đầu, 60-90 giây, giọng Hải Đăng. Chỉ hỏi khi không đoán được chủ đề.
2. **Kịch bản.** Viết `kich_ban.md`: lời đọc chia nhịp, câu mở gây tò mò trong 5 giây đầu, một ý chính để nhớ. Số liệu và sự kiện phải tra cứu, ghi link nguồn ở cuối file, vì chúng sẽ đi vào mô tả video. Không tìm được nguồn thì bỏ số đó.
3. **Dựng video** bằng `video-hd-w5n`, xuất vào `xuat/video.mp4`. Tự xem ảnh từng nhịp và khung hình trích từ MP4 trước khi gửi. Người dùng đưa file giọng riêng thì xin luôn lời nguyên văn: không có lời thì phụ đề và mốc vẽ chỉ là phỏng đoán.
   **Quy tắc bắt buộc: lúc nào có tiếng thì lúc đó phải đang vẽ.** Tiếng cất lên là tay bắt đầu vẽ ngay, không chờ tới từ khoá; không có đoạn nào nghe tiếng mà khung trống hoặc hình đứng yên. Khi phân cảnh, mỗi câu đọc phải có ít nhất một thứ để vẽ từ chữ đầu tiên, nhịp trên 8 giây có từ 3 thứ trở lên. Chạy `check` và chỉ render khi không còn dòng "CÓ TIẾNG MÀ KHÔNG VẼ" và thời gian tay không vẽ dưới 12% thời gian có tiếng. Sau khi render, trích khung ở 0,5 giây sau lúc bắt đầu của từng nhịp: khung nào cũng phải có nét vẽ hoặc bàn tay.
4. **Gửi video ngay** để người dùng xem trong lúc bạn làm tiếp. Ghi rõ những gì bạn chưa kiểm được, ví dụ bạn không nghe được cách đọc.
5. **Ảnh bìa** bằng `thumbnail-video`: 2 phương án YouTube, 2 phương án TikTok.
6. **Nội dung đăng** bằng `noi-dung-dang-video`.
7. **Gửi trọn bộ và xin duyệt.** Gửi ảnh bìa cùng file txt, rồi hỏi một câu: duyệt hay sửa gì. Khuyên một phương án ảnh bìa và một tiêu đề.

Video dựng ra mặc định là khổ ngang 16:9. Đăng lên TikTok vẫn được nhưng hình chỉ chiếm phần giữa màn hình, nên hãy hỏi người dùng có muốn làm bản dọc không. Bản dọc là một `board.json` riêng (1080×1920, có `burnSubs`), dùng chung giọng và hình, xếp lại bố cục, xuất ra `xuat/video_tiktok.mp4`.

## Khi người dùng góp ý

Sửa đúng phần bị góp ý rồi kiểm tra những thứ phụ thuộc vào nó:

- Đổi lời hoặc độ dài video: xuất lại, cập nhật `.srt`, mốc chương và số liệu trong `noi_dung_dang.txt`.
- Đổi tiêu đề: xem ảnh bìa có đang lặp lại y nguyên tiêu đề mới không.
- Đổi ảnh bìa: video và txt giữ nguyên.

Lặp lại đến khi người dùng nói duyệt. Skill này dừng ở bộ file: không tự đăng lên kênh, vì đăng là việc công khai và khó rút lại.

## Trước khi giao

- [ ] `xuat/` có đủ video, `.srt`, ảnh bìa hai cỡ, `noi_dung_dang.txt`
- [ ] Video có tiếng, đúng độ dài, chữ không bị che
- [ ] Có tiếng là có nét vẽ: `check` không báo "CÓ TIẾNG MÀ KHÔNG VẼ", không khung nào trống khi đang đọc
- [ ] Ảnh bìa đọc được ở cỡ nhỏ (đã xem `xem_thumbnail_nho.png`)
- [ ] `kiem.mjs` báo đạt, mốc chương khớp video cuối
- [ ] Tiêu đề và ảnh bìa không hứa điều video không có
