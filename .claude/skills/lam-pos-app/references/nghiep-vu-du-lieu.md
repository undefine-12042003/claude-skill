# Nghiệp vụ và dữ liệu

## Bảng chính
store, area, table · category, product, variant(giá, mã vạch, đơn vị), modifier_group(min,max), modifier · order(kênh, bàn, trạng thái), order_line(**tên và giá lúc bán**), line_modifier · kitchen_ticket(trạm, trạng thái) · payment(phương thức, số tiền, idempotency_key, trạng thái) · shift, cash_count · user, role, permission · stock_move · print_job · audit_log · sync_outbox

Khóa chính sinh tại máy (UUIDv7/ULID) để tạo được khi offline. Số hóa đơn hiển thị là trường khác, có tiền tố máy (vd A-000123) để hai máy offline không trùng.

## Trạng thái đơn
`draft → open → awaiting_payment → paid`, nhánh `pending_approval` (QR), `cancelled`. Hoàn tiền là chứng từ mới tham chiếu đơn cũ, không sửa đơn đã `paid`.

## Tính tiền
VND là số nguyên đồng. Thứ tự mặc định, cho cấu hình và thống nhất với kế toán của quán:
1. dòng = (giá biến thể + tổng topping) × số lượng
2. trừ giảm giá dòng
3. tạm tính = tổng các dòng
4. trừ giảm giá đơn (không vượt tạm tính)
5. cộng phụ thu/phí dịch vụ
6. thuế (đã gồm trong giá, hoặc cộng thêm)
7. tổng

Phần trăm: làm tròn nửa lên tới đồng. Khi phân bổ giảm giá đơn xuống dòng, phần dư dồn vào dòng lớn nhất để tổng khớp. Số lượng cân ký lưu gram nguyên.

Test bắt buộc: giảm 100%; giảm lớn hơn tổng; giảm % ra số lẻ; topping × số lượng; thanh toán nhiều nguồn; tách đơn rồi cộng lại bằng đơn gốc.

## Offline
1. Mọi thao tác ghi SQLite trước, giao diện đọc từ SQLite.
2. Cùng transaction, ghi một dòng `sync_outbox`.
3. Tiến trình nền gửi, thử lại giãn dần. Máy chủ xử lý trùng theo id.
4. Kéo thay đổi về theo con trỏ phiên bản, không theo giờ máy trạm.

Xung đột: đơn hàng gộp theo **sự kiện** (thêm dòng, trả dòng) thay vì ghi đè cả đơn; menu và giá lấy theo máy chủ; tồn kho là tổng các `stock_move`, không gửi số tồn tuyệt đối. Hai máy cùng thanh toán một đơn khi mất mạng: giữ cả hai khoản, đánh dấu cần xử lý, không tự xóa tiền.
QR chuyển khoản và thẻ cần mạng để xác nhận; khi offline phải nói rõ.

## Quyền
Quyền theo hành động: sửa giá, giảm giá quá X%, trả món đã gửi, hủy đơn, mở két, xem doanh thu, đóng ca người khác, hoàn tiền. Thiếu quyền thì quản lý nhập PIN tại chỗ, duyệt đúng một hành động. PIN lưu dạng băm (Argon2id/bcrypt), khóa tạm sau nhiều lần sai. Máy chủ kiểm tra quyền lần nữa.

Nhật ký chỉ thêm: ai, máy nào, lúc nào, hành động, trước/sau, lý do, người duyệt.

## Bảo mật
Không lưu số thẻ, CVV. Token để trong kho khóa hệ điều hành (Keychain, Keystore, DPAPI, libsecret). HTTPS. Webhook thanh toán phải kiểm chữ ký, số tiền và chống gửi lại. Mất máy thì thu hồi thiết bị từ xa. Có sao lưu và **đã thử khôi phục**.

## Kho
Bán món trừ nguyên liệu theo công thức; trừ lúc gửi bếp hoặc lúc thanh toán (chọn một). Cho tồn âm kèm cảnh báo, đừng chặn bán vì kho nhập chậm.

## Lộ trình
MVP: menu, bàn, gọi món, thanh toán, in, ca, báo cáo ngày, offline. Đợt 2: KDS, QR order, kho, khuyến mãi, hóa đơn điện tử. Đợt 3: chuỗi, tích điểm, đối tác giao hàng, kiosk, API.
Nếu khách thuộc diện phải dùng hóa đơn máy tính tiền thì đưa phần hóa đơn vào MVP.
