---
name: daily-summary
description: Tổng hợp dữ liệu kiểm thử trong ngày từ INPUT/sprint/sprint_data.json thành 2 bản Daily QA Summary riêng cho Dev Team (OUTPUT/reports/daily_summary_dev.md) và PM (OUTPUT/reports/daily_summary_pm.md), dưới 200 từ mỗi bản, đủ 4 mục (Tiến độ hôm nay, Outstanding Issues, Blocker, Next Action) và gắn [ACTION NEEDED] khi có blocker.
---

# Daily QA Summary

## Mục đích

Cuối ngày báo nhanh tình hình test để người đọc trong 30 giây nắm được hôm nay ra sao và có gì cần xử lý. Kết quả làm đầu vào cho Communication (mục Blocker) và đồng bộ số liệu với Sprint Report (cùng dùng `INPUT/sprint/sprint_data.json`).

## Đầu vào và đầu ra

| Loại | File | Lấy gì |
|---|---|---|
| Đầu vào | `INPUT/sprint/sprint_data.json` | `tested_today`, `bugs_found`, `blockers`, `next_actions` |
| Đầu ra | `OUTPUT/reports/daily_summary_dev.md` | Bản cho Dev Team |
| Đầu ra | `OUTPUT/reports/daily_summary_pm.md` | Bản cho PM |

## 4 mục bắt buộc

| Mục | Ghi gì |
|---|---|
| Tiến độ hôm nay | Đã test gì, bao nhiêu test case, pass rate |
| Outstanding Issues | Bug còn mở, theo Severity |
| Blocker | Cái gì đang chặn, chờ ai |
| Next Action | Ngày mai làm gì |

## Quy tắc

- Mỗi bản dưới **200 từ**.
- Có blocker thì dòng đầu tiên (ngay dưới tiêu đề) ghi `[ACTION NEEDED]`.
- Số liệu lấy đúng từ dữ liệu đầu vào, không làm tròn khác đi. Thiếu trường nào thì ghi `[CAN_BO_SUNG]`, không tự đoán.

## Phân biệt theo người nhận

| Tiêu chí | Dev Team | PM |
|---|---|---|
| Quan tâm | Bug nào, ở đâu, tái hiện thế nào | Có kịp release không, rủi ro gì |
| Mức chi tiết | Bug ID, module, bước lỗi | Con số tổng, ảnh hưởng tới release |
| Từ ngữ | Kỹ thuật được | Không dùng từ kỹ thuật |
| Next Action | Fix bug nào trước | Cần PM quyết gì |

Ví dụ cùng một ý (dự án mẫu ShopGo):
- Bản Dev: `BUG-01 Function D: tính sai % giảm khi đơn có số lẻ, cần fix hàm làm tròn`
- Bản PM: `1 lỗi tính sai tiền giảm giá, cần sửa trước release`

## Cách làm

1. Đọc dữ liệu ngày trong `INPUT/sprint/sprint_data.json`: `tested_today`, `bugs_found`, `blockers`, `next_actions`.
2. Kiểm tra `blockers`: nếu có blocker thì dòng đầu tiên ghi `[ACTION NEEDED]`.
3. Viết bản Dev trước (`OUTPUT/reports/daily_summary_dev.md`), đủ 4 mục theo khuôn `assets/daily_summary.md`.
4. Viết bản PM (`OUTPUT/reports/daily_summary_pm.md`) từ cùng số liệu: bỏ từ kỹ thuật, nêu ảnh hưởng tới release, Next Action là việc PM cần quyết.
5. Đếm từ từng bản; nếu quá 200 từ thì cắt chi tiết, giữ nguyên số liệu.

## Lỗi hay gặp cần tránh

| Lỗi | Cách sửa |
|---|---|
| Quá 200 từ | Cắt chi tiết, giữ số liệu |
| Có blocker nhưng thiếu `[ACTION NEEDED]` | Luôn kiểm trước khi xuất file |
| Bản PM nhiều từ kỹ thuật | Viết lại theo ảnh hưởng tới release |
| Hai bản chỉ khác tiêu đề | Đổi mức chi tiết và Next Action |

## Khuôn đầu ra

Dùng khuôn `assets/daily_summary.md`, ghi `OUTPUT/reports/daily_summary_dev.md` và `OUTPUT/reports/daily_summary_pm.md`.
