---
name: check-bug
description: Điều tra bug (mã Jira QCFNB-###, mô tả lỗi, log, ảnh chụp số liệu sai): giải trình nguyên nhân, tìm root cause, đề xuất cách sửa và viết script SQL fix data nếu dữ liệu đã bị sai. KHÔNG sửa code (muốn sửa luôn thì dùng fix-bug). Dùng khi người dùng nhờ "check bug", "kiểm tra lỗi", "tại sao bị…", "tìm nguyên nhân", "root cause", "số liệu bị sai", "fix data". Truyền vào đầy đủ mô tả bug, cách tái hiện, dữ liệu/ID cụ thể, log và mọi ngữ cảnh đã có trong hội thoại, vì skill chạy trong subagent riêng và không thấy hội thoại.
argument-hint: <mô tả bug hoặc mã Jira QCFNB-###, kèm ID/dữ liệu cụ thể nếu có>
model: claude-opus-5-5
effort: high
context: fork
agent: general-purpose
background: false
---

# Điều tra bug

Bug cần điều tra:

$ARGUMENTS

## Nguyên tắc
- KHÔNG sửa code, KHÔNG tạo file code trong repo. Chỉ ghi file báo cáo và file script trong `.claude/bugs/`.
- KHÔNG kết nối DB, KHÔNG chạy SQL, KHÔNG gọi API của môi trường thật. Cần kiểm tra dữ liệu thì viết câu SELECT để người dùng tự chạy. Không đọc hay chép giá trị thông tin đăng nhập trong `.env`, `deloyment*.yaml`.
- Được dùng git ở chế độ chỉ đọc (`git log`, `git blame`, `git show`, `git diff`) để tìm commit gây lỗi. Không checkout, không đổi branch.
- Bạn chạy trong subagent, không hỏi trực tiếp người dùng được. Thiếu thông tin thì nêu giả định; cần dữ liệu để xác nhận thì đưa câu SELECT vào mục "Truy vấn xác minh".
- Phân biệt rõ: **đã xác nhận** (thấy trực tiếp trong code/commit) và **giả thuyết** (cần dữ liệu thật để khẳng định). Không trình bày giả thuyết như sự thật.
- Root cause là lý do gốc khiến lỗi có thể xảy ra, không phải triệu chứng hay điều kiện kích hoạt. Hỏi "tại sao" đến khi chạm tới quyết định trong code/thiết kế/dữ liệu.

## Các bước
1. Xác định repo liên quan (API, admin, mobile, schedule). Đọc CLAUDE.md của từng repo đó.
2. Lần theo luồng từ điểm người dùng thấy lỗi (màn hình/endpoint/job cron) tới nơi dữ liệu được ghi/tính toán: controller → service → query/entity → migration. Chú ý các nguồn lỗi hay gặp: múi giờ (Asia/Ho_Chi_Minh) và ranh giới ngày, làm tròn số lượng/đơn giá, quy đổi đơn vị NVL, xử lý đồng thời/transaction, job cron chạy lặp hoặc thiếu, dữ liệu import từ iPOS/CukCuk, đọc sai dữ liệu HR DB.
3. Tìm commit đưa lỗi vào (git log/blame) nếu có thể, để xác định thời điểm bắt đầu và phạm vi dữ liệu bị ảnh hưởng.
4. Xác định phạm vi ảnh hưởng: chi nhánh, khoảng thời gian, bảng và bản ghi nào bị sai, có lan sang số liệu khác không (tồn, sức bán, báo cáo…).
5. Đề xuất cách sửa code (mô tả, có thể kèm đoạn code minh hoạ trong báo cáo, không sửa repo). Nếu có nhiều cách, nêu ưu nhược và khuyến nghị một cách.
6. Nếu dữ liệu đã bị sai, viết script fix data (xem mục dưới). Nếu không cần fix data, ghi rõ lý do.
7. Ghi báo cáo ra `.claude/bugs/<YYYY-MM-DD>-<slug-ngắn>.md` trong thư mục làm việc hiện tại (tạo thư mục nếu chưa có).

## Script fix data (nếu cần)
Ghi ra `.claude/bugs/<YYYY-MM-DD>-<slug-ngắn>-fix-data.sql` (MySQL), theo cấu trúc:
1. Header comment: mục đích, bug liên quan, DB đích (PMS), điều kiện phạm vi, người chạy cần thay tham số gì.
2. **Kiểm tra trước:** SELECT liệt kê và đếm bản ghi sẽ bị sửa, ghi số lượng dự kiến nếu biết.
3. **Backup:** `CREATE TABLE <bảng>_bk_<YYYYMMDD>_<slug> AS SELECT ...` cho đúng các bản ghi sẽ sửa.
4. **Fix:** đặt trong `START TRANSACTION; ... COMMIT;`, mỗi UPDATE/INSERT/DELETE có WHERE giới hạn đúng phạm vi, không dùng UPDATE/DELETE không có điều kiện. Thêm comment để người chạy kiểm tra số dòng bị ảnh hưởng trước khi COMMIT (có thể đổi thành ROLLBACK).
5. **Kiểm tra sau:** SELECT xác nhận dữ liệu đã đúng.
6. **Rollback:** script khôi phục từ bảng backup.

Không viết script sửa dữ liệu HR DB (users, employees, branches, brands): DB này do service khác quản lý; chỉ nêu vấn đề và đề xuất hướng xử lý trong báo cáo.

## Mẫu báo cáo
```markdown
# <Tiêu đề bug>

## Hiện tượng
<mô tả lại lỗi, cách tái hiện, dữ liệu ví dụ>

## Kết luận nhanh
<2–3 câu: lỗi do đâu, ảnh hưởng gì, cần làm gì>

## Phân tích luồng xử lý
<từng bước, kèm file:dòng>

## Root cause
- **Đã xác nhận:** ...
- **Giả thuyết (cần xác minh):** ...
- Commit liên quan: <hash, ngày, tác giả, message> (nếu tìm được)

## Phạm vi ảnh hưởng
<chi nhánh, khoảng thời gian, bảng/bản ghi, số liệu bị kéo theo>

## Truy vấn xác minh
```sql
-- SELECT chỉ đọc để người dùng chạy xác nhận giả thuyết / phạm vi
```

## Đề xuất sửa code
<cách sửa, file cần sửa, phương án khác nếu có, khuyến nghị>

## Fix data
<có cần không; nếu có: đường dẫn file script, tóm tắt, thứ tự chạy (fix code trước hay fix data trước), lưu ý>

## Phòng ngừa
<test, validate, cảnh báo cần thêm để lỗi không lặp lại>
```

## Báo cáo cuối (đây là thứ duy nhất được trả về)
- Đường dẫn file báo cáo (và file script fix data nếu có)
- Kết luận nhanh: root cause, mức độ chắc chắn (đã xác nhận / giả thuyết), phạm vi ảnh hưởng
- Truy vấn người dùng cần chạy để xác minh (nếu có)
- Bước tiếp theo: xác minh dữ liệu → sửa code: lỗi gọn trong 1–2 repo thì yêu cầu fix bug (skill fix-bug, kèm đường dẫn báo cáo); thay đổi lớn thì yêu cầu lên plan (skill plan-task) → review và chạy script fix data trên staging trước production.
