---
name: plan-task
description: Lập plan triển khai cho một yêu cầu (tính năng, bug, mã Jira QCFNB-###) và ghi ra file Markdown, chưa sửa code. Dùng khi người dùng nhờ "lên plan", "lập kế hoạch", "phân tích yêu cầu", "plan cho task", "plan this", trước khi code một thay đổi không nhỏ. Truyền vào đầy đủ nội dung yêu cầu và mọi ngữ cảnh liên quan đã có trong hội thoại (kể cả đường dẫn file đề xuất trong .claude/proposals/ và phương án người dùng đã chọn, hoặc file báo cáo bug trong .claude/bugs/, nếu có), vì skill chạy trong subagent riêng và không thấy hội thoại.
argument-hint: <mô tả yêu cầu hoặc mã Jira QCFNB-###>
model: claude-opus-5-5
effort: high
context: fork
agent: general-purpose
background: false
---

# Lập plan xử lý yêu cầu

Yêu cầu cần xử lý:

$ARGUMENTS

## Nguyên tắc
- Giai đoạn này CHỈ đọc và phân tích. Không sửa, không tạo file code, không chạy lệnh làm thay đổi repo/DB. File duy nhất được ghi là file plan.
- Bạn chạy trong subagent, không hỏi trực tiếp người dùng được. Điểm mơ hồ nhỏ: tự chọn mặc định hợp lý và ghi vào mục "Giả định". Điểm mơ hồ làm thay đổi thiết kế (nghiệp vụ, contract API, dữ liệu): ghi vào "Câu hỏi mở", nêu phương án đề xuất, và liệt kê lại trong báo cáo cuối.

## Các bước
0. Nếu đầu vào có file báo cáo bug trong `.claude/bugs/` (do skill check-bug tạo): đọc file đó, lập plan sửa code theo mục "Đề xuất sửa code", và thêm bước chạy script fix data (nếu có) vào đúng thứ tự trong plan; không viết lại script.
   Nếu đầu vào có file đề xuất trong `.claude/proposals/` (do skill propose-solution tạo): đọc file đó và lập plan theo phương án người dùng đã chọn (mặc định là phương án khuyến nghị nếu không nêu). Tái sử dụng phần phân tích hiện trạng, chỉ khảo sát thêm khi cần chi tiết hơn. Ghi đường dẫn file đề xuất và phương án đã chọn vào mục "Yêu cầu" của plan.
1. Xác định repo bị ảnh hưởng (API, admin, mobile, schedule). Đọc CLAUDE.md của từng repo đó.
2. Khảo sát code liên quan: module, entity, DTO, service, migration, màn hình/API client đang gọi. Tìm chỗ tương tự đã làm để tái sử dụng pattern.
3. Xác định thứ tự thay đổi: API contract (DTO + service + migration) trước, rồi client (admin/mobile), job cron nếu có (cả `ntvv_api_schedule` và `scale/` của API).
4. Viết plan ra file `.claude/plans/<YYYY-MM-DD>-<slug-ngắn>.md` trong thư mục làm việc hiện tại (tạo thư mục nếu chưa có).

## Mẫu file plan
```markdown
# <Tiêu đề yêu cầu>

## Yêu cầu
<tóm tắt lại yêu cầu bằng lời của mình>

## Giả định
- ...

## Câu hỏi mở
- <câu hỏi> — đề xuất: <phương án>

## Phân tích hiện trạng
<code hiện tại hoạt động thế nào, kèm đường dẫn file:dòng>

## Thiết kế
<thay đổi schema/contract API/luồng xử lý; request/response mẫu nếu đổi API>

## Các bước triển khai
- [ ] 1. [repo] <việc cần làm> — file: `path/to/file.ts`
- [ ] 2. ...

## Kiểm tra
- Lệnh build/lint/test cần chạy cho từng repo
- Kịch bản kiểm tra thủ công

## Rủi ro
- Migration, dữ liệu cũ, tương thích ngược với client đang chạy, ...
```

Mỗi bước phải đủ cụ thể để người khác (hoặc skill `implement-plan`) làm theo mà không phải đoán: nêu rõ file, hàm, trường dữ liệu.

## Báo cáo cuối (đây là thứ duy nhất được trả về)
- Đường dẫn file plan
- Tóm tắt 3–5 dòng
- Danh sách câu hỏi mở kèm phương án đề xuất
- Nhắc người dùng review plan, trả lời câu hỏi mở, rồi yêu cầu triển khai theo plan.
