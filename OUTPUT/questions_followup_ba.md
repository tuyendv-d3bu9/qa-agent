# Câu Hỏi Bổ Sung Gửi BA: Function D, Áp Dụng Mã Giảm Giá

Khi viết test case cho ô "Mã giảm giá", QA thấy 7 chỗ (M01 đến M07) mà các câu BA đã trả lời vênh nhau hoặc còn thiếu một chi tiết, và 1 trường hợp chưa có câu trả lời (Q-D09-03), nên chưa xác định được kết quả mong đợi. Nhờ BA chọn một phương án cho mỗi câu ở mục 1 và trả lời theo dạng `Q-M06-01: A`. Nếu không phương án nào đúng, BA ghi rõ quy tắc thay cho chữ cái.

Trong bảng, "tạm tính" là tiền hàng chưa gồm phí ship. Các con số ghi "Ví dụ" chỉ để minh họa, không phải quy tắc của ShopGo.

## 1. Câu hỏi

| ID | Mâu thuẫn | Chủ đề | Câu hỏi | Phương án trả lời |
|---|---|---|---|---|
| Q-M06-01 | M06 | Nơi tính tiền giảm (rủi ro bảo mật) | Q-D21-02 đã trả lời: "Dùng giá trị giao diện gửi lên". Trong khi đó Q-D02-01 (trần giảm), Q-D11-01 (làm tròn) và Q-D12-01 (tiền giảm tối đa bằng tạm tính) đều đặt giới hạn cho số tiền giảm.<br>Hậu quả nếu dùng giá trị giao diện gửi lên: người dùng có thể sửa số tiền giảm trong request trước khi tới máy chủ, và máy chủ không phát hiện được số tiền sai các giới hạn trên.<br>**Khi nhận yêu cầu, máy chủ xử lý số tiền giảm do giao diện gửi lên thế nào?** | A. Máy chủ tự tính, bỏ qua giá trị gửi từ giao diện<br>B. Dùng giá trị giao diện gửi lên, không tính lại<br>C. Máy chủ tự tính rồi so với giá trị gửi lên, lệch thì từ chối |
| Q-M01-01 | M01 | Mã cố định lớn hơn tiền hàng | Q-D12-01 đã trả lời: "Tiền giảm tối đa bằng tạm tính tiền hàng (tiền hàng sau giảm về 0đ)". Q-D20-01 lại trả lời: "Giảm trừ vào tổng giá trị đơn hàng (bao gồm cả tiền hàng và phí vận chuyển)".<br>Ví dụ: tạm tính 100.000đ, phí ship 30.000đ, mã giảm 120.000đ, còn dư 20.000đ.<br>**Phần giá trị mã còn dư sau khi trừ hết tiền hàng có được trừ tiếp vào phí ship không?** | A. Không, tiền giảm tối đa bằng tạm tính (ví dụ: khách trả 30.000đ)<br>B. Có, tiền giảm tối đa bằng tổng đơn gồm phí ship (ví dụ: khách trả 10.000đ) |
| Q-M02-01 | M02 | Thời điểm giữ lượt dùng mã | Q-D14-01 đã trả lời: "Tạm giữ lượt khi bấm Áp dụng mã thành công và trừ chính thức khi Đặt hàng thành công". Q-D18-01 (mã còn 1 lượt, 2 khách cùng bấm Đặt hàng) lại trả lời: "Đơn hàng nào ghi nhận trước tại máy chủ sẽ áp dụng thành công, đơn hàng sau báo lỗi mã đã hết lượt", tức là cả 2 khách đều đã áp được mã.<br>**Khi mã còn 1 lượt và khách thứ nhất đã Áp dụng thành công nhưng chưa Đặt hàng, khách thứ hai có áp được mã đó không?** | A. Không, lượt đã được giữ cho khách thứ nhất, khách thứ hai bị báo hết lượt ngay khi bấm Áp dụng<br>B. Có, chưa giữ lượt khi Áp dụng, hai khách chỉ tranh lượt khi bấm Đặt hàng |
| Q-M03-01 | M03 | Mã Freeship: cơ sở tính 200.000đ | Q-D01-01 đã trả lời: "Có hỗ trợ mã Freeship (nhưng mặc định áp dụng cho hóa đơn từ 200.000đ)", chưa nói "hóa đơn" gồm những gì. Q-D03-01 trả lời đơn tối thiểu của mã so trên "Tổng tiền đơn hàng (đã bao gồm phí vận chuyển)", chưa rõ có dùng cho mức 200.000đ này không.<br>**Mức 200.000đ của mã Freeship so với số tiền nào?** | A. Tạm tính tiền hàng, chưa gồm phí ship<br>B. Tổng tiền đơn hàng, đã gồm phí ship |
| Q-M03-02 | M03 | Mã Freeship: đúng bằng 200.000đ | Q-D01-01 đã trả lời: "từ 200.000đ". Q-D03-02 trả lời đơn tối thiểu của mã là "Lớn hơn hoặc bằng", chưa rõ có dùng cho mức 200.000đ này không.<br>**Hóa đơn đúng bằng 200.000đ có dùng được mã Freeship không?** | A. Có (điều kiện >= 200.000đ)<br>B. Không (điều kiện > 200.000đ) |
| Q-M03-03 | M03 | Mã Freeship: mức tối thiểu riêng | Q-D01-01 đã trả lời: "mặc định áp dụng cho hóa đơn từ 200.000đ". Spec Function D lại nêu mỗi mã có mức riêng: "Mã chỉ dùng được khi đơn hàng đạt giá trị tối thiểu quy định của mã".<br>**Khi một mã Freeship có cấu hình mức tối thiểu riêng khác 200.000đ, hệ thống dùng mức nào?** | A. Luôn dùng 200.000đ, bỏ qua mức riêng<br>B. Dùng mức riêng, 200.000đ chỉ dành cho mã không cấu hình mức riêng<br>C. Hóa đơn phải đạt cả hai mức |
| Q-M04-01 | M04 | Cơ sở tính tiền giảm của mã % | Q-D02-01 đã trả lời: "Có trần giảm tối đa (cấu hình theo từng mã cụ thể)", không nói % tính trên số tiền nào; chỉ phương án không được chọn của câu này ghi "tỷ lệ % trên tổng tiền hàng". Q-D20-01 lại trả lời tiền giảm (cả % và cố định) trừ vào "tổng giá trị đơn hàng (bao gồm cả tiền hàng và phí vận chuyển)".<br>Ví dụ: tạm tính 300.000đ, phí ship 30.000đ, mã giảm 10%, chưa chạm trần.<br>**Tỷ lệ % của mã được nhân với số tiền nào?** | A. Tạm tính tiền hàng, chưa gồm phí ship (ví dụ: giảm 30.000đ)<br>B. Tổng tiền đơn hàng, đã gồm phí ship (ví dụ: giảm 33.000đ) |
| Q-M05-01 | M05 | Mã giới hạn sản phẩm hoặc danh mục | Q-D08-01 đã trả lời: "Áp dụng cho toàn bộ sản phẩm trong giỏ hàng". Q-D08-02 (mã giới hạn phạm vi, giỏ lẫn sản phẩm ngoài phạm vi) lại trả lời: "Không cho áp mã", tức là có loại mã giới hạn phạm vi.<br>**ShopGo có loại mã chỉ dùng cho một số sản phẩm hoặc danh mục không?** | A. Không, mọi mã đều áp dụng cho toàn bộ giỏ hàng<br>B. Có, một số mã được cấu hình giới hạn theo sản phẩm hoặc danh mục |
| Q-M07-01 | M07 | Lượt tạm giữ khi khách gỡ mã | Bỏ qua câu này nếu Q-M02-01 chọn B.<br>Q-D14-01 đã trả lời: "Tạm giữ lượt khi bấm Áp dụng mã thành công". Q-D17-01 trả lời: "khi bấm vào thì gỡ mã và tính lại tổng tiền ban đầu", không nói lượt đang giữ ra sao.<br>**Khi khách gỡ mã, lượt đang tạm giữ có được nhả lại không?** | A. Có, nhả ngay khi gỡ mã<br>B. Không nhả ngay (BA ghi rõ giữ đến khi nào) |
| Q-M07-02 | M07 | Lượt tạm giữ khi hết phiên đăng nhập | Bỏ qua câu này nếu Q-M02-01 chọn B.<br>Q-D14-01 đã trả lời: "Tạm giữ lượt khi bấm Áp dụng mã thành công". Q-D16-03 trả lời khi phiên hết hạn: "Mất mã, khách phải áp lại", không nói lượt đang giữ ra sao.<br>**Khi khách mất mã do hết phiên, lượt đang tạm giữ có được nhả lại không?** | A. Có, nhả ngay khi hết phiên<br>B. Không nhả ngay (BA ghi rõ giữ đến khi nào) |
| Q-M07-03 | M07 | Lượt tạm giữ khi mã bị thay bằng mã khác | Bỏ qua câu này nếu Q-M02-01 chọn B.<br>Q-D14-01 đã trả lời: "Tạm giữ lượt khi bấm Áp dụng mã thành công". Q-D09-02 trả lời: "Tự động ghi đè mã mới thay thế mã cũ nếu mã mới hợp lệ", không nói lượt của mã cũ ra sao.<br>**Khi mã B thay thế mã A, lượt đang tạm giữ của mã A có được nhả lại không?** | A. Có, nhả ngay khi mã B được áp<br>B. Không nhả ngay (BA ghi rõ giữ đến khi nào) |
| Q-M07-04 | M07 | Lượt tạm giữ khi đơn xuống dưới mức tối thiểu | Bỏ qua câu này nếu Q-M02-01 chọn B.<br>Q-D14-01 đã trả lời: "Tạm giữ lượt khi bấm Áp dụng mã thành công". Q-D16-01 trả lời: "Tự động hủy áp dụng mã và thông báo đơn hàng không còn đủ điều kiện hưởng ưu đãi", không nói lượt đang giữ ra sao.<br>**Khi mã tự bị hủy do đơn dưới mức tối thiểu, lượt đang tạm giữ có được nhả lại không?** | A. Có, nhả ngay khi mã bị hủy<br>B. Không nhả ngay (BA ghi rõ giữ đến khi nào) |
| Q-M07-05 | M07 | Áp lại mã đã gỡ hoặc đã mất | Câu này cần trả lời dù Q-M02-01 chọn phương án nào.<br>Q-D06-01 đã trả lời mỗi tài khoản được áp dụng thành công một mã "Tối đa 1 lần duy nhất". Q-D16-03 lại trả lời: "Mất mã, khách phải áp lại", tức là khách áp chính mã đó lần thứ hai.<br>**Lần áp mã thành công nhưng chưa Đặt hàng (sau đó gỡ mã hoặc mất mã) có tính vào giới hạn 1 lần mỗi tài khoản không?** | A. Không tính, chỉ tính khi Đặt hàng thành công, khách áp lại được mã đó<br>B. Có tính, khách không áp lại được mã đó |
| Q-D09-03 | Không có | Nhập mã B không hợp lệ khi đang có mã A | Q-D09-02 đã trả lời: "Tự động ghi đè mã mới thay thế mã cũ nếu mã mới hợp lệ", chưa nói trường hợp mã mới không hợp lệ.<br>**Khi đơn đang áp mã A mà khách nhập mã B không hợp lệ rồi bấm Áp dụng, mã A được xử lý thế nào?** | A. Giữ nguyên mã A, chỉ báo lỗi cho mã B<br>B. Gỡ mã A và báo lỗi cho mã B |

