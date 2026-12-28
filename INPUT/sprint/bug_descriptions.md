# Mô tả bug thô: Sprint 12

Tester ghi nhanh khi gặp bug. Chưa đủ field, chưa chấm Severity. Nguyên nhân kỹ thuật do dev ghi sau khi điều tra.

## BUG-01

Tester: Áp mã SALE-A102 (giảm 20%) cho đơn có 1 sản phẩm 199.000đ ở bước Checkout. Bấm Áp dụng thì tiền giảm chỉ hiện 3.980đ, tức khoảng 2%. Thử đơn 200.000đ thì giảm đúng 40.000đ. Có vẻ cứ tổng đơn lẻ là sai. Production, Chrome 124 trên Android 14, ShopGo v3.2.

Nguyên nhân dev ghi: Khi tiền giảm tính ra có phần lẻ dưới 1.000đ (20% của 199.000đ là 39.800đ), hàm calcPercentDiscount đi vào nhánh làm tròn riêng. Nhánh này đổi 20% thành 0,02 thay vì 0,2 (chia 1.000 thay vì 100). Nhánh được viết thêm khi bổ sung rule làm tròn D11. Review code chỉ chạy thử các đơn có tiền giảm chẵn nghìn. Chưa có unit test cho tiền giảm có phần lẻ.

## BUG-02

Tester: Vào trang tìm kiếm, gõ "tai nghe", lọc giá từ 500.000đ đến 1.000.000đ. Kết quả có 3 sản phẩm giá 1.290.000đ, 1.450.000đ và 450.000đ. Chrome trên máy tính.

Nguyên nhân dev ghi: chưa điều tra.

## BUG-03

Tester: Bấm icon trái tim ở trang chi tiết sản phẩm để thêm vào Wishlist. Có thông báo đã thêm nhưng icon vẫn màu xám. Reload trang thì icon mới đỏ. Bị trên cả Safari iPhone.

Nguyên nhân dev ghi: chưa điều tra.
