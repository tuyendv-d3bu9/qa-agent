# SUT Profile: ShopGo

| Trường | Giá trị | Nguồn | Bằng chứng |
|---|---|---|---|
| `name` | ShopGo | Quan sát trên giao diện (do `INPUT/moi-truong.md` chỉ ghi URL) | Tiêu đề trang `ShopGO`, header `ShopGo Store v2.0` (`OUTPUT/sut/home.png`) |
| `url` | `https://cwshopgo.github.io/` | `INPUT/moi-truong.md` | Dòng 1: `url: https://cwshopgo.github.io/` |
| `type` | React SPA tĩnh (GitHub Pages) | Quan sát trên trình duyệt | Có `#root` trong DOM; chuyển qua các màn hình không tải lại trang (`window.__navTest` giữ nguyên `true`); giao diện đăng nhập ghi `Cơ sở dữ liệu SQLite • GitHub Pages` (`OUTPUT/sut/login.png`) |
| `routing` | Đổi state nội bộ (không dùng URL router); URL giữ nguyên `https://cwshopgo.github.io/` khi chuyển màn | Quan sát trên trình duyệt | Thanh địa chỉ giữ nguyên `https://cwshopgo.github.io/` khi chuyển từ Cửa hàng sang Đăng nhập, Thanh toán và Đơn hàng (`OUTPUT/sut/home.png`, `OUTPUT/sut/login.png`, `OUTPUT/sut/checkout.png`, `OUTPUT/sut/orders.png`) |
| `ui_map` | `knowledge/features/<sut>-ui-map.md` | Giữ nguyên khuôn | `qa-system/templates/knowledge/_sut.json` |
| `storage_keys` | `["shopgo_sqlite_queries_log", "shopgo_user"]` | Quan sát `localStorage` | Trước đăng nhập/thêm giỏ chỉ có `shopgo_sqlite_queries_log`; sau khi thêm giỏ và áp mã `GIAM50K` không phát sinh key mới; sau khi đăng nhập phát sinh thêm `shopgo_user` |
| `constraints` | Không dùng `page.goto(path)` mà phải click nút nav; Thanh toán yêu cầu đăng nhập; giỏ hàng/voucher không lưu key riêng trong `localStorage` `[GIẢ ĐỊNH]` | Suy ra từ `type`, `routing` và quan sát hành vi | `OUTPUT/sut/login.png`, `OUTPUT/sut/checkout.png` và kiểm tra `Object.keys(localStorage)` |

## Màn hình đã đi qua
| Màn | URL trên thanh địa chỉ | Ảnh |
|---|---|---|
| Cửa hàng (Trang chủ) | `https://cwshopgo.github.io/` | `OUTPUT/sut/home.png` |
| Đăng nhập (khi bấm Thanh toán lúc chưa đăng nhập) | `https://cwshopgo.github.io/` | `OUTPUT/sut/login.png` |
| Thanh toán (Giỏ hàng & Voucher) | `https://cwshopgo.github.io/` | `OUTPUT/sut/checkout.png` |
| Đơn hàng | `https://cwshopgo.github.io/` | `OUTPUT/sut/orders.png` |

## Chưa chắc
| Trường | Vì sao |
|---|---|
| `name` | `INPUT/moi-truong.md` không ghi tên hệ thống, đang lấy theo tiêu đề trang và header (`ShopGo`) |
| `constraints` (lưu trữ giỏ hàng/voucher) | Chưa thử tải lại trang (reload) sau khi thêm giỏ hàng để xác nhận 100% việc mất giỏ hàng khi reload, đang gắn nhãn `[GIẢ ĐỊNH]` |
