# Dataset biên và dữ liệu sai

## Mục đích

Sinh bộ dữ liệu cố ý chạm biên hoặc sai, để kiểm hệ thống chặn đúng. Mỗi bản ghi có một mục đích test rõ ràng.

## Đầu vào, đầu ra

| | File | Lấy gì |
|---|---|---|
| Đầu vào | OUTPUT/test_data/data_class.md | Lớp BOUNDARY, INVALID, NULL_EMPTY, SPECIAL |
| Đầu vào | OUTPUT/test_scenarios.md | Bảng giá trị biên (nếu đã có từ Module 3) |
| Đầu ra | OUTPUT/test_data/boundary_negative.md | Bảng dữ liệu biên và sai, từ 12 bản ghi |

## Nguyên tắc bản ghi có mục đích

- Mỗi bản ghi chỉ sai hoặc chạm biên ở 1 field. Các field còn lại hợp lệ.
- Mỗi bản ghi có cột Test Purpose nói rõ đang test gì.
- Không có 2 bản ghi cùng test 1 điểm.
- Cột # ghi B-01, B-02... Bảng khác gọi bản ghi biên bằng số này, vì có bản ghi không có mã.
- Cột Lớp ghi 1 trong 4: BOUNDARY, INVALID, NULL_EMPTY, SPECIAL.

## Bắt buộc có

Mỗi giá trị ở cột Ví dụ là 1 bản ghi.

| Điểm | Ví dụ |
|---|---|
| Giá trị giảm tại min và max | 1, 100 (mã Percent) |
| Giá trị giảm ngay ngoài biên | 0, 101 (mã Percent) |
| Đơn hàng tối thiểu bằng 0 | 0 |
| Đơn hàng tối thiểu âm | -100.000 |
| Lượt dùng bằng 0 | 0 |
| Mã NULL | NULL |
| Giá trị giảm NULL | NULL |
| Mã sai định dạng | SALE@20 |
| Giá trị giảm số thập phân | 10.5 (mã Percent) |
| Ngày đã qua nhưng trạng thái Active | Hết hạn hôm qua, Active |

## Khuôn đầu ra

```markdown
# Vouchers: biên và dữ liệu sai

Ngày chạy: YYYY-MM-DD

| # | Mã | Loại | Giá trị giảm | Trần giảm | Đơn hàng tối thiểu | Ngày hết hạn | Lượt dùng | Đã dùng | Trạng thái | Lớp | Test Purpose |
|---|---|---|---|---|---|---|---|---|---|---|---|
```

## Ví dụ

Trích 4 bản ghi. Ngày hết hạn tính từ ngày chạy.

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
| Thiếu điểm ngoài biên | Đối chiếu bảng "Bắt buộc có" |

## Dùng cho phần sau

- Kiểm dữ liệu.
- Test case negative và boundary lấy bản ghi từ bảng này.
