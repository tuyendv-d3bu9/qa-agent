# Kế hoạch: ShopGo

Yêu cầu: ok. tôi muốn bạn chia sub-agent ra để thực hiện
Nguồn tiến độ: node qa-system/tools/status.js

## 1. Tiến độ
| Mã | Chặng | Agent | Trạng thái |
|---|---|---|---|
| ST01 | Hồ sơ môi trường test | qa-analyst | XONG |
| ST02 | Pha 1: câu hỏi làm rõ gửi BA | qa-analyst | XONG |
| GATE | Cổng BA: mọi câu hỏi đã được trả lời | BA và người dùng | XONG |
| ST03 | Pha 2: báo cáo Requirement Autopsy | qa-analyst | XONG |
| ST04 | Pha 2: tri thức dự án | qa-analyst | XONG |
| ST05 | Bước 1: Viewpoint | qa-test-design | XONG |
| ST06 | Bước 2: Coverage theo rủi ro | qa-test-design | XONG |
| ST07 | Bước 3: Chọn kỹ thuật | qa-test-design | XONG |
| ST08 | Bước 4: Giá trị biên và scenario | qa-test-design | XONG |
| ST09 | Bước 5: Test idea | qa-test-design | XONG |
| ST10 | Bước 6: Test case | qa-test-design | XONG |
| ST11 | Bước 7: Coverage review | qa-test-design | XONG |
| ST12 | Test tính năng AI | qa-test-design | XONG |
| ST13 | Exploratory charter | qa-test-design | XONG |
| ST14 | Review giao diện | qa-ui-review | XONG |
| ST15 | Dữ liệu test 1: Phân lớp dữ liệu | qa-test-data | XONG |
| ST16 | Dữ liệu test 2: Dataset thực tế | qa-test-data | XONG |
| ST17 | Dữ liệu test 3: Dataset biên và sai | qa-test-data | XONG |
| ST18 | Dữ liệu test 4: Kiểm dữ liệu | qa-test-data | XONG |
| ST19 | Dữ liệu test 5: Xuất file | qa-test-data | XONG |
| ST20 | Dữ liệu test 6: Truy vết | qa-test-data | XONG |
| ST21 | Báo cáo lỗi (Bug Report) | qa-reporter | THIEU_DAU_VAO |
| ST22 | Báo cáo ngày (Daily QA Summary) | qa-reporter | THIEU_DAU_VAO |
| ST23 | Tóm tắt log test (Log Summary) | qa-reporter | THIEU_DAU_VAO |

## 2. Việc hôm nay
- [x] ST15 Dữ liệu test 1: Phân lớp dữ liệu — qa-test-data / data-class-analysis — OUTPUT/test_data/data_class.md
- [x] ST16 Dữ liệu test 2: Dataset thực tế — qa-test-data / realistic-dataset — OUTPUT/test_data/dataset.md
- [x] ST17 Dữ liệu test 3: Dataset biên và sai — qa-test-data / boundary-negative-dataset — OUTPUT/test_data/boundary_negative.md
- [x] ST18 Dữ liệu test 4: Kiểm dữ liệu — qa-test-data / data-validation — OUTPUT/test_data/validation_report.md
- [x] ST19 Dữ liệu test 5: Xuất file — qa-test-data / structured-export — OUTPUT/test_data/dataset.csv, dataset.sql, dataset.json, boundary_negative.csv
- [x] ST20 Dữ liệu test 6: Truy vết — qa-test-data / data-traceability — OUTPUT/test_data/traceability.md

## 3. Chờ người
| Mã | Ai | Cần làm gì |
|---|---|---|
| ST21 | Người dùng | Bổ sung `INPUT/sprint/bug_descriptions.md` nếu muốn chạy chặng ST21 (tạo `OUTPUT/reports/bug_reports.md`) |
| ST22 | Người dùng | Bổ sung `INPUT/sprint/sprint_data.json` nếu muốn chạy chặng ST22 (tạo `daily_summary_dev.md`, `daily_summary_pm.md`) |
| ST23 | Người dùng | Bổ sung `INPUT/sprint/test_log.txt` nếu muốn chạy chặng ST23 (tạo `OUTPUT/reports/log_summary.md`) |

## 4. Đã giao
| Mã | Agent | Kết quả | Ghi chú |
|---|---|---|---|
| ST15 | qa-test-data | Đã tạo OUTPUT/test_data/data_class.md (9 field theo test-data-conventions.md, đủ 5 lớp và Nguồn, đã đồng bộ JSON bằng export-design-json.js) | XONG (chạy lại theo quy trình mới) |
| ST16 | qa-test-data | Đã tạo OUTPUT/test_data/dataset.schema.json và dataset.md bằng data-gen.js (25 bản ghi, 8 nhóm, liên kết 31/33 test case; 2 tc_missing cho mã không tồn tại) | XONG (chạy lại theo quy trình mới) |
| ST17 | qa-test-data | Đã tạo OUTPUT/test_data/boundary.schema.json và boundary_negative.md bằng data-gen.js (21 bản ghi B-01 đến B-21: 7 BOUNDARY, 8 INVALID, 3 NULL_EMPTY, 3 SPECIAL) | XONG (chạy lại theo quy trình mới) |
| ST18 | qa-test-data | Đã tạo OUTPUT/test_data/validation_report.md: Kết luận DAT, Duyệt CHUA_DUYET, 0 lỗi (KHONG_CO_LOI) | XONG. Điểm dừng: chờ người duyệt trước khi sang ST19 |
| ST19 | qa-test-data | Người dùng đã duyệt (đổi Duyệt thành DA_DUYET); đã xuất bằng data-gen.js: dataset.csv, dataset.sql, dataset.json (25 bản ghi) và boundary_negative.csv (21 bản ghi) | XONG (chạy lại theo quy trình mới) |
| ST20 | qa-test-data | Đã tạo OUTPUT/test_data/traceability.md: 33 test case [CAN_DU_LIEU], 44 dòng nối (0 thiếu bản ghi voucher; 20 TC cần thêm dữ liệu phụ trợ ngoài bảng vouchers; 20 bản ghi KHONG_GAN) | XONG. Điểm dừng: xong việc |
| SKILL-GOV | qa-lead | Đã tạo agent `qa-reporter` và skill `bug-report` (`ST21`), cập nhật Impact Matrix, kiểm chứng 3 tầng PASS tại `OUTPUT/skill_evaluation.md` | XONG |
| SKILL-GOV | qa-lead | Đã tạo 2 skill `daily-summary` (`ST22`) và `log-summary` (`ST23`) trong `qa-reporter`, cập nhật Impact Matrix, kiểm chứng 3 tầng PASS tại `OUTPUT/skill_evaluation.md` | XONG |
