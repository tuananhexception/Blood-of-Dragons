# Dongloan: Blood of Dragons · Lạc Hồng Tướng

A Vietnamese-inspired 3D action RPG with sprite-stacked weapons, mounted combat and ten battlefields. Open [index.html](index.html) in a modern browser. Rebuild with `cd Forge3D && python pack.py`.

![Binh khí](DongLoan-3D-binh-khi.png)

Game hành động một người cho trình duyệt hỗ trợ WebGL 2 và DecompressionStream. Đông Loan, Đông Lan Loạn cùng các tướng địch là bối cảnh hư cấu lấy cảm hứng từ thời Tống. File index.html chứa cả game, hình và âm thanh tổng hợp. Mở bằng trình duyệt hiện đại có bật tăng tốc đồ họa. Chơi ngang để dùng hai ngón cái. Nếu đang cầm dọc, khung chơi tự quay ngang. Nếu điện thoại mở HTML dưới dạng văn bản thì cần mở qua trình duyệt hoặc máy chủ web tĩnh. Đây là game web.

## Xem chuyển động vũ khí

Sau khi chọn tướng, vào **Luyện võ → Diễn võ**. Trên bàn phím, nhấn H rồi Y. Tướng sẽ tự lặp lại bộ chiêu trên sân tập trống. Chạm vũ khí ở hàng dưới và chọn Liên kích, Chiêu, Nộ hoặc Long Mã. Mỗi lần chọn sẽ phát lại từ tư thế chuẩn bị. Mặc định tốc độ ở đây là 0,44 lần. Có thể dừng giữa cú chém, kéo để đổi góc nhìn và chụm hai ngón để thu phóng.

| Chức năng trong Diễn võ | Phím |
|---|---|
| Liên kích, Chiêu, Nộ, Long Mã | J, K, U, G |
| Chuyển tốc độ, dừng hoặc tiếp tục | T, Space |
| Đổi vũ khí | 1–5 hoặc Q/E |
| Quay về võ đài có lính tập | Esc hoặc Y |

Thanh Kiếm thẳng hai lưỡi và Thanh Đao cong là hai mẫu ở cùng ô đầu. Chọn ô này lần nữa hoặc nhấn lại phím 1 để đổi mẫu khi đang ở võ đài hoặc chiến trường. Hai mẫu dùng chung nâng cấp, chiêu và sát thương. Chọn vũ khí giữa đòn sẽ áp dụng ở đòn tiếp theo. Ở Lò rèn, chạm lại món đang dùng vẫn là nâng cấp.

### Cách dựng các động tác

- Trong *Melee Weapons Animation Tutorial* (00:00–00:06), các ví dụ minh họa đường cung của đầu vũ khí, chuyển trọng tâm và độ trễ khi thu đòn. Thanh Kiếm có nhịp rút tay, bước chém, xoay cổ tay và hãm kiếm. Thiết Chùy có nhịp gồng lâu hơn, bổ xuống và khựng ở điểm chạm.
- Đoạn 01:21–01:22 trong *Weapon Master* cho thấy cán dài đi từ sau vai lên cao, quật xuống rồi thuận đà đổi hướng. Nộ Phá Sơn dùng nhịp này để nối cú giáng chùy, hất lên và nhảy nện. Đoạn 01:41–01:42 có động tác lộn xoay và hai tay vung lệch pha. Nộ Lạc Hồng Vũ dùng hai cung đao riêng khi xoay người.
- Các chuyển động được dựng lại bằng tư thế và mốc thời gian. Toàn bộ hoạt ảnh do game tính trong lúc chạy. Video minh họa được ghi từ chính game qua kịch bản điều khiển trong preview.py.

## Bắt đầu trong một phút

1. Chạm chọn Thiên Sơn hoặc Ngọc Lan. Cả hai dùng chung kho đồ, cấp độ và tiến trình. Trong thành, mở Tạm dừng rồi chọn Đổi tướng.
2. Vào Luyện võ để thử miễn phí cả năm vũ khí, ngựa và các chiêu nộ. Chạm Ngựa rồi chạm Long Mã để xem ngựa chồm lên, phi xuyên địch và giáng đòn khi tiếp đất. Rời võ đài để quay lại.
3. Ở Đông Loan, chạm tên quầy phía dưới. Tướng tự đi tới NPC. Chạm một hàng để mua. Với 820 đồng ban đầu, bạn có thể mua Thiết Chùy (150), Xích Phong (190), Giáp vảy (330) và sáu bình thuốc (140), còn 10 đồng.
4. Chọn Xuất trận. Trên bản đồ Sơn Hà, chọn một địa danh rồi Dịch chuyển. Bến Lau là màn dễ nhất. Nên mua thuốc và rèn vũ khí trước khi đến Đông Lan Loạn.
5. Mở bản đồ nhỏ ở góc phải để đổi vùng hoặc Về thành. Sau mỗi đợt thắng, game lưu đợt kế tiếp làm điểm tái đấu riêng cho chiến trường đó. Dịch chuyển giữa chừng sẽ bỏ phần đợt đang đánh. Sau khi thắng trùm, bạn có thể chơi lại từ đợt đầu.

