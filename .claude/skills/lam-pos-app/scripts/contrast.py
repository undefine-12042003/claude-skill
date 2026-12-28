#!/usr/bin/env python3
"""Tương phản WCAG: python contrast.py '#FFFFFF' '#0F6B5C'"""
import sys

def lum(h):
    h = h.lstrip('#')
    if len(h) == 3: h = ''.join(c * 2 for c in h)
    if len(h) != 6: raise ValueError(h)
    v = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    v = [c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in v]
    return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]

def ratio(a, b):
    x, y = sorted((lum(a), lum(b)), reverse=True)
    return (x + .05) / (y + .05)

if __name__ == '__main__':
    if len(sys.argv) != 3: sys.exit(__doc__)
    try: r = ratio(*sys.argv[1:])
    except ValueError: sys.exit('Màu phải có dạng #RRGGBB')
    print(f"{r:.2f}:1 - chữ thường {'ĐẠT' if r >= 4.5 else 'KHÔNG ĐẠT'} (4.5), chữ lớn/icon {'ĐẠT' if r >= 3 else 'KHÔNG ĐẠT'} (3.0)")
