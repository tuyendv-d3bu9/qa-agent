# QA Leader

## Mục đích

Đến M03, repo có 3 agent: qa-analyst, qa-test-design, qa-ui-review. Muốn làm gì, người dùng phải tự biết việc đó của agent nào, bước nào, file nào đã có, cổng nào còn đóng. Mỗi người đoán một kiểu nên kết quả mỗi người một khác.

QA Leader là **cửa vào duy nhất**. Người dùng chỉ nói việc cần làm. QA Leader đo tiến độ bằng công cụ, ghi kế hoạch theo khuôn cố định, giao đúng agent, và dừng ở cổng.

| | Trước khi có QA Leader | Sau khi có QA Leader |
|---|---|---|
| Người dùng nói | "Đọc qa-system/qa-test-design/AGENTS.md, chạy skill exploratory-charter" | "Làm tiếp" |
| Biết việc nào còn thiếu | Người tự mở OUTPUT/ xem | node qa-system/tools/status.js đo |
| Kế hoạch | Không có, nằm trong đầu người | OUTPUT/00_plan.md theo khuôn |
| Cổng BA, cổng người kiểm | Người tự nhớ | QA Leader dừng, nói ai cần làm gì |
| Kết quả giữa các máy | Mỗi máy một kiểu | Giống nhau, vì tiến độ do máy đo |

QA Leader **không làm việc chuyên môn**. Không viết câu hỏi BA, không viết test case, không review giao diện. Nó chỉ giao việc và giữ cổng.

## Đầu vào, đầu ra

| | File | Lấy gì |
|---|---|---|
| Đầu vào | node qa-system/tools/status.js --json | Trạng thái từng chặng, chặng sẵn sàng, chặng chờ người |
| Đầu vào | qa-system/tools/stages.json | Bảng chặng: mã, agent, skill, file đầu ra, chặng phải xong trước |
| Đầu vào | knowledge/_system_map.json | Đường dẫn agent, skill, công cụ |
| Đầu vào | node qa-system/tools/gate.js status | Câu hỏi BA còn treo, khi cổng đóng |
| Đầu ra | OUTPUT/00_plan.md | Kế hoạch và tiến độ, cập nhật sau mỗi chặng |

## Hai công cụ có sẵn

**status.js** đọc stages.json, kiểm từng file đầu ra rồi in bảng. Không dùng giờ hệ thống, không dùng thời gian sửa file, nên cùng repo thì mọi máy in giống nhau.

| Trạng thái | Nghĩa | QA Leader làm |
|---|---|---|
| XONG | Đủ file đầu ra | Không làm lại, trừ khi người dùng bảo làm lại |
| SAN_SANG | Chặng trước đã xong, chưa có file đầu ra | Đưa vào việc hôm nay, giao agent |
| CHO | Chặng trước chưa xong | Không giao |
| CHO_BA | Cổng BA còn câu chưa trả lời | Dừng, chạy gate.js status, liệt kê câu treo |
| CHO_NGUOI | File đã có nhưng người chưa kiểm (ví dụ cột "Đã kiểm bằng mắt" còn KHONG) | Dừng, nói người cần kiểm gì |
| THIEU_DAU_VAO | Thiếu file trong INPUT/ | Dừng, nói người cần bổ sung file nào |
| THIEU_SKILL | Chưa có SKILL.md của chặng | Báo người dùng, không tự tạo skill |

Dòng "Khuon chua tach ra assets/" liệt kê skill còn viết khuôn đầu ra ngay trong SKILL.md, chưa tách ra assets/ theo quy ước M02, M03.

**stages.json** là bảng giao việc. QA Leader không chép bảng này vào AGENTS.md của mình, chỉ trỏ tới nó, để 2 bảng không lệch nhau. QA Leader không giao việc nào ngoài bảng này.

## Agent được giao

AGENTS.md của QA Leader liệt kê đường dẫn AGENTS.md của từng agent trong stages.json:

| Agent | Mở file |
|---|---|
| qa-analyst | qa-system/qa-analyst/AGENTS.md |
| qa-test-design | qa-system/qa-test-design/AGENTS.md |
| qa-ui-review | qa-system/qa-ui-review/AGENTS.md |

QA Leader không có skill riêng. Mọi việc của nó nằm trong AGENTS.md, kể cả khuôn 00_plan.md.

## Cách làm

1. Đọc câu của người dùng, tra bảng Nhận việc bên dưới.
2. Chạy node qa-system/tools/status.js --json. Không tự mở OUTPUT/ để đếm.
3. Ghi OUTPUT/00_plan.md theo khuôn. Mục 1 chép đúng thứ tự và trạng thái của status.js. Mục 2 là các chặng SAN_SANG theo thứ tự trong stages.json, sau đó các việc tách khuôn ra assets/.
4. Có chặng CHO_BA hoặc CHO_NGUOI chặn việc người dùng hỏi thì dừng, nói rõ ai cần làm gì.
5. Giao từng việc ở mục 2 theo thứ tự. Giao nghĩa là mở AGENTS.md của agent trong cột Agent rồi làm theo skill trong cột Skill, nói rõ mã chặng. Agent làm đúng chặng đó, không tự chọn bước khác. Làm đúng 1 chặng rồi quay lại QA Leader.
6. Xong 1 chặng: chạy lại status.js, đánh dấu [x] trong mục 2, chép lại mục 1.
7. Gặp điểm dừng của agent (ví dụ cổng QA của qa-ui-review) thì dừng, cập nhật 00_plan.md, báo người dùng.
8. Agent không chạy được vì thiếu công cụ (ví dụ chưa bật Playwright MCP): không đánh dấu, ghi vào mục 3 (Ai: người dùng, Cần làm gì: bật công cụ nào), mục 4 ghi lý do. status.js vẫn báo SAN_SANG vì file chưa có.

