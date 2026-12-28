Tạo web app 1 trang, tiếng Việt: bản đồ xem tiến độ của một hệ thống QA nhiều agent. Người xem nhìn 3 giây là biết đang tới đâu và có việc gì chờ mình.

## 1. Kỹ thuật
- Chỉ làm frontend React, TypeScript, Vite. Không tạo server, không database, không đăng nhập, không gọi Gemini API, không dùng API key.
- npm run build phải ra dist/index.html.
- Vẽ bản đồ bằng SVG tự viết. Không dùng thư viện vẽ sơ đồ, không tải font hay script từ mạng.

## 2. Dữ liệu
- Mỗi 2 giây gọi GET /api/status, nhận JSON đúng cấu trúc như mẫu ở cuối.
- Gọi không được (ví dụ đang xem trong AI Studio) thì dùng mẫu, để mẫu trong file riêng src/sample.ts. Đã từng có dữ liệu thật rồi mới mất kết nối thì giữ dữ liệu cuối và ghi "Mất kết nối".
- Không viết cứng tên dự án, tên agent, số chặng. Dữ liệu có thêm agent mới thì trang tự có thêm tuyến.
- Hiện chữ bằng cách thường của React, không dùng dangerouslySetInnerHTML.

## 3. Cách vẽ
- Kiểu bản đồ tàu điện: mỗi phần tử của lanes là 1 tuyến nằm ngang, mỗi phần tử của stages là 1 ga trên tuyến của nó.
- Mỗi id trong after là 1 đường nối từ ga đó tới ga hiện tại. Cột của ga = cột lớn nhất trong các ga ở after cộng 1; after trống thì ở cột 0.
- Hai ga cùng tuyến, cùng cột thì tách thành 2 hàng, không đè nhau. Đường nối không chạy xuyên qua ga khác trên cùng hàng.
- Trên bản đồ chỉ ghi tên tuyến và số ga (ST07 ghi 7, GATE ghi BA). Bấm vào ga mới hiện tên chặng và danh sách files.
- Có tên dự án ở đầu trang. Khung bên cạnh hiện số xong / tổng, và việc đang chờ người. Ga nào có say khác rỗng thì khi hiện trong khung có nút chép nội dung say.
- Mặc định khung hiện ga you đầu tiên, không có thì ga next đầu tiên. Người dùng đã bấm chọn ga khác thì giữ ga đó. Có nhiều ga you thì liệt kê hết, bấm vào từng ga để xem.

## 4. Quy ước bắt buộc (script chấm đọc các thuộc tính này)
- Mỗi ga đúng 1 phần tử có data-stage="<id>" và data-state="<state>".
- Mỗi tuyến đúng 1 phần tử có data-lane="<tên tuyến>".
- Mỗi đường nối đúng 1 phần tử có data-edge="<id trước>-<id sau>".
- Chỗ hiện số xong / tổng có data-done="<done>" và data-total="<total>" trên cùng 1 phần tử.
- Nút chép có data-say="<nội dung say>".
- 5 state: done là Xong, next là Tới lượt, you là Chờ bạn, wait là Chưa tới, missing là Thiếu đầu vào.

## 5. Chế độ xem thử /?demo=1
- Lấy danh sách ga từ dữ liệu, cho tất cả về wait. Mỗi 0,9 giây xử lý ga chưa done đầu tiên theo thứ tự trong stages: human là true thì thành you và dừng lại, human là false thì thành done.
- Khi đang có ga you, hiện nút "Duyệt". Bấm thì ga đó thành done và chạy tiếp. Số xong / tổng đếm theo các ga đang giả lập.
- Có nhãn "Giả lập". Nhãn này không có trong trang khi không phải demo.

## 6. Giao diện
- Màu chỉ để báo trạng thái: xanh lá là done, đen là next (gần trắng ở giao diện tối), vàng là you, xám là wait, đỏ là missing. Mỗi trạng thái có thêm hình riêng, không chỉ khác màu.
- Nền phẳng, nhiều khoảng trống. Không gradient, không emoji.
- Có giao diện sáng và tối theo máy. Màn hình hẹp thì khung thông tin lên trên, bản đồ cuộn ngang.

## 7. Animation
Chỉ chạy khi trạng thái thay đổi, không chạy ở lần tải đầu. Mỗi hiệu ứng dưới 1 giây, trừ khi ghi khác:
- Ga vừa done: nảy nhẹ, hiện dấu tích.
- Đường nối tới ga kế tiếp: tô xanh dần, có con tàu nhỏ chạy dọc theo.
- Ga you: nhịp vàng chậm, là thứ duy nhất chuyển động liên tục.
- Có tuyến mới: các ga hiện lần lượt từ trái sang.
- Xong toàn bộ: một làn sáng chạy qua các ga đúng 1 lần, tối đa 2 giây.
Máy bật prefers-reduced-motion thì tắt hết chuyển động.

## 8. Dữ liệu mẫu
