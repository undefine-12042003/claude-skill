# Nghĩ ra thế giới và cảnh vật mới

Đọc trước khi chọn vật chính. File này trả lời câu "video này diễn ra ở đâu, và vì sao ở đó".

## Kênh mẫu làm điều này thế nào

Xem lại 23 video thì thấy năm đường đi. Học đường đi, không lấy lại đồ vật của họ.

| Đường đi | Cách làm | Hợp khi |
|---|---|---|
| **Vật gánh vật** | hai thứ sai tỉ lệ đè lên nhau | nghịch lý, ai gánh cho ai |
| **Cả bài là một hệ sống** | vườn, bếp lửa, đáy nước: mọi thứ trong đó đều có vai | dữ liệu vĩ mô, nhiều bên liên quan |
| **Cỗ máy một việc** | máy in, bảng lật số, thang máy: mỗi mốc là một lần máy chạy | lịch sử, danh sách, tuổi tác |
| **Mô hình trên bàn** | công ty, thành phố thu nhỏ, máy quay lao vào ra | hồ sơ doanh nghiệp |
| **Đồ trong nhà** | tủ, sổ tay, nồi: chuyện lớn kể bằng thứ mẹ hay dùng | tài chính cá nhân, gia đình |

Điểm chung: thế giới được chọn vì **động từ**, không vì chủ đề. Video về nợ không cần ngân hàng; nó cần chỗ mà thứ gì đó vơi hoặc đầy.

## Quy trình 10 phút

1. **Rút động từ** của câu quan trọng nhất: rò, gánh, nuốt, đợi, chen, trễ, nghiêng, phình.
2. **Viết 10 chỗ** ở Việt Nam mà động từ đó xảy ra mỗi ngày. Bỏ ba chỗ đầu tiên, vì ai cũng nghĩ ra chúng.
3. **Thử bảng vai:** gán từng phần của bài vào thế giới. Hụt quá hai vai thì đổi chỗ.
4. **Tìm hình ở khung 0:** vật chính đang ở trạng thái sai. Tả được trong 8 từ thì dùng.
5. **Tìm hình cuối:** cùng chỗ, khác một chi tiết.
6. **Kiểm trùng:** đã có trong video trước của mình, hay của kênh khác, thì đổi vật hoặc đổi chỗ.

## Từ động từ ra thế giới

| Động từ | Thế giới và vật | Hợp với đề tài |
|---|---|---|
| rò, cạn, tát | ghe rò trên sông; bể nước sân thượng; ruộng mùa hạn | nợ, lạm phát, chi phí ẩn |
| gánh, oằn | đòn gánh qua cầu khỉ; xe thồ lên dốc; giàn mướp nặng trái | áp lực gia đình, dân số già |
| chen, kẹt | cổng trường giờ tan; chợ sáng 30 Tết; ngã tư mưa | việc làm, thi cử, thị trường đông |
| đợi, lỡ | bến đò cuối ngày; ga tỉnh; quầy lấy số | cơ hội, chính sách, thủ tục |
| nghiêng, lệch | cân chợ; bập bênh sân trường; chồng ghế nhựa | bất công, so sánh giá |
| phình, xẹp | bánh phồng trên than; bong bóng cổng chùa; ruột xe vá | bong bóng tài sản, trào lưu |
| lọc, rơi rụng | sàng gạo; lưới cá; rây bột | tuyển dụng, thuật toán, thi tuyển |
| nối, đứt | dây diều; cầu ván; dây phơi | gia đình xa nhau, chuỗi cung ứng |
| che, lộ | mái bạt chợ đêm; mùng; tờ lịch dán tường | quảng cáo, điều khoản, sự thật |
| mòn, vá | dép cũ; áo mưa; vỏ xe; mái tôn | sức khỏe, tiết kiệm, thói quen |
| lan, cháy | đốt đồng; nhang; bếp củi | tin giả, nợ dây chuyền |
| chọn, rẽ | ngã ba đường quê; quầy vé số; tủ thuốc | nghề nghiệp, đầu tư |
| cất, giữ | hũ gạo; ống heo; gầm giường | để dành, vàng, ký ức |
| dạy, tính | bảng phấn; bàn tính; que tính | giải thích con số |

