---
name: style-app-ios
description: Dựng giao diện ứng dụng theo phong cách iOS sạch cho web app (HTML/CSS/JS, React, Vue) hoặc Flutter Cupertino - chữ mảnh, không viền, không đổ bóng, thẻ trong mờ, thanh tab có nút cộng, sheet trượt từ đáy, sáng/tối và màu chủ đạo tự chọn. Dùng khi người dùng muốn "làm app kiểu iOS", "web app giống iPhone", "giao diện app clean", "template app iOS", "làm lại UI app", "style giống TickMoney", kể cả khi họ chỉ đưa một mockup và nói "làm app như này". Nếu cần trang giới thiệu sản phẩm thì dùng style-landing-page.
---

# style-app-ios

Chọn bản theo nền tảng, chép vào dự án rồi thay nội dung mẫu:

```bash
cp -R ~/.claude/skills/style-app-ios/assets/web/. <thư-mục-web>/       # mở index.html là chạy
cp ~/.claude/skills/style-app-ios/assets/flutter/*.dart <app>/lib/     # Flutter 3.35 trở lên, cần cupertino_icons
```

| | Web | Flutter |
|---|---|---|
| Màu | `palette.js` | `palette.dart` |
| Thành phần | `app.css` | `widgets.dart` |
| Khung tab | trong `index.html` | `tab_pager.dart` |
| Mẫu chạy được | `index.html` | `main.dart` (đừng chép đè `main.dart` đã có) |

Dự án React hoặc Vue: giữ `palette.js` và `app.css`, chuyển khối HTML trong `index.html` thành component, không viết lại CSS.

## Nguyên tắc

- **Chữ mảnh.** Mọi chữ nặng 400. Phân cấp bằng cỡ và màu: `text`, `text2`, `text3`.
- **Không viền, không đổ bóng, không vạch ngăn dòng.** Thẻ trong mờ nổi lên nhờ nền chuyển sắc nhẹ.
- **Một màu chủ đạo sinh ra tất cả.** Lấy màu từ `palette`, không ghi mã màu trong màn hình. Chữ màu nhấn dùng `accent-text` (đã đạt 4,5:1), không dùng `accent`.
- **Màu có nghĩa:** `good` cho tăng, thu; `danger` cho xóa; `warn` cho sắp vượt mức. Luôn kèm dấu hoặc chữ, không chỉ dựa vào màu.
- **Mỗi màn hình một thứ to nhất**, đặt trong thẻ `hero`.

## Số đo

| Thành phần | Giá trị |
|---|---|
| Lề trang | 20 |
| Bo góc | thẻ 22, thẻ chính 24, nút 26, sheet 20 |
| Cỡ chữ | tiêu đề lớn 32, số lớn 36, mục 18, dòng 17, phụ 14, nhãn tab 10,5 |
| Dòng danh sách | cao tối thiểu 56, dòng nhập 52 |
| Nút chính | cao 52, rộng hết lề |
| Vùng chạm | tối thiểu 44×44 |
| Icon trong vòng tròn | vòng 38, icon bằng nửa vòng |
| Chuyển động | nút mờ 50% khi nhấn; tab và sheet 380ms, thanh chọn 220ms, giảm tốc về cuối |

## Hành vi kiểu iOS

- Tối đa 5 mục ở thanh tab. Nút cộng ở giữa không phải tab: nó mở sheet và giữ nguyên trang đang xem.
- Bấm tab thì trang mới trượt vào từ phía của tab đó. Mỗi tab giữ trạng thái và vị trí cuộn. Bấm lại tab đang mở thì về trang gốc.
- Tạo và sửa mở bằng sheet, có "Hủy" bên trái, nút chính ở đáy và khóa tới khi đủ dữ liệu. Xem chi tiết thì đẩy trang con.
- Xóa thì hỏi lại bằng action sheet, nút nói rõ việc: "Xóa danh mục", không phải "Đồng ý".
- Lần tải đầu hiện vòng quay; tải lại giữ nguyên nội dung cũ. Lỗi nói bằng lời thường kèm nút "Thử lại".
- Trạng thái trống có một câu giải thích và một nút.
- Web: ô nhập cỡ chữ từ 16px để Safari không tự phóng to, chừa `safe-area-inset`, cao `100dvh`.

## Quy trình

1. Liệt kê màn hình và việc chính của từng màn. Chỉ làm những gì được yêu cầu, **không bịa thêm** tính năng hay số liệu.
2. Chép mẫu, đổi màu chủ đạo, dựng từng màn bằng thành phần có sẵn. Thiếu thành phần thì viết thêm theo đúng số đo trên.
3. Chụp và xem từng màn ở cả sáng lẫn tối, máy nhỏ (375×667) và cỡ chữ lớn.
4. Kiểm tra: không tràn chữ, vùng chạm đủ 44, nút chỉ có icon phải có nhãn cho trình đọc màn hình, máy bật giảm chuyển động thì không trượt.
