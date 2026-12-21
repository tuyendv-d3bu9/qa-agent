# Tóm tắt log test

## Mục đích

Log Playwright dài hàng trăm dòng. Tóm lại để biết bao nhiêu test lỗi, lỗi vì sao, có chung nguyên nhân không.

## Đầu vào, đầu ra

| | File | Lấy gì |
|---|---|---|
| Đầu vào | INPUT/sprint/test_log.txt | Output Playwright của Function D, Search & Filter, Wishlist |
| Đầu ra | OUTPUT/reports/log_summary.md | Tóm tắt log |

## 4 phần

| Phần | Ghi gì |
|---|---|
| Tổng số | Passed, failed, skipped |
| Test failed | Tên test, lý do ngắn |
| Pattern | Các test failed có chung nguyên nhân hay module không |
| Recommendation | Nên xem gì trước |

## Quy tắc

- Dưới 300 từ.
- Số liệu đếm đúng từ log, không ước lượng.
- Pattern phải có số: ví dụ "5/6 test failed đều liên quan module tính discount".
- Lý do failed, skipped lấy từ dòng lỗi hoặc ghi chú skipped trong log. Log không ghi rõ thì ghi KHONG_RO.

## Cách làm

1. Đếm passed, failed, skipped từ từng dòng kết quả. Đối chiếu với dòng tổng cuối log, lệch thì ghi cả hai.
2. Mỗi test failed: lấy tên test, module (theo tên file spec), lý do từ dòng Error ngay dưới.
3. Gom test failed theo module và theo lý do. Nhóm lớn nhất là Pattern, ghi dạng a/b.
4. Recommendation: nên xem module nào, hàm nào trước, dựa trên Pattern.

## Khuôn đầu ra

```markdown
# Log Summary: <tên lần chạy>

## Tổng số
| Passed | Failed | Skipped | Tổng |
|---|---|---|---|

## Test failed
| Test | Module | Lý do |
|---|---|---|

## Pattern
## Recommendation
```

## Ví dụ ShopGo

| Test | Module | Lý do |
|---|---|---|
| ap ma 20% cho don 199.000d | Function D | Expected "40.000đ", Received "3.980đ" |

Pattern: 5/6 test failed thuộc Function D, đều sai số tiền giảm của mã %.

## Lỗi hay gặp

| Lỗi | Sửa |
|---|---|
| Tổng số không khớp log | Đếm lại |
| Lý do failed tự suy | Lấy từ dòng lỗi, không rõ thì KHONG_RO |
| Pattern không có số | Ghi bao nhiêu trên bao nhiêu |
| Chép lại cả log | Chỉ giữ dòng cần thiết |

## Dùng cho phần sau

- Bug report lấy lỗi mới từ test failed.
- Sprint Report lấy số liệu chạy test.
- Module 6: log từ Playwright chạy tự động.
