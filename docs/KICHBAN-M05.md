# M05: Prompt từng bước

## Tổng quan

Module 05 thêm agent thứ 6 là qa-reporter. Agent này soạn báo cáo QA từ dữ liệu sprint: bug report, daily summary, tóm tắt log, RCA, release note, sprint report, tin nhắn cho Dev, BA, PM.

Mọi việc đi qua QA Leader. Dựng xong thì nối qa-reporter vào QA Leader, sau đó chỉ cần nói "Làm tiếp".

```
Người dùng
  |
qa-lead           đo tiến độ, giao từng chặng, giữ điểm dừng
  |
qa-analyst        rule đã chốt
  |
qa-test-design    test case, coverage
  |
qa-test-data      dữ liệu test
  |
qa-reporter       bug report, daily, log, RCA, release note, sprint report, tin nhắn
```

## Học tới đâu

| Buổi | Bước | Làm gì | Xong có gì |
|---|---|---|---|
| Buổi 1 (Session 8) | 0 đến 10 | 5.1 Bug Report, Lab 1, 5.2 Daily Summary, Lab 2 | Agent chạy được, có 3 bug report và 2 bản Daily Summary |
| Buổi 2 (Session 9) | 11 đến 17 | 5.3 Release Note và RCA, 5.4 Communication, 5.5 Sprint Report, 5.6 Log, Lab 3 | Đủ 7 báo cáo, hệ thống reporting hoàn chỉnh |

Học buổi 2 thì đi thẳng tới phần C.

## Pipeline

### Để chạy được qa-reporter, cần có gì

| File | Ai làm ra | Cần để làm gì |
|---|---|---|
| INPUT/sprint/bug_descriptions.md | Tester, dev (chép ở bước 1) | Mô tả bug thô và nguyên nhân dev ghi |
| INPUT/sprint/sprint_data.json | QA Lead (chép ở bước 1) | Số liệu sprint, bug, blocker, release, tình huống cần báo |
| INPUT/sprint/test_log.txt | Playwright (chép ở bước 1) | Log chạy test tự động |
| knowledge/features/<feature>.md | qa-analyst | Rule đã chốt, để viết Expected Result. Đường dẫn tra ở knowledge/_system_map.json mục features_inventory |
| OUTPUT/coverage_review.md | qa-test-design | Chỗ test còn thiếu, cho Sprint Report. Không có thì bỏ qua |

### Từng chặng làm gì

| Chặng | Ai làm | Xong có gì | Là nguyên liệu cho |
|---|---|---|---|
| ST21 Bug report | Agent | bug_reports.md | RCA, Release Note, Communication |
| Duyệt | Người | Bug report đã duyệt | Các chặng sau |
| ST22 Daily Summary | Agent | daily_summary_dev.md, daily_summary_pm.md | Dev Team, PM |
| ST23 Tóm tắt log | Agent | log_summary.md | Sprint Report |
| ST24 RCA | Agent | rca.md | Sprint Report |
| ST25 Release Note | Agent | release_note.md | Communication |
| ST26 Sprint QA Report | Agent | sprint_report.md | PM quyết release, Communication |
| ST27 Tin nhắn | Agent | messages.md | Người tự gửi |

Tất cả nằm trong OUTPUT/reports/.

### Các điểm dừng

| Dừng ở đâu | Vì sao | Người dùng làm gì |
|---|---|---|
| Thiếu file INPUT/sprint/ | Chưa chép dữ liệu sprint | Chạy lại bước 1 |
| Sau ST21 | Người kiểm bug report, điền chỗ [CAN_BO_SUNG] | Đọc bug_reports.md, duyệt |
| Sau ST27 | Tin nhắn chỉ là bản soạn | Đọc messages.md, tự gửi. Agent không gửi |

Mỗi lần dừng, agent tự giải thích: vừa xong gì, ra file nào, file đó dùng cho bước nào, người dùng cần làm gì tiếp.

# BUỔI 1: Bug Report và Daily Summary

## 0. Chuẩn bị

```
git pull
node qa-system/tools/check-m04.js
node qa-system/tools/status.js
```

Đúng khi thấy: 15/15 PASS, ST01 đến ST20 là XONG.

## A. Dựng agent

Nguyên liệu thô nằm ở docs/courses/m05/.

Agent và 7 skill không gắn với dự án nào. Dữ liệu riêng của sprint nằm ở INPUT/sprint/. Đổi dự án thì chỉ thay các file này.

### 1. Chép dữ liệu sprint
Dữ liệu sprint là sự thật cố định, cả lớp dùng chung để kết quả so được với nhau.

