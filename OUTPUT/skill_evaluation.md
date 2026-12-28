# Báo cáo đánh giá và kiểm chứng kỹ năng mới

- Nguồn kinh nghiệm đầu vào: `docs/courses/m05/daily-summary.md`, `docs/courses/m05/log-summary.md`
- Nguồn dữ liệu hệ thống: `node qa-system/tools/skill-audit.js --json`

## 1. Bảng phân loại và quyết định
| STT | Mục kinh nghiệm | Quyết định | Điểm phù hợp | Agent đích | Đường dẫn Skill đích (nếu UPDATE/REVIEW) | Token/Line Budget | Lý do cốt lõi |
|---|---|---|---|---|---|---|---|
| 1 | Daily QA Summary (2 bản Dev/PM, dưới 200 từ) | `CREATE_SKILL` | Role Fit 100% / Skill Fit 10/100 với `bug-report` | `qa-reporter` | `qa-system/qa-reporter/skills/daily-summary/SKILL.md` | 68 dòng / 917 tokens (ĐẠT) | Thuộc nhóm báo cáo sau thực thi của `qa-reporter`; khác bài toán, input và output với `bug-report` |
| 2 | Log Summary (tóm tắt log Playwright, dưới 300 từ) | `CREATE_SKILL` | Role Fit 100% / Skill Fit 10/100 với `bug-report` | `qa-reporter` | `qa-system/qa-reporter/skills/log-summary/SKILL.md` | 55 dòng / 800 tokens (ĐẠT) | Thuộc nhóm tổng hợp kết quả sau thực thi của `qa-reporter`; khác bài toán, input và output với `bug-report` và `daily-summary` |

## 2. Chi tiết đề xuất thực thi
### Mục 1: Daily QA Summary
- **Quyết định:** `CREATE_SKILL`
- **Chi tiết điểm (Tầng 2 so với `bug-report`):** Scope Overlap (`0/50`), Trigger & I/O (`0/30`), Cohesion & Budget (`10/20`). Tổng `10/100` -> `CREATE_SKILL`.
- **Đối chiếu phạm vi dự án:** Trong phạm vi ShopGo. Hiện thiếu file đầu vào `INPUT/sprint/sprint_data.json` nên chặng `ST22` sẽ ở trạng thái `THIEU_DAU_VAO` khi chưa có file input.
- **Cảnh báo xung đột Trigger / Bloat:** Không có. Khác biệt rõ input (`sprint_data.json`), output (`daily_summary_dev.md`, `daily_summary_pm.md`) và mục tiêu (báo cáo tiến độ ngày theo 2 nhóm người nhận Dev/PM).
- **Nội dung cần bổ sung / tạo mới:** Tạo skill `daily-summary` và khuôn `assets/daily_summary.md` gồm 4 mục (`Tiến độ hôm nay`, `Outstanding Issues`, `Blocker`, `Next Action`), quy tắc `< 200 từ`, `[ACTION NEEDED]` khi có blocker, phân biệt văn phong Dev vs PM.

### Mục 2: Log Summary
- **Quyết định:** `CREATE_SKILL`
- **Chi tiết điểm (Tầng 2 so với `bug-report`):** Scope Overlap (`0/50`), Trigger & I/O (`0/30`), Cohesion & Budget (`10/20`). Tổng `10/100` -> `CREATE_SKILL`.
- **Đối chiếu phạm vi dự án:** Trong phạm vi ShopGo (log chạy test Playwright cho các module trong dự án). Hiện thiếu file đầu vào `INPUT/sprint/test_log.txt` nên chặng `ST23` sẽ ở trạng thái `THIEU_DAU_VAO` khi chưa có file input.
- **Cảnh báo xung đột Trigger / Bloat:** Không có. Dù cùng hậu tố `summary` với `daily-summary`, input (`test_log.txt`), output (`log_summary.md`) và nghiệp vụ (đếm passed/failed/skipped, gom pattern lỗi dạng `a/b`) khác hẳn.
- **Nội dung cần bổ sung / tạo mới:** Tạo skill `log-summary` và khuôn `assets/log_summary.md` gồm 4 phần (`Tổng số`, `Test failed`, `Pattern`, `Recommendation`), quy tắc `< 300 từ`, đối chiếu tổng cuối log, ghi `KHONG_RO` khi log không nêu lý do.

