---
name: structured-export
description: Xuất dữ liệu đã duyệt ra CSV, SQL, JSON. Dùng ở qa-test-data bước 5, ghi vào OUTPUT/test_data/.
---

# Xuất dữ liệu ra CSV, SQL, JSON

## Mục đích

Cùng một bộ dữ liệu, mỗi nơi dùng một định dạng. Xuất đúng định dạng thì import không lỗi.

## Đầu vào, đầu ra

| | File | Lấy gì |
|---|---|---|
| Đầu vào | OUTPUT/test_data/validation_report.md | Kiểm tra dòng Duyệt phải là `DA_DUYET` |
| Đầu vào | OUTPUT/test_data/dataset.schema.json, boundary.schema.json | Schema đã duyệt để tool xuất 4 file đích |
| Đầu vào | OUTPUT/test_data/dataset.md, boundary_negative.md | Bản đã duyệt dùng để đối chiếu số bản ghi |
| Đầu vào | knowledge/test-data-conventions.md, knowledge/_data_spec.json | Tên cột xuất, kiểu, bảng SQL |
| Đầu ra | OUTPUT/test_data/dataset.csv, dataset.sql, dataset.json | Dataset thực tế do tool xuất |
| Đầu ra | OUTPUT/test_data/boundary_negative.csv | Dataset biên do tool xuất |

## Trước khi xuất

Mở OUTPUT/test_data/validation_report.md. Dòng Duyệt chưa là DA_DUYET thì dừng, không xuất.

## Dùng định dạng nào

| Định dạng | Dùng khi |
|---|---|
| CSV | Mở bằng Excel, import TestRail, làm data provider cho automation |
| SQL INSERT | Nạp thẳng vào database test |
| JSON | Test API, Postman |

## Quy tắc chung

Các quy tắc định dạng bên dưới do `data-gen.js` tự động áp dụng khi xuất từ `.schema.json`; AI dùng bảng này để kiểm tra lại output sau khi chạy tool (không tự viết file bằng tay):

| Mục | Quy tắc |
|---|---|
| Tên cột | Cột Tên cột xuất trong knowledge/test-data-conventions.md, đúng thứ tự |
| Cột riêng của boundary_negative.csv | Thêm id ở đầu, data_class và test_purpose ở cuối. Ô ghi NULL thì để trống. Giá trị sai khác giữ nguyên chữ như trong bảng. Số bỏ dấu chấm phân cách nghìn, kể cả số âm |
| Field Danh sách | Giá trị có trong quy ước viết thường. Giá trị ngoài danh sách (dữ liệu sai cố ý) giữ nguyên chữ |
| Field Số, Số nguyên | Bỏ dấu chấm phân cách nghìn: 200000, không phải 200.000. Dấu chấm phân cách nghìn luôn đi trước đúng 3 chữ số; dấu chấm đi trước 1 hoặc 2 chữ số là số thập phân, giữ nguyên: 10.5 |
| Field Ngày | YYYY-MM-DD |
| Không có giá trị | CSV để trống, SQL ghi NULL, JSON ghi null |
| Bảng SQL | Theo mục "Xuất file" trong knowledge/test-data-conventions.md |

## CSV

- Dòng đầu là tên cột.
- Ô có dấu phẩy, nháy kép hoặc xuống dòng thì bọc trong nháy kép.

## SQL

- Mỗi bản ghi 1 câu INSERT.
- Chuỗi và ngày bọc nháy đơn, nháy đơn bên trong chuỗi thì nhân đôi. Số không bọc nháy.

## JSON

- Một mảng, mỗi bản ghi là 1 object, key là tên cột xuất.
- Số để dạng số, không bọc nháy.

## Gọi tool

Đã DA_DUYET thì chạy 4 lệnh, không tự viết file:

1. `node qa-system/qa-test-data/tools/data-gen.js --schema OUTPUT/test_data/dataset.schema.json --format csv --out OUTPUT/test_data/dataset.csv`
2. `node qa-system/qa-test-data/tools/data-gen.js --schema OUTPUT/test_data/dataset.schema.json --format sql --out OUTPUT/test_data/dataset.sql`
3. `node qa-system/qa-test-data/tools/data-gen.js --schema OUTPUT/test_data/dataset.schema.json --format json --out OUTPUT/test_data/dataset.json`
4. `node qa-system/qa-test-data/tools/data-gen.js --schema OUTPUT/test_data/boundary.schema.json --format csv --out OUTPUT/test_data/boundary_negative.csv`

Cùng schema, cùng seed nên 4 file khớp với 2 file .md đã duyệt. Không đổi schema, seed, run_date ở bước này.

## Khuôn đầu ra

Dùng khuôn assets/export-format.md

## Ví dụ

Ví dụ với dự án mẫu ShopGo, feature voucher, 1 bản ghi:

```
code,discount_type,discount_value,max_discount,min_order,expiry_date,usage_limit,used_count,status
SALE15,percent,15,50000,200000,2026-12-31,500,120,active
```

```
INSERT INTO vouchers (code, discount_type, discount_value, max_discount, min_order, expiry_date, usage_limit, used_count, status) VALUES ('SALE15', 'percent', 15, 50000, 200000, '2026-12-31', 500, 120, 'active');
```

```json
[
  {"code": "SALE15", "discount_type": "percent", "discount_value": 15, "max_discount": 50000, "min_order": 200000, "expiry_date": "2026-12-31", "usage_limit": 500, "used_count": 120, "status": "active"}
]
```

## Lỗi hay gặp

| Lỗi | Sửa |
|---|---|
| Số có dấu chấm 200.000 | Bỏ dấu, ghi 200000 |
| Trộn định dạng ngày | Chỉ dùng YYYY-MM-DD |
| JSON số bọc nháy "15" | Ghi 15 |
| Số bản ghi 3 file khác nhau | dataset.csv, dataset.sql, dataset.json phải cùng số bản ghi với dataset.md |
| Tự đặt tên cột | Chỉ dùng cột Tên cột xuất của quy ước |
