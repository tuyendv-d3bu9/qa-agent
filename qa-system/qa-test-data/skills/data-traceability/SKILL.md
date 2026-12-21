---
name: data-traceability
description: Nối test case với bản ghi dữ liệu, không sửa test_cases.md. Dùng ở qa-test-data bước 6, ghi OUTPUT/test_data/traceability.md.
---

# Truy vết test case và dữ liệu

## Mục đích

Biết test case nào dùng bản ghi nào. Khi dữ liệu đổi thì biết test case nào bị ảnh hưởng.

## Đầu vào, đầu ra

| | File | Lấy gì |
|---|---|---|
| Đầu vào | OUTPUT/test_cases.json | Danh sách test case có `[CAN_DU_LIEU]` (`--list-needs-data`, `--lookup-tc`) |
| Đầu vào | OUTPUT/test_cases.md | Đối chiếu bổ sung nếu chưa có `test_cases.json` |
| Đầu vào | OUTPUT/test_ideas.md | Dùng khi chưa có `test_cases.md` |
| Đầu vào | OUTPUT/test_data/dataset.md, boundary_negative.md | Bản ghi đã duyệt (cột Ghi chú có `Dùng cho <ID>`) |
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

## Gọi tool

1. Lấy danh sách test case cần dữ liệu: `node qa-system/qa-test-data/tools/data-gen.js --list-needs-data`.
2. Nối theo cột Ghi chú của `dataset.md`: bản ghi ghi `"Dùng cho <ID>"` thì nối với test case đó.
3. Test case chưa được nối: tra chi tiết điều kiện bằng `node qa-system/qa-test-data/tools/data-gen.js --lookup-tc <ID>`, tìm bản ghi phù hợp trong `boundary_negative.md` (hoặc `dataset.md`), không có thì ghi `THIEU_DU_LIEU`.

## Khuôn đầu ra

Dùng khuôn assets/traceability.md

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
