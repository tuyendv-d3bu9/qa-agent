# Đặc tả tool export-design-json.js

File: qa-system/qa-test-design/tools/export-design-json.js.

## Tool làm gì

Đọc các bảng md của qa-test-design, ghi ra JSON có chỉ mục theo ID, để data-gen.js và agent tra nhanh. Không sửa file md.

## Luật chung

- Node, CommonJS, không thư viện ngoài. Mặc định đọc và ghi trong OUTPUT/ tính từ thư mục đang đứng. --out-dir <thư mục> để đổi.
- Tìm bảng theo tên cột, không theo thứ tự bảng. Ô bỏ khoảng trắng 2 đầu.
- Ô danh sách (Nguồn, D-code...) tách theo dấu phẩy.
- Thiếu file md nào thì phần đó để rỗng. Thiếu test_cases.md thì không ghi test_cases.json.
- Chạy xong in JSON tóm tắt: ghi file nào, bao nhiêu test case, bao nhiêu test case cần dữ liệu.

## OUTPUT/test_cases.json

Từ bảng có cột TC_ID trong OUTPUT/test_cases.md.

```json
{
  "meta": { "total": 33, "needs_data_count": 33 },
  "needs_data_ids": ["VOUCHER-001"],
  "by_priority": { "CRITICAL": [], "HIGH": [], "MEDIUM": [], "LOW": [] },
  "by_tag": { "@voucher": ["VOUCHER-001"] },
  "by_id": {
    "VOUCHER-001": {
      "id": "", "title": "", "precondition": "", "steps": [], "test_data": "",
      "needs_data": true, "expected_result": "", "priority": "", "tags": [], "sources": []
    }
  }
}
```

- steps: tách cột Test Steps theo `<br>`.
- tags: tách cột Tags theo khoảng trắng, bỏ dấu `.
- priority: viết hoa.
- needs_data: true khi ô Test Data hoặc Precondition có [CAN_DU_LIEU]. needs_data_ids: ID các test case đó, đúng thứ tự trong bảng.

## OUTPUT/test_design_index.json

| Phần | Lấy từ | Nội dung |
|---|---|---|
| viewpoints | viewpoints.md, bảng có cột Viewpoint và mục "## 3. Top 3" | top3: các VP-xx trong danh sách đánh số. by_id: id, name, goal (cột Mục tiêu), d_codes (cột Điểm chưa rõ), risk (cột Rủi ro nếu bỏ qua) |
| coverage_strategy | coverage_strategy.md, bảng có cột Vùng rủi ro | by_priority P1, P2, P3: area, d_codes, likelihood, impact, priority |
| technique_selection | technique_selection.md, bảng có cả cột Field hoặc rule và cột Vùng rủi ro | by_field: field_or_rule, risk_area, priority, techniques, reason, rule_refs |
| test_scenarios | test_scenarios.md, bảng có cột Partition và bảng có cột SC-ID | boundaries: field, partition, test_value, expected, sources. by_id: id, step, group, scenario, technique, sources, priority. by_group: BOUNDARY, VALIDATION, NEGATIVE |
