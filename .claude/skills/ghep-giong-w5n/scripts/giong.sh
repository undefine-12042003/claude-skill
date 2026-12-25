#!/bin/sh
# Tìm Python có cài VieNeu-TTS rồi chạy giong.py
D=$(cd "$(dirname "$0")" && pwd)
for P in "$VIENEU_PYTHON" "$HOME/WORK/VieNeu-TTS/.venv/bin/python"; do [ -n "$P" ] && [ -x "$P" ] && exec "$P" "$D/giong.py" "$@"; done
echo "Lỗi: không thấy VieNeu-TTS. Đặt biến VIENEU_PYTHON trỏ tới python trong .venv của VieNeu-TTS." >&2; exit 1
