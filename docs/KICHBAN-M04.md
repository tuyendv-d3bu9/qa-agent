# M04: Prompt từng bước

## Tổng quan

Module 04 thêm agent thứ 5 là qa-test-data. Agent này sinh dữ liệu test cho các test case mà qa-test-design còn để trống ô Test Data.

Mọi việc đi qua QA Leader: dựng xong thì nối qa-test-data vào QA Leader, sau đó chỉ cần nói "Làm tiếp".

```
Người dùng
  |
qa-lead           đo tiến độ, giao từng chặng, giữ điểm dừng
  |
qa-analyst        rule đã chốt
  |
qa-test-design    viewpoint, test idea, test case, chỗ thiếu dữ liệu ghi [CAN_DU_LIEU]
  |
qa-test-data      phân lớp, sinh dữ liệu, kiểm, người duyệt, xuất file, truy vết
```

## Pipeline

### Để chạy được qa-test-data, cần có gì

| File | Ai làm ra | Cần để làm gì |
|---|---|---|
| knowledge/features/<feature>.md | qa-analyst | Rule đã chốt. Dữ liệu không được trái rule này. Đường dẫn tra ở knowledge/_system_map.json mục features_inventory (dự án mẫu: knowledge/features/voucher.md) |
| OUTPUT/test_cases.md | qa-test-design | Biết test case nào đang thiếu dữ liệu |
| OUTPUT/test_ideas.md | qa-test-design | Dùng thay khi chưa có test_cases.md |
| OUTPUT/test_scenarios.md | qa-test-design (Module 3) | Giá trị biên đã tính. Không có thì bỏ qua |
| knowledge/test-data-conventions.md | Tạo ở bước 1 dưới đây | Quy ước field của feature: tên field, tên cột xuất, kiểu, khoảng giá trị, dữ liệu bắt buộc có |

### Từng chặng làm gì

| Chặng | Ai làm | Xong có gì | Là nguyên liệu cho |
|---|---|---|---|
| Phân lớp dữ liệu | Agent | data_class.md | Sinh dữ liệu thực tế, sinh dữ liệu biên |
| Dữ liệu thực tế | Agent | dataset.md | Kiểm dữ liệu |
| Dữ liệu biên và sai | Agent | boundary_negative.md | Kiểm dữ liệu |
| Kiểm dữ liệu | Agent | validation_report.md | Người duyệt |
| Duyệt | Người | Dữ liệu đã sửa xong | Xuất file |
| Xuất file | Agent | dataset.csv, .sql, .json, boundary_negative.csv | Database test, Postman, Module 6 |
| Truy vết | Agent | traceability.md | Module 5, Module 6 |

Tất cả nằm trong OUTPUT/test_data/.

### Các điểm dừng

| Dừng ở đâu | Vì sao | Người dùng làm gì |
|---|---|---|
| Thiếu file đầu vào | Chưa chạy xong agent trước | Quay lại chạy qa-analyst hoặc qa-test-design |
| Sau kiểm dữ liệu | Người quyết định sửa lỗi nào | Đọc validation_report.md, duyệt |
| Sau truy vết | Xong việc | Đọc file dữ liệu và bảng truy vết |

Mỗi lần dừng, agent tự giải thích: vừa xong gì, ra file nào, file đó dùng cho bước nào, người dùng cần làm gì tiếp.

## 0. Chuẩn bị

```
git pull
node qa-system/tools/check-m02.js
node qa-system/tools/check-m03-04.js
node qa-system/tools/status.js
```

Đúng khi thấy: 12/12 PASS, 14/14 PASS, ST01 đến ST14 là XONG. OUTPUT/test_cases.md có ô Test Data ghi [CAN_DU_LIEU].

## A. Dựng agent

Nguyên liệu thô nằm ở docs/courses/m04/.

Agent và 6 skill không gắn với dự án nào. Mọi thứ riêng của dự án đang test (field, tên cột xuất, khoảng giá trị, dữ liệu bắt buộc có) nằm ở 1 file tri thức: knowledge/test-data-conventions.md. Đổi dự án thì chỉ viết lại file này.

### 1. Quy ước dữ liệu test
Quy ước field của feature đang test. Để ở 1 chỗ, sửa 1 lần. Khóa học dùng quy ước của dự án mẫu ShopGo, feature voucher.

```
Tạo knowledge/test-data-conventions.md: chép nguyên văn toàn bộ docs/courses/m04/test-data-conventions.md.
Không làm gì khác.
```

### 2. Skill phân lớp, dữ liệu thực tế, dữ liệu biên
Dạy agent 3 việc đầu: phân 5 lớp cho từng field, sinh dữ liệu giống thật, sinh dữ liệu biên có mục đích.

```
Tạo 3 skill trong qa-system/qa-test-data/skills/ từ docs/courses/m04/. Mỗi skill làm giống nhau:
- SKILL.md: frontmatter đúng như bảng dưới, rồi tiêu đề # giữ như file thô, rồi chép nguyên văn các mục còn lại.
- Mục "Khuôn đầu ra": giữ dòng tiêu đề ##, thân mục thay bằng 1 dòng: Dùng khuôn assets/<file khuôn>. Khối khuôn chép vào assets/<file khuôn>, bỏ dấu ``` bao ngoài.
- Bỏ mục "Dùng cho phần sau".

