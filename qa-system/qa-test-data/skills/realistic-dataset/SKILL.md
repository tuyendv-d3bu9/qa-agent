---
name: realistic-dataset
description: Sinh dataset sát nghiệp vụ từ lớp VALID. Dùng ở qa-test-data bước 2, ghi OUTPUT/test_data/dataset.md.
---

# Dataset sát nghiệp vụ

## Mục đích

Sinh bộ dữ liệu giống thật để test luồng bình thường. Dữ liệu giả, nhưng nhìn như dữ liệu thật của hệ thống đang test.

## Đầu vào, đầu ra

| | File | Lấy gì |
|---|---|---|
| Đầu vào | OUTPUT/test_data/data_class.md | Lớp VALID của từng field |
| Đầu vào | knowledge/test-data-conventions.md | Field, mục "Dataset thực tế bắt buộc có", mục "Thế nào là sát nghiệp vụ" |
| Đầu vào | knowledge/_data_spec.json | Spec field và `variants` để tool tự sinh giá trị mặc định |
| Đầu vào | OUTPUT/test_cases.json | Các test case `[CAN_DU_LIEU]` (`--list-needs-data`, `--lookup-tc`) |
| Đầu vào | OUTPUT/test_design_index.json | Vùng rủi ro P1 và scenario cần ưu tiên dữ liệu |
| Đầu ra | OUTPUT/test_data/dataset.schema.json | Schema khai báo các nhóm dữ liệu (`groups`) |
| Đầu ra | OUTPUT/test_data/dataset.md | Bảng dữ liệu do tool sinh, từ 20 bản ghi trở lên |

## Thế nào là sát nghiệp vụ

| Điểm | Nên | Không nên |
|---|---|---|
| Field khóa | Đúng quy ước, gợi nhớ nghiệp vụ | Đánh số máy móc: X001, X002 |
| Giá trị số | Mức hay gặp ngoài đời | Toàn cực trị, toàn số tròn |
| Ngày | Quanh ngày chạy, khớp với trạng thái | Năm 2030, ngày đã qua mà vẫn còn hiệu lực |
| Độ đa dạng | Mỗi giá trị của field Danh sách đều có mặt, nhiều mức | 20 bản ghi giống hệt nhau |
| Tình huống tự nhiên | Có bản ghi gần biên nghiệp vụ, theo quy ước | Toàn bản ghi "đẹp" |

Mức cụ thể của dự án đang test nằm ở mục "Thế nào là sát nghiệp vụ" trong knowledge/test-data-conventions.md.

## Cách làm

1. Lấy ngày chạy làm mốc (`run_date`, mặc định GMT+7 nếu không truyền). Ngày tính từ mốc này.
2. Sinh từ 20 bản ghi.
3. Mỗi giá trị của field Danh sách (`enum`) có ít nhất 1 bản ghi; làm đủ mục "Dataset thực tế bắt buộc có" trong knowledge/test-data-conventions.md.
4. Mọi giá trị nằm trong khoảng hợp lệ ở cột Rule của data_class.md và spec trong knowledge/_data_spec.json.
5. Đọc các nhu cầu `[CAN_DU_LIEU]` từ `--list-needs-data` và `--lookup-tc <ID>`. Mỗi điều kiện dữ liệu thuộc bản ghi của feature có ít nhất 1 nhóm/bản ghi khớp.
6. AI chỉ thiết kế `OUTPUT/test_data/dataset.schema.json`, không gõ tay bản ghi hay tự format bảng: tool `data-gen.js` tự giữ thứ tự cột, tên label, dấu chấm phân cách nghìn (`200.000`), ô trống cho `null`, chống trùng khóa chính và tự kiểm toàn bộ rule.

## Gọi tool

Bản ghi do tool sinh, AI không gõ tay. Mục này quyết định cách ghi file, mục Cách làm quyết định nội dung.

