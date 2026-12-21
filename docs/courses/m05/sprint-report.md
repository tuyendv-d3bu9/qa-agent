# Sprint QA Report

## Mục đích

Tổng kết chất lượng cả sprint để PM quyết có release không, và team biết sprint sau cần làm gì.

## Đầu vào, đầu ra

| | File | Lấy gì |
|---|---|---|
| Đầu vào | INPUT/sprint/sprint_data.json | sprint_name, total_test_cases, passed, failed, blocked, bugs, previous_sprint |
| Đầu vào | OUTPUT/reports/rca.md | Prevention, nếu có |
| Đầu vào | OUTPUT/reports/log_summary.md | Số liệu chạy test tự động, nếu có |
| Đầu vào | OUTPUT/coverage_review.md | Chỗ test còn thiếu, nếu có |
| Đầu ra | OUTPUT/reports/sprint_report.md | Sprint QA Report |

Mỗi bug trong bugs có: id, title, severity, status, feature.

## 5 mục

| Mục | Ghi gì |
|---|---|
| Sprint Metrics | Số test case, passed, failed, blocked, pass rate. Bug theo Severity, theo tính năng, theo trạng thái |
| Trend Analysis | So với sprint trước: tăng, giảm bao nhiêu |
| Risk Assessment | Rủi ro khi release: bug chưa fix, tính năng nhiều bug, chỗ test còn thiếu |
| Recommendation | Việc cụ thể cần làm |
| Appendix | Danh sách bug đầy đủ |

## Recommendation phải cụ thể

| Không viết | Viết |
|---|---|
| Cần cải thiện quality | Thêm test case boundary cho hàm tính discount ở Function D |
| Test kỹ hơn | Bổ sung test số lẻ cho rule làm tròn D11 trước sprint sau |
| Cần chú ý Search & Filter | Fix 3 bug MAJOR Search & Filter trước khi mở rộng bộ lọc |

## Cách làm

1. Tính số liệu từ dữ liệu đầu vào. Pass rate = passed / total_test_cases.
2. So với previous_sprint. Không có dữ liệu sprint trước thì ghi KHONG_CO_DU_LIEU, không đoán xu hướng.
3. Risk: bắt đầu từ bug CRITICAL chưa fix.
4. Recommendation: mỗi dòng 1 việc, nói rõ ở đâu.

## Khuôn đầu ra

```markdown
# Sprint QA Report: <sprint_name>

## Sprint Metrics
| Chỉ số | Giá trị |
|---|---|

## Trend Analysis
| Chỉ số | Sprint trước | Sprint này | Thay đổi |
|---|---|---|---|

## Risk Assessment
| Rủi ro | Mức | Căn cứ |
|---|---|---|

## Recommendation
1.

## Appendix
| ID | Title | Severity | Status | Feature |
|---|---|---|---|---|
```

Mức rủi ro: CAO, TB, THAP.

## Ví dụ ShopGo

| Chỉ số | Giá trị |
|---|---|
| Test case | 200: 156 passed, 30 failed, 14 blocked |
| Pass rate | 78% (156/200) |
| Bug | 12: 6 CRITICAL, 4 MAJOR, 2 MINOR |
| Bug chưa fix khi release | 3, nặng nhất là CRITICAL ở Function D |

| Rủi ro | Mức | Căn cứ |
|---|---|---|
| Release còn 1 bug CRITICAL tính sai tiền giảm ở Function D | CAO | BUG-07, status Open |

## Lỗi hay gặp

| Lỗi | Sửa |
|---|---|
| Số liệu không khớp dữ liệu đầu vào | Tính lại, đối chiếu tổng |
| Trend tự đoán khi không có sprint trước | Ghi KHONG_CO_DU_LIEU |
| Recommendation chung chung | Ghi việc, ở đâu, trước khi nào |
| Risk không có căn cứ | Mỗi rủi ro gắn bug ID hoặc số liệu |

## Dùng cho phần sau

- PM dùng để quyết release.
- Module 6: workflow tự chạy report sau mỗi lần chạy test.
