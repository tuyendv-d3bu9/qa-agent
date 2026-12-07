# Tri thức: quy ước dữ liệu test

Feature: voucher (dự án mẫu ShopGo). File rule đã chốt: knowledge/features/voucher.md

INPUT/ không quy định các field dưới đây. Đây là quy ước để sinh dữ liệu test. Rule nào đã chốt trong file rule của feature thì theo file đó.

## Field

Field đầu tiên là khóa: không trùng trong dataset thực tế.

| Field | Tên cột xuất | Kiểu | Bắt buộc | Quy ước |
|---|---|---|---|---|
| Mã | code | Chuỗi | Có | Chữ in hoa và số, 5 đến 12 ký tự, không dấu cách, không ký tự đặc biệt. Ví dụ GIAM50K, SALE20 |
| Loại | discount_type | Danh sách | Có | Percent, Fixed, Freeship |
| Giá trị giảm | discount_value | Số | Có, trừ Freeship | Percent: 1 đến 100. Fixed: 1.000đ đến 500.000đ. Freeship: để trống |
| Trần giảm | max_discount | Số | Chỉ mã Percent | Chỉ mã Percent: 10.000đ đến 500.000đ. Mã Fixed, Freeship để trống |
| Đơn hàng tối thiểu | min_order | Số | Có | Từ 0đ, rule không có max. Mã Freeship mặc định 200.000đ |
| Ngày hết hạn | expiry_date | Ngày | Có | YYYY-MM-DD. Mã Active: từ ngày chạy trở đi. Mã Expired: trước ngày chạy |
| Lượt dùng | usage_limit | Số nguyên | Có | Giới hạn lượt dùng, 1 đến 10.000 |
| Đã dùng | used_count | Số nguyên | Có | Lượt đã dùng, 0 đến bằng Lượt dùng |
| Trạng thái | status | Danh sách | Có | Active, Expired, Disabled |

Kiểu dùng 1 trong 5: Chuỗi, Danh sách, Số, Số nguyên, Ngày. Số viết dấu chấm phân cách nghìn (200.000); số thập phân viết dấu chấm trước 1 hoặc 2 chữ số (10.5). Field Danh sách: cột Quy ước chỉ ghi các giá trị, cách nhau dấu phẩy.

Field có trong file rule của feature mà bảng trên chưa có thì thêm vào data_class.md, ghi nguồn.

## Xuất file

| Mục | Giá trị |
|---|---|
| Bảng SQL | vouchers |
| Đơn vị tiền | VND, số nguyên |

## Dataset thực tế bắt buộc có

- Trộn Percent và Fixed, nhiều mức. Ít nhất 2 mã Freeship.
- Mã Percent có Trần giảm. Mã Fixed, Freeship để trống Trần giảm. Mã Freeship để trống Giá trị giảm.
- Ít nhất 2 mã sắp hết hạn: ngày hết hạn từ ngày chạy đến ngày chạy cộng 7 ngày.
- Ít nhất 2 mã còn dưới 5% lượt dùng: Đã dùng trên 95% Lượt dùng và nhỏ hơn Lượt dùng.
- Ít nhất 1 mã Expired (ngày hết hạn đã qua) và 1 mã Disabled. Các mã còn lại Active, ngày hết hạn từ ngày chạy trở đi.

## Thế nào là sát nghiệp vụ

| Điểm | Nên | Không nên |
|---|---|---|
| Mã | Gợi nhớ chương trình: GIAM50K, SALE20 | V001, VOUCHER1 |
| Giá trị giảm % | Phổ biến 10 đến 30 | 90 |
| Ngày hết hạn | Từ ngày chạy đến 6 tháng sau | Năm 2030 |
| Đơn hàng tối thiểu | Hợp với hàng thời trang, gia dụng | 1đ, 50.000.000đ |

## Dataset biên bắt buộc có

Mỗi giá trị ở cột Ví dụ là 1 bản ghi.

| Điểm | Ví dụ |
|---|---|
| Giá trị giảm tại min và max | 1, 100 (mã Percent) |
| Giá trị giảm ngay ngoài biên | 0, 101 (mã Percent) |
| Đơn hàng tối thiểu bằng 0 | 0 |
| Đơn hàng tối thiểu ngay dưới 0 | -1 |
| Lượt dùng bằng 0 | 0 |
| Mã NULL | NULL |
| Giá trị giảm NULL | NULL |
| Mã sai định dạng | SALE@20 |
| Giá trị giảm số thập phân | 10.5 (mã Percent) |
| Ngày đã qua nhưng trạng thái Active | Hết hạn hôm qua, Active |
