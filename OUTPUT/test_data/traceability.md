# Traceability: test case và dữ liệu

| TC_ID | Title | Bản ghi | Bảng | Lớp | Ghi chú |
|---|---|---|---|---|---|
| VOUCHER-001 | Verify mã cố định hợp lệ áp thành công và tổng tiền mới đúng | GIAM50K | dataset | VALID | Mã cố định 50.000, tối thiểu 300.000 |
| VOUCHER-002 | Validate mã không tồn tại bị từ chối với thông báo đúng nguyên nhân | THIEU_DU_LIEU | - | - | Cần chuỗi không trùng mã nào, xem mục thiếu dữ liệu |
| VOUCHER-003 | Validate mã đã hết tổng lượt dùng toàn hệ thống bị từ chối | SINHNHAT50K | dataset | VALID | Đã dùng bằng Lượt dùng, còn hạn |
| VOUCHER-004 | Verify mã B hợp lệ tự động ghi đè mã A đang áp | GIAM30K | dataset | VALID | Mã A, cố định 30.000 |
| VOUCHER-004 | Verify mã B hợp lệ tự động ghi đè mã A đang áp | GIAM50K | dataset | VALID | Mã B, cố định 50.000, giá trị khác mã A |
| VOUCHER-005 | Verify mã nhập chữ thường được chuyển in hoa và áp thành công | SALE15 | dataset | VALID | Nhập dạng chữ thường sale15 |
| VOUCHER-006 | Verify mã có khoảng trắng đầu cuối được cắt và áp thành công | SALE10 | dataset | VALID | Nhập kèm khoảng trắng đầu cuối " SALE10 " |
| VOUCHER-007 | Validate mã % bị từ chối khi tổng đơn gồm ship dưới tối thiểu | SALE12 | dataset | VALID | Mã % còn hạn, còn lượt, tối thiểu 350.000; giỏ dưới tối thiểu ghi ở mục thiếu dữ liệu |
| VOUCHER-008 | Validate áp mã thất bại không hiển thị tiền giảm và tổng tiền mới | THIEU_DU_LIEU | - | - | Cần chuỗi không trùng mã nào, xem mục thiếu dữ liệu |
| VOUCHER-009 | Verify mã áp được khi tổng đơn gồm ship đúng bằng tối thiểu | GIAM50K | dataset | VALID | Mã cố định, tổng đơn gồm ship cần đúng 300.000 |
| VOUCHER-010 | Validate mã bị từ chối khi tổng đơn thấp hơn tối thiểu 1đ | GIAM100K | dataset | VALID | Mã cố định, tổng đơn gồm ship cần đúng 698.999 (tối thiểu 699.000 trừ 1đ) |
| VOUCHER-011 | Verify tối thiểu so trên tổng gồm ship khi tạm tính chưa đạt | GIAM30K | dataset | VALID | Tối thiểu 199.000; tạm tính dưới 199.000, tạm tính cộng ship từ 199.000 |
| VOUCHER-012 | Verify mã áp được lúc 23:59:59 ngày hết hạn theo GMT+7 | DEAL40K | dataset | VALID | Ngày hết hạn 2026-12-07, thử lúc 23:59:59 GMT+7 cùng ngày |
| VOUCHER-013 | Validate mã bị từ chối lúc 00:00:00 ngày sau hạn theo GMT+7 | NOEL2026 | dataset | VALID | Ngày hết hạn 2026-12-06, thử lúc 00:00:00 ngày 2026-12-07 GMT+7 |
| VOUCHER-014 | Verify hạn mã kiểm theo GMT+7 khi máy khách khác múi giờ | DEAL40K | dataset | VALID | Ngày hết hạn là ngày hiện tại theo GMT+7 (2026-12-07) |
| VOUCHER-015 | Verify tiền giảm của mã % bằng đúng trần khi vượt trần | VIP20 | dataset | VALID | Giảm 20%, trần 30.000, tối thiểu 300.000: đơn đạt tối thiểu thì tiền giảm tính ra luôn vượt trần |
| VOUCHER-016 | Verify mã cố định bằng tạm tính đưa tiền hàng về 0đ | CHAOBAN30K | dataset | VALID | Cố định 30.000, tối thiểu 0; giỏ cần tạm tính đúng 30.000 |
| VOUCHER-017 | Validate tài khoản đã dùng mã X không áp lại được ở đơn mới | SALE15 | dataset | VALID | Còn hạn, còn tổng lượt; lịch sử dùng mã của tài khoản ghi ở mục thiếu dữ liệu |
| VOUCHER-018 | Verify gỡ mã đã áp đưa tổng tiền về giá trị ban đầu | SALE10 | dataset | VALID | Mã hợp lệ đang áp |
| VOUCHER-019 | Verify thông báo lỗi tách theo từng nguyên nhân dưới ô nhập mã | NOEL2026 | dataset | VALID | Mã hết hạn |
| VOUCHER-019 | Verify thông báo lỗi tách theo từng nguyên nhân dưới ô nhập mã | FLASH30 | dataset | VALID | Mã có tối thiểu 1.000.000, lớn hơn tổng đơn gồm ship |
| VOUCHER-019 | Verify thông báo lỗi tách theo từng nguyên nhân dưới ô nhập mã | SINHNHAT50K | dataset | VALID | Mã hết tổng lượt |
| VOUCHER-020 | Verify hiển thị loading và vô hiệu hóa nút Áp dụng khi chờ API | SALE15 | dataset | VALID | Mã hợp lệ bất kỳ |
| VOUCHER-021 | Validate bấm Áp dụng nhiều lần khi chờ API không có tác dụng | GIAM50K | dataset | VALID | Mã cố định hợp lệ |
| VOUCHER-022 | Verify áp mã được chỉ bằng bàn phím | TET2027 | dataset | VALID | Mã hợp lệ còn hạn, còn lượt |
| VOUCHER-023 | Validate khách vãng lai chưa đăng nhập không áp được mã | SALE15 | dataset | VALID | Mã hợp lệ còn hạn, còn lượt |
| VOUCHER-024 | Verify hủy đơn có mã thì lượt dùng mã được hoàn lại | GIAM100K | dataset | VALID | Mã còn hạn, mỗi tài khoản 1 lần theo rule chung |
| VOUCHER-025 | Verify thanh toán thẻ thất bại thì lượt mã được hoàn lại | TET2027 | dataset | VALID | Mã còn hạn, mỗi tài khoản 1 lần theo rule chung |
| VOUCHER-026 | Verify thanh toán Ví ShopGo thất bại thì lượt mã được hoàn lại | SALE12 | dataset | VALID | Mã còn hạn, mỗi tài khoản 1 lần theo rule chung |
| VOUCHER-027 | Verify giảm số lượng làm đơn dưới tối thiểu thì mã tự hủy | GIAM30K | dataset | VALID | Mã cố định có tối thiểu 199.000 |
| VOUCHER-028 | Verify phiên đăng nhập hết hạn thì mã đã áp bị mất | SALE10 | dataset | VALID | Mã hợp lệ |
| VOUCHER-029 | Validate mã hết hạn sau khi áp thì bị từ chối khi Đặt hàng | DEAL40K | dataset | VALID | Ngày hết hạn 2026-12-07, gần thời điểm thử |
| VOUCHER-030 | Validate mã bị Admin vô hiệu hóa sau khi áp thì từ chối Đặt hàng | GIAM100K | dataset | VALID | Mã Active lúc áp; Admin vô hiệu hóa trước khi Đặt hàng |
| VOUCHER-031 | Verify đổi địa chỉ làm đổi phí ship thì tổng tiền được tính lại | GIAM30K | dataset | VALID | Mã cố định 30.000, tối thiểu 199.000 |
| VOUCHER-032 | Verify mã và tiền giảm hiển thị ở chi tiết đơn, lịch sử, email | SALE15 | dataset | VALID | Mã hợp lệ |
| VOUCHER-033 | Verify tiền giảm và tổng tiền hiển thị bằng VNĐ | SALE10 | dataset | VALID | Mã hợp lệ |

