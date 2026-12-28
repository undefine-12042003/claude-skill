# claude-skill

Bộ 17 skill Claude cá nhân, tự đồng bộ hằng ngày từ `~/.claude/skills`.

## Danh mục

### Làm video

Từ chủ đề đến bộ file sẵn sàng đăng YouTube và TikTok.

| Skill | Công dụng | Bản claude.ai |
|---|---|---|
| [lam-video](.claude/skills/lam-video/SKILL.md) | Quy trình trọn gói: kịch bản, dựng video, ảnh bìa, nội dung đăng. Gọi ba skill bên dưới. | [zip](claude-ai/lam-video.zip) |
| [video-hd-w5n](.claude/skills/video-hd-w5n/SKILL.md) | Dựng video whiteboard Full HD/4K có tay vẽ, giọng đọc và phụ đề. | [zip](claude-ai/video-hd-w5n.zip) |
| [ghep-giong-w5n](.claude/skills/ghep-giong-w5n/SKILL.md) | Tạo giọng đọc tiếng Việt và ghép vào video có sẵn. | [zip](claude-ai/ghep-giong-w5n.zip) |
| [thumbnail-video](.claude/skills/thumbnail-video/SKILL.md) | Làm ảnh bìa YouTube 16:9 và TikTok 9:16. | [zip](claude-ai/thumbnail-video.zip) |
| [noi-dung-dang-video](.claude/skills/noi-dung-dang-video/SKILL.md) | Soạn tiêu đề, mô tả, hashtag, caption và kiểm tra giới hạn ký tự. | [zip](claude-ai/noi-dung-dang-video.zip) |

### ios-template-web-app

Mẫu giao diện phong cách iOS sạch: chữ mảnh, không viền, không đổ bóng, có sáng/tối.

| Skill | Công dụng | Bản claude.ai |
|---|---|---|
| [style-landing-page](.claude/skills/style-landing-page/SKILL.md) | Landing page và trang chính sách, hỗ trợ bằng HTML/CSS thuần. | [zip](claude-ai/style-landing-page.zip) |
| [style-app-ios](.claude/skills/style-app-ios/SKILL.md) | Giao diện app cho web (HTML/CSS/JS) và Flutter, màu chủ đạo tự chọn. | [zip](claude-ai/style-app-ios.zip) |

### Phân tích và lập kế hoạch

Dùng trước khi sửa code trong các repo NTVV F&B.

| Skill | Công dụng | Bản claude.ai |
|---|---|---|
| [propose-solution](.claude/skills/propose-solution/SKILL.md) | Đề xuất 2–3 phương án kèm ưu nhược điểm và khuyến nghị. | [zip](claude-ai/propose-solution.zip) |
| [plan-task](.claude/skills/plan-task/SKILL.md) | Lập plan triển khai cho tính năng, bug hoặc mã Jira. | [zip](claude-ai/plan-task.zip) |
| [check-bug](.claude/skills/check-bug/SKILL.md) | Điều tra bug, tìm root cause, viết script SQL fix data nếu cần. | [zip](claude-ai/check-bug.zip) |

### Viết và sửa code

Thực hiện thay đổi theo plan hoặc báo cáo.

| Skill | Công dụng | Bản claude.ai |
|---|---|---|
| [implement-plan](.claude/skills/implement-plan/SKILL.md) | Triển khai code theo file plan, từng bước một. | [zip](claude-ai/implement-plan.zip) |
| [fix-bug](.claude/skills/fix-bug/SKILL.md) | Sửa bug tối thiểu đúng root cause, thêm test hồi quy nếu repo có test. | [zip](claude-ai/fix-bug.zip) |

### Kiểm tra chất lượng

Dùng trước khi tạo PR hoặc bàn giao QA.

| Skill | Công dụng | Bản claude.ai |
|---|---|---|
| [review-code](.claude/skills/review-code/SKILL.md) | Review thay đổi theo nghiệp vụ và quy ước dự án, không sửa code. | [zip](claude-ai/review-code.zip) |
| [write-testcase](.claude/skills/write-testcase/SKILL.md) | Viết test case cho QA, xuất Markdown và CSV. | [zip](claude-ai/write-testcase.zip) |

### Tiện ích

Công cụ hỗ trợ chung.

| Skill | Công dụng | Bản claude.ai |
|---|---|---|
| [find-skills](.claude/skills/find-skills/SKILL.md) | Tìm và cài thêm skill từ cộng đồng. | [zip](claude-ai/find-skills.zip) |

### Chưa phân nhóm

Skill mới, thêm vào `danh_muc.json` để xếp nhóm.

| Skill | Công dụng | Bản claude.ai |
|---|---|---|
| [lam-pos-app](.claude/skills/lam-pos-app/SKILL.md) | Thiết kế và lập trình app POS bán hàng (nhà hàng, cafe, bán lẻ, spa, tính giờ) cho Android, iOS, macOS, Windows, Linux và web, theo các mẫu UI đúc kết từ PosApp… | [zip](claude-ai/lam-pos-app.zip) |
| [lam-video-style-bao-chi](.claude/skills/lam-video-style-bao-chi/SKILL.md) | Dựng video dọc TikTok/Reels/Shorts kiểu "báo chí 3D", trong đó một đồ vật đóng vai nhân vật, máy quay bay liên tục qua một thế giới 3D, số liệu hóa thành đồ vật… | [zip](claude-ai/lam-video-style-bao-chi.zip) |

## Cách dùng

- **Claude Code trên máy khác:** chép các thư mục trong `.claude/skills/` vào `~/.claude/skills/`.
- **Claude Code cloud:** mở phiên với repo này, hoặc chép `.claude/skills/` vào repo cần dùng rồi commit.
- **claude.ai:** tải từng file trong `claude-ai/` lên ở mục Plugins → Add → Upload plugin. Bản này đã bỏ các khóa mà claude.ai không nhận.

Giọng đọc cần VieNeu-TTS. Dựng video và ảnh bìa cần Node 22 trở lên, Chrome và ffmpeg.

## Đồng bộ

Sửa skill ở `~/.claude/skills`, không sửa trong repo: `.claude/skills/`, `claude-ai/` và file README này được ghi đè mỗi lần đồng bộ. Nhóm và mô tả ngắn nằm trong `danh_muc.json`.

```bash
python3 scripts/dong_bo.py
```
