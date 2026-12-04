---
name: exploratory-charter
description: Viết các exploratory charter có mục tiêu rõ ràng, giới hạn thời gian (time-box) và tập trung vào từng rủi ro P1, P2 để tester tự khám phá các đường lỗi ngoài kịch bản. Nằm ngoài luồng 7 bước của qa-test-design, chỉ chạy khi người dùng yêu cầu viết exploratory charter; đọc OUTPUT/coverage_strategy.md, knowledge/features/<feature>.md (tra features_inventory trong knowledge/_system_map.json), OUTPUT/sut_profile.md, OUTPUT/ai_feature_tests.md và ghi ra OUTPUT/exploratory_charters.md.
---

# Exploratory Testing theo charter

## Mục đích

Có những lỗi kịch bản viết sẵn không bắt được. Exploratory testing là test có chủ đích, có giới hạn thời gian, tập trung vào 1 rủi ro.

Test case chỉ kiểm những đường người viết đã nghĩ tới trước. Lỗi hay nằm ở đường chưa ai nghĩ tới (ví dụ với dự án mẫu ShopGo): mở 2 tab, bấm Back sau khi đặt hàng, tắt mã từ Admin lúc khách đang checkout. Charter giao cho tester một mục tiêu và một khoảng thời gian để đi tìm những đường đó.

Charter không phải test case. Không có bước, không có Expected. Tester tự nghĩ ra bước trong lúc chạy, thấy lạ thì đào tiếp.

| | Test case | Charter |
|---|---|---|
| Có bước | Có: bước 1 mở web, bước 2 vào trang, bước 3 điền gì | Không |
| Có Expected | Có | Không, chỉ có Mission |
| Ai nghĩ ra cách test | Người viết, trước khi chạy | Người chạy, trong lúc chạy |
| Ai làm | `qa-test-design` | Agent viết charter, người chạy tay |
| Bắt được | Lỗi ở đường đã biết | Lỗi ở đường chưa ai nghĩ tới |

Ví dụ với dự án mẫu ShopGo, cùng 1 rủi ro "mã hết hạn giữa lúc checkout":
- Test case: bước 1 áp mã, bước 2 đổi giờ qua 23:59:59, bước 3 bấm Đặt hàng, Expected: từ chối tạo đơn. Kiểm đúng 1 đường.
- Charter: Khám phá việc mã mất hiệu lực giữa luồng checkout để phát hiện trường hợp vẫn đặt được đơn, 45 phút. Tester tự thử 2 tab, quay lại bước trước, mất mạng rồi vào lại.

## Đầu vào, đầu ra

| | File | Lấy gì |
|---|---|---|
| Đầu vào | `OUTPUT/coverage_strategy.md` | Vùng rủi ro P1, P2 |
| Đầu vào | `knowledge/features/<feature>.md` (tra `features_inventory` trong `knowledge/_system_map.json`; dự án hiện tại: `knowledge/features/voucher.md`) | Rule đã chốt, mâu thuẫn còn mở |
| Đầu vào | `OUTPUT/sut_profile.md` | Các màn đã đi qua trên website, để ghi Area |
| Đầu vào | `OUTPUT/ai_feature_tests.md` | 4 trục rủi ro của tính năng có AI (dự án hiện tại: Gợi ý Voucher Thông minh), cho charter tính năng AI |
| Đầu ra | `OUTPUT/exploratory_charters.md` | Các charter |

## Cấu trúc 1 charter

Cột Ví dụ lấy từ dự án mẫu ShopGo (feature voucher, luồng Checkout).

| Phần | Ghi gì | Ví dụ |
|---|---|---|
| Mission | Khám phá cái gì, để tìm loại lỗi gì | Khám phá việc mã mất hiệu lực giữa luồng checkout, tìm trường hợp vẫn đặt được đơn |
| Area | Màn hình, bước nào | Checkout bước 1 đến bước 4 |
| Risk | Vùng rủi ro nào trong `coverage_strategy.md`. Riêng charter tính năng AI: trục nào trong `ai_feature_tests.md` | Mã hết hạn giữa luồng, P1. Hoặc: BIAS, theo `ai_feature_tests.md` AI-05 |
| Time-box | Bao lâu | 45 phút |
| Notes | Gợi ý cách thử, dữ liệu cần | Đổi giờ hệ thống test, mở 2 tab, quay lại bước trước |

## Cách làm

1. Đọc `OUTPUT/coverage_strategy.md`, `knowledge/features/<feature>.md` và `OUTPUT/sut_profile.md`. Nếu thiếu `OUTPUT/coverage_strategy.md`, báo người dùng chạy Bước 2 trước; không tự bịa vùng rủi ro hay `Area`.
2. Chọn vùng rủi ro P1 trước, sau đó P2.
3. Mỗi charter 1 rủi ro. Không gộp.
4. Hệ thống đang test có tính năng AI thì có ít nhất 1 charter cho tính năng đó (dự án hiện tại: Gợi ý Voucher Thông minh). `coverage_strategy.md` không có vùng rủi ro cho tính năng AI, nên Risk của charter này lấy từ 1 trục trong `OUTPUT/ai_feature_tests.md` (OUTPUT_LOGIC, BIAS, FALLBACK hoặc LATENCY), ghi rõ mã AI-xx làm nguồn, không ghi P1/P2. Thiếu `OUTPUT/ai_feature_tests.md` thì báo người dùng chạy ai-feature-testing trước. Tính năng chưa hiển thị trên web thì Notes ghi rõ, Area ghi màn dự kiến theo `ai_feature_tests.md`.
5. Time-box chọn 30, 45 hoặc 60 phút.
6. Ghi bản nháp các charter theo khuôn vào `OUTPUT/exploratory_charters.md` để người chạy chỉnh lại Mission và Time-box cho thực tế nếu cần.

## Khi chạy charter, ghi lại

Cột Ví dụ lấy từ dự án mẫu ShopGo.

| Loại | Ví dụ |
|---|---|
| `BUG` | Mã hết hạn vẫn đặt được đơn |
| `CAU_HOI` | Khi mã bị admin tắt, có báo khách không? |
| `Y_TUONG` | Thử thêm với mã còn 1 lượt |

## Khuôn đầu ra

Dùng khuôn assets/exploratory_charters.md

## Lỗi hay gặp

| Lỗi | Sửa |
|---|---|
| Mission quá rộng, lấy cả feature (ví dụ ShopGo: "test voucher") | Nói rõ khám phá gì, tìm lỗi gì |
| Không có time-box | Thêm thời gian, hết giờ thì dừng và ghi lại |
| Hai charter cùng 1 rủi ro | Đổi sang rủi ro khác |
| Charter thành kịch bản từng bước | Charter chỉ định hướng, không viết step |
