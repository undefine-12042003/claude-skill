import 'dart:math' as math;

import 'package:flutter/cupertino.dart';
import 'package:flutter/services.dart';

import 'palette.dart';

const pagePadding = EdgeInsets.symmetric(horizontal: 20);

TextStyle secondary(BuildContext context, [double size = 14]) => TextStyle(fontSize: size, color: Palette.of(context).text2);

/// Nền của mọi trang: chuyển sắc nhẹ theo màu chủ đạo, có hai mảng sóng mờ.
class Backdrop extends StatelessWidget {
  const Backdrop({super.key, required this.child});
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final p = Palette.of(context);
    return DecoratedBox(
      decoration: BoxDecoration(gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [p.bg, p.bgEnd])),
      child: CustomPaint(painter: _WavePainter(p), child: child),
    );
  }
}

class _WavePainter extends CustomPainter {
  _WavePainter(this.palette);
  final Palette palette;

  @override
  void paint(Canvas canvas, Size size) {
    final Size(width: w, height: h) = size;
    final paint = Paint()..color = palette.accent.withValues(alpha: palette.isDark ? .06 : .05);
    canvas.drawPath(
      Path()
        ..moveTo(w * .42, 0)
        ..cubicTo(w * .5, h * .1, w * .78, h * .06, w, h * .2)
        ..lineTo(w, 0)
        ..close(),
      paint,
    );
    canvas.drawPath(
      Path()
        ..moveTo(0, h * .8)
        ..cubicTo(w * .3, h * .7, w * .55, h * .95, w, h * .78)
        ..lineTo(w, h)
        ..lineTo(0, h)
        ..close(),
      paint,
    );
  }

  @override
  bool shouldRepaint(_WavePainter old) => old.palette.brightness != palette.brightness || old.palette.accent != palette.accent;
}

/// Thẻ trong mờ gom một nhóm nội dung. Không viền, không đổ bóng.
class AppCard extends StatelessWidget {
  const AppCard({super.key, required this.child, this.padding = const EdgeInsets.symmetric(horizontal: 16, vertical: 8), this.radius = 22});
  AppCard.list(List<Widget> children, {super.key, this.padding = const EdgeInsets.symmetric(horizontal: 16, vertical: 6), this.radius = 22}) : child = Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: children);
  final Widget child;
  final EdgeInsets padding;
  final double radius;

  @override
  Widget build(BuildContext context) => Container(
        padding: padding,
        clipBehavior: Clip.antiAlias,
        decoration: BoxDecoration(color: Palette.of(context).card, borderRadius: BorderRadius.circular(radius)),
        child: child,
      );
}

/// Icon nằm trong vòng tròn nhạt cùng màu.
class IconBubble extends StatelessWidget {
  const IconBubble(this.icon, {super.key, this.color, this.size = 38});
  final IconData icon;
  final Color? color;
  final double size;

  @override
  Widget build(BuildContext context) {
    final p = Palette.of(context);
    final c = color ?? p.accentText;
    return Container(width: size, height: size, decoration: BoxDecoration(color: p.tint(color ?? p.accent), shape: BoxShape.circle), child: Icon(icon, size: size * .5, color: c));
  }
}

/// Vùng chạm phản hồi bằng cách mờ đi như nút của iOS, không có hiệu ứng gợn.
class Tap extends StatelessWidget {
  const Tap({super.key, required this.onTap, required this.child, this.onLongPress});
  final VoidCallback? onTap;
  final VoidCallback? onLongPress;
  final Widget child;

  @override
  Widget build(BuildContext context) => CupertinoButton(
        padding: EdgeInsets.zero,
        minimumSize: Size.zero,
        pressedOpacity: .5,
        onPressed: onTap,
        onLongPress: onLongPress,
        child: DefaultTextStyle(style: CupertinoTheme.of(context).textTheme.textStyle, child: child),
      );
}

class PrimaryButton extends StatefulWidget {
  const PrimaryButton(this.label, {super.key, required this.onPressed, this.leading});
  final String label;
  final Widget? leading;
  final Future<void> Function()? onPressed;

  @override
  State<PrimaryButton> createState() => _PrimaryButtonState();
}

