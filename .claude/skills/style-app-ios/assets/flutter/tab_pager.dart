import 'dart:math' as math;

import 'package:flutter/cupertino.dart';

import 'palette.dart';

/// Khung các tab. Đổi tab thì trang mới trượt vào từ phía của tab đó và đẩy trang cũ ra.
/// CupertinoTabScaffold đổi trang tức thì và không cho thêm hiệu ứng, nên dùng khung này thay cho nó.
class TabPager extends StatefulWidget {
  const TabPager({super.key, required this.index, required this.count, required this.barHeight, required this.tabBar, required this.builder});
  final int index;
  final int count;

  /// Chiều cao thanh tab, chưa tính vùng an toàn.
  final double barHeight;
  final Widget tabBar;
  final IndexedWidgetBuilder builder;

  @override
  State<TabPager> createState() => _TabPagerState();
}

class _TabPagerState extends State<TabPager> with SingleTickerProviderStateMixin {
  late final _anim = AnimationController(vsync: this, duration: const Duration(milliseconds: 380), value: 1);
  late final _curve = CurvedAnimation(parent: _anim, curve: Curves.easeOutCubic);
  late int _from = widget.index;

  /// Tab chỉ được dựng từ lần mở đầu tiên, sau đó giữ nguyên trạng thái.
  late final _opened = {widget.index};

  @override
  void didUpdateWidget(TabPager old) {
    super.didUpdateWidget(old);
    if (old.index == widget.index) return;
    _from = old.index;
    _opened.add(widget.index);
    MediaQuery.disableAnimationsOf(context) ? _anim.value = 1 : _anim.forward(from: 0);
  }

  @override
  void dispose() {
    _curve.dispose();
    _anim.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final media = MediaQuery.of(context);
    final keyboard = media.viewInsets.bottom;
    final bar = widget.barHeight + media.viewPadding.bottom;
    return ColoredBox(
      color: Palette.of(context).bg,
      child: Stack(fit: StackFit.expand, children: [
        // Bàn phím mở thì trang co lại phía trên bàn phím.
        Padding(
          padding: EdgeInsets.only(bottom: keyboard),
          child: MediaQuery(
            data: media.copyWith(viewInsets: media.viewInsets.copyWith(bottom: 0), padding: media.padding.copyWith(bottom: math.max(0.0, bar - keyboard))),
            child: ClipRect(
              child: AnimatedBuilder(
                animation: _curve,
                builder: (context, _) => Stack(fit: StackFit.expand, children: [for (var i = 0; i < widget.count; i++) _page(i)]),
              ),
            ),
          ),
        ),
        Align(alignment: Alignment.bottomCenter, child: widget.tabBar),
      ]),
    );
  }

  Widget _page(int i) {
    final active = i == widget.index;
    final visible = active || (i == _from && _anim.isAnimating);
    final side = widget.index > _from ? 1.0 : -1.0;
    final dx = active ? side * (1 - _curve.value) : -side * _curve.value;
    return Offstage(
      key: ValueKey(i),
      offstage: !visible,
      child: TickerMode(
        enabled: visible,
        child: ExcludeFocus(
          excluding: !active,
          child: IgnorePointer(
            ignoring: !active,
            child: ExcludeSemantics(
              excluding: !active,
              child: HeroMode(
                enabled: active,
                child: FractionalTranslation(
                  translation: Offset(visible ? dx : 0, 0),
                  child: _opened.contains(i) ? RepaintBoundary(child: Builder(builder: (context) => widget.builder(context, i))) : const SizedBox.shrink(),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
