"""ghep-giong-w5n: tạo giọng đọc tiếng Việt và ghép vào video, cùng chuỗi xử lý với mau_video-hd-w5n.mp4."""
import argparse, hashlib, json, os, re, shutil, subprocess, sys, tempfile, wave
from pathlib import Path
import numpy as np
import nhan_nha as nn

SR = 48000
CACHE = Path.home() / ".cache/ghep-giong-w5n"
VIDEO_CHAIN = "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000"  # chuẩn âm lượng của video mẫu
STAMP = r"(?:\d+:)?\d{1,2}:\d{2}(?:[.,]\d+)?"


def die(m): sys.exit("Lỗi: " + m)


def run(*a):
    r = subprocess.run([str(x) for x in a], capture_output=True, text=True)
    if r.returncode: die(f"{a[0]}: {r.stderr[-900:]}")
    return r


def secs(s):
    n = 0.0
    for p in s.replace(",", ".").split(":"): n = n * 60 + float(p)
    return n


def stamp(t):
    m = round(t * 1000)
    return f"{m // 3600000:02}:{m // 60000 % 60:02}:{m // 1000 % 60:02},{m % 1000:03}"


def read_script(path, voice):
    """Trả về [{text, at, end, voice, para}]. Nhận .srt hoặc .txt (mỗi dòng một câu)."""
    raw = Path(path).read_text(encoding="utf-8-sig").replace("\r", "")
    out, para = [], False
    if Path(path).suffix.lower() == ".srt":
        for b in re.split(r"\n\s*\n", raw.strip()):
            L = b.split("\n")
            i = next((k for k, x in enumerate(L) if "-->" in x), None)
            if i is None: continue
            a, z = [secs(x.split()[0]) for x in L[i].split("-->")]
            tx = re.sub(r"<[^>]+>", "", " ".join(L[i + 1:])).strip()
            if tx: out.append(dict(text=tx, at=a, end=z, voice=voice, para=False))
    else:
        for l in raw.split("\n"):
            l = l.strip()
            if l.startswith("#"): continue
            if not l: para = True; continue
            at = end = None
            if m := re.match(rf"\[({STAMP})(?:\s*-\s*({STAMP}))?\]\s*", l):
                at, end = secs(m[1]), secs(m[2]) if m[2] else None; l = l[m.end():]
            v = voice
            if m := re.match(r"\{([^}]+)\}\s*", l): v = m[1].strip(); l = l[m.end():]
            if l: out.append(dict(text=l, at=at, end=end, voice=v, para=para and bool(out))); para = False
    if not out: die("kịch bản trống")
    last = -1
    for o in out:
        if o["at"] is not None:
            if o["at"] < last: die(f"mốc giờ bị lùi ở câu: {o['text'][:50]}")
            last = o["at"]
    return out


def load(path):
    b = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True)
    if b.returncode: die(b.stderr.decode()[-500:])
    return np.frombuffer(b.stdout, np.float32)


def save(path, x):
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())


TAG = re.compile(r"\[[^\]]*\]")


def rate(text, dur):  # âm tiết/giây; tiếng Việt: một từ viết = một âm tiết
    return len(re.findall(r"\w+", TAG.sub("", text))) / max(dur, .05)


def prepare(lines, a):
    """Tách dấu nhấn, nghỉ, kiểu câu; viết số thành chữ. l["text"] là chữ để hiện, l["doc"] là lời đưa vào máy."""
    a.over = json.loads(Path(a.phien_am).read_text(encoding="utf-8")) if a.phien_am else {}
    for i, l in enumerate(lines):
        goc = l["text"]
        try: l["text"], l["doc"], l["kieu"], l["tu"] = nn.tach_dau(goc, a.over, a.mien)
        except ValueError as e: die(f"{e} (câu: {goc[:50]})")
        if a.kieu == "ke" and not l["kieu"]:
            t = l["text"].lower()
            l["kieu"] = "ykien" if re.match(r"theo mình|mình nghĩ|mình thấy|nói cho công bằng", t) else "mo" if i < 2 else "hoi" if t.endswith("?") else None
        if not l["tu"]: die(f"câu không có chữ: {goc[:50]}")


