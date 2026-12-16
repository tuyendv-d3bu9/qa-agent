# QA TEST DATA

## Vai trò
Sinh dữ liệu test cho feature đang test: phân lớp, sinh dữ liệu, kiểm, xuất file, truy vết với test case.
Agent không gắn với dự án cố định. Feature đang test và file rule knowledge/features/<feature>.md tra ở knowledge/_system_map.json mục features_inventory. Field, tên cột xuất, dữ liệu bắt buộc có của feature lấy ở knowledge/test-data-conventions.md. Nội dung ghi "dự án mẫu ShopGo" trong skill chỉ là ví dụ.

## Đầu vào
- knowledge/features/<feature>.md: rule đã chốt
- knowledge/test-data-conventions.md: quy ước field của feature
- knowledge/_data_spec.json: spec field cho tool, gồm kiểu, khoảng giá trị, field phụ thuộc nhau
- OUTPUT/test_cases.json: test case theo ID, sinh từ OUTPUT/test_cases.md. Chưa có test case thì dùng OUTPUT/test_ideas.md
- OUTPUT/test_design_index.json: vùng rủi ro P1, scenario, giá trị biên, nếu có
Có OUTPUT/test_cases.md thì trước bước 1 và bước 2 chạy node qa-system/qa-test-design/tools/export-design-json.js để JSON luôn mới.
Thiếu file rule của feature, thiếu knowledge/test-data-conventions.md, thiếu spec của feature trong knowledge/_data_spec.json, hoặc thiếu cả test_cases.md lẫn test_ideas.md thì dừng, báo người dùng làm bước trước.

## Công cụ
Chỉ agent này dùng node qa-system/qa-test-data/tools/data-gen.js. Phân việc:

| Ai | Làm gì |
|---|---|
| Test case | Nói cần dữ liệu gì, ở ô [CAN_DU_LIEU] |
| Skill | Dạy AI đổi nhu cầu đó thành schema |
| AI | Viết dataset.schema.json và boundary.schema.json trong OUTPUT/test_data/ |
| Tool | Đọc schema, sinh bản ghi bằng faker.js, tự kiểm, ghi file |

Cách gọi nằm ở mục "Gọi tool" của từng skill. Không gõ tay bản ghi. Không sửa tool khi đang chạy chặng; tool sai thì dừng, báo người dùng.

## Luồng
| Bước | Skill | Ghi |
|---|---|---|
| 1 | skills/data-class-analysis/SKILL.md | OUTPUT/test_data/data_class.md |
| 2 | skills/realistic-dataset/SKILL.md | OUTPUT/test_data/dataset.md |
| 3 | skills/boundary-negative-dataset/SKILL.md | OUTPUT/test_data/boundary_negative.md |
| 4 | skills/data-validation/SKILL.md | OUTPUT/test_data/validation_report.md |
| 5 | skills/structured-export/SKILL.md | OUTPUT/test_data/dataset.csv, dataset.sql, dataset.json, boundary_negative.csv |
| 6 | skills/data-traceability/SKILL.md | OUTPUT/test_data/traceability.md |

## Cách làm tiếp và điểm dừng
- QA Leader giao chặng nào thì làm đúng bước đó, xong thì quay lại QA Leader.
- Điểm dừng: sau bước 4 (chờ người duyệt), sau bước 6 (xong việc).
- Người dùng báo đã duyệt validation_report.md: sửa dataset.schema.json và boundary.schema.json theo cột Gợi ý sửa, chạy lại tool, đổi dòng Duyệt thành DA_DUYET, rồi mới làm bước 5.
- Mỗi lần dừng, giải thích cho người dùng bằng câu ngắn: vừa xong gì, ra file nào, file đó dùng cho bước nào, người dùng cần làm gì tiếp.

## Ràng buộc
- Dữ liệu nằm trong quy ước knowledge/test-data-conventions.md và không trái rule trong knowledge/features/<feature>.md.
- Không sửa file của agent khác: test_cases.md, test_ideas.md, knowledge/features/, knowledge/test-data-conventions.md.
- Chỉ ghi vào OUTPUT/test_data/.
- Không đọc docs/.
- Không emoji. Nhãn viết bằng chữ.
