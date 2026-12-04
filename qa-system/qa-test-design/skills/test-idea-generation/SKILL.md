---
name: test-idea-generation
description: Sinh test idea một câu (điều kiện → kết quả), mỗi idea có nguồn BR-xx, Q-xxx-xx hoặc VP-xx và nhãn lọc đề xuất, xuất OUTPUT/test_ideas.md. Dùng ở Bước 5 (Test Idea Generation) của qa-test-design, sau bước boundary-validation và trước điểm dừng để người duyệt cột Lọc; đọc OUTPUT/viewpoints.md, OUTPUT/coverage_strategy.md, knowledge/features/<feature>.md (tra features_inventory trong knowledge/_system_map.json), INPUT/ và knowledge/viewpoints.md.
---

# Sinh test idea

## Mục đích

Sinh nhiều tình huống cần test, mỗi tình huống có nguồn rõ ràng, tập trung vào các vùng rủi ro cao. Sau đó người lọc lại trước khi viết test case.

## Đầu vào, đầu ra

| | File | Lấy gì |
|---|---|---|
| Đầu vào | `OUTPUT/viewpoints.md` | 8 viewpoint, điểm chưa rõ của từng viewpoint |
| Đầu vào | `OUTPUT/coverage_strategy.md` | Vùng rủi ro P1, P2 để ưu tiên tập trung |
| Đầu vào | `knowledge/features/<feature>.md` (tra `features_inventory` trong `knowledge/_system_map.json`; dự án hiện tại: `knowledge/features/voucher.md`) | Rule đã chốt của feature đang test |
| Đầu vào | `INPUT/` | Rule gốc của feature đang test |
| Đầu ra | `OUTPUT/test_ideas.md` | Danh sách idea đã lọc |

Danh sách viewpoint: xem `knowledge/viewpoints.md`.

## Test idea khác test case

| | Test idea | Test case |
|---|---|---|
| Độ dài | 1 câu | 8 trường |
| Expected cụ thể | Chưa cần | Bắt buộc |
| Mục đích | Không bỏ sót tình huống | Chạy được, kiểm được |

## Chuỗi làm việc

```
Requirement → Viewpoint → Coverage Strategy (P1/P2) → Test idea → Người lọc → Test case
```

## Lấy idea từ đâu

| Nguồn | Ghi ở cột Nguồn | Ví dụ |
|---|---|---|
| Rule gốc trong `INPUT/` | `BR-xx` | BR-02 mã chỉ dùng khi đơn đạt tối thiểu |
| Rule đã xác nhận ở cổng chặn | `Q-xxx-xx` | Q-D03-02 đạt tối thiểu là lớn hơn hoặc bằng |
| Viewpoint chưa có nguồn nào | `VP-xx` | VP-07 ô nhập mã dùng bằng bàn phím |

Cột Ví dụ lấy từ dự án mẫu ShopGo (feature voucher), chỉ để minh họa.

Danh sách viewpoint: xem `knowledge/viewpoints.md`.

BR đánh số theo thứ tự các quy tắc gốc trong file đặc tả của feature ở `INPUT/`: BR-01, BR-02... (dự án hiện tại: thứ tự gạch đầu dòng "Các quy tắc đã nêu" trong `INPUT/Spec Function D.md`).

Đủ khi:
- Mỗi BR có ít nhất 1 idea Happy và 1 idea Negative.
- Mỗi câu hỏi đã xác nhận có ít nhất 1 idea.
- Mỗi viewpoint có ít nhất 1 idea.

Lab 3 yêu cầu từ 20 idea trở lên.

## Cách viết một idea

- 1 câu: điều kiện → kết quả.
- Có giá trị cụ thể nếu là biên.
- Ví dụ tốt (dự án mẫu ShopGo): "Đơn 199.999đ, mã yêu cầu tối thiểu 200.000đ → không áp được."
- Ví dụ kém: "Kiểm tra mã giảm giá."

## Lọc idea

| Nhãn | Khi nào |
|---|---|
| `GIU` | Có nguồn, đúng phạm vi feature đang test, không trùng |
| `BO_TRUNG` | Cùng điều kiện, cùng kết quả với idea có ID nhỏ hơn |
| `NGOAI_PHAM_VI` | Test luồng không thuộc feature đang test (ví dụ ShopGo: luồng không liên quan tới mã như chọn phương thức thanh toán, tính phí ship) |

Người lọc, không phải AI. AI có thể đề xuất nhãn, người quyết định.

## Khuôn đầu ra

Dùng khuôn `assets/test_ideas.md`.

## Ví dụ

Ví dụ với dự án mẫu ShopGo (feature voucher):

| TI-ID | Viewpoint | Test idea | Nguồn | Lọc | Lý do |
|---|---|---|---|---|---|
| TI-03 | VP-03 | Đơn đúng 200.000đ, mã tối thiểu 200.000đ → áp được | Q-D03-02 | GIU | BA xác nhận là lớn hơn hoặc bằng |
| TI-04 | VP-03 | Đơn 199.999đ, mã tối thiểu 200.000đ → không áp được | BR-02 | GIU | |
| TI-09 | VP-02 | Mã đã hết hạn → báo lỗi | BR-05 | BO_TRUNG | Trùng TI-06 |

## Lỗi hay gặp

| Lỗi | Sửa |
|---|---|
| Idea không có nguồn | Hỏi lại: dựa vào rule nào? Không có thì bỏ |
| Idea quá chung | Viết lại theo dạng điều kiện → kết quả |
| Trùng nhau đổi chữ | Cùng điều kiện, cùng kết quả là trùng |
| Lấn sang luồng ngoài feature (ví dụ ShopGo: thanh toán, ship) | Đánh `NGOAI_PHAM_VI` |
| Để AI tự lọc rồi dùng luôn | Người đọc lại cột Lọc |