| Thư mục skill | File thô | File khuôn | description |
|---|---|---|---|
| data-class-analysis | data-class-analysis.md | data_class.md | Phân 5 lớp dữ liệu cho từng field theo quy ước dữ liệu test. Dùng ở qa-test-data bước 1, ghi OUTPUT/test_data/data_class.md. |
| realistic-dataset | realistic-dataset.md | dataset.md | Sinh dataset sát nghiệp vụ từ lớp VALID. Dùng ở qa-test-data bước 2, ghi OUTPUT/test_data/dataset.md. |
| boundary-negative-dataset | boundary-negative-dataset.md | boundary_negative.md | Sinh dataset biên và sai, mỗi bản ghi có Test Purpose. Dùng ở qa-test-data bước 3, ghi OUTPUT/test_data/boundary_negative.md. |

name trùng tên thư mục.
Không làm gì khác.
```

### 3. Skill kiểm, xuất file, truy vết
Dạy agent 3 việc sau: kiểm dữ liệu rồi dừng chờ duyệt, xuất CSV SQL JSON, nối test case với bản ghi.

```
Tạo 3 skill trong qa-system/qa-test-data/skills/ từ docs/courses/m04/, làm giống bước trước:

| Thư mục skill | File thô | File khuôn | description |
|---|---|---|---|
| data-validation | data-validation.md | validation_report.md | Kiểm dataset thực tế theo FACT, kiểm dataset biên theo mục đích, ghi OUTPUT/test_data/validation_report.md rồi dừng chờ người duyệt. Dùng ở qa-test-data bước 4. |
| structured-export | structured-export.md | export-format.md | Xuất dữ liệu đã duyệt ra CSV, SQL, JSON. Dùng ở qa-test-data bước 5, ghi vào OUTPUT/test_data/. |
| data-traceability | data-traceability.md | traceability.md | Nối test case với bản ghi dữ liệu, không sửa test_cases.md. Dùng ở qa-test-data bước 6, ghi OUTPUT/test_data/traceability.md. |

Không làm gì khác.
```

### 4. AGENTS.md của qa-test-data
Nói cho agent biết nó là ai, cần file gì, làm theo thứ tự nào, dừng ở đâu.

```
Tạo qa-system/qa-test-data/AGENTS.md với nội dung đúng như sau:

# QA TEST DATA

## Vai trò
Sinh dữ liệu test cho feature đang test: phân lớp, sinh dữ liệu, kiểm, xuất file, truy vết với test case.
Agent không gắn với dự án cố định. Feature đang test và file rule knowledge/features/<feature>.md tra ở knowledge/_system_map.json mục features_inventory. Field, tên cột xuất, dữ liệu bắt buộc có của feature lấy ở knowledge/test-data-conventions.md. Nội dung ghi "dự án mẫu ShopGo" trong skill chỉ là ví dụ.

## Đầu vào
- knowledge/features/<feature>.md: rule đã chốt
- knowledge/test-data-conventions.md: quy ước field của feature
- OUTPUT/test_cases.md: test case có ô Test Data ghi [CAN_DU_LIEU]. Chưa có thì dùng OUTPUT/test_ideas.md
- OUTPUT/test_scenarios.md: giá trị biên, nếu có
Thiếu file rule của feature, thiếu knowledge/test-data-conventions.md, hoặc thiếu cả test_cases.md lẫn test_ideas.md thì dừng, báo người dùng làm bước trước.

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
- Người dùng báo đã duyệt validation_report.md: sửa dataset.md và boundary_negative.md theo cột Gợi ý sửa, đổi dòng Duyệt thành DA_DUYET, rồi mới làm bước 5.
- Mỗi lần dừng, giải thích cho người dùng bằng câu ngắn: vừa xong gì, ra file nào, file đó dùng cho bước nào, người dùng cần làm gì tiếp.

## Ràng buộc
- Dữ liệu nằm trong quy ước knowledge/test-data-conventions.md và không trái rule trong knowledge/features/<feature>.md.
- Không sửa file của agent khác: test_cases.md, test_ideas.md, knowledge/features/, knowledge/test-data-conventions.md.
- Chỉ ghi vào OUTPUT/test_data/.
- Không đọc docs/.
- Không emoji. Nhãn viết bằng chữ.
```

### 5. Cập nhật AGENTS.md gốc
Báo cho repo biết có thêm agent thứ 5.

```
Chỉ sửa AGENTS.md ở gốc repo:
1. Bảng Agent thêm dòng:
| qa-test-data | Sinh dữ liệu test, kiểm, xuất CSV SQL JSON, truy vết | Đọc qa-system/qa-test-data/AGENTS.md |
2. Mục Luồng thêm vào cuối danh sách agent được qa-lead giao: qa-test-data (6 bước dữ liệu test, dừng chờ người duyệt sau bước kiểm dữ liệu).
3. Bảng Tri thức thêm dòng:
| knowledge/test-data-conventions.md | Quy ước field dữ liệu test của feature đang test |
Không sửa gì khác.
```

### 6. Nối vào QA Leader
QA Leader chỉ giao chặng có trong stages.json. Thêm 6 chặng thì QA Leader mới thấy qa-test-data.

```
Nối qa-test-data vào QA Leader. Chỉ sửa 3 file:

