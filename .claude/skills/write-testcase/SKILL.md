---
name: write-testcase
description: Viết bộ test case cho QA test thủ công (kịch bản, dữ liệu chuẩn bị, các bước, kết quả mong đợi) cho tính năng/bug/thay đổi trong hệ thống NTVV F&B, dựa trên yêu cầu, plan, báo cáo bug hoặc code thay đổi; xuất Markdown + CSV để import Excel. KHÔNG sửa code, không viết test tự động. Dùng khi người dùng nhờ "viết testcase", "viết test case", "kịch bản test", "case test cho QA", "checklist test". Truyền vào mô tả tính năng/mã Jira, đường dẫn plan (.claude/plans/…), báo cáo bug (.claude/bugs/…) hoặc phạm vi code (repo + branch) và mọi ngữ cảnh đã có trong hội thoại, vì skill chạy trong subagent riêng và không thấy hội thoại.
argument-hint: <tính năng / mã QCFNB-### / đường dẫn plan hoặc báo cáo bug / repo + branch>
model: claude-opus-5-5
effort: high
context: fork
agent: general-purpose
background: false
---

# Viết test case QA

Đối tượng cần test:

$ARGUMENTS

## Nguyên tắc
- KHÔNG sửa code, KHÔNG viết file test tự động. Chỉ ghi file test case trong `.claude/testcases/`.
- KHÔNG kết nối DB, không gọi API môi trường thật. Không đọc hay chép giá trị thông tin đăng nhập trong `.env`, `deloyment*.yaml`.
- Kết quả mong đợi phải cụ thể và kiểm chứng được: con số tính sẵn (tồn, số lượng quy đổi, thành tiền…), trạng thái, câu thông báo lỗi chính xác lấy từ code (message tiếng Việt). Không viết chung chung kiểu "hệ thống hoạt động đúng".
- Mỗi kết quả mong đợi phải dựa trên code/tài liệu nghiệp vụ đã đọc. Chỗ code và yêu cầu mâu thuẫn, hoặc hành vi chưa rõ: không đoán, ghi vào "Câu hỏi cho BA/dev".
- Viết cho tester không đọc code: dùng tên màn hình, menu, nút, trường trên giao diện admin/mobile; chỉ ghi endpoint khi case test trực tiếp API.
- Bạn chạy trong subagent, không hỏi trực tiếp người dùng được.

## Các bước
1. **Nắm phạm vi:** đọc yêu cầu / plan / báo cáo bug được đưa vào. Có repo + branch thì xem `git diff <base>...HEAD` (chỉ đọc; base là `develop`, hoặc `production` với `release/*`) để biết chính xác cái gì thay đổi.
2. **Nắm nghiệp vụ:** đọc CLAUDE.md repo liên quan và tài liệu quy trình trong `ntvv_pms_api/docs/` (quy-trinh-*.md, huong-dan-*.md) liên quan tới chức năng.
3. **Đọc code** để biết: validate (DTO, form admin/mobile), công thức tính, trạng thái và chuyển trạng thái, phân quyền/guard, lọc theo chi nhánh/brand, câu thông báo lỗi, job cron liên quan, dữ liệu bị ảnh hưởng dây chuyền (tồn, sức bán, báo cáo, KHSX…).
4. **Thiết kế case** — phủ các nhóm sau (bỏ nhóm không áp dụng):
   - **Luồng chính (happy path)** cho từng vai trò/nền tảng (admin, mobile).
   - **Phân vùng tương đương & giá trị biên:** 0, âm, số thập phân, rất lớn, để trống, ký tự đặc biệt, độ dài tối đa.
   - **Bảng quyết định** cho logic nhiều điều kiện.
   - **Chuyển trạng thái:** chuyển hợp lệ, chuyển không hợp lệ, thao tác trên phiếu đã duyệt/huỷ.
   - **Phân quyền & chi nhánh:** user không có quyền, user chi nhánh khác, dữ liệu chi nhánh khác không được thấy.
   - **Thời gian:** ranh giới ngày (23:59/00:00 giờ Việt Nam), cuối tháng, kỳ đã chốt, ngày lễ/Tết nếu nghiệp vụ có.
   - **Đơn vị & làm tròn:** quy đổi đơn vị NVL/BTP, định lượng RCP, làm tròn số lượng/tiền.
   - **Đồng thời:** hai người cùng sửa/duyệt một phiếu, thao tác trong lúc cron đang chạy.
   - **Cron / import:** job chạy đúng giờ, chạy lặp lại không nhân đôi dữ liệu, dữ liệu import iPOS/CukCuk thiếu/sai.
   - **Hồi quy:** chức năng liên quan có thể bị ảnh hưởng; với bug thì có case tái hiện đúng bug.
   - **Tương thích:** app mobile bản cũ vẫn dùng được nếu API đổi.
5. **Mức ưu tiên:** P1 = luồng chính và case sai dữ liệu tồn/tiền; P2 = validate, phân quyền, biên; P3 = giao diện, thông báo.
6. **Ghi file** (xem mục Kết quả).

## Kết quả
Tên gốc: `.claude/testcases/<YYYY-MM-DD>-<slug-ngắn>` trong thư mục làm việc hiện tại (tạo thư mục nếu chưa có).

**1. File `<tên gốc>.md`:**
```markdown
# Test case: <tên tính năng / bug>

## Phạm vi
<chức năng, nền tảng, nguồn: yêu cầu/plan/báo cáo bug/branch>
## Ngoài phạm vi
## Dữ liệu chuẩn bị chung
<chi nhánh, user + quyền, hàng hoá/NVL/RCP, tồn đầu kỳ… dùng cho nhiều case>
## Tổng hợp
<số case theo nhóm và mức ưu tiên>

## Danh sách test case
### <Nhóm: Luồng chính>
#### TC-001 — <tiêu đề ngắn> (P1, Admin)
- **Tiền điều kiện:** ...
- **Dữ liệu test:** ...
- **Các bước:**
  1. ...
- **Kết quả mong đợi:**
  - ...

## Câu hỏi cho BA/dev
```

**2. File `<tên gốc>.csv`** — cùng nội dung để import Excel/công cụ quản lý test:
- Cột: `ID,Nhóm,Tiêu đề,Ưu tiên,Nền tảng,Tiền điều kiện,Dữ liệu test,Các bước,Kết quả mong đợi,Kết quả thực tế,Trạng thái,Ghi chú` (hai cột `Kết quả thực tế`, `Trạng thái` để trống cho tester điền).
- Mọi ô đặt trong dấu `"`, dấu `"` bên trong viết thành `""`; nhiều bước/nhiều ý trong một ô thì xuống dòng bên trong ô ("1. …" mỗi dòng).
- Lưu UTF-8 có BOM để Excel hiển thị đúng tiếng Việt: sau khi ghi file, chạy `printf '\xEF\xBB\xBF' | cat - <file> > <file>.tmp && mv <file>.tmp <file>`.

## Báo cáo cuối (đây là thứ duy nhất được trả về)
- Đường dẫn file .md và .csv
- Tổng số case theo nhóm và mức ưu tiên
- Những điểm rủi ro cao nhất nên test trước
- Câu hỏi cho BA/dev (nếu có)