## Test case thiếu dữ liệu
| TC_ID | Cần dữ liệu gì |
|---|---|
| VOUCHER-001 | Tài khoản đăng nhập; giỏ hàng có tạm tính lớn hơn 50.000 và tổng đơn gồm ship từ 300.000 |
| VOUCHER-002 | Chuỗi mã không tồn tại (ví dụ KHONGTONTAI, không có trong bảng vouchers); tài khoản đăng nhập; giỏ hàng |
| VOUCHER-003 | Tài khoản đăng nhập; giỏ hàng có tổng đơn gồm ship từ 350.000 |
| VOUCHER-004 | Tài khoản đăng nhập; giỏ hàng có tạm tính lớn hơn 50.000 và tổng đơn gồm ship từ 300.000 |
| VOUCHER-005 | Tài khoản đăng nhập; giỏ hàng có tổng đơn gồm ship từ 200.000 |
| VOUCHER-006 | Tài khoản đăng nhập; giỏ hàng có tổng đơn gồm ship từ 150.000 |
| VOUCHER-007 | Tài khoản đăng nhập; giỏ hàng có tổng đơn gồm ship dưới 350.000 |
| VOUCHER-008 | Chuỗi mã không tồn tại (ví dụ KHONGTONTAI, không có trong bảng vouchers); tài khoản đăng nhập; giỏ hàng |
| VOUCHER-009 | Tài khoản đăng nhập; giỏ hàng và phí ship có tổng đúng 300.000 |
| VOUCHER-010 | Tài khoản đăng nhập; giỏ hàng và phí ship có tổng đúng 698.999 |
| VOUCHER-011 | Tài khoản đăng nhập; giỏ hàng có tạm tính dưới 199.000 và tạm tính cộng phí ship từ 199.000 |
| VOUCHER-012 | Tài khoản đăng nhập; giỏ hàng có tổng đơn gồm ship từ 250.000; môi trường đặt được giờ máy chủ 23:59:59 GMT+7 |
| VOUCHER-013 | Tài khoản đăng nhập; giỏ hàng có tổng đơn gồm ship từ 300.000; môi trường đặt được giờ máy chủ 00:00:00 GMT+7 |
| VOUCHER-014 | Tài khoản đăng nhập; giỏ hàng có tổng đơn gồm ship từ 250.000; máy khách đặt múi giờ khác GMT+7 (ví dụ GMT+9) |
| VOUCHER-015 | Tài khoản đăng nhập; giỏ hàng có tổng đơn gồm ship từ 300.000 |
| VOUCHER-016 | Tài khoản đăng nhập; giỏ hàng có tạm tính đúng 30.000; phí ship |
| VOUCHER-017 | Tài khoản đã đặt hàng thành công với SALE15 ở đơn trước, đơn không bị hủy; giỏ hàng có tổng đơn gồm ship từ 200.000 |
| VOUCHER-018 | Tài khoản đăng nhập; giỏ hàng có tổng đơn gồm ship từ 150.000 |
| VOUCHER-019 | Chuỗi mã không tồn tại; tài khoản đăng nhập; giỏ hàng có tổng đơn gồm ship từ 350.000 và dưới 1.000.000 |
| VOUCHER-020 | Tài khoản đăng nhập; giỏ hàng có tổng đơn gồm ship từ 200.000; môi trường làm chậm được phản hồi API |
| VOUCHER-021 | Tài khoản đăng nhập; giỏ hàng có tạm tính lớn hơn 50.000 và tổng đơn gồm ship từ 300.000; môi trường làm chậm được phản hồi API |
| VOUCHER-022 | Tài khoản đăng nhập; giỏ hàng có tổng đơn gồm ship từ 500.000 |
| VOUCHER-023 | Phiên khách vãng lai chưa đăng nhập; giỏ hàng |
| VOUCHER-024 | Tài khoản đăng nhập; đơn đã đặt với GIAM100K ở trạng thái hủy được; giỏ hàng mới có tổng đơn gồm ship từ 699.000 |
| VOUCHER-025 | Tài khoản đăng nhập; giỏ hàng có tổng đơn gồm ship từ 500.000; thẻ thử nghiệm cho kết quả thất bại |
| VOUCHER-026 | Tài khoản đăng nhập; giỏ hàng có tổng đơn gồm ship từ 350.000; tài khoản Ví ShopGo cho kết quả thất bại |
| VOUCHER-027 | Tài khoản đăng nhập; giỏ hàng có tổng đơn gồm ship vừa đạt 199.000 và số lượng giảm để tụt dưới 199.000 |
| VOUCHER-028 | Tài khoản đăng nhập; giỏ hàng có tổng đơn gồm ship từ 150.000; thời lượng phiên đăng nhập của môi trường thử |
| VOUCHER-029 | Tài khoản đăng nhập; giỏ hàng có tổng đơn gồm ship từ 250.000; môi trường đặt được giờ máy chủ qua 23:59:59 ngày 2026-12-07 GMT+7 |
| VOUCHER-030 | Tài khoản đăng nhập; giỏ hàng có tổng đơn gồm ship từ 699.000; tài khoản Admin có quyền vô hiệu hóa mã |
| VOUCHER-031 | Tài khoản đăng nhập; giỏ hàng có tạm tính lớn hơn 30.000; 2 địa chỉ giao có phí ship khác nhau, tổng đơn gồm ship ở cả 2 địa chỉ từ 199.000 |
| VOUCHER-032 | Tài khoản đăng nhập; giỏ hàng có tổng đơn gồm ship từ 200.000; hộp thư của tài khoản thử |
| VOUCHER-033 | Tài khoản đăng nhập; giỏ hàng có tổng đơn gồm ship từ 150.000 |

