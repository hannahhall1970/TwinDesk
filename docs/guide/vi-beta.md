# TwinDesk tiếng Việt (beta) — macOS + Android

Bản phát triển dựa trên TwinDesk 3.3.4, giữ GPL-3.0 và upstream. Ngôn ngữ Tiếng Việt (beta) được chọn trong General / Chung › Language / Ngôn ngữ hoặc theo hệ điều hành vi. Phạm vi tại checkpoint này: desktop 2.786 bản dịch + 37 mục kỹ thuật giữ nguyên / 2.823; Android 1.443 + 14 / 1.457; TwinDesk Web 616 + 6 / 622. Cả ba catalog gốc đủ khóa (4.902/4.902). Rà soát tiếp phát hiện 923 khóa mở rộng trong các locale pt-BR/he upstream chưa nằm trong en, cộng 3 nhãn native đã xác minh. Rà soát lời gọi dịch tĩnh tìm thêm 2 khóa âm thanh Linux. Tiếng Việt có 928/928 mục mở rộng (914 dịch + 14 giữ nguyên), tổng 5.830/5.830 khóa đã kiểm kê. Strict gate PASS. Đây không phải nghiệm thu toàn bộ giao diện; nhãn Deck mặc định lưu trong cấu hình và chuỗi động/hardcode cần rà riêng. Chưa nghiệm thu ngôn ngữ, chuỗi ngoài catalog và giao diện trên thiết bị thật. iOS chưa Việt hóa.

## Gán phím chơi game Android trên Mac

1. Ghép nối Android và thiết lập wireless debugging như hướng dẫn upstream. Mở một ứng dụng Android trong cửa sổ riêng bằng Apps.
2. Nhấn **Gán phím / Keymap (F9)**. Chạm chuột vào vị trí nút cảm ứng trong cửa sổ, rồi nhấn phím cần gán. Lặp lại cho từng nút. Nhấn nhãn đã gán để xóa, hoặc Xóa tất cả để đặt lại. Esc thoát chế độ sửa.
3. Nhấn **Game (F8)** để bật/tắt điều khiển bằng phím. F10 ẩn/hiện nhãn trong chế độ Game. Có thể giữ nhiều phím; một phím tương ứng một điểm chạm. Không có macro hay tự động hóa chơi game.
4. Ví dụ Head Soccer: A = trái, D = phải, J = Power, K = Kick, Space = Jump. Tọa độ do người dùng chọn, lưu riêng theo package của ứng dụng, tương đối với vùng video. Nên gán lại nếu trò chơi thay đổi vị trí nút.

Phạm vi MVP: cửa sổ ứng dụng Android trên macOS, chưa áp dụng cho cửa sổ phản chiếu toàn bộ điện thoại, iOS, Windows hoặc Linux. Chế độ Game mặc định tắt khi mở cửa sổ. Nhả các điểm chạm khi mất focus, đổi kích thước hoặc thoát chế độ. Chưa nghiệm thu trên Mac mini/điện thoại thật hoặc xác nhận khả năng nhận đa điểm của từng game.

## Tiêu chí Việt hóa 100% (bắt buộc trước khi phát hành)

- Toàn bộ nội dung giao diện do ứng dụng quản lý trên macOS, Android và TwinDesk Web: nhãn, mô tả, lỗi, hướng dẫn, menu, popup, quyền, thông báo, tooltip, trạng thái rỗng và trợ năng.
- Không dịch tên thiết bị/ứng dụng do người dùng đặt, đường dẫn, mã giao thức hay nội dung từ game. Các tên riêng, chuẩn kỹ thuật và phím vật lý giữ nguyên phải được liệt kê riêng trong `shared/lang/vi-preserve.json`. Không tính chuỗi tiếng Anh sao chép nguyên văn là bản dịch.
- Chạy `node shared/tools/vi-coverage.js --missing` để thấy từng khóa còn thiếu. `node shared/tools/vi-coverage.js --strict` bắt buộc trả exit 0 trước khi gọi bản Việt hóa hoàn chỉnh. Kiểm tra dấu tiếng Việt, nghĩa, biến nội suy, ký hiệu và giao diện thật vẫn là điều kiện nghiệm thu riêng. Bộ test shared/test/vi-coverage.js trong workflow Test bắt buộc đủ cả ba catalog; chưa xác minh workflow chạy trên GitHub hoặc tích hợp riêng vào workflow build. Bản hiện tại vẫn là beta.
- Không phát triển thêm tính năng tay cầm vật lý hoặc Bluetooth gamepad; giữ nguyên tính năng upstream hiện có để không gây regression. Chỉ ưu tiên bàn phím và chuột; joystick ảo WASD là ánh xạ bàn phím sang cảm ứng, không cần tay cầm.

## Roadmap đề xuất

- Rà soát chuỗi ngoài catalog, hiệu đính thuật ngữ và layout theo từng module; xác minh bản cài native.
- Nghiệm thu Head Soccer: giữ trái/phải và nhảy/sút, gán lại, mở lại profile, chuyển cửa sổ.
- Hỗ trợ profile xuất/nhập và nhiều layout cho cùng một app; joystick ảo WASD bằng bàn phím, cài đặt nhãn và độ mờ.
- Chế độ phản chiếu toàn màn hình có keymap; kiểm tra hiệu năng USB/Wi-Fi trước khi tối ưu.
- Cập nhật từ upstream bằng nhánh riêng, kiểm tra regression trước khi phát hành DMG/APK.


## Nguồn tham chiếu

- [QtScrcpy key mapping](https://github.com/barry-ran/QtScrcpy/blob/dev/docs/KeyMapDes.md): profile JSON, phím ánh xạ vào thao tác chạm, điều khiển di chuyển.
- [scrcpy control](https://github.com/Genymobile/scrcpy/blob/master/doc/control.md): giao thức và thao tác nhập liệu của Android.
- [Weblate checks](https://docs.weblate.org/en/latest/user/checks.html): kiểm tra chuỗi chưa dịch, biến nội suy, tính nhất quán, không thay thế hiệu đính.
- [Android localization](https://developer.android.com/guide/topics/resources/localization) và [pseudolocales](https://developer.android.com/guide/topics/resources/pseudolocales): kiểm tra tài nguyên và lỗi bố cục.
