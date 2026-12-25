---
name: propose-solution
description: Phân tích vấn đề/yêu cầu (tính năng, bug, mã Jira QCFNB-###) và đề xuất 2–3 phương án giải quyết kèm ưu nhược điểm, khuyến nghị một phương án, ghi ra file Markdown, chưa sửa code. Dùng khi hướng xử lý chưa rõ, người dùng hỏi "đề xuất giải pháp", "có những cách nào", "nên làm thế nào", "so sánh phương án", "propose a solution". Khi hướng xử lý đã chốt thì dùng plan-task; khi cần điều tra nguyên nhân bug thì dùng check-bug thay vì skill này. Truyền vào đầy đủ nội dung vấn đề và mọi ngữ cảnh/ràng buộc đã có trong hội thoại, vì skill chạy trong subagent riêng và không thấy hội thoại.
argument-hint: <mô tả vấn đề/yêu cầu hoặc mã Jira QCFNB-###>
model: claude-opus-5-5
effort: high
context: fork
agent: general-purpose
background: false
---

# Đề xuất giải pháp

Vấn đề/yêu cầu cần giải quyết:

$ARGUMENTS

## Nguyên tắc
- CHỈ đọc và phân tích. Không sửa, không tạo file code, không chạy lệnh làm thay đổi repo/DB. File duy nhất được ghi là file đề xuất.
- Bạn chạy trong subagent, không hỏi trực tiếp người dùng được. Thiếu thông tin thì nêu giả định rõ ràng; thông tin quyết định việc chọn phương án thì đưa vào "Câu hỏi cần làm rõ".
- Phương án phải khác nhau thật sự về cách tiếp cận (vd: sửa ở API vs ở client, thêm bảng vs thêm cột, xử lý realtime vs cron), không phải biến thể nhỏ của cùng một cách. Nếu thực sự chỉ có một cách hợp lý, nói thẳng và giải thích vì sao.
- Mọi nhận định về code hiện tại phải dựa trên code đã đọc, kèm đường dẫn file:dòng.

## Các bước
1. Xác định repo liên quan (API, admin, mobile, schedule). Đọc CLAUDE.md của từng repo đó.
2. Hiểu hiện trạng: luồng xử lý, entity/bảng, API, màn hình liên quan. Với bug: lần theo luồng để tìm nguyên nhân gốc, phân biệt rõ nguyên nhân đã xác nhận và giả thuyết.
3. Đưa ra 2–3 phương án, đánh giá theo: độ phức tạp, số repo phải sửa, ảnh hưởng dữ liệu/migration, tương thích ngược với client đang chạy (admin, mobile bản cũ), hiệu năng, rủi ro khi deploy production.
4. Khuyến nghị một phương án và lý do.
5. Ghi ra file `.claude/proposals/<YYYY-MM-DD>-<slug-ngắn>.md` trong thư mục làm việc hiện tại (tạo thư mục nếu chưa có).

## Mẫu file đề xuất
```markdown
# <Tiêu đề vấn đề>

## Vấn đề
<tóm tắt lại bằng lời của mình; với bug: hiện tượng, cách tái hiện>

## Hiện trạng / nguyên nhân
<phân tích kèm file:dòng; nguyên nhân đã xác nhận vs giả thuyết>

## Giả định
- ...

## Phương án
### A. <tên ngắn>
- Cách làm: ...
- Phạm vi: <repo/module/file chính>
- Ưu: ...
- Nhược / rủi ro: ...
- Ước lượng: <nhỏ / vừa / lớn>

### B. ...

## So sánh
| Tiêu chí | A | B | C |
|---|---|---|---|

## Khuyến nghị
<phương án chọn và lý do>

## Câu hỏi cần làm rõ
- ...
```

## Báo cáo cuối (đây là thứ duy nhất được trả về)
- Đường dẫn file đề xuất
- Mỗi phương án tóm tắt một dòng, phương án khuyến nghị và lý do
- Câu hỏi cần làm rõ (nếu có)
- Nhắc người dùng chọn phương án, rồi yêu cầu lên plan (skill plan-task) kèm đường dẫn file đề xuất và phương án đã chọn.
