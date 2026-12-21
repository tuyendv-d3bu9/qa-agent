# Release Note

## Mục đích

Báo cho người không làm kỹ thuật biết bản phát hành có gì mới, đã sửa gì, còn vấn đề gì và cách tránh.

## Đầu vào, đầu ra

| | File | Lấy gì |
|---|---|---|
| Đầu vào | INPUT/sprint/sprint_data.json | release_version, new_features, bug_fixes, known_issues (kèm workaround) |
| Đầu vào | OUTPUT/reports/bug_reports.md | Bug đã fix và chưa fix |
| Đầu ra | OUTPUT/reports/release_note.md | Release Note |

## Người đọc

PM, Business, khách hàng. Không biết code, không cần biết nguyên nhân kỹ thuật.

## 4 mục

| Mục | Ghi gì |
|---|---|
| Tính năng mới | Người dùng làm được gì mới |
| Cải thiện | Đã sửa gì, nói theo trải nghiệm người dùng |
| Known Issues | Vấn đề còn tồn tại khi release |
| Workaround | Cách tạm tránh cho từng Known Issue |

## Quy tắc vàng

Viết theo việc người dùng thấy, không theo code.

| Không viết | Viết |
|---|---|
| Làm tròn số float sai | Hệ thống tính giảm giá voucher chưa chính xác trong một số trường hợp, đã khắc phục |
| Fix race condition API wishlist | Danh sách yêu thích cập nhật ngay, không cần tải lại trang |
| Optimize query filter | Bạn có thể lọc sản phẩm theo giá nhanh hơn |

## Cách làm

1. Lấy danh sách tính năng mới, bug đã fix, bug chưa fix.
2. Viết lại từng dòng theo góc nhìn người dùng.
3. Mỗi Known Issue phải có Workaround. Chưa có thì ghi [CAN_BO_SUNG].
4. Đọc lại, gạch mọi từ kỹ thuật.

## Khuôn đầu ra

```markdown
# Release Note: <tên dự án> <release_version>

## Tính năng mới
## Cải thiện
## Known Issues
| Vấn đề | Workaround |
|---|---|
```

## Ví dụ ShopGo

```markdown
# Release Note: ShopGo v3.2

## Tính năng mới
- Bạn có thể áp mã giảm giá nhanh hơn ở bước Thanh toán.

## Cải thiện
- Hệ thống tính giảm giá voucher chưa chính xác trong một số trường hợp, đã khắc phục.

## Known Issues
| Vấn đề | Workaround |
|---|---|
| Biểu tượng trái tim chưa đổi màu ngay sau khi thêm vào Danh sách yêu thích | Tải lại trang để thấy trạng thái mới |
```

Tên dự án lấy từ knowledge/_system_map.json mục project_conventions.project_name.

## Lỗi hay gặp

| Lỗi | Sửa |
|---|---|
| Còn từ kỹ thuật | Hỏi lại: khách hàng có hiểu không |
| Known Issue không có Workaround | Bổ sung hoặc ghi [CAN_BO_SUNG] |
| Giấu bug chưa fix | Bug chưa fix khi release phải có trong Known Issues |
| Nói quá, kiểu "hoàn hảo", "100%" | Viết đúng việc đã làm |

## Dùng cho phần sau

- Gửi kèm khi xin signoff release ở phần Communication.
