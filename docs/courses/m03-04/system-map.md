# Nâng cấp bản đồ hệ thống

## Mục đích

knowledge/_system_map.json là bản đồ để agent tra đường dẫn: agent nào ở đâu, skill nào ở đâu, công cụ nào chạy thế nào. QA Leader tra bản đồ này thay vì đi dò từng thư mục.

Bản đồ hiện tại chép từ khuôn của khung đầy đủ. Nhiều đường dẫn chưa có trong repo: qa-system/qa-lead/AGENT.md, qa-system/core/QA_STANDARD.md, npm run status, qa-reporter, qa-automation... Agent tra theo bản đồ sẽ mở file không tồn tại.

Nâng cấp là làm cho bản đồ đúng với repo thật, nhưng **không xóa** thiết kế đích. Những gì chưa có thì chuyển sang mục dự kiến để sau này làm tiếp.

## Đầu vào, đầu ra

| | File | Lấy gì |
|---|---|---|
| Đầu vào | knowledge/_system_map.json | Bản đồ hiện tại |
| Đầu vào | qa-system/ | Agent, skill, công cụ đang có thật |
| Đầu vào | qa-system/tools/stages.json | Danh sách chặng |
| Đầu ra | knowledge/_system_map.json | Bản đồ đã nâng cấp |

## Cấu trúc sau nâng cấp

| Mục | Ghi gì | Quy tắc |
|---|---|---|
| system_name, version, last_updated, ssot_policy, project_conventions | Giữ như cũ | version tăng lên 2.1.0, last_updated là ngày nâng cấp. Đường dẫn trong project_conventions cũng phải có thật: template_file sửa thành qa-system/templates/knowledge/_template.md |
| routing_table | Chỉ các đường dẫn và lệnh đang có thật | Mỗi đường dẫn phải tồn tại. Lệnh node qa-system/tools/<tên>.js thì file .js phải tồn tại. Lệnh npm run <tên> thì package.json phải có script đó (hiện có: convert, gate:init, gate:check, gate:status) |
| specialized_agents | Các agent đang có, kể cả qa_lead | path trỏ tới AGENTS.md thật, skills là danh sách tên thư mục skill đang có |
| du_kien | Mọi mục cũ chưa có thật, chia 2 nhóm: du_kien.routing_table và du_kien.specialized_agents | Chép nguyên tên và giá trị cũ, không xóa. Khóa nào ở routing_table đổi sang giá trị mới thì giá trị cũ chép vào du_kien.routing_table, cùng tên khóa |
| features_inventory | Giữ như cũ | |

routing_table tối thiểu có:

| Khóa | Giá trị |
|---|---|
| master_constitution | AGENTS.md |
| orchestrator_agent | qa-system/qa-lead/AGENTS.md |
| stages_table | qa-system/tools/stages.json |
| tasks_progress_command | node qa-system/tools/status.js |
| ask_gate_command | node qa-system/tools/gate.js check |
| convert_docx_command | npm run convert |
| view_project_rules | knowledge/_project.md |
| view_glossary_terms | knowledge/_glossary.md |
| sut_profile | knowledge/_sut.json |

Mỗi agent trong specialized_agents có dạng:

```json
"qa_ui_review": {
  "path": "qa-system/qa-ui-review/AGENTS.md",
  "skills_path": "qa-system/qa-ui-review/skills/",
  "skills": ["screenshot-analysis"],
  "role": "<1 câu, lấy từ bảng Agent trong AGENTS.md gốc>"
}
```

qa_lead không có skill riêng: ghi "skills": [], bỏ skills_path. Skill system-upgrade-governance của khung đích để trong du_kien.

## Cách làm

1. Liệt kê agent đang có: thư mục qa-system/qa-* có AGENTS.md.
2. Mỗi agent liệt kê skill: thư mục con trong skills/ có SKILL.md.
3. Với từng mục trong routing_table và specialized_agents cũ: có thật thì giữ (sửa đường dẫn AGENT.md thành AGENTS.md nếu cần), chưa có thì chuyển sang du_kien. role lấy từ bảng Agent trong AGENTS.md gốc.
   Mục cũ trỏ chỗ chưa có nhưng thứ đó đã có ở chỗ khác thì trỏ lại cho đúng, giá trị cũ chép vào du_kien. Ví dụ exploratory_charter cũ trỏ qa-automation, nay sửa thành qa-system/qa-test-design/skills/exploratory-charter/SKILL.md.
4. Thêm các khóa còn thiếu trong bảng tối thiểu ở trên.
5. Kiểm: mọi đường dẫn trong routing_table và specialized_agents đều mở được.

## Quy tắc

- Không xóa mục nào của thiết kế đích. Chưa có thì chuyển sang du_kien.
- Không bịa đường dẫn. Chỉ ghi cái đang có thật.
- Giữ JSON hợp lệ.

## Lỗi hay gặp

| Lỗi | Sửa |
|---|---|
| Xóa hết mục chưa có | Chuyển sang du_kien |
| Giữ qa-system/qa-lead/AGENT.md | Repo dùng AGENTS.md |
| Ghi npm run status | package.json chưa có script status, dùng node qa-system/tools/status.js |
| Chuyển npm run convert sang du_kien | package.json có script convert, giữ ở routing_table |
| Thiếu qa_ui_review, qa_lead trong specialized_agents | Agent nào có AGENTS.md thì phải có mặt |

## Dùng cho phần sau

- QA Leader tra đường dẫn ở đây. Thêm agent mới thì thêm vào specialized_agents và chuyển mục tương ứng ra khỏi du_kien.
