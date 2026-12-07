# Data Class: voucher

| Field | Kiểu | Rule | VALID | BOUNDARY | INVALID | NULL_EMPTY | SPECIAL | Nguồn |
|---|---|---|---|---|---|---|---|---|
| Mã | Chuỗi | Chữ in hoa và số, 5 đến 12 ký tự, không dấu cách, không ký tự đặc biệt. Không trùng. Hệ thống không phân biệt hoa thường khi nhập (Q-D10-01) | SALE15, GIAM50K | 5 ký tự: BIEN5; 12 ký tự: BIENMAXLEN12 | 4 ký tự: BIE4; 13 ký tự: BIENMAXLEN013; ký tự đặc biệt: SALE@20 | NULL, rỗng | Chữ thường: bien028; có dấu tiếng Việt: GIẢM029 | QUY_UOC, Q-D10-01 |
| Loại | Danh sách | Percent, Fixed, Freeship | Percent, Fixed, Freeship | KHONG_AP_DUNG: field Danh sách không có biên | Cashback (ngoài danh sách) | NULL, rỗng | percent (chữ thường), Phần trăm | BR-01, Q-D01-01, QUY_UOC |
| Giá trị giảm | Số | Percent: 1 đến 100. Fixed: 1.000 đến 500.000. Freeship: để trống | Percent 15; Fixed 50.000 | Percent 1, 100; Fixed 1.000, 500.000 | Percent 0, 101; Fixed 999, 500.001; Freeship có giá trị 30.000 | NULL với mã Percent, Fixed | 10.5 (mã Percent), "15%", "50,000" | BR-01, QUY_UOC |
| Trần giảm | Số | Chỉ mã Percent: 10.000 đến 500.000, bắt buộc có. Mã Fixed, Freeship để trống | 50.000 | 10.000, 500.000 | 9.999, 500.001; mã Fixed có trần 20.000 | NULL với mã Percent (trái rule mã % có trần) | "50k", "50,000" | Q-D02-01, QUY_UOC |
| Đơn hàng tối thiểu | Số | Từ 0, không có max. So trên tổng đơn gồm phí ship, đạt khi lớn hơn hoặc bằng. Mã Freeship mặc định 200.000 | 200.000 | 0 | -1, -100.000 | NULL | "200,000" | BR-02, Q-D03-01, Q-D03-02, Q-D01-01, QUY_UOC |
| Ngày hết hạn | Ngày | YYYY-MM-DD. Hiệu lực đến 23:59:59 GMT+7 của ngày hết hạn. Active: từ ngày chạy trở đi. Expired: trước ngày chạy | 2027-01-31 (Active) | 2026-12-07 với Active (đúng ngày chạy); 2026-12-06 với Expired (ngày liền trước) | 2026-12-06 với Active; 2027-01-31 với Expired | NULL | 07/12/2026 | BR-03, Q-D04-01, Q-D04-02, QUY_UOC |
| Lượt dùng | Số nguyên | 1 đến 10.000, giới hạn tổng lượt toàn hệ thống | 500 | 1, 10.000 | 0, 10.001 | NULL | 100.5 | Q-D05-01, QUY_UOC |
| Đã dùng | Số nguyên | 0 đến bằng Lượt dùng. Bằng Lượt dùng là hết lượt | 120 | 0; bằng Lượt dùng | -1; lớn hơn Lượt dùng | NULL | 3.5 | Q-D05-01, Q-D14-01, QUY_UOC |
| Trạng thái | Danh sách | Active, Expired, Disabled. Khớp với Ngày hết hạn | Active, Expired, Disabled | KHONG_AP_DUNG: field Danh sách không có biên | Deleted (ngoài danh sách) | NULL, rỗng | ACTIVE (chữ in hoa toàn bộ) | Q-D19-01, BR-03, QUY_UOC |
| Ô nhập Mã giảm giá | Chuỗi | Field ở trang Thanh toán, không phải cột của bảng mã. Cắt khoảng trắng đầu cuối, không phân biệt hoa thường, tự chuyển in hoa. Không có trong quy ước nên không có cột trong dataset | SALE15 | sale15 (chữ thường), " SALE15 " (khoảng trắng đầu cuối) | Chuỗi không trùng mã nào: KHONGTONTAI | Rỗng | Sale15 (lẫn hoa thường) | Q-D10-01, Q-D10-02, Q-D13-01 |

Ngày chạy làm mốc: 2026-12-07.