## Bản ghi không gắn test case
| Bản ghi | Bảng |
|---|---|
| FREESHIP | dataset |
| SHIP1212 | dataset |
| SALE25 | dataset |
| GIAM20K | dataset |
| BLACKFRI25 | dataset |
| GIAM70K | dataset |
| SALE5 | dataset |
| GIAM200K | dataset |
| FREESHIPXMAS | dataset |
| GIAM25K | dataset |
| B-01 | boundary_negative |
| B-02 | boundary_negative |
| B-03 | boundary_negative |
| B-04 | boundary_negative |
| B-05 | boundary_negative |
| B-06 | boundary_negative |
| B-07 | boundary_negative |
| B-08 | boundary_negative |
| B-09 | boundary_negative |
| B-10 | boundary_negative |
| B-11 | boundary_negative |
| B-12 | boundary_negative |
| B-13 | boundary_negative |
| B-14 | boundary_negative |
| B-15 | boundary_negative |
| B-16 | boundary_negative |
| B-17 | boundary_negative |
| B-18 | boundary_negative |
| B-19 | boundary_negative |
| B-20 | boundary_negative |
| B-21 | boundary_negative |
| B-22 | boundary_negative |
| B-23 | boundary_negative |
| B-24 | boundary_negative |
| B-25 | boundary_negative |
| B-26 | boundary_negative |
| B-27 | boundary_negative |
| B-28 | boundary_negative |
| B-29 | boundary_negative |
| B-30 | boundary_negative |
| B-31 | boundary_negative |
| B-32 | boundary_negative |
| B-33 | boundary_negative |
| B-34 | boundary_negative |
| B-35 | boundary_negative |
| B-36 | boundary_negative |
| B-37 | boundary_negative |
| B-38 | boundary_negative |
| B-39 | boundary_negative |
| B-40 | boundary_negative |
| B-41 | boundary_negative |
| B-42 | boundary_negative |
| B-43 | boundary_negative |
| B-44 | boundary_negative |
| B-45 | boundary_negative |
| B-46 | boundary_negative |
| B-47 | boundary_negative |
| B-48 | boundary_negative |