## 2. Phần đang chờ và nơi nhập câu trả lời (dành cho QA)

Mã TI lấy từ `OUTPUT/test_ideas.md`, mã SC lấy từ `OUTPUT/test_scenarios.md` mục 4a. Các mã TI có dấu (*) chỉ được ghi là đang chờ trong `OUTPUT/test_cases.md`, mục "Idea chưa viết được". Riêng TI-27 (nhập mã sai nhiều lần) không phụ thuộc Q-M06-01: Q-D21-01 đã trả lời "Không giới hạn số lần nhập mã sai", nên QA cần quyết định có tiếp tục chờ hay không.

| Mâu thuẫn | Test idea đang chờ | Scenario đang chờ | Nhập câu trả lời vào Q-ID gốc |
|---|---|---|---|
| M06 | TI-28, TI-27 (*) | SC-11 | Q-M06-01 vào Q-D21-02 |
| M01 | TI-23 | SC-05 | Q-M01-01 vào Q-D12-01 và Q-D20-01 |
| M02 | TI-26, TI-36 | SC-16, SC-19 | Q-M02-01 vào Q-D14-01 và Q-D18-01 |
| M03 | TI-03 | SC-09 | Q-M03-01, Q-M03-02, Q-M03-03 gộp vào Q-D01-01 |
| M04 | TI-02, TI-21 (*), TI-22 (*), TI-41 (*) | SC-03, SC-21 | Q-M04-01 vào Q-D02-01 và Q-D20-01 |
| M05 | TI-09, TI-10 | SC-10 | Q-M05-01 vào Q-D08-01 và Q-D08-02 |
| M07 | TI-30, TI-43, TI-44 | SC-20, SC-22, SC-25 | Q-M07-01 vào Q-D17-01<br>Q-M07-02 vào Q-D16-03<br>Q-M07-03 vào Q-D09-02<br>Q-M07-04 vào Q-D16-01<br>Q-M07-05 vào Q-D06-01 |
| Không có (Q-D09-03) | Chưa có, xem GAP-05 trong `OUTPUT/coverage_review.md` | Chưa có | Q-D09-03 gộp với Q-M07-03 vào Q-D09-02 |

Lệnh nhập, chạy từ gốc repo:

```
node qa-system/tools/gate.js answer --id <Q-ID> --answer "<nội dung>" --by "<người trả lời>"
```

- `<Q-ID>` là mã gốc ở cột cuối (ví dụ `Q-D21-02`). Các mã `Q-M..` và `Q-D09-03` không có trong `knowledge/gate_status.json` nên lệnh sẽ báo lỗi.
- Lệnh ghi đè câu trả lời cũ. Nhập câu trả lời đầy đủ: phần cũ còn đúng cộng với phần BA vừa chốt.
- Q-D20-01 nhận câu trả lời của cả M01 và M04, Q-D01-01 nhận cả 3 câu của M03, Q-D09-02 nhận cả Q-M07-03 và Q-D09-03. Đợi đủ câu trả lời rồi nhập một lần, nếu không lần sau sẽ xóa nội dung lần trước.
- Với mâu thuẫn có 2 Q-ID gốc, kiểm cả hai để hai câu trả lời không còn vênh nhau.

**Cảnh báo:** không chạy `gate.js init` với file này. Lệnh `init` tạo lại `knowledge/gate_status.json` từ đầu và xóa toàn bộ 36 câu đã trả lời.
