# Tạo app: Dashboard hệ thống QA

## Tổng quan

Cả lớp cùng viết 1 prompt, dựng app trên Google AI Studio, tải code về repo, rồi mới dùng agent để nối với QA Leader. Phần tốn token nhất (viết giao diện) nằm ở AI Studio.

```
Cả lớp            viết prompt
  |
Google AI Studio  dựng giao diện, thử animation
  |
Tải ZIP           giải nén vào dashboard/
  |
Agent             build, nối dữ liệu thật, nối QA Leader
  |
check-dashboard.js  ai cũng phải PASS
```

## Giống và khác

| Mọi máy phải giống | Được phép khác |
|---|---|
| Số ga, số tuyến, đường nối, trạng thái | Bố cục, font, khoảng cách |
| Ga nào chờ người, câu lệnh được chép | Kiểu con tàu, độ nảy animation |
| Tên file, địa chỉ, chế độ demo | Hiệu ứng làm thêm |

Câu nói với lớp: ai cũng phải PASS hết, còn giao diện là của riêng bạn.

## Có sẵn gì

| File | Để làm gì |
|---|---|
| qa-system/tools/dashboard.js | Đưa trạng thái thật ra /api/status và mở giao diện. Chỉ đọc |
| qa-system/tools/check-dashboard.js | Chấm app. Cần có Chrome hoặc Edge |
| docs/courses/tao-app/status.mau.json | Dữ liệu mẫu để dán vào AI Studio |
| docs/courses/tao-app/prompt-mau.md | Prompt đáp án, giảng viên giữ, mở ở bước 4 |
| docs/courses/tao-app/du-phong/ | App hoàn chỉnh, dùng khi bị kẹt |

## 0. Chuẩn bị

```
git pull
node qa-system/tools/status.js
node qa-system/tools/dashboard.js --json
```

Đúng khi thấy: lệnh cuối in JSON có project, lanes, stages.

Mỗi người có tài khoản Google vào được https://aistudio.google.com và máy có Chrome hoặc Edge.

Lưu ý bảo mật: bản miễn phí của AI Studio dùng nội dung bạn gửi để cải thiện sản phẩm của Google và có thể có người đọc. Chỉ dán dữ liệu mẫu ShopGo. Không dán tài liệu, dữ liệu của khách hàng hay dự án thật.

# A. Cùng viết prompt

## 1. Xem đích đến

Giảng viên mở app hoàn chỉnh cho lớp xem, chưa cho xem prompt. Chạy trên máy giảng viên:

```
cp -r docs/courses/tao-app/du-phong dashboard
node qa-system/tools/dashboard.js
```

Mở http://127.0.0.1:4173/?demo=1. Xem xong thì Ctrl+C và xóa thư mục dashboard/ vừa chép.

Hỏi lớp: nhìn 3 giây, bạn biết được gì?

## 2. Thử prompt dở

Viết lên bảng:

```
Tạo cho tôi dashboard QA thật đẹp, có animation.
```

Hỏi lớp: AI sẽ phải tự đoán những gì? Gạch ra: dữ liệu ở đâu, vẽ kiểu gì, đẹp là sao, cái gì chuyển động. Mỗi chỗ phải đoán là một chỗ 20 máy ra 20 kiểu.

## 3. Hỏi đáp để ghép prompt

Hỏi từng câu, lớp trả lời, một người gõ vào file chung. Cột cuối là ý cần kéo lớp tới.

| # | Hỏi lớp | Lớp hay trả lời | Cần chốt được |
|---|---|---|---|
| 1 | Ai xem, xem để biết gì? | Xem tiến độ | Nhìn 3 giây biết đang tới đâu, có gì chờ mình |
| 2 | Số liệu lấy ở đâu? | Cho AI tự tạo | Gọi /api/status, không được thì dùng mẫu. Không viết cứng tên và số |
| 3 | Vẽ thành hình gì? | Bảng, biểu đồ tròn | Bản đồ tàu điện: agent là tuyến, chặng là ga |
| 4 | Mai thêm agent thứ 6 thì sao? | Sửa code | Trang tự có thêm tuyến |
| 5 | Trên màn hình bỏ được chữ nào? | Để hết cho rõ | Chỉ tên tuyến và số ga, bấm mới hiện chi tiết |
| 6 | Cái gì được chuyển động, khi nào? | Cho chuyển động hết | Chỉ khi trạng thái đổi. Chỉ ga chờ người nhấp nháy liên tục |
| 7 | Đang 21/21 thì xem animation kiểu gì? | (im lặng) | Có chế độ /?demo=1 |
| 8 | Làm sao biết app đúng? | Nhìn bằng mắt | Có quy ước để máy chấm |
| 9 | Không muốn AI làm gì? | (im lặng) | Không server, không API key, không gradient, không emoji |

## 4. So với prompt mẫu

Mở docs/courses/tao-app/prompt-mau.md, so với bản của lớp: thiếu mục nào thì bổ sung.

| Mục trong prompt mẫu | Cách dùng |
|---|---|
| 1 đến 5: kỹ thuật, dữ liệu, cách vẽ, quy ước, demo | Chép nguyên văn, cả lớp giống nhau |
| 6, 7: giao diện, animation | Mỗi người sửa theo ý mình |
| 8: dữ liệu mẫu | Dán toàn bộ status.mau.json vào cuối |

# B. Dựng trên Google AI Studio

## 5. Dán prompt

