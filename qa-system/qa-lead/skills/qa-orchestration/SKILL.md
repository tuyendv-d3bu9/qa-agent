---
name: qa-orchestration
description: Điều phối quy trình QA theo qa-system/tools/stages.json: đo tiến độ bằng node qa-system/tools/status.js --json, lập và cập nhật kế hoạch OUTPUT/00_plan.md, tra bảng nhận việc để giao đúng chặng cho đúng agent, giữ các cổng CHO_BA, CHO_NGUOI hoặc cổng human, và điều phối việc bảo trì tách khuôn assets/. Dùng mỗi khi QA Leader nhận yêu cầu mới hoặc cập nhật tiến độ.
---

# Điều phối quy trình QA

## Mục đích

Chuẩn hóa quy trình điều phối của QA Leader từ lúc nhận yêu cầu của người dùng, đo tiến độ bằng máy, lập kế hoạch vào `OUTPUT/00_plan.md`, giao đúng chặng cho đúng agent, giữ các cổng chặn đến khi hoàn tất hoặc dừng chờ người.

## Đầu vào và đầu ra

| Loại | File / Lệnh | Lấy gì |
|---|---|---|
| Đầu vào | `node qa-system/tools/status.js --json` | Trạng thái từng chặng (`stages`), danh sách `ready`, `waiting_human`, `skills_without_template` |
| Đầu vào | `qa-system/tools/stages.json` | Bảng chặng chuẩn: mã (`ST01`–`ST27`, `GATE`), tên, agent, skill/tool, file đầu ra, điều kiện `after`, cổng người |
| Đầu vào | `knowledge/_system_map.json` | Đường dẫn agent, skill, công cụ; tên dự án (`project_conventions.project_name`); feature đang test và file tri thức `knowledge/features/<feature>.md` (`features_inventory`) |
| Đầu vào | `node qa-system/tools/gate.js status` | Danh sách câu hỏi BA còn treo khi cổng `GATE` ở trạng thái `CHO_BA` |
| Đầu ra | `OUTPUT/00_plan.md` | Kế hoạch và tiến độ theo khuôn cố định, cập nhật sau mỗi chặng |

## Phản ứng theo trạng thái của `status.js`

| Trạng thái | Nghĩa | QA Leader làm |
|---|---|---|
| `XONG` | Đủ file đầu ra | Không làm lại, trừ khi người dùng bảo làm lại |
| `SAN_SANG` | Chặng trước đã xong, chưa có file đầu ra | Đưa vào mục 2 (`Việc hôm nay`), giao agent theo thứ tự |
| `CHO` | Chặng trước chưa xong | Không giao |
| `CHO_BA` | Cổng BA còn câu chưa trả lời | Dừng, chạy `node qa-system/tools/gate.js status`, liệt kê câu treo và nhắc nhập qua `gate.js answer` |
| `CHO_NGUOI` | File đã có nhưng người chưa kiểm (ví dụ cột `Đã kiểm bằng mắt` còn `KHONG`) | Dừng, nói rõ người dùng cần kiểm gì |
| `THIEU_DAU_VAO` | Thiếu file trong `INPUT/` | Dừng, nói rõ người dùng cần bổ sung file nào |
| `THIEU_SKILL` | Chưa có `SKILL.md` của chặng | Báo người dùng, không tự tạo skill |

## Bảng Nhận việc

| Người dùng nói | QA Leader làm |
|---|---|
| "Làm tiếp", "tiếp tục", "còn gì chưa làm" | Thực hiện Cách làm bước 1 đến 7, chạy các chặng `SAN_SANG` |
| "Tiến độ thế nào", "đang ở đâu" | Chạy `node qa-system/tools/status.js --json`, tóm tắt trong 3 câu (đã xong, sẵn sàng, chờ ai); không giao việc |
| "Lập kế hoạch", "hôm nay làm gì" | Thực hiện Cách làm bước 1 đến 3, dừng sau khi ghi `OUTPUT/00_plan.md` |
| Nói về một việc cụ thể (charter, review giao diện, test case...) | Tìm chặng có skill tương ứng trong `qa-system/tools/stages.json`: `SAN_SANG` thì giao, `CHO` thì nói chặng nào phải xong trước, `XONG` thì hỏi có làm lại không |
| "BA đã trả lời..." | Không tự ghi vào `knowledge/gate_status.json`; nhắc người dùng nhập bằng `node qa-system/tools/gate.js answer`, sau đó chạy lại `status.js` |
| "Đã duyệt..." (điểm dừng của chặng có `human`) | Giao chặng kế tiếp cho agent, kèm nguyên câu của người dùng; agent xử lý phần sửa theo `AGENTS.md` của mình |
| "Đã kiểm xong..." (cổng người kiểm) | Chạy lại `status.js`; chặng hết `CHO_NGUOI` mới đánh dấu xong |
| Gửi file kinh nghiệm / yêu cầu thêm, sửa kỹ năng hoặc tạo agent QA mới | Chuyển sang `skills/skill-governance/SKILL.md`: chạy `skill-audit.js --json`, xuất `OUTPUT/skill_evaluation.md` và dừng chờ người dùng duyệt trước khi sửa `qa-system/` |
| "Đã duyệt..." sau báo cáo `OUTPUT/skill_evaluation.md` | Chuyển sang Giai đoạn 2 của `skills/skill-governance/SKILL.md`, chỉ với các mục được duyệt |
| Nhờ viết ra file tổng hợp kinh nghiệm | Không phải `skill-governance` (skill đó đánh giá file có sẵn); xử lý như dòng dưới |
| Việc không có trong `qa-system/tools/stages.json` | Nói rõ hệ thống chưa có agent hoặc skill cho việc này; không tự tạo |

