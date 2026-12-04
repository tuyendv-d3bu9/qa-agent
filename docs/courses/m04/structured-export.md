# Xuất dữ liệu ra CSV, SQL, JSON

## Mục đích

Cùng một bộ dữ liệu, mỗi nơi dùng một định dạng. Xuất đúng định dạng thì import không lỗi.

## Đầu vào, đầu ra

| | File | Lấy gì |
|---|---|---|
| Đầu vào | OUTPUT/test_data/vouchers.md | Dataset thực tế đã duyệt |
| Đầu vào | OUTPUT/test_data/boundary_negative.md | Dataset biên đã duyệt |
| Đầu ra | OUTPUT/test_data/vouchers.csv, vouchers.sql, vouchers.json | Dataset thực tế |
| Đầu ra | OUTPUT/test_data/boundary_negative.csv | Dataset biên |

## Trước khi xuất

Mở OUTPUT/test_data/validation_report.md. Dòng Duyệt chưa là DA_DUYET thì dừng, không xuất.

## Dùng định dạng nào

| Định dạng | Dùng khi |
|---|---|
| CSV | Mở bằng Excel, import TestRail, làm data provider cho automation |
| SQL INSERT | Nạp thẳng vào database test |
| JSON | Test API, Postman |

## Quy tắc chung

| Mục | Quy tắc |
|---|---|
| Tên cột | code, discount_type, discount_value, max_discount, min_order, expiry_date, usage_limit, used_count, status |
| Cột riêng của boundary_negative.csv | Thêm id ở đầu, data_class và test_purpose ở cuối. Ô ghi NULL thì để trống. Giá trị sai khác giữ nguyên chữ như trong bảng. Số tiền bỏ dấu chấm phân cách nghìn, kể cả số âm |
| Loại giảm | percent, fixed, freeship |
| Trạng thái | active, expired, disabled |
| Tiền | Số nguyên VND, không dấu chấm, không dấu phẩy. 200000, không phải 200.000 |
| Ngày | YYYY-MM-DD |
| Không có giá trị | CSV để trống, SQL ghi NULL, JSON ghi null |

## CSV

- Dòng đầu là tên cột.
- Ô có dấu phẩy, nháy kép hoặc xuống dòng thì bọc trong nháy kép.

```
code,discount_type,discount_value,max_discount,min_order,expiry_date,usage_limit,used_count,status
SALE15,percent,15,50000,200000,2026-12-31,500,120,active
```

## SQL

- Bảng vouchers. Mỗi bản ghi 1 câu INSERT.
- Chuỗi bọc nháy đơn, nháy đơn bên trong chuỗi thì nhân đôi.

```
INSERT INTO vouchers (code, discount_type, discount_value, max_discount, min_order, expiry_date, usage_limit, used_count, status) VALUES ('SALE15', 'percent', 15, 50000, 200000, '2026-12-31', 500, 120, 'active');
```

## JSON

- Một mảng, mỗi bản ghi là 1 object.
- Số để dạng số, không bọc nháy.

```json
[
  {"code": "SALE15", "discount_type": "percent", "discount_value": 15, "max_discount": 50000, "min_order": 200000, "expiry_date": "2026-12-31", "usage_limit": 500, "used_count": 120, "status": "active"}
]
```

## Lỗi hay gặp

| Lỗi | Sửa |
|---|---|
| Tiền có dấu chấm 200.000 | Bỏ dấu, ghi 200000 |
| Trộn định dạng ngày | Chỉ dùng YYYY-MM-DD |
| JSON số bọc nháy "15" | Ghi 15 |
| Số bản ghi 3 file khác nhau | 3 file vouchers phải cùng số bản ghi với vouchers.md |

## Dùng cho phần sau

- Module 6: CSV làm data provider cho Playwright.
