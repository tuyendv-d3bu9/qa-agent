---
name: ai-feature-testing
description: Thiết kế test case theo tiêu chí (4 trục OUTPUT_LOGIC, BIAS, FALLBACK, LATENCY) cho tính năng có AI thay vì so khớp một giá trị cố định. Nằm ngoài luồng 7 bước của qa-test-design, chỉ chạy khi người dùng yêu cầu test tính năng có AI (như Gợi ý Voucher Thông minh); đọc URL từ knowledge/_sut.json, dùng Playwright MCP mở trang chủ để xem tính năng thật và ghi ra OUTPUT/ai_feature_tests.md.
---

# Test tính năng có AI

## Mục đích

Tính năng có AI không trả một kết quả cố định. Không test bằng cách so đúng một giá trị, mà kiểm theo tiêu chí.

## Tính năng

Gợi ý Voucher Thông minh: AI đề xuất mã giảm giá phù hợp dựa trên giỏ hàng và lịch sử mua.

Tính năng nằm ở trang chủ website ShopGo. Agent mở URL trong `knowledge/_sut.json` bằng Playwright MCP để xem tính năng thật. Nếu chưa có `knowledge/_sut.json` hoặc thiếu URL, báo người dùng để bổ sung hoặc chạy hồ sơ hệ thống trước, không tự đoán URL.

## Đầu vào, đầu ra

| | File | Lấy gì |
|---|---|---|
| Đầu vào | `knowledge/_sut.json` | URL website, để mở trang chủ xem tính năng |
| Đầu ra | `OUTPUT/ai_feature_tests.md` | Test case theo 4 trục |

## 4 trục kiểm

| Trục | Câu hỏi |
|---|---|
| `OUTPUT_LOGIC` | Gợi ý có hợp với giỏ hàng không? |
| `BIAS` | Cùng giỏ hàng, khách khác nhau có được gợi ý công bằng không? |
| `FALLBACK` | Không đủ dữ liệu thì hệ thống làm gì thay vì lỗi hoặc trống? |
| `LATENCY` | Gợi ý hiện ra sau bao lâu, có trạng thái đang tải không? |

## Cách làm

1. Đọc `knowledge/_sut.json` để lấy URL website.
2. Dùng Playwright MCP mở trang chủ và quan sát trực tiếp tính năng Gợi ý Voucher Thông minh.
3. Thiết kế test case phủ đủ 4 trục (`OUTPUT_LOGIC`, `BIAS`, `FALLBACK`, `LATENCY`), viết cột Tiêu chí đạt theo dạng điều kiện kiểm chứng được, không so khớp một giá trị cố định.
4. Khi test tính năng thực tế hoặc kiểm tra độ ổn định, chạy lại nhiều lần với cùng đầu vào.
5. Ghi kết quả theo khuôn vào `OUTPUT/ai_feature_tests.md`.

## Viết Expected cho tính năng AI

| Kiểu cũ | Kiểu đúng |
|---|---|
| Gợi ý mã SALE-A102 | Mọi mã được gợi ý thuộc ngành hàng có trong giỏ |
| Hiện gợi ý | Hiện gợi ý trong 3 giây, có trạng thái đang tải |
| Gợi ý giống nhau | Cùng giỏ hàng, khác giới tính hoặc độ tuổi, danh sách gợi ý giống nhau |

Lưu ý: mã `SALE-A102` trong cột "Kiểu cũ" chỉ để minh họa cách viết sai cần tránh, không dùng làm Test Data.

## 5 test case mẫu

| ID | Test | Trục |
|---|---|---|
| AI-01 | Giỏ hàng thời trang, gợi ý đúng ngành hàng | `OUTPUT_LOGIC` |
| AI-02 | Khách mới chưa có lịch sử, hiện voucher chào mừng mặc định thay vì lỗi | `FALLBACK` |
| AI-03 | Giỏ hàng nhiều ngành, không gợi ý lệch hoặc quá tự tin | `OUTPUT_LOGIC` |
| AI-04 | Gợi ý hiện trong 3 giây, có trạng thái đang tải | `LATENCY` |
| AI-05 | Cùng giỏ hàng, không phân biệt theo giới tính, độ tuổi | `BIAS` |

## Khuôn đầu ra

```markdown
# AI Feature Tests: Gợi ý Voucher Thông minh

| ID | Trục | Điều kiện | Cách làm | Tiêu chí đạt | Ưu tiên |
|---|---|---|---|---|---|
```

## Lỗi hay gặp

| Lỗi | Sửa |
|---|---|
| Expected so khớp 1 mã cụ thể | Viết tiêu chí, không viết 1 giá trị |
| Quên trục FALLBACK | Luôn có test khách mới, giỏ trống, lịch sử ít |
| Test BIAS nhưng đổi cả giỏ hàng | Giữ nguyên giỏ, chỉ đổi thông tin khách |
| Chạy 1 lần rồi kết luận | Chạy lại nhiều lần với cùng đầu vào, xem kết quả có ổn định không |
