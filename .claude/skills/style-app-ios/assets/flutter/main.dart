import 'package:flutter/cupertino.dart';
import 'package:flutter/services.dart';

import 'palette.dart';
import 'tab_pager.dart';
import 'widgets.dart';

void main() => runApp(const DemoApp());

class DemoApp extends StatefulWidget {
  const DemoApp({super.key});

  @override
  State<DemoApp> createState() => _DemoAppState();
}

class _DemoAppState extends State<DemoApp> with WidgetsBindingObserver {
  String _mode = 'system', _accent = presetColors.first;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  @override
  void didChangePlatformBrightness() => setState(() {});

  @override
  Widget build(BuildContext context) {
    final brightness = switch (_mode) {
      'light' => Brightness.light,
      'dark' => Brightness.dark,
      _ => WidgetsBinding.instance.platformDispatcher.platformBrightness,
    };
    final palette = Palette(brightness, hexColor(_accent));
    return PaletteScope(
      palette: palette,
      child: CupertinoApp(
        debugShowCheckedModeBanner: false,
        theme: palette.theme,
        // Thanh trạng thái trong suốt, icon đổi theo chế độ sáng tối.
        builder: (context, child) => AnnotatedRegion<SystemUiOverlayStyle>(
          value: (palette.isDark ? SystemUiOverlayStyle.light : SystemUiOverlayStyle.dark).copyWith(statusBarColor: const Color(0x00000000), systemNavigationBarColor: const Color(0x00000000)),
          child: child!,
        ),
        home: DemoTabs(mode: _mode, accent: _accent, onMode: (v) => setState(() => _mode = v), onAccent: (v) => setState(() => _accent = v)),
      ),
    );
  }
}

class DemoTabs extends StatefulWidget {
  const DemoTabs({super.key, required this.mode, required this.accent, required this.onMode, required this.onAccent});
  final String mode, accent;
  final ValueChanged<String> onMode, onAccent;

  @override
  State<DemoTabs> createState() => _DemoTabsState();
}

class _DemoTabsState extends State<DemoTabs> {
  final _keys = List.generate(3, (_) => GlobalKey<NavigatorState>());
  int _current = 0;

  void _onTap(int index) {
    // Nút cộng ở giữa không phải một tab: giữ nguyên trang và mở sheet.
    if (index == 1) {
      showCupertinoSheet<void>(context: context, builder: (_) => const DemoForm());
      return;
    }
    if (index == _current) _keys[index].currentState?.popUntil((r) => r.isFirst);
    setState(() => _current = index);
  }

  @override
  Widget build(BuildContext context) {
    final p = Palette.of(context);
    return TabPager(
      index: _current,
      count: _keys.length,
      barHeight: 56,
      tabBar: CupertinoTabBar(
        currentIndex: _current,
        height: 56,
        iconSize: 25,
        border: null,
        activeColor: p.accentText,
        inactiveColor: p.text2,
        backgroundColor: p.bg.withValues(alpha: .8),
        onTap: _onTap,
        items: [
          const BottomNavigationBarItem(icon: Icon(CupertinoIcons.house), activeIcon: Icon(CupertinoIcons.house_fill), label: 'Trang chủ'),
          BottomNavigationBarItem(
            icon: Container(
              width: 46,
              height: 46,
              decoration: BoxDecoration(gradient: p.fill, shape: BoxShape.circle),
              child: Icon(CupertinoIcons.plus, size: 24, color: p.onAccent, semanticLabel: 'Thêm'),
            ),
          ),
          const BottomNavigationBarItem(icon: Icon(CupertinoIcons.gear), activeIcon: Icon(CupertinoIcons.gear_solid), label: 'Cài đặt'),
        ],
      ),
      builder: (context, index) => CupertinoTabView(
        navigatorKey: _keys[index],
        builder: (_) => switch (index) {
          0 => const DemoHome(),
          2 => DemoSettings(mode: widget.mode, accent: widget.accent, onMode: widget.onMode, onAccent: widget.onAccent),
          _ => const SizedBox.shrink(),
        },
      ),
    );
  }
}

class DemoHome extends StatelessWidget {
  const DemoHome({super.key});

  @override
  Widget build(BuildContext context) {
    final p = Palette.of(context);
    return TabPage(
      title: 'Trang chủ',
      onRefresh: () async {},
      slivers: [
        SliverPadding(
          padding: pagePadding,
          sliver: SliverList.list(children: [
            const HeroCard(label: 'Con số chính', value: '1.234', note: 'Một câu so sánh ngắn'),
            const SizedBox(height: 12),
            Row(children: [
              StatBox(label: 'Số phụ', value: '567', icon: CupertinoIcons.arrow_down, iconColor: p.income, color: p.income),
              const SizedBox(width: 12),
              const StatBox(label: 'Số phụ', value: '89', icon: CupertinoIcons.arrow_up),
            ]),
            SectionTitle('Danh sách', trailing: Tap(onTap: () {}, child: Text('Xem thêm', style: TextStyle(fontSize: 15, color: p.accentText)))),
            AppCard.list([
              for (final i in [1, 2, 3])
                ListRow(
                  leading: IconBubble(CupertinoIcons.tag, color: hexColor(presetColors[i])),
                  title: 'Mục $i',
                  subtitle: 'Thông tin phụ',
                  trailing: const Chevron(),
                  onTap: () => Navigator.of(context).push(CupertinoPageRoute<void>(builder: (_) => SubPage(title: 'Mục $i', children: const [EmptyState(title: 'Chưa có nội dung', message: 'Trang con dùng SubPage.')]))),
                ),
            ]),
          ]),
        ),
      ],
    );
  }
}

class DemoSettings extends StatelessWidget {
  const DemoSettings({super.key, required this.mode, required this.accent, required this.onMode, required this.onAccent});
  final String mode, accent;
  final ValueChanged<String> onMode, onAccent;

  @override
  Widget build(BuildContext context) => TabPage(
        title: 'Cài đặt',
        onRefresh: () async {},
        slivers: [
          SliverPadding(
            padding: pagePadding,
            sliver: SliverList.list(children: [
              const SectionTitle('Chế độ'),
              Segmented(values: const {'light': 'Sáng', 'dark': 'Tối', 'system': 'Hệ thống'}, selected: mode, onChanged: onMode),
              const SectionTitle('Màu chủ đạo'),
              AppCard(padding: const EdgeInsets.all(16), child: ColorSwatches(colors: presetColors, selected: accent, onSelected: onAccent)),
            ]),
          ),
        ],
      );
}

class DemoForm extends StatefulWidget {
  const DemoForm({super.key});

  @override
  State<DemoForm> createState() => _DemoFormState();
}

class _DemoFormState extends State<DemoForm> {
  final _name = TextEditingController();
  bool _on = true;

  @override
  void dispose() {
    _name.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => SubPage(
        title: 'Thêm mục',
        leading: NavAction('Hủy', onPressed: () async => Navigator.pop(context)),
        bottom: PrimaryButton('Lưu', onPressed: _name.text.trim().isEmpty ? null : () async => Navigator.pop(context)),
        children: [
          AppCard.list([
            FieldRow(label: 'Tên', child: PlainInput(controller: _name, placeholder: 'Nhập tên', autofocus: true, onChanged: (_) => setState(() {}))),
            FieldRow(label: 'Bật nhắc', child: FlatSwitch(value: _on, label: 'Bật nhắc', onChanged: (v) => setState(() => _on = v))),
          ]),
        ],
      );
}