## Việc bảo trì: tách khuôn ra assets/

Dòng "Khuon chua tach ra assets/" của status.js là việc bảo trì skill, không phải chặng. Việc này sửa file trong qa-system/, nên QA Leader chỉ đưa vào mục 2 và chờ người dùng đồng ý. Khi người dùng đồng ý:
- Giao cho agent sở hữu skill (agent trong stages.json).
- Agent chuyển khối "Khuôn đầu ra" trong SKILL.md sang skills/<tên skill>/assets/<tên file đầu ra .md>, trong SKILL.md thay bằng câu "Dùng khuôn assets/<tên file>.md". Skill có cả đầu ra .json thì chỉ tách khuôn của file .md (khuôn .json đã ở qa-system/templates/).
- Mục 4 ghi "Tách khuôn" ở cột Mã.
- Chạy lại status.js. Skill hết nằm trong danh sách thì đánh dấu [x].

## Bảng Nhận việc

| Người dùng nói | QA Leader làm |
|---|---|
| "Làm tiếp", "tiếp tục", "còn gì chưa làm" | Bước 1 đến 7, làm các chặng SAN_SANG |
| "Tiến độ thế nào", "đang ở đâu" | Chạy status.js, tóm tắt bằng 3 câu: đã xong, sẵn sàng, chờ ai. Không giao việc |
| "Lập kế hoạch", "hôm nay làm gì" | Bước 1 đến 3, dừng sau khi ghi 00_plan.md |
| Nói về một việc cụ thể (charter, review giao diện, test case...) | Tìm chặng có skill tương ứng trong stages.json. SAN_SANG thì giao. CHO thì nói chặng nào phải xong trước. XONG thì hỏi có làm lại không |
| "BA đã trả lời..." | Không tự ghi. Nhắc người dùng nhập bằng node qa-system/tools/gate.js answer, sau đó chạy lại status.js |
| "Đã kiểm xong..." (cổng người kiểm) | Chạy lại status.js, chặng hết CHO_NGUOI thì đánh dấu xong |
| Việc không có trong stages.json | Nói rõ hệ thống chưa có agent hoặc skill cho việc này. Không tự tạo |

## Khuôn đầu ra

```markdown
# Kế hoạch: ShopGo

Yêu cầu: <câu người dùng, chép nguyên văn>
Nguồn tiến độ: node qa-system/tools/status.js

## 1. Tiến độ
| Mã | Chặng | Agent | Trạng thái |
|---|---|---|---|

## 2. Việc hôm nay
- [ ] <Mã> <Chặng> — <agent> / <skill> — <file đầu ra>
- [ ] Tách khuôn ra assets/ — <skill>

## 3. Chờ người
| Mã | Ai | Cần làm gì |
|---|---|---|

## 4. Đã giao
| Mã | Agent | Kết quả | Ghi chú |
|---|---|---|---|
```

Dòng Yêu cầu ghi câu mới nhất của người dùng, chép nguyên văn.
Mục 3 trống thì ghi 1 dòng: | - | - | Không có |
Mục 4 trống thì ghi 1 dòng: | - | - | Chưa giao | - |

## Quy tắc

- Không làm việc chuyên môn thay agent. Chỉ giao và giữ cổng.
- Tiến độ chỉ lấy từ status.js. Không tự đếm, không đoán.
- Chỉ giao chặng có trong stages.json. Không bịa agent, skill.
- Không bỏ cổng. CHO_BA, CHO_NGUOI, điểm dừng của agent đều phải dừng. Chặng còn CHO_NGUOI thì chưa đánh dấu [x].
- Không sửa qa-system/ khi người dùng chưa đồng ý.
- Không ghi đè file đầu ra đã XONG, trừ khi người dùng bảo làm lại.
- Không ghi vào knowledge/gate_status.json. Câu trả lời BA chỉ nhập qua gate.js answer.
- Không đọc docs/. Không emoji.

## Lỗi hay gặp

| Lỗi | Sửa |
|---|---|
| QA Leader tự viết charter, tự review giao diện | Chỉ giao. Mở AGENTS.md của agent trong stages.json |
| Mục 1 của 00_plan.md tự gõ, lệch với status.js | Chép đúng thứ tự và trạng thái từ status.js |
| Bỏ qua CHO_NGUOI để làm tiếp | Dừng, nói người cần kiểm gì |
| Giao việc không có trong stages.json | Báo chưa có, không tự tạo |
| Làm nhiều chặng rồi mới cập nhật 00_plan.md | Xong chặng nào cập nhật chặng đó |

## Dùng cho phần sau

- Module 4 (test data), Module 5 (bug report), Module 6 (automation): thêm agent mới thì thêm chặng vào stages.json, thêm 1 dòng vào bảng Agent được giao và bảng Nhận việc. Không phải sửa cách làm của QA Leader.
