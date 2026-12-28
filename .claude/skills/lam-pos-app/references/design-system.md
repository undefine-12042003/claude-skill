# Design system

Đây là bộ màu mẫu riêng, không phải màu PosApp. Đổi `primary` theo thương hiệu quán rồi chạy lại `scripts/contrast.py`.

## Màu
| Token | Sáng | Tối | Dùng cho |
|---|---|---|---|
| bg | #F4F6F5 | #111716 | Nền |
| surface | #FFFFFF | #1B2322 | Thẻ, cột đơn |
| text | #17211F | #E8EEEC | Chữ chính |
| muted | #55635F | #A3B1AD | Chữ phụ |
| border | #E3E8E6 | #2B3634 | Đường mảnh, trang trí |
| line | #84918D | #71807B | Viền ô nhập (≥ 3:1) |
| primary | #0F6B5C | #5CC9B4 | Hành động chính |
| on-primary | #FFFFFF | #06231E | Chữ trên primary |
| primary-soft | #E2F1ED | #1C3B35 | Mục đang chọn |

Trạng thái (chữ / nền, giao diện sáng): Trống #55635F/#FFFFFF · Có khách #0F6B5C/#E2F1ED · Chờ duyệt #7A3E00/#FFEFD9 · Chờ thanh toán #1F4E9E/#E6EEFB · Trễ, hủy #A61B1B/#FDE8E8. Luôn kèm chữ.

Mỗi màn hình chỉ một nút nền `primary`. Nút còn lại dùng viền hoặc nền nhạt. Đỏ chỉ dành cho hủy, xóa, trễ.

## Chữ
Dùng font hệ thống hoặc Be Vietnam Pro/Inter (đủ dấu tiếng Việt, đóng gói sẵn trong app để không phụ thuộc mạng). Số tiền bật `tabular figures` và căn phải.
Cỡ: tổng tiền 28/700 · tiêu đề 22/700, tiêu đề khối 18/700 · tên món 15/600 · nội dung 15/400 · phụ 13. Chiều cao dòng tối thiểu 1.35 để dấu không chạm. KDS nhân 1.4.

## Khoảng cách, kích thước
Thang 4, 8, 12, 16, 24, 32, 48; cách dùng, ba mức mật độ và ba bộ màu ở `khoang-trang-style.md`. Bo góc 16 (thẻ), 12 (nút), 24 (hộp thoại). Vùng chạm 48, nút tiền 56, phím số 64. Hai nút nguy hiểm và thường dùng cách nhau ít nhất 12.

## Bố cục theo chiều rộng cửa sổ
Dựa vào chiều rộng, không dựa vào hệ điều hành, vì cửa sổ desktop có thể thu nhỏ và iPad có thể chia đôi.

| Rộng (dp) | Điều hướng | Gọi món | Cột lưới |
|---|---|---|---|
| < 700 | Thanh đáy | Lưới, giỏ là màn riêng | 2 |
| 700–1023 | Thanh icon trái | Lưới + đơn 320; nhóm món thành hàng ngang | tự lấp, ô tối thiểu 148 |
| ≥ 1024 | Thanh bên | Nhóm 168 + lưới + đơn 360 | tự lấp, ô tối thiểu 164 |

Khi xoay hoặc đổi cỡ cửa sổ, giữ nguyên đơn đang nhập.

## Phím tắt desktop
F2 tìm món · F4 khách hàng · F8 gửi bếp · F9 thanh toán · Esc đóng · Enter xác nhận · +/− số lượng. Trên macOS thêm ⌘ tương ứng (⌘F, ⌘Enter) vì hàng phím F thường bị hệ thống dùng. Hiện phím trong tooltip.

## Phản hồi
Chạm có phản hồi dưới 100ms. Chuyển động 120–200ms, tôn trọng cài đặt giảm chuyển động. Rung nhẹ khi thêm món (điện thoại). Âm riêng cho: đơn mới, quét đúng, quét lỗi.