def shape(lines, a):
    """Áp nhấn nhá lên tiếng đã tạo. Câu không có dấu gì thì giữ nguyên từng mẫu."""
    for l in lines:
        if l["kieu"] or any(t["nhan"] or t["nghi"] for t in l["tu"]): l["x"], l["vt"] = nn.chinh(l["x"], l["tu"], l["kieu"], a.nhan)
        else: l["vt"] = nn.vi_tri(l["x"], l["tu"]) if a.tu else None


def write_words(lines, path):
    """tu.json cho skill lam-video-style-bao-chi: mốc thật của từng từ, mỗi đoạn trong kịch bản là một cảnh."""
    tu, cau, canh = [], [], 1
    for l in lines:
        canh += bool(l["para"]); d = len(tu)
        for t, (x, y) in zip(l["tu"], l["vt"]): tu.append(dict(w=t["w"], a=round(l["t"] + x * l["f"], 3), b=round(l["t"] + max(y, x + .03) * l["f"], 3), **({"ngat": True} if t["ngat"] or t["nghi"] else {})))
        tu[-1].update(ngat=True, het=True); cau.append(dict(loi=l["text"], canh=canh, a=round(l["t"], 3), b=round(l["t"] + l["d"], 3), tu=[d, len(tu)]))
    Path(path).write_text(json.dumps(dict(cau=cau, tu=tu), ensure_ascii=False, indent=1), encoding="utf-8")


def synth(lines, a):
    """Tạo giọng từng câu, có bộ nhớ đệm; câu dài/ngắn bất thường (model nuốt chữ, lặp) được đọc lại."""
    CACHE.mkdir(parents=True, exist_ok=True)
    over = a.over
    ref = hashlib.sha1(Path(a.mau).read_bytes()).hexdigest() if a.mau else ""
    for l in lines:
        k = hashlib.sha1(json.dumps([l["doc"], ref or l["voice"], a.toc_do, over], sort_keys=True).encode()).hexdigest()[:16]
        l["wav"] = CACHE / f"{k}.wav"
    todo = [l for l in lines if a.lam_lai or not l["wav"].exists()]
    if todo:
        from vieneu import Vieneu
        tts = Vieneu(); names = [v for _, v in tts.list_preset_voices()]
        if not a.mau and (bad := {l["voice"] for l in todo} - set(names)): die(f"không có giọng {', '.join(bad)}. Có: {', '.join(names)}")
        who = {"ref_audio": a.mau} if a.mau else None
        trim = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse"
        for i, l in enumerate(todo, 1):
            best = None
            for _ in range(3):
                with tempfile.TemporaryDirectory() as d:
                    tts.save(tts.infer(l["doc"], text_overrides=over or None, **(who or {"voice": l["voice"]})), f"{d}/a.wav")
                    run("ffmpeg", "-y", "-v", "error", "-i", f"{d}/a.wav", "-af", f"{trim},atempo={a.toc_do},apad=pad_dur=0.05", "-ar", SR, "-ac", 1, f"{d}/b.wav")
                    x = load(f"{d}/b.wav")
                r = rate(l["doc"], len(x) / SR) / a.toc_do
                off = max(0, 2.2 - r, r - 7.5) if len(l["doc"].split()) > 3 and not re.search(r"\d|[A-Z]{2}", l["doc"]) else 0
                if best is None or off < best[0]: best = (off, x)
                if not off: break
            if best[0]: print(f"Nên nghe lại, tốc độ đọc bất thường: {l['text'][:70]}")
            save(l["wav"], best[1]); print(f"giọng {i}/{len(todo)}", flush=True)
    for l in lines: l["x"] = load(l["wav"])


def weight(s): return sum(7 if c in ".!?…" else 4 if c in ",;:" else 1 for c in s)


