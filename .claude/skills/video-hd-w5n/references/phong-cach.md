# Phong cách, đo từ video mẫu

Nguồn: "Chọn Sai Ngành? ĐÓ LÀ TIN TỐT", kênh Tri Kỷ Cảm Xúc (Web5ngay), 22:56. Đo bằng cách xem từng khung ở 60 giây đầu, 45 giây một khung ở phần còn lại, và đọc phụ đề tự động. Chưa nghe phần tiếng, nên không có nhận định về nhạc hay hiệu ứng âm thanh.

## Số đo

| Động tác | Bản gốc | Engine |
|---|---|---|
| Viết chữ | ~0,09 giây/ký tự (21 ký tự trong 2 giây), lộ từ trái sang phải | 0,085 |
| Vẽ cụm hình | ~2 giây phác nét xám mảnh | 2 giây |
| Hiện màu | bật lên trong ~0,2 giây sau khi phác xong | 0,2 giây |
| Bong bóng nghĩ | ~1,3-1,5 giây, nét đen | 1,3 giây |
| Lia camera | ~0,9 giây, đôi khi tới 1,6 khi nhảy xa; vào ra êm | 0,9 giây |
| Bàn tay | cao khoảng nửa khung; vào từ dưới, xong nét là rút ngay | giống |

Engine cố ý vẽ nét phác đậm hơn bản gốc một chút, vì nét gốc gần như chìm khi xem trên điện thoại.

## Cấu trúc cảnh

- Một bảng trắng vô tận. Mỗi khung chứa 2-4 cụm hình và 1-2 dòng chữ, vẽ dần trong 10-20 giây rồi mới lia đi.
- Khi cần chỗ, camera lùi ra để khung cũ thu nhỏ một góc rồi vẽ tiếp bên cạnh. Dùng `cam` với `w` lớn hơn 1920.
- Tổng kết: lùi ra cho thấy nhiều khung cùng lúc (`cam.fit`).
- Hình ẩn dụ chủ đạo quay lại nhiều lần. Ở video mẫu là con đường ngoằn ngoèo có lá cờ. Chọn một ẩn dụ cho mỗi video.
- Kết: lời cảm ơn, rồi màn hình chờ với dòng chữ nhấp nháy và một vòng tròn chừa chỗ cho video đề xuất.

## Lời và hình

Ví dụ 10 giây đầu: nói "xin chào" thì có cảnh phòng khách; "chương trình đặc biệt" thì chữ đó được viết ra; "thông tin bất ngờ" thì vẽ người há hốc miệng. Danh từ thành đồ vật, cảm xúc thành nhân vật, khái niệm then chốt thành chữ.

Giọng kể chuyện, có từ đệm, hay lặp lại ý quan trọng bằng cách nói khác.

## Bố cục thường gặp

- **Hình trái, chữ phải** (hoặc ngược lại): cách mặc định.
- **Tiêu đề trên, hai cụm hình dưới:** so sánh hoặc trước/sau, nối bằng mũi tên.
- **Nhân vật + bong bóng nghĩ:** nỗi băn khoăn, ví dụ tưởng tượng.
- **Hai dòng chữ to hai màu, lệch bậc thang:** câu chốt.

Đừng lặp một bố cục quá hai lần liên tiếp.

## Màu và chữ

Tiêu đề in hoa, rất đậm, một màu mỗi ý: đỏ sẫm `#a82a33`, xanh `#4a68c0`, cam `#ee7d31`, tím `#6a5acd`, xanh lá `#3fa37c`. Chữ giải thích màu đen `#1d1d1f`, in thường. Đỏ dành cho cái sai, xanh lá cho cái đúng. Cỡ tiêu đề 90-120, chữ phụ 60-80, không dưới 44.
