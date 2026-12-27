---
name: ghep-giong-w5n
description: Tạo giọng đọc tiếng Việt (giọng Hải Đăng như video mẫu video-hd-w5n, hoặc 25 giọng nam nữ ba miền) và ghép vào video có sẵn - căn theo mốc giờ, giữ hoặc bỏ tiếng gốc, thêm nhạc nền tự nhỏ khi có lời, chuẩn âm lượng, xuất phụ đề .srt. Dùng khi người dùng muốn "ghép giọng", "lồng tiếng", "thuyết minh video", "đọc kịch bản thành tiếng", "tạo voice", "text to speech tiếng Việt", "thêm giọng đọc vào video", "đổi giọng đọc", kể cả khi họ chỉ đưa một video và đoạn chữ. Nếu cần dựng cả hình từ đầu thì dùng video-hd-w5n (đã có giọng sẵn).
---

# ghep-giong-w5n

Chạy hoàn toàn trên máy bằng VieNeu-TTS và ffmpeg. Mặc định cho ra đúng chất giọng của `mau_video-hd-w5n.mp4`: giọng Hải Đăng, tốc độ 1.05, nghỉ 0.35 giây giữa câu, cùng bộ chuẩn âm lượng.

```bash
G=~/.claude/skills/ghep-giong-w5n/scripts/giong.sh
$G ds                                        # liệt kê giọng
$G thu  <thư-mục> [--giong "Hải Đăng,Trúc Ly"] [--cau "..."]   # đọc thử để chọn
$G doc  kich_ban.txt giong.mp3               # chỉ lấy tiếng + .srt
$G ghep video.mp4 kich_ban.txt ra.mp4        # ghép vào video + .srt
```

| Tùy chọn | Ý nghĩa |
|---|---|
| `--giong "Trúc Ly"` | Đổi giọng |
| `--toc-do 1.05` | Tốc độ đọc |
| `--nghi 0.35`, `--nghi-doan 0.8` | Nghỉ giữa câu, giữa đoạn |
| `--bat-dau 1` | Vào lời sau mấy giây |
| `--ep 1.25` | Mức đọc nhanh tối đa để kịp mốc sau |
| `--nhac nen.mp3 --nhac-muc 0.12` | Nhạc nền, tự lặp, tự nhỏ khi có lời |
| `--tieng-goc 0.2` | Giữ tiếng gốc của video; mặc định bỏ hẳn |
| `--chu` | In phụ đề lên hình (phải mã hóa lại hình) |
| `--phien-am pa.json` | Cách đọc từ khó: `{"AWS":"ây đáp liu ét"}` |
| `--mau clip.wav` | Đọc theo giọng trong clip 3-8 giây |
| `--lam-lai` | Đọc lại từ đầu, dùng khi câu nào nghe chưa hay |

## Kịch bản

Nhận `.srt`, hoặc `.txt` mỗi dòng một câu (mẫu: `assets/kich_ban.mau.txt`):

```
Câu đọc nối tiếp nhau.

[0:09] Câu này vào đúng giây thứ chín.
[0:13] {Trúc Ly} Câu này giọng khác.
```

Dòng trống là nghỉ dài. `#` là ghi chú. Chèn được `[cười]`, `[thở dài]`, `[hắng giọng]` (thử nghiệm); phụ đề tự bỏ các thẻ này.

## Quy trình

1. **Xem video trước khi viết lời.** Dùng ffprobe lấy độ dài, ffmpeg trích một bảng khung hình để biết cảnh nào ở giây nào. Có lời sẵn thì giữ nguyên ý người dùng.
2. **Viết hoặc chia lời.** Mỗi dòng một hơi, 8-25 từ; giọng này đọc khoảng 4-5 từ mỗi giây, nên đếm từ để biết có vừa cảnh không. Số, ngày, viết tắt thì viết thành chữ, từ nước ngoài thì dùng `--phien-am`, vì đó là chỗ máy hay đọc sai.
3. **Đặt mốc `[phút:giây]`** cho câu phải khớp hình, đặt sớm hơn hình khoảng 0,1 giây. Câu còn lại để trôi tự nhiên.
4. **Chạy `ghep`** và đọc phần "Cần xem lại". Câu bị đẩy trễ hoặc lời dài hơn hình thì rút gọn lời; đừng tăng `--ep` quá 1.3 vì nghe sẽ gấp gáp. Chạy lại chỉ tạo lại những câu đã đổi.
5. **Kiểm tra** độ dài hình và tiếng bằng ffprobe. Bạn không nghe được, nên hãy nói rõ điều đó và nhờ người dùng nghe lại, nhất là tên riêng và từ nước ngoài.

## Lưu ý

- `--mau` chỉ dùng với giọng của chính người dùng hoặc người đã đồng ý. Không nhân bản giọng người nổi tiếng, người dẫn Web5ngay hay ai khác khi chưa được phép; gợi ý một giọng có sẵn thay thế.
- Nhạc nền phải là nhạc người dùng có quyền dùng.
- Video gốc không bị sửa; file ra phải khác tên. Không in chữ và lời không dài hơn hình thì hình được giữ nguyên, không giảm chất lượng.
- VieNeu nằm chỗ khác thì đặt biến `VIENEU_PYTHON`.
