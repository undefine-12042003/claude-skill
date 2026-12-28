# Đặc tả màn hình

## Mục lục
Điều hướng · Sơ đồ bàn · Gọi món · Tùy chọn món · Thanh toán · Ca · KDS · QR order · Bán lẻ · Đặt lịch, tính giờ · Báo cáo · Cài đặt · Trạng thái đặc biệt

## Điều hướng theo vai trò
| Vai trò | Mở app vào | Thấy gì |
|---|---|---|
| Phục vụ | Sơ đồ bàn | Bàn, gọi món, trạng thái món |
| Thu ngân F&B | Sơ đồ bàn hoặc Tại quầy (nhớ lần cuối) | Bán hàng, đơn online, hóa đơn, ca |
| Thu ngân bán lẻ | Giỏ hàng, sẵn sàng quét mã | Bán hàng, trả hàng, ca |
| Bếp | KDS của trạm | Chỉ phiếu của trạm mình |
| Chủ | Tổng quan hôm nay | Báo cáo, cảnh báo, cài đặt |

Desktop/tablet ngang: thanh bên có nhãn. Điện thoại: thanh đáy tối đa 5 mục.

## Sơ đồ bàn
Bộ lọc: Tất cả, Đang mở, từng khu. Thẻ bàn: tên (lớn nhất), trạng thái bằng chữ, thời gian ngồi, tổng tiền, số khách.

| Trạng thái | Ý nghĩa | Chạm vào |
|---|---|---|
| Trống | Chưa có đơn | Tạo đơn |
| Có khách | Đơn đang mở | Mở đơn |
| Chờ duyệt | Đơn QR chưa xác nhận, xếp lên đầu | Duyệt / từ chối |
| Chờ thanh toán | Đã in tạm tính | Mở thanh toán |
| Đặt trước | Có lịch sắp tới | Xem lịch, nhận khách |

Bàn nhiều order hiện số order, chạm thì chọn order. Chuyển/gộp/tách theo 3 bước: chọn lệnh → chọn đích (làm mờ đích không hợp lệ) → xác nhận nêu rõ "Bàn 1 → Bàn 3" và lựa chọn in báo bếp.

## Gọi món
```
Rộng ≥1024                                  Điện thoại
┌──┬────────┬──────────────┬──────────┐    ┌──────────────┐
│n │ Nhóm   │ Tìm | Quét   │ Bàn 1    │    │ ‹ Bàn 1    ⋮ │
│a │ Cà phê │ ┌──┐┌──┐┌──┐ │ 2× Món   │    │ [Cà phê][Trà]│
│v │ Trà    │ │  ││  ││  │ │   ghi chú│    │ ┌────┐┌────┐ │
│  │ Bánh   │ └──┘└──┘└──┘ │ Tổng     │    │ └────┘└────┘ │
│  │        │              │[Gửi][TT] │    │ 3 món 85.000›│
└──┴────────┴──────────────┴──────────┘    └──────────────┘
```
- Dòng đơn: số lượng, tên, size/topping/ghi chú, thành tiền. Chạm mở sửa. Xóa có Hoàn tác 5 giây.
- Phân biệt món **chưa gửi** và **đã gửi**. Món đã gửi không sửa thẳng, phải trả món (có quyền, lý do, phiếu hủy cho bếp).
- Nút ghi đúng việc: "Gửi bếp (2)". Không có món mới thì tắt nút.
- Món hết hàng vẫn hiện, mờ, có chữ "Hết".
- Tìm không dấu: "ca phe sua" ra "Cà phê sữa"; hỗ trợ gõ tắt "cps".
- Ảnh món tùy chọn. Quán ít ảnh dùng ô chữ để chứa nhiều món hơn.

## Tùy chọn món
Tablet/desktop: hộp thoại rộng khoảng 560px. Điện thoại: tấm trượt từ đáy. Mỗi nhóm ghi "Chọn 1" hoặc "Tối đa 4"; chọn sẵn mặc định; nhóm bắt buộc chưa chọn thì cuộn tới và báo. Nút cuối kèm số tiền: "Thêm · 45.000đ". Đổi giá là quyền riêng, không để cạnh các lựa chọn thường.

