# Báo cáo đánh giá và kiểm chứng kỹ năng mới

- Nguồn kinh nghiệm đầu vào: <đường dẫn file đầu vào>
- Nguồn dữ liệu hệ thống: node qa-system/tools/skill-audit.js --json

## 1. Bảng phân loại và quyết định
| STT | Mục kinh nghiệm | Quyết định | Điểm phù hợp | Agent đích | Đường dẫn Skill đích (nếu UPDATE/REVIEW) | Token/Line Budget | Lý do cốt lõi |
|---|---|---|---|---|---|---|---|

## 2. Chi tiết đề xuất thực thi
### Mục <STT>: <Tên mục kinh nghiệm>
- **Quyết định:** `UPDATE_SKILL | CREATE_SKILL | CREATE_AGENT | REVIEW`
- **Chi tiết điểm (nếu qua Tầng 2):** Scope Overlap (`X/50`), Trigger & I/O (`X/30`), Cohesion & Budget (`X/20`).
- **Đối chiếu phạm vi dự án:** <Trong phạm vi / Đề xuất hoãn: lý do, nguồn>
- **Cảnh báo xung đột Trigger / Bloat:** <Không có / Mô tả chi tiết cảnh báo>
- **Nội dung cần bổ sung / tạo mới:** <tóm tắt phạm vi, input/output, lưu ý tránh regression>

## 3. Danh sách file hệ thống cần thay đổi (Impact Matrix)
| Hành động | Đường dẫn file | Mục đích thay đổi |
|---|---|---|
| Tạo mới / Sửa | `<đường dẫn chính xác>` | <mô tả ngắn gọn> |

## 4. Bộ kiểm thử kích hoạt (Trigger Test Cases)
Mỗi mục kinh nghiệm 3 dòng.

| Mục | Loại | Câu lệnh / Input mẫu | Kết quả định tuyến kỳ vọng |
|---|---|---|---|
| <STT> | Positive | `<câu lệnh phải kích hoạt skill>` | Gọi đúng `<tên-skill>` |
| <STT> | Negative | `<câu lệnh gần giống nhưng khác nghiệp vụ>` | Không gọi `<tên-skill>` |
| <STT> | Boundary | `<câu lệnh thuộc nghiệp vụ cũ (nếu UPDATE)>` | Vẫn giữ đúng hành vi cũ |

## 5. Kết quả kiểm chứng sau thực thi (Verification Log)
| Tầng kiểm tra | Hạng mục | Trạng thái | Ghi chú / Lỗi phát hiện |
|---|---|---|---|
| Tầng 1: Tool | `skill-audit.js --test` (Schema & Paths) | `CHUA_CHAY / PASS / FAIL` | |
| Tầng 2: Trigger | Mỗi mục đã duyệt 3 kịch bản Positive / Negative / Boundary | `CHUA_CHAY / PASS / FAIL` | |
| Tầng 3: Logic | Golden Sample Dry-run & Assets Format | `CHUA_CHAY / PASS / FAIL` | |

## 6. Cổng chờ duyệt
- Trạng thái: `CHO_NGUOI`
- Cần người dùng xác nhận: Đồng ý với phương án phân loại và danh sách file ở Mục 3 để tiến hành cập nhật `qa-system/`.
