# Đọc JSON {voice, items:[{text,out}]} từ stdin, tạo wav bằng VieNeu-TTS (nạp mô hình một lần cho cả loạt).
import json, sys
from vieneu import Vieneu

job = json.load(sys.stdin)
tts = Vieneu()
names = [str(x) for v in tts.list_preset_voices() for x in (v if isinstance(v, (tuple, list)) else [v])]
if job["voice"] not in names:
    sys.exit(f"Không có giọng {job['voice']!r}. Có: {', '.join(dict.fromkeys(names))}")
for i, it in enumerate(job["items"], 1):
    tts.save(tts.infer(it["text"], voice=job["voice"]), it["out"])
    print(f"giọng {i}/{len(job['items'])}", flush=True)
