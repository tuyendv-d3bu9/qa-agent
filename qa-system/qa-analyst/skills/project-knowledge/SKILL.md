---
name: project-knowledge
description: Gom rule đã xác nhận của dự án từ INPUT/ và knowledge/gate_status.json thành tri thức dự án. Dùng cuối Pha 2.
---

# Tri thức dự án

## Điều kiện

Chạy cuối Pha 2, sau skill `requirement-autopsy-report`.

Đọc: `INPUT/` (chỉ file .md), `knowledge/gate_status.json`, `OUTPUT/requirement_autopsy_report.md`, `knowledge/_project.md`, `knowledge/_glossary.md`.

## Cách làm

1. Mục 1 Rule đã xác nhận: mỗi rule gốc BR-xx và mỗi câu trả lời RESOLVED trong `knowledge/gate_status.json` thành 1 rule. BR-xx đánh số theo thứ tự các quy tắc đã nêu trong tài liệu đặc tả của feature đang test trong `INPUT/` (dự án hiện tại: gạch đầu dòng "Các quy tắc đã nêu" trong `INPUT/Spec Function D.md`). Ghi D-code và nguồn (BR-xx hoặc Q-ID). Viết rule đúng ý câu trả lời, không thêm chi tiết.
2. Mục 2 Mâu thuẫn còn mở: đối chiếu các câu trả lời với nhau và với Expected Result Phần B của báo cáo. BẮT BUỘC kiểm ít nhất 4 loại điểm (phần "ví dụ" là của dự án mẫu ShopGo, feature voucher):
   - Câu trả lời so với Expected Result Phần B của cùng D-code. Ví dụ: Q-D12-01 so với Expected Result Phần B.
   - Hai câu trả lời cùng chi phối một hành vi. Ví dụ: Q-D14-01 so với Q-D18-01.
   - Điều kiện thêm trong câu trả lời (ngoài phương án). Ví dụ: Q-D01-01.
   - Cơ sở tính của một giá trị được nhắc ở nhiều câu trả lời. Ví dụ: tiền giảm % tính trên tạm tính hay tổng có phí ship (Q-D02-01, Q-D20-01).
3. Mục 3 Ngoài phạm vi: lấy từ `INPUT/` (Out of Scope) và câu trả lời (ví dụ với dự án mẫu ShopGo: Q-X01-01).

## Quy tắc

- Rule chỉ lấy từ `INPUT/` hoặc `knowledge/gate_status.json`. KHÔNG lấy từ tri thức ngành của feature (dự án hiện tại: `knowledge/voucher-domain.md`).
- Mọi dòng có nguồn.
- Không tự giải quyết mâu thuẫn, chỉ ghi lại để hỏi lại BA.
- **Trích xuất Spec dữ liệu (`knowledge/_data_spec.json`)**:
  - Song song với mục 3b (Field & ràng buộc) và mục 9 (Hằng số nghiệp vụ) trong `knowledge/features/<feature>.md`, trích xuất thực thể, danh sách field, `type`, `required`, `enum`, `min`, `max`, `minLength`, `maxLength`, `step`, `pattern`, `variants`, `constraints` và `constants` vào `knowledge/_data_spec.json` dưới khóa `specs.<feature>`.
  - Gắn `source: "qa-analyst"` và `updated_at` cho phần vừa trích xuất.
  - **Quy tắc merge an toàn**: Chỉ thêm hoặc cập nhật các key thuộc phạm vi tài liệu đang phân tích. Giữ nguyên các field/ràng buộc do nguồn khác (`qa`, `dev`, `exploratory`) bổ sung; nếu phát hiện xung đột giữa `INPUT/`/`gate_status.json` với giá trị từ nguồn khác thì ghi nhận cảnh báo chứ không tự ý xóa dữ liệu của nguồn khác.

## Đầu ra

1. Dùng khuôn `qa-system/templates/knowledge/_template.md`, ghi `knowledge/features/<feature>.md`. `<feature>` tra `knowledge/_system_map.json` mục `features_inventory` (dự án hiện tại: voucher -> `knowledge/features/voucher.md`).
2. Cập nhật `knowledge/_data_spec.json` mục `specs.<feature>` phục vụ `qa-test-data`, giữ các khóa đang có (`variant_by`, `max_ref`, `default`, `min_days`, `max_days`, `gen_...`).
