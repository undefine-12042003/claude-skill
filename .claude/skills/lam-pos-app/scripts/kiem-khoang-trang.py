#!/usr/bin/env python3
"""Tìm khoảng cách lệch thang 4-8-12-16-24-32-48: python kiem-khoang-trang.py <file|thư mục>..."""
import re, sys
from pathlib import Path

SCALE = {0, 1, 2, 4, 8, 12, 16, 24, 32, 48}
EXT = {'.css', '.scss', '.html', '.dart', '.js', '.jsx', '.ts', '.tsx', '.vue', '.svelte'}
SKIP = {'node_modules', 'build', 'dist', '.git', '.dart_tool'}
CSS = re.compile(r'(?<![\w-])((?:padding|margin|gap|row-gap|column-gap)(?:-[a-z]+)*)\s*:\s*([^;}"\']+)')
JS = re.compile(r'\b((?:padding|margin|gap|rowGap|columnGap)[A-Za-z]*)\s*:\s*["\']?(\d+(?:\.\d+)?)\b')
DART = re.compile(r'\b(EdgeInsets(?:Directional)?\.\w+|SizedBox|spacing|runSpacing|mainAxisSpacing|crossAxisSpacing)\s*(?:\(([^()]*)\)|:\s*([\d.]+))')

def scan(p):
    for no, line in enumerate(p.read_text('utf-8', 'ignore').splitlines(), 1):
        found = []
        if p.suffix == '.dart':
            for m in DART.finditer(line):
                body = m[2] if m[2] is not None else m[3]
                # SizedBox có child là kích thước của khối, không phải khoảng cách
                if m[1] == 'SizedBox' and 'child' in line: continue
                found.append((m[1], re.findall(r'(?<![\w.])\d+(?:\.\d+)?', body)))
        else:
            for m in CSS.finditer(line):
                val = re.sub(r'(?:calc|var|env)\([^;]*\)', '', m[2])
                found.append((m[1], re.findall(r'(?<![\w.])(\d+(?:\.\d+)?)px', val)))
            if p.suffix not in {'.css', '.scss'}:
                found += [(m[1], [m[2]]) for m in JS.finditer(line) if not line[m.end():].startswith('px')]
        for name, nums in found:
            for n in nums:
                # Trên 48 và chia hết cho 8 là chừa chỗ cho thanh dính, cột cố định
                if float(n) not in SCALE and not (float(n) > 48 and float(n) % 8 == 0): yield no, name, n

def main():
    if len(sys.argv) < 2: sys.exit(__doc__)
    bad = seen = 0
    for a in map(Path, sys.argv[1:]):
        if not a.exists(): sys.exit(f'Không thấy {a}')
        for p in ([a] if a.is_file() else sorted(a.rglob('*'))):
            if not p.is_file() or p.suffix not in EXT or SKIP & set(p.parts): continue
            seen += 1
            for no, name, n in scan(p):
                bad += 1; print(f'{p}:{no}: {name} = {n}')
    print(f'Đã xem {seen} file, {bad} chỗ lệch thang.')
    sys.exit(1 if bad else 0)

if __name__ == '__main__': main()
