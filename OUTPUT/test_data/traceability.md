# Truy vết Test Case và Dữ liệu: voucher (ShopGo)

- Tổng số test case `[CAN_DU_LIEU]`: 33 (`VOUCHER-001` đến `VOUCHER-033`)
- Nguồn dữ liệu: `OUTPUT/test_data/dataset.md` (25 bản ghi) và `OUTPUT/test_data/boundary_negative.md` (21 bản ghi)

## Bảng truy vết Test Case - Dữ liệu

| TC_ID | Title | Bản ghi | Bảng | Lớp | Ghi chú |
|---|---|---|---|---|---|
| VOUCHER-001 | Verify mã cố định hợp lệ áp thành công và tổng tiền mới đúng | GIAM50K | dataset | VALID | Mã Fixed Active, giảm 50.000đ, min_order 150.000đ. Giỏ hàng xem mục THIEU_DU_LIEU |
| VOUCHER-002 | Validate mã không tồn tại bị từ chối với thông báo đúng nguyên nhân | B-13 | boundary_negative | INVALID | Chuỗi mã `KHONGTONTAI` không có trong hệ thống |
| VOUCHER-003 | Validate mã đã hết tổng lượt dùng toàn hệ thống bị từ chối | HETLUOT1 | dataset | VALID | Mã Active còn hạn nhưng `used_count = usage_limit` (200/200) |
| VOUCHER-004 | Verify mã B hợp lệ tự động ghi đè mã A đang áp | GIAM30K | dataset | VALID | Mã A (Fixed 30.000đ) |
| VOUCHER-004 | Verify mã B hợp lệ tự động ghi đè mã A đang áp | GIAM50K | dataset | VALID | Mã B (Fixed 50.000đ) ghi đè mã A |
| VOUCHER-005 | Verify mã nhập chữ thường được chuyển in hoa và áp thành công | B-21 | boundary_negative | SPECIAL | Chuỗi ` sale15 ` (chữ thường, cần bỏ khoảng trắng nếu chỉ test hoa/thường) |
| VOUCHER-005 | Verify mã nhập chữ thường được chuyển in hoa và áp thành công | SALE15PCT | dataset | VALID | Mã hợp lệ nhập dạng chữ thường `sale15pct` |
| VOUCHER-006 | Verify mã có khoảng trắng đầu cuối được cắt và áp thành công | B-21 | boundary_negative | SPECIAL | Chuỗi ` sale15 ` có khoảng trắng đầu cuối |
| VOUCHER-006 | Verify mã có khoảng trắng đầu cuối được cắt và áp thành công | GIAM20K | dataset | VALID | Mã hợp lệ nhập dạng ` GIAM20K ` |
| VOUCHER-007 | Validate mã % bị từ chối khi tổng đơn gồm ship dưới tối thiểu | SALE10PCT | dataset | VALID | Mã Percent 10%, min_order 250.000đ. Giỏ hàng < 250.000đ xem THIEU_DU_LIEU |
| VOUCHER-008 | Validate áp mã thất bại không hiển thị tiền giảm và tổng tiền mới | B-13 | boundary_negative | INVALID | Chuỗi mã `KHONGTONTAI` không có trong hệ thống |
| VOUCHER-009 | Verify mã áp được khi tổng đơn gồm ship đúng bằng tối thiểu | GIAM20K | dataset | VALID | Mã Fixed, min_order 150.000đ. Giỏ hàng = 150.000đ xem THIEU_DU_LIEU |
| VOUCHER-010 | Validate mã bị từ chối khi tổng đơn thấp hơn tối thiểu 1đ | GIAM80K | dataset | VALID | Mã Fixed, min_order 150.000đ. Giỏ hàng = 149.999đ xem THIEU_DU_LIEU |
| VOUCHER-011 | Verify tối thiểu so trên tổng gồm ship khi tạm tính chưa đạt | GIAM100K | dataset | VALID | Mã Fixed, min_order 200.000đ. Giỏ hàng + ship xem THIEU_DU_LIEU |
| VOUCHER-012 | Verify mã áp được lúc 23:59:59 ngày hết hạn theo GMT+7 | B-17 | boundary_negative | BOUNDARY | Mã `BIEN017` có `expiry_date = 2026-12-16` trùng ngày chạy |
| VOUCHER-012 | Verify mã áp được lúc 23:59:59 ngày hết hạn theo GMT+7 | NOEL2026 | dataset | VALID | Mã sắp hết hạn (`2026-12-17`), thử tại 23:59:59 ngày 2026-12-17 |
| VOUCHER-013 | Validate mã bị từ chối lúc 00:00:00 ngày sau hạn theo GMT+7 | HETHAN11 | dataset | VALID | Mã Expired (`2026-12-13`), thử sau ngày hết hạn |
| VOUCHER-013 | Validate mã bị từ chối lúc 00:00:00 ngày sau hạn theo GMT+7 | HETHAN12 | dataset | VALID | Mã Expired (`2026-11-24`), thử sau ngày hết hạn |
| VOUCHER-014 | Verify hạn mã kiểm theo GMT+7 khi máy khách khác múi giờ | B-17 | boundary_negative | BOUNDARY | Mã `BIEN017` hết hạn đúng ngày hiện tại `2026-12-16` GMT+7. Múi giờ máy xem THIEU_DU_LIEU |
| VOUCHER-014 | Verify hạn mã kiểm theo GMT+7 khi máy khách khác múi giờ | CUOITUAN | dataset | VALID | Mã sắp hết hạn (`2026-12-18`), thử vào đúng ngày hết hạn |
| VOUCHER-015 | Verify tiền giảm của mã % bằng đúng trần khi vượt trần | SALE20PCT | dataset | VALID | Mã Percent 20%, trần giảm 30.000đ. Giỏ hàng vượt trần xem THIEU_DU_LIEU |
| VOUCHER-016 | Verify mã cố định bằng tạm tính đưa tiền hàng về 0đ | GIAM100K | dataset | VALID | Mã Fixed 100.000đ. Giỏ có tạm tính = 100.000đ xem THIEU_DU_LIEU |
| VOUCHER-017 | Validate tài khoản đã dùng mã X không áp lại được ở đơn mới | GIAM50K | dataset | VALID | Mã còn hạn, còn lượt. Lịch sử đơn của tài khoản xem THIEU_DU_LIEU |
| VOUCHER-018 | Verify gỡ mã đã áp đưa tổng tiền về giá trị ban đầu | FREESHIP200 | dataset | VALID | Mã Freeship hợp lệ đang áp trên đơn |
| VOUCHER-019 | Verify thông báo lỗi tách theo từng nguyên nhân dưới ô nhập mã | HETHAN11 | dataset | VALID | Mã hết hạn |
| VOUCHER-019 | Verify thông báo lỗi tách theo từng nguyên nhân dưới ô nhập mã | SALE12PCT | dataset | VALID | Mã chưa đủ đơn tối thiểu (min_order 250.000đ) |
| VOUCHER-019 | Verify thông báo lỗi tách theo từng nguyên nhân dưới ô nhập mã | HETLUOT2 | dataset | VALID | Mã hết tổng lượt (200/200) |
| VOUCHER-019 | Verify thông báo lỗi tách theo từng nguyên nhân dưới ô nhập mã | B-13 | boundary_negative | INVALID | Chuỗi mã `KHONGTONTAI` không tồn tại |
| VOUCHER-020 | Verify hiển thị loading và vô hiệu hóa nút Áp dụng khi chờ API | SALE25PCT | dataset | VALID | Mã hợp lệ bất kỳ. Môi trường làm chậm API xem THIEU_DU_LIEU |
| VOUCHER-021 | Validate bấm Áp dụng nhiều lần khi chờ API không có tác dụng | GIAM30K | dataset | VALID | Mã Fixed hợp lệ. Môi trường làm chậm API xem THIEU_DU_LIEU |
| VOUCHER-022 | Verify áp mã được chỉ bằng bàn phím | GIAOHANG0D | dataset | VALID | Mã Freeship hợp lệ còn hạn, còn lượt |
| VOUCHER-022 | Verify áp mã được chỉ bằng bàn phím | SAPHETL1 | dataset | VALID | Mã Fixed còn < 5% lượt dùng (97/100) |
| VOUCHER-023 | Validate khách vãng lai chưa đăng nhập không áp được mã | SHIPFREE0D | dataset | VALID | Mã Freeship hợp lệ. Phiên khách vãng lai xem THIEU_DU_LIEU |
| VOUCHER-023 | Validate khách vãng lai chưa đăng nhập không áp được mã | SAPHETL2 | dataset | VALID | Mã Fixed còn < 5% lượt dùng (97/100) |
| VOUCHER-024 | Verify hủy đơn có mã thì lượt dùng mã được hoàn lại | GIAM20K | dataset | VALID | Mã giới hạn 1 lần/tài khoản, còn hạn. Đơn hàng hủy xem THIEU_DU_LIEU |
| VOUCHER-025 | Verify thanh toán thẻ thất bại thì lượt mã được hoàn lại | GIAM50K | dataset | VALID | Mã còn hạn. Thẻ thanh toán thất bại xem THIEU_DU_LIEU |
| VOUCHER-026 | Verify thanh toán Ví ShopGo thất bại thì lượt mã được hoàn lại | GIAM80K | dataset | VALID | Mã còn hạn. Tài khoản Ví ShopGo thất bại xem THIEU_DU_LIEU |
| VOUCHER-027 | Verify giảm số lượng làm đơn dưới tối thiểu thì mã tự hủy | GIAM30K | dataset | VALID | Mã Fixed min_order 400.000đ. Giỏ hàng giảm số lượng xem THIEU_DU_LIEU |
| VOUCHER-028 | Verify phiên đăng nhập hết hạn thì mã đã áp bị mất | SALE15PCT | dataset | VALID | Mã hợp lệ. Thời lượng phiên đăng nhập xem THIEU_DU_LIEU |
| VOUCHER-029 | Validate mã hết hạn sau khi áp thì bị từ chối khi Đặt hàng | SAPHET01 | dataset | VALID | Mã sắp hết hạn (`2026-12-20`) |
| VOUCHER-030 | Validate mã bị Admin vô hiệu hóa sau khi áp thì từ chối Đặt hàng | GIAM50K | dataset | VALID | Mã hợp lệ trước khi Admin vô hiệu hóa. Tài khoản Admin xem THIEU_DU_LIEU |
| VOUCHER-031 | Verify đổi địa chỉ làm đổi phí ship thì tổng tiền được tính lại | GIAM20K | dataset | VALID | Mã Fixed min_order 150.000đ. 2 địa chỉ khác phí ship xem THIEU_DU_LIEU |
| VOUCHER-032 | Verify mã và tiền giảm hiển thị ở chi tiết đơn, lịch sử, email | UUDAI95 | dataset | VALID | Mã hợp lệ (97/100 lượt). Hộp thư email xem THIEU_DU_LIEU |
| VOUCHER-033 | Verify tiền giảm và tổng tiền hiển thị bằng VNĐ | GIAM100K | dataset | VALID | Mã Fixed hợp lệ còn hạn, còn lượt |

