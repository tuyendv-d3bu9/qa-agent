# M04: Tool sinh dữ liệu test

## Hiện trạng

| Đang có | Vấn đề | Vì sao là vấn đề |
|---|---|---|
| AI tự gõ từng bản ghi trong OUTPUT/test_data/dataset.md | Mỗi lần chạy ra dữ liệu khác, dễ sai logic, cần 200 bản ghi thì gõ không nổi | Test không lặp lại được, dữ liệu sai làm test sai |
| Test case chỉ có test_cases.md và test_cases.csv, AI viết cả hai | Tool không đọc chắc được bảng md. Hai file dễ lệch nhau | Muốn tool tự điền dữ liệu thì phải có file máy đọc được |
| Ô Test Data ghi [CAN_DU_LIEU] kèm mô tả bằng chữ | Máy không biết cần dữ liệu gì, lấy ở đâu | Không tự động được |
| Giá trị nghiệp vụ (đơn tối thiểu, ngưỡng Freeship...) nằm trong bảng chữ của knowledge/features/<feature>.md | Không có khóa để tra | Tool không lấy được giá trị chính xác |
| Dữ liệu ngoài bảng voucher (khách hàng, số điện thoại, địa chỉ) không ai sinh | traceability.md có rất nhiều THIEU_DU_LIEU | Test case chưa chạy được |
| Dữ liệu thiếu chỉ ghi THIEU_DU_LIEU | Không ai đi hỏi BA | Chỗ thiếu nằm im, không được bổ sung |

## Cần làm gì

Ý tưởng: AI không gõ dữ liệu nữa. AI chỉ ghi một mã ngắn vào test case, nói dữ liệu đó lấy từ đâu. Tool đọc mã ngắn rồi sinh ra dữ liệu thật.

| Mã ngắn | Nghĩa | Tool làm gì | Ví dụ |
|---|---|---|---|
| {{gen:<mã>}} | Dữ liệu chỉ cần giống thật | Sinh bằng faker.js, có seed | {{gen:phone_vn}} ra 0912345678 |
| {{spec:<khóa>}} | Dữ liệu phải đúng nghiệp vụ | Tra trong tri thức dự án | {{spec:freeship_min_order}} ra 200000 |
| {{calc:<phép tính>}} | Tính từ giá trị khác | Cộng, trừ, nhân, chia | {{calc:spec.freeship_min_order - 1}} ra 199999 |
| Ghi thẳng giá trị | Dữ liệu sai cố ý, chuỗi đặc biệt | Giữ nguyên | "SALE@20", "  sale20  " |

Nguyên tắc: tool không tự nghĩ ra giá trị nghiệp vụ. Tra không thấy khóa thì báo thiếu, không đoán.

### Việc 1. Cài faker.js

Vì sao: faker.js sinh tên, số điện thoại, địa chỉ tiếng Việt giống thật, có seed để chạy lại ra y hệt. Tự viết danh sách thì nghèo và dễ lặp.

Xong khi: package.json có @faker-js/faker, chạy được fakerVI.

```
Cài @faker-js/faker vào package.json bằng npm install.
Viết thử 1 lệnh node in ra 3 tên và 3 số điện thoại tiếng Việt bằng fakerVI, seed 42. Chạy 2 lần phải ra giống nhau.
Không tạo file khác.
```

### Việc 2. Tri thức dự án có Khóa và Nguồn

Vì sao: {{spec:<khóa>}} cần một chỗ để tra. Giá trị nghiệp vụ do qa-analyst bóc từ tài liệu và câu trả lời BA, nên đặt ở tri thức dự án. Mỗi giá trị ghi nguồn để biết lấy từ đâu: TAI_LIEU (INPUT/), BA (gate), UI (quan sát trên web), QUY_UOC (quy ước đội QA của dự án).

Đầu ra: mục 3b và mục 9 của knowledge/features/<feature>.md có thêm cột Khóa.

Xong khi: mỗi dòng có Khóa không trùng, viết thường, dấu gạch dưới. Cột nguồn ghi 1 trong 4 loại trên.

