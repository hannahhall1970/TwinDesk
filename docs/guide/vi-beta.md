# TwinDesk tiếng Việt (beta) — macOS + Android

Bản phát triển dựa trên TwinDesk 3.3.4, giữ GPL-3.0 và upstream. Ngôn ngữ Tiếng Việt (beta) được chọn trong General / Chung › Language / Ngôn ngữ hoặc theo hệ điều hành vi. Phạm vi hiện tại: 699/2823 chuỗi desktop và 383/1457 chuỗi Android, cùng mô tả quyền macOS và nhãn hệ thống Android. Các chuỗi còn lại giữ tiếng Anh; chưa phải Việt hóa hoàn chỉnh. iOS và TwinDesk Web chưa Việt hóa.

## Gán phím chơi game Android trên Mac

1. Ghép nối Android và thiết lập wireless debugging như hướng dẫn upstream. Mở một ứng dụng Android trong cửa sổ riêng bằng Apps.
2. Nhấn **Gán phím / Keymap (F9)**. Chạm chuột vào vị trí nút cảm ứng trong cửa sổ, rồi nhấn phím cần gán. Lặp lại cho từng nút. Nhấn nhãn đã gán để xóa, hoặc Xóa tất cả để đặt lại. Esc thoát chế độ sửa.
3. Nhấn **Game (F8)** để bật/tắt điều khiển bằng phím. F10 ẩn/hiện nhãn trong chế độ Game. Có thể giữ nhiều phím; một phím tương ứng một điểm chạm. Không có macro hay tự động hóa chơi game.
4. Ví dụ Head Soccer: A = trái, D = phải, J = Power, K = Kick, Space = Jump. Tọa độ do người dùng chọn, lưu riêng theo package của ứng dụng, tương đối với vùng video. Nên gán lại nếu trò chơi thay đổi vị trí nút.

Phạm vi MVP: cửa sổ ứng dụng Android trên macOS, chưa áp dụng cho cửa sổ phản chiếu toàn bộ điện thoại, iOS, Windows hoặc Linux. Chế độ Game mặc định tắt khi mở cửa sổ. Nhả các điểm chạm khi mất focus, đổi kích thước hoặc thoát chế độ. Chưa nghiệm thu trên Mac mini/điện thoại thật hoặc xác nhận khả năng nhận đa điểm của từng game.

## Roadmap đề xuất

- Việt hóa các nội dung dài, lỗi, hướng dẫn; rà chính tả và layout theo từng module.
- Nghiệm thu Head Soccer: giữ trái/phải và nhảy/sút, gán lại, mở lại profile, chuyển cửa sổ.
- Hỗ trợ profile xuất/nhập và nhiều layout cho cùng một app; joystick ảo, cài đặt nhãn và độ mờ.
- Chế độ phản chiếu toàn màn hình có keymap; kiểm tra hiệu năng USB/Wi-Fi trước khi tối ưu.
- Cập nhật từ upstream bằng nhánh riêng, kiểm tra regression trước khi phát hành DMG/APK.
