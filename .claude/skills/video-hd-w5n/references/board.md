# Cú pháp board.json

Mẫu chạy được: `assets/board.mau.json`.

```jsonc
{
  "voice": { "engine": "vieneu", "name": "Hải Đăng", "speed": 1.05 }, // vieneu | say (giọng Linh của macOS) | none
  "music": { "file": "nhac.mp3", "volume": 0.1 },                      // tùy chọn
  "font": "'Be Vietnam Pro'",                                          // tùy chọn
  "hand": { "show": true, "scale": 0.95 },                             // style: E (mặc định, phẳng, bút chì) | A 3D tay trần | B 3D áo len | C 3D vest | D hoạt hình viền đậm | F nét mực | cu (tay cũ; chỉ kiểu này nhận skin, light, shade, deep, nail). file: SVG riêng, đầu bút ở (0,0)
  "sketch": { "color": "#747c87", "width": 3 },
  "background": "#ffffff", "fps": 30, "panDur": 0.7, "lienTuc": true,
  "beats": [ { "id": "mo", "frame": [0,0], "say": "Lời đọc.", "do": [ /* hành động */ ] } ]
}
```

- **Khổ dọc (TikTok, Reels, Shorts):** đặt `"width": 1080, "height": 1920`. Tọa độ khi đó là 1080×1920. Xếp lại bố cục theo chiều dọc, đừng thu nhỏ bản ngang: đặt nội dung trong x 40-1040, y 130-1400, phần dưới dành cho phụ đề và nút của ứng dụng.
- **In phụ đề lên hình:** `"burnSubs": {}`, tùy chọn `y`, `size`, `chars` (ký tự mỗi dòng), `color`, `box`. Có sẵn mốc phụ đề chính xác thì đưa vào `"subs": [[bắt_đầu, kết_thúc, "chữ"]]` để thay cho mốc ước lượng.
- VieNeu nằm chỗ khác: đặt `voice.python` hoặc biến `VIENEU_PYTHON`. Sai tên giọng thì lỗi sẽ liệt kê các giọng có sẵn.
- Font riêng: bỏ file vào `<dự-án>/fonts/`, đặt tên kiểu `Be_Vietnam_Pro-ExtraBold.ttf`. Font phải có đủ dấu tiếng Việt.

## Nhịp (beat)

| Trường | Ý nghĩa |
|---|---|
| `say` | Lời đọc. Bỏ trống thì nhịp dài theo hình, cộng `hold` (mặc định 1 giây) |
| `audio` | File ghi âm của chính người dùng thay cho giọng máy; vẫn điền `say` để có phụ đề và `at` |
| `frame` | `[cột, hàng]`. Đổi frame thì camera tự lia. Bỏ trống = giữ frame trước |
| `gap` | Nghỉ sau lời, mặc định 0.35 giây |

Tọa độ luôn tính trong frame hiện tại, 1920×1080, và **`x`,`y` là tâm** của hình hoặc khối chữ. Chừa lề khoảng 60 px.

## Hành động trong `do`

Chạy lần lượt vì chỉ có một bàn tay. Tùy chọn chung: `at` (giây từ đầu nhịp, hoặc cụm từ có trong `say`), `dur`, `id`, `instant: true` (hiện luôn, không có tay), `over: true` (chữ cố ý nằm trên hình).

| Hành động | Ví dụ |
|---|---|
| Vẽ hình | `{"draw": {"art":"bulb","x":960,"y":540,"w":300}}` |
| Vẽ cụm hình | `{"draw": [{"art":"blob",...}, {"art":"person",...}, {"src":"cay.svg",...}]}` xếp từ sau ra trước |
| Viết chữ | `{"text":"TỪ KHÓA","x":960,"y":130,"size":100,"color":"#4a68c0"}`; `\n` xuống dòng; `align`: left, right |
| Mũi tên | `{"shape":"arrow","from":[x,y],"to":[x,y],"bend":0.2}`; đổi dấu `bend` để cong ngược |
| Bong bóng nghĩ | `{"shape":"cloud","x","y","w","h","tail":[x,y]}`; `tail` là đầu nhân vật, dừng cách khoảng 60 px |
| Lời thoại | `{"shape":"bubble",...,"tail":[x,y]}`; `tail` phải nằm dưới khung |
| Nhấn mạnh | `underline`, `circle`, `cross`, `check`, `box` với `x,y,w,h,color,stroke` |
| Nét tự do | `{"shape":"path","d":"M.."}` dùng tọa độ toàn bảng (frame c,r bắt đầu ở c×2400, r×1400) |
| Camera | `{"cam":{"x":1300,"y":500,"w":1100}}`, `{"cam":{"fit":["id1","id2"]}}`, `{"cam":{"fit":"all"}}`, `{"cam":"reset"}` |
| Khác | `{"fade":"id"}`, `{"blink":"id","dur":3}`, `{"wait":0.5}` |

`draw` rồi viết chữ hoặc vẽ tiếp vào trong bong bóng: vẽ bong bóng trước, nội dung sau.

## Hình `art`

`person`: `pose` idle, point, wave, wow, think, sad, cheer, cross, shrug, hold · `mood` happy, open, wow, sad, worry, neutral · `hair` short, long, bun, curly, bald · `hairColor`, `shirt`, `pants`, `skin`, `shade` · `glasses`, `flip`, `half` (nửa người, đặt sau `desk`).

Đồ vật: blob, bulb, laptop, phone, desk, plant, sofa, trophy, road, chart, board, books, search, target, clock, money, door, frame, question, heart, gear, house, burst (có `label`), rocket. Nhiều hình nhận `color`: mã màu hoặc navy, blue, sky, yellow, orange, red, green, teal, purple, grey.

## Vẽ liên tục (`lienTuc`, mặc định bật)

Khi nhịp có giọng đọc, engine bảo đảm tay luôn đang vẽ:

1. Đổi `frame`: camera lia trong khoảng im cuối nhịp trước (0,7 giây), tay vẽ ngay khi tiếng cất lên.
2. Mục đầu neo `at` muộn: engine đưa một hình không neo lên vẽ trước; không có thì vẽ luôn mục đầu, bỏ qua `at` của nó.
3. Còn hở giữa hai mục: nét trước được vẽ chậm lại, rồi thêm nét nhấn quanh thứ đã vẽ.
4. Hết thứ để nhấn: `check` báo "CÓ TIẾNG MÀ KHÔNG VẼ". Phải thêm hình thật vào nhịp đó.

Tắt cho cả video bằng `"lienTuc": false` ở gốc `board.json`. Chỉ tắt khi người dùng yêu cầu.

## Căn giờ

Engine ước lượng vị trí cụm `at` theo tỉ lệ chữ và dấu câu, sai số vài phần mười giây; cần khớp tuyệt đối thì dùng số giây. Hình không kịp lời thì được vẽ nhanh hơn (tối đa còn 60% thời gian), vẫn không đủ thì nhịp kéo dài và `check` cảnh báo. Cách sửa tốt nhất là chuyển bớt hình sang nhịp sau hoặc nói thêm một ý.
