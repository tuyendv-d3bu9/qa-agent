# Exploratory Charters: Function D

> Tài liệu bản nháp các exploratory charter cho Function D (Áp dụng Mã Giảm Giá) và tính năng Gợi ý Voucher Thông minh. Người kiểm thử có thể điều chỉnh lại `Mission` và `Time-box` cho phù hợp thực tế trước khi chạy; trong quá trình chạy cần ghi lại các phát hiện theo 3 loại: `BUG`, `CAU_HOI`, `Y_TUONG`.

## CH-01
| Phần | Nội dung |
|---|---|
| Mission | Khám phá các tình huống tính toán tiền giảm (mã %, mã cố định, làm tròn 1.000đ) và áp dụng trần giảm khi thay đổi cấu phần đơn hàng để phát hiện sai lệch tổng tiền thanh toán hoặc trừ âm tiền hàng/phí vận chuyển. |
| Area | Thanh toán (Giỏ hàng & Voucher) — khu vực tóm tắt đơn hàng, phí vận chuyển và ô nhập mã |
| Risk | Tính toán tiền giảm & Trần giảm (D02, D11, D12, D20), P1 |
| Time-box | 45 phút |
| Notes | Thử mã % có phần lẻ sát mốc làm tròn 500đ (ví dụ `SALE20`), mã cố định có giá trị lớn hơn tạm tính tiền hàng (`[CAN_DU_LIEU]` mã cố định mệnh giá cao), và đổi địa chỉ giao hàng để làm thay đổi phí vận chuyển sau khi đã áp mã. Quan sát kỹ hành vi thực tế liên quan đến mâu thuẫn M01 (phần dư của mã cố định có trừ tiếp vào phí ship không) và M04 (% giảm tính trên tạm tính hay tổng gồm ship) để ghi nhận `BUG` hoặc `CAU_HOI`. |

## CH-02
| Phần | Nội dung |
|---|---|
| Mission | Khám phá vòng đời tạm giữ, trừ chính thức, gỡ mã và hoàn lại lượt dùng voucher trong các kịch bản thao tác song song hoặc ngắt quãng để tìm lỗi rò rỉ lượt dùng hoặc vượt giới hạn lượt toàn sàn/tài khoản. |
| Area | Thanh toán (Giỏ hàng & Voucher), Đơn hàng |
| Risk | Quản lý vòng đời & Tranh chấp lượt dùng (D05, D06, D14, D15, D17, D18), P1 |
| Time-box | 60 phút |
| Notes | Mở 2 tab hoặc 2 trình duyệt khác nhau (cùng tài khoản và 2 tài khoản khác nhau) với mã chỉ còn 1 lượt dùng cuối (`[CAN_DU_LIEU]` mã giới hạn 1 lượt cuối); thử giữ mã ở tab 1 rồi đặt hàng ở tab 2, hoặc bấm Đặt hàng đồng thời. Thử bấm nút gỡ mã, hủy đơn vừa đặt, hoặc giả lập thanh toán thẻ/Ví ShopGo thất bại rồi kiểm tra lại khả năng áp lại mã. Theo dõi và ghi nhận `CAU_HOI` cho mâu thuẫn M02 (giữ chỗ khi Áp dụng hay tranh chấp khi Đặt hàng) và M07 (nhả lượt khi gỡ mã/mất phiên). |

## CH-03
| Phần | Nội dung |
|---|---|
| Mission | Khám phá khả năng can thiệp dữ liệu giá trị giảm từ phía trình duyệt và gửi yêu cầu thử mã hàng loạt để phát hiện lỗ hổng sửa đổi số tiền giảm hoặc lạm dụng dò mã không giới hạn. |
| Area | Thanh toán (Giỏ hàng & Voucher) — tương tác API/state khi bấm Áp dụng và Đặt hàng |
| Risk | Toàn vẹn dữ liệu & Phòng chống gian lận (D21), P1 |
| Time-box | 45 phút |
| Notes | Dùng DevTools/Network hoặc proxy chặn sửa payload gửi lên (số tiền giảm, mã voucher, tổng tiền) tại bước Áp dụng và Đặt hàng; kiểm tra `localStorage` (`shopgo_user`, `shopgo_sqlite_queries_log`) và state React xem tiền giảm có bị tin tưởng hoàn toàn từ client hay không (liên quan mâu thuẫn M06). Thử nhập sai mã liên tiếp với tốc độ nhanh hoặc bấm đúp nút Áp dụng khi mạng chậm để kiểm tra cơ chế khóa nút/spinner và giới hạn tần suất. |

