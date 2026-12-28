---
name: log-summary
description: Phân tích và tóm tắt file log chạy test Playwright trong INPUT/sprint/test_log.txt thành OUTPUT/reports/log_summary.md dưới 300 từ gồm 4 phần (Tổng số passed/failed/skipped, Test failed, Pattern dạng a/b và Recommendation); ghi KHONG_RO khi log không nêu rõ lý do lỗi.
---

# Tóm tắt log test (Log Summary)

## Mục đích

Log Playwright dài hàng trăm dòng. Tóm tắt lại để biết bao nhiêu test lỗi, lỗi vì sao, có chung nguyên nhân hay module không và nên xem gì trước. Kết quả làm đầu vào cho Bug Report (lỗi mới từ test failed) và Sprint Report (số liệu chạy test).

## Đầu vào và đầu ra

| Loại | File | Lấy gì |
|---|---|---|
| Đầu vào | `INPUT/sprint/test_log.txt` | Output log chạy test Playwright của các module trong dự án |
| Đầu ra | `OUTPUT/reports/log_summary.md` | Báo cáo tóm tắt log dưới 300 từ |

## 4 phần bắt buộc

| Phần | Ghi gì |
|---|---|
| Tổng số | `Passed`, `Failed`, `Skipped`, `Tổng` |
| Test failed | Tên test, module (theo tên file spec), lý do ngắn |
| Pattern | Các test failed có chung nguyên nhân hay module không (dạng `a/b`) |
| Recommendation | Nên xem module nào, hàm nào trước dựa trên Pattern |

## Quy tắc

- Dưới **300 từ**.
- Số liệu đếm đúng từ log, không ước lượng. Đối chiếu với dòng tổng cuối log; nếu lệch thì ghi rõ cả hai.
- Pattern phải có số dạng `a/b` (ví dụ ShopGo: `5/6 test failed thuộc Function D, đều sai số tiền giảm của mã %`).
- Lý do failed/skipped lấy từ dòng lỗi (`Error`) hoặc ghi chú skipped trong log. Log không ghi rõ thì ghi `KHONG_RO`.

## Cách làm

1. Đếm `passed`, `failed`, `skipped` từ từng dòng kết quả trong `INPUT/sprint/test_log.txt`. Đối chiếu với dòng tổng cuối log, nếu lệch ghi cả hai.
2. Với mỗi test failed: trích tên test, module (theo tên file spec), lý do từ dòng `Error` ngay dưới (không có thì ghi `KHONG_RO`).
3. Gom nhóm các test failed theo module và theo lý do. Nhóm lớn nhất là Pattern, ghi rõ tỷ lệ `a/b`.
4. Viết Recommendation nêu nên kiểm tra module/hàm nào trước dựa trên Pattern.
5. Ghi kết quả vào `OUTPUT/reports/log_summary.md` theo khuôn `assets/log_summary.md`, kiểm tra tổng dưới 300 từ.

## Lỗi hay gặp cần tránh

| Lỗi | Cách sửa |
|---|---|
| Tổng số không khớp log | Đếm lại từng dòng và đối chiếu dòng tổng cuối |
| Lý do failed tự suy đoán | Chỉ lấy từ dòng lỗi, không rõ thì ghi `KHONG_RO` |
| Pattern không có số | Luôn ghi bao nhiêu trên bao nhiêu (`a/b`) |
| Chép lại cả log | Chỉ giữ thông tin cần thiết để dưới 300 từ |

## Khuôn đầu ra

Dùng khuôn `assets/log_summary.md`, ghi `OUTPUT/reports/log_summary.md`.
