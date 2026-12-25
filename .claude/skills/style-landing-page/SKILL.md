---
name: style-landing-page
description: Dựng landing page và trang phụ (chính sách, điều khoản, hỗ trợ) theo phong cách iOS phẳng, sạch - chữ mảnh, không viền, không đổ bóng, một màu nhấn, có sáng/tối. Dùng khi người dùng muốn "làm landing page", "trang giới thiệu app", "trang chủ sản phẩm", "trang chính sách bảo mật", "landing kiểu iOS", "clean UI cho web giới thiệu", "style giống TickMoney", hoặc muốn làm lại một landing đang rối. Nếu cần giao diện bên trong ứng dụng (web app hoặc Flutter) thì dùng style-app-ios.
---

# style-landing-page

HTML tĩnh, không framework, không bước build. Chép mẫu rồi sửa nội dung:

```bash
cp -R ~/.claude/skills/style-landing-page/assets/. <thư-mục-web>/
node ~/.claude/skills/style-landing-page/scripts/mau.mjs '#E8638C'   # in biến màu cho màu nhấn khác
```

| File | Nội dung |
|---|---|
| `assets/index.html` | Landing đủ khối, chữ mẫu đặt trong `[ngoặc vuông]` |
| `assets/trang-con.html` | Trang chữ dài: chính sách, điều khoản, hỗ trợ |
| `assets/landing.css` | Toàn bộ kiểu dáng của cả hai loại trang |
| `assets/landing.js` | Đổi sáng/tối, câu hook tự đổi. Trang con cũng dùng |

## Nguyên tắc

- **Chữ mảnh.** Mọi chữ `font-weight: 400`, kể cả h1 và nút. Phân cấp bằng cỡ chữ, màu và khoảng trắng.
- **Không viền, không đổ bóng, không vạch ngăn khối.** Tách khối bằng nền `--sf` trên `--bg`. Ngoại lệ duy nhất là vạch mảnh `--line` giữa các dòng của bảng.
- **Một màu nhấn.** `--acf` để tô nền nút, `--ac` cho chữ, `--acs` cho nền nhạt. Không dùng `--acf` làm màu chữ vì không đủ tương phản.
- **Bo tròn lớn:** nút và nhãn 999px, thẻ 20–28px, khung ảnh và khối CTA 32–36px.
- **Chữ hệ thống** (SF Pro trên máy Apple), tiêu đề ép sát chữ: -2px ở 68px, -1.2px ở 46px.
- **Biểu tượng** là SVG nét mảnh cùng một bộ, dùng `currentColor`. Không dùng emoji.
- **Chuyển động nhỏ:** 160–250ms, chỉ `opacity` và `transform`, tắt khi máy bật giảm chuyển động.

## Bố cục

Thanh trên dính → hero (nhãn, câu hook, một câu mô tả, nút, ảnh lớn) → 3 điểm chính → các bước → tính năng xen kẽ trái phải → bảo mật → hỏi đáp → CTA → chân trang. Bỏ khối nào không có nội dung thật.

- Câu hook hai dòng: dòng đầu nêu việc, dòng sau trong `<em>` nêu lợi ích và mang màu nhấn. Có từ 2 câu trở lên thì `landing.js` tự luân phiên cùng các thẻ bên dưới; chỉ có một câu thì xóa `.hook-dots` và `.phil-grid`.
- Mỗi khối một ý. Mô tả tối đa hai câu.
- Hero có một nút chính `btn-primary`. Các nút còn lại là `btn-dark` hoặc `btn-soft`.

## Quy trình

1. Hỏi hoặc tìm trong dự án: tên, app làm gì, màu nhấn, logo, ảnh màn hình, link tải, email liên hệ.
2. Chép mẫu, đổi biến màu bằng `mau.mjs`, thay hết phần trong `[ngoặc vuông]`.
3. **Không bịa.** Không tự thêm số người dùng, đánh giá, giải thưởng, tính năng hay link tải chưa có. Thiếu thì bỏ khối đó và báo lại.
4. Trang chính sách phải khớp với dữ liệu mà code thực sự gửi đi. Đọc code trước khi viết.
5. Kiểm tra: `grep -n '\[' *.html` không còn chữ mẫu; chụp ở 1280px và 390px, cả sáng lẫn tối; không cuộn ngang; mọi link và ảnh trả về 200 trên máy chủ thật.