def place(lines, a, total=None):
    """Đặt câu lên trục thời gian. Câu có mốc mà quá dài thì đọc nhanh hơn, tối đa --ep lần."""
    t, warn = a.bat_dau, []
    for i, l in enumerate(lines):
        nghi = max(a.nghi_doan if l["para"] else a.nghi, nn.KIEU[l.get("kieu") or "thuong"][3]) if i else 0
        if a.kieu == "ke" and i and not l["para"] and len(lines[i - 1]["tu"]) <= 4: nghi = max(nghi - .1, .2)  # sau câu rất ngắn thì vào nhanh
        want = l["at"] if l["at"] is not None else t + (nghi - a.nghi if i else 0)
        st = max(want, t - a.nghi + .05 if i else 0) if l["at"] is not None else want
        if l["at"] is not None and st - l["at"] > .15: warn.append(f"{stamp(l['at'])[3:8]} bị đẩy trễ {st - l['at']:.1f}s vì câu trước dài: {l['text'][:50]}")
        nxt = next((m["at"] for m in lines[i + 1:i + 2] if m["at"] is not None), None)
        lim = nxt if nxt is not None else (total if i == len(lines) - 1 else None)
        d = len(l["x"]) / SR; l["f"] = 1.0
        if lim is not None and d > lim - st - .05:
            f = min(a.ep, d / max(.1, lim - st - .05))
            if f > 1.01:
                b = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", f"atempo={f:.4f}", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], input=l["x"].astype("<f4").tobytes(), capture_output=True)
                if b.returncode: die(b.stderr.decode()[-500:])
                n0 = d; l["x"] = np.frombuffer(b.stdout, np.float32); d = len(l["x"]) / SR; l["f"] = d / n0
        l["t"] = st; l["d"] = d; t = st + d + a.nghi
    end = max(l["t"] + l["d"] for l in lines)
    y = np.zeros(int((end + .1) * SR) + 1, np.float32)
    for l in lines: s = int(l["t"] * SR); y[s:s + len(l["x"])] += l["x"]
    return y, end, warn


def write_srt(lines, path):
    n, o = 0, []
    for l in lines:
        tx = " ".join(TAG.sub("", l["text"]).split()); tx = re.sub(r"\s+([,.!?…;:])", r"\1", tx)
        cur = []
        for p in re.findall(r"[^,.!?…;:]+[,.!?…;:]*(?:\s+|$)|\S+", tx):
            if cur and len(cur[-1] + p) < 60: cur[-1] += p
            else: cur.append(p)
        t, w = l["t"], weight(tx) or 1
        for p in cur:
            e = t + weight(p) / w * l["d"]; n += 1; o.append(f"{n}\n{stamp(t)} --> {stamp(e)}\n{p.strip()}\n"); t = e
    Path(path).write_text("\n".join(o), encoding="utf-8")


def probe(p):
    j = json.loads(run("ffprobe", "-v", "error", "-show_entries", "stream=codec_type,duration:format=duration", "-of", "json", p).stdout)
    kinds = [s["codec_type"] for s in j["streams"]]
    v = next((s for s in j["streams"] if s["codec_type"] == "video"), {})
    return float(v.get("duration") or j["format"]["duration"]), "video" in kinds, "audio" in kinds


def loud(p):
    e = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(p), "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    s = e[e.rfind("Summary"):]; g = lambda k: re.search(k + r":\s+(-?[\d.]+|-inf)", s)
    return f"{g('I')[1]} LUFS, đỉnh {g('Peak')[1]} dB" if "Summary" in e else "?"


