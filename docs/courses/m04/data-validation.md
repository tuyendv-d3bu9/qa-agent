# Kiểm dữ liệu AI sinh ra

## Mục đích

AI sinh dữ liệu nhanh nhưng hay sai logic. Kiểm trước khi xuất file, nếu không dữ liệu sai sẽ làm test sai.

## Đầu vào, đầu ra

| | File | Lấy gì |
|---|---|---|
| Đầu vào | OUTPUT/test_data/dataset.md | Dataset thực tế |
| Đầu vào | OUTPUT/test_data/boundary_negative.md | Dataset biên và sai |
| Đầu vào | OUTPUT/test_data/data_class.md | Rule từng field |
| Đầu vào | knowledge/test-data-conventions.md | Quy ước field, mục "Dataset thực tế bắt buộc có" |
| Đầu ra | OUTPUT/test_data/validation_report.md | Danh sách lỗi, kết luận |

## FACT cho dữ liệu

| | Tiêu chí | Câu hỏi | Ví dụ với dự án mẫu ShopGo |
|---|---|---|---|
| F | Factual | Có đúng rule không? | Mã Percent không có trần giảm, trái rule mã % phải có trần |
| A | Accurate | Đưa vào hệ thống được không? | Mã V001 sai quy ước (dưới 5 ký tự), INSERT sẽ lỗi |
| C | Complete | Có thiếu gì không? | 5 bản ghi thiếu lượt dùng, cột bắt buộc. Thiếu mã Freeship mà quy ước bắt buộc có |
| T | Testable | Biết được kết quả đúng sai không? | Giá trị giảm 10.5 nhưng chưa rõ hệ thống có nhận số lẻ |

## FACT chỉ áp cho dataset thực tế

Dataset biên và sai cố ý vi phạm rule. Với bảng này chỉ kiểm: mỗi bản ghi sai hoặc chạm biên đúng 1 field, có Test Purpose, không trùng điểm test.

## 5 loại lỗi hay gặp

| Loại | Là gì | Ví dụ với dự án mẫu ShopGo |
|---|---|---|
| LOGIC | Hai field mâu thuẫn nhau | Lượt đã dùng lớn hơn giới hạn lượt dùng |
| RULE | Giá trị trái rule | Mã Percent giá trị 150 |
| DATE | Ngày không khớp trạng thái | Ngày hết hạn đã qua nhưng Active |
| FORMAT | Trộn định dạng | Trộn 2026-01-15 và 15/01/2026 |
| NULL | Thiếu giá trị bắt buộc | Mã NULL trong dataset thực tế |

## Cách làm

1. Kiểm từng bản ghi theo F, A, C, T. Kiểm cả bảng có đủ mục "Dataset thực tế bắt buộc có" không.
2. Mỗi lỗi ghi 1 dòng. Cột Bảng ghi dataset hoặc boundary_negative. Cột Bản ghi: bảng dataset ghi giá trị field khóa, bảng boundary_negative ghi số ở cột #.
3. Kết luận: DAT nếu không có lỗi, KHONG_DAT nếu có. Không có lỗi thì bảng lỗi để 1 dòng ghi KHONG_CO_LOI ở cột Lỗi.
4. Hai dòng Kết luận và Duyệt viết đúng mẫu, không in đậm, không thêm chữ phía sau.
5. Dòng Duyệt ghi CHUA_DUYET. Ghi xong thì dừng, chờ người duyệt. Người duyệt xong mới xuất file.
6. Người dùng báo đã duyệt: sửa dataset.md và boundary_negative.md theo cột Gợi ý sửa, rồi đổi dòng Duyệt thành DA_DUYET. Sửa xong kiểm lại riêng các bản ghi vừa sửa, ghi kết quả vào cột Gợi ý sửa của dòng lỗi đó: thêm "Đã sửa". Dòng Kết luận giữ nguyên, vì đó là kết quả lần kiểm. Kết luận DAT thì chỉ đổi dòng Duyệt.

## Khuôn đầu ra

```markdown
# Validation Report: dữ liệu test <tên feature>

| # | Bảng | Bản ghi | Field | Lỗi | Loại | FACT | Gợi ý sửa |
|---|---|---|---|---|---|---|---|

Kết luận: DAT / KHONG_DAT
Duyệt: CHUA_DUYET / DA_DUYET
```

## Lỗi hay gặp khi kiểm

| Lỗi | Sửa |
|---|---|
| Kiểm dataset biên như dataset thực tế | Bảng biên cố ý sai, chỉ kiểm mục đích |
| Chỉ ghi "có lỗi" | Ghi rõ bản ghi, field, gợi ý sửa |
| AI tự sửa khi chưa được duyệt | Chỉ báo. Người duyệt xong mới sửa |

## Dùng cho phần sau

- Dữ liệu đã duyệt mới được xuất CSV, SQL, JSON.
