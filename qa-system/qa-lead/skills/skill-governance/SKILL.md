---
name: skill-governance
description: Đánh giá file tổng hợp kinh nghiệm hoặc yêu cầu kỹ năng mới bằng node qa-system/tools/skill-audit.js --json để quyết định UPDATE_SKILL, CREATE_SKILL hay CREATE_AGENT, kèm bản đồ file cần sửa và kiểm chứng 3 tầng (Tool, Trigger, Logic).
---

# Đánh giá và Quản trị Kỹ năng (Skill Governance)

## Mục đích

Giúp QA Leader đánh giá kinh nghiệm/kỹ năng mới một cách có hệ thống, tránh trùng lặp skill hoặc phình prompt, liệt kê chính xác file cần tác động và kiểm chứng hoạt động của Tool, Trigger và Logic sau khi cập nhật.

## Đầu vào và đầu ra

| Loại | File / Lệnh | Lấy gì |
|---|---|---|
| Đầu vào | File tổng hợp kinh nghiệm | Các quy tắc, quy trình QA cần bổ sung vào hệ thống |
| Đầu vào | `node qa-system/tools/skill-audit.js --json` | Danh sách `agents`, `skills`, `exact_skill_path`, `line_count`, `estimated_tokens`, `stage_ids` |
| Đầu vào | `node qa-system/tools/skill-audit.js --test` | Kết quả kiểm tra hợp đồng dữ liệu và đường dẫn của tool (Tầng 1) |
| Đầu ra | `OUTPUT/skill_evaluation.md` | Báo cáo đánh giá, Impact Matrix, bộ Trigger Test và Verification Log |

## Cách làm

### Giai đoạn 1: Đánh giá và Đề xuất (Trước khi sửa)

1. Chạy `node qa-system/tools/skill-audit.js --json`. Không tự quét toàn bộ thư mục `qa-system/`.
2. Đọc file kinh nghiệm đầu vào, bóc tách thành các đơn vị kiến thức/kỹ năng độc lập.
3. Với từng đơn vị, chạy đánh giá 2 tầng:
   - **Tầng 1 (Role Fit):** So sánh với `role_summary` của các agent hiện có. Không khớp (`< 70%`) -> `CREATE_AGENT`. Khớp (`>= 70%`) -> chuyển Tầng 2.
   - **Tầng 2 (Skill Fit):** Lọc tối đa 2 skill ứng viên theo `description`, mở đọc `exact_skill_path` để chấm điểm (Scope Overlap: 50đ, Trigger & I/O: 30đ, Cohesion & Token Budget: 20đ). Cảnh báo nếu dự kiến vượt **250 dòng** hoặc **2.500 tokens**.
     - `75 - 100đ`: `UPDATE_SKILL` (chỉ rõ `exact_skill_path`).
     - `45 - 74đ`: `REVIEW` (yêu cầu người dùng chốt).
     - `0 - 44đ`: `CREATE_SKILL` (tạo skill mới trong agent đó).
4. Kiểm tra **Trigger Collision** giữa mô tả mới và các skill hiện có (cảnh báo nếu trùng lặp từ khóa cốt lõi `> 70%` với skill khác Agent/Chặng); soạn 3 kịch bản Trigger Test (Positive, Negative, Boundary).
5. Lập **Impact Matrix** liệt kê chính xác đường dẫn file cần tạo/sửa (`SKILL.md`, `assets/`, `templates/`, `AGENTS.md`, `qa-orchestration/SKILL.md`, `stages.json`, `_system_map.json`, `status.js`) và ghi báo cáo vào `OUTPUT/skill_evaluation.md` theo khuôn `assets/skill_evaluation.md`.
6. **Dừng ở cổng người (`CHO_NGUOI`):** Chờ người dùng duyệt. Tuyệt đối không sửa `qa-system/` khi chưa được đồng ý.

### Giai đoạn 2: Kiểm chứng sau thực thi (Sau khi người dùng duyệt và đã tạo/sửa)

7. Chạy `node qa-system/tools/skill-audit.js --test` để xác nhận Tool nhận diện đúng skill/agent mới và không lỗi đường dẫn (Tầng 1).
8. Kiểm tra 3 kịch bản Trigger Test đã lập ở bước 4 (Tầng 2).
9. Thực hiện **Golden Sample Dry-run** trên 1 đầu vào mẫu để kiểm tra logic nghiệp vụ, độ khớp khuôn `assets/` và không gây hồi quy (Tầng 3).
10. Cập nhật kết quả `PASS / FAIL` vào Mục 5 (Verification Log) của `OUTPUT/skill_evaluation.md`. Nếu có tầng `FAIL`, báo rõ lỗi để khắc phục trước khi hoàn tất.

## Khuôn đầu ra

Dùng khuôn `assets/skill_evaluation.md`, ghi `OUTPUT/skill_evaluation.md`.
