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
| Đầu vào | knowledge/_data_spec.json | Giá trị `min`, `max`, `minLength`, `maxLength`, `step` cho `calc:` |
| Đầu vào | knowledge/test-data-conventions.md | Field, mục "Dataset biên bắt buộc có" |
| Đầu vào | OUTPUT/test_design_index.json (hoặc OUTPUT/test_scenarios.md) | Bảng giá trị biên và 3 nhóm scenario (`BOUNDARY`, `VALIDATION`, `NEGATIVE`) |
| Đầu ra | OUTPUT/test_data/boundary_negative.md | Bảng dữ liệu biên và sai, từ 12 bản ghi |

## Nguyên tắc bản ghi có mục đích

- Mỗi bản ghi chỉ sai hoặc chạm biên ở 1 field. Các field còn lại hợp lệ.
- Mỗi bản ghi có cột Test Purpose nói rõ đang test gì.
- Không có 2 bản ghi cùng test 1 điểm.
- Cột # ghi B-01, B-02... Bảng khác gọi bản ghi biên bằng số này, vì có bản ghi không có giá trị khóa.
- Cột Lớp ghi 1 trong 4: BOUNDARY, INVALID, NULL_EMPTY, SPECIAL.
- Cột của bảng: #, các field theo đúng thứ tự và đúng tên ở cột Field của knowledge/test-data-conventions.md, rồi Lớp, Test Purpose.
- Sinh bằng `node qa-system/qa-test-data/tools/data-gen.js --mode cases`: dựng schema với `base_entity` (hoặc `base_fields` dùng `spec:`) và mảng `cases`, mỗi ca chỉ ghi đè đúng 1 field bằng `calc:` (cho biên `min - 1`, `min + 1`, `max + 1`, `run_date - 1d`, độ dài chuỗi) hoặc `const:` (cho `NULL`, `SPECIAL`), rồi xuất ra bảng `OUTPUT/test_data/boundary_negative.md`.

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
