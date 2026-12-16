# Phần thay trong qa-system/qa-test-data/AGENTS.md

Nguyên văn 2 mục.

```markdown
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
```
