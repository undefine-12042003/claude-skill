# Nhịp và chuyển cảnh

## Đặt nhịp

**Một ý một góc, không phải một câu một góc.** Câu "bán lúa, trả nợ, vẫn thiếu" là ba góc.

| Phần | Giây một góc | Vì sao |
|---|---|---|
| 0 đến 3 giây | 0,8 đến 1,5 | người lướt quyết định ở lại hay không |
| Con số, liệt kê | 0,6 đến 1,2 | dồn dập, mỗi góc chỉ cần một vật |
| Giải thích cơ chế | 1,5 đến 2,5 | cần thấy vật vận hành trọn vẹn |
| Chỗ lật | 1 góc giữ 2,5 đến 4 | cho câu kịp ngấm |
| Mặt trái, chỗ buồn | 2 đến 3 | hạ nhịp, hạ sáng |
| Câu hỏi cuối | 3 đến 4 | hình đứng gần như yên |

- **Xen nhanh chậm:** sau 3 đến 5 góc nhanh phải có một góc dài. Nhịp đều suốt thì nhanh mấy cũng thấy chán.
- **Cắt theo động từ:** đổi góc ngay lúc bắt đầu đọc từ mang hành động, máy tới trước lời khoảng 0,1 giây.
- **Cắt giữa chuyển động:** đang rơi thì cắt, góc sau rơi tiếp. Đừng đợi vật nằm yên.
- `dung.mjs` in số góc mỗi 10 giây. Dãy như `7 6 4 7 5 8` là tốt; `5 5 5 5 5` là đều quá.

## Ngắt nhịp trong lời

- Nghỉ ngắn 0,15 đến 0,3 giây sau mỗi câu; 0,5 đến 0,8 giây ở **2 đến 4 chỗ** cả bài: sau câu mở, trước chỗ lật, trước câu hỏi cuối.
- Trong chỗ nghỉ dài, hình phải làm nốt việc: con dấu dập xuống, biển lật, vật đổ. Không để hình và tiếng cùng đứng.
- Từ ngắn đứng một mình ("Không.", "Hết.") cần một góc riêng.

## Chọn kiểu chuyển

| Kiểu | Khai báo | Dùng khi | Đừng dùng khi |
|---|---|---|---|
| **Cắt thẳng** | `vao: 'cat'` | đổi cỡ cảnh trên cùng vật, liệt kê, phản ứng, giật mình | hai góc gần giống nhau (sẽ thấy giật) |
| **Vút** (mặc định) | không ghi, hoặc `dai_vut: 0.42` | hai chỗ trong **cùng** thế giới, cho thấy chúng liên quan | đường bay đi xuyên tường hay xuyên vật |
| **Lia** | `vao: 'lia', huong: 'phai'` | "còn ở chỗ kia", "trong khi đó"; hai nơi không nối nhau | liền sau một cú lia khác |
| **Lao** | `vao: 'lao'` | đi vào chi tiết, vào bên trong, "nhìn kỹ sẽ thấy" | cảnh sau rộng hơn cảnh trước |
| **Che** | `vao: 'che', huong: 'trai', mau_che: 0x7a2f25` | sang chương mới, sang mục kế trong danh sách | giữa một câu |
| **Tối** | `vao: 'toi'` | trước cú lật lớn nhất, lúc mất mát | hơn hai lần một video |
| **Chia đôi** | `vao: 'cat', chia: {...}` | hai bên xảy ra cùng lúc | hai bên cần đọc chữ nhỏ |
| **Bám vật** | `theo: t => [x, y, z]` | một vật đi từ A tới B và chính nó là câu chuyện | vật chuyển động rung, giật |

**Tỉ lệ nên giữ:** khoảng một nửa cắt thẳng, 3 đến 4 phần 10 vút hoặc bám vật, còn lại là các kiểu đặc biệt. Bộ dựng cảnh báo khi kiểu đặc biệt vượt một phần tư hoặc lặp liền nhau.

## Cắt thẳng mà không giật

1. **Khớp chỗ:** vật ở cuối góc trước và đầu góc sau nằm cùng vùng khung hình.
2. **Khớp hướng:** vật đang đi sang phải thì góc sau vẫn đi sang phải.
3. **Khớp dáng:** đồng xu tròn sang mặt đồng hồ tròn, tờ giấy sang cánh cửa.
4. **Đổi đủ nhiều:** cỡ cảnh đổi ít nhất một bậc, hoặc góc nhìn lệch từ 30 độ.
5. **Rộng rồi mới phóng:** `vao: 'cat'` cộng `nhip_may: 'phong'`: người xem kịp hiểu đang ở đâu rồi mới bị kéo vào.

## Nhịp máy trong một góc

`nhip_may`: `deu` trôi đều (mặc định), `ham` tới nơi rồi dừng (con số cần đọc), `phong` chậm rồi nhanh (dồn vào cú cắt kế tiếp), `em` êm hai đầu (chỗ buồn, chỗ ấm).

## Hiệu ứng: vật làm, không phải lớp phủ

| Muốn nói | Hiệu ứng | Hàm |
|---|---|---|
| Nặng, áp lực | rơi, lún, bụi, rung máy | `roi`, `lun`, `rung` |
| Bất ngờ xuất hiện | bật ra vọt quá cỡ rồi về | `hien_ra` |
| Quyết định, luật, "hết" | con dấu dập | `K.con_dau` + `dap` + tiếng `dap` |
| Tưởng A hóa ra B | biển lật mặt | `K.bien_lat().lat(k)` + tiếng `lat` |
| Hơn thiệt | cân nghiêng, lắc rồi mới dừng | `K.can_dia().nghieng(k)` + `lac` |
| Nhiều dần, tích lũy | chồng cao lên, nhanh dần | `K.chong().den(n)` + `so_le` |
| Con số tăng giảm | số chạy trên vật | `dem` |
| Chuyển từ người này sang người kia | ném theo cung | `cung` |
| Mất mát | bớt vật, để lại chỗ trống | `visible`, không cần nổ hay vỡ |
| Hy vọng | đèn ấm lên, vật được đỡ | đổi `.intensity` trong `cap_nhat` |

Không dùng: chớp trắng, rung hình không lý do, nhiễu sóng, chữ bay khắp khung, bụi sao. Chúng gây chú ý mà không nói thêm điều gì.
