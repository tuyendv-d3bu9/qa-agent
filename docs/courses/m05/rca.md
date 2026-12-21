# RCA: phân tích nguyên nhân gốc

## Mục đích

Tìm nguyên nhân gốc của bug nặng, để sửa đúng chỗ và không lặp lại. Viết cho người làm kỹ thuật.

## Đầu vào, đầu ra

| | File | Lấy gì |
|---|---|---|
| Đầu vào | OUTPUT/reports/bug_reports.md | Bug CRITICAL |
| Đầu vào | INPUT/sprint/bug_descriptions.md | Nguyên nhân kỹ thuật dev cung cấp |
| Đầu ra | OUTPUT/reports/rca.md | Mỗi bug CRITICAL 1 mục RCA |

## Release Note khác RCA

| | Release Note | RCA |
|---|---|---|
| Người đọc | PM, Business | Dev Lead, QA Lead |
| Nội dung | Có gì mới, còn gì, cách tránh | Vì sao lỗi, sửa gì, làm gì để không lặp lại |
| Từ ngữ | Không kỹ thuật | Kỹ thuật |

## 5 bước

| Bước | Trả lời |
|---|---|
| What | Chuyện gì xảy ra, ở đâu, ảnh hưởng ai, bao nhiêu |
| Why | Hỏi "vì sao" liên tiếp, tối đa 5 lần, đến khi ra nguyên nhân sửa được |
| Root Cause | Nguyên nhân gốc, 1 câu |
| Corrective Action | Sửa ngay cái gì |
| Prevention | Làm gì để lần sau không lặp lại: test, review, quy trình |

## Cách làm

1. Lấy các bug CRITICAL trong bug_reports.md. Mỗi bug 1 mục trong rca.md.
2. What: chép từ Title, Actual Result, Expected Result của bug report.
3. Why: hỏi vì sao từng lần. Câu trả lời kỹ thuật lấy từ phần nguyên nhân dev trong bug_descriptions.md. Dev chưa ghi thì dừng ở lần đó, ghi [CAN_BO_SUNG].
4. Root Cause là câu trả lời của lần Why cuối có thông tin. Chuỗi Why dừng sớm thì ghi thêm: nguyên nhân sâu hơn [CAN_BO_SUNG].
5. Corrective Action sửa Root Cause. Prevention chặn lỗi cùng loại: thêm test gì, review gì, sửa quy trình gì.
6. Mỗi Action Item có người làm và hạn. Chưa biết thì ghi [CAN_BO_SUNG].

## Ví dụ 5 Whys, bug làm tròn Function D

| Lần | Vì sao | Trả lời |
|---|---|---|
| 1 | Vì sao khách chỉ được giảm 2% | Hàm tính discount trả sai số khi tổng đơn có số lẻ |
| 2 | Vì sao hàm trả sai | Nhánh làm tròn cho số lẻ chia tỉ lệ cho 1.000 thay vì 100 |
| 3 | Vì sao nhánh đó sai mà không ai thấy | Nhánh viết thêm khi bổ sung rule làm tròn D11, review chỉ xem tổng đơn chẵn nghìn |
| 4 | Vì sao không phát hiện khi test | Không có test case boundary cho tổng đơn số lẻ |
| 5 | Vì sao không có test case đó | Rule D11 chốt sau khi test case đã viết, chưa ai cập nhật test |

Phần trả lời ở bảng trên là ví dụ minh họa. Khi chạy thật, nguyên nhân kỹ thuật phải lấy từ dev.

## Khuôn đầu ra

```markdown
# RCA

## <BUG-ID>: <Title>

### What
### Why (5 Whys)
| Lần | Vì sao | Trả lời |
|---|---|---|
### Root Cause
### Corrective Action
### Prevention
### Action Items
| # | Việc | Người làm | Hạn |
|---|---|---|---|
```

## Lỗi hay gặp

| Lỗi | Sửa |
|---|---|
| Dừng ở triệu chứng, kiểu "do code sai" | Hỏi tiếp vì sao |
| Đổ lỗi cho người | Tìm lỗ hổng trong quy trình, không tìm người |
| Prevention chung chung, kiểu "cẩn thận hơn" | Ghi việc cụ thể: thêm test gì, review gì |
| AI tự bịa nguyên nhân kỹ thuật | Nguyên nhân lấy từ dev. Chưa có thì ghi [CAN_BO_SUNG] |
| Action Items không có người làm | Mỗi việc có người và hạn |

## Dùng cho phần sau

- Sprint Report đưa Prevention vào mục Recommendation.
