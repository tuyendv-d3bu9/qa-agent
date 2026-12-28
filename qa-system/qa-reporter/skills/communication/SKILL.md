---
name: communication
description: Soạn tin báo Dev, BA, PM đúng người, đúng kênh, đúng giọng, không tự gửi. Dùng ở qa-reporter bước 7, ghi OUTPUT/reports/messages.md.
---

# Communication: QA báo cho Dev, BA, PM

## Mục đích

Mỗi tình huống báo đúng người, đúng kênh, đúng giọng. Báo sai người hoặc báo muộn thì bug nặng vẫn lọt ra release.

## Đầu vào, đầu ra

| | File | Lấy gì |
|---|---|---|
| Đầu vào | OUTPUT/reports/bug_reports.md | Bug CRITICAL |
| Đầu vào | INPUT/sprint/sprint_data.json | Pass rate, blocker, ngày release, communication_cases (tình huống cần báo) |
| Đầu vào | OUTPUT/reports/release_note.md | Gửi kèm khi xin signoff |
| Đầu ra | OUTPUT/reports/messages.md | Các tin nhắn đã soạn |

## Bản đồ báo tin

| Tình huống | Gửi ai | Kênh |
|---|---|---|
| Bug CRITICAL | Dev lead, PM | Slack |
| Blocker không gỡ được | PM, BA | Slack và Email |
| Risk flag trước release | PM, Stakeholder | Email |
| Xin signoff release | PM, Product Owner | Email |

## Cấu trúc 1 tin

| Phần | Ghi gì |
|---|---|
| Chuyện gì | 1 câu |
| Ảnh hưởng | Tới tiền, tới khách, tới release |
| Số liệu | Bug ID, pass rate, hạn |
| Cần người nhận làm gì | Việc cụ thể, hạn cụ thể |

Slack ngắn, dưới 80 từ. Email có tiêu đề rõ, có đủ 4 phần.

## 3 loại tin

| Loại | Khi nào |
|---|---|
| Bug Escalation | Thấy bug CRITICAL sát ngày release |
| Risk Flag | Nhiều bug chưa fix hoặc pass rate thấp trước release |
| Signoff Request | Hết sprint, xin PM, PO đồng ý release |

## Cách làm

1. Đọc communication_cases trong sprint_data.json. Mỗi tình huống ra 1 tin. Không có communication_cases thì tự nhận diện từ dữ liệu: bug CRITICAL chưa fix, blocker, hết sprint.
2. Tra bản đồ báo tin để chọn người nhận và kênh.
3. Viết đủ 4 phần. Số liệu chép đúng từ tình huống, không lấy số của tình huống khác.
4. Signoff Request: ghi đủ Known Issues và Workaround. Tình huống đã nêu known issue thì theo tình huống, không nêu thì lấy từ release_note.md.
5. Chỉ soạn tin. Không tự gửi.

## Khuôn đầu ra

Dùng khuôn assets/messages.md.

## Ví dụ ShopGo

| | |
|---|---|
| Gửi | Dev lead, PM |
| Kênh | Slack |
| Tiêu đề | [CRITICAL] Voucher tính sai tiền giảm, release ngày mai |

BUG-01: mã giảm 20% chỉ trừ khoảng 2% khi tổng đơn có số lẻ. Khách trả sai tiền ở Checkout. Phát hiện 16:00, release sáng mai. Nhờ anh Dev lead xác nhận trước 18:00 hôm nay có fix kịp không, để PM quyết có lùi release.

## Lỗi hay gặp

| Lỗi | Sửa |
|---|---|
| Không nói cần người nhận làm gì | Kết thúc bằng 1 việc cụ thể, có hạn |
| Giọng hoảng hốt hoặc đổ lỗi | Nêu sự việc và số liệu |
| Risk flag gửi sát giờ release | Báo ngay khi thấy rủi ro |
| Signoff nhưng giấu known issue | Ghi rõ known issue và workaround |
