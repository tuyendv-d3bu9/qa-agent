# Dataset sát nghiệp vụ

## Mục đích

Sinh bộ voucher giống thật để test luồng bình thường. Dữ liệu giả, nhưng nhìn như chương trình khuyến mãi thật của shop Việt Nam.

## Đầu vào, đầu ra

| | File | Lấy gì |
|---|---|---|
| Đầu vào | OUTPUT/test_data/data_class.md | Lớp VALID của từng field |
| Đầu vào | knowledge/test-data-conventions.md | Quy ước field |
| Đầu vào | OUTPUT/test_cases.md | Các ô [CAN_DU_LIEU] mô tả mã cần có |
| Đầu ra | OUTPUT/test_data/vouchers.md | Bảng voucher, từ 20 bản ghi trở lên |

## Thế nào là sát nghiệp vụ

| Điểm | Nên | Không nên |
|---|---|---|
| Mã | Đúng quy ước, gợi nhớ chương trình: GIAM50K, SALE20 | V001, VOUCHER1 |
| Giá trị giảm % | Phổ biến 10 đến 30 | 90 |
| Ngày hết hạn | Từ ngày chạy đến 6 tháng sau | Năm 2030, ngày đã qua mà vẫn Active |
| Đơn hàng tối thiểu | Hợp với hàng thời trang, gia dụng | 1đ, 50.000.000đ |
| Độ đa dạng | Trộn Percent và Fixed, nhiều mức | 20 mã giống hệt nhau |
| Tình huống tự nhiên | Có mã sắp hết hạn, có mã còn dưới 5% lượt dùng | Toàn mã "đẹp" |

## Cách làm

1. Lấy ngày chạy làm mốc. Ngày hết hạn tính từ mốc này.
2. Sinh từ 20 bản ghi, trộn Percent và Fixed, có ít nhất 2 mã Freeship.
3. Có ít nhất 2 mã sắp hết hạn (hết hạn trong 7 ngày từ ngày chạy), 2 mã còn dưới 5% lượt dùng (cột Đã dùng trên 95% cột Lượt dùng).
4. Mã Percent có Trần giảm. Mã Fixed, Freeship để trống Trần giảm. Mã Freeship để trống Giá trị giảm.
5. Mọi giá trị nằm trong khoảng hợp lệ ở cột Rule của data_class.md.
6. Đọc các ô [CAN_DU_LIEU] trong test_cases.md. Mỗi điều kiện về mã (loại mã, hết lượt, hết hạn, so với đơn hàng tối thiểu) có ít nhất 1 bản ghi hợp.
7. Có ít nhất 1 mã Expired (ngày hết hạn đã qua) và 1 mã Disabled. Các mã còn lại Active, ngày hết hạn từ ngày chạy trở đi.

## Khuôn đầu ra

```markdown
# Vouchers: dataset thực tế

Ngày chạy: YYYY-MM-DD

| Mã | Loại | Giá trị giảm | Trần giảm | Đơn hàng tối thiểu | Ngày hết hạn | Lượt dùng | Đã dùng | Trạng thái | Ghi chú |
|---|---|---|---|---|---|---|---|---|---|
```

## 5 bẫy khi AI sinh dữ liệu

| Bẫy | Ví dụ | Tránh |
|---|---|---|
| Lặp đơn điệu | 5 mã cùng giảm 10%, cùng tối thiểu 200.000đ | Yêu cầu đa dạng hóa |
| Phi thực tế | Mã VOUCHER1, giảm 500% | Nói rõ quy ước và khoảng hợp lệ |
| Sai logic ngày | Hết hạn năm 2030, hoặc đã qua mà Active | Cho mốc ngày cụ thể |
| Sai loại | Mã Fixed nhưng ghi giá trị là 20% | Nói rõ rule từng loại |
| Thiếu tình huống tự nhiên | Không mã nào gần hết lượt | Yêu cầu số lượng cụ thể |

## Dùng cho phần sau

- Xuất CSV, SQL, JSON.
- Test case luồng bình thường lấy mã từ bảng này.
