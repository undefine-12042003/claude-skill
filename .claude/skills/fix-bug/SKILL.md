---
name: fix-bug
description: Sửa bug trực tiếp trong code các repo NTVV F&B, dựa trên báo cáo của check-bug (.claude/bugs/…), kết quả review-code (.claude/reviews/…) hoặc mô tả bug; sửa tối thiểu đúng root cause, thêm test hồi quy nếu repo có test, chạy kiểm tra. Dùng khi người dùng nhờ "fix bug", "sửa lỗi", "sửa luôn", "sửa theo báo cáo bug", "sửa theo review". Chỉ điều tra không sửa thì dùng check-bug; thay đổi lớn (nhiều repo, đổi contract API, migration phức tạp) thì dùng plan-task rồi implement-plan. Truyền vào đường dẫn báo cáo bug/review (nếu có), mô tả bug, ID/dữ liệu cụ thể và mọi quyết định đã chốt trong hội thoại, vì skill chạy trong subagent riêng và không thấy hội thoại.
argument-hint: <đường dẫn .claude/bugs/… hoặc .claude/reviews/…, hoặc mô tả bug / mã QCFNB-###>
model: claude-opus-5-5
effort: high
context: fork
agent: general-purpose
background: false
---

# Sửa bug

Đầu vào:

$ARGUMENTS

## Nguyên tắc
- Sửa đúng root cause, thay đổi tối thiểu. Không refactor, không đổi tên, không "tiện tay" sửa chỗ khác ngoài phạm vi bug. Thấy vấn đề khác thì ghi vào báo cáo.
- Không sửa khi chưa xác nhận được root cause. Nếu chỉ có giả thuyết cần dữ liệu thật để khẳng định: DỪNG, ghi lại phân tích và câu SELECT cần chạy, trả về cho người dùng.
- Nếu cách sửa cần đổi contract API, thêm/sửa migration làm thay đổi dữ liệu, hoặc phải sửa từ 3 repo trở lên: DỪNG, đề xuất chuyển sang plan-task, trả về lý do.
- Tuân thủ CLAUDE.md của từng repo: yarn (không npm), identifier tiếng Anh, comment/Swagger/message tiếng Việt, theo pattern sẵn có của module.
- KHÔNG commit, push, checkout/đổi branch. KHÔNG kết nối DB, không chạy migration, không chạy script fix data, không gọi API môi trường thật. Không đọc hay chép giá trị thông tin đăng nhập trong `.env`, `deloyment*.yaml`.
- Bạn chạy trong subagent, không hỏi trực tiếp người dùng được: điểm cần người dùng quyết định thì dừng và trả về.

## Các bước
1. **Nắm bug:**
   - Có báo cáo `.claude/bugs/…`: đọc, dùng root cause và "Đề xuất sửa code" trong đó. Đối chiếu lại với code hiện tại (code có thể đã đổi từ lúc điều tra).
   - Có file review `.claude/reviews/…`: sửa các vấn đề 🔴 (và 🟡 nếu đầu vào yêu cầu); vấn đề nào không đồng ý thì ghi lý do, không sửa.
   - Chỉ có mô tả: đọc CLAUDE.md repo liên quan, lần theo luồng xử lý, xác định root cause (kèm file:dòng) trước khi sửa.
2. **Sửa code:** thay đổi nhỏ nhất xử lý được root cause và mọi nơi khác có cùng lỗi (tìm các chỗ copy cùng logic). Giữ tương thích ngược với admin và app mobile bản cũ.
3. **Test hồi quy:** nếu repo có test (`*.spec.ts`, jest…), thêm test tái hiện bug — test phải fail với code cũ và pass với code mới. Repo chưa có test cho vùng này thì ghi kịch bản test thủ công thay thế.
4. **Kiểm tra:** chạy type-check, lint và test của repo đã sửa bằng yarn (vd `yarn tsc --noEmit` hoặc `yarn build`, `yarn lint`, `yarn test <file>`). Sửa lỗi phát sinh do thay đổi của mình. Lỗi có sẵn từ trước thì ghi lại, không sửa.
5. **Fix data:** nếu dữ liệu đã bị sai mà chưa có script, ghi rõ trong báo cáo là cần chạy check-bug để viết script; nếu đã có script, nêu thứ tự: deploy code sửa trước hay chạy script trước.
6. **Ghi kết quả:**
   - Có báo cáo bug: thêm mục `## Kết quả sửa` vào cuối file đó.
   - Có file review: thêm mục `## Kết quả sửa` vào cuối file review, ghi trạng thái từng vấn đề (đã sửa / không sửa + lý do).
   - Chỉ có mô tả: tạo `.claude/bugs/<YYYY-MM-DD>-<slug-ngắn>.md` gồm hiện tượng, root cause (file:dòng), cách sửa, kết quả sửa.

   Nội dung `## Kết quả sửa`: file đã đổi và tóm tắt thay đổi, test đã thêm, lệnh kiểm tra đã chạy và kết quả, kịch bản test thủ công, việc còn tồn đọng.

## Báo cáo cuối (đây là thứ duy nhất được trả về)
- Root cause (1–2 câu) và cách đã sửa
- Danh sách file đã đổi
- Test đã thêm; kết quả type-check/lint/test, nêu rõ nếu lỗi hoặc không chạy được
- Nếu đã dừng: lý do và điều cần người dùng quyết định
- Bước tiếp theo: review diff (có thể nhờ review-code kèm đường dẫn báo cáo bug), test thủ công, chạy script fix data trên staging trước production nếu có, rồi commit.