## CH-04
| Phần | Nội dung |
|---|---|
| Mission | Khám phá sự thay đổi động của giỏ hàng và phiên đăng nhập sau khi đã áp mã thành công để phát hiện trường hợp đơn tụt dưới ngưỡng tối thiểu nhưng vẫn giữ được ưu đãi hoặc tính sai lại tiền giảm. |
| Area | Cửa hàng (Trang chủ), Thanh toán (Giỏ hàng & Voucher) |
| Risk | Điều kiện đơn tối thiểu & Biến động giỏ hàng (D03, D16), P1 |
| Time-box | 45 phút |
| Notes | Áp mã thành công (ví dụ `GIAM50K` với đơn từ 200.000đ hoặc `SALE20` với đơn từ 300.000đ), sau đó quay lại điều chỉnh giảm số lượng sản phẩm hoặc xóa bớt mặt hàng để tổng đơn tụt sát dưới ngưỡng tối thiểu (-1đ hoặc vài nghìn đồng), rồi tăng lại số lượng. Thử tải lại trang (reload) hoặc xóa `shopgo_user` trong `localStorage` để mô phỏng hết phiên đăng nhập (theo lưu ý của `sut_profile.md` về SPA tĩnh) và quan sát xem mã/giỏ hàng có tự hủy sạch sẽ hay để lại trạng thái lỗi. |

## CH-05
| Phần | Nội dung |
|---|---|
| Mission | Khám phá các tình huống mã hết hạn sử dụng hoặc bị Admin vô hiệu hóa ngay trong khoảng thời gian khách đang ở màn hình Thanh toán để phát hiện lỗ hổng vẫn cho phép đặt đơn thành công với mã hết hiệu lực. |
| Area | Thanh toán (Giỏ hàng & Voucher) — thời điểm chuyển tiếp từ Áp dụng sang Đặt hàng |
| Risk | Hiệu lực thời gian & Chặn hết hạn giữa luồng (D04, D19), P1 |
| Time-box | 30 phút |
| Notes | Áp mã hợp lệ sắp hết hạn (`[CAN_DU_LIEU]` mã có hạn sát mốc 23:59:59 GMT+7) hoặc sử dụng mã `HETHAN` để kiểm tra phản hồi; giữ nguyên màn hình Thanh toán qua mốc 00:00:00 GMT+7 (hoặc đổi giờ hệ thống/giả lập thời gian server, hoặc vô hiệu hóa mã từ phía quản trị nếu có quyền) rồi mới bấm Đặt hàng. Thử bấm Back/quay lại màn hình trước rồi tiến hành đặt lại để xem hệ thống có kiểm tra lại hiệu lực mã ở bước cuối hay bỏ sót. |

## CH-06
| Phần | Nội dung |
|---|---|
| Mission | Khám phá hành vi áp dụng mã với giỏ hàng hỗn hợp nhiều danh mục và thao tác áp đè nhiều mã liên tiếp để tìm lỗi tính nhầm phạm vi sản phẩm hoặc lưu sót trạng thái mã cũ. |
| Area | Cửa hàng (Trang chủ), Thanh toán (Giỏ hàng & Voucher) |
| Risk | Phạm vi áp dụng sản phẩm & Quy tắc cộng dồn (D08, D09), P1 |
| Time-box | 30 phút |
| Notes | Tạo giỏ hàng kết hợp sản phẩm từ nhiều ngành (`Thời trang`, `Công nghệ`, `Gia dụng` — ví dụ `Áo thun Trendy Unisex` và `Tai nghe Bluetooth Không Dây`). Thử áp mã giới hạn danh mục (`[CAN_DU_LIEU]` mã theo ngành hàng) nếu hệ thống có hỗ trợ, đối chiếu với mâu thuẫn M05. Thử áp lần lượt mã A hợp lệ (`GIAM50K`), sau đó nhập đè mã B hợp lệ (`SALE20`), rồi tiếp tục nhập mã C không hợp lệ (`HETHAN` hoặc mã sai) để xem mã B có bị mất oan hay giữ nguyên. |

