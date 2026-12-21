# Daily QA Summary

## Mục đích

Cuối ngày báo nhanh tình hình test. Người đọc 30 giây là biết hôm nay ra sao, có gì cần xử lý.

## Đầu vào, đầu ra

| | File | Lấy gì |
|---|---|---|
| Đầu vào | INPUT/sprint/sprint_data.json | tested_today, bugs_found, blockers, next_actions |
| Đầu ra | OUTPUT/reports/daily_summary_dev.md | Bản cho Dev Team |
| Đầu ra | OUTPUT/reports/daily_summary_pm.md | Bản cho PM |

## 4 mục

| Mục | Ghi gì |
|---|---|
| Tiến độ hôm nay | Đã test gì, bao nhiêu test case, pass rate |
| Outstanding Issues | Bug còn mở, theo Severity |
| Blocker | Cái gì đang chặn, chờ ai |
| Next Action | Ngày mai làm gì |

## Quy tắc

- Dưới 200 từ.
- Có blocker thì dòng đầu tiên ghi [ACTION NEEDED].
- Số liệu lấy đúng từ dữ liệu đầu vào, không làm tròn khác đi.

## Viết cho ai

| | Dev Team | PM |
|---|---|---|
| Quan tâm | Bug nào, ở đâu, tái hiện thế nào | Có kịp release không, rủi ro gì |
| Mức chi tiết | Bug ID, module, bước lỗi | Con số tổng, ảnh hưởng tới release |
| Từ ngữ | Kỹ thuật được | Không dùng từ kỹ thuật |
| Next Action | Fix bug nào trước | Cần PM quyết gì |

## Cách làm

1. Đọc dữ liệu ngày trong sprint_data.json: tested_today, bugs_found, blockers, next_actions.
2. Có blocker thì dòng đầu ghi [ACTION NEEDED].
3. Viết bản Dev trước, đủ 4 mục.
4. Viết bản PM từ cùng số liệu: bỏ chi tiết kỹ thuật, nói ảnh hưởng tới release, Next Action là việc PM cần quyết.
5. Đếm từ từng bản, quá 200 từ thì cắt chi tiết, giữ số liệu.

## Khuôn đầu ra

```markdown
# Daily QA Summary: YYYY-MM-DD (bản <Dev | PM>)

[ACTION NEEDED] <chỉ có khi có blocker>

## Tiến độ hôm nay
## Outstanding Issues
## Blocker
## Next Action
```

## Ví dụ cùng 1 ý, 2 bản

| Bản Dev | Bản PM |
|---|---|
| BUG-01 Function D: tính sai % giảm khi đơn có số lẻ, cần fix hàm làm tròn | 1 lỗi tính sai tiền giảm giá, cần sửa trước release |

## Lỗi hay gặp

| Lỗi | Sửa |
|---|---|
| Quá 200 từ | Cắt chi tiết, giữ số liệu |
| Có blocker nhưng thiếu [ACTION NEEDED] | Luôn kiểm trước khi gửi |
| Bản PM toàn từ kỹ thuật | Viết lại theo ảnh hưởng tới release |
| Hai bản chỉ khác tiêu đề | Đổi mức chi tiết và Next Action |

## Dùng cho phần sau

- Communication dùng mục Blocker để báo PM, BA.
- Sprint Report dùng cùng file sprint_data.json, số liệu 2 báo cáo phải khớp nhau.