## Điều khiển

| Thao tác | Điện thoại | Bàn phím / chuột |
|---|---|---|
| Di chuyển | Cần bên trái hoặc chạm đất | WASD, phím mũi tên |
| Xoay, chỉnh độ nghiêng | Kéo trên khoảng trống | Kéo chuột, Z và X xoay ngang |
| Thu phóng | Chụm hoặc tách hai ngón ở vùng trống | Con lăn |
| Đặt lại camera sau lưng | Tâm ngắm cạnh bản đồ nhỏ | C |
| Bám theo, tự đánh | Chạm kẻ địch, đẩy cần để hủy | Nhấp địch, giữ Shift để hướng về địch gần |
| Liên kích, chiêu mạnh | Giữ Đánh, chạm Chiêu | J, K |
| Lộn chém, bổ từ trên cao | Nhảy rồi Đánh hoặc Chiêu | I rồi J hoặc K |
| Né, đột kích | Né rồi Đánh | Space rồi J |
| Đỡ, phản công | Giữ Đỡ hoặc bấm sát lúc trúng đòn cam | L |
| Nộ | Chạm Nộ khi thanh xanh dương đầy | U |
| Đổi vũ khí | Chạm ô phía dưới | 1 đến 5 hoặc Q và E |
| Lên hoặc xuống ngựa | Nút ngựa | G |
| Hồi máu | Bình đỏ, mỗi lần hồi 85 HP | R |
| Bản đồ, túi, tạm dừng | Các nút phía trên | Tab, B, Esc |
| Luyện võ, âm thanh | Menu tạm dừng | H, M |

Thanh đỏ là máu, thanh xanh lục là thể lực. Chờ một nhịp để hồi sức sau khi né hoặc tung chiêu. Đòn tím của trùm xuyên đỡ, cần lướt né. Phản đòn cam đúng lúc làm trùm mất thế. Trên ngựa, né thành cú húc và nộ của mọi vũ khí chuyển thành Long Mã. Để trở lại chiêu nộ của vũ khí hãy xuống ngựa. Trong Luyện võ có thể bấm R để lập lại trận và T để xem chậm.

| Vũ khí | Chiêu mạnh | Nộ đi bộ |
|---|---|---|
| Thanh Kiếm hoặc Thanh Đao | Bổ dọc | Truy Ảnh |
| Thiết Chùy | Khai Sơn | Phá Sơn |
| Song Nỗ | Tán Tiễn | Song Nỗ |
| Thiết Thương | Đột Kích | Long Thương |
| Song Đao | Hỏa Luân | Lạc Hồng Vũ |

Tại Lò rèn, chạm món đã sở hữu để cầm lên. Chạm lại món đang dùng để nâng cấp. Mỗi lần rèn tăng 13% sát thương cơ bản, tối đa +2. Dược đường cho mang tối đa 12 bình. Giáp tăng máu và giảm sát thương. Xích Phong và Hỏa Kỳ tăng tốc di chuyển và lực húc.

## Chiến trường

| Vùng | Trùm | HP | Đợt quân trước trùm |
|---|---|---:|---:|
| Bến Lau | Lục Thủy | 400 | 2 |
| Đồi Trúc | Đàm Phong | 550 | 2 |
| Trại Đá | Thiết Nham | 705 | 2 |
| Hồ Sen | Bạch Liên | 860 | 3 |
| Rừng Đỏ | Hỏa Diệp | 1.030 | 3 |
| Thạch Môn | Huyền Giáp | 1.220 | 3 |
| Đèo Mây | Tạ Vân | 1.400 | 3 |
| Doanh Lửa | Xích Lang | 1.590 | 4 |
| Vực Đêm | Dạ Xoa | 1.820 | 4 |
| Đông Lan Loạn | Triệu Vận | 2.150 | 5 |

