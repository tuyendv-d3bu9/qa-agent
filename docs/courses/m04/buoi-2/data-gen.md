# Đặc tả tool data-gen.js

File: qa-system/qa-test-data/tools/data-gen.js. Chỉ agent qa-test-data dùng.

## Tool làm gì

AI đọc test case rồi viết schema: cần mấy bản ghi, field nào lấy từ đâu. Tool đọc schema, sinh dữ liệu bằng thư viện @faker-js/faker, tự kiểm, rồi ghi file. AI không gõ tay bản ghi nào.

## Luật chung

- Node, CommonJS. Chỉ dùng @faker-js/faker (`faker`, `fakerVI`), fs, path.
- Mọi đường dẫn tính từ thư mục đang đứng (process.cwd()), không tính từ vị trí file tool.
- Không viết cứng tên dự án, feature, field. Field lấy từ knowledge/_data_spec.json.
- Không dùng eval, không dùng Function.
- Có lỗi thì in `LOI: <lý do>` ra stderr, không ghi file, thoát mã 1. Không đoán, không trả thiếu bản ghi.

## Lệnh

| Lệnh | Kết quả |
|---|---|
| --schema <file> | Sinh dữ liệu, in ra màn hình, mặc định json |
| --format md, csv, sql, json | Chọn định dạng |
| --out <file> | Ghi ra file, tự tạo thư mục. In ra JSON: written, count. Schema có groups thì thêm tc_linked, tc_missing |
| --seed <số>, --run-date <YYYY-MM-DD> | Ghi đè seed, run_date trong schema |
| --list-needs-data | Từ OUTPUT/test_cases.json, in JSON { total, items }, mỗi item có id, priority, test_data |
| --lookup-tc <ID> | In JSON 1 test case, lấy ở by_id của OUTPUT/test_cases.json |
| --lookup-sc <ID> | In JSON 1 scenario, lấy ở test_scenarios.by_id của OUTPUT/test_design_index.json |
| --lookup-spec <khóa> | In giá trị của khóa trong knowledge/_data_spec.json |

ID, khóa không có, tham số lạ: báo lỗi.

seed bắt buộc, là số nguyên. Gọi seed cho cả `faker` và `fakerVI`. Cùng schema, cùng seed, cùng run_date thì ra y hệt.

run_date không có thì lấy hôm nay theo GMT+7: cộng 7 giờ vào Date.now() rồi lấy ngày UTC. Không dùng múi giờ của máy.

## 3 loại schema

Dataset thực tế, có `groups`:

```json
{
  "entity": "voucher", "seed": 42, "run_date": "2026-12-16",
  "groups": [
    { "count": 2, "note": "Sắp hết hạn", "tc": ["VOUCHER-001"],
      "fields": { "status": "const:Active", "expiry_date": "gen:date_rel(0,7)" } }
  ]
}
```

- `entity`: khóa trong specs của _data_spec.json. Field không ghi trong `fields` thì tự lấy `spec:<entity>.<field>`.
- `count` mặc định 1. `note`, `tc` không bắt buộc.
- Khóa chính (primary_key) không trùng giữa mọi nhóm. Trùng thì sinh lại bản ghi đó, tối đa 500 lần, vẫn trùng thì báo lỗi.
- Mỗi ID trong `tc` phải có trong OUTPUT/test_cases.json. tc_linked: các ID đã ghi, không trùng. tc_missing: ID trong needs_data_ids chưa được ghi. Schema không có `tc` nào và chưa có test_cases.json thì cả hai là mảng rỗng.

Dataset biên và sai, có `cases`:

```json
{
  "entity": "voucher", "seed": 42, "run_date": "2026-12-16",
  "base": { "code": "gen:template(BIEN{n})", "discount_type": "const:Percent" },
  "cases": [
    { "data_class": "INVALID", "test_purpose": "Giá trị giảm dưới min 1 đơn vị",
      "overrides": { "discount_value": "calc:spec:voucher.discount_value(Percent).min - 1" } }
  ]
}
```

- Thứ tự ghi đè: spec của entity, `base`, `setup` của ca (không bắt buộc), `overrides` của ca.
- `setup`: đổi các field hợp lệ khác để đặt tình huống, ví dụ đổi sang loại khác. `overrides`: đúng 1 field đang test.
- Tool tự đánh số B-01, B-02...
- Báo lỗi khi: overrides không đúng 1 field, data_class ngoài BOUNDARY, INVALID, NULL_EMPTY, SPECIAL, thiếu test_purpose, 2 ca trùng test_purpose.

Dữ liệu tự do, có `table` và `fields`, không cần spec:

```json
{ "table": "customers", "seed": 42, "count": 3, "fields": { "name": "gen:name_vn", "phone": "gen:phone_vn" } }
```

Field lạ, không có trong spec của entity: báo lỗi.

## 4 tiền tố

Giá trị nào trong schema cũng có 1 trong 4 tiền tố. Thiếu thì báo lỗi.

| Tiền tố | Khi nào dùng |
|---|---|
| gen: | Chỉ cần giống thật |
| spec: | Theo rule trong _data_spec.json |
| calc: | Tính từ giá trị khác |
| const: | Ghi thẳng |

gen:

