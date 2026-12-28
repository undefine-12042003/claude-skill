# Khoảng trắng, căn lề và style

Đúc kết từ 9 mẫu POS trên Dribbble (xem ngày 28/12/2026, nguồn ở cuối). Phần **Quan sát** là điều nhìn thấy trong ảnh. Phần **Quy tắc** là lựa chọn của skill này: số đo được chọn để dùng thật, không phải số đo chính thức của các mẫu.

## Mục lục
Quan sát · Thang khoảng cách · Căn lề · Mật độ · Tách khối · Thứ bậc · Công thức từng khối · Ba bộ màu · Không bắt chước · Tự kiểm · Nguồn

## Quan sát: vì sao các mẫu trông sạch
1. Nền xám rất nhạt, nội dung nằm trên mặt trắng. Ít đường kẻ, ít bóng đổ.
2. Một màu nhấn. Nó xuất hiện ở mục đang chọn, viền món đã có trong đơn và nút trả tiền.
3. Cột đơn rộng khoảng 1/4 đến 1/3 màn hình, cao hết khung, tổng tiền và nút ở đáy, giữa là khoảng trống.
4. Món đã chọn đổi viền ngay trên lưới và hiện số lượng, không cần nhìn sang giỏ.
5. Chữ ít cỡ. Phân cấp bằng độ đậm và màu xám, không bằng nhiều cỡ chữ.
6. Sơ đồ bàn vẽ ghế thành vạch bo tròn quanh bàn; bàn không dùng được thì mờ đi; chú thích màu nằm một góc.
7. Điện thoại: một nút chính to ở đáy, kèm số món và tổng tiền.

## Thang khoảng cách
Chỉ dùng: **4, 8, 12, 16, 24, 32, 48**. Cần số khác nghĩa là bố cục sai, đừng thêm số.

| Token | Thoáng | Vừa | Dày | Nằm ở |
|---|---|---|---|---|
| edge | 24 | 16 | 12 | Lề từ mép vùng nội dung vào |
| sec | 24 | 16 | 12 | Giữa hai khối khác nghĩa |
| gap | 16 | 12 | 8 | Giữa các thẻ cùng loại |
| pad | 16 | 12 | 12 | Từ mép thẻ vào chữ |
| trong nhóm | 4–8 | 4–8 | 4 | Tên món với giá, nhãn với ô nhập |

**Luật gần–xa:** khoảng trong nhóm < gap ≤ sec. Hai thứ thuộc về nhau phải gần nhau hơn hai thứ không thuộc về nhau. Nếu phải kẻ vạch mới phân biệt được hai nhóm, hãy tăng `sec` trước.

**Ai giữ khoảng cách:** khối cha đặt `gap` và `padding`. Khối con không tự đặt `margin` ngoài, nếu không khoảng cách sẽ cộng dồn và lệch. CSS dùng `gap`; Flutter dùng `spacing` của Row/Column hoặc `SizedBox`.

## Căn lề
- Tiêu đề, ô tìm, thẻ đầu tiên và chú thích cùng một mép trái.
- Mọi cột tiền căn phải, số cùng bề rộng (`tabular-nums`), thẳng hàng từ dòng món đến tổng.
- Thẻ có viền chọn: để sẵn viền trong suốt dày bằng viền chọn, nếu không thẻ sẽ nhảy khi chạm.
- Điện thoại lề 16. Cộng thêm vùng an toàn (tai thỏ, thanh vuốt) chứ không trừ vào 16.
- Màn rất rộng: giới hạn nội dung đọc khoảng 1040, không kéo dãn form. Lưới món thì cho thêm cột.

## Mật độ: chọn theo người dùng, không theo sở thích
| Mức | Khi nào |
|---|---|
| Thoáng | Khách tự gọi, quán dưới 40 món, màn hình lớn |
| Vừa | Thu ngân máy tính bảng, 40–120 món |
| Dày | Quầy đông, trên 120 món, thu ngân dùng chuột và bàn phím |