class _PrimaryButtonState extends State<PrimaryButton> {
  bool _busy = false;

  Future<void> _run() async {
    setState(() => _busy = true);
    await guard(context, widget.onPressed!);
    if (mounted) setState(() => _busy = false);
  }

  @override
  Widget build(BuildContext context) {
    final p = Palette.of(context);
    final enabled = widget.onPressed != null;
    return SizedBox(
      width: double.infinity,
      height: 52,
      child: CupertinoButton(
        padding: EdgeInsets.zero,
        onPressed: enabled && !_busy ? _run : null,
        child: Container(
          height: 52,
          alignment: Alignment.center,
          decoration: BoxDecoration(gradient: enabled ? p.fill : null, color: enabled ? null : p.card, borderRadius: BorderRadius.circular(26)),
          child: _busy
            ? CupertinoActivityIndicator(color: p.onAccent)
            : Row(mainAxisSize: MainAxisSize.min, children: [
                if (widget.leading != null) ...[widget.leading!, const SizedBox(width: 12)],
                Text(widget.label, style: TextStyle(fontSize: 17, color: enabled ? p.onAccent : p.text3)),
              ]),
        ),
      ),
    );
  }
}

/// Nút chữ trên thanh điều hướng, khóa lại trong lúc đang lưu.
class NavAction extends StatefulWidget {
  const NavAction(this.label, {super.key, required this.onPressed});
  final String label;
  final Future<void> Function()? onPressed;

  @override
  State<NavAction> createState() => _NavActionState();
}

class _NavActionState extends State<NavAction> {
  bool _busy = false;

  @override
  Widget build(BuildContext context) {
    final enabled = widget.onPressed != null;
    return CupertinoButton(
      padding: EdgeInsets.zero,
      minimumSize: const Size(44, 44),
      onPressed: enabled && !_busy
          ? () async {
              setState(() => _busy = true);
              await guard(context, widget.onPressed!);
              if (mounted) setState(() => _busy = false);
            }
          : null,
      child: _busy ? const CupertinoActivityIndicator() : Text(widget.label, style: TextStyle(fontSize: 17, color: enabled ? Palette.of(context).accentText : Palette.of(context).text3)),
    );
  }
}

class NavIcon extends StatelessWidget {
  const NavIcon(this.icon, {super.key, required this.label, required this.onPressed});
  final IconData icon;
  final String label;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) => CupertinoButton(
        padding: EdgeInsets.zero,
        minimumSize: const Size(44, 44),
        onPressed: onPressed,
        child: Icon(icon, size: 23, semanticLabel: label, color: Palette.of(context).accentText),
      );
}

/// Lỗi có lời nhắn hiện được cho người dùng. Lớp gọi máy chủ ném lỗi này.
class AppError implements Exception {
  const AppError(this.message);
  final String message;
}

/// Chạy một thao tác gọi máy chủ, có lỗi thì báo bằng hộp thoại. Trả về true khi thành công.
Future<bool> guard(BuildContext context, Future<void> Function() action) async {
  try {
    await action();
    return true;
  } on AppError catch (e) {
    if (context.mounted) await showMessage(context, e.message);
    return false;
  }
}

Future<void> showMessage(BuildContext context, String message) => showCupertinoDialog<void>(
      context: context,
      builder: (context) => CupertinoAlertDialog(
        content: Text(message, style: const TextStyle(fontSize: 15)),
        actions: [CupertinoDialogAction(onPressed: () => Navigator.pop(context), child: const Text('Đóng'))],
      ),
    );

Future<bool> confirmDestructive(BuildContext context, {required String message, required String action}) async =>
    await showCupertinoModalPopup<bool>(
      context: context,
      builder: (context) => CupertinoActionSheet(
        message: Text(message, style: const TextStyle(fontWeight: FontWeight.w400)),
        actions: [CupertinoActionSheetAction(isDestructiveAction: true, onPressed: () => Navigator.pop(context, true), child: Text(action))],
        cancelButton: CupertinoActionSheetAction(onPressed: () => Navigator.pop(context, false), child: const Text('Hủy', style: TextStyle(fontWeight: FontWeight.w400))),
      ),
    ) ??
    false;

