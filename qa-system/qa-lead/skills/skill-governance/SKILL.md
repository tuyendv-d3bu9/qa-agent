---
name: skill-governance
description: Đánh giá file tổng hợp kinh nghiệm người dùng gửi, hoặc yêu cầu thêm, sửa kỹ năng, tạo agent QA mới (kể cả yêu cầu bằng lời) bằng node qa-system/tools/skill-audit.js --json để quyết định UPDATE_SKILL, CREATE_SKILL hay CREATE_AGENT, kèm bản đồ file cần sửa và kiểm chứng 3 tầng (Tool, Trigger, Logic).
---

# Đánh giá và Quản trị Kỹ năng (Skill Governance)

## Mục đích

Giúp QA Leader đánh giá kinh nghiệm/kỹ năng mới một cách có hệ thống, tránh trùng lặp skill hoặc phình prompt, liệt kê chính xác file cần tác động và kiểm chứng hoạt động của Tool, Trigger và Logic sau khi cập nhật.

## Đầu vào và đầu ra

| Loại | File / Lệnh | Lấy gì |
|---|---|---|
| Đầu vào | File tổng hợp kinh nghiệm, hoặc câu yêu cầu của người dùng khi không có file | Các quy tắc, quy trình QA cần bổ sung vào hệ thống |
| Đầu vào | `node qa-system/tools/skill-audit.js --json` | Danh sách `agents`, `skills`, `exact_skill_path`, `line_count`, `estimated_tokens`, `stage_ids` |
| Đầu vào | `node qa-system/tools/skill-audit.js --test` | Kết quả kiểm tra hợp đồng dữ liệu và đường dẫn của tool (Tầng 1) |
| Đầu ra | `OUTPUT/skill_evaluation.md` | Báo cáo đánh giá, Impact Matrix, bộ Trigger Test và Verification Log |

## Khi nào không dùng

Người dùng nhờ viết ra file tổng hợp kinh nghiệm: đó là việc tạo file, không phải đánh giá file. Báo hệ thống chưa có skill cho việc này.

## Cách làm

### Giai đoạn 1: Đánh giá và Đề xuất (Trước khi sửa)

1. Chạy `node qa-system/tools/skill-audit.js --json`. Không tự quét toàn bộ thư mục `qa-system/`.
2. Đọc file kinh nghiệm đầu vào (không có file thì lấy nguyên văn câu yêu cầu; người dùng nói có gửi file mà không thấy đường dẫn, hoặc yêu cầu chưa đủ để biết đầu vào và đầu ra của kỹ năng, thì hỏi lại rồi mới chấm), bóc tách thành các đơn vị kiến thức/kỹ năng độc lập.
3. Với từng đơn vị, chạy đánh giá 2 tầng:
   - **Tầng 1 (Role Fit):** So sánh với `role_summary` của các agent hiện có. Điểm = số việc trong đơn vị nằm trong vai trò / tổng số việc của đơn vị. Không khớp (`< 70%`) -> `CREATE_AGENT`. Khớp (`>= 70%`) -> chuyển Tầng 2.
   - **Tầng 2 (Skill Fit):** Lọc tối đa 2 skill ứng viên theo `description`, mở đọc `exact_skill_path` để chấm điểm (Scope Overlap: 50đ, Trigger & I/O: 30đ, Cohesion & Token Budget: 20đ) theo mốc ở bảng dưới. Cảnh báo nếu dự kiến vượt **250 dòng** hoặc **2.500 tokens**.
     - `75 - 100đ`: `UPDATE_SKILL` (chỉ rõ `exact_skill_path`).
     - `45 - 74đ`: `REVIEW` (yêu cầu người dùng chốt).
     - `0 - 44đ`: `CREATE_SKILL` (tạo skill mới trong agent đó).

   | Tiêu chí | Mốc chấm |
   |---|---|
   | Scope Overlap (50đ) | 50: cùng bài toán. 25: chỉ chung một phần. 0: khác bài toán |
   | Trigger & I/O (30đ) | 10đ cho mỗi điểm giống: ngữ cảnh kích hoạt, đầu vào, đầu ra |
   | Cohesion & Token Budget (20đ) | 10đ nếu gộp vào vẫn cùng một luồng làm. 10đ nếu sau khi gộp không vượt ngưỡng dòng, token |

4. **Đối chiếu phạm vi dự án:** tra mục ngoài phạm vi trong `INPUT/` và `knowledge/features/<feature>.md`, môi trường trong `knowledge/_sut.json`. Việc nằm ngoài phạm vi hoặc thiếu môi trường, công cụ thì giữ nguyên quyết định nhưng ghi `Đề xuất hoãn` kèm nguồn.
5. Kiểm tra **Trigger Collision** giữa mô tả mới và các skill hiện có: lấy từ khóa cốt lõi của mô tả mới (việc làm, đối tượng, đầu ra), tính số từ khóa cũng có trong mô tả cũ / tổng số từ khóa mới; cảnh báo nếu `> 70%` với skill khác Agent/Chặng. Mỗi mục kinh nghiệm soạn đủ 3 kịch bản Trigger Test (Positive, Negative, Boundary).
6. Lập **Impact Matrix** liệt kê chính xác đường dẫn file cần tạo/sửa: `SKILL.md`, `assets/`, `templates/`, `AGENTS.md` của agent, `stages.json`, `_system_map.json`. Thêm agent mới thì có cả `qa-system/qa-lead/AGENTS.md`, `qa-orchestration/SKILL.md` và `AGENTS.md` ở gốc. Thêm chặng thì sửa cả dải mã chặng ghi trong hai file của `qa-lead`. Không sửa `status.js`: chặng mới chỉ khai trong `stages.json`. Ghi ma trận và báo cáo vào `OUTPUT/skill_evaluation.md` theo khuôn `assets/skill_evaluation.md`.
7. **Dừng ở cổng người (`CHO_NGUOI`):** Ghi việc chờ duyệt vào mục 3 của `OUTPUT/00_plan.md`. Chờ người dùng duyệt. Tuyệt đối không sửa `qa-system/` khi chưa được đồng ý.

### Giai đoạn 2: Thực thi và kiểm chứng (Sau khi người dùng duyệt)

8. QA Leader tạo/sửa đúng các file trong Impact Matrix của những mục được duyệt, không sửa file ngoài danh sách. Phát hiện cần sửa thêm file thì cập nhật Mục 3 và chờ duyệt lại.
9. Chạy `node qa-system/tools/skill-audit.js --test` để xác nhận Tool nhận diện đúng skill/agent mới và không lỗi đường dẫn (Tầng 1).
10. Kiểm tra các kịch bản Trigger Test đã lập ở bước 5 (Tầng 2).
11. Thực hiện **Golden Sample Dry-run** trên 1 đầu vào mẫu để kiểm tra logic nghiệp vụ, độ khớp khuôn `assets/` và không gây hồi quy (Tầng 3).
12. Cập nhật kết quả `PASS / FAIL` vào Mục 5 (Verification Log) của `OUTPUT/skill_evaluation.md`. Nếu có tầng `FAIL`, báo rõ lỗi để khắc phục trước khi hoàn tất.

## Khuôn đầu ra

Dùng khuôn `assets/skill_evaluation.md`, ghi `OUTPUT/skill_evaluation.md`.