Giảm mật độ chỉ giảm khoảng trống. **Vùng chạm vẫn ≥ 48**, cỡ chữ giữ nguyên. Thu ngân cần thấy nhiều món mà không cuộn: khoảng trắng phục vụ tốc độ, không phải để trang trí. Nếu nhóm bán chạy nhất phải cuộn thì xuống một mức.

## Tách khối: mỗi ranh giới một cách
Ưu tiên theo thứ tự: (1) khoảng trống → (2) đổi nền xám/trắng → (3) đường mảnh 1px → (4) bóng. Không chồng hai cách, ví dụ vừa viền vừa bóng. Bóng chỉ dành cho thứ nổi thật: hộp thoại, tấm trượt.
Riêng ô nhập liệu luôn có viền tương phản ≥ 3:1, vì người dùng phải thấy chỗ để gõ.

## Thứ bậc
- Tối đa 4 cỡ chữ trên một màn, 2 độ đậm (400 và 600/700).
- Mỗi màn một thứ to nhất: gọi món là tổng tiền, thanh toán là tiền thừa, sơ đồ bàn là tên bàn.
- Một nút nền đặc. Tab, nhóm món đang chọn dùng nền nhạt + viền màu nhấn.
- Bo góc theo tầng: thẻ 16, nút 12, viên trạng thái bo tròn hết. Góc con nhỏ hơn góc cha.
- Icon một bộ nét, cùng độ dày, 24px, luôn kèm chữ ở thanh điều hướng.

## Công thức từng khối
- **Khung:** thanh bên trắng 104 | nội dung nền xám | cột đơn trắng 360 (320 dưới 1024), cao hết màn hình. Đầu trang cùng nền với nội dung, không kẻ vạch.
- **Nhóm món:** tên 15/600, dưới là "4 món" 13/400. Dọc khi ≥ 1024, hàng ngang cuộn khi hẹp hơn.
- **Thẻ món không ảnh:** cao tối thiểu 112, tên ở trên, giá dưới trái, số lượng dưới phải.
- **Thẻ món có ảnh:** quầy dùng ảnh vuông bên trái rộng khoảng 1/3 để giữ thẻ thấp; khách tự gọi dùng ảnh ngang phía trên, tỉ lệ 4:3. Ảnh cùng tỉ lệ, cùng kiểu nền; thiếu ảnh thì cả nhóm dùng thẻ chữ.
- **Dòng đơn:** đệm dọc 16, vạch mảnh giữa các dòng, bộ tăng giảm là viên xám 48 cao.
- **Khối tổng:** nền xám bo 16, cách mép cột 16, chứa tổng tiền và hai nút.
- **Bàn:** thẻ bo 16, ghế là vạch cao 8 ở trên và dưới, số vạch bằng số ghế. Trạng thái vẫn phải có chữ.
- **Phiếu đơn / KDS:** đầu phiếu nền trạng thái, thân trắng. Quá dài thì cắt và ghi "+2 món"; riêng KDS không bao giờ cắt.
- **Hộp thoại:** đệm 24, bo 24, các nhóm cách nhau 24, nhãn cách nút 12.
- **Màn trống:** một câu nói việc cần làm, một nút. Không cần hình minh họa.

## Ba bộ màu có sẵn trong `assets/mau-pos.html`
Đổi bằng `data-theme` và `data-density` trên thẻ `<html>`, hoặc bấm nút *Giao diện* để xem thử. Màu trạng thái giữ nguyên ở cả ba bộ.

| Bộ | primary sáng / tối | Hợp với |
|---|---|---|
| `reu` | #0F6B5C / #5CC9B4 | Cafe, trà, đồ ăn lành mạnh |
| `muc` | #22303F / #D5DEE8 | Nhà hàng, bán lẻ, chuỗi nhiều thương hiệu |
| `man` | #7A2E5D / #EBA6CC | Tiệm bánh, spa, làm đẹp |