Vào https://aistudio.google.com, mở phần Build, dán prompt đã ghép cùng dữ liệu mẫu, bấm chạy.

Đúng khi thấy: bản đồ 4 tuyến, 21 ga, ST18 màu vàng, khung bên cạnh ghi 18/21.

## 6. Sửa bằng lời

Mỗi lần chỉ sửa 1 việc, nói rõ chỗ nào, đang thế nào, muốn thế nào. Mẫu câu:

```
Ở bản đồ, đường nối từ ga 10 sang ga 15 đang đè lên ga 14. Cho đường đi dọc ở khoảng giữa 2 cột. Không sửa gì khác.
```

```
Con tàu chạy quá nhanh, không kịp thấy. Cho chạy 0,7 giây, chậm dần khi tới ga. Không sửa gì khác.
```

Cách xem chế độ demo trong AI Studio: khung xem trước không đổi được địa chỉ thì bảo "thêm tạm 1 nút bật chế độ demo", xong thì bảo gỡ ra.

Hỏng nặng sau khi sửa thì quay lại bản trước, đừng sửa chồng lên.

## 7. Tải về

Tải app dạng ZIP. Nếu AI Studio hỏi API key thì bỏ qua, app này không dùng.

# C. Đưa vào repo

## 8. Giải nén

Giải nén vào thư mục dashboard/ ở gốc repo.

Đúng khi thấy: có dashboard/package.json. Nếu thành dashboard/<tên khác>/package.json thì chuyển hết file ra ngoài 1 cấp.

## 9. Cho agent nối vào

Từ đây mới dùng agent.

```
Trong dashboard/ là app React tải từ Google AI Studio. Tôi yêu cầu bạn sửa thư mục này. Không đọc node_modules và dist.
1. Đọc package.json, liệt kê thư viện. Có gói lạ hoặc không cần cho app (Gemini, express, database) thì hỏi tôi trước khi cài.
2. Bỏ phần dính Gemini, API key, server nếu có. Không tạo file .env.
3. Chạy npm install, npm run build trong dashboard/. Phải ra dist/index.html.
4. Chạy ở gốc repo: node qa-system/tools/check-dashboard.js --truoc-khi-noi
5. Có FAIL thì chỉ sửa trong dashboard/, build lại, chấm lại. Không sửa qa-system/. Sau 3 lần vẫn FAIL thì dừng và báo tôi.
Không đổi giao diện, không viết lại app.
```

Đúng khi thấy: 10/10 PASS.

## 10. Xem dữ liệu thật

```
node qa-system/tools/dashboard.js
```

Mở http://127.0.0.1:4173 để xem trạng thái thật, thêm /?demo=1 để xem animation. Để terminal này mở.

# D. Nối vào QA Leader

## 11. Nối

```
Nối dashboard vào QA Leader. Tôi duyệt sửa đúng 3 file này:
1. AGENTS.md ở gốc, bảng Repo thêm dòng:
| dashboard/ | Giao diện xem tiến độ, chỉ sửa khi người dùng yêu cầu | Không |
2. qa-system/qa-lead/skills/qa-orchestration/SKILL.md, Bảng Nhận việc thêm dòng ngay trên dòng "Việc không có trong stages.json":
| "Mở dashboard", "xem hệ thống" | Chạy nền `node qa-system/tools/dashboard.js`, đưa link http://127.0.0.1:4173. Báo cổng đang dùng thì dashboard đã mở sẵn, chỉ đưa link |
3. knowledge/_system_map.json, routing_table thêm:
"dashboard_command": "node qa-system/tools/dashboard.js"
Không sửa gì khác.
```

## 12. Kiểm

```
node qa-system/tools/check-dashboard.js
node qa-system/tools/skill-audit.js --test
```

Đúng khi thấy: 11/11 PASS, skill-audit PASS.

Thử bằng lời với agent:

```
Đọc AGENTS.md. Mở dashboard.
```

## 13. Xem bản đồ tự mọc thêm tuyến

Giữ dashboard mở, làm bài M05 (docs/KICHBAN-M05.md). Tới bước nối qa-reporter vào stages.json, trang tự hiện thêm tuyến qa-reporter mà không ai sửa code giao diện. Ga mới màu đỏ là đang thiếu INPUT/sprint/.

# Bị kẹt

| Thấy | Làm gì |
|---|---|
| AI Studio hết lượt hoặc lỗi | Ghép đôi với bạn bên cạnh, hoặc dùng bản dự phòng |
| A01 FAIL, chưa build | Chạy npm install, npm run build trong dashboard/ |
| A02 FAIL | Đặt biến CHROME_PATH trỏ tới file chạy của Chrome |
| A03, A04 FAIL | Thiếu hoặc sai data-stage, data-lane, data-edge. Đưa nguyên dòng FAIL cho agent |
| A06 FAIL | App viết cứng tên hoặc số. Bảo agent lấy từ dữ liệu |
| A10 FAIL | Có API key trong code. Xóa đi, vào AI Studio thu hồi key đó rồi tạo key mới |
| Trang trắng | Mở Console của trình duyệt, đưa dòng lỗi đỏ cho agent |
| Cổng 4173 đang dùng | Dashboard đã mở sẵn, hoặc thêm --port 5000 |

Bản dự phòng, để theo kịp lớp từ bước 10. Đổi tên thư mục cũ trước, không xóa bài đang làm:

```
mv dashboard dashboard-cu
cp -r docs/courses/tao-app/du-phong dashboard
```
