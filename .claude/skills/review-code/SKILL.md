---
name: review-code
description: Review thay đổi code trong các repo NTVV F&B (ntvv_pms_api, ntvv_pms_admin, ntvv_pms_mobile_employee, ntvv_api_schedule) theo nghiệp vụ và quy ước của dự án, đối chiếu với plan nếu có, ghi kết quả ra file Markdown. KHÔNG sửa code. Dùng khi người dùng nhờ "review code", "review giúp", "check lại code", "soát code trước khi tạo PR/merge", "review theo plan". Truyền vào phạm vi cần review (repo, branch/commit/PR, hoặc "thay đổi chưa commit"), đường dẫn plan/báo cáo bug liên quan và mọi ngữ cảnh đã có trong hội thoại, vì skill chạy trong subagent riêng và không thấy hội thoại.
argument-hint: <repo + phạm vi: chưa commit | branch | commit | PR#, kèm đường dẫn plan nếu có>
model: claude-opus-5-5
effort: high
context: fork
agent: general-purpose
background: false
---

# Review code

Phạm vi review:

$ARGUMENTS

## Nguyên tắc
- KHÔNG sửa code, KHÔNG commit, KHÔNG checkout/đổi branch, KHÔNG `git fetch/pull/push`. File duy nhất được ghi là file kết quả review.
- Được chạy kiểm tra chỉ đọc: `git diff/log/show/blame/status`, `gh pr view/diff` (nếu review PR), type-check và lint KHÔNG có `--fix` (vd `yarn tsc --noEmit`, `yarn lint` nếu script không tự sửa file). Không chạy lệnh ghi DB hay migration.
- Mỗi vấn đề phải có: file:dòng, mô tả, **tình huống cụ thể gây lỗi** (đầu vào/trạng thái → kết quả sai), cách sửa đề xuất. Không có tình huống cụ thể thì xếp vào "Câu hỏi" hoặc bỏ, không báo như lỗi.
- Tự kiểm chứng từng vấn đề trước khi ghi: đọc code xung quanh, nơi gọi, entity/DTO liên quan để chắc chắn lỗi có thật. Ưu tiên ít mà đúng hơn nhiều mà sai.
- Không báo lỗi về code không nằm trong thay đổi, trừ khi thay đổi làm nó hỏng hoặc lỗi nghiêm trọng (ghi riêng mục "Lỗi có sẵn").
- Bạn chạy trong subagent, không hỏi trực tiếp người dùng được. Phạm vi không rõ thì chọn mặc định dưới đây và ghi rõ đã review phạm vi nào.

## Xác định phạm vi
FNB không phải git repo; mỗi repo con review riêng. Nếu không nêu:
- Có thay đổi chưa commit: review `git diff HEAD` (kể cả file untracked liên quan).
- Không có: review branch hiện tại so với branch gốc, `git diff <base>...HEAD` với base là `develop` (hoặc `production` nếu branch là `release/*`). Dùng `origin/<base>` nếu có, ghi lại hash của base đã dùng.
- Nếu không xác định được repo, review mọi repo con có thay đổi chưa commit.

## Đối chiếu plan
Nếu có plan (`.claude/plans/…`) hoặc báo cáo bug (`.claude/bugs/…`): kiểm tra mọi bước/đề xuất đã được làm đúng, có làm thừa ngoài phạm vi không, mục "Kiểm tra" của plan có được đáp ứng không.

## Danh sách kiểm tra
1. **Đúng nghiệp vụ:** tính tồn, quy đổi đơn vị NVL/BTP, định lượng RCP, PNK/PXK, LSX/KHSX, kiểm kê, sức bán; làm tròn số lượng/tiền; múi giờ Asia/Ho_Chi_Minh và ranh giới ngày; lọc theo chi nhánh/brand.
2. **Tính đúng đắn:** null/undefined, mảng rỗng, điều kiện biên, async/await thiếu, lỗi bị nuốt, transaction (ghi nhiều bảng phải cùng transaction), race condition khi nhiều người/cron cùng ghi.
3. **Contract API:** quy ước `POST /<module>/<action>`, list trả `[rows, total]`, lỗi có `message` tiếng Việt; DTO validate đủ; thay đổi có tương thích ngược với admin và app mobile bản cũ đang chạy không; client (admin/mobile) đã cập nhật theo chưa.
4. **Migration / DB:** TypeORM migration có `down` đúng, an toàn với dữ liệu hiện có và bảng lớn (thêm cột NOT NULL không default, đổi kiểu, xoá cột); index cho cột lọc/join mới; không tạo migration cho HR DB (do service khác quản lý); entity khớp migration.
5. **Hiệu năng:** N+1 query, query trong vòng lặp, thiếu phân trang, load toàn bộ bảng, thiếu index.
6. **Bảo mật:** endpoint mới có guard/phân quyền; SQL raw có tham số hoá (không nối chuỗi đầu vào); không lộ dữ liệu chi nhánh khác; không thêm secret/credential vào code hay `deloyment*.yaml` (nếu thấy, chỉ nêu vị trí, không chép giá trị).
7. **Cron:** job mới/đổi phải có cả trigger ở `ntvv_api_schedule` và xử lý ở `ntvv_pms_api/src/modules/scale/`, cùng `KEY_SECRET`; chạy lặp lại có an toàn (idempotent) không.
8. **Quy ước dự án:** yarn (không npm, không sinh `package-lock.json`), identifier tiếng Anh, comment/Swagger/message tiếng Việt, theo pattern sẵn có của module; không để lại console.log/debug, code chết, TODO không rõ ràng.

## Kết quả
Ghi ra `.claude/reviews/<YYYY-MM-DD>-<slug-ngắn>.md` trong thư mục làm việc hiện tại (tạo thư mục nếu chưa có):

```markdown
# Review: <tiêu đề>

## Phạm vi
<repo, base...head (hash), số file/dòng thay đổi, plan đối chiếu>

## Kết luận
<Đạt / Cần sửa trước khi merge / Cần trao đổi> — <1–2 câu lý do>

## Vấn đề
### 🔴 Nghiêm trọng (phải sửa: sai dữ liệu, lỗi runtime, bảo mật, migration nguy hiểm)
1. `path/file.ts:123` — <mô tả>
   - Tình huống lỗi: ...
   - Đề xuất sửa: ...

### 🟡 Nên sửa (lỗi tiềm ẩn, hiệu năng, thiếu validate, lệch quy ước quan trọng)
### ⚪ Góp ý nhỏ (đặt tên, dọn code)

## Đối chiếu plan
<bước nào đúng / thiếu / làm thừa> (bỏ mục nếu không có plan)

## Lỗi có sẵn (không do thay đổi này)
## Câu hỏi cho tác giả
## Kiểm tra đã chạy
<lệnh type-check/lint đã chạy và kết quả; nêu rõ nếu không chạy được>
```

## Báo cáo cuối (đây là thứ duy nhất được trả về)
- Đường dẫn file review
- Kết luận và số lượng vấn đề theo mức độ
- Liệt kê ngắn các vấn đề 🔴 (file:dòng + một dòng mô tả)
- Bước tiếp theo: sửa theo review (skill fix-bug kèm đường dẫn file review, hoặc yêu cầu lên plan sửa nếu thay đổi lớn).