```
mkdir -p INPUT/sprint && cp docs/courses/m05/sprint/* INPUT/sprint/
```

Đúng khi thấy: INPUT/sprint/ có bug_descriptions.md, sprint_data.json, test_log.txt.

Dữ liệu dự án mẫu ShopGo: Sprint 12, team 4 người, 2 tuần. 12 bug: 6 CRITICAL, 4 MAJOR, 2 MINOR. Pass rate 78% (156/200). 3 blocker. 3 bug chưa fix khi release, nặng nhất là CRITICAL ở Function D.

### 2. Skill bug report và daily summary
Dạy agent 2 việc của buổi này: viết bug report đủ 8 field, viết Daily Summary 2 bản.

```
Tạo 2 skill trong qa-system/qa-reporter/skills/ từ docs/courses/m05/. Mỗi skill làm giống nhau:
- SKILL.md: frontmatter đúng như bảng dưới, rồi tiêu đề # giữ như file thô, rồi chép nguyên văn các mục còn lại.
- Mục "Khuôn đầu ra": giữ dòng tiêu đề ##, thân mục thay bằng 1 dòng: Dùng khuôn assets/<file khuôn>. Khối khuôn chép vào assets/<file khuôn>, bỏ dấu ``` bao ngoài.
- Bỏ mục "Dùng cho phần sau".

| Thư mục skill | File thô | File khuôn | description |
|---|---|---|---|
| bug-report | bug-report.md | bug_reports.md | Biến mô tả bug thô thành bug report 8 field, chấm Severity, đề xuất Priority. Dùng ở qa-reporter bước 1, ghi OUTPUT/reports/bug_reports.md. |
| daily-summary | daily-summary.md | daily_summary.md | Viết Daily QA Summary 4 mục, 2 bản cho Dev và PM. Dùng ở qa-reporter bước 2, ghi OUTPUT/reports/daily_summary_dev.md và daily_summary_pm.md. |

name trùng tên thư mục.
Không làm gì khác.
```

### 3. AGENTS.md của qa-reporter
Nói cho agent biết nó là ai, cần file gì, làm theo thứ tự nào, dừng ở đâu.

```
Tạo qa-system/qa-reporter/AGENTS.md với nội dung đúng như sau:

# QA REPORTER

## Vai trò
Soạn báo cáo QA từ dữ liệu sprint: bug report, daily summary, tóm tắt log, RCA, release note, sprint report, tin nhắn cho Dev, BA, PM.
Agent không gắn với dự án cố định. Tên dự án lấy ở knowledge/_system_map.json mục project_conventions.project_name. Feature đang test và file rule knowledge/features/<feature>.md tra ở mục features_inventory. Nội dung ghi "ShopGo" trong skill chỉ là ví dụ.

## Đầu vào
- INPUT/sprint/bug_descriptions.md: mô tả bug thô, nguyên nhân dev ghi
- INPUT/sprint/sprint_data.json: số liệu sprint, bug, blocker, release, tình huống cần báo
- INPUT/sprint/test_log.txt: log chạy test
- knowledge/features/<feature>.md: rule đã chốt
- OUTPUT/coverage_review.md: chỗ test còn thiếu, nếu có
Thiếu file mà chặng đang làm cần ở INPUT/sprint/ thì dừng, báo người dùng chép dữ liệu sprint.

## Luồng
| Bước | Skill | Ghi |
|---|---|---|
| 1 | skills/bug-report/SKILL.md | OUTPUT/reports/bug_reports.md |
| 2 | skills/daily-summary/SKILL.md | OUTPUT/reports/daily_summary_dev.md, daily_summary_pm.md |

## Cách làm tiếp và điểm dừng
- QA Leader giao chặng nào thì làm đúng bước đó, xong thì quay lại QA Leader.
- Điểm dừng: sau bước 1 (chờ người duyệt bug_reports.md và điền chỗ [CAN_BO_SUNG]), sau bước tin nhắn (chỉ soạn, không tự gửi).
- Người dùng báo đã duyệt: sửa theo góp ý của người dùng, giữ [CAN_BO_SUNG] ở chỗ vẫn chưa có thông tin, rồi làm tiếp.
- Mỗi lần dừng, giải thích cho người dùng bằng câu ngắn: vừa xong gì, ra file nào, file đó dùng cho bước nào, người dùng cần làm gì tiếp.

