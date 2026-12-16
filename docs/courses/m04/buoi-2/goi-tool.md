# Mục "Gọi tool" cho 5 skill của qa-test-data

Mỗi phần dưới đây là nguyên văn mục "## Gọi tool" của 1 skill.

## Skill realistic-dataset

```markdown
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
```

## Skill boundary-negative-dataset

```markdown
## Gọi tool

Bản ghi do tool sinh, AI không gõ tay. Tool tự đánh số B-xx và báo lỗi nếu 1 bản ghi sai quá 1 field.

1. Xem biên: `node qa-system/qa-test-data/tools/data-gen.js --lookup-spec <entity>`. Chỉ min, max, max_ref, minLength, maxLength, min_days, max_days là biên. Các khóa bắt đầu bằng gen_ không phải biên.
2. Viết OUTPUT/test_data/boundary.schema.json: entity, run_date giống dataset.schema.json, seed 42, base là 1 bản ghi hợp lệ dùng const:, riêng khóa dùng gen:template(BIEN{n}). cases là các ca.
3. Mỗi ca có data_class, test_purpose, overrides đúng 1 field. Cần loại khác thì đổi các field hợp lệ trong setup.

| Cần | Viết ở overrides |
|---|---|
| Tại biên | spec:<entity>.<field>.min |
| Ngay ngoài biên | calc:spec:<entity>.<field>.max + 1 |
| Biên theo loại | calc:spec:<entity>.<field>(<Loại>).min - 1 |
| Quá độ dài | calc:repeat("A", spec:<entity>.<field>.maxLength + 1) |
| Ngày hôm qua | calc:run_date - 1d |
| Bỏ trống | const:NULL |
| Sai định dạng, ký tự lạ | const:SALE@20, const:10.5 |

4. Có đủ mục "Dataset biên bắt buộc có" của knowledge/test-data-conventions.md, mỗi ví dụ 1 ca.
5. Chạy: `node qa-system/qa-test-data/tools/data-gen.js --schema OUTPUT/test_data/boundary.schema.json --format md --out OUTPUT/test_data/boundary_negative.md`
6. Tool báo LOI thì sửa schema rồi chạy lại. Không sửa tool, không sửa boundary_negative.md bằng tay.
```

## Skill data-validation

```markdown
## Gọi tool

Tool đã kiểm khoảng giá trị, định dạng, ngày, khóa trùng. AI kiểm phần tool không hiểu: đủ tình huống bắt buộc chưa, có giống thật không, bản ghi gắn test case có đúng điều kiện trong test case không.

1. Mở test case đã gắn ở cột Ghi chú bằng `node qa-system/qa-test-data/tools/data-gen.js --lookup-tc <ID>` để đối chiếu.
2. Cột Gợi ý sửa ghi sửa nhóm nào hoặc ca nào trong file .schema.json.
3. Người dùng đã duyệt: sửa file .schema.json, chạy lại đúng lệnh sinh dataset.md hoặc boundary_negative.md. Không sửa file .md dữ liệu bằng tay.
```

## Skill structured-export

```markdown
## Gọi tool

Đã DA_DUYET thì chạy 4 lệnh, không tự viết file:

1. `node qa-system/qa-test-data/tools/data-gen.js --schema OUTPUT/test_data/dataset.schema.json --format csv --out OUTPUT/test_data/dataset.csv`
2. `node qa-system/qa-test-data/tools/data-gen.js --schema OUTPUT/test_data/dataset.schema.json --format sql --out OUTPUT/test_data/dataset.sql`
3. `node qa-system/qa-test-data/tools/data-gen.js --schema OUTPUT/test_data/dataset.schema.json --format json --out OUTPUT/test_data/dataset.json`
4. `node qa-system/qa-test-data/tools/data-gen.js --schema OUTPUT/test_data/boundary.schema.json --format csv --out OUTPUT/test_data/boundary_negative.csv`

Cùng schema, cùng seed nên 4 file khớp với 2 file .md đã duyệt. Không đổi schema, seed, run_date ở bước này.
```

## Skill data-traceability

```markdown
## Gọi tool

1. Danh sách test case cần dữ liệu: `node qa-system/qa-test-data/tools/data-gen.js --list-needs-data`.
2. Nối theo cột Ghi chú của dataset.md: bản ghi ghi "Dùng cho <ID>" thì nối với test case đó.
3. Test case chưa được nối: tìm bản ghi phù hợp trong boundary_negative.md, không có thì ghi THIEU_DU_LIEU.
```