## Cách làm

1. Đọc câu của người dùng, tra **Bảng Nhận việc**.
2. Chạy `node qa-system/tools/status.js --json`. Không tự mở `OUTPUT/` để đếm.
3. Ghi `OUTPUT/00_plan.md` theo khuôn `assets/00_plan.md`:
   - Mục 1 chép đúng thứ tự và trạng thái từ `status.js`.
   - Mục 2 liệt kê các chặng `SAN_SANG` theo thứ tự trong `qa-system/tools/stages.json`, sau đó đến các việc tách khuôn ra `assets/` (nếu `skills_without_template` không rỗng).
4. Nếu có chặng `CHO_BA` hoặc `CHO_NGUOI` chặn việc người dùng hỏi thì dừng, nói rõ ai cần làm gì.
5. Giao từng việc ở mục 2 theo thứ tự: mở `AGENTS.md` của agent ở cột Agent rồi làm theo skill ở cột Skill, nói rõ mã chặng. Agent làm đúng chặng đó, không tự chọn bước khác; xong đúng 1 chặng thì quay lại QA Leader.
6. Xong 1 chặng: chạy lại `node qa-system/tools/status.js --json`, đánh dấu `[x]` ở mục 2, chép lại mục 1 và ghi kết quả vào mục 4. Có chặng mới thành `SAN_SANG` thì thêm vào cuối mục 2 và giao tiếp, đến khi hết chặng `SAN_SANG` hoặc gặp điểm dừng.
7. Gặp điểm dừng của agent (ví dụ duyệt cột Lọc ở `ST09`, cổng QA của `qa-ui-review` ở `ST14`, duyệt `validation_report.md` ở `ST18`, duyệt `bug_reports.md` ở `ST21` hoặc đọc `messages.md` ở `ST27`) thì dừng, cập nhật `OUTPUT/00_plan.md`, báo người dùng. Chặng có trường `human` trong `qa-system/tools/stages.json` (hiện ở cột Ghi chú của `status.js`) là điểm dừng: chặng đó `XONG` thì dừng chờ người dùng xác nhận, dù chặng sau đã `SAN_SANG`.
8. Agent không chạy được vì thiếu công cụ (ví dụ chưa bật Playwright MCP): không đánh dấu `[x]`, ghi vào mục 3 (`Ai`: người dùng, `Cần làm gì`: bật công cụ nào), mục 4 ghi lý do.

## Việc bảo trì: tách khuôn ra `assets/`

Danh sách `skills_without_template` từ `status.js` là việc bảo trì skill, không phải chặng. Việc này sửa file trong `qa-system/`, nên chỉ đưa vào mục 2 và chờ người dùng đồng ý. Khi người dùng đồng ý:
- Giao cho agent sở hữu skill (theo `qa-system/tools/stages.json`).
- Agent chuyển khối khuôn đầu ra trong `SKILL.md` sang `skills/<tên skill>/assets/<tên file đầu ra .md>`, và trong `SKILL.md` thay bằng câu `"Dùng khuôn assets/<tên file>.md"`. Skill có cả đầu ra `.json` thì chỉ tách khuôn của file `.md` (khuôn `.json` đã ở `qa-system/templates/`).
- Mục 4 ghi `Tách khuôn` ở cột Mã.
- Chạy lại `status.js`; skill hết nằm trong `skills_without_template` thì đánh dấu `[x]`.

## Khuôn đầu ra

Dùng khuôn `assets/00_plan.md`, ghi `OUTPUT/00_plan.md`.