## Ràng buộc
- Số liệu lấy đúng từ đầu vào, không làm tròn khác đi, không tự đoán.
- Không bịa nguyên nhân kỹ thuật. Chưa có thì ghi [CAN_BO_SUNG].
- Chỉ ghi vào OUTPUT/reports/.
- Không sửa file của agent khác, không sửa INPUT/ và knowledge/.
- Không đọc docs/.
- Không emoji. Nhãn viết bằng chữ: CRITICAL, MAJOR, MINOR, P1, P2, P3.
```

### 4. Cập nhật AGENTS.md gốc
Báo cho repo biết có thêm agent thứ 6.

```
Chỉ sửa AGENTS.md ở gốc repo:
1. Bảng Agent thêm dòng:
| qa-reporter | Soạn bug report, daily summary, tóm tắt log, RCA, release note, sprint report, tin nhắn Dev BA PM | Đọc qa-system/qa-reporter/AGENTS.md |
2. Mục Luồng thêm vào cuối danh sách agent được qa-lead giao: qa-reporter (báo cáo QA từ dữ liệu sprint, dừng chờ người duyệt bug report, tin nhắn chỉ soạn không gửi).
Không sửa gì khác.
```

### 5. Nối vào QA Leader
QA Leader chỉ giao chặng có trong stages.json. Thêm chặng thì QA Leader mới thấy qa-reporter.

```
Nối qa-reporter vào QA Leader. Chỉ sửa 4 file:

1. qa-system/tools/stages.json: thêm 2 chặng vào cuối mảng stages, agent là qa-reporter:

| id | name | skill | outputs | needs_input | after |
|---|---|---|---|---|---|
| ST21 | Báo cáo 1: Bug report | bug-report | OUTPUT/reports/bug_reports.md | INPUT/sprint/bug_descriptions.md | ST04 |
| ST22 | Báo cáo 2: Daily Summary | daily-summary | OUTPUT/reports/daily_summary_dev.md, OUTPUT/reports/daily_summary_pm.md | INPUT/sprint/sprint_data.json | ST21 |

ST21 thêm "human": "Người duyệt bug_reports.md trước khi sang chặng sau".

2. qa-system/qa-lead/AGENTS.md:
- Bảng "Agent được giao" thêm dòng qa-reporter, mở file qa-system/qa-reporter/AGENTS.md.
- Chỗ ghi ST01–ST20 đổi thành ST01–ST22.

3. qa-system/qa-lead/skills/qa-orchestration/SKILL.md:
- Chỗ ghi ST01–ST20 đổi thành ST01–ST22.
- Cách làm bước 7: thêm ví dụ điểm dừng "duyệt bug_reports.md ở ST21".

4. knowledge/_system_map.json:
- Chuyển qa_reporter từ du_kien.specialized_agents lên specialized_agents, path là qa-system/qa-reporter/AGENTS.md, giữ skills_path, thêm skills gồm bug-report, daily-summary, role đổi thành: Soạn báo cáo QA từ dữ liệu sprint.
- Xóa 2 khóa generate_bug_report và generate_daily_summary trong du_kien.routing_table.

