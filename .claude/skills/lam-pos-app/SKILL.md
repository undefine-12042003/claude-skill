---
name: lam-pos-app
description: Thiết kế và lập trình app POS bán hàng (nhà hàng, cafe, bán lẻ, spa, tính giờ) cho Android, iOS, macOS, Windows, Linux và web, theo các mẫu UI đúc kết từ PosApp.vn. Dùng khi người dùng nói "lam-pos-app", "làm app POS", "app bán hàng", "phần mềm tính tiền", "màn hình thu ngân", "sơ đồ bàn", "app order", "KDS/màn hình bếp", "QR order", "chốt ca", "in bill, in bếp", hoặc muốn làm app giống PosApp, KiotViet, Sapo, kể cả khi chỉ cần một màn hình lẻ hoặc muốn giao diện POS sạch, thoáng hơn (khoảng trắng, căn lề, style).
---

# Làm app POS đa nền tảng

Skill này chứa: mẫu UI và luồng thao tác quan sát từ PosApp.vn (tháng 12/2026), quy tắc khoảng trắng và style đúc kết từ các mẫu POS trên Dribbble, các chỗ nên làm tốt hơn, và cách triển khai một mã nguồn cho 5 hệ điều hành. Trả lời người dùng bằng tiếng Việt đơn giản.

## Nguyên tắc bản quyền
Học **bố cục, luồng, cách tổ chức thông tin**. Không chép logo, tên, icon, ảnh, văn bản hay bộ nhận diện vàng cam của PosApp, cũng không chép nguyên một mẫu Dribbble. App làm ra phải có tên, màu, icon riêng để khách không nhầm và để qua được kiểm duyệt kho ứng dụng. Nếu người dùng muốn "giống hệt", giữ luồng và thay nhận diện.

## Đọc file nào
| Việc | File |
|---|---|
| Thiết kế, sửa một màn hình | `references/man-hinh.md` |
| Làm giao diện sạch, thoáng: khoảng trắng, căn lề, mật độ, bộ màu | `references/khoang-trang-style.md` |
| Màu, chữ, kích thước, bố cục theo cỡ màn hình | `references/design-system.md` |
| Chọn công nghệ, build từng hệ điều hành, máy in, thiết bị | `references/nen-tang.md` |
| Dữ liệu, tính tiền, offline, đồng bộ, phân quyền, ca | `references/nghiep-vu-du-lieu.md` |
| Hóa đơn điện tử, QR chuyển khoản, đặc thù Việt Nam | `references/viet-nam.md` |
| Biết PosApp thực sự làm gì, nguồn ở đâu | `references/quan-sat-posapp.md` |
| Xem/chạy mẫu giao diện đã kiểm thử | `assets/mau-pos.html` |
| Tìm khoảng cách lệch chuẩn trong mã nguồn | `python scripts/kiem-khoang-trang.py <file hoặc thư mục>` |
| Kiểm tra tương phản khi đổi màu | `python scripts/contrast.py '#chữ' '#nền'` |

Chỉ đọc file cần cho việc đang làm.

## Quy trình
1. **Chốt phạm vi.** Cần biết: ngành (F&B, bán lẻ, spa, tính giờ), ai dùng (thu ngân, phục vụ, bếp, chủ), thiết bị thật đang có, máy in. Thiếu thì hỏi một lượt ngắn. Người dùng muốn làm luôn thì mặc định: quán cafe một chi nhánh, Flutter, thu ngân dùng máy tính bảng hoặc PC, phục vụ dùng điện thoại, máy in LAN 80mm.
2. **Cho xem giao diện sớm.** Sao chép `assets/mau-pos.html`, đổi tên, màu, menu theo quán, chọn `data-theme` và `data-density`, rồi gửi. Chốt giao diện xong thì bỏ nút *Giao diện*. Sửa trên mẫu này rẻ hơn nhiều so với sửa app.
3. **Làm lõi trước khi làm nhiều màn hình.** Tính tiền, đơn hàng, ghi local, hàng đợi in. Phần này sai là mất tiền thật, nên phải có test tự động.
4. **Làm một luồng trọn vẹn:** mở ca → chọn bàn → gọi món → gửi bếp → thanh toán → in → đóng ca. Chạy thông rồi mới thêm kho, khuyến mãi, CRM, chuỗi.
5. **Build và thử trên từng hệ điều hành** theo `nen-tang.md`. Chưa chạy thật trên hệ nào thì nói rõ là chưa kiểm thử hệ đó.

## Quy tắc UI cốt lõi
- **Khoảng trắng trước, đường kẻ sau.** Chỉ dùng thang 4, 8, 12, 16, 24, 32, 48. Trong nhóm gần hơn giữa các nhóm. Nền xám nhạt, mặt trắng, một màu nhấn, một nút nền đặc mỗi màn. Thoáng nhưng món bán chạy không được phải cuộn.
- **Ba cột cho máy thu ngân:** nhóm món | lưới món | đơn hàng. Tổng tiền và nút thanh toán luôn hiện, không bị cuộn mất. Điện thoại tách thành lưới món và giỏ hàng, nối bằng thanh tổng tiền dính đáy.
- **Một chạm là thêm món.** Chạm tiếp thì tăng số lượng. Chỉ mở hộp chọn khi món có size hoặc lựa chọn bắt buộc. Đây là thao tác lặp hàng trăm lần mỗi ca.
- **Hai hành động chính ở cuối đơn:** *Gửi bếp* (phụ) và *Thanh toán* (chính). Vị trí cố định để nhân viên quen tay.
- **Việc hiếm nằm trong menu ⋮:** chuyển bàn, gộp bàn, tách đơn, trả món, hủy đơn. Hủy và trả món cần lý do, quyền, và ghi nhật ký.
- **Trạng thái = màu + chữ + biểu tượng.** Màu đơn lẻ không đủ cho người mù màu và màn hình chói nắng.
- **Vùng chạm tối thiểu 48dp**, nút tiền và bàn phím số 56dp trở lên.
- **Luôn hiện trạng thái mạng, đồng bộ, máy in.** Mất mạng vẫn bán được. In lỗi thì báo và cho in lại, không chặn thanh toán.
- **Desktop không phải máy tính bảng phóng to:** có phím tắt, focus rõ, cuộn chuột, quét mã vạch không cần bấm vào ô nhập.

## Lỗi hay gặp
- Dùng số thực cho tiền. VND lưu bằng số nguyên đồng.
- Bấm Thanh toán hai lần tạo hai hóa đơn. Mỗi lần thanh toán cần khóa chống trùng.
- Coi "khách đưa ảnh chuyển khoản" là đã nhận tiền. Chỉ xác nhận khi ngân hàng/cổng thanh toán báo về, hoặc thu ngân tự xác nhận và có ghi nhật ký.
- Sửa giá món làm đổi hóa đơn cũ. Dòng đơn phải lưu lại tên và giá lúc bán.
- In tiếng Việt bằng font có sẵn của máy in ra ký tự lỗi. In dạng ảnh.
- Hứa in USB, Bluetooth trên mọi hệ. Khả năng mỗi hệ khác nhau, LAN là lựa chọn chung an toàn.

## Khi bàn giao
Kiểm tra: tổng tiền đúng với giảm giá + phụ thu + thuế; tắt mạng vẫn bán; mở lại app không mất đơn; bố cục ở 390, 820, 1280px; chữ không tràn với tên món dài; nền tối (nếu có); khoảng cách đúng thang. Nói rõ phần nào đã chạy thử, phần nào chưa.
