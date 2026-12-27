# Trường hợp nào dùng gì

Chọn **một** trường hợp chính trước khi viết phân cảnh. Bài có hai loại thì lấy loại của câu mở, loại kia chỉ mượn một đoạn. Cột "mẫu nhạc" là tên truyền vào `nhac_mau()` (xem [nhac_nen.md](nhac_nen.md)). Nhịp là số giây trung bình một góc, lấy từ các video cùng loại của kênh mẫu; loại nào không có video để đo thì ghi "đề xuất".

## Bảng chọn nhanh

| Người dùng muốn | Trường hợp | Nhịp | Chuyển cảnh chính | Điểm nhấn | Mẫu nhạc |
|---|---|---|---|---|---|
| "Vì sao X lại ngược đời vậy?" | 1. Nghịch lý | 1,5 đến 1,7 | cắt + vút | cân lệch, tỉ lệ sai | `nghich_ly` |
| Giải thích cơ chế, quy trình | 2. Giải thích | 1,5 đến 1,8 | cắt + theo vật | chia đôi trước / sau | `giai_thich` |
| Chuyện một công ty, sản phẩm | 3. Hồ sơ | 1,2 đến 2,2 | cắt + lao | mô hình thu nhỏ | `ho_so` |
| Lật tẩy phí ẩn, điều khoản | 4. Vạch trần | 2,2 đến 3,4 | cắt, tối một lần | biển lật, con dấu | `vach_tran` |
| Chuyện xưa, theo năm | 5. Lịch sử | 1,2 đến 1,5 | cắt, vật mang năm | lịch, tờ in | `lich_su` |
| Dữ liệu dân số, việc làm, giá cả | 6. Đời sống xã hội | 1,5 đến 1,7 | cắt + vút | đàn vật tăng giảm | `doi_song` |
| So hai người, hai hãng, hai cách | 7. So sánh | 1,6 đến 2,3 | chia đôi | hai vật cùng đứng một chỗ | `giai_thich` |
| "3 bước", "4 lần", "5 dấu hiệu" | 8. Đếm bước | 1,6 đến 1,7 | cùng một kiểu mỗi mục | bảng tick, vé, biển số | `dem_buoc` |
| Tin vừa xảy ra | 9. Tin nóng | 1,2 đến 1,8 | cắt + lia | biển rơi, số chạy | `tin_nong` |
| Châm biếm, chơi chữ | 10. Hài | 1,7 đến 2,2 | tối, cắt ngang | vật đổi nét mặt | `hai_huoc` |
| Chuyện mẹ, bà, đồ cũ trong nhà | 11. Gia đình | 1,4 đến 2,1 | vút chậm, cắt | tay viết, ngăn kéo | `gia_dinh` |
| Tâm sự, truyện ngắn, bài học | 12. Kể chuyện | 1,5 đến 2,5 (đề xuất) | vút, tối một lần | vật mòn dần rồi được đỡ | `ke_chuyen` |
| Tiền chạy vòng vòng giữa các bên | 13. Dòng chảy | khoảng 2 | theo vật | một vật đi hết vòng | `vach_tran` |
| Giới thiệu kênh, nêu quy tắc | 14. Giới thiệu | 1,5 | cắt, lia | dẹp cái rối, để lại hai món | `hai_huoc` |
| Hướng dẫn làm theo | 15. Hướng dẫn | 2 đến 3 (đề xuất) | cắt | tay hoặc vật làm từng bước | `giai_thich` |

## Chi tiết từng trường hợp

### 1. Nghịch lý đời sống
- **Mở:** nói thẳng điều ngược đời với "bạn", hình là hai thứ sai tỉ lệ đè lên nhau, đã động ở khung 0.
- **Thân:** hai ba con số, mỗi số một vật; rồi đúng một cơ chế giải thích.
- **Lật:** "nhưng đó mới là một nửa", đổi phe sang người chịu thiệt.
- **Kết:** hỏi ngược một câu. Tránh dồn quá ba con số trước khi giải thích.

### 2. Giải thích cách vận hành
- **Mở:** đặt hai kết quả cạnh nhau bằng khung chia đôi (`chia`), chưa nói vì sao.
- **Thân:** "có ba cách", mỗi cách một phòng hoặc một góc, vật nhân vật tự làm việc đó. Mỗi cách mở bằng cùng một dấu hiệu (thẻ số) để người xem biết đang ở đâu.
- **Kết:** gom ba cách thành một hình duy nhất.
- **Dùng:** `theo` để bám nhân vật đi qua các phòng.

### 3. Hồ sơ doanh nghiệp, sản phẩm
- **Mở:** con số gây ngờ ("có ngần này mà không cần ngần kia").
- **Thân:** cho cả công ty thành mô hình thu nhỏ trên bàn; máy lao từ toàn cảnh vào từng chi tiết.
- **Nhịp:** nhanh nhất ở đoạn liệt kê, chậm lại ở câu "vậy họ thật ra bán cái gì".
- **Cẩn thận:** tên hãng chỉ là chữ thường. Không vẽ logo, không dựng cửa hàng giống thật.