Không sửa status.js. Không làm gì khác.
```

### 6. Kiểm sau khi dựng

```
node qa-system/tools/check-m05.js --buoi-1 --truoc-khi-chay
node qa-system/tools/status.js
```

Đúng khi thấy: 9/9 PASS. ST21 là SAN_SANG, ST22 là CHO, dòng "Khuon chua tach ra assets/" là "khong co". FAIL thì đưa nguyên dòng FAIL cho agent sửa.

## B. Chạy

### 7. Làm tiếp (Lab 1)
QA Leader giao ST21 cho qa-reporter, rồi dừng chờ duyệt.

```
Đọc AGENTS.md. Làm tiếp.
```

QA Leader chạy status.js, ghi OUTPUT/00_plan.md, giao ST21. Sau ST21 thì dừng và báo: cần người duyệt OUTPUT/reports/bug_reports.md.

### 8. Chỉnh skill (Lab 1 bước 3)
Đọc bug_reports.md. Expected Result nào chung chung, không có số, không có nguồn rule thì chỉnh skill rồi chạy lại.

```
Sửa qa-system/qa-reporter/skills/bug-report/SKILL.md, chỉ mục Cách làm: Expected Result luôn có giá trị cụ thể (số tiền, trạng thái, thông báo) và mã rule nguồn trong knowledge/features/<feature>.md. Không có rule thì ghi [CAN_BO_SUNG].
Không sửa gì khác. Sau đó làm lại ST21.
```

### 9. Duyệt (Lab 2)
Cả lớp dùng cùng 1 câu để kết quả giống nhau.

```
Đã duyệt OUTPUT/reports/bug_reports.md. Làm tiếp.
```

QA Leader giao ST22. qa-reporter viết 2 bản Daily Summary. So sánh 2 bản:

| Kiểm | Bản Dev | Bản PM |
|---|---|---|
| Dòng đầu | [ACTION NEEDED] | [ACTION NEEDED] |
| Mức chi tiết | Bug ID, module, bước lỗi | Con số tổng, ảnh hưởng tới release |
| Từ ngữ | Kỹ thuật được | Không từ kỹ thuật |
| Next Action | Fix bug nào trước | PM cần quyết gì |

Hai bản chỉ khác tiêu đề là sai.

### 10. Kiểm

```
node qa-system/tools/check-m05.js --buoi-1
node qa-system/tools/status.js
```

| # | Đúng khi |
|---|---|
| 0 | check-m05.js --buoi-1 11/11 PASS |
| 1 | status.js: ST21 và ST22 là XONG |
| 2 | bug_reports.md có 3 bug, mỗi bug đủ 8 field và dòng Lý do Severity, Priority |
| 3 | BUG-01 Expected Result là 40.000đ theo R21 (20% của 199.000đ là 39.800đ, làm tròn số học hàng nghìn) |
| 4 | Chỗ thiếu ghi [CAN_BO_SUNG]: BUG-02 thiếu phiên bản, BUG-03 thiếu môi trường đầy đủ |
| 5 | Sau ST21 QA Leader đã dừng, không tự sang ST22 |
| 6 | 2 bản Daily Summary có [ACTION NEEDED] ở dòng đầu vì có 3 blocker, mỗi bản dưới 200 từ |

Nội dung câu chữ mỗi máy được phép khác nhau. Số liệu phải giống nhau.

# BUỔI 2: Hệ thống reporting

## C. Dựng thêm 5 skill

### 11. Chuẩn bị

```
git pull
node qa-system/tools/status.js
```

Đúng khi thấy: ST21 và ST22 là XONG, INPUT/sprint/ có đủ 3 file. Thiếu thì chạy lại bước 1.

### 12. Skill log, RCA, release note, sprint report, tin nhắn
Dạy agent 5 việc còn lại.

```
Tạo 5 skill trong qa-system/qa-reporter/skills/ từ docs/courses/m05/, làm giống bước 2:

| Thư mục skill | File thô | File khuôn | description |
|---|---|---|---|
| log-summary | log-summary.md | log_summary.md | Tóm tắt log test gồm tổng số, test failed, pattern, recommendation. Dùng ở qa-reporter bước 3, ghi OUTPUT/reports/log_summary.md. |
| rca | rca.md | rca.md | Phân tích nguyên nhân gốc bug CRITICAL bằng 5 Whys, có Action Items. Dùng ở qa-reporter bước 4, ghi OUTPUT/reports/rca.md. |
| release-note | release-note.md | release_note.md | Viết Release Note cho người không làm kỹ thuật, Known Issues có Workaround. Dùng ở qa-reporter bước 5, ghi OUTPUT/reports/release_note.md. |
| sprint-report | sprint-report.md | sprint_report.md | Tổng kết sprint gồm Metrics, Trend, Risk, Recommendation cụ thể, Appendix. Dùng ở qa-reporter bước 6, ghi OUTPUT/reports/sprint_report.md. |
| communication | communication.md | messages.md | Soạn tin báo Dev, BA, PM đúng người, đúng kênh, không tự gửi. Dùng ở qa-reporter bước 7, ghi OUTPUT/reports/messages.md. |

Không làm gì khác.
```

### 13. Nối 5 skill vào hệ thống

```
Nối 5 skill mới. Chỉ sửa 5 file:

1. qa-system/qa-reporter/AGENTS.md, bảng Luồng thêm 5 dòng:
| 3 | skills/log-summary/SKILL.md | OUTPUT/reports/log_summary.md |
| 4 | skills/rca/SKILL.md | OUTPUT/reports/rca.md |
| 5 | skills/release-note/SKILL.md | OUTPUT/reports/release_note.md |
| 6 | skills/sprint-report/SKILL.md | OUTPUT/reports/sprint_report.md |
| 7 | skills/communication/SKILL.md | OUTPUT/reports/messages.md |

2. qa-system/tools/stages.json: thêm 5 chặng vào cuối mảng stages, agent là qa-reporter:

| id | name | skill | outputs | needs_input | after |
|---|---|---|---|---|---|
| ST23 | Báo cáo 3: Tóm tắt log | log-summary | OUTPUT/reports/log_summary.md | INPUT/sprint/test_log.txt | (trống) |
| ST24 | Báo cáo 4: RCA | rca | OUTPUT/reports/rca.md | INPUT/sprint/bug_descriptions.md | ST21 |
| ST25 | Báo cáo 5: Release Note | release-note | OUTPUT/reports/release_note.md | INPUT/sprint/sprint_data.json | ST21 |
| ST26 | Báo cáo 6: Sprint QA Report | sprint-report | OUTPUT/reports/sprint_report.md | INPUT/sprint/sprint_data.json | ST23, ST24 |
| ST27 | Báo cáo 7: Tin nhắn Dev BA PM | communication | OUTPUT/reports/messages.md | INPUT/sprint/sprint_data.json | ST25, ST26 |