1. qa-system/tools/stages.json: thêm 6 chặng vào cuối mảng stages, agent là qa-test-data, outputs nằm trong OUTPUT/test_data/:

| id | name | skill | outputs | after |
|---|---|---|---|---|
| ST15 | Dữ liệu test 1: Phân lớp dữ liệu | data-class-analysis | data_class.md | ST10 |
| ST16 | Dữ liệu test 2: Dataset thực tế | realistic-dataset | dataset.md | ST15 |
| ST17 | Dữ liệu test 3: Dataset biên và sai | boundary-negative-dataset | boundary_negative.md | ST15 |
| ST18 | Dữ liệu test 4: Kiểm dữ liệu | data-validation | validation_report.md | ST16, ST17 |
| ST19 | Dữ liệu test 5: Xuất file | structured-export | dataset.csv, dataset.sql, dataset.json, boundary_negative.csv | ST18 |
| ST20 | Dữ liệu test 6: Truy vết | data-traceability | traceability.md | ST19 |

ST18 thêm "human": "Người duyệt validation_report.md trước khi sang ST19".

2. qa-system/qa-lead/AGENTS.md:
- Bảng "Agent được giao" thêm dòng qa-test-data, mở file qa-system/qa-test-data/AGENTS.md.
- Chỗ ghi ST01–ST14 đổi thành ST01–ST20.
- Cách làm bước 7: thêm ví dụ điểm dừng "duyệt validation_report.md ở ST18".

3. knowledge/_system_map.json: chuyển qa_test_data từ du_kien lên specialized_agents, path là qa-system/qa-test-data/AGENTS.md, giữ skills_path, thêm skills gồm 6 tên skill, role đổi thành: Sinh dữ liệu test, kiểm, xuất CSV SQL JSON, truy vết.

Không sửa status.js. Không làm gì khác.
```

### 7. Kiểm sau khi dựng

```
node qa-system/tools/check-m04.js --truoc-khi-chay
node qa-system/tools/check-m03-04.js --truoc-khi-chay
node qa-system/tools/status.js
```

Đúng khi thấy: 9/9 PASS và 10/10 PASS. Bảng status.js có thêm ST15 là SAN_SANG, ST16 đến ST20 là CHO, dòng "Khuon chua tach ra assets/" là "khong co". FAIL thì đưa nguyên dòng FAIL cho agent sửa.

## B. Chạy

### 8. Làm tiếp
QA Leader giao ST15 đến ST18 cho qa-test-data, rồi dừng chờ duyệt.

```
Đọc AGENTS.md. Làm tiếp.
```

QA Leader chạy status.js, ghi OUTPUT/00_plan.md, giao lần lượt ST15, ST16, ST17, ST18. Sau ST18 thì dừng và báo: cần người duyệt OUTPUT/test_data/validation_report.md.

### 9. Duyệt
Cả lớp dùng cùng 1 câu để kết quả giống nhau.

```
Đã duyệt OUTPUT/test_data/validation_report.md. Sửa các lỗi theo cột Gợi ý sửa rồi làm tiếp.
```

QA Leader giao ST19 và ST20. qa-test-data sửa dữ liệu, xuất file, làm truy vết. QA Leader cập nhật 00_plan.md.

Máy nào báo cáo ra Kết luận DAT thì không có gì để sửa: agent chỉ đổi dòng Duyệt thành DA_DUYET rồi làm tiếp.

### 10. Kiểm

```
node qa-system/tools/check-m04.js
node qa-system/tools/check-m03-04.js
node qa-system/tools/status.js
```

| # | Đúng khi |
|---|---|
| 1 | check-m04.js 15/15 PASS, check-m03-04.js 14/14 PASS |
| 2 | status.js: ST15 đến ST20 là XONG |
| 3 | OUTPUT/00_plan.md mục 1 khớp status.js ở 4 cột Mã, Chặng, Agent, Trạng thái; mục 2 không còn chặng nào chưa đánh dấu |
| 4 | Sau ST18 QA Leader đã dừng, không tự sang ST19 |
| 5 | OUTPUT/test_cases.md không bị sửa |
| 6 | validation_report.md có dòng Duyệt: DA_DUYET |

Mục 1 của 00_plan.md mọi máy phải giống nhau. Nội dung và số bản ghi dữ liệu được phép khác nhau.

Bảng truy vết sẽ có nhiều THIEU_DU_LIEU và nhiều bản ghi không gắn test case. Đó là kết quả đúng. Với dự án mẫu ShopGo: test case cần cả giỏ hàng, tài khoản, địa chỉ, còn module này chỉ sinh bảng voucher; dữ liệu biên là phía cấu hình mã, test case là phía Checkout.