/// Bánh xe chọn ngày, giờ trượt lên từ đáy.
Future<void> showDateWheel(BuildContext context, {required DateTime initial, required ValueChanged<DateTime> onChanged, DateTime? maximum, bool withTime = false}) =>
    showCupertinoModalPopup<void>(
      context: context,
      builder: (context) => Container(
        decoration: BoxDecoration(color: Palette.of(context).bg, borderRadius: const BorderRadius.vertical(top: Radius.circular(20))),
        padding: EdgeInsets.fromLTRB(20, 8, 20, MediaQuery.paddingOf(context).bottom + 12),
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          Align(alignment: Alignment.centerRight, child: NavAction('Xong', onPressed: () async => Navigator.pop(context))),
          SizedBox(
            height: 216,
            child: CupertinoDatePicker(mode: withTime ? CupertinoDatePickerMode.dateAndTime : CupertinoDatePickerMode.date, initialDateTime: initial, maximumDate: maximum, use24hFormat: true, onDateTimeChanged: onChanged),
          ),
        ]),
      ),
    );

/// Trang con: tiêu đề nhỏ ở giữa, nội dung cuộn, nút chính cố định ở đáy nếu có.
class SubPage extends StatelessWidget {
  const SubPage({super.key, required this.title, this.leading, this.trailing, required this.children, this.bottom});
  final String title;
  final Widget? leading;
  final Widget? trailing;
  final List<Widget> children;
  final Widget? bottom;

  @override
  Widget build(BuildContext context) => Backdrop(
        child: CupertinoPageScaffold(
        backgroundColor: const Color(0x00000000),
        navigationBar: CupertinoNavigationBar(
          // Nội dung không cuộn dưới thanh này nên để trong suốt cho liền với nền.
          backgroundColor: const Color(0x00000000),
          automaticBackgroundVisibility: false,
          brightness: Palette.of(context).brightness,
          enableBackgroundFilterBlur: false,
          middle: Text(title),
          leading: leading,
          trailing: trailing,
          border: null,
          padding: const EdgeInsetsDirectional.symmetric(horizontal: 12),
          previousPageTitle: '',
        ),
        child: SafeArea(
          bottom: bottom != null,
          child: Column(children: [
            Expanded(
              child: ListView(
                keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag,
                padding: EdgeInsets.fromLTRB(20, 8, 20, 24 + (bottom == null ? MediaQuery.paddingOf(context).bottom : 0)),
                children: children,
              ),
            ),
            if (bottom != null) Padding(padding: const EdgeInsets.fromLTRB(20, 8, 20, 12), child: bottom),
          ]),
        ),
        ),
      );
}

/// Trang gốc của một tab: tiêu đề lớn thu nhỏ khi cuộn, kéo xuống để tải lại.
class TabPage extends StatelessWidget {
  const TabPage({super.key, required this.title, this.trailing, required this.onRefresh, required this.slivers, this.controller});
  final String title;
  final Widget? trailing;
  final Future<void> Function() onRefresh;
  final List<Widget> slivers;
  final ScrollController? controller;

  @override
  Widget build(BuildContext context) => Backdrop(
        child: CupertinoPageScaffold(
        backgroundColor: const Color(0x00000000),
        child: CustomScrollView(
          controller: controller,
          physics: const AlwaysScrollableScrollPhysics(parent: BouncingScrollPhysics()),
          keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag,
          slivers: [
            CupertinoSliverNavigationBar(brightness: Palette.of(context).brightness, enableBackgroundFilterBlur: false, backgroundColor: Palette.of(context).bg.withValues(alpha: .95), automaticBackgroundVisibility: true, largeTitle: Padding(padding: const EdgeInsets.only(left: 4), child: Text(title)), trailing: trailing, border: null, padding: const EdgeInsetsDirectional.only(start: 20, end: 12)),
            CupertinoSliverRefreshControl(onRefresh: onRefresh),
            const SliverPadding(padding: EdgeInsets.only(top: 8)),
            ...slivers,
            SliverPadding(padding: EdgeInsets.only(bottom: MediaQuery.paddingOf(context).bottom + 24)),
          ],
        ),
        ),
      );
}

