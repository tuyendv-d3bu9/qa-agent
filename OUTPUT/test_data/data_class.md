# Phân lớp dữ liệu - Feature: voucher (ShopGo)

- Đầu vào: `knowledge/features/voucher.md`, `knowledge/test-data-conventions.md`, `knowledge/_data_spec.json`, `OUTPUT/test_cases.json`, `OUTPUT/test_design_index.json`
- Tổng số field: 9
- Số lớp dữ liệu mỗi field: 5 (`VALID`, `BOUNDARY`, `INVALID`, `NULL_EMPTY`, `SPECIAL`)

| Field | Kiểu | Rule | VALID | BOUNDARY | INVALID | NULL_EMPTY | SPECIAL | Nguồn |
|---|---|---|---|---|---|---|---|---|
| Mã | Chuỗi | Chữ in hoa và số, 5 đến 12 ký tự, không dấu cách, không ký tự đặc biệt; tự cắt khoảng trắng đầu/cuối và chuyển in hoa khi nhập; duy nhất | "SALE15", "GIAM50K", "FREESHIP200", "TET2026" | "ABCDE" (5 ký tự), "ABCDEFGHIJKL" (12 ký tự) | "ABCD" (4 ký tự), "ABCDEFGHIJKLM" (13 ký tự), "SALE@20", "KHONGTONTAI", trùng mã đã có | NULL, "", "   " | "sale15", "SaLe15", " SALE15 ", "GIẢM50K" | QUY_UOC, Q-D10-01, Q-D10-02, Q-D13-01 |
| Loại | Danh sách | Percent, Fixed, Freeship | "Percent", "Fixed", "Freeship" | KHONG_AP_DUNG (trường danh sách rời rạc, không có biên số/độ dài) | "Cashback", "Buy1Get1", "123" | NULL, "" | "percent", " Percent " | QUY_UOC, BR-01, Q-D01-01 |
| Giá trị giảm | Số | Bắt buộc trừ Freeship (để trống). Percent: 1 đến 100 (%). Fixed: 1.000đ đến 500.000đ (step 1.000đ) | 15 (Percent), 50.000 (Fixed), NULL (Freeship) | 1, 100 (Percent); 1.000, 500.000 (Fixed) | 0, 101, -5 (Percent); 0, 999, 500.001, -10.000 (Fixed); có giá trị khi Freeship | NULL, "" (lỗi với Percent/Fixed, hợp lệ với Freeship) | 10.5 (Percent), "10%", "50.000đ", "10,5" | QUY_UOC, BR-01, Q-D02-01, Q-D11-01 |
| Trần giảm | Số | Chỉ bắt buộc với mã Percent: 10.000đ đến 500.000đ (step 1.000đ). Fixed và Freeship để trống | 50.000, 100.000 (Percent); NULL (Fixed, Freeship) | 10.000, 500.000 (Percent) | 0, 9.999, 500.001, -10.000 (Percent); khác NULL với Fixed/Freeship | NULL, "" (lỗi với Percent, hợp lệ với Fixed/Freeship) | 50000.5, "50.000đ" | QUY_UOC, Q-D02-01 |
| Đơn hàng tối thiểu | Số | Từ 0đ, rule không có max; so trên tổng đơn gồm phí ship (>=). Freeship mặc định 200.000đ | 150.000, 200.000 (Freeship mặc định), 300.000 | 0, bằng tổng đơn gồm ship, bằng tổng đơn gồm ship + 1 | -1, -100.000 | NULL, "" | "200,000", 200000.5, "200k" | QUY_UOC, BR-02, Q-D01-01, Q-D03-01, Q-D03-02 |
| Ngày hết hạn | Ngày | YYYY-MM-DD, hiệu lực đến 23:59:59 GMT+7. Active: >= ngày chạy; Expired: < ngày chạy | Ngày chạy + 30 ngày (Active), ngày chạy + 3 ngày (sắp hết hạn), ngày chạy - 10 ngày (Expired) | Đúng ngày chạy (Active), ngày chạy - 1 ngày (Expired) | Ngày chạy - 1 ngày nhưng status Active, "2026-02-30", "2026-13-01" | NULL, "" | "31/12/2026", "2026-12-31T23:59:59Z" | QUY_UOC, BR-03, Q-D04-01, Q-D04-02 |
| Lượt dùng | Số nguyên | Giới hạn lượt dùng toàn hệ thống, số nguyên 1 đến 10.000 | 100, 200, 500, 1000 | 1, 10.000 | 0, -1, 10.001 | NULL, "" | 10.5, "100 lượt" | QUY_UOC, Q-D05-01 |
| Đã dùng | Số nguyên | Lượt đã dùng, số nguyên từ 0 đến bằng Lượt dùng (used_count <= usage_limit) | 0, 10, 196 (trên 95% và < 200) | 0, bằng Lượt dùng (hết lượt), Lượt dùng - 1 (còn 1 lượt) | -1, Lượt dùng + 1 | NULL, "" | 5.5, "10" | QUY_UOC, Q-D05-01, Q-D18-01 |
| Trạng thái | Danh sách | Active, Expired, Disabled | "Active", "Expired", "Disabled" | KHONG_AP_DUNG (trường danh sách rời rạc, không có biên số/độ dài) | "Deleted", "Pending", "Draft" | NULL, "" | "active", " Active " | QUY_UOC, BR-03, Q-D19-01 |
