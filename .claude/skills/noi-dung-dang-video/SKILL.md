---
name: noi-dung-dang-video
description: Soạn nội dung đăng video tiếng Việt cho YouTube và TikTok vào file txt để chép dán - tiêu đề, mô tả có mốc chương và nguồn, thẻ tag, hashtag, caption, bình luận ghim, cài đặt khi đăng - và tự kiểm tra giới hạn ký tự. Dùng khi người dùng cần "tiêu đề video", "title", "mô tả youtube", "caption tiktok", "hashtag", "SEO video", "nội dung đăng", kể cả khi họ chỉ nói "viết giúp phần đăng cho video này".
---

# noi-dung-dang-video

Kết quả là một file `noi_dung_dang.txt`. Người dùng mở file, chép từng khối và dán, nên mỗi khối phải dán được nguyên vẹn: không markdown, không ghi chú xen vào.

## Quy trình

1. Đọc lời đọc hoặc `.srt`, và phần nguồn trong kịch bản. Chỉ viết điều video thật sự nói.
2. Chép `assets/mau.txt` thành `<dự-án>/xuat/noi_dung_dang.txt`, thay hết các chỗ `{{...}}`. Giữ nguyên dòng `=====` và tên mục trong `[...]` vì công cụ kiểm tra dựa vào đó. Mục không áp dụng thì bỏ.
3. Lấy mốc chương từ thời gian thật (bảng `check` của `video-hd-w5n`, hoặc `.srt`), không ước lượng.
4. Kiểm tra, sửa đến khi báo đạt:

```bash
node ~/.claude/skills/noi-dung-dang-video/scripts/kiem.mjs <dự-án>/xuat/noi_dung_dang.txt <dự-án>/xuat/video.mp4
```

## Viết thế nào

**Tiêu đề YouTube:** 3 phương án khác góc (câu hỏi, con số, nghịch lý), bản khuyên dùng đứng đầu. Dưới 70 ký tự, từ khóa chính ở nửa đầu. Không viết hoa cả câu, không hứa quá nội dung.

**Mô tả YouTube:** hai câu đầu hiện trong kết quả tìm kiếm nên phải tự đứng được và có từ khóa. Sau đó là nội dung, mốc chương, nguồn, lời mời bình luận. 3-5 hashtag ở cuối; YouTube tự chọn tối đa ba cái để hiện gần tiêu đề.

**Thẻ tag:** từ khóa người ta gõ thật, cả có dấu lẫn không dấu, cách nhau bằng dấu phẩy.

**Caption TikTok:** dòng đầu là câu móc dưới 100 ký tự vì phần sau bị ẩn. Giọng nói chuyện, ngắn hơn YouTube nhiều. Kết bằng một câu hỏi dễ trả lời. Tối đa 5 hashtag: 1-2 rộng, 2-3 đúng chủ đề. Không để link, vì caption TikTok không bấm được.

**Bình luận ghim:** một câu hỏi khiến người xem kể chuyện của họ.

**Cài đặt:** nêu tên file ảnh bìa, phụ đề, danh mục. Hai mục nhãn nội dung AI và "dành cho trẻ em" do người dùng quyết; nhắc họ nếu giọng đọc là giọng máy, đừng tự khẳng định.

## Giới hạn công cụ đang dùng

| | YouTube | TikTok |
|---|---|---|
| Tiêu đề | 100 ký tự (cảnh báo từ 70) | không có ô riêng, là dòng đầu caption |
| Mô tả, caption | 5000 **byte** (chữ có dấu tốn 2-3 byte) | 2200 ký tự, tính cả hashtag |
| Tag, hashtag | 500 ký tự thẻ tag | 5 hashtag |
| Chương | bắt đầu 0:00, ít nhất 3, mỗi chương từ 10 giây | |

Tra ngày 24/12/2026. Yêu cầu về chương lấy từ trang trợ giúp YouTube; các số còn lại từ nguồn bên thứ ba, có chỗ không thống nhất nên lấy mức chặt nhất. Nền tảng báo khác thì tin nền tảng và sửa `scripts/kiem.mjs`.