Tránh lấy cam, đỏ, xanh dương làm primary vì trùng màu Chờ duyệt, Hủy, Chờ thanh toán. Thương hiệu bắt buộc dùng thì đổi màu trạng thái tương ứng.
Màu mới: chạy `scripts/contrast.py` cho chữ trên primary (≥ 4.5), primary trên primary-soft (≥ 4.5), viền ô nhập trên nền (≥ 3).

## Không bắt chước từ ảnh trình diễn
Ảnh Dribbble làm để đẹp, nhiều chỗ không dùng được ở quầy thật:
- Chữ và nút +/− quá nhỏ so với ngón tay.
- Xám nhạt trên trắng, bàn mờ gần như mất hẳn. Bàn không trống vẫn phải mở được đơn.
- Trạng thái chỉ bằng màu.
- Dữ liệu đẹp giả: tên món ngắn, giá "$4.99". Tiếng Việt có dấu và "1.250.000đ" dài hơn nhiều. Luôn thử tên món 50 ký tự.
- Ảnh món lớn chiếm chỗ ở màn thu ngân, chúng hợp với app khách tự gọi hơn.
- Thùng rác xóa ngay ở từng dòng. Món đã gửi bếp phải qua luồng trả món.
Không chép bố cục nguyên vẹn, tên, ảnh, icon hay bộ màu của một mẫu cụ thể.

## Tự kiểm
1. `python scripts/kiem-khoang-trang.py <file hoặc thư mục>` để tìm số lệch thang (CSS, HTML, Dart, JS/TS).
2. Nheo mắt nhìn ảnh chụp: phải thấy ngay ba khối và một nút nổi nhất.
3. Bỏ thử từng đường kẻ. Vẫn hiểu thì bỏ luôn.
4. Chụp ở 390, 820, 1280 với tên món dài, đơn 1 món và đơn 15 món.

## Nguồn
Trang tổng: https://dribbble.com/tags/pos-app (104 mẫu, đã xem kỹ 9)

| Mẫu | Đáng học |
|---|---|
| [Cirice, POS Dashboard](https://dribbble.com/shots/23369299-Cirice-POS-Dashboard) | Ba khối rõ, thẻ ngang có ảnh, viền món đã chọn, nút kèm tổng tiền |
| [Bitepoint, New order](https://dribbble.com/shots/22359224-Bitepoint-Restaurant-POS-System-New-order-Choose-Menu) | Nhóm món kèm số lượng, hộp tạo đơn ngắn |
| [Bitepoint, Orders](https://dribbble.com/shots/22371252-Bitepoint-Restaurant-POS-System-Orders-Payment) | Phiếu đơn đều nhau, phần dư gộp "+ món" |
| [Bitepoint, Table](https://dribbble.com/shots/23534669-Bitepoint-POS-App-Table-Management) | Bàn và ghế tối giản, tab tầng, chú thích |
| [cangkruk](https://dribbble.com/shots/21979333-cangkruk-POS-Customer-Ordering-Apps) | Một màu mực đậm, sơ đồ bàn trên điện thoại, giỏ hàng |
| [pointr.](https://dribbble.com/shots/21520448-pointr-POS-Mobile-App) | Danh sách món cho phục vụ, thanh tổng dính đáy |
| [Flavor!](https://dribbble.com/shots/21644682-Flavor-Customer-Ordering-App) | QR order: hiện rõ đang ngồi bàn nào |
| [Fooding](https://dribbble.com/shots/26576920-Fooding-Smart-POS-Mobile-App) | Ảnh món nền trong, nhiều khoảng trắng |
| [POS Mobile, UIX Maruf](https://dribbble.com/shots/27178122-Point-of-Sale-POS-Mobile-App-Design) | Hàng danh sách đều, một màu nhấn |
