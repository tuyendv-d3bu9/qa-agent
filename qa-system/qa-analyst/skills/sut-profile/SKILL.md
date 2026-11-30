---
name: sut-profile
description: Đọc thông tin môi trường từ INPUT/moi-truong.md, mở web bằng Playwright MCP để quan sát loại ứng dụng, cách chuyển màn hình và dữ liệu lưu trên trình duyệt, rồi xuất hồ sơ hệ thống ra knowledge/_sut.json và OUTPUT/sut_profile.md để người duyệt. Skill đứng riêng, chạy độc lập ngoài Pha 1, cổng gate và Pha 2.
---

# Hồ sơ hệ thống đang kiểm thử (SUT profile)

## Mục đích

Khảo sát hệ thống đang kiểm thử (System Under Test - SUT) từ thông tin môi trường và quan sát thực tế trên trình duyệt, chuẩn hóa thành hồ sơ dùng chung tại `knowledge/_sut.json` để các agent khác đọc lại mà không tự đoán URL hay cách điều hướng.

Skill này **đứng riêng**, chạy độc lập khi cần khởi tạo hoặc cập nhật hồ sơ môi trường, không nằm trong luồng Pha 1, cổng gate, Pha 2.

## Đầu vào, đầu ra

| | File | Lấy gì |
|---|---|---|
| Đầu vào | `INPUT/moi-truong.md` | Tên hệ thống, URL, ghi chú môi trường |
| Đầu vào | `qa-system/templates/knowledge/_sut.json` | Khuôn của file đầu ra |
| Đầu ra | `knowledge/_sut.json` | Hồ sơ hệ thống, các agent khác đọc |
| Đầu ra | `OUTPUT/sut_profile.md` | Mỗi trường: giá trị, nguồn, bằng chứng. Để người duyệt |
| Đầu ra | `OUTPUT/sut/` | Ảnh chụp các màn hình chính đã đi qua |

Cần công cụ Playwright MCP để mở web và chụp màn hình.

## Các trường và nguồn

| Trường | Ý nghĩa | Lấy từ | Không chắc thì |
|---|---|---|---|
| `name` | Tên hệ thống | `INPUT/moi-truong.md` | Dừng, hỏi |
| `url` | Địa chỉ môi trường test | `INPUT/moi-truong.md` | Dừng, hỏi. Không tự đoán |
| `type` | Loại web: SPA (1 trang, đổi nội dung không tải lại) hay MPA (nhiều trang, mỗi lần chuyển tải lại) | Quan sát: chuyển màn có tải lại trang không | Giữ nguyên chỗ giữ chỗ trong khuôn |
| `routing` | Cách chuyển màn: URL có đổi theo màn không | Quan sát: thanh địa chỉ khi bấm sang màn khác | Giữ nguyên chỗ giữ chỗ |
| `storage_keys` | Dữ liệu web lưu ở trình duyệt (localStorage), ví dụ giỏ hàng | Quan sát: localStorage trước và sau khi thêm giỏ, áp mã | Để mảng rỗng |
| `constraints` | Điều agent sau phải biết để không làm sai, ví dụ web không có router thì không mở thẳng đường dẫn được, phải bấm nút | Suy ra từ `type` và `routing` | Ghi kèm `[GIẢ ĐỊNH]` |
| `ui_map` | Đường dẫn file bản đồ màn hình | Giữ nguyên khuôn | Giữ nguyên |

## Cách làm

1. Đọc `INPUT/moi-truong.md`. Không có file hoặc không có URL thì dừng, hỏi người dùng.
2. Mở URL bằng Playwright MCP. Đi qua các màn chính: trang chủ, giỏ hàng, Checkout (hoặc các màn điều hướng chính theo giao diện). Chụp mỗi màn 1 ảnh, lưu ở `OUTPUT/sut/`.
3. Quan sát để điền `type`, `routing`, `storage_keys`; suy ra `constraints` (gắn `[GIẢ ĐỊNH]` nếu chưa chắc) và giữ `ui_map` theo khuôn. Chỉ ghi điều thấy được.
4. Ghi `knowledge/_sut.json` theo khuôn `qa-system/templates/knowledge/_sut.json`. Giữ mục `_comment` của khuôn. Ô không chắc giữ nguyên chỗ giữ chỗ.
5. Ghi `OUTPUT/sut_profile.md` theo khuôn bên dưới.
6. Dừng, chờ người duyệt. Người kiểm từng dòng, mở web xem lại nếu cần.

## Quy tắc

- Chỉ mở đúng URL trong `INPUT/moi-truong.md`.
- Không nhập dữ liệu cá nhân thật, không đăng nhập bằng tài khoản thật, không thanh toán thật.
- Mỗi giá trị phải có nguồn: `INPUT`, quan sát (kèm tên ảnh), hoặc suy ra (kèm `[GIẢ ĐỊNH]`).
- Không đổi tên trường của khuôn và không xóa mục `_comment`. Các agent và công cụ khác đọc đúng tên trường này.
- Phân tích yêu cầu nghiệp vụ (Pha 1) không đọc `INPUT/moi-truong.md`. File này không phải tài liệu nghiệp vụ.

## Khuôn đầu ra

```markdown
# SUT Profile: <Tên hệ thống>

| Trường | Giá trị | Nguồn | Bằng chứng |
|---|---|---|---|

## Màn hình đã đi qua
| Màn | URL trên thanh địa chỉ | Ảnh |
|---|---|---|

## Chưa chắc
| Trường | Vì sao |
|---|---|
```
