import 'dart:math' as math;

import 'package:flutter/cupertino.dart';

Color hexColor(String hex) => Color(0xFF000000 | int.parse(hex.substring(1), radix: 16));
String colorHex(Color c) => '#${(c.toARGB32() & 0xFFFFFF).toRadixString(16).padLeft(6, '0').toUpperCase()}';

double contrast(Color a, Color b) {
  final (x, y) = (a.computeLuminance(), b.computeLuminance());
  return (math.max(x, y) + 0.05) / (math.min(x, y) + 0.05);
}

const presetColors = ['#E8638C', '#F08A5D', '#D9A020', '#2FA38A', '#4A8FE7', '#5B6EE1', '#8A6BDB', '#E5544B', '#8E8E93'];

/// Bảng màu của một chế độ. Nền, thẻ và mọi sắc độ nhấn đều tính ra từ màu chủ đạo được chọn.
class Palette {
  factory Palette(Brightness brightness, Color accent) {
    final dark = brightness == Brightness.dark;
    final base = dark ? const Color(0xFF0C0A0C) : const Color(0xFFFFFFFF);
    Color blend(double alpha, [Color? on]) => Color.alphaBlend(accent.withValues(alpha: alpha), on ?? base);
    final bg = blend(dark ? .05 : .06), bgEnd = blend(dark ? .17 : .16);
    final soft = dark ? blend(.22, const Color(0xFF171417)) : blend(.14);
    return Palette._(brightness: brightness, accent: accent, accentEnd: _deepen(accent), bg: bg, bgEnd: bgEnd, accentSoft: soft, accentText: _readable(accent, [soft, bgEnd], dark));
  }

  const Palette._({required this.brightness, required this.accent, required this.accentEnd, required this.bg, required this.bgEnd, required this.accentSoft, required this.accentText});

  final Brightness brightness;
  final Color accent;

  /// Đầu kia của chuyển sắc trên nút. Luôn đi xa màu chữ để chữ không bao giờ khó đọc hơn.
  final Color accentEnd;

  /// Nền trang chuyển nhẹ từ [bg] ở trên xuống [bgEnd] ở dưới.
  final Color bg;
  final Color bgEnd;
  final Color accentSoft;
  final Color accentText;

  bool get isDark => brightness == Brightness.dark;

  /// Thẻ trong mờ nằm trên nền trang.
  Color get card => isDark ? const Color(0x14FFFFFF) : const Color(0xC7FFFFFF);

  /// Nền ô nhập và phần phụ nằm bên trong thẻ.
  Color get surface => isDark ? const Color(0x17FFFFFF) : Color.alphaBlend(accent.withValues(alpha: .08), const Color(0xFFFFFFFF));
  Color get text => isDark ? const Color(0xFFF6F2F5) : const Color(0xFF2B2029);
  Color get text2 => isDark ? const Color(0xFFA69FA6) : const Color(0xFF5F5760);
  Color get text3 => isDark ? const Color(0xFF6A646B) : const Color(0xFFACA3AB);
  Color get income => isDark ? const Color(0xFF5CC98F) : const Color(0xFF1F7853);
  Color get danger => isDark ? const Color(0xFFFF7A71) : const Color(0xFFC9372F);
  Color get warn => isDark ? const Color(0xFFF2B84B) : const Color(0xFF9A6200);
  Color get off => isDark ? const Color(0xFF3D383D) : const Color(0xFFE2DAE0);
  Color get onAccent => on(accent);

  LinearGradient get fill => LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [accent, accentEnd]);
  LinearGradient get softFill => LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [accentSoft, Color.alphaBlend(accent.withValues(alpha: isDark ? .1 : .12), accentSoft)]);

  Color tint(Color c) => c.withValues(alpha: isDark ? .22 : .14);

  static Color _deepen(Color c) {
    final hsl = HSLColor.fromColor(c);
    final darker = on(c) == const Color(0xFFFFFFFF);
    return hsl.withLightness((hsl.lightness + (darker ? -.06 : .06)).clamp(0.0, 1.0)).toColor();
  }

  /// Chữ đặt trên một màu nền bất kỳ: trắng nếu đủ rõ, không thì dùng chữ tối.
  static Color on(Color c) => contrast(const Color(0xFFFFFFFF), c) >= 3 ? const Color(0xFFFFFFFF) : const Color(0xFF1C1C1E);

  /// Pha dần với đen hoặc trắng cho tới khi đủ tương phản để đọc.
  static Color _readable(Color accent, List<Color> on, bool dark) {
    final target = dark ? const Color(0xFFFFFFFF) : const Color(0xFF000000);
    final hsl = HSLColor.fromColor(accent);
    for (var t = 0.0; t < 1; t += .02) {
      // Trung bình giữa hai cách pha: chỉ đổi độ sáng thì quá gắt, chỉ pha đen trắng thì xỉn.
      final vivid = hsl.withLightness(hsl.lightness + ((dark ? 1 : 0) - hsl.lightness) * t).toColor();
      final color = Color.lerp(vivid, Color.lerp(accent, target, t), .5)!;
      if (on.every((o) => contrast(color, o) >= 4.5)) return color;
    }
    return target;
  }

  static Palette of(BuildContext context) => context.dependOnInheritedWidgetOfExactType<PaletteScope>()!.palette;

  CupertinoThemeData get theme {
    TextStyle style(double size, Color color) =>
        TextStyle(fontFamily: size >= 20 ? 'CupertinoSystemDisplay' : 'CupertinoSystemText', fontSize: size, color: color, fontWeight: FontWeight.w400, letterSpacing: size >= 28 ? -.5 : -.3, inherit: false, textBaseline: TextBaseline.alphabetic, decoration: TextDecoration.none);
    return CupertinoThemeData(
      brightness: brightness,
      primaryColor: accentText,
      primaryContrastingColor: onAccent,
      scaffoldBackgroundColor: bg,
      barBackgroundColor: bg.withValues(alpha: .82),
      applyThemeToAll: true,
      textTheme: CupertinoTextThemeData(
        primaryColor: accentText,
        textStyle: style(17, text),
        actionTextStyle: style(17, accentText),
        navTitleTextStyle: style(17, text),
        navLargeTitleTextStyle: style(32, text),
        navActionTextStyle: style(17, accentText),
        tabLabelTextStyle: style(10.5, text2),
        pickerTextStyle: style(21, text),
        dateTimePickerTextStyle: style(20, text),
      ),
    );
  }
}

class PaletteScope extends InheritedWidget {
  const PaletteScope({super.key, required this.palette, required super.child});
  final Palette palette;

  @override
  bool updateShouldNotify(PaletteScope old) => old.palette.brightness != palette.brightness || old.palette.accent != palette.accent;
}