```
Sửa skill project-knowledge của qa-analyst và khuôn tri thức feature:
- Bảng field (mục 3b) và bảng hằng số (mục 9) thêm cột Khóa ở đầu: chữ thường, số, gạch dưới, không trùng.
- Cột nguồn ghi loại nguồn TAI_LIEU, BA, UI hoặc QUY_UOC, rồi tới vị trí cụ thể.
Cập nhật knowledge/features/voucher.md theo luật mới, không đổi giá trị.
```

### Việc 3. qa-test-design xuất test_cases.json

Vì sao: tool cần đọc test case chắc chắn. JSON là bản gốc; test_cases.md và test_cases.csv sinh ra từ JSON nên không còn lệch nhau.

Đầu ra: OUTPUT/test_cases.json. Mỗi test case có test_data_need (qa-test-design mô tả cần gì) và test_data (để trống, qa-test-data điền mã ngắn).

```json
{
  "id": "VOUCHER-009",
  "title": "Verify mã áp được khi tổng đơn gồm ship đúng bằng tối thiểu",
  "tags": ["checkout", "voucher", "boundary"],
  "test_data_need": "Mã giảm cố định còn hạn, còn lượt. Tổng đơn gồm ship bằng giá trị tối thiểu",
  "test_data": {}
}
```

Xong khi: test_cases.json đủ mọi test case của test_cases.md, đúng các trường như trên.

```
Sửa skill test-case-format của qa-test-design: ghi OUTPUT/test_cases.json là bản gốc.
Mỗi test case gồm đủ 8 trường hiện có, thêm test_data_need (thay cho ô [CAN_DU_LIEU]) và test_data để trống {}.
Tạo OUTPUT/test_cases.json từ OUTPUT/test_cases.md hiện có, không đổi nội dung test case.
Chạy node qa-system/tools/check-m03-04.js, phải vẫn PASS.
```

### Việc 4. Tool testcase-tool.js

Vì sao: file có hàng chục test case. AI tự viết lại cả file dễ làm mất test case khác hoặc hỏng JSON. Tool chỉ sửa đúng test case, đúng ô, và chặn qa-test-data sửa phần của qa-test-design.

| Lệnh | Làm gì |
|---|---|
| list --can-du-lieu | Liệt kê test case có test_data_need mà test_data còn trống |
| get <TC_ID> | In 1 test case |
| set <TC_ID> <tên> <giá trị> | Ghi 1 ô vào test_data của đúng test case |
| check | Kiểm JSON đúng cấu trúc, mã ngắn đúng cú pháp |
| render | Sinh test_cases.md và test_cases.csv từ JSON |

Xong khi: set chỉ đổi đúng 1 ô; sửa trường khác ngoài test_data thì báo lỗi; render ra md, csv khớp JSON.

```
Viết qa-system/tools/testcase-tool.js bằng Node, không thư viện ngoài, đọc ghi OUTPUT/test_cases.json.
Có 5 lệnh: list --can-du-lieu, get <TC_ID>, set <TC_ID> <tên> <giá trị>, check, render.
set chỉ được ghi vào test_data. Tên dạng a.b thì ghi vào object lồng nhau.
check kiểm mã ngắn đúng 1 trong 3 dạng {{gen:..}}, {{spec:..}}, {{calc:..}}.
render sinh test_cases.md và test_cases.csv đúng định dạng cũ.
Chạy thử từng lệnh với VOUCHER-009.
```

### Việc 5. Tool gen-data.js

Vì sao: đây là chỗ biến mã ngắn thành dữ liệu thật. Tách khỏi testcase-tool.js vì một tool lo test case, một tool lo dữ liệu.

Đầu vào: OUTPUT/test_cases.json, knowledge/features/<feature>.md (tra khóa qua features_inventory trong knowledge/_system_map.json).

Đầu ra:
- OUTPUT/test_data/test_data.json: dữ liệu thật theo từng TC_ID, kèm seed và ngày chạy.
- OUTPUT/test_data/missing_data.json: khóa tra không thấy, test case nào cần.

Mã gen khởi đầu: name_vn, phone_vn, email, address_vn, money_vnd, int, date, text. Tham số viết sau dấu |, ví dụ {{gen:money_vnd|min=100000|max=500000}}, {{gen:date|days=7}}.