1. Xem test case cần gì: `node qa-system/qa-test-data/tools/data-gen.js --list-needs-data`. Cần Precondition, Steps thì `--lookup-tc <ID>`. Vùng P1 xem ở OUTPUT/test_design_index.json.
2. Gom các test case cần cùng loại bản ghi vào 1 nhóm. Điều kiện về dữ liệu không thuộc bản ghi của feature (tài khoản, giỏ hàng, địa chỉ, môi trường) thì bỏ qua, bước truy vết sẽ ghi THIEU_DU_LIEU.
3. Viết OUTPUT/test_data/dataset.schema.json: entity là khóa trong specs của knowledge/_data_spec.json, seed 42, run_date là ngày chạy, groups là các nhóm. Tổng count từ 20. Mỗi nhóm có note nói rõ tình huống, tc là các test case dùng được mọi bản ghi của nhóm.
4. Field nào để tool tự sinh thì không ghi. Chỉ ghi field quyết định tình huống. Khóa thì nhóm nào cũng ghi, không ghi sẽ ra chuỗi ngẫu nhiên. Test case cần bản ghi còn lượt, còn hạn thì ghi rõ 2 field đó, vì tool tự sinh có thể ra bản ghi hết lượt:

| Cần | Viết |
|---|---|
| Giá trị cố định của tình huống | const:Active |
| Khóa gợi nhớ, khớp giá trị | gen:template(SALE{discount_value}), gen:template(GIAM{discount_value:k}K) |
| Khóa theo dịp | gen:enum(TETSALE,NOEL2026). Khóa có số tiền hoặc số % thì dùng gen:template, để khóa khớp giá trị |
| Còn lượt | calc:row.usage_limit - 50, hoặc gen:int(0,90) |
| Ngày quanh ngày chạy | gen:date_rel(0,7), calc:run_date, calc:run_date - 1d |
| Liên quan field khác | calc:row.usage_limit, calc:row.usage_limit - 3 |

5. Có đủ mục "Dataset thực tế bắt buộc có" của knowledge/test-data-conventions.md, mỗi dòng ít nhất 1 nhóm. Nhóm nào cần giá trị trên danh sách nào thì ghi const: cho field đó, không để ngẫu nhiên.
6. Chạy: `node qa-system/qa-test-data/tools/data-gen.js --schema OUTPUT/test_data/dataset.schema.json --format md --out OUTPUT/test_data/dataset.md`
7. Tool báo LOI thì sửa schema rồi chạy lại. Không sửa tool, không sửa dataset.md bằng tay.
8. Đọc tc_missing trong kết quả: test case nào có bản ghi hợp mà chưa gắn thì gắn thêm. Còn lại là test case không cần bản ghi của feature, ví dụ cần mã không tồn tại, để nguyên.

## Khuôn đầu ra

Dùng khuôn assets/dataset.md

## Ví dụ

Ví dụ với dự án mẫu ShopGo, feature voucher, 2 bản ghi:

| Mã | Loại | Giá trị giảm | Trần giảm | Đơn hàng tối thiểu | Ngày hết hạn | Lượt dùng | Đã dùng | Trạng thái | Ghi chú |
|---|---|---|---|---|---|---|---|---|---|
| SALE15 | Percent | 15 | 50.000 | 200.000 | 2026-12-31 | 500 | 120 | Active | Mã % phổ biến |
| GIAM50K | Fixed | 50.000 | | 300.000 | 2026-12-10 | 200 | 195 | Active | Sắp hết hạn, còn dưới 5% lượt |

## 5 bẫy khi AI sinh dữ liệu

| Bẫy | Ví dụ với dự án mẫu ShopGo | Tránh |
|---|---|---|
| Lặp đơn điệu | 5 mã cùng giảm 10%, cùng tối thiểu 200.000đ | Yêu cầu đa dạng hóa |
| Phi thực tế | Mã VOUCHER1, giảm 500% | Nói rõ quy ước và khoảng hợp lệ |
| Sai logic ngày | Hết hạn năm 2030, hoặc đã qua mà Active | Cho mốc ngày cụ thể |
| Sai loại | Mã Fixed nhưng ghi giá trị là 20% | Nói rõ rule từng loại |
| Thiếu tình huống tự nhiên | Không mã nào gần hết lượt | Yêu cầu số lượng cụ thể |