## CH-07
| Phần | Nội dung |
|---|---|
| Mission | Khám phá các biến thể nhập liệu chuỗi mã, điều kiện mã Freeship và quyền thao tác của khách vãng lai để phát hiện lỗi chặn nhầm mã hợp lệ hoặc cho phép Guest vượt rào áp mã. |
| Area | Đăng nhập, Thanh toán (Giỏ hàng & Voucher) |
| Risk | Định dạng mã, Phân loại & Quyền áp dụng (D01, D07, D10, X01), P2 |
| Time-box | 30 phút |
| Notes | Thử truy cập luồng Thanh toán ở trạng thái Guest (chưa có `shopgo_user`), thử thao tác URL trực tiếp hoặc nút điều hướng để xem có lọt vào ô nhập mã không. Khi đã đăng nhập, thử dán mã kèm khoảng trắng đầu/cuối, khoảng trắng giữa, chữ thường/hoa lẫn lộn (`giam50k`, `  Sale20  `), ký tự đặc biệt hoặc chuỗi quá dài. Thử áp mã Freeship (`[CAN_DU_LIEU]` mã Freeship) quanh ngưỡng 200.000đ và kiểm tra địa chỉ giao hàng/tiền tệ ngoài Việt Nam; ghi nhận `CAU_HOI` liên quan mâu thuẫn M03. |

## CH-08
| Phần | Nội dung |
|---|---|
| Mission | Khám phá tính phù hợp và tính ổn định của danh sách voucher do AI gợi ý khi thay đổi ngành hàng và tổng giá trị giỏ hàng để phát hiện gợi ý lệch ngành hoặc ưu tiên mã không đủ điều kiện áp dụng. |
| Area | Cửa hàng (Trang chủ) và Thanh toán (Giỏ hàng & Voucher) — khu vực dự kiến hiển thị khối Gợi ý Voucher Thông minh |
| Risk | OUTPUT_LOGIC, theo `OUTPUT/ai_feature_tests.md` AI-01, AI-02, AI-03, AI-04 |
| Time-box | 45 phút |
| Notes | Lưu ý: Theo `OUTPUT/ai_feature_tests.md`, tính năng Gợi ý Voucher Thông minh chưa hiển thị trên giao diện web hiện tại; chạy charter này ngay khi tính năng được triển khai lên SUT. Thử chuyển đổi nhanh giỏ hàng từ 1 ngành (`Thời trang`) sang nhiều ngành (`Thời trang` + `Công nghệ`) và giữ tổng tiền dưới ngưỡng `200.000 ₫` (ví dụ 1 `Áo thun Trendy Unisex` giá `150.000 ₫`), đồng thời lặp lại thao tác mở lại trang nhiều lần để quan sát xem thứ tự gợi ý có bị nhảy ngẫu nhiên hay gợi ý nhầm mã của ngành `Gia dụng`. |

## CH-09
| Phần | Nội dung |
|---|---|
| Mission | Khám phá hành vi dự phòng của khối Gợi ý Voucher Thông minh khi thiếu dữ liệu lịch sử, giỏ hàng trống hoặc dịch vụ AI gặp lỗi/timeout để tìm lỗi treo giao diện, vỡ bố cục hoặc lộ thông báo lỗi kỹ thuật. |
| Area | Cửa hàng (Trang chủ) và Thanh toán (Giỏ hàng & Voucher) — khu vực dự kiến hiển thị khối Gợi ý Voucher Thông minh |
| Risk | FALLBACK, theo `OUTPUT/ai_feature_tests.md` AI-08, AI-09, AI-10, AI-11 |
| Time-box | 30 phút |
| Notes | Lưu ý: Theo `OUTPUT/ai_feature_tests.md`, tính năng Gợi ý Voucher Thông minh chưa hiển thị trên giao diện web hiện tại; chạy charter này ngay khi tính năng được triển khai lên SUT. Dùng tài khoản mới chưa có đơn hàng (`[CAN_DU_LIEU]` tài khoản mới), xóa sạch giỏ hàng về 0 sản phẩm, và dùng DevTools giả lập ngắt mạng/API trả về 500 hoặc timeout/rỗng trong lúc thêm xóa sản phẩm để xem hệ thống có chuyển mượt về danh sách voucher mặc định (`GIAM50K`, `SALE20`) hay bị treo skeleton loading. |
