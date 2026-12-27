# Cách đọc và nhấn nhá

Đo từ 22 video có phụ đề của kênh [@chiendatinhtrai](https://www.tiktok.com/@chiendatinhtrai) (27/12/2026): 955 cụm, 9.141 tiếng. Học **cách đọc**, không sao chép giọng của người trong kênh. Không dùng video của kênh làm `--mau`.

## Tin được tới đâu

- Số đo lấy bằng máy từ âm thanh có lẫn nhạc nền, ranh giới từng tiếng là ước tính. Tin vào xu hướng, đừng tin từng con số lẻ.
- Không nghe được, nên **không kết luận gì về giọng vùng miền, âm sắc hay cách đọc tên riêng** của kênh. Phần "Đọc cho đúng" bên dưới là quy tắc tiếng Việt chung, không phải học từ kênh.

## Kênh đọc thế nào

| Điều | Số đo | Rút ra |
|---|---|---|
| Tốc độ (không tính chỗ nghỉ) | giữa 4,4 tiếng/giây, phần lớn từ 3,9 đến 4,8 | nhanh vừa, không dồn |
| Ba cụm đầu video | 4,0 tiếng/giây, cao hơn nửa cung | câu mở **chậm hơn** thân bài |
| Hai cụm liền nhau | chênh tốc độ 13%, có lúc tới 36% | đừng đọc đều |
| Trong một cụm | bắt đầu cao, hạ dần khoảng 3 nửa cung | cao ở đầu, xuôi về cuối |
| Tiếng cuối cụm | dài hơn 1,14 lần | thả chữ cuối, đừng cắt cụt |
| Nghỉ giữa hai cụm | giữa 0,42 giây; một phần mười dưới 0,2 và một phần mười trên 0,68 | chỗ nghỉ ngắn dài khác nhau |
| Nghỉ trên 0,6 giây | khoảng 3 lần mỗi phút | để dành cho chỗ lật và trước ý kiến |
| Trước "theo mình..." | nghỉ 0,72 giây; câu đó thấp hơn 1 nửa cung, nhỏ hơn 1 dB | hạ giọng khi nói ý riêng |
| Câu hỏi | nhanh hơn chút (4,7); cuối câu **không** lên giọng | đừng kéo giọng lên cuối câu hỏi |
| Cuối video | thấp và nhỏ dần | không hô hào ở câu chốt |

## Nhấn từ nào, nhấn ra sao

Một tiếng được nhấn cao hơn khoảng 4 nửa cung, to hơn 2,5 dB, dài hơn 1,2 lần. **Cao độ là chính**, to và dài đi kèm.

| Loại từ | So với mức trung bình | |
|---|---|---|
| Phủ định: không, chưa, đâu, khỏi | được nhấn gấp 1,5 lần | nhấn trước tiên |
| Từ nối: nhưng, mà, nên, vì | 1,3 lần | nhấn khi đổi hướng câu chuyện |
| Mức độ: nhất, mất, hết, vẫn, trước | 1,2 lần | nhấn khi là ý chính |
| Con số | 0,8 lần | **đọc phẳng, rõ, không gằn** |
| Của, là, thì, cho | 1,0 lần | không bao giờ nhấn cố ý |

Con số nổi lên nhờ hình và nhờ chỗ nghỉ ngay sau, không nhờ đọc to. Khi hai số so với nhau, nhấn từ so sánh ("gấp đôi", "chưa tới"), không nhấn số.

## Dấu trong kịch bản

| Viết | Được gì |
|---|---|
| `Nợ vẫn *không* giảm.` | nhấn từ giữa hai dấu sao, được cả cụm: `*đắt nhất*` |
| `Trả đủ mười năm / rồi mới biết.` | nghỉ ngắn, ít nhất 0,22 giây |
| `Và rồi // hết sạch.` | nghỉ dài, ít nhất 0,7 giây |
| `@mo` | câu mở: chậm lại, cao hơn chút |
| `@ykien` | ý riêng: nghỉ trước, hạ giọng |
| `@hoi` | câu hỏi: nhanh hơn chút |
| `@chot` | câu chốt: nghỉ trước, chậm, thấp |

Thứ tự trên một dòng: `[0:09] {Trúc Ly} @ykien Theo mình, đây *không* phải lỗi của ai.` Dấu tự biến mất khỏi phụ đề.

Mức nhấn mặc định là 2 nửa cung, bằng nửa mức đo được, vì giọng máy đã có sẵn lên xuống. Mạnh hơn: `--nhan 1.4`. Nhẹ hơn: `--nhan 0.6`.

## Luật đặt dấu

1. **Mỗi câu tối đa một chỗ nhấn**, và khoảng một phần ba số câu không nhấn gì. Nhấn nhiều là không nhấn.
2. Thử đọc bỏ từ đó đi. Câu đổi nghĩa thì đáng nhấn.
3. Không nhấn hai câu liền nhau ở cùng vị trí.
4. `//` dùng 2 đến 4 lần cho hai phút: trước chỗ lật, trước con số bất ngờ, trước câu hỏi cuối.
5. Không đặt `/` giữa danh từ và phần bổ nghĩa ("tiền / lãi" là sai).
6. `@mo` cho một hai câu đầu, `@chot` cho đúng một câu.

## Viết lời để máy đọc hay

- Câu 6 đến 14 tiếng. Dài hơn thì tách, vì máy hụt hơi ở cuối.
- Xen câu rất ngắn: "Không." "Hết sạch." Nó tạo nhịp tốt hơn mọi dấu nhấn.
- Đặt từ quan trọng ở **cuối cụm**: tiếng cuối được kéo dài sẵn.
- Dùng từ nói: "coi" hay "xem", "vô" hay "vào" đều được, nhưng cả bài một kiểu và hợp với miền của giọng đã chọn.
- Dấu phẩy là chỗ lấy hơi. Đọc thành tiếng, vấp ở đâu thì phẩy hoặc tách ở đó.

## Đọc cho đúng

Số được tự viết thành chữ trước khi đưa vào máy; phụ đề vẫn hiện số.

| Viết | Đọc |
|---|---|
| 5.000.000đ | năm triệu đồng |
| 2,5% | hai phẩy năm phần trăm |
| 1935 | một nghìn chín trăm ba mươi lăm |
| ngày 8/11 | ngày tám tháng mười một |
| 1/4 | một phần bốn |
| 30-50k | ba mươi đến năm mươi nghìn |
| 21:30 | hai mươi mốt giờ ba mươi |

- `--mien nam` đổi thành "ngàn", "lẻ". Chọn theo miền của giọng.
- Số quá chi tiết thì làm tròn trong lời: "gần 5 triệu", số lẻ để trên hình.
- Một phần tư, một nửa, gấp rưỡi nghe tự nhiên hơn 25%, 50%, 1,5 lần.
- **Tên nước ngoài và chữ viết tắt:** chép `assets/phien_am_mau.json`, bỏ dòng không cần, thêm tên trong bài, rồi truyền `--phien-am`. Mỗi âm một chữ, cách nhau bằng dấu cách. Tên có cách đọc quen ở Việt Nam thì theo cách đó.
- Từ dễ đọc nhầm (đồng âm, tên người) thì cho đọc thử riêng câu đó trước khi làm cả bài.
