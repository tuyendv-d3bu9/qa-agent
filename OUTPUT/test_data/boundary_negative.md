# Dataset biên và dữ liệu sai: voucher

Ngày chạy: 2026-12-07

| # | Mã | Loại | Giá trị giảm | Trần giảm | Đơn hàng tối thiểu | Ngày hết hạn | Lượt dùng | Đã dùng | Trạng thái | Lớp | Test Purpose |
|---|---|---|---|---|---|---|---|---|---|---|---|
| B-01 | BIEN001 | Percent | 1 | 50.000 | 200.000 | 2026-12-31 | 100 | 0 | Active | BOUNDARY | Giá trị giảm mã Percent bằng min 1 |
| B-02 | BIEN002 | Percent | 100 | 50.000 | 200.000 | 2026-12-31 | 100 | 0 | Active | BOUNDARY | Giá trị giảm mã Percent bằng max 100 |
| B-03 | BIEN003 | Percent | 0 | 50.000 | 200.000 | 2026-12-31 | 100 | 0 | Active | INVALID | Giá trị giảm mã Percent dưới min 1 đơn vị |
| B-04 | BIEN004 | Percent | 101 | 50.000 | 200.000 | 2026-12-31 | 100 | 0 | Active | INVALID | Giá trị giảm mã Percent trên max 1 đơn vị |
| B-05 | BIEN005 | Fixed | 1.000 | | 200.000 | 2026-12-31 | 100 | 0 | Active | BOUNDARY | Giá trị giảm mã Fixed bằng min 1.000 |
| B-06 | BIEN006 | Fixed | 500.000 | | 200.000 | 2026-12-31 | 100 | 0 | Active | BOUNDARY | Giá trị giảm mã Fixed bằng max 500.000 |
| B-07 | BIEN007 | Fixed | 999 | | 200.000 | 2026-12-31 | 100 | 0 | Active | INVALID | Giá trị giảm mã Fixed dưới min 1 đơn vị |
| B-08 | BIEN008 | Fixed | 500.001 | | 200.000 | 2026-12-31 | 100 | 0 | Active | INVALID | Giá trị giảm mã Fixed trên max 1 đơn vị |
| B-09 | BIEN009 | Percent | 10 | 10.000 | 200.000 | 2026-12-31 | 100 | 0 | Active | BOUNDARY | Trần giảm mã Percent bằng min 10.000 |
| B-10 | BIEN010 | Percent | 10 | 500.000 | 200.000 | 2026-12-31 | 100 | 0 | Active | BOUNDARY | Trần giảm mã Percent bằng max 500.000 |
| B-11 | BIEN011 | Percent | 10 | 9.999 | 200.000 | 2026-12-31 | 100 | 0 | Active | INVALID | Trần giảm mã Percent dưới min 1 đơn vị |
| B-12 | BIEN012 | Percent | 10 | 500.001 | 200.000 | 2026-12-31 | 100 | 0 | Active | INVALID | Trần giảm mã Percent trên max 1 đơn vị |
| B-13 | BIEN013 | Percent | 10 | 50.000 | 0 | 2026-12-31 | 100 | 0 | Active | BOUNDARY | Đơn hàng tối thiểu bằng 0 |
| B-14 | BIEN014 | Percent | 10 | 50.000 | -1 | 2026-12-31 | 100 | 0 | Active | INVALID | Đơn hàng tối thiểu ngay dưới min 0 (âm 1 đơn vị) |
| B-15 | BIEN015 | Percent | 10 | 50.000 | -100.000 | 2026-12-31 | 100 | 0 | Active | INVALID | Đơn hàng tối thiểu âm -100.000 theo mục Dataset biên bắt buộc có |
| B-16 | BIEN016 | Percent | 10 | 50.000 | 200.000 | 2026-12-31 | 1 | 0 | Active | BOUNDARY | Lượt dùng bằng min 1 |
| B-17 | BIEN017 | Percent | 10 | 50.000 | 200.000 | 2026-12-31 | 10.000 | 0 | Active | BOUNDARY | Lượt dùng bằng max 10.000 |
| B-18 | BIEN018 | Percent | 10 | 50.000 | 200.000 | 2026-12-31 | 0 | 0 | Active | INVALID | Lượt dùng bằng 0, dưới min 1 đơn vị |
| B-19 | BIEN019 | Percent | 10 | 50.000 | 200.000 | 2026-12-31 | 10.001 | 0 | Active | INVALID | Lượt dùng trên max 1 đơn vị |
| B-20 | BIEN020 | Percent | 10 | 50.000 | 200.000 | 2026-12-31 | 100 | 100 | Active | BOUNDARY | Đã dùng bằng Lượt dùng (mã hết lượt) |
| B-21 | BIEN021 | Percent | 10 | 50.000 | 200.000 | 2026-12-31 | 100 | -1 | Active | INVALID | Đã dùng âm, dưới min 0 một đơn vị |
| B-22 | BIEN022 | Percent | 10 | 50.000 | 200.000 | 2026-12-31 | 100 | 101 | Active | INVALID | Đã dùng lớn hơn Lượt dùng 1 đơn vị |
| B-23 | BIEN5 | Percent | 10 | 50.000 | 200.000 | 2026-12-31 | 100 | 0 | Active | BOUNDARY | Mã dài 5 ký tự, bằng độ dài min |
| B-24 | BIENMAXLEN12 | Percent | 10 | 50.000 | 200.000 | 2026-12-31 | 100 | 0 | Active | BOUNDARY | Mã dài 12 ký tự, bằng độ dài max |
| B-25 | BIE4 | Percent | 10 | 50.000 | 200.000 | 2026-12-31 | 100 | 0 | Active | INVALID | Mã dài 4 ký tự, dưới độ dài min |
| B-26 | BIENMAXLEN013 | Percent | 10 | 50.000 | 200.000 | 2026-12-31 | 100 | 0 | Active | INVALID | Mã dài 13 ký tự, trên độ dài max |
| B-27 | SALE@20 | Percent | 10 | 50.000 | 200.000 | 2026-12-31 | 100 | 0 | Active | INVALID | Mã sai định dạng, có ký tự đặc biệt |
| B-28 | bien028 | Percent | 10 | 50.000 | 200.000 | 2026-12-31 | 100 | 0 | Active | SPECIAL | Mã viết chữ thường, quy ước cần chữ in hoa |
| B-29 | GIẢM029 | Percent | 10 | 50.000 | 200.000 | 2026-12-31 | 100 | 0 | Active | SPECIAL | Mã có chữ tiếng Việt có dấu |
| B-30 | NULL | Percent | 10 | 50.000 | 200.000 | 2026-12-31 | 100 | 0 | Active | NULL_EMPTY | Mã bị bỏ trống |
| B-31 | BIEN031 | NULL | 10 | 50.000 | 200.000 | 2026-12-31 | 100 | 0 | Active | NULL_EMPTY | Loại bị bỏ trống |
| B-32 | BIEN032 | Cashback | 10 | 50.000 | 200.000 | 2026-12-31 | 100 | 0 | Active | INVALID | Loại ngoài danh sách Percent, Fixed, Freeship |
| B-33 | BIEN033 | Percent | NULL | 50.000 | 200.000 | 2026-12-31 | 100 | 0 | Active | NULL_EMPTY | Giá trị giảm mã Percent bị bỏ trống |
| B-34 | BIEN034 | Percent | 10.5 | 50.000 | 200.000 | 2026-12-31 | 100 | 0 | Active | SPECIAL | Giá trị giảm mã Percent là số thập phân |
| B-35 | BIEN035 | Freeship | 30.000 | | 200.000 | 2026-12-31 | 100 | 0 | Active | INVALID | Mã Freeship có Giá trị giảm, quy ước để trống |
| B-36 | BIEN036 | Percent | 10 | NULL | 200.000 | 2026-12-31 | 100 | 0 | Active | NULL_EMPTY | Mã Percent thiếu Trần giảm, trái rule mã % có trần |
| B-37 | BIEN037 | Fixed | 50.000 | 20.000 | 200.000 | 2026-12-31 | 100 | 0 | Active | INVALID | Mã Fixed có Trần giảm, quy ước để trống |
| B-38 | BIEN038 | Percent | 10 | 50.000 | NULL | 2026-12-31 | 100 | 0 | Active | NULL_EMPTY | Đơn hàng tối thiểu bị bỏ trống |
| B-39 | BIEN039 | Percent | 10 | 50.000 | 200.000 | NULL | 100 | 0 | Active | NULL_EMPTY | Ngày hết hạn bị bỏ trống |
| B-40 | BIEN040 | Percent | 10 | 50.000 | 200.000 | 2026-12-07 | 100 | 0 | Active | BOUNDARY | Ngày hết hạn bằng ngày chạy, trạng thái Active |
| B-41 | BIEN041 | Percent | 10 | 50.000 | 200.000 | 2026-12-06 | 100 | 0 | Active | INVALID | Ngày hết hạn đã qua (hôm qua) nhưng trạng thái Active |
| B-42 | BIEN042 | Percent | 10 | 50.000 | 200.000 | 2027-01-31 | 100 | 0 | Expired | INVALID | Trạng thái Expired nhưng Ngày hết hạn còn ở tương lai |
| B-43 | BIEN043 | Percent | 10 | 50.000 | 200.000 | 07/12/2026 | 100 | 0 | Active | SPECIAL | Ngày hết hạn sai định dạng DD/MM/YYYY |
| B-44 | BIEN044 | Percent | 10 | 50.000 | 200.000 | 2026-12-31 | NULL | 0 | Active | NULL_EMPTY | Lượt dùng bị bỏ trống |
| B-45 | BIEN045 | Percent | 10 | 50.000 | 200.000 | 2026-12-31 | 100.5 | 0 | Active | SPECIAL | Lượt dùng là số thập phân |
| B-46 | BIEN046 | Percent | 10 | 50.000 | 200.000 | 2026-12-31 | 100 | 3.5 | Active | SPECIAL | Đã dùng là số thập phân |
| B-47 | BIEN047 | Percent | 10 | 50.000 | 200.000 | 2026-12-31 | 100 | 0 | NULL | NULL_EMPTY | Trạng thái bị bỏ trống |
| B-48 | BIEN048 | Percent | 10 | 50.000 | 200.000 | 2026-12-31 | 100 | 0 | Deleted | INVALID | Trạng thái ngoài danh sách Active, Expired, Disabled |
