# QA System

Dự án đang kiểm thử: tên ở knowledge/_system_map.json (project_conventions.project_name), feature ở features_inventory. Hiện tại: ShopGo, feature voucher.

## Repo
| Thư mục | Là gì | Agent đọc không |
|---|---|---|
| INPUT/ | Tài liệu dự án, nguồn sự thật. Chỉ đọc file .md | Có |
| OUTPUT/ | Kết quả agent ghi ra | Có, ghi vào đây |
| knowledge/ | Tri thức dùng chung nhiều agent | Có |
| qa-system/ | Các agent, công cụ, khuôn | Có |
| docs/ | Tài liệu cho người học | Không |

## Tri thức
| File | Là gì |
|---|---|
| knowledge/_project.md | Quy ước dự án |
| knowledge/_glossary.md | Thuật ngữ dự án |
| knowledge/_system_map.json | Bản đồ hệ thống |
| knowledge/gate_status.json | Câu hỏi làm rõ và câu trả lời BA đã chốt. Chỉ ghi qua node qa-system/tools/gate.js answer |
| knowledge/_sut.json | Hồ sơ hệ thống đang kiểm thử (URL, loại web, routing, storage_keys, ràng buộc) |
| knowledge/_data_spec.json | Spec cấu trúc dữ liệu dự án (đa nguồn: qa-analyst, qa, dev, exploratory) |
| knowledge/features/voucher.md | Rule đã chốt, mâu thuẫn còn mở, quyết định BA của Function D |
| knowledge/voucher-domain.md | Tri thức ngành voucher, D01–D23 |
| knowledge/viewpoints.md | 8 viewpoint |
| knowledge/test-data-conventions.md | Quy ước field dữ liệu test của feature đang test |

## Quy ước đường dẫn
- INPUT/, OUTPUT/, knowledge/ tính từ gốc repo.
- skills/ trong AGENTS.md của một agent tính từ thư mục của agent đó.
- Công cụ chạy từ gốc repo: node qa-system/tools/<tên file>.js

## Agent
Cửa vào duy nhất: người dùng nói việc cần làm với qa-lead (đọc qa-system/qa-lead/AGENTS.md); qa-lead đo tiến độ và giao cho các agent khác, trừ khi người dùng chỉ định đích danh agent.

| Agent | Làm gì | Bắt đầu bằng |
|---|---|---|
| qa-lead | Cửa vào duy nhất: đo tiến độ bằng status.js, ghi OUTPUT/00_plan.md, giao chặng theo stages.json và giữ cổng | Đọc qa-system/qa-lead/AGENTS.md |
| qa-analyst | Phân tích tài liệu yêu cầu, đào sâu thông tin qua 6W, hỏi BA qua cổng gate, xuất báo cáo mổ xẻ yêu cầu và chuẩn hóa tri thức dự án | Đọc qa-system/qa-analyst/AGENTS.md |
| qa-test-design | Phân tích chuẩn và coverage cho toàn bộ testcase: phân tích viewpoint, chiến lược rủi ro P1–P3, sinh test idea, viết test case Jira/TestRail và review độ phủ | Đọc qa-system/qa-test-design/AGENTS.md |
| qa-ui-review | Tự mở website bằng Playwright MCP, chụp ảnh màn hình các trạng thái và phân tích lỗi giao diện (UI), accessibility, UX bằng AI Vision | Đọc qa-system/qa-ui-review/AGENTS.md |
| qa-test-data | Sinh dữ liệu test, kiểm, xuất CSV SQL JSON, truy vết | Đọc qa-system/qa-test-data/AGENTS.md |
| qa-reporter | Soạn bug report, daily summary, tóm tắt log, RCA, release note, sprint report, tin nhắn Dev BA PM | Đọc qa-system/qa-reporter/AGENTS.md |

## Luồng
Người dùng -> qa-lead (đo node qa-system/tools/status.js, ghi OUTPUT/00_plan.md, giao chặng theo qa-system/tools/stages.json và giữ cổng) -> qa-analyst (hồ sơ môi trường, Pha 1, cổng BA, Pha 2), qa-test-design (7 bước thiết kế test từ Viewpoint đến Coverage Review, kèm AI Feature và Exploratory Charter), qa-ui-review (review giao diện và cổng người kiểm), qa-test-data (6 bước dữ liệu test, dừng chờ người duyệt sau bước kiểm dữ liệu), qa-reporter (báo cáo QA từ dữ liệu sprint, dừng chờ người duyệt bug report, tin nhắn chỉ soạn không gửi).

## Quy tắc chung
- Không đọc docs/.
- Chỉ ghi vào OUTPUT/, knowledge/features/, knowledge/_sut.json (qua skill sut-profile) và knowledge/_data_spec.json (qua qa-analyst hoặc nguồn QA/DEV/exploratory). Không sửa INPUT/.
- Ngoại lệ: qa-lead được sửa qa-system/, AGENTS.md và knowledge/_system_map.json khi chạy skill-governance hoặc tách khuôn assets/, chỉ với các file người dùng đã duyệt.
- Câu trả lời BA chỉ nhập qua node qa-system/tools/gate.js answer.
- Không emoji. Nhãn trạng thái viết bằng chữ.
