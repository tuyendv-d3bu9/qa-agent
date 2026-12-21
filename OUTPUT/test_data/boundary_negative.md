# Dataset biên và dữ liệu sai: voucher

Ngày chạy: 2026-12-16

| # | Mã | Loại | Giá trị giảm | Trần giảm | Đơn hàng tối thiểu | Ngày hết hạn | Lượt dùng | Đã dùng | Trạng thái | Lớp | Test Purpose |
|---|---|---|---|---|---|---|---|---|---|---|---|
| B-01 | BIEN001 | Percent | 1 | 50.000 | 200.000 | 2026-12-31 | 100 | 0 | Active | BOUNDARY | Giá trị giảm mã Percent bằng min (1%) |
| B-02 | BIEN002 | Percent | 100 | 50.000 | 200.000 | 2026-12-31 | 100 | 0 | Active | BOUNDARY | Giá trị giảm mã Percent bằng max (100%) |
| B-03 | BIEN003 | Percent | 0 | 50.000 | 200.000 | 2026-12-31 | 100 | 0 | Active | INVALID | Giá trị giảm mã Percent ngay dưới min (0%) |
| B-04 | BIEN004 | Percent | 101 | 50.000 | 200.000 | 2026-12-31 | 100 | 0 | Active | INVALID | Giá trị giảm mã Percent ngay trên max (101%) |
| B-05 | BIEN005 | Percent | 10 | 50.000 | 0 | 2026-12-31 | 100 | 0 | Active | BOUNDARY | Đơn hàng tối thiểu bằng 0đ |
| B-06 | BIEN006 | Percent | 10 | 50.000 | -1 | 2026-12-31 | 100 | 0 | Active | INVALID | Đơn hàng tối thiểu ngay dưới 0đ (-1đ) |
| B-07 | BIEN007 | Percent | 10 | 50.000 | 200.000 | 2026-12-31 | 0 | 0 | Active | INVALID | Lượt dùng bằng 0 (ngay dưới min 1) |
| B-08 | NULL | Percent | 10 | 50.000 | 200.000 | 2026-12-31 | 100 | 0 | Active | NULL_EMPTY | Mã giảm giá bị bỏ trống (NULL) |
| B-09 | BIEN009 | Percent | NULL | 50.000 | 200.000 | 2026-12-31 | 100 | 0 | Active | NULL_EMPTY | Giá trị giảm bị bỏ trống (NULL) đối với mã Percent |
| B-10 | SALE@20 | Percent | 10 | 50.000 | 200.000 | 2026-12-31 | 100 | 0 | Active | SPECIAL | Mã sai định dạng chứa ký tự đặc biệt (SALE@20) |
| B-11 | BIEN011 | Percent | 10.5 | 50.000 | 200.000 | 2026-12-31 | 100 | 0 | Active | SPECIAL | Giá trị giảm mã Percent là số thập phân (10.5) |
| B-12 | BIEN012 | Percent | 10 | 50.000 | 200.000 | 2026-12-15 | 100 | 0 | Active | INVALID | Ngày hết hạn đã qua (hôm qua) nhưng trạng thái vẫn Active |
| B-13 | KHONGTONTAI | Percent | 10 | 50.000 | 200.000 | 2026-12-31 | 100 | 0 | Active | INVALID | Chuỗi mã không tồn tại trong hệ thống (dùng cho VOUCHER-002, VOUCHER-008) |
| B-14 | ABCDE | Percent | 10 | 50.000 | 200.000 | 2026-12-31 | 100 | 0 | Active | BOUNDARY | Mã có độ dài bằng minLength (5 ký tự) |
| B-15 | ABCDEFGHIJKL | Percent | 10 | 50.000 | 200.000 | 2026-12-31 | 100 | 0 | Active | BOUNDARY | Mã có độ dài bằng maxLength (12 ký tự) |
| B-16 | AAAAAAAAAAAAA | Percent | 10 | 50.000 | 200.000 | 2026-12-31 | 100 | 0 | Active | INVALID | Mã vượt quá độ dài maxLength (13 ký tự) |
| B-17 | BIEN017 | Percent | 10 | 50.000 | 200.000 | 2026-12-16 | 100 | 0 | Active | BOUNDARY | Ngày hết hạn trùng đúng ngày chạy (còn hiệu lực đến 23:59:59 GMT+7) |
| B-18 | BIEN018 | Percent | 10 | 50.000 | 200.000 | 2026-12-31 | 10.000 | 0 | Active | BOUNDARY | Lượt dùng bằng max (10.000) |
| B-19 | BIEN019 | Percent | 10 | 50.000 | 200.000 | 2026-12-31 | 100 | 101 | Active | INVALID | Đã dùng vượt quá Lượt dùng (101 > 100) |
| B-20 | BIEN020 | Percent | 10 | 50.000 | 200.000 | NULL | 100 | 0 | Active | NULL_EMPTY | Ngày hết hạn bị bỏ trống (NULL) |
| B-21 |  sale15  | Percent | 10 | 50.000 | 200.000 | 2026-12-31 | 100 | 0 | Active | SPECIAL | Mã nhập chữ thường và khoảng trắng đầu cuối để kiểm tra chuẩn hóa |