Xong khi: cùng seed ra cùng dữ liệu; có khóa thiếu thì ghi missing_data.json và thoát mã 1; chạy với --tag boundary chỉ sinh cho test case có tag đó.

```
Viết qa-system/tools/gen-data.js bằng Node, dùng fakerVI.
Đọc test_data của từng test case trong OUTPUT/test_cases.json, thay mã ngắn:
- {{gen:<mã>|tham số}}: sinh bằng faker theo 8 mã name_vn, phone_vn, email, address_vn, money_vnd, int, date, text.
- {{spec:<khóa>}}: tra cột Khóa trong file tri thức feature, lấy từ features_inventory của knowledge/_system_map.json.
- {{calc:...}}: chỉ cho cộng trừ nhân chia, tham chiếu spec.<khóa> hoặc ô khác cùng test case. Không dùng eval.
Tham số: --seed (bắt buộc), --run-date (mặc định hôm nay theo GMT+7), --tag.
Ghi OUTPUT/test_data/test_data.json. Khóa không tra được thì ghi OUTPUT/test_data/missing_data.json và thoát mã 1.
```

### Việc 6. Nâng cấp 6 skill của qa-test-data

Vì sao: skill phải biết lúc nào AI tự quyết, lúc nào gọi tool. AI làm phần cần hiểu nghiệp vụ, tool làm phần máy móc.

| Skill | Sau khi nâng cấp |
|---|---|
| data-class-analysis | Mỗi field quyết định nguồn: gen, spec, calc hay ghi thẳng |
| realistic-dataset | Đọc test_data_need, gọi testcase-tool.js set để ghi mã ngắn, rồi gọi gen-data.js |
| boundary-negative-dataset | Biên lấy bằng spec và calc (khóa ± 1), giá trị sai ghi thẳng |
| data-validation | Gọi testcase-tool.js check và gen-data.js trước, rồi AI kiểm nghiệp vụ, người duyệt |
| structured-export | Tool xuất CSV, SQL, JSON từ test_data.json |
| data-traceability | Đọc test_data.json theo TC_ID, chỉ ghi phần tool không suy ra được |

Xong khi: chạy lại qa-test-data, AI không gõ tay bản ghi nào; dataset nằm trong test_data.json.

```
Sửa 6 skill trong qa-system/qa-test-data/skills/ theo bảng trên.
Mỗi skill ghi rõ bước nào AI làm, bước nào gọi tool và gọi bằng lệnh gì.
Không sửa tool. Không sửa test_data_need của qa-test-design.
```

### Việc 7. Dữ liệu thiếu thành câu hỏi BA

Vì sao: thiếu giá trị nghiệp vụ thì không được đoán. Đi qua gate có sẵn để BA trả lời, rồi qa-analyst cập nhật Khóa vào tri thức dự án.

Đầu vào: OUTPUT/test_data/missing_data.json. Đầu ra: câu hỏi mới trong knowledge/gate_status.json.

Xong khi: mỗi khóa thiếu thành 1 câu hỏi có Q-ID; BA trả lời xong, chạy lại gen-data.js thì không còn thiếu.

```
Sửa qa-analyst: khi có OUTPUT/test_data/missing_data.json thì đổi mỗi khóa thiếu thành 1 câu hỏi làm rõ, thêm vào gate bằng node qa-system/tools/gate.js.
Sau khi BA trả lời, ghi giá trị vào cột Khóa của tri thức feature, nguồn BA kèm Q-ID.
```

### Việc 8. Nối vào QA Leader và kiểm

Vì sao: mọi việc đi qua QA Leader. Có chặng mới thì QA Leader mới giao, mới biết dừng chờ BA khi thiếu dữ liệu.

Xong khi: status.js thấy các chặng mới; có missing_data.json thì QA Leader dừng ở chờ BA; check-m04.js PASS với cấu trúc mới.

```
Cập nhật qa-system/tools/stages.json, qa-system/qa-lead/AGENTS.md và qa-system/tools/check-m04.js theo luồng mới:
qa-test-design xuất test_cases.json -> qa-test-data ghi mã ngắn -> gen-data.js -> có missing_data.json thì chờ BA -> kiểm, duyệt -> xuất -> truy vết.
Chạy status.js và check-m04.js, sửa tới khi PASS.
```