## Bối cảnh dựng sẵn

```js
const { boi_canh } = await import('/m/boi_canh.js');
const B = boi_canh('ben_song', { THREE, canh, kho: K });
// nen: B.nen, lấy góc từ B.may, gọi B.chay(t) trong cap_nhat, đặt vật chính ở B.cho.<tên>
```

| Tên | Không khí | Có sẵn để điều khiển (`B.o`) | Đặt vật ở (`B.cho`) |
|---|---|---|---|
| `ben_song` | chiều vàng, sông xanh | `ghe` (`.nuoc(k)`, `.chim(k)`), `gao` | `ghe`, `cau` |
| `cho_dem` | đêm, đèn lồng, sạp trái cây | `sap[]`, `den[]` | `giua`, `mat_sap` |
| `tap_hoa` | ấm, kệ đầy hàng | `hang[]` (ẩn dần để thành kệ trống), `so`, `tha` | `quay`, `san` |
| `san_thuong` | sáng, trời rộng, dây phơi | `ao[]`, `be` | `giua` |
| `duong_que` | nắng, lúa, núi xa | `lua`, `moc` | `duong`, `xa` |
| `lop_hoc` | sáng dịu, bảng phấn | `bang` (`.viet(khóa, vẽ)`, `.phan(chữ, x, y, cỡ, màu)`), `ban[]` | `ban_dau`, `bang` |

- Mỗi bối cảnh **đã có đèn**, đừng gọi thêm `K.vom`. Đổi giờ trong ngày bằng `B.den.nang.intensity` và màu của nó.
- Hai nơi trong một video: `boi_canh('lop_hoc', {...}, { dich: [40, 0, 0], vom: false })`, đi qua lại bằng `cat`, `che`, `lia`, đừng vút.
- **Đừng dùng y nguyên hai video liền.** Đổi ít nhất ba thứ: giờ trong ngày, màu chủ đạo, vật chính, hoặc thêm hai món đồ riêng của câu chuyện.
- Muốn thêm thế giới mới thì chép một hàm `TEN.xxx` trong `bo_dung/boi_canh.js`: sàn, phông, 5 đến 8 món, đèn, ba góc máy.

## Làm cảnh vật có hồn

1. **Ba lớp:** gần (mờ, che một góc), giữa (vật chính), xa (nhà, cây, trời). Thiếu lớp xa thì cảnh thành sân khấu trống.
2. **Có người vừa ở đây:** dép để lệch, ly còn nước, sổ mở dở, bóng đèn chưa tắt. Không cần vẽ người.
3. **Một thứ luôn cử động nhẹ:** nước, vải, đèn lồng, khói, lá. Lấy từ `B.chay(t)`.
4. **Màu:** hai màu nền và một màu dành riêng cho vật chính. Nút đỏ nổi lên vì cả cảnh không còn gì đỏ.
5. **Giờ trong ngày kể chuyện:** sáng là bắt đầu, trưa là áp lực, chiều là nhìn lại, đêm là lo. Đổi giờ một lần, ở chỗ lật.
6. **Đồ có vết dùng:** nhãn dán lệch, mép sờn, sơn tróc. Đồ mới tinh trông như hàng mẫu.
7. **Đúng miền:** ghe và dừa nước là miền Tây, thuyền thúng là miền Trung, nhà ngói cây rơm là miền Bắc. Đừng trộn.

## Ví dụ làm trọn

[vi_du/ghe_no](../vi_du/ghe_no/canh.js) đi đủ các bước: động từ "rò", nợ là chiếc ghe, lãi là chỗ rò, trả nợ là tát nước. Mười gáo trên cầu ván diễn con số 86%. Cảnh cuối đáp cảnh đầu: cùng góc, ghe đã nổi. Lời đọc kèm dấu nhấn ở `loi.txt`.