## Thanh toán
Trái: chi tiết tiền (tạm tính, giảm giá, phụ thu, thuế, tổng). Phải: phương thức và nhập tiền.
- Tiền mặt: nút gợi ý đúng tổng và các mệnh giá làm tròn lên; tiền thừa là số lớn nhất; phím 0, 000, xóa.
- Chuyển khoản: mã QR kèm sẵn số tiền và mã đơn; trạng thái Đang chờ → Đã nhận; nút xác nhận tay có quyền.
- Thẻ: chờ kết quả từ máy, không tự coi là thành công khi hết giờ chờ.
- Nhiều phương thức: danh sách các khoản đã thu và "Còn thiếu".
- Khóa nút sau lần bấm đầu. Xong thì hiện tiền thừa, nút In lại, tự về đơn mới sau vài giây.

## Ca làm việc
**Mở:** tên ca, người mở, số dư đầu lấy từ ca trước.
**Đóng, 3 bước:** (1) cảnh báo đơn chưa thanh toán; (2) đếm két theo mệnh giá 500.000 → 1.000 và đối soát từng nguồn; (3) xem chênh lệch, bắt buộc lý do nếu khác 0, đóng và in.
Có thể chọn "đếm mù": nhân viên nhập số đếm trước khi thấy số hệ thống, giảm việc sửa cho khớp. Ca đã đóng không sửa, chỉ tạo phiếu điều chỉnh.

## KDS
Nền tối tùy chọn, chữ lớn đọc được từ 2m. Phiếu cũ nhất bên trái. Đầu phiếu: bàn/kênh, số phiếu, đồng hồ đếm. Mức chờ mặc định: dưới 5 phút thường, 5 đến 10 phút chú ý, trên 10 phút trễ (cho chỉnh theo trạm).
Chạm món = xong; chạm cả phiếu = xong hết; có "Gọi lại" phiếu vừa xong. Chế độ gom món: "Trà đào ×6: B1 ×2, B4 ×4". Món hủy hiện gạch kèm chữ HỦY và báo âm thanh, không tự biến mất.

## QR order
Web nhẹ, không bắt cài app hay đăng nhập. Mã QR chứa token bàn khó đoán, không để `ban=8` sửa được trên URL. Trả sau: đơn vào Chờ duyệt. Trả trước: chỉ vào bếp khi đã nhận tiền. Khách thấy: Đã gửi → Đã nhận → Đang làm → Xong.

## Bán lẻ
Giỏ hàng là vùng chính, không phải lưới ảnh. Quét mã thêm dòng, quét lại tăng số lượng, quét mã lạ báo âm khác và cho tạo hàng. Cần: đơn vị quy đổi (lon, lốc, thùng), biến thể size/màu, hàng cân ký, giữ đơn, trả hàng theo hóa đơn gốc.

## Đặt lịch, tính giờ
Lịch theo ngày-giờ, ngày-bàn, bàn-giờ; kéo thả trên màn lớn; chặn trùng giờ. Spa thêm nhân viên và liệu trình. Tính giờ: đồng hồ trên thẻ bàn, khung giá theo giờ, quy tắc làm tròn, tạm dừng có nhật ký.

## Báo cáo cho chủ
Đầu trang: doanh thu hôm nay so với cùng giờ hôm trước. Kế đến số đơn, trung bình/đơn, lợi nhuận gộp, món bán chạy, cảnh báo (lệch ca, hủy nhiều, sắp hết hàng). Bấm số nào cũng xuống được danh sách hóa đơn tạo ra số đó. Ghi rõ "cập nhật lúc 14:32" và chi nhánh chưa đồng bộ.

## Cài đặt máy in
Danh sách máy: tên, trạng thái, khổ giấy, nhóm món gửi tới. Mỗi máy có In thử. Thêm máy: tự dò LAN hoặc nhập IP.

## Trạng thái đặc biệt (mọi màn hình)
Đang tải (khung xương), rỗng (nói cách bắt đầu), lỗi (nói cách xử lý), mất mạng (vẫn bán), không đủ quyền (cho quản lý nhập PIN tại chỗ).