class SectionTitle extends StatelessWidget {
  const SectionTitle(this.text, {super.key, this.trailing});
  final String text;
  final Widget? trailing;

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.only(top: 22, bottom: 8),
        child: Row(children: [Expanded(child: Semantics(header: true, child: Text(text, style: const TextStyle(fontSize: 18)))), if (trailing != null) trailing!]),
      );
}


class ListRow extends StatelessWidget {
  const ListRow({super.key, this.leading, required this.title, this.subtitle, this.trailing, this.onTap, this.onLongPress, this.dense = false});
  final Widget? leading;
  final String title;
  final String? subtitle;
  final Widget? trailing;
  final VoidCallback? onTap;
  final VoidCallback? onLongPress;
  final bool dense;

  @override
  Widget build(BuildContext context) {
    final row = ConstrainedBox(
      constraints: BoxConstraints(minHeight: dense ? 46 : 56),
      child: Padding(
        padding: EdgeInsets.symmetric(vertical: dense ? 5 : 8),
        child: Row(children: [
          if (leading != null) ...[leading!, const SizedBox(width: 14)],
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
              Text(title, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: dense ? 16 : 17)),
              if (subtitle != null) Padding(padding: const EdgeInsets.only(top: 2), child: Text(subtitle!, maxLines: 2, overflow: TextOverflow.ellipsis, style: secondary(context))),
            ]),
          ),
          if (trailing != null) ...[const SizedBox(width: 12), trailing!],
        ]),
      ),
    );
    return onTap == null && onLongPress == null ? row : Tap(onTap: onTap ?? () {}, onLongPress: onLongPress, child: row);
  }
}

class Chevron extends StatelessWidget {
  const Chevron({super.key, this.down = false});
  final bool down;

  @override
  Widget build(BuildContext context) => AnimatedRotation(
        turns: down ? .25 : 0,
        duration: const Duration(milliseconds: 200),
        child: Icon(CupertinoIcons.chevron_right, size: 16, color: Palette.of(context).text3),
      );
}

/// Dòng nhãn bên trái, giá trị bên phải.
class FieldRow extends StatelessWidget {
  const FieldRow({super.key, required this.label, required this.child, this.onTap, this.icon});
  final IconData? icon;
  final String label;
  final Widget child;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final row = ConstrainedBox(
      constraints: const BoxConstraints(minHeight: 52),
      child: Row(children: [
        if (icon != null) ...[Icon(icon, size: 20, color: Palette.of(context).text2), const SizedBox(width: 12)],
        Text(label, style: secondary(context, 16)),
        const SizedBox(width: 16),
        Expanded(child: Align(alignment: Alignment.centerRight, child: DefaultTextStyle.merge(style: const TextStyle(fontSize: 16), textAlign: TextAlign.right, child: child))),
        if (onTap != null) const Padding(padding: EdgeInsets.only(left: 10), child: Chevron()),
      ]),
    );
    return onTap == null ? row : Tap(onTap: onTap, child: row);
  }
}

class PlainInput extends StatelessWidget {
  const PlainInput({super.key, required this.controller, this.placeholder, this.maxLength, this.autofocus = false, this.onChanged, this.keyboardType, this.inputFormatters});
  final TextEditingController controller;
  final String? placeholder;
  final int? maxLength;
  final bool autofocus;
  final ValueChanged<String>? onChanged;
  final TextInputType? keyboardType;
  final List<TextInputFormatter>? inputFormatters;

  @override
  Widget build(BuildContext context) => CupertinoTextField.borderless(
        controller: controller,
        placeholder: placeholder,
        placeholderStyle: TextStyle(color: Palette.of(context).text3),
        textAlign: TextAlign.right,
        maxLength: maxLength,
        keyboardType: keyboardType,
        inputFormatters: inputFormatters,
        autofocus: autofocus,
        onChanged: onChanged,
        padding: const EdgeInsets.symmetric(vertical: 10),
        style: CupertinoTheme.of(context).textTheme.textStyle.copyWith(fontSize: 16),
      );
}



/// Thanh chọn kiểu iOS, mục đang chọn tô màu chủ đạo, không đổ bóng.
class Segmented<T> extends StatelessWidget {
  const Segmented({super.key, required this.values, required this.selected, required this.onChanged, this.icons = const {}});
  final Map<T, IconData> icons;
  final Map<T, String> values;
  final T selected;
  final ValueChanged<T> onChanged;