Mỗi vùng là một đấu trường mở. Các vùng nước nông có thể đi qua. Nhiều vật thể trang trí cho phép đi xuyên để tránh kẹt giữa đám đông. Các trùm dùng chung một số mẫu giáp và đòn cơ sở, với phối màu, vũ khí, chuỗi đòn, tốc độ và mức sát thương phối hợp theo từng vùng. Năm trùm sau có giai đoạn thứ ba khi còn 24% máu.

## Hiệu năng và dữ liệu

Trong menu tạm dừng, chạm Hình ảnh để chọn chế độ Nhẹ. Chế độ này giảm độ phân giải cảnh, giảm chi tiết ở xa và giới hạn 30 hình/giây. Tùy chọn và dữ liệu chơi lưu trong localStorage của trình duyệt. Trình duyệt chặn lưu trữ, chế độ riêng tư, thay đổi đường dẫn hoặc xóa dữ liệu trang có thể làm mất tiến trình. Bản mobile có ô lưu riêng với khóa DongLoan.mobile.v2.

## Dựng lại

Từ thư mục Forge3D, chạy `python pack.py` bằng Python 3. Kết quả là `../index.html`. Bước này dùng thư viện chuẩn và tài nguyên đóng gói sẵn. Có thể chạy `python -m http.server 8000` ở thư mục chứa HTML để mở game trên trình duyệt trong mạng nội bộ.

- lands.js chứa thông số 10 vùng và quy tắc dựng cảnh. campaign.js xử lý NPC, kinh tế, lưu game và các đợt quân.
- battle.js mô phỏng ở 120 bước mỗi giây. arsenal.js, techniques.js và duel.js định nghĩa đòn, tư thế, nộ và trùm. Tên nội bộ axe được giữ để khớp các tệp tư thế Thiết Chùy.
- stack.js dùng WebGL 2 để chiếu điểm ảnh từ các lớp voxel với kiểm tra độ sâu. view.js điều khiển góc nhìn, tư thế và hiệu ứng. ui.js và main.js xử lý giao diện, cảm ứng và bàn phím.
- Nguồn sprite-stacking dùng VoxelVolume. Khi sửa đồ họa, cài Pillow và NumPy, đưa thư mục scripts của skill sprite-stacking vào PYTHONPATH, chạy các tệp cần thiết trong sculpt.py, forge.py, village.py, frontier.py, sky.py, terrain.py. Chạy tiếp stackpack.py rồi pack.py. contact.py tạo bảng tư thế poses.png. Game giữ mốc thời gian hiệu ứng từ pixelfx và giấy phép MIT trong LICENSE-pixelfx. Các hiệu ứng trong cảnh được vẽ bằng lớp voxel. Chỉ báo nguy hiểm, mục tiêu, viền báo mất máu và giao diện nằm trên lớp HUD.
- sculpt.py tách thân người và các tọa độ vai, tay trong rigs.json. forge.py dựng vũ khí, cánh tay và khối hiệu ứng thành các tệp PNG riêng trong strips. Mỗi lát XY được xếp từ trái qua phải theo độ cao Z, hai voxel trên một đơn vị. Trục +Y đi từ chuôi tới mũi. Tâm cầm là (0, 0, 12) theo đơn vị mô hình.
- joints.js tính trục cầm, khớp tay và góc xoay riêng của mỗi vũ khí, sau đó gom các bản sao của cùng mô hình để gửi cho WebGL. embers.js lấy mẫu chuôi và mũi theo nhịp mô phỏng 120 Hz, xếp các lát wake hoặc flare giữa các mẫu, cùng dùng bộ đệm chiều sâu với cảnh. Va chạm vẫn dùng vùng đánh theo từng chiêu. studio.js dùng cùng bộ chuyển động và hiệu ứng khi diễn võ.
- rig_test.py kiểm tra vị trí tay phụ, trục cầm, chế độ xem chậm và chuyển vũ khí. motion_test.py chụp các tư thế khi đánh. weapons.py kết xuất bảng binh khí bằng chính bộ dựng hình WebGL của game.
- Kiểm tra bằng Python Playwright với Chromium tại /usr/bin/chromium. live_test.py chạy vòng lặp thực. offline_test.py nạp nội dung HTML khi tắt mạng và thử Diễn võ bằng cảm ứng mô phỏng. mobile_test.py kiểm tra đa chạm, xoay màn hình, quầy, cưỡi ngựa, nộ và tải lại. routes.py kiểm tra tuyến đến NPC. conquest.py chạy đầu vào mô phỏng qua 10 chiến trường. tactics.js chỉ dành cho kiểm thử. preview.py cần thêm FFmpeg và NumPy, dựng các đoạn chơi bằng điều khiển theo kịch bản trong Diễn võ, võ đài và Doanh Lửa.
