# Kiểm dữ liệu AI sinh ra

## Mục đích

AI sinh dữ liệu nhanh nhưng hay sai logic. Kiểm trước khi xuất file, nếu không dữ liệu sai sẽ làm test sai.

## Đầu vào, đầu ra

| | File | Lấy gì |
|---|---|---|
| Đầu vào | OUTPUT/test_data/vouchers.md | Dataset thực tế |
| Đầu vào | OUTPUT/test_data/boundary_negative.md | Dataset biên và sai |
| Đầu vào | OUTPUT/test_data/data_class.md | Rule từng field |
| Đầu vào | knowledge/test-data-conventions.md | Quy ước field |
| Đầu ra | OUTPUT/test_data/validation_report.md | Danh sách lỗi, kết luận |

## FACT cho dữ liệu

| | Tiêu chí | Câu hỏi | Ví dụ lỗi |
|---|---|---|---|
| F | Factual | Có đúng rule không? | Mã Percent không có trần giảm, trái rule mã % phải có trần |
| A | Accurate | Đưa vào hệ thống được không? | Mã V001 sai quy ước (dưới 5 ký tự), INSERT sẽ lỗi |
| C | Complete | Có thiếu gì không? | 5 bản ghi thiếu lượt dùng, cột bắt buộc |
| T | Testable | Biết được kết quả đúng sai không? | Giá trị giảm 10.5 nhưng chưa rõ hệ thống có nhận số lẻ |

## FACT chỉ áp cho dataset thực tế

Dataset biên và sai cố ý vi phạm rule. Với bảng này chỉ kiểm: mỗi bản ghi sai hoặc chạm biên đúng 1 field, có Test Purpose, không trùng điểm test.

## 5 loại lỗi hay gặp

| Loại | Ví dụ |
|---|---|
| LOGIC | Lượt đã dùng lớn hơn giới hạn lượt dùng |
| RULE | Mã Percent giá trị 150 |
| DATE | Ngày hết hạn đã qua nhưng Active |
| FORMAT | Trộn 2026-01-15 và 15/01/2026 |
| NULL | Mã voucher NULL trong dataset thực tế |

## Cách làm

1. Kiểm từng bản ghi theo F, A, C, T.
2. Mỗi lỗi ghi 1 dòng.
3. Kết luận: DAT nếu không có lỗi, KHONG_DAT nếu có.
4. Dòng Duyệt ghi CHUA_DUYET. Ghi xong thì dừng, chờ người duyệt. Người duyệt xong mới xuất file.
5. Người dùng báo đã duyệt: sửa vouchers.md và boundary_negative.md theo cột Gợi ý sửa, rồi đổi dòng Duyệt thành DA_DUYET. Sửa xong kiểm lại riêng các bản ghi vừa sửa. Dòng Kết luận giữ nguyên, vì đó là kết quả lần kiểm. Kết luận DAT thì chỉ đổi dòng Duyệt.

## Khuôn đầu ra

```markdown
# Validation Report: dữ liệu test voucher

| # | Bảng | Bản ghi | Field | Lỗi | Loại | FACT | Gợi ý sửa |
|---|---|---|---|---|---|---|---|

Kết luận: DAT / KHONG_DAT
Duyệt: CHUA_DUYET / DA_DUYET
```

Hai dòng Kết luận và Duyệt viết đúng mẫu, không in đậm, không thêm chữ phía sau.

## Lỗi hay gặp khi kiểm

| Lỗi | Sửa |
|---|---|
| Kiểm dataset biên như dataset thực tế | Bảng biên cố ý sai, chỉ kiểm mục đích |
| Chỉ ghi "có lỗi" | Ghi rõ bản ghi, field, gợi ý sửa |
| AI tự sửa khi chưa được duyệt | Chỉ báo. Người duyệt xong mới sửa |

## Dùng cho phần sau

- Dữ liệu đã duyệt mới được xuất CSV, SQL, JSON.
