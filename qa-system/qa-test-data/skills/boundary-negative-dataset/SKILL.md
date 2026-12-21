---
name: boundary-negative-dataset
description: Sinh dataset biên và sai, mỗi bản ghi có Test Purpose. Dùng ở qa-test-data bước 3, ghi OUTPUT/test_data/boundary_negative.md.
---

# Dataset biên và dữ liệu sai

## Mục đích

Sinh bộ dữ liệu cố ý chạm biên hoặc sai, để kiểm hệ thống chặn đúng. Mỗi bản ghi có một mục đích test rõ ràng.

## Đầu vào, đầu ra

| | File | Lấy gì |
|---|---|---|
| Đầu vào | OUTPUT/test_data/data_class.md | Lớp BOUNDARY, INVALID, NULL_EMPTY, SPECIAL |
| Đầu vào | knowledge/test-data-conventions.md | Field, mục "Dataset biên bắt buộc có" |
| Đầu vào | knowledge/_data_spec.json | Biên `min`, `max`, `max_ref`, `minLength`, `maxLength`, `min_days`, `max_days` (`--lookup-spec`) |
| Đầu vào | OUTPUT/test_design_index.json | Bảng giá trị biên và scenario (`--lookup-sc`), nếu đã có từ Module 3 |
| Đầu ra | OUTPUT/test_data/boundary.schema.json | Schema khai báo các ca biên và sai (`cases`) |
| Đầu ra | OUTPUT/test_data/boundary_negative.md | Bảng dữ liệu biên và sai do tool sinh, từ 12 bản ghi |

## Nguyên tắc bản ghi có mục đích

- Mỗi bản ghi chỉ sai hoặc chạm biên ở 1 field (`overrides` đúng 1 field). Các field còn lại hợp lệ (khai báo ở `base` hoặc `setup`, hoặc để tool tự sinh theo spec).
- Mỗi bản ghi có `test_purpose` nói rõ đang test gì; tool kiểm không trùng `test_purpose`.
- Tool tự đánh số cột `#`: `B-01`, `B-02`... Bảng khác gọi bản ghi biên bằng số này, vì có bản ghi không có giá trị khóa.
- Cột Lớp ghi 1 trong 4: `BOUNDARY`, `INVALID`, `NULL_EMPTY`, `SPECIAL`.
- Tool tự xuất cột theo thứ tự: `#`, các field theo `knowledge/_data_spec.json` (khớp `knowledge/test-data-conventions.md`), rồi `Lớp`, `Test Purpose`. Ô `null` ở field trong `overrides` được tool in là `NULL`.

## Bắt buộc có

| Điểm | Áp cho |
|---|---|
| Giá trị tại min và max | Field Số, Số nguyên có khoảng |
| Giá trị ngay ngoài biên | Field Số, Số nguyên có khoảng |
| NULL | Field có cột Bắt buộc là Có trong quy ước |
| Sai định dạng | Field Chuỗi có quy ước định dạng |
| Số thập phân | Field chỉ nhận số nguyên |
| Ngày mâu thuẫn trạng thái | Field Ngày có liên quan tới trạng thái |

Mục "Dataset biên bắt buộc có" trong knowledge/test-data-conventions.md là danh sách phải có: mỗi giá trị ở cột Ví dụ là 1 bản ghi. Bảng trên dùng để nghĩ thêm điểm biên cho field mà mục đó chưa nhắc; điểm nào đã có trong mục đó thì không thêm bản ghi thứ hai.

## Gọi tool

Bản ghi do tool sinh, AI không gõ tay. Tool tự đánh số B-xx và báo lỗi nếu 1 bản ghi sai quá 1 field.

1. Xem biên: `node qa-system/qa-test-data/tools/data-gen.js --lookup-spec <entity>`. Chỉ min, max, max_ref, minLength, maxLength, min_days, max_days là biên. Các khóa bắt đầu bằng gen_ không phải biên.
2. Viết OUTPUT/test_data/boundary.schema.json: entity, run_date giống dataset.schema.json, seed 42, base là 1 bản ghi hợp lệ dùng const:, riêng khóa dùng gen:template(BIEN{n}). cases là các ca.
3. Mỗi ca có data_class, test_purpose, overrides đúng 1 field. Cần loại khác thì đổi các field hợp lệ trong setup.

| Cần | Viết ở overrides |
|---|---|
| Tại biên | spec:<entity>.<field>.min |
| Ngay ngoài biên | calc:spec:<entity>.<field>.max + 1 |
| Biên theo loại | calc:spec:<entity>.<field>(<Loại>).min - 1 |
| Quá độ dài | calc:repeat("A", spec:<entity>.<field>.maxLength + 1) |
| Ngày hôm qua | calc:run_date - 1d |
| Bỏ trống | const:NULL |
| Sai định dạng, ký tự lạ | const:SALE@20, const:10.5 |

4. Có đủ mục "Dataset biên bắt buộc có" của knowledge/test-data-conventions.md, mỗi ví dụ 1 ca.
5. Chạy: `node qa-system/qa-test-data/tools/data-gen.js --schema OUTPUT/test_data/boundary.schema.json --format md --out OUTPUT/test_data/boundary_negative.md`
6. Tool báo LOI thì sửa schema rồi chạy lại. Không sửa tool, không sửa boundary_negative.md bằng tay.

## Khuôn đầu ra

Dùng khuôn assets/boundary_negative.md

## Ví dụ

Ví dụ với dự án mẫu ShopGo, feature voucher, trích 4 bản ghi. Ngày hết hạn tính từ ngày chạy.

| # | Mã | Loại | Giá trị giảm | Trần giảm | Đơn hàng tối thiểu | Ngày hết hạn | Lượt dùng | Đã dùng | Trạng thái | Lớp | Test Purpose |
|---|---|---|---|---|---|---|---|---|---|---|---|
| B-01 | BIEN001 | Percent | 1 | 50.000 | 200.000 | 2026-12-31 | 100 | 0 | Active | BOUNDARY | Giá trị giảm bằng min |
| B-03 | BIEN003 | Percent | 0 | 50.000 | 200.000 | 2026-12-31 | 100 | 0 | Active | INVALID | Giá trị giảm dưới min 1 đơn vị |
| B-08 | BIEN008 | Percent | 10 | 50.000 | 200.000 | 2026-12-31 | 0 | 0 | Active | INVALID | Lượt dùng bằng 0 |
| B-10 | NULL | Percent | 10 | 50.000 | 200.000 | 2026-12-31 | 100 | 0 | Active | NULL_EMPTY | Mã bị bỏ trống |

## Lỗi hay gặp

| Lỗi | Sửa |
|---|---|
| Một bản ghi sai nhiều field | Tách thành nhiều bản ghi, mỗi bản ghi sai 1 field |
| Thiếu Test Purpose | Bản ghi nào cũng có |
| Thiếu điểm ngoài biên | Đối chiếu bảng "Bắt buộc có" và mục "Dataset biên bắt buộc có" của quy ước |