## 3. Danh sách file hệ thống cần thay đổi (Impact Matrix)
| Hành động | Đường dẫn file | Mục đích thay đổi |
|---|---|---|
| Tạo mới | `qa-system/qa-reporter/skills/daily-summary/SKILL.md` | Quy trình tạo Daily QA Summary cho Dev Team và PM |
| Tạo mới | `qa-system/qa-reporter/skills/daily-summary/assets/daily_summary.md` | Khuôn đầu ra 4 mục cho 2 bản Dev/PM |
| Tạo mới | `qa-system/qa-reporter/skills/log-summary/SKILL.md` | Quy trình tóm tắt log Playwright |
| Tạo mới | `qa-system/qa-reporter/skills/log-summary/assets/log_summary.md` | Khuôn đầu ra 4 phần cho `log_summary.md` |
| Sửa | `qa-system/qa-reporter/AGENTS.md` | Thêm 2 skill `daily-summary` và `log-summary`, cập nhật đầu vào/đầu ra và luồng |
| Sửa | `qa-system/tools/stages.json` | Thêm chặng `ST22` (`daily-summary`) và `ST23` (`log-summary`) |
| Sửa | `knowledge/_system_map.json` | Thêm `daily-summary`, `log-summary` vào `specialized_agents.qa_reporter.skills`; cập nhật `routing_table` |
| Sửa | `qa-system/qa-lead/AGENTS.md` | Cập nhật dải mã chặng `ST01`–`ST23` |
| Sửa | `qa-system/qa-lead/skills/qa-orchestration/SKILL.md` | Cập nhật dải mã chặng `ST01`–`ST23` |
| Sửa | `AGENTS.md` | Cập nhật mô tả ngắn của `qa-reporter` (bổ sung daily summary và log summary) |

## 4. Bộ kiểm thử kích hoạt (Trigger Test Cases)
| Mục | Loại | Câu lệnh / Input mẫu | Kết quả định tuyến kỳ vọng |
|---|---|---|---|
| 1 | Positive | "Tổng hợp daily summary cuối ngày từ INPUT/sprint/sprint_data.json cho Dev và PM" | Gọi đúng `daily-summary` (`qa-reporter`) |
| 1 | Negative | "Tóm tắt log Playwright trong INPUT/sprint/test_log.txt xem lỗi nào lặp lại" | Không gọi `daily-summary` (gọi `log-summary`) |
| 1 | Boundary | "Chuẩn hóa mô tả bug thô của tester trong bug_descriptions.md thành 8 field Jira" | Vẫn gọi đúng `bug-report` (`qa-reporter`) |
| 2 | Positive | "Đọc INPUT/sprint/test_log.txt để đếm pass/fail/skip và gom pattern test failed" | Gọi đúng `log-summary` (`qa-reporter`) |
| 2 | Negative | "Viết báo cáo tiến độ ngày hôm nay cho PM dưới 200 từ từ sprint_data.json" | Không gọi `log-summary` (gọi `daily-summary`) |
| 2 | Boundary | "Review giao diện trang Checkout bằng Playwright MCP và chụp ảnh màn hình" | Vẫn gọi đúng `screenshot-analysis` (`qa-ui-review`) |

## 5. Kết quả kiểm chứng sau thực thi (Verification Log)
| Tầng kiểm tra | Hạng mục | Trạng thái | Ghi chú / Lỗi phát hiện |
|---|---|---|---|
| Tầng 1: Tool | `skill-audit.js --test` (Schema & Paths) | `PASS` | `SKILL-AUDIT SELF-TEST: PASS`; 5 agents, 26 skills, `warnings: []`, `skills_without_template: []`; `daily-summary` (68 dòng / 917 tokens), `log-summary` (55 dòng / 800 tokens); `status.js` nhận `ST22`, `ST23` (`THIEU_DAU_VAO`) |
| Tầng 2: Trigger | Mỗi mục đã duyệt 3 kịch bản Positive / Negative / Boundary | `PASS` | Cả 6 kịch bản đều định tuyến đúng giữa `daily-summary`, `log-summary`, `bug-report` và `screenshot-analysis`; không có xung đột trigger |
| Tầng 3: Logic | Golden Sample Dry-run & Assets Format | `PASS` | `daily-summary`: tách đúng 2 góc nhìn Dev (`BUG-01 Function D...`) và PM (ảnh hưởng release), gắn `[ACTION NEEDED]` khi có blocker, khớp khuôn `assets/daily_summary.md` và `< 200 từ`. `log-summary`: đếm đủ `Passed/Failed/Skipped/Tổng`, gom Pattern dạng `a/b` (`5/6`), ghi `KHONG_RO` khi thiếu lý do, khớp khuôn `assets/log_summary.md` và `< 300 từ` |

## 6. Cổng chờ duyệt
- Trạng thái: `DA_DUYET`
- Người dùng đã duyệt ngày `2026-12-28` để tạo `daily-summary` (`ST22`) và `log-summary` (`ST23`) trong `qa-reporter`.
