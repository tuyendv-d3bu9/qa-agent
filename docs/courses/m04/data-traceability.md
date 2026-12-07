# Truy vết test case và dữ liệu

## Mục đích

Biết test case nào dùng bản ghi nào. Khi dữ liệu đổi thì biết test case nào bị ảnh hưởng.

## Đầu vào, đầu ra

| | File | Lấy gì |
|---|---|---|
| Đầu vào | OUTPUT/test_cases.md | Test case, ô Test Data ghi [CAN_DU_LIEU] |
| Đầu vào | OUTPUT/test_ideas.md | Dùng khi chưa có test_cases.md |
| Đầu vào | OUTPUT/test_data/dataset.md, boundary_negative.md | Bản ghi đã duyệt |
| Đầu ra | OUTPUT/test_data/traceability.md | Bảng nối |

## Quy tắc

- Không sửa test_cases.md. File đó là đầu ra của qa-test-design. Chỉ nối bằng bảng truy vết.
- Mỗi test case có [CAN_DU_LIEU] phải có ít nhất 1 bản ghi, hoặc được ghi THIEU_DU_LIEU.
- Cột Bảng ghi dataset hoặc boundary_negative.
- Cột Bản ghi: bảng dataset ghi giá trị field khóa (cột đầu), bảng boundary_negative ghi số ở cột # (ví dụ B-08).
- Bản ghi không gắn test case nào là KHONG_GAN, liệt kê ở bảng cuối. Đó là dữ liệu thừa hoặc test case còn thiếu.
- Mỗi cặp test case và bản ghi là 1 dòng. Test case dùng 2 bản ghi thì 2 dòng.
- Cột Lớp: bản ghi của bảng dataset ghi VALID, bản ghi của bảng boundary_negative ghi theo cột Lớp của bảng đó.
- Test case chưa có bản ghi phù hợp thì cột Bản ghi ghi THIEU_DU_LIEU, và liệt kê ở bảng "Test case thiếu dữ liệu". Dữ liệu ngoài bộ dữ liệu này (ví dụ với dự án mẫu ShopGo: giỏ hàng, tài khoản, địa chỉ) cũng ghi THIEU_DU_LIEU, nêu rõ cần gì.

## Cách làm

1. Lấy danh sách test case có [CAN_DU_LIEU].
2. Mỗi test case chọn bản ghi đúng điều kiện trong Precondition và Steps.
3. Ghi lớp dữ liệu của bản ghi.
4. Liệt kê bản ghi KHONG_GAN và test case THIEU_DU_LIEU ở cuối.

## Khuôn đầu ra

```markdown
# Traceability: test case và dữ liệu

| TC_ID | Title | Bản ghi | Bảng | Lớp | Ghi chú |
|---|---|---|---|---|---|

## Test case thiếu dữ liệu
| TC_ID | Cần dữ liệu gì |
|---|---|

## Bản ghi không gắn test case
| Bản ghi | Bảng |
|---|---|
```

## Ví dụ

Ví dụ với dự án mẫu ShopGo, feature voucher:

| TC_ID | Title | Bản ghi | Bảng | Lớp | Ghi chú |
|---|---|---|---|---|---|
| VOUCHER-009 | Verify mã áp được khi tổng đơn gồm ship đúng bằng tối thiểu | GIAM50K | dataset | VALID | Mã cố định. Giỏ hàng ghi ở mục thiếu dữ liệu |
| VOUCHER-007 | Validate mã % bị từ chối khi tổng đơn gồm ship dưới tối thiểu | SALE15 | dataset | VALID | Mã hợp lệ, đơn dưới tối thiểu |

## Lỗi hay gặp

| Lỗi | Sửa |
|---|---|
| Sửa thẳng vào test_cases.md | Chỉ ghi vào traceability.md |
| Gắn bản ghi sai điều kiện | Đối chiếu Precondition của test case |
| Bỏ qua bản ghi thừa | Liệt kê ở mục cuối |

## Dùng cho phần sau

- Module 5: báo cáo test nêu được dữ liệu nào đã dùng.
- Module 6: script đọc đúng bản ghi cho từng test case.