### 4. Vạch trần điều khoản, phí ẩn
- **Mở:** món hời trông thật ngon. Câu hai cho thấy sợi dây buộc sau nó.
- **Thân:** mỗi cái bẫy là một vật; con số nhỏ trong hợp đồng phải được phóng to và đóng dấu.
- **Nhịp:** chậm hơn các loại khác, vì người xem cần đọc giấy tờ. Hai video loại này của kênh giữ khoảng 3 giây một góc.
- **Lật:** `vao: 'toi'` + `K.bien_lat`, kèm nhạc rút (`lang`).
- **Bắt buộc:** nói cả cách dùng đúng thì không mất tiền. Số phí phải có nguồn và ngày.

### 5. Lịch sử theo mốc năm
- **Mở:** ở hiện tại 1 đến 2 giây rồi bước vào quá khứ.
- **Thân:** một cỗ máy hoặc đồ vật in ra từng năm; mỗi năm một hành động. Đừng dùng dòng thời gian phẳng.
- **Màu:** quá khứ ấm và ít màu, hiện tại đủ màu.
- **Kết:** nối thẳng về túi tiền hoặc đời sống hôm nay.

### 6. Dữ liệu đời sống, xã hội
- **Mở:** một người (qua vật đại diện) trong một tình huống, rồi mới tới con số.
- **Thân:** con số lớn là đàn vật (`K.chong`, nhân bản). Phần trăm là số vật còn đứng trên tổng số.
- **Kết:** việc người xem tự làm được. Tránh dọa.

### 7. So sánh hai bên
- **Luật:** hai bên cùng góc máy, cùng cỡ, cùng ánh sáng, chỉ khác đúng điều đang so.
- **Khung:** `chia` lúc mở và lúc chốt, giữa thì cắt qua lại. Đừng chia đôi suốt video.
- **Công bằng:** mỗi bên có một điểm được và một điểm mất.

### 8. Danh sách, đếm bước
- **Khung lặp:** thẻ số, chuyện, kết quả, đóng dấu. Mục nào cũng đủ bốn nhịp đó, mục sau ngắn hơn mục trước.
- **Chuyển mục:** dùng **cùng một kiểu** (ví dụ luôn `che`) để tai mắt nhận ra; trong mục thì cắt thẳng.
- **Kết:** xếp tất cả lên một bàn, lộ ra điểm chung.

### 9. Tin nóng
- **Mở:** điều vừa xảy ra trong một câu, có ngày.
- **Thân:** vì sao, ai bị ảnh hưởng, điều gì chưa rõ. Câu chưa rõ phải nói ra.
- **Hình:** biển treo, bảng lật số, đồng hồ. Không dựng khung giống bản tin hay tờ báo có thật.
- **Trước khi dựng:** kiểm lại tin, vì dựng xong có thể đã khác.

### 10. Hài, châm biếm
- **Vật có nét mặt** hoặc tư thế; câu đùa nằm ở việc nó đổi quá nhanh.
- **Nhịp:** để trống 0,3 đến 0,5 giây trước câu chốt, rồi cắt thẳng.
- **Tránh** đùa trên người yếu thế. Đùa về người thật thì chỉ bám việc đã được xác nhận.

### 11. Chuyện gia đình
- **Vật:** thứ trong bếp, trong tủ, chữ viết tay. Có vết dùng lâu.
- **Máy:** gần, thấp, chậm; cú vút 0,5 giây thay vì 0,4.
- **Kết:** người lớn trong nhà hóa ra đúng, hoặc đúng một nửa.

### 12. Kể chuyện, tâm sự, bài học
- **Khung:** một tình huống, ba lần nặng thêm, một lần có người đỡ.
- **Một vật chịu hết:** nó oằn dần, mỗi lần nặng thêm là một mốc `roi` + `lun`.
- **Lặng:** trước câu nhẹ lòng nhất, hạ nhạc và giữ một góc 3 đến 4 giây.
- **Ghi** "Câu chuyện minh họa" nếu hư cấu.

### 13. Dòng tiền, vòng lặp
- **Một vật đi trọn vòng** và máy bám nó bằng `theo`. Nhìn từ trên xuống để thấy hình vòng.
- **Kết:** chỉ ra khúc nào trong vòng là thật, khúc nào chỉ là giấy.

### 14. Giới thiệu kênh
- **Mở:** làm người xem hơi mệt bằng đống tin khó hiểu trong 5 giây, rồi gạt đi.
- **Thân:** ba ví dụ, mỗi ví dụ 2 giây; một điều kênh **không** làm.
- **Dài:** 45 đến 70 giây.

### 15. Hướng dẫn
- **Mỗi bước** là kết quả nhìn thấy trước, cách làm sau.
- **Giữ góc** đủ lâu để người xem làm theo. Đây là loại duy nhất được giữ quá 4 giây thường xuyên.

## Chưa biết chọn gì?

- Lời có chữ "nhưng" quan trọng nhất: 1 hoặc 4.
- Lời có nhiều năm: 5. Nhiều số thứ tự: 8. Hai cái tên lặp đi lặp lại: 7.
- Lời có "mẹ", "ngoại", "nhà mình": 11.
- Không có con số nào: 12.
