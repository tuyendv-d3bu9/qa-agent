---
name: bug-report
description: Chuyển mô tả bug thô của tester trong INPUT/sprint/bug_descriptions.md thành bug report chuẩn đủ 8 field (Title, Module, Environment, Steps to Reproduce, Actual Result, Expected Result, Severity, Priority) kèm lý do để dev tái hiện được và import vào Jira; đối chiếu rule đã chốt trong knowledge/features/<feature>.md để viết Expected Result và xuất OUTPUT/reports/bug_reports.md.
---

# Bug Report

## Mục đích

Biến mô tả bug thô của tester thành bug report đủ 8 field, dev đọc là tái hiện được, import được vào Jira. Kết quả làm đầu vào cho RCA (bug CRITICAL), Sprint Report (đếm bug theo Severity) và Communication (báo gấp bug CRITICAL).

## Đầu vào và đầu ra

| Loại | File | Lấy gì |
|---|---|---|
| Đầu vào | `INPUT/sprint/bug_descriptions.md` | Mô tả bug thô, mỗi bug 1 đoạn |
| Đầu vào | `knowledge/features/<feature>.md` | Rule đã chốt để viết Expected Result. Đường dẫn tra ở `knowledge/_system_map.json` mục `features_inventory` |
| Đầu ra | `OUTPUT/reports/bug_reports.md` | Bug report đủ 8 field theo khuôn `assets/bug_reports.md` |

## 8 field bắt buộc

| # | Field | Quy tắc | Ví dụ (ShopGo - Function D) |
|---|---|---|---|
| 1 | Title | `[Màn hình] Hành động, kết quả sai`. Tối đa 15 từ | `[Checkout] Voucher giảm 20% nhưng hệ thống chỉ trừ 2% khi đơn có số lẻ` |
| 2 | Module | Tính năng nào | Function D, Checkout Voucher |
| 3 | Environment | Môi trường, trình duyệt, thiết bị, phiên bản | Production, Chrome 124, Android 14, ShopGo v3.2 |
| 4 | Steps to Reproduce | Đánh số, mỗi bước 1 hành động | `1. Thêm sản phẩm 199.000đ vào giỏ<br>2. Vào Checkout<br>3. Nhập mã SALE-A102 (giảm 20%)<br>4. Bấm Áp dụng` |
| 5 | Actual Result | Thấy gì, có số cụ thể | Tổng tiền chỉ giảm 3.980đ (khoảng 2%) |
| 6 | Expected Result | Đúng ra phải thế nào, có số cụ thể, có nguồn rule | Giảm 40.000đ: 20% của 199.000đ là 39.800đ, làm tròn số học hàng nghìn (R21) |
| 7 | Severity | `CRITICAL`, `MAJOR`, `MINOR` | `CRITICAL` |
| 8 | Priority | `P1`, `P2`, `P3` | `P1` |

## Phân biệt Severity và Priority

| | Severity | Priority |
|---|---|---|
| Trả lời câu hỏi | Lỗi nặng tới đâu | Phải sửa gấp tới đâu |
| Ai quyết | QA | QA đề xuất, PM chốt |

| Severity | Khi nào |
|---|---|
| `CRITICAL` | Sai tiền, mất dữ liệu, không mua được hàng |
| `MAJOR` | Tính năng chạy sai nhưng có cách khác để làm |
| `MINOR` | Giao diện, câu chữ, phải reload mới đúng |

Lưu ý: Severity cao không tự động là `P1`. `CRITICAL` ở tính năng ít người dùng có thể là `P2`. `MINOR` ở màn hình chính có thể là `P1`.

## Cách làm

1. Đọc mô tả thô trong `INPUT/sprint/bug_descriptions.md`, tách rõ 4 ý: ở đâu, làm gì, thấy gì, đáng lẽ thấy gì.
2. Điền đủ 8 field. Thiếu thông tin nào (trình duyệt, phiên bản, bước cụ thể, số liệu...) thì ghi `[CAN_BO_SUNG]`, tuyệt đối không tự đoán.
3. Tra `knowledge/features/<feature>.md` để viết `Expected Result` kèm mã rule (ví dụ `R21`, `BR-04`). Không tìm thấy rule liên quan thì ghi `[CAN_BO_SUNG]`.
4. Chấm `Severity` theo bảng trên, đề xuất `Priority` (`P1`/`P2`/`P3`) và ghi 1 câu ở dòng `Lý do Severity, Priority`.
5. Ghi toàn bộ kết quả vào `OUTPUT/reports/bug_reports.md` theo khuôn `assets/bug_reports.md`.

## Lỗi hay gặp cần tránh

| Lỗi | Cách sửa |
|---|---|
| Title chung chung, kiểu "Lỗi voucher" | Ghi `[Màn hình] Hành động, kết quả sai`, tối đa 15 từ |
| Expected Result "hoạt động đúng" | Ghi giá trị cụ thể kèm nguồn rule |
| Gộp nhiều hành động vào 1 bước | Tách mỗi bước đúng 1 hành động |
| Thiếu Environment | Luôn có trường Environment; phần thiếu ghi `[CAN_BO_SUNG]` |
| Tự đoán thông tin thiếu | Bắt buộc ghi `[CAN_BO_SUNG]` |

## Khuôn đầu ra

Dùng khuôn `assets/bug_reports.md`, ghi `OUTPUT/reports/bug_reports.md`.
