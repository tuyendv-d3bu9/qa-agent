# Phân lớp dữ liệu

## Mục đích

Trước khi sinh dữ liệu, biết mỗi field cần những loại giá trị nào. Thiếu lớp nào là thiếu test lớp đó.

## Đầu vào, đầu ra

| | File | Lấy gì |
|---|---|---|
| Đầu vào | knowledge/features/voucher.md | Rule đã chốt |
| Đầu vào | OUTPUT/test_cases.md | Các ô Test Data ghi [CAN_DU_LIEU] |
| Đầu vào | OUTPUT/test_scenarios.md | Bảng giá trị biên (nếu đã có từ Module 3) |
| Đầu ra | OUTPUT/test_data/data_class.md | Bảng lớp dữ liệu cho từng field |

## 5 lớp dữ liệu

| Lớp | Là gì | Ví dụ giá trị giảm % |
|---|---|---|
| VALID | Giá trị đúng, nằm trong khoảng bình thường | 10 |
| BOUNDARY | Đúng tại biên | 1, 100 |
| INVALID | Sai rule, sai kiểu | 0, -5, 150 |
| NULL_EMPTY | Không có giá trị | NULL, rỗng |
| SPECIAL | Ký tự lạ, định dạng không chuẩn | "10%", 10.5 |

## Quy ước dữ liệu test của khóa học

INPUT/ không quy định các field dưới đây. Đây là quy ước để sinh dữ liệu test. Rule nào đã chốt trong knowledge/features/voucher.md thì theo knowledge/features/voucher.md.

| Field | Kiểu | Quy ước |
|---|---|---|
| Mã voucher | Chuỗi | Chữ in hoa và số, 5 đến 12 ký tự, không dấu cách, không ký tự đặc biệt. Ví dụ GIAM50K, SALE20 |
| Loại giảm giá | Danh sách | Percent, Fixed, Freeship |
| Giá trị giảm | Số | Percent: 1 đến 100. Fixed: 1.000đ đến 500.000đ. Freeship: để trống |
| Trần giảm | Số | Chỉ mã Percent: 10.000đ đến 500.000đ. Mã Fixed, Freeship để trống |
| Đơn hàng tối thiểu | Số | Từ 0đ, rule không có max. Mã Freeship mặc định 200.000đ |
| Ngày hết hạn | Ngày | YYYY-MM-DD. Mã Active: từ ngày chạy trở đi. Mã Expired: trước ngày chạy |
| Giới hạn lượt dùng | Số nguyên | 1 đến 10.000 |
| Lượt đã dùng | Số nguyên | 0 đến bằng giới hạn lượt dùng |
| Trạng thái | Danh sách | Active, Expired, Disabled |

Field có trong knowledge/features/voucher.md mà bảng trên chưa có thì thêm vào data_class.md, ghi nguồn.

## Cách làm

1. Liệt kê đủ field từ bảng quy ước và knowledge/features/voucher.md.
2. Mỗi field điền đủ 5 lớp. Lớp nào không áp dụng thì ghi KHONG_AP_DUNG và lý do.
3. Mỗi dòng ghi nguồn: Q-ID, BR-xx, hoặc QUY_UOC.

## Khuôn đầu ra

```markdown
# Data Class: Voucher

| Field | Kiểu | Rule | VALID | BOUNDARY | INVALID | NULL_EMPTY | SPECIAL | Nguồn |
|---|---|---|---|---|---|---|---|---|
```

## Ví dụ

| Field | Kiểu | Rule | VALID | BOUNDARY | INVALID | NULL_EMPTY | SPECIAL | Nguồn |
|---|---|---|---|---|---|---|---|---|
| Đơn hàng tối thiểu | Số | Từ 0đ, không có max | 200.000 | 0 | -1, -100.000 | NULL | "200,000" | QUY_UOC |

## Lỗi hay gặp

| Lỗi | Sửa |
|---|---|
| Chỉ có VALID và INVALID | Điền đủ 5 lớp |
| Biên không khớp rule đã chốt | Lấy biên từ knowledge/features/voucher.md trước, quy ước sau |
| Không ghi nguồn | Dòng nào cũng có nguồn |

## Dùng cho phần sau

- Dataset thực tế và dataset biên sinh theo bảng này.
