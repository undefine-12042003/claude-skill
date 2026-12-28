# Nền tảng, công nghệ, thiết bị

Phiên bản và khả năng plugin thay đổi nhanh. Trước khi chốt, tra lại trang chính thức. Số liệu dưới đây tra ngày 28/12/2026.

## Chọn công nghệ
| Phương án | Khi nào chọn | Đánh đổi |
|---|---|---|
| **Flutter** (mặc định) | Cần đủ Android, iOS, macOS, Windows, Linux từ một mã nguồn | Phải học Dart; vài plugin thiếu Linux/macOS |
| Kotlin/Compose Multiplatform | Đội đã mạnh Kotlin | Kiểm tra độ chín từng target |
| React Native + Electron/Tauri | Đội web/React | Thực tế là hai lớp vỏ, tích hợp thiết bị làm hai lần |
| PWA | Quản trị, báo cáo, QR order | Trình duyệt hạn chế máy in, USB, chạy nền |

Gợi ý: Flutter cho app bán hàng và KDS, web cho QR order và quản trị.

## Phiên bản Flutter 3.50 hỗ trợ
Android API 24–37 · iOS 15–27 · Windows 10, 11 · macOS 12–27 · Debian 10–13 · Ubuntu 20.04–24.04 LTS. macOS Intel đang bị loại bỏ dần.
Nguồn: https://docs.flutter.dev/reference/supported-platforms

Máy POS Android giá rẻ hay chạy Android cũ. Hỏi phiên bản trước khi nhận việc.

## Cấu trúc dự án
```
lib/
  core/      tiền, thời gian, lỗi, theme, breakpoint
  domain/    đơn, thanh toán, ca, quyền (Dart thuần, có test)
  data/      SQLite, API, hàng đợi đồng bộ
  devices/   printer/, scanner/, drawer/, card_terminal/ (interface + bản theo hệ)
  features/  tables/ order/ checkout/ shift/ kds/ reports/ settings/
```
`domain` không import Flutter để chạy test nhanh. `features` chỉ gọi interface trong `devices`, không kiểm tra hệ điều hành rải rác trong giao diện.

## Build từng hệ
| Hệ | Lệnh | Cần máy | Phát hành |
|---|---|---|---|
| Android | `flutter build appbundle` / `apk` | bất kỳ | Google Play; APK cho máy POS không có Play |
| iOS | `flutter build ipa` | macOS + Xcode | App Store/TestFlight, cần tài khoản Apple Developer |
| macOS | `flutter build macos` | macOS | Ký + notarize, DMG hoặc Mac App Store |
| Windows | `flutter build windows` | Windows + Visual Studio C++ | MSIX hoặc bộ cài; ký số để tránh cảnh báo SmartScreen |
| Linux | `flutter build linux` | Linux | .deb, AppImage, Flatpak |

Không build chéo được iOS/macOS từ Windows. Dùng CI có runner macOS, Windows, Linux.

## Lưu ý theo hệ
- **Android:** giữ màn hình sáng, chế độ kiosk (lock task), xin quyền Bluetooth lúc chạy, USB OTG. Sunmi/iMin có SDK máy in riêng.
- **iOS/iPadOS:** không có USB tự do tới máy in; ưu tiên LAN hoặc BLE. Khai báo `NSLocalNetworkUsageDescription`, `NSBluetoothAlwaysUsageDescription`. Hỗ trợ Split View và cả hai chiều xoay.
- **macOS:** bật entitlement mạng (client, và server nếu làm máy chủ trong quán); thanh menu, ⌘; cửa sổ tối thiểu 900×600.
- **Windows:** thử ở 100%, 125%, 150% scaling; màn hình phụ cho khách; khởi động cùng máy là tùy chọn.
- **Linux:** quyền cổng serial (nhóm `dialout`), udev cho USB; thử cả X11 và Wayland.

## Máy in nhiệt
Ví dụ khả năng gói `unified_esc_pos_printer` 3.4.0 (https://pub.dev/packages/unified_esc_pos_printer):

| Kết nối | Android | iOS | Windows | Linux | macOS |
|---|---|---|---|---|---|
| LAN | ✓ | ✓ | ✓ | ✓ | ✓ |
| Bluetooth Classic | ✓ | – | ✓ | – | – |
| BLE | ✓ | ✓ | ✓ | – | – |
| USB | ✓ OTG | – | ✓ spooler | ✓ serial | ✓ serial |

→ **LAN, cổng 9100, là lựa chọn chung cho cả 5 hệ.** Đặt IP tĩnh hoặc giữ DHCP cho máy in. Tự gói máy in sau interface của mình để đổi plugin không phải sửa app.

- Khổ 80mm thường 576 điểm, 58mm thường 384 điểm; cho chỉnh.
- Tiếng Việt: dựng bill thành ảnh rồi in raster. Chia ảnh thành dải nhỏ, nhất là với BLE.
- Hàng đợi in lưu xuống đĩa: chờ → đang in → xong/lỗi, có in lại. Mất kết nối giữa chừng thì không biết chắc đã in, nên hỏi người dùng và in chữ "IN LẠI".
- Mở két thường qua máy in bill (lệnh kick). Ghi nhật ký mọi lần mở két không gắn đơn.
- Máy in tem hay dùng TSPL/ZPL, không phải ESC/POS. Tách driver.

## Quét mã vạch
Máy quét USB/Bluetooth thường giả làm bàn phím. Bắt phím toàn cục, nhận là quét khi các ký tự cách nhau rất ngắn và kết thúc bằng Enter. Bộ gõ tiếng Việt (Telex) có thể làm hỏng mã: cho cấu hình máy quét sang chế độ serial/COM hoặc nhắc tắt bộ gõ. Điện thoại dùng camera.

## Nhiều máy trong quán
Bắt đầu với đồng bộ qua cloud. Cần chạy khi mất Internet mà các máy vẫn thấy nhau thì chọn một máy thu ngân làm máy chủ LAN; ghép máy bằng mã QR có token, mã hóa kết nối. Đừng làm P2P đa chủ ở bản đầu.