  @override
  Widget build(BuildContext context) {
    final p = Palette.of(context);
    final index = values.keys.toList().indexOf(selected);
    return Container(
      height: 42,
      decoration: BoxDecoration(color: p.card, borderRadius: BorderRadius.circular(21)),
      child: Stack(fit: StackFit.expand, children: [
        AnimatedAlign(
          alignment: Alignment(values.length == 1 ? 0 : index / (values.length - 1) * 2 - 1, 0),
          duration: const Duration(milliseconds: 220),
          curve: Curves.easeOutCubic,
          child: FractionallySizedBox(widthFactor: 1 / values.length, heightFactor: 1, child: DecoratedBox(decoration: BoxDecoration(gradient: p.fill, borderRadius: BorderRadius.circular(21)))),
        ),
        Row(children: [
          for (final e in values.entries)
            Expanded(
              child: Semantics(
                button: true,
                selected: e.key == selected,
                child: GestureDetector(
                  behavior: HitTestBehavior.opaque,
                  onTap: () => onChanged(e.key),
                  child: Row(mainAxisAlignment: MainAxisAlignment.center, children: [
                    if (icons[e.key] != null) Padding(padding: const EdgeInsets.only(right: 7), child: Icon(icons[e.key], size: 16, color: e.key == selected ? p.onAccent : p.text2)),
                    Flexible(child: FittedBox(fit: BoxFit.scaleDown, child: Text(e.value, maxLines: 1, style: TextStyle(fontSize: 15, color: e.key == selected ? p.onAccent : p.text2)))),
                  ]),
                ),
              ),
            ),
        ]),
      ]),
    );
  }
}

/// Công tắc kiểu iOS nhưng không đổ bóng.
class FlatSwitch extends StatelessWidget {
  const FlatSwitch({super.key, required this.value, required this.onChanged, required this.label});
  final bool value;
  final ValueChanged<bool> onChanged;
  final String label;

  @override
  Widget build(BuildContext context) {
    final p = Palette.of(context);
    return Semantics(
      toggled: value,
      label: label,
      onTap: () => onChanged(!value),
      child: GestureDetector(
        behavior: HitTestBehavior.opaque,
        excludeFromSemantics: true,
        onTap: () => onChanged(!value),
        child: SizedBox(
          height: 44,
          child: Center(
            child: AnimatedContainer(
              duration: const Duration(milliseconds: 200),
              curve: Curves.easeOut,
              width: 50,
              height: 30,
              padding: const EdgeInsets.all(2),
              alignment: value ? Alignment.centerRight : Alignment.centerLeft,
              decoration: BoxDecoration(gradient: value ? p.fill : LinearGradient(colors: [p.off, p.off]), borderRadius: BorderRadius.circular(15)),
              child: Container(width: 26, height: 26, decoration: const BoxDecoration(color: CupertinoColors.white, shape: BoxShape.circle)),
            ),
          ),
        ),
      ),
    );
  }
}

/// Nút phụ cỡ lớn ở đáy trang.
class SecondaryButton extends StatelessWidget {
  const SecondaryButton(this.label, {super.key, required this.icon, required this.onPressed});
  final String label;
  final IconData icon;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) {
    final p = Palette.of(context);
    return Tap(
      onTap: onPressed,
      child: Container(
        height: 52,
        alignment: Alignment.center,
        decoration: BoxDecoration(color: p.card, borderRadius: BorderRadius.circular(26)),
        child: Row(mainAxisSize: MainAxisSize.min, children: [Icon(icon, size: 19, color: p.accentText), const SizedBox(width: 8), Text(label, style: TextStyle(color: p.accentText))]),
      ),
    );
  }
}

class SoftButton extends StatelessWidget {
  const SoftButton(this.label, {super.key, required this.onPressed, this.large = false});
  final String label;
  final VoidCallback onPressed;
  final bool large;

