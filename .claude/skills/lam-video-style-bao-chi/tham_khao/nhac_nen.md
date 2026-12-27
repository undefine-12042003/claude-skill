# Ghép nhạc nền

Phần này là cách làm của skill. Ở kênh mẫu chỉ đo được độ lớn: nền thấp hơn giọng chừng 13 đến 20 dB và chạy gần như liên tục. Bộ dựng đặt mức tương tự.

## Làm nhanh

```js
const { nhac_mau } = await import('/m/mau_nhac.js');
nhac: nhac_mau('vach_tran', {
  mo: 0, giai: moc('nhìn kỹ'), lat: moc('thật ra'), ket: moc('vậy nên'),
}, { lang: [{ a: moc('thật ra') - 0.3, b: moc.het('thật ra là vậy'), con: 0.1 }] })
```

Bốn mốc là bốn **chặng của câu chuyện**, không phải bốn góc máy. Thiếu chặng nào thì bỏ mốc đó. Chỗ đổi tự dời về đầu ô nhịp gần nhất nên không bị đứt.

## Chọn không khí

| `kieu` | Nghe như | Dùng cho |
|---|---|---|
| `cang` | có vấn đề, dồn | mở đầu, con số xấu, cao trào |
| `bi_an` | rình rập, sắp lộ | bẫy, bí quyết, chuyện xưa |
| `vui` | đời thường, tinh nghịch | hài, ví dụ quán xá, giới thiệu |
| `tram` | buồn, lặng | mặt trái, mất mát |
| `am` | nhẹ lòng | gia đình, giải pháp |
| `sang` | mở ra | kết có lối đi |

| Mẫu | Mở | Giải thích | Lật | Kết | bpm |
|---|---|---|---|---|---|
| `nghich_ly` | cang | vui | tram | am | 88 |
| `giai_thich` | bi_an | am | cang | sang | 84 |
| `ho_so` | bi_an | cang | bi_an | sang | 92 |
| `vach_tran` | bi_an | bi_an | cang | tram | 80 |
| `lich_su` | tram | bi_an | cang | tram | 76 |
| `doi_song` | tram | am | tram | am | 78 |
| `gia_dinh` | am | am | tram | sang | 74 |
| `ke_chuyen` | cang | tram | tram | am | 80 |
| `tin_nong` | cang | cang | bi_an | cang | 100 |
| `hai_huoc` | vui | vui | bi_an | vui | 104 |
| `dem_buoc` | cang | bi_an | cang | tram | 90 |

## Năm luật

1. **Một mạch.** Một video một `bpm`, 3 đến 5 lần đổi không khí cho hai phút.
2. **Giọng luôn thắng.** Nhạc tự lùi khi có giọng. Nghe thử bằng loa điện thoại; phải cố mới nghe ra lời thì hạ `am` xuống 0,8.
3. **Rút nhạc đúng một lần, hai là cùng** (`lang`). Đặt ngay trước hoặc trong câu quan trọng nhất, dài 1,5 đến 4 giây. `con: 0` là im hẳn, `con: 0.15` là còn thoang thoảng.
4. **Đổi hình khớp nhạc ở chỗ lớn.** Ba bốn mốc đổi chặng nên trùng một cú chuyển đặc biệt (`che`, `toi`). Các góc còn lại bám lời, không bám nhịp trống.
5. **Kết để ngân.** Video dài hơn lời 0,5 đến 1 giây để hợp âm cuối tắt tự nhiên.

## Tiếng động

- Tiếng đi với **vật chạm vật**. Khoảng 6 đến 10 tiếng cho 30 giây là đủ.
- Đang dồn thì bớt tiếng vút: `tieng_vut: 0.25`, hoặc `0` để tắt ở riêng góc đó.
- `dang` (dâng 1,1 giây) đặt sao cho hết đúng chỗ lật: `t: LAT - 1.1`. Một lần mỗi video.
- Chỗ rút nhạc chỉ giữ một tiếng nhỏ (`tach`, `giay`).

| Vật | Tiếng |
|---|---|
| Rơi nặng, đổ | `roi` |
| Đóng dấu | `dap` |
| Tiền xu | `xu` |
| Biển lật, bảng số | `lat` |
| Tắt mở đèn | `tat` |
| Giấy, sổ | `giay` |
| Chén, đĩa | `sanh` |
| Gỗ, cửa | `go`, `ket` |
| Tin nhắn | `ting`, `rung` |
| Đồng hồ | `tach` |
| Xuất hiện nhỏ | `bat` |

Dùng bài nhạc có sẵn: `nhac: { file: 'nhac.mp3', tu: 12 }`, chỉ khi người dùng có quyền dùng bài đó. `lang` vẫn dùng được.