## Test case thiếu dữ liệu (THIEU_DU_LIEU)

Các test case dưới đây đã có bản ghi `voucher` trong bảng trên, nhưng còn thiếu dữ liệu ngoài phạm vi bảng `vouchers` (giỏ hàng, tài khoản, địa chỉ, thanh toán, môi trường):

| TC_ID | Thiếu dữ liệu gì (ngoài bộ voucher) |
|---|---|
| VOUCHER-001, VOUCHER-004, VOUCHER-007, VOUCHER-009, VOUCHER-010, VOUCHER-011, VOUCHER-015, VOUCHER-016, VOUCHER-019, VOUCHER-027 | Dữ liệu giỏ hàng và phí vận chuyển có tạm tính/tổng đơn khớp chính xác ngưỡng tối thiểu hoặc trần giảm của từng mã |
| VOUCHER-014 | Cấu hình múi giờ máy khách khác GMT+7 |
| VOUCHER-017, VOUCHER-024 | Tài khoản khách hàng kèm lịch sử đơn hàng đã đặt thành công / có thể hủy với mã tương ứng |
| VOUCHER-020, VOUCHER-021 | Môi trường/mock làm chậm phản hồi API |
| VOUCHER-023 | Phiên khách vãng lai (chưa đăng nhập) |
| VOUCHER-025 | Thẻ thanh toán thử nghiệm cho kết quả thất bại |
| VOUCHER-026 | Tài khoản Ví ShopGo cho kết quả thanh toán thất bại |
| VOUCHER-028 | Cấu hình thời lượng phiên đăng nhập hết hạn trong môi trường thử |
| VOUCHER-030 | Tài khoản Admin có quyền vô hiệu hóa mã giảm giá |
| VOUCHER-031 | 2 địa chỉ giao hàng có mức phí vận chuyển khác nhau |
| VOUCHER-032 | Hộp thư email của tài khoản thử để kiểm tra email xác nhận đơn |

