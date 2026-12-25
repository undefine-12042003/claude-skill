---
name: implement-plan
description: Triển khai code theo một file plan trong .claude/plans/ (do skill plan-task tạo), làm lần lượt từng bước, chạy kiểm tra và đánh dấu tiến độ trong plan. Dùng khi người dùng nhờ "code theo plan", "triển khai plan", "implement plan", "làm tiếp plan". Truyền vào đường dẫn file plan và mọi quyết định người dùng đã chốt trong hội thoại (vd câu trả lời cho câu hỏi mở), vì skill chạy trong subagent riêng và không thấy hội thoại.
argument-hint: <đường dẫn file plan, vd .claude/plans/2026-12-14-xxx.md>
model: claude-sonnet-5-5
effort: high
context: fork
agent: general-purpose
background: false
---

# Triển khai theo plan

Đầu vào (đường dẫn plan và các quyết định bổ sung):

$ARGUMENTS

Nếu không có đường dẫn: tìm trong `.claude/plans/` các plan còn bước `- [ ]`. Có đúng một plan thì dùng plan đó và nêu rõ trong báo cáo. Có nhiều hơn một hoặc không có: DỪNG, trả về danh sách để người dùng chọn.

## Nguyên tắc
- Plan là nguồn sự thật. Làm đúng phạm vi plan, không thêm tính năng ngoài plan.
- Nếu plan còn "Câu hỏi mở" chưa được trả lời trong đầu vào và câu hỏi đó ảnh hưởng tới bước đang làm: DỪNG trước bước đó và trả về câu hỏi.
- Nếu code thực tế khác với plan (file đã đổi, giả định sai, bước không khả thi): DỪNG, ghi vấn đề và đề xuất cách sửa vào plan (mục `## Vướng mắc`), rồi trả về cho người dùng. Không tự ý làm khác plan.
- Tuân thủ CLAUDE.md của từng repo: yarn (không npm), identifier tiếng Anh, comment/Swagger/message tiếng Việt.
- Không commit, không push, không chạy migration lên DB thật.

## Các bước
1. Đọc toàn bộ file plan và CLAUDE.md của các repo liên quan. Ghi các quyết định bổ sung từ đầu vào vào plan (mục "Câu hỏi mở").
2. Với từng bước `- [ ]` theo thứ tự (bỏ qua bước đã `- [x]`):
   - Đọc code liên quan, thực hiện thay đổi.
   - Đánh dấu `- [x]` trong file plan ngay khi xong bước đó (để có thể tiếp tục nếu bị ngắt).
3. Sau khi xong mỗi repo, chạy các lệnh trong mục "Kiểm tra" của plan (build/lint/test, vd `yarn build`, `yarn lint`). Sửa lỗi phát sinh do thay đổi của mình.
4. Thêm/cập nhật mục `## Kết quả triển khai` ở cuối plan: các file đã đổi, lệnh kiểm tra đã chạy và kết quả, việc còn tồn đọng.

## Báo cáo cuối (đây là thứ duy nhất được trả về)
- Các bước đã xong / còn lại
- Danh sách file đã đổi
- Kết quả build/test, nêu rõ nếu có lỗi hoặc bước bị bỏ qua
- Vướng mắc hoặc câu hỏi cần người dùng quyết định (nếu đã dừng giữa chừng)
- Việc cần làm tiếp: review diff, chạy migration, test thủ công