| Viết | Ra |
|---|---|
| gen:name_vn | Họ và tên bằng fakerVI |
| gen:address_vn | `<số nhà> đường <họ tên>, <thành phố>`, số nhà 1 đến 999, tên và thành phố bằng fakerVI. Không dùng streetAddress vì ra lẫn tiếng Anh |
| gen:phone_vn | 10 số, bắt đầu 03, 05, 07, 08, 09 |
| gen:email | Email tên miền example (faker.internet.exampleEmail), chữ thường |
| gen:money_vnd(min,max,bước) | Số tiền chia hết cho bước. Mặc định 10000, 500000, 1000 |
| gen:int(min,max) | Số nguyên. Mặc định 0, 100 |
| gen:date_rel(a,b) | Ngày từ run_date + a đến run_date + b. Mặc định 0, 90 |
| gen:enum(a,b,c) | 1 trong các giá trị, đọc như const: |
| gen:string(regex) | Chuỗi theo regex, bỏ ^ và $ |
| gen:uuid | UUID |
| gen:template(SALE{discount_value}) | Thay {field} bằng giá trị field cùng bản ghi. {field:k} chia 1000. {n} là số thứ tự bản ghi trong cả file, 3 chữ số |

spec:
- `spec:voucher.code`: sinh theo field. `spec:voucher.code.maxLength`: lấy đúng giá trị đó. `spec:voucher.discount_value(Percent).min`: lấy ở variant.
- Không có khóa thì báo lỗi.

calc:
- `run_date`, `run_date + 3d`, `run_date - 1d`: ra ngày.
- `+ - * /` và ngoặc trên số, `spec:<khóa>`, `row.<field>` (field cùng bản ghi). Ví dụ `calc:row.usage_limit - 3`.
- `repeat("A", spec:voucher.code.maxLength + 1)`: lặp chuỗi.

const:
- `const:NULL` ra null, `const:EMPTY` ra chuỗi rỗng, số viết trần ra số (có số 0 thừa ở đầu như 007 thì giữ là chuỗi), `const:"10"` ra chuỗi, còn lại giữ nguyên chữ.

## Sinh theo spec

Đọc mỗi field trong _data_spec.json:

| Khóa | Nghĩa |
|---|---|
| type | string, enum, integer, number, date |
| variant_by, variants | Field này đổi theo field khác. Lấy giá trị của field variant_by, ghép phần variants tương ứng đè lên spec chung |
| value | Giá trị cố định, null là để trống |
| default | Có thì dùng luôn khi sinh. Không dùng khi kiểm |
| min, max, max_ref | Rule. max_ref: không lớn hơn field kia |
| min_days, max_days | Rule của ngày, tính từ run_date |
| gen_min, gen_max, gen_step, gen_min_days, gen_max_days | Chỉ dùng khi sinh, để ra giá trị hay gặp. Có thì ưu tiên hơn min, max, step, min_days, max_days. Không dùng khi kiểm |

Khi sinh: value trước, rồi default, rồi theo type. Có max_ref thì max là giá trị field kia, có thêm gen_max thì lấy số nhỏ hơn. Field kia không phải số, hoặc nhỏ hơn min, thì lấy min. Số không có max thì lấy min + 1000. Ngày thiếu đầu dưới thì lấy 0 (nếu có max_days thì lấy max_days - 30), thiếu đầu trên thì lấy đầu dưới + 90.

Quan trọng: field cần field khác (variant_by, max_ref, {field}, row.field) thì tính field kia trước, dù field kia đứng sau. Vòng tròn thì báo lỗi. Cột in ra vẫn theo thứ tự trong spec.

## Tự kiểm

Kiểm mỗi bản ghi của groups và cases theo spec đã ghép variant:

- value là null: phải để trống.
- required là true: không được null hay rỗng. Không bắt buộc mà trống thì bỏ qua.
- enum: có trong danh sách. string: đúng pattern, minLength, maxLength. integer: số nguyên.
- number, integer: đúng min, max, max_ref. date: đúng YYYY-MM-DD, đúng min_days, max_days.

Groups: có lỗi là dừng, báo nhóm nào, field nào. Cases: bỏ qua field trong overrides, field khác sai thì báo lỗi. Field overrides là field mà max_ref hoặc variant_by trỏ tới thì bỏ luôn phép so với nó (max_ref, min_days, max_days).

## Định dạng ra

| | md | csv, sql, json |
|---|---|---|
| Tên cột | label trong spec | Tên field trong spec |
| Số | 200.000. Số lẻ giữ 10.5 | 200000 |
| null, chuỗi rỗng | Ô trống. Riêng null ở field trong overrides ghi NULL | csv để trống. null: sql NULL, json null. Chuỗi rỗng: sql '', json "" |
| Giá trị enum | Giữ nguyên | Có trong danh sách thì viết thường, ngoài danh sách giữ nguyên |

md mở đầu bằng 4 dòng: tiêu đề, dòng trống, `Ngày chạy: YYYY-MM-DD`, dòng trống, rồi tới bảng.

Ở bảng dưới, <entity> là entity ghi trong schema (ví dụ voucher), không phải tên bảng SQL trong spec.

| Schema | Tiêu đề md | Cột md | Cột csv, sql, json |
|---|---|---|---|
| groups | # Dataset thực tế: <entity> | Các field, Ghi chú | Các field |
| cases | # Dataset biên và dữ liệu sai: <entity> | #, các field, Lớp, Test Purpose | id, các field, data_class, test_purpose |
| table | # Dữ liệu: <table> | Các field, tên giữ nguyên | Các field |

Ghi chú: ghép note và `Dùng cho <ID>, <ID>`, nối bằng `. `. Thiếu phần nào bỏ phần đó.

csv: ô có dấu phẩy, nháy kép, xuống dòng thì bọc nháy kép, nháy kép bên trong nhân đôi. sql: mỗi bản ghi 1 dòng INSERT, tên bảng là `entity` trong spec (schema tự do thì là table), chuỗi bọc nháy đơn, nháy đơn bên trong nhân đôi. json: mảng object.
