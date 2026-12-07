# Kế hoạch: ShopGo

Yêu cầu: Đã duyệt OUTPUT/test_data/validation_report.md. Sửa các lỗi theo cột Gợi ý sửa rồi làm tiếp.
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

## 2. Việc hôm nay
- [x] ST15 Dữ liệu test 1: Phân lớp dữ liệu — qa-test-data / data-class-analysis — OUTPUT/test_data/data_class.md
- [x] ST16 Dữ liệu test 2: Dataset thực tế — qa-test-data / realistic-dataset — OUTPUT/test_data/dataset.md
- [x] ST17 Dữ liệu test 3: Dataset biên và sai — qa-test-data / boundary-negative-dataset — OUTPUT/test_data/boundary_negative.md
- [x] ST18 Dữ liệu test 4: Kiểm dữ liệu — qa-test-data / data-validation — OUTPUT/test_data/validation_report.md
- [x] ST19 Dữ liệu test 5: Xuất file — qa-test-data / structured-export — OUTPUT/test_data/dataset.csv, OUTPUT/test_data/dataset.sql, OUTPUT/test_data/dataset.json, OUTPUT/test_data/boundary_negative.csv
- [x] ST20 Dữ liệu test 6: Truy vết — qa-test-data / data-traceability — OUTPUT/test_data/traceability.md

## 3. Chờ người
| Mã | Ai | Cần làm gì |
|---|---|---|
| - | - | Không có |

## 4. Đã giao
| Mã | Agent | Kết quả | Ghi chú |
|---|---|---|---|
| ST15 | qa-test-data | Đã tạo OUTPUT/test_data/data_class.md (10 field: 9 field quy ước và Ô nhập Mã giảm giá từ FLD-01, đủ 5 lớp, có Nguồn) | XONG |
| ST16 | qa-test-data | Đã tạo OUTPUT/test_data/dataset.md (23 bản ghi: 10 Percent, 10 Fixed, 3 Freeship; 4 mã sắp hết hạn trong 7 ngày; 4 mã đã dùng trên 95% lượt; 2 Expired, 2 Disabled) | XONG |
| ST17 | qa-test-data | Đã tạo OUTPUT/test_data/boundary_negative.md (48 bản ghi B-01 đến B-48, mỗi bản ghi sai hoặc chạm biên 1 field, đủ mục Dataset biên bắt buộc có) | XONG |
| ST18 | qa-test-data | Đã tạo OUTPUT/test_data/validation_report.md: Kết luận DAT, Duyệt CHUA_DUYET | XONG. Điểm dừng: chờ người duyệt, chưa giao ST19 |
| ST19 | qa-test-data | Người dùng đã duyệt; Kết luận DAT nên không có lỗi cần sửa, đổi dòng Duyệt thành DA_DUYET. Đã xuất dataset.csv, dataset.sql, dataset.json (23 bản ghi), boundary_negative.csv (48 bản ghi) | XONG |
| ST20 | qa-test-data | Đã tạo OUTPUT/test_data/traceability.md: 33 test case [CAN_DU_LIEU], 36 dòng nối (2 THIEU_DU_LIEU ở cột Bản ghi), 33 test case ở mục thiếu dữ liệu (giỏ hàng, tài khoản, địa chỉ, môi trường), 10 bản ghi dataset và 48 bản ghi biên không gắn test case | XONG. Điểm dừng: xong việc |