  @override
  Widget build(BuildContext context) {
    final p = Palette.of(context);
    // Tách khỏi phần chữ bên cạnh để trình đọc màn hình chỉ đọc nhãn nút.
    return Semantics(
      container: true,
      child: Tap(
      onTap: onPressed,
      child: Container(
        padding: large ? const EdgeInsets.symmetric(horizontal: 20, vertical: 11) : const EdgeInsets.symmetric(horizontal: 14, vertical: 7),
        decoration: BoxDecoration(color: p.tint(p.accent), borderRadius: BorderRadius.circular(22)),
        child: Text(label, style: TextStyle(fontSize: large ? 16 : 14, color: p.accentText)),
      ),
      ),
    );
  }
}

/// Ô số liệu nhỏ: nhãn ở trên, giá trị ở dưới.
class StatBox extends StatelessWidget {
  const StatBox({super.key, required this.label, required this.value, this.color, this.icon, this.iconColor, this.expand = true});
  final IconData? icon;
  final Color? iconColor;

  /// Chia đều chỗ trong một hàng ngang. Đặt false khi xếp dọc.
  final bool expand;
  final String label;
  final String value;
  final Color? color;

  @override
  Widget build(BuildContext context) {
    final box = AppCard(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
      child: Row(children: [
        if (icon != null) ...[IconBubble(icon!, color: iconColor, size: 34), const SizedBox(width: 10)],
        Expanded(
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(label, maxLines: 1, style: secondary(context, 13)),
            const SizedBox(height: 2),
            FittedBox(fit: BoxFit.scaleDown, alignment: Alignment.centerLeft, child: Text(value, maxLines: 1, style: TextStyle(fontSize: 17, color: color))),
          ]),
        ),
      ]),
    );
    return expand ? Expanded(child: box) : box;
  }
}

class EmptyState extends StatelessWidget {
  const EmptyState({super.key, required this.title, this.message, this.action});
  final String title;
  final String? message;
  final Widget? action;

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.fromLTRB(24, 56, 24, 24),
        child: Column(children: [
          Text(title, textAlign: TextAlign.center, style: const TextStyle(fontSize: 20)),
          if (message != null) Padding(padding: const EdgeInsets.only(top: 8), child: Text(message!, textAlign: TextAlign.center, style: secondary(context, 15).copyWith(height: 1.4))),
          if (action != null) Padding(padding: const EdgeInsets.only(top: 18), child: action),
        ]),
      );
}

/// Tải dữ liệu và giữ nội dung cũ trong lúc tải lại. Tải lại mỗi khi [deps] thay đổi.
class AsyncView<T> extends StatefulWidget {
  const AsyncView({super.key, required this.load, required this.deps, required this.builder});
  final Future<T> Function() load;
  final Object deps;
  final Widget Function(BuildContext context, T data) builder;

  @override
  State<AsyncView<T>> createState() => AsyncViewState<T>();
}

class AsyncViewState<T> extends State<AsyncView<T>> {
  T? _data;
  String? _error;
  int _request = 0;

  @override
  void initState() {
    super.initState();
    reload();
  }

  @override
  void didUpdateWidget(AsyncView<T> oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.deps != widget.deps) reload();
  }

  Future<void> reload() async {
    final request = ++_request;
    try {
      final data = await widget.load();
      if (!mounted || request != _request) return;
      setState(() {
        _data = data;
        _error = null;
      });
    } on AppError catch (e) {
      if (mounted && request == _request) setState(() => _error = e.message);
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_error != null) {
      return EmptyState(title: 'Chưa tải được dữ liệu', message: _error, action: SoftButton('Thử lại', large: true, onPressed: () {
        setState(() => _error = null);
        reload();
      }));
    }
    final data = _data;
    if (data == null) return const Padding(padding: EdgeInsets.only(top: 120), child: Center(child: CupertinoActivityIndicator()));
    return widget.builder(context, data);
  }
}

/// Thẻ chính của trang: một con số lớn màu nhấn trên nền nhạt.
class HeroCard extends StatelessWidget {
  const HeroCard({super.key, required this.label, required this.value, this.note});
  final String label;
  final String value;
  final String? note;

