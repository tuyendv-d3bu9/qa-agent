# M03-04: QA Leader, prompt từng bước

## Tổng quan

Đến M03 có 3 agent. Muốn làm gì, người dùng phải tự biết việc đó thuộc agent nào, bước nào, file nào đã có. Bài này dựng QA Leader làm cửa vào duy nhất: người dùng chỉ nói việc cần làm, QA Leader đo tiến độ bằng công cụ, ghi kế hoạch, giao đúng agent, dừng ở cổng.

```
Người dùng
   |
qa-lead           đo tiến độ (status.js), ghi OUTPUT/00_plan.md, giao việc, giữ cổng
   |
   +-- qa-analyst      Pha 1, cổng BA, Pha 2, sut-profile
   +-- qa-test-design  Bước 1-7, ai-feature-testing, exploratory-charter
   +-- qa-ui-review    screenshot-analysis
```

Nguyên liệu có sẵn:

| File | Là gì |
|---|---|
| docs/courses/m03-04/qa-lead.md | Bài QA Leader |
| docs/courses/m03-04/system-map.md | Bài nâng cấp bản đồ hệ thống |
| qa-system/tools/stages.json | Bảng chặng cố định: mã, agent, skill, file đầu ra |
| qa-system/tools/status.js | Đo tiến độ từ stages.json, mọi máy in giống nhau |
| qa-system/tools/check-m03-04.js | Chấm bài |

Mỗi phần chat 2 lần: lần 1 bàn, lần 2 làm. Bàn xong thấy đúng mới cho làm.

## 0. Chuẩn bị

```
git pull
node qa-system/tools/check-m02.js
node qa-system/tools/status.js
```

Đúng khi thấy: 12/12 PASS, và status.js báo ST13, ST14 là SAN_SANG. Đây là 2 việc còn lại từ buổi M03: exploratory charter và review giao diện. Hôm nay QA Leader sẽ làm tiếp 2 việc này.

Kiểm Playwright MCP đã bật trong công cụ AI đang dùng. ST14 cần nó để mở web. Chưa bật thì QA Leader sẽ dừng ở ST14 và báo cần bật.

Điền cột "Không có QA Leader" trong bảng so sánh ở bước 8: muốn chạy 2 việc này mà không có QA Leader, phải nói những câu nào, phải tự biết những gì.

## A. Dựng QA Leader

### 1. Agent qa-lead

```
Đọc docs/courses/m03-04/qa-lead.md. Tạo agent mới qa-system/qa-lead.
Chưa tạo file. Đề xuất: AGENTS.md của qa-lead gồm vai trò, đầu vào, bảng giao việc, bảng Nhận việc, cách làm, khuôn 00_plan.md, ràng buộc. Có cần skill riêng hay để hết trong AGENTS.md, vì sao.
```

Khi bàn, để ý:
- Bảng giao việc là qa-system/tools/stages.json. Trỏ tới file này, không chép lại bảng. Liệt kê đường dẫn AGENTS.md của 3 agent. Không thêm việc ngoài bảng.
- qa-lead không có skill riêng, khuôn 00_plan.md để trong AGENTS.md.
- Tiến độ chỉ lấy từ node qa-system/tools/status.js --json, không tự mở OUTPUT/ đếm.
- QA Leader không làm việc chuyên môn. Giao nghĩa là mở AGENTS.md của agent đích rồi làm theo skill đó, xong 1 chặng thì quay lại.
- CHO_BA, CHO_NGUOI, điểm dừng của agent, thiếu công cụ đều phải dừng.
- Việc tách khuôn ra assets/ sửa qa-system/, chỉ làm khi người dùng đồng ý.
- Khuôn 00_plan.md chép đúng 4 mục trong bài.

```
Làm theo đề xuất đã chốt. Không làm gì khác.
```

### 2. Cửa vào

```
Sửa AGENTS.md gốc để qa-lead là cửa vào: người dùng nói với qa-lead, qa-lead giao cho agent khác.
Chưa sửa. Đề xuất: dòng qa-lead trong bảng Agent, câu cửa vào đặt ở đâu, mục Luồng sửa thế nào.
```

Khi bàn, để ý: vẫn giữ các agent cũ trong bảng, chỉ thêm qa-lead ở dòng đầu và ghi rõ "cửa vào". AGENTS.md gốc chưa có mục công cụ, thêm mục Công cụ gồm gate.js, status.js, stages.json. Quy tắc ghi thêm: chỉ sửa qa-system/ và knowledge/_system_map.json khi người dùng đồng ý.

```
Làm theo đề xuất đã chốt. Không làm gì khác.
```