## Bản ghi chưa gắn test case (KHONG_GAN)

| Bản ghi | Bảng | Lớp | Lý do chưa gắn test case |
|---|---|---|---|
| KHOAMA01 | dataset | VALID | Trạng thái Disabled sẵn (dữ liệu nền; VOUCHER-030 cần mã Active rồi Admin vô hiệu hóa giữa chừng) |
| KHOAMA02 | dataset | VALID | Trạng thái Disabled sẵn |
| B-01 | boundary_negative | BOUNDARY | Biên min giá trị giảm Percent (1%) theo quy ước, chưa có TC riêng |
| B-02 | boundary_negative | BOUNDARY | Biên max giá trị giảm Percent (100%) theo quy ước, chưa có TC riêng |
| B-03 | boundary_negative | INVALID | Ngoài biên min giá trị giảm Percent (0%) theo quy ước, chưa có TC riêng |
| B-04 | boundary_negative | INVALID | Ngoài biên max giá trị giảm Percent (101%) theo quy ước, chưa có TC riêng |
| B-05 | boundary_negative | BOUNDARY | Đơn hàng tối thiểu = 0đ theo quy ước, chưa có TC riêng |
| B-06 | boundary_negative | INVALID | Đơn hàng tối thiểu = -1đ theo quy ước, chưa có TC riêng |
| B-07 | boundary_negative | INVALID | Lượt dùng = 0 theo quy ước, chưa có TC riêng |
| B-08 | boundary_negative | NULL_EMPTY | Mã giảm giá NULL theo quy ước, chưa có TC riêng |
| B-09 | boundary_negative | NULL_EMPTY | Giá trị giảm NULL (Percent) theo quy ước, chưa có TC riêng |
| B-10 | boundary_negative | SPECIAL | Mã sai định dạng `SALE@20` theo quy ước, chưa có TC riêng |
| B-11 | boundary_negative | SPECIAL | Giá trị giảm số thập phân `10.5` theo quy ước, chưa có TC riêng |
| B-12 | boundary_negative | INVALID | Ngày hết hạn hôm qua nhưng trạng thái Active theo quy ước, chưa có TC riêng |
| B-14 | boundary_negative | BOUNDARY | Mã đúng minLength (5 ký tự), chưa có TC riêng |
| B-15 | boundary_negative | BOUNDARY | Mã đúng maxLength (12 ký tự), chưa có TC riêng |
| B-16 | boundary_negative | INVALID | Mã vượt maxLength (13 ký tự), chưa có TC riêng |
| B-18 | boundary_negative | BOUNDARY | Lượt dùng bằng max (10.000), chưa có TC riêng |
| B-19 | boundary_negative | INVALID | Đã dùng vượt quá Lượt dùng (101 > 100), chưa có TC riêng |
| B-20 | boundary_negative | NULL_EMPTY | Ngày hết hạn NULL theo quy ước, chưa có TC riêng |