  @override
  Widget build(BuildContext context) {
    final p = Palette.of(context);
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(gradient: p.softFill, borderRadius: BorderRadius.circular(24)),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(label, style: const TextStyle(fontSize: 15)),
        const SizedBox(height: 4),
        FittedBox(fit: BoxFit.scaleDown, child: Text(value, style: TextStyle(fontSize: 36, letterSpacing: -.6, color: p.accentText))),
        if (note != null) Padding(padding: const EdgeInsets.only(top: 4), child: Text(note!, style: const TextStyle(fontSize: 15))),
      ]),
    );
  }
}

/// Hàng ô tròn chọn màu chủ đạo.
class ColorSwatches extends StatelessWidget {
  const ColorSwatches({super.key, required this.colors, required this.selected, required this.onSelected});
  final List<String> colors;
  final String selected;
  final ValueChanged<String> onSelected;

  @override
  Widget build(BuildContext context) {
    Widget circle(Color color, Widget? child) => Container(width: 44, height: 44, decoration: BoxDecoration(color: color, shape: BoxShape.circle), child: child);
    return Wrap(spacing: 14, runSpacing: 14, children: [
      for (final hex in colors)
        Semantics(
          label: 'Màu $hex',
          selected: hex == selected,
          button: true,
          child: Tap(
            onTap: () => onSelected(hex),
            child: circle(hexColor(hex), hex == selected ? Icon(CupertinoIcons.checkmark_alt, size: 20, color: Palette.on(hexColor(hex))) : null),
          ),
        ),
    ]);
  }
}

typedef Slice = ({String label, int value, Color color});

/// Vòng tròn nhiều phần, hoặc một cung tiến độ khi có [total].
class Ring extends StatelessWidget {
  const Ring({super.key, required this.size, required this.stroke, required this.slices, this.total, required this.child});
  final double size;
  final double stroke;
  final List<Slice> slices;

  /// Có total thì vẽ một cung tiến độ trên vòng nền.
  final int? total;
  final Widget child;

  @override
  Widget build(BuildContext context) => SizedBox.square(
        dimension: size,
        child: TweenAnimationBuilder(
          tween: Tween(begin: 0.0, end: 1.0),
          duration: MediaQuery.disableAnimationsOf(context) ? Duration.zero : const Duration(milliseconds: 600),
          curve: Curves.easeOutCubic,
          builder: (context, t, child) => CustomPaint(painter: _RingPainter(slices, total, stroke, Palette.of(context), t), child: child),
          child: Center(child: Padding(padding: EdgeInsets.all(stroke + 8), child: FittedBox(fit: BoxFit.scaleDown, child: child))),
        ),
      );
}

class _RingPainter extends CustomPainter {
  _RingPainter(this.slices, this.total, this.stroke, this.palette, this.progress);
  final List<Slice> slices;
  final int? total;
  final double stroke;
  final Palette palette;
  final double progress;

  @override
  void paint(Canvas canvas, Size size) {
    final rect = (Offset.zero & size).deflate(stroke / 2);
    final paint = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = stroke;
    if (total != null || slices.isEmpty) canvas.drawArc(rect, 0, math.pi * 2, false, paint..color = palette.tint(palette.accent));
    final sum = total ?? slices.fold<int>(0, (s, x) => s + x.value);
    if (sum == 0) return;
    final gap = slices.length > 1 ? 3 / (rect.width / 2) : 0.0;
    if (total != null) paint.strokeCap = StrokeCap.round;
    var angle = -math.pi / 2;
    for (final s in slices) {
      final sweep = math.min(s.value / sum, 1.0) * math.pi * 2 * progress;
      // Cung tiến độ đậm dần về cuối. Xoay sẵn để chỗ nối của chuyển sắc nằm sau điểm bắt đầu.
      if (total != null) paint.shader = SweepGradient(colors: [Color.lerp(s.color, const Color(0xFFFFFFFF), palette.isDark ? .1 : .3)!, s.color], stops: const [0, .75], transform: const GradientRotation(-math.pi / 2 - .15)).createShader(rect);
      if (sweep > gap) canvas.drawArc(rect, angle + gap / 2, sweep - gap, false, paint..color = s.color);
      angle += sweep;
    }
  }

  @override
  bool shouldRepaint(_RingPainter old) => old.progress != progress || old.slices != slices || old.palette.accent != palette.accent || old.palette.brightness != palette.brightness || old.total != total;
}
