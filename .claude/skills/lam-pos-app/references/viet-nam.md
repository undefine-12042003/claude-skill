# Đặc thù Việt Nam

Tra ngày 28/12/2026. Quy định thuế đổi thường xuyên: tìm lại trước khi làm, và nhờ kế toán/đơn vị hóa đơn xác nhận. Đây không phải tư vấn pháp lý.

## Hóa đơn điện tử
- Nghị định **254/2026/NĐ-CP** có hiệu lực 01/07/2026, thay Nghị định 123/2020 và 70/2025. Nhiều bài trên mạng vẫn dẫn Nghị định 70, đừng dùng làm căn cứ hiện hành.
- Hộ, cá nhân kinh doanh doanh thu từ 1 tỷ đồng/năm: phải dùng hóa đơn có mã của cơ quan thuế hoặc hóa đơn khởi tạo từ máy tính tiền kết nối cơ quan thuế. Từ 500 triệu đến dưới 1 tỷ: tự nguyện.
- Nguồn tóm tắt: https://thuvienphapluat.vn/ma-so-thue/phap-luat-thue/nghi-dinh-702025ndcp-hoa-don-chinh-thuc-het-hieu-luc-tu-0172026-227602.html . Chi tiết kỹ thuật phải đọc văn bản gốc.

Làm app: tích hợp qua nhà cung cấp hóa đơn điện tử, đặt sau interface `InvoiceProvider`. Trạng thái tách khỏi thanh toán: chưa phát hành → đang gửi → đã phát hành / lỗi. Mất mạng thì xếp hàng và cảnh báo khi sắp quá hạn. Màn hình danh sách lọc theo trạng thái, phát hành lại hàng loạt; hóa đơn sai xử lý bằng điều chỉnh/thay thế, không xóa.
Ở thanh toán có mục "Khách lấy hóa đơn": mã số thuế, tên, địa chỉ, email; mặc định khách lẻ.

## Chuyển khoản QR
Dùng mã theo chuẩn VietQR có sẵn số tiền và nội dung = mã đơn ngắn không dấu. Tạo được mã không có nghĩa là biết tiền đã về: cần API/webhook của ngân hàng hoặc cổng thanh toán. Đối chiếu số tiền và mã đơn; thiếu, thừa, sai nội dung vào danh sách chờ xử lý.

## Hiển thị
Tiền `45.000đ`, ngày `28/12/2026`, giờ 24h, múi giờ Asia/Ho_Chi_Minh, lưu UTC. Mệnh giá đếm két: 500.000, 200.000, 100.000, 50.000, 20.000, 10.000, 5.000, 2.000, 1.000.
Tìm kiếm bỏ dấu, xử lý riêng đ→d; chuẩn hóa Unicode NFC (dữ liệu từ macOS có thể là NFD).

## Từ dùng trên nút
Gửi bếp · Tạm tính · Thanh toán · Tiền khách đưa · Tiền thừa · Mang đi · Tại chỗ · Chuyển bàn · Gộp bàn · Tách đơn · Trả món · Mở ca · Đóng ca. Tránh lẫn tiếng Anh, trừ từ nhân viên đã quen (order, bill, topping, size).
Hỗ trợ tiếng Anh cho khách QR/kiosk ở điểm du lịch.

## Dữ liệu khách
Chỉ xin số điện thoại khi cần tích điểm hoặc giao hàng, nói rõ mục đích, có cách xóa. Kiểm tra quy định bảo vệ dữ liệu cá nhân hiện hành trước khi làm CRM.