def main():
    p = argparse.ArgumentParser(prog="giong.sh"); sub = p.add_subparsers(dest="cmd", required=True)
    sub.add_parser("ds", help="liệt kê giọng")
    q = sub.add_parser("thu", help="đọc thử một câu bằng nhiều giọng"); q.add_argument("ra"); q.add_argument("--cau", default="Xin chào, đây là giọng đọc thử cho video của bạn."); q.add_argument("--giong", default="Hải Đăng,Trúc Ly,Thiện Minh,Ngọc Huyền,Quang Sơn,Thái Sơn")
    d = sub.add_parser("doc", help="kịch bản -> file tiếng + .srt"); d.add_argument("kich_ban"); d.add_argument("ra")
    h = sub.add_parser("goiy", help="thêm dấu nhấn nhá gợi ý vào kịch bản .txt"); h.add_argument("kich_ban"); h.add_argument("ra")
    g = sub.add_parser("ghep", help="video + kịch bản -> video có giọng + .srt"); g.add_argument("video"); g.add_argument("kich_ban"); g.add_argument("ra")
    g.add_argument("--tieng-goc", type=float, default=0, help="giữ tiếng gốc ở mức này, 0 = bỏ"); g.add_argument("--chu", action="store_true", help="in phụ đề lên hình")
    for s in (d, g):
        s.add_argument("--giong", default="Hải Đăng"); s.add_argument("--mau", help="clip 3-8 giây của giọng được phép dùng"); s.add_argument("--toc-do", type=float, default=1.05)
        s.add_argument("--nghi", type=float, help="mặc định 0.35, kiểu ke 0.42"); s.add_argument("--nghi-doan", type=float, default=.8); s.add_argument("--bat-dau", type=float, default=0); s.add_argument("--ep", type=float, default=1.25)
        s.add_argument("--nhac"); s.add_argument("--nhac-muc", type=float, default=.12); s.add_argument("--phien-am", help='json {"AWS":"ây đáp liu ét"}'); s.add_argument("--lam-lai", action="store_true")
        s.add_argument("--kieu", choices=["deu", "ke"], default="deu", help="ke = kể chuyện TikTok: câu mở chậm, ý kiến hạ giọng, nghỉ không đều"); s.add_argument("--nhan", type=float, default=1.0, help="độ mạnh của từ *nhấn*, 0 = tắt")
        s.add_argument("--mien", choices=["bac", "nam"], default="bac", help="nghìn/linh hay ngàn/lẻ"); s.add_argument("--tu", help="xuất tu.json (mốc từng từ) cho video 3D")
    a = p.parse_args()
    if a.cmd == "ds":
        from vieneu import Vieneu
        return print("\n".join(x for x, _ in Vieneu().list_preset_voices()))
    if a.cmd == "goiy":
        if Path(a.ra).resolve() == Path(a.kich_ban).resolve(): die("file ra trùng kịch bản gốc")
        L = Path(a.kich_ban).read_text(encoding="utf-8-sig").replace("\r", "").split("\n"); ids = [i for i, x in enumerate(L) if x.strip() and not x.strip().startswith("#")]
        for k, i in enumerate(ids):
            m = re.match(rf"((?:\[{STAMP}(?:\s*-\s*{STAMP})?\]\s*)?(?:\{{[^}}]+\}}\s*)?)(.*)", L[i].strip()); L[i] = m[1] + nn.goi_y(m[2], k, k == len(ids) - 1)
        Path(a.ra).write_text("\n".join(L), encoding="utf-8"); return print(f"Đã gợi ý dấu cho {len(ids)} câu: {a.ra}. Đọc lại và sửa trước khi tạo giọng.")
    if a.cmd == "thu":
        a = argparse.Namespace(**vars(a), phien_am=None, mau=None, toc_do=1.05, lam_lai=False, mien="bac", kieu="deu"); out = Path(a.ra); out.mkdir(parents=True, exist_ok=True)
        L = [dict(text=a.cau, voice=v.strip()) for v in a.giong.split(",")]; prepare(L, a); synth(L, a)
        for l in L: run("ffmpeg", "-y", "-v", "error", "-i", l["wav"], "-af", VIDEO_CHAIN, out / f"{l['voice']}.mp3")
        return print(f"Đã lưu {len(L)} giọng vào {out}")
    for f in (a.kich_ban, a.nhac, a.mau, getattr(a, "video", None)):
        if f and not Path(f).exists(): die(f"không thấy {f}")
    if not .5 <= a.toc_do <= 2 or a.ep < 1: die("--toc-do phải từ 0.5 đến 2, --ep từ 1 trở lên")
    if a.nghi is None: a.nghi = .42 if a.kieu == "ke" else .35
    if a.nhan < 0 or a.nhan > 2: die("--nhan phải từ 0 đến 2")
    out = Path(a.ra); out.parent.mkdir(parents=True, exist_ok=True)
    vd = has_a = None
    if a.cmd == "ghep":
        if out.resolve() == Path(a.video).resolve(): die("file ra trùng video gốc")
        vd, has_v, has_a = probe(a.video)
        if not has_v: die("file vào không có hình")
    lines = read_script(a.kich_ban, a.giong); prepare(lines, a); synth(lines, a); shape(lines, a); y, end, warn = place(lines, a, vd)
    srt = out.with_suffix(".srt")
    if srt.resolve() == Path(a.kich_ban).resolve(): srt = out.with_name(out.stem + ".phude.srt")
    write_srt(lines, srt)
    if a.tu: write_words(lines, a.tu)
    T = max(vd or 0, end + (.3 if vd else .1)) if not vd or end > vd else vd
    with tempfile.TemporaryDirectory() as tmp:
        save(f"{tmp}/v.wav", y); inp, fl, n = ["-i", f"{tmp}/v.wav"], [], 1
        fl.append(f"[0:a]{VIDEO_CHAIN},aformat=channel_layouts=stereo,apad,atrim=0:{T:.3f},asplit=2[v][key]"); beds = []
        if vd:
            inp += ["-i", a.video]; n += 1
            if a.tieng_goc > 0 and has_a: fl.append(f"[1:a:0]aresample=48000,aformat=channel_layouts=stereo,volume={a.tieng_goc},apad,atrim=0:{T:.3f}[g]"); beds.append("[g]")
        if a.nhac:
            inp += ["-stream_loop", "-1", "-i", a.nhac]
            fl.append(f"[{n}:a:0]loudnorm=I=-14:TP=-1.5,aresample=48000,aformat=channel_layouts=stereo,volume={a.nhac_muc},atrim=0:{T:.3f},afade=t=in:d=0.8,afade=t=out:st={max(0, T - 2):.3f}:d=2[m]"); beds.append("[m]")
        if beds:  # nền tự nhỏ xuống khi có giọng
            fl.append("".join(beds) + f"amix=inputs={len(beds)}:normalize=0[bed]"); fl.append("[bed][key]sidechaincompress=threshold=0.03:ratio=5:attack=40:release=450[duck]")
            fl.append("[v][duck]amix=inputs=2:normalize=0,alimiter=limit=0.84:level=0[a]")
        else: fl.append("[key]anullsink"); fl.append("[v]anull[a]")
        vmap = []
        if vd:
            vf = []
            if T > vd + .02: vf.append(f"tpad=stop_mode=clone:stop_duration={T - vd:.3f}"); warn.append(f"lời dài hơn hình {T - vd:.1f}s: đã giữ khung cuối")
            if a.chu: shutil.copy(srt, f"{tmp}/s.srt"); vf.append(f"subtitles={tmp}/s.srt:force_style='FontName=Arial,FontSize=17,Bold=1,Outline=1.5,MarginV=16'")
            if vf: fl.append(f"[1:v:0]{','.join(vf)}[vo]"); vmap = ["-map", "[vo]", "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-pix_fmt", "yuv420p"]
            else: vmap = ["-map", "1:v:0", "-c:v", "copy"]
            vmap += ["-movflags", "+faststart"]
        enc = {".wav": ["-c:a", "pcm_s16le"], ".mp3": ["-b:a", "192k"]}.get(out.suffix.lower(), ["-c:a", "aac", "-b:a", "192k"])
        run("ffmpeg", "-y", "-v", "error", *inp, "-filter_complex", ";".join(fl), *vmap, "-map", "[a]", *enc, "-t", f"{T:.3f}", out)
    for l in lines: print(f"{stamp(l['t'])[3:8]}  {l['d']:4.1f}s  {l['text'][:70]}")
    if warn: print("Cần xem lại:\n- " + "\n- ".join(warn))
    print(f"Xong {out} ({T:.1f}s, {loud(out)})\nPhụ đề {srt}")


main()
