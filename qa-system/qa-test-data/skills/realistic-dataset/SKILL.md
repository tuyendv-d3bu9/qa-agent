---
name: realistic-dataset
description: Sinh dataset sát nghiệp vụ từ lớp VALID. Dùng ở qa-test-data bước 2, ghi OUTPUT/test_data/dataset.md.
---

# Dataset sát nghiệp vụ

## Mục đích

Sinh bộ dữ liệu giống thật để test luồng bình thường. Dữ liệu giả, nhưng nhìn như dữ liệu thật của hệ thống đang test.

## Đầu vào, đầu ra

| | File | Lấy gì |
|---|---|---|
| Đầu vào | OUTPUT/test_data/data_class.md | Lớp VALID của từng field |
| Đầu vào | knowledge/_data_spec.json | Cấu hình field, variants, constraints để dùng `spec:` |
| Đầu vào | knowledge/test-data-conventions.md | Field, mục "Dataset thực tế bắt buộc có", mục "Thế nào là sát nghiệp vụ" |
| Đầu vào | OUTPUT/test_cases.json, OUTPUT/test_design_index.json | Tra cứu nhanh `needs_data_ids`, vùng rủi ro `P1`, Top 3 Viewpoint, kỹ thuật DT/ST |
| Đầu ra | OUTPUT/test_data/dataset.md | Bảng dữ liệu, từ 20 bản ghi trở lên |

## Thế nào là sát nghiệp vụ

| Điểm | Nên | Không nên |
|---|---|---|
| Field khóa | Đúng quy ước, gợi nhớ nghiệp vụ | Đánh số máy móc: X001, X002 |
| Giá trị số | Mức hay gặp ngoài đời | Toàn cực trị, toàn số tròn |
| Ngày | Quanh ngày chạy, khớp với trạng thái | Năm 2030, ngày đã qua mà vẫn còn hiệu lực |
| Độ đa dạng | Mỗi giá trị của field Danh sách đều có mặt, nhiều mức | 20 bản ghi giống hệt nhau |
| Tình huống tự nhiên | Có bản ghi gần biên nghiệp vụ, theo quy ước | Toàn bản ghi "đẹp" |

Mức cụ thể của dự án đang test nằm ở mục "Thế nào là sát nghiệp vụ" trong knowledge/test-data-conventions.md.

## Cách làm

1. Lấy ngày chạy làm mốc. Ngày tính từ mốc này.
2. Sinh từ 20 bản ghi.
3. Cột của bảng: các field theo đúng thứ tự và đúng tên ở cột Field của knowledge/test-data-conventions.md, thêm cột Ghi chú ở cuối.
4. Field khóa (field đầu tiên) không trùng.
5. Mỗi giá trị của field Danh sách có ít nhất 1 bản ghi.
6. Làm đủ mục "Dataset thực tế bắt buộc có" trong knowledge/test-data-conventions.md.
7. Mọi giá trị nằm trong khoảng hợp lệ ở cột Rule của data_class.md.
8. Đọc `needs_data_ids` trong `OUTPUT/test_cases.json` (hoặc dùng `node qa-system/qa-test-data/tools/data-gen.js --list-needs-data`) và vùng `P1` trong `OUTPUT/test_design_index.json`. Mỗi điều kiện về dữ liệu có ít nhất 1 bản ghi hợp, ưu tiên nhiều biến thể cho vùng `P1`.
9. Dùng `node qa-system/qa-test-data/tools/data-gen.js` (kết hợp `spec:` và `gen:`) để sinh dữ liệu nền, sau đó rà soát và bổ sung tình huống nghiệp vụ đặc thù vào `OUTPUT/test_data/dataset.md`.
10. Số tiền viết có dấu chấm phân cách nghìn: 200.000. Ô không có giá trị để trống.

## Khuôn đầu ra

Dùng khuôn assets/dataset.md

## Ví dụ

Ví dụ với dự án mẫu ShopGo, feature voucher, 2 bản ghi:

| Mã | Loại | Giá trị giảm | Trần giảm | Đơn hàng tối thiểu | Ngày hết hạn | Lượt dùng | Đã dùng | Trạng thái | Ghi chú |
|---|---|---|---|---|---|---|---|---|---|
| SALE15 | Percent | 15 | 50.000 | 200.000 | 2026-12-31 | 500 | 120 | Active | Mã % phổ biến |
| GIAM50K | Fixed | 50.000 | | 300.000 | 2026-12-10 | 200 | 195 | Active | Sắp hết hạn, còn dưới 5% lượt |

## 5 bẫy khi AI sinh dữ liệu

| Bẫy | Ví dụ với dự án mẫu ShopGo | Tránh |
|---|---|---|
| Lặp đơn điệu | 5 mã cùng giảm 10%, cùng tối thiểu 200.000đ | Yêu cầu đa dạng hóa |
| Phi thực tế | Mã VOUCHER1, giảm 500% | Nói rõ quy ước và khoảng hợp lệ |
| Sai logic ngày | Hết hạn năm 2030, hoặc đã qua mà Active | Cho mốc ngày cụ thể |
| Sai loại | Mã Fixed nhưng ghi giá trị là 20% | Nói rõ rule từng loại |
| Thiếu tình huống tự nhiên | Không mã nào gần hết lượt | Yêu cầu số lượng cụ thể |