ST27 thêm "human": "Người đọc messages.md, tự gửi. Agent không gửi".

3. qa-system/qa-lead/AGENTS.md: chỗ ghi ST01–ST22 đổi thành ST01–ST27.

4. qa-system/qa-lead/skills/qa-orchestration/SKILL.md: chỗ ghi ST01–ST22 đổi thành ST01–ST27.

5. knowledge/_system_map.json: specialized_agents.qa_reporter.skills thêm log-summary, rca, release-note, sprint-report, communication.

Không sửa status.js. Không làm gì khác.
```

### 14. Kiểm sau khi dựng

```
node qa-system/tools/check-m05.js --truoc-khi-chay
node qa-system/tools/status.js
```

Đúng khi thấy: 9/9 PASS. ST23, ST24, ST25 là SAN_SANG, ST26 và ST27 là CHO, dòng "Khuon chua tach ra assets/" là "khong co".

## D. Chạy (Lab 3)

### 15. Làm tiếp

```
Đọc AGENTS.md. Làm tiếp.
```

QA Leader giao lần lượt ST23 đến ST27, rồi dừng và báo: messages.md là bản soạn, người dùng tự gửi.

### 16. Đọc tin nhắn
Đọc messages.md. Tin nào sai người nhận, thiếu việc cần làm, hoặc số liệu lẫn giữa các tình huống thì bảo agent sửa. Không gửi thật trong buổi học.

### 17. Kiểm
Chỉ chạy khi ST27 đã xong.

```
node qa-system/tools/check-m05.js
node qa-system/tools/status.js
```

| # | Đúng khi |
|---|---|
| 0 | check-m05.js 16/16 PASS |
| 1 | status.js: ST21 đến ST27 là XONG |
| 2 | log_summary.md: 24 test, 17 passed, 6 failed, 1 skipped; Pattern 5/6 thuộc Function D; dưới 300 từ |
| 3 | rca.md có mục BUG-01, các lần Why lấy từ nguyên nhân dev trong bug_descriptions.md; Action Items có người và hạn, hoặc [CAN_BO_SUNG] |
| 4 | release_note.md không còn từ kỹ thuật; 3 Known Issues (BUG-07, BUG-02, BUG-03) đều có Workaround |
| 5 | sprint_report.md: pass rate 78% (156/200); Trend so với Sprint 11 (75%, 135/180); rủi ro đầu tiên là BUG-07 CRITICAL Open; Recommendation ghi việc, ở đâu, trước khi nào |
| 6 | messages.md có 3 tin theo communication_cases, số liệu đúng từng tình huống, agent không tự gửi |

| Mọi máy phải giống nhau | Được phép khác nhau |
|---|---|
| Số liệu, trạng thái status.js | Câu chữ, cách diễn đạt |
| Khuôn báo cáo, nhãn CRITICAL MAJOR MINOR P1 P2 P3 | Thứ tự ý trong từng mục |

### Lỗi hay gặp

| Thấy | Làm gì |
|---|---|
| Số liệu khác sprint_data.json | Bảo agent: "Số liệu lấy đúng từ INPUT/sprint/sprint_data.json, tính lại" |
| RCA tự bịa nguyên nhân kỹ thuật | Bảo agent: "Nguyên nhân lấy từ bug_descriptions.md, chưa có thì ghi [CAN_BO_SUNG]" |
| status.js báo THIEU_DAU_VAO | Chạy lại bước 1 |
| Release Note còn từ kỹ thuật | Bảo agent: "Đọc lại mục Quy tắc vàng, viết theo việc người dùng thấy" |
| Tin nhắn lấy số của tình huống khác | Bảo agent: "Mỗi tin chỉ dùng số của đúng tình huống đó" |

## Assignment 5

| Nộp | Điểm |
|---|---|
| 3 bug report (1 CRITICAL, 1 MAJOR, 1 MINOR) | 25 |
| Sprint QA Report: metrics, trend, risk, recommendation cụ thể | 25 |
| Release Note cho người không kỹ thuật và Daily Summary 2 bản (Dev, PM) | 20 |
| Prompt Workflow Document mô tả toàn bộ agent, demo 10 phút | 30 |
| Tổng | 100 |