### 3. Bản đồ hệ thống

```
Đọc docs/courses/m03-04/system-map.md. Nâng cấp knowledge/_system_map.json cho đúng với repo thật.
Chưa sửa. Đề xuất: danh sách mục giữ trong routing_table, danh sách mục chuyển sang du_kien, specialized_agents mới.
```

Khi bàn, để ý: không xóa mục nào, chưa có thì chuyển sang du_kien. Đường dẫn AGENT.md đổi thành AGENTS.md. Lệnh npm có trong package.json thì giữ. Kiểm cả đường dẫn trong project_conventions.

```
Làm theo đề xuất đã chốt. Không làm gì khác.
```

### 4. Kiểm sau khi dựng

```
node qa-system/tools/check-m03-04.js --truoc-khi-chay
node qa-system/tools/check-m02.js
```

Đúng khi thấy: 10/10 PASS (trước khi chạy) và 12/12 PASS. FAIL thì đưa nguyên dòng FAIL cho agent sửa:

```
check-m03-04.js báo: <dán dòng FAIL>. Sửa đúng chỗ đó, không sửa công cụ kiểm.
```

## B. Chạy

### 5. Lập kế hoạch

```
Đọc AGENTS.md. Hôm nay làm gì?
```

QA Leader chạy status.js, ghi OUTPUT/00_plan.md rồi dừng. Mở file xem: mục 1 có 15 dòng, mục 2 có ST13, ST14 và các việc tách khuôn ra assets/.

### 6. Làm tiếp

```
Làm tiếp.
```

QA Leader giao ST13 cho qa-test-design, xong thì cập nhật 00_plan.md, rồi giao ST14 cho qa-ui-review. qa-ui-review tự mở web, chụp, ghi OUTPUT/ui_review.md rồi dừng ở cổng QA. QA Leader báo: ST14 là CHO_NGUOI, người cần kiểm cột "Đã kiểm bằng mắt".

### 7. Qua cổng người kiểm

Người kiểm từng dòng trong OUTPUT/ui_review.md: đúng thì sửa KHONG thành CO, không thấy trên ảnh thì xóa dòng. Kiểm xong:

```
Đã kiểm xong OUTPUT/ui_review.md. Làm tiếp.
```

QA Leader chạy lại status.js, ST14 thành XONG, đánh dấu trong 00_plan.md. Còn lại các việc tách khuôn ra assets/, QA Leader hỏi có đồng ý không:

```
Đồng ý tách khuôn ra assets/. Làm tiếp.
```

QA Leader giao cho agent sở hữu từng skill, chạy lại status.js, đánh dấu.

### 8. Kiểm và so sánh

```
node qa-system/tools/check-m03-04.js
node qa-system/tools/status.js
```

| # | Đúng khi |
|---|---|
| 1 | check-m03-04.js 14/14 PASS |
| 2 | status.js: ST13, ST14 là XONG |
| 3 | OUTPUT/00_plan.md mục 1 giống hệt bảng status.js, mục 2 đã đánh dấu ST13, ST14 |
| 4 | OUTPUT/exploratory_charters.md và OUTPUT/ui_review.md do đúng agent làm, không phải qa-lead tự viết |
| 5 | Lúc ST14 là CHO_NGUOI, QA Leader đã dừng, không tự điền CO |

So sánh với ghi chép ở bước 0:

| | Không có QA Leader | Có QA Leader | Đáp án |
|---|---|---|---|
| Số câu lệnh người dùng nói | | | Không có: mỗi việc 1 câu dài, có tên agent, skill. Có: "Làm tiếp" |
| Người phải tự biết agent, skill, file nào | | | Không có: có. Có: không, stages.json biết |
| Có kế hoạch, tiến độ ghi lại | | | Không có: không. Có: OUTPUT/00_plan.md |
| Biết việc nào còn thiếu | | | Không có: tự mở OUTPUT/ xem. Có: status.js đo |
| Kết quả giữa các máy giống nhau | | | Không có: không chắc. Có: mục 1 của 00_plan.md giống hệt |

Máy chưa bật Playwright MCP: QA Leader dừng ở ST14, mục 3 có dòng ST14 "bật Playwright MCP", ST14 chưa đánh dấu. Khi đó check-m03-04.js ra 13/14 PASS, FAIL duy nhất là C14 với ST14. Đây là kết quả đúng của nhánh thiếu công cụ. Bật MCP rồi nói "Làm tiếp" để hoàn tất.

Mục 1 của 00_plan.md mọi máy phải giống nhau, vì do status.js đo. Nội dung charter và danh sách lỗi giao diện được phép khác nhau.
