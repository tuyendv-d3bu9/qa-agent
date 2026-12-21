# Báo cáo kiểm dữ liệu: voucher

Ngày kiểm: 2026-12-16
Phạm vi kiểm:
- `OUTPUT/test_data/dataset.md` (25 bản ghi, 8 nhóm) và `OUTPUT/test_data/dataset.schema.json`
- `OUTPUT/test_data/boundary_negative.md` (21 bản ghi, `B-01` đến `B-21`) và `OUTPUT/test_data/boundary.schema.json`
- Đối chiếu `knowledge/test-data-conventions.md`, `knowledge/_data_spec.json` và `OUTPUT/test_cases.json`

## Kiểm tra nghiệp vụ (F-A-C-T)

- **Factual (Đúng rule)**: Đạt. Tất cả bản ghi trong `dataset.md` tuân thủ rule: mã `Percent` có `Trần giảm`, mã `Fixed` và `Freeship` để trống `Trần giảm`, mã `Freeship` để trống `Giá trị giảm`, `Đã dùng <= Lượt dùng`, mã `Active` có `Ngày hết hạn >= 2026-12-16`, mã `Expired` có `Ngày hết hạn < 2026-12-16`.
- **Accurate (Đưa vào hệ thống được)**: Đạt. Khóa chính `Mã` không trùng, 5-12 ký tự in hoa và số, gợi nhớ nghiệp vụ (`GIAM30K`, `SALE20PCT`, `FREESHIP200`, `NOEL2026`...), định dạng ngày `YYYY-MM-DD`, số phân cách nghìn bằng dấu chấm.
- **Complete (Đầy đủ)**: Đạt. Có 25 bản ghi thực tế (đủ 3 giá trị `Loại`, 3 giá trị `Trạng thái`, 3 mã `Freeship`, 3 mã sắp hết hạn trong 7 ngày, 3 mã còn dưới 5% lượt dùng, 2 mã hết lượt, 2 mã `Expired`, 2 mã `Disabled`) và 21 bản ghi biên/sai (đủ mục "Dataset biên bắt buộc có", kèm `B-13` `KHONGTONTAI` cho `VOUCHER-002`/`VOUCHER-008`).
- **Testable (Kiểm chứng được)**: Đạt. Mọi bản ghi gắn `Dùng cho <TC_ID>` đều khớp `Precondition`/`Test Data` (lưu ý `VOUCHER-014` dùng kết hợp `B-17` có `expiry_date = 2026-12-16` khi thử đúng ngày chạy); mỗi bản ghi trong `boundary_negative.md` chỉ `overrides` 1 field và có `Test Purpose` duy nhất, không trùng điểm test.

## Bảng lỗi

| Bảng | Bản ghi | Field | Lỗi | Loại | Gợi ý sửa |
|---|---|---|---|---|---|
| - | - | - | KHONG_CO_LOI | - | - |

Kết luận: DAT
Duyệt: DA_DUYET
