# Phân lớp dữ liệu

## Mục đích

Trước khi sinh dữ liệu, biết mỗi field cần những loại giá trị nào. Thiếu lớp nào là thiếu test lớp đó.

## Đầu vào, đầu ra

| | File | Lấy gì |
|---|---|---|
| Đầu vào | knowledge/features/<feature>.md | Rule đã chốt. Đường dẫn tra ở knowledge/_system_map.json mục features_inventory |
| Đầu vào | knowledge/test-data-conventions.md | Danh sách field và quy ước |
| Đầu vào | OUTPUT/test_cases.md | Các ô Test Data ghi [CAN_DU_LIEU] |
| Đầu vào | OUTPUT/test_scenarios.md | Bảng giá trị biên (nếu đã có từ Module 3) |
| Đầu ra | OUTPUT/test_data/data_class.md | Bảng lớp dữ liệu cho từng field |

## 5 lớp dữ liệu

| Lớp | Là gì | Ví dụ với dự án mẫu ShopGo: giá trị giảm % |
|---|---|---|
| VALID | Giá trị đúng, nằm trong khoảng bình thường | 10 |
| BOUNDARY | Đúng tại biên | 1, 100 |
| INVALID | Sai rule, sai kiểu | 0, -5, 150 |
| NULL_EMPTY | Không có giá trị | NULL, rỗng |
| SPECIAL | Ký tự lạ, định dạng không chuẩn | "10%", 10.5 |

## Quy ước dữ liệu test

Xem knowledge/test-data-conventions.md

## Cách làm

1. Liệt kê field theo đúng thứ tự và đúng tên ở cột Field của knowledge/test-data-conventions.md. Thuộc tính của bản ghi có trong file rule của feature mà quy ước chưa có thì thêm dòng cuối bảng, cột Nguồn ghi thêm CHUA_CO_QUY_UOC: các bước sau chưa sinh dữ liệu cho field này, báo người dùng bổ sung quy ước. Ô nhập, nút bấm trên màn hình không phải thuộc tính của bản ghi, không thêm.
2. Mỗi field điền đủ 5 lớp. Lớp nào không áp dụng thì ghi KHONG_AP_DUNG và lý do.
3. Mỗi dòng ghi nguồn: mã rule trong file rule của feature (Q-ID, BR-xx, hoặc mã khác file đó dùng), hoặc QUY_UOC.
4. Gộp mọi field vào 1 bảng.

## Khuôn đầu ra

```markdown
# Data Class: <tên feature>

| Field | Kiểu | Rule | VALID | BOUNDARY | INVALID | NULL_EMPTY | SPECIAL | Nguồn |
|---|---|---|---|---|---|---|---|---|
```

## Ví dụ

Ví dụ với dự án mẫu ShopGo, feature voucher:

| Field | Kiểu | Rule | VALID | BOUNDARY | INVALID | NULL_EMPTY | SPECIAL | Nguồn |
|---|---|---|---|---|---|---|---|---|
| Đơn hàng tối thiểu | Số | Từ 0đ, không có max | 200.000 | 0 | -1, -100.000 | NULL | "200,000" | QUY_UOC |

## Lỗi hay gặp

| Lỗi | Sửa |
|---|---|
| Chỉ có VALID và INVALID | Điền đủ 5 lớp |
| Biên không khớp rule đã chốt | Lấy biên từ file rule của feature trước, quy ước sau |
| Không ghi nguồn | Dòng nào cũng có nguồn |
| Đổi tên field | Giữ đúng tên ở cột Field của quy ước, các bước sau dùng tên này làm tên cột |

## Dùng cho phần sau

- Dataset thực tế và dataset biên sinh theo bảng này.
