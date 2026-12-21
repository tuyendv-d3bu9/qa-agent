# Bug Report

## Mục đích

Biến mô tả bug thô của tester thành bug report đủ 8 field, dev đọc là tái hiện được, import được vào Jira.

## Đầu vào, đầu ra

| | File | Lấy gì |
|---|---|---|
| Đầu vào | INPUT/sprint/bug_descriptions.md | Mô tả bug thô, mỗi bug 1 đoạn |
| Đầu vào | knowledge/features/<feature>.md | Rule đã chốt, để viết Expected Result. Đường dẫn tra ở knowledge/_system_map.json mục features_inventory |
| Đầu ra | OUTPUT/reports/bug_reports.md | Bug report đủ 8 field |

## 8 field

| # | Field | Quy tắc | Ví dụ Function D |
|---|---|---|---|
| 1 | Title | [Màn hình] Hành động, kết quả sai. Tối đa 15 từ | [Checkout] Voucher giảm 20% nhưng hệ thống chỉ trừ 2% khi đơn có số lẻ |
| 2 | Module | Tính năng nào | Function D, Checkout Voucher |
| 3 | Environment | Môi trường, trình duyệt, thiết bị, phiên bản | Production, Chrome 124, Android 14, ShopGo v3.2 |
| 4 | Steps to Reproduce | Đánh số, mỗi bước 1 hành động | 1. Thêm sản phẩm 199.000đ vào giỏ<br>2. Vào Checkout<br>3. Nhập mã SALE-A102 (giảm 20%)<br>4. Bấm Áp dụng |
| 5 | Actual Result | Thấy gì, có số cụ thể | Tổng tiền chỉ giảm 3.980đ (khoảng 2%) |
| 6 | Expected Result | Đúng ra phải thế nào, có số cụ thể, có nguồn rule | Giảm 40.000đ: 20% của 199.000đ là 39.800đ, làm tròn số học hàng nghìn (R21) |
| 7 | Severity | CRITICAL, MAJOR, MINOR | CRITICAL |
| 8 | Priority | P1, P2, P3 | P1 |

## Severity khác Priority

| | Severity | Priority |
|---|---|---|
| Trả lời câu hỏi | Lỗi nặng tới đâu | Phải sửa gấp tới đâu |
| Ai quyết | QA | QA đề xuất, PM chốt |

| Severity | Khi nào |
|---|---|
| CRITICAL | Sai tiền, mất dữ liệu, không mua được hàng |
| MAJOR | Tính năng chạy sai nhưng có cách khác để làm |
| MINOR | Giao diện, câu chữ, phải reload mới đúng |

Severity cao không tự động là P1. CRITICAL ở tính năng ít người dùng có thể là P2. MINOR ở màn hình chính có thể là P1.

## Cách làm

1. Đọc mô tả thô, tách ra: ở đâu, làm gì, thấy gì, đáng lẽ thấy gì.
2. Điền 8 field. Thiếu thông tin thì ghi [CAN_BO_SUNG], không tự đoán.
3. Expected Result lấy từ rule đã chốt. Không có rule thì ghi [CAN_BO_SUNG].
4. Chấm Severity theo bảng, đề xuất Priority, ghi 1 câu lý do.

## Khuôn đầu ra

```markdown
# Bug Reports

## BUG-01
| Field | Nội dung |
|---|---|
| Title | |
| Module | |
| Environment | |
| Steps to Reproduce | |
| Actual Result | |
| Expected Result | |
| Severity | |
| Priority | |
| Lý do Severity, Priority | |
```

## Ví dụ ShopGo

Mô tả thô: "Áp mã SALE-A102 giảm 20% cho đơn 199.000đ, chỉ trừ có 3.980đ. Chrome trên Android, bản production."

| Field | Nội dung |
|---|---|
| Title | [Checkout] Voucher giảm 20% nhưng hệ thống chỉ trừ 2% khi đơn có số lẻ |
| Module | Function D, Checkout Voucher |
| Environment | Production, Chrome 124, Android 14, ShopGo v3.2 |
| Steps to Reproduce | 1. Thêm sản phẩm 199.000đ vào giỏ<br>2. Vào Checkout<br>3. Nhập mã SALE-A102 (giảm 20%)<br>4. Bấm Áp dụng |
| Actual Result | Tiền giảm hiển thị 3.980đ (khoảng 2%) |
| Expected Result | Tiền giảm 40.000đ: 20% của 199.000đ là 39.800đ, làm tròn số học hàng nghìn (R21) |
| Severity | CRITICAL |
| Priority | P1 |
| Lý do Severity, Priority | Sai số tiền khách phải trả, Checkout là luồng chính, cần sửa trước release |

## Lỗi hay gặp

| Lỗi | Sửa |
|---|---|
| Title chung chung, kiểu "Lỗi voucher" | Ghi màn hình, hành động, kết quả sai |
| Expected Result "hoạt động đúng" | Ghi giá trị cụ thể |
| Gộp nhiều hành động vào 1 bước | Mỗi bước 1 hành động |
| Thiếu Environment | Dev không tái hiện được, luôn ghi |
| AI tự đoán thông tin thiếu | Ghi [CAN_BO_SUNG] |

## Dùng cho phần sau

- RCA lấy bug CRITICAL làm đầu vào.
- Sprint Report đếm bug theo Severity.
- Communication dùng bug CRITICAL để viết tin báo gấp.
