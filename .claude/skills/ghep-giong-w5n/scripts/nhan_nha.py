"""Nhấn nhá cho giọng máy: đọc dấu trong kịch bản, viết số thành chữ, tìm vị trí từng tiếng rồi chỉnh
cao độ, độ dài, độ lớn và chỗ nghỉ. Chỉ cần numpy. Mức chỉnh lấy từ số đo ở tham_khao/nhan_nha.md."""
import re, unicodedata
import numpy as np

SR = 48000
# kiểu câu: tốc độ (nhân), cao độ (nửa cung), độ lớn (dB), nghỉ tối thiểu trước câu (giây)
KIEU = {
    "thuong": (1.00, 0.0, 0.0, 0.0),
    "mo": (0.91, 0.6, 0.4, 0.0),        # câu mở: chậm hơn, cao hơn một chút
    "ykien": (1.00, -1.1, -0.9, 0.72),  # "theo mình": hạ giọng, nghỉ trước khi nói
    "hoi": (1.06, 0.0, 0.0, 0.0),       # câu hỏi: nhanh hơn, KHÔNG lên giọng ở cuối
    "chot": (0.93, -0.5, 0.0, 0.6),     # câu chốt: chậm, thấp
}
NHAN = dict(cao=2.0, to=2.5, dai=1.19)  # một từ được nhấn
NGHI = {"/": 0.22, "//": 0.70}

# ---------- số thành chữ ----------
_D = "không một hai ba bốn năm sáu bảy tám chín".split()


def _ba(n, day, le):
    h, c, v = n // 100, n % 100 // 10, n % 10
    o = [_D[h], "trăm"] if h or day else []
    if c > 1: o += [_D[c], "mươi"]
    elif c == 1: o += ["mười"]
    elif v and o: o += [le]
    if v: o += ["mốt" if c > 1 and v == 1 else "lăm" if c and v == 5 else _D[v]]
    return o


def doc_so(n, mien="bac"):
    """1935 -> 'một nghìn chín trăm ba mươi lăm'. mien='nam' dùng ngàn, lẻ."""
    ng, le = ("ngàn", "lẻ") if mien == "nam" else ("nghìn", "linh")
    if n == 0: return "không"
    if n >= 10 ** 9: return doc_so(n // 10 ** 9, mien) + " tỷ" + (" " + doc_so(n % 10 ** 9, mien) if n % 10 ** 9 else "")
    o, g = [], [n // 10 ** 6, n // 1000 % 1000, n % 1000]
    for x, t in zip(g, ["triệu", ng, ""]):
        if x: o += _ba(x, bool(o) and x < 100, le) + ([t] if t else [])
    return " ".join(o)


_DV = {"%": "phần trăm", "đ": "đồng", "k": None, "tr": "triệu", "$": "đô", "km": "ki lô mét", "m2": "mét vuông", "m²": "mét vuông", "kg": "ký", "°": "độ", "h": "giờ"}


def viet_so(w, mien="bac", truoc=""):
    """Đổi một từ có chữ số thành lời đọc; không nhận ra thì trả nguyên."""
    m = re.match(r"^([\"“(]*)(.*?)([\"”).,;:!?…]*)$", w); dau, s, cuoi = m.groups(); ng = "ngàn" if mien == "nam" else "nghìn"
    if not re.search(r"\d", s): return w
    so = lambda x: doc_so(int(x), mien)
    def mot(x):
        if re.fullmatch(r"\d{1,3}(\.\d{3})+", x): return so(x.replace(".", ""))
        if m := re.fullmatch(r"(\d[\d.]*),(\d+)", x):
            t = m[2]; return mot(m[1]) + " phẩy " + (so(t) if len(t) <= 2 and t[0] != "0" else " ".join(_D[int(c)] for c in t))
        if re.fullmatch(r"\d+", x): return " ".join(_D[int(c)] for c in x) if len(x) > 1 and x[0] == "0" or len(x) > 12 else so(x)
    if m := re.fullmatch(r"(\d{1,2})[/](\d{1,2})[/](\d{4})", s): r = f"{so(m[1])} tháng {so(m[2])} năm {so(m[3])}"
    elif m := re.fullmatch(r"(\d{1,2})/(\d{4})", s): r = f"tháng {so(m[1])} năm {so(m[2])}"
    elif (m := re.fullmatch(r"(\d{1,2})/(\d{1,2})", s)) and re.sub(r"\W", "", truoc).lower() in ("ngày", "hôm", "sáng", "trưa", "chiều", "tối", "đêm", "mùng", "nhật", "hai", "ba", "tư", "năm", "sáu", "bảy") and 0 < int(m[2]) < 13: r = f"{so(m[1])} tháng {so(m[2])}"
    elif m := re.fullmatch(r"(\d+)/(\d+)", s): r = f"{so(m[1])} phần {so(m[2])}"
    elif m := re.fullmatch(r"(\d{1,2}):(\d{2})", s): r = f"{so(m[1])} giờ" + (f" {so(m[2])}" if int(m[2]) else "")
    elif m := re.fullmatch(r"(\d[\d.,]*)[-–](\d[\d.,]*)(%|đ|k|tr)?", s): a, b = mot(m[1]), mot(m[2]); r = a and b and f"{a} đến {b}" + (" " + (_DV[m[3]] or ng) if m[3] else "")
    elif m := re.fullmatch(r"([+\-−$]?)(\d[\d.,]*)(%|đ|k|K|tr|\$|km|m2|m²|kg|°|h)?", s):
        r = mot(m[2]); t = (m[3] or "").lower()
        if r: r = {"-": "âm ", "−": "âm ", "+": "cộng "}.get(m[1], "") + r + (" " + (_DV[t] or ng) if t else "") + (" đô" if m[1] == "$" else "")
    else: r = None
    return dau + r + cuoi if r else w


# ---------- dấu trong kịch bản ----------
def _so_tieng(w, over):
    s = re.sub(r"[^\w]", "", w)
    if not s: return 0
    if s in over: return len(over[s].split())
    if s.isupper() and s.isascii() and 2 <= len(s) <= 5: return sum(3 if c == "W" else 1 for c in s)
    if s.isascii():  # tên nước ngoài: đếm cụm nguyên âm, bỏ e câm ở cuối
        n = len(re.findall(r"[aeiouy]+", re.sub(r"(?<=[^aeiou])e$", "", s.lower()))); return max(1, n)
    return 1


def tach_dau(text, over=None, mien="bac"):
    """-> (chữ để hiện, lời đưa vào máy đọc, kiểu câu, các từ)."""
    over, kieu = over or {}, None
    if m := re.match(r"@(\w+)\s+", text):
        if m[1] not in KIEU: raise ValueError(f"không có kiểu câu @{m[1]}. Có: " + ", ".join("@" + k for k in KIEU))
        kieu = m[1]; text = text[m.end():]
    the = re.findall(r"\[[^\]]*\]", text); text = re.sub(r"\[[^\]]*\]", lambda _: " \x00 ", text)
    tu, doc, dang = [], [], False
    for w in re.sub(r"\s+(//?)(?=\s|$)", r" \1 ", text).split():
        if w == "\x00": doc.append(the.pop(0)); continue
        if w in NGHI:
            if tu:
                tu[-1]["nghi"] = max(tu[-1]["nghi"], NGHI[w])
                if not re.search(r"[.,;:!?…]$", doc[-1]): doc[-1] += "," if w == "/" else "."
            continue
        mo = w.lstrip("\"“(").startswith("*"); dong = bool(re.search(r"\*[\"”).,;:!?…]*$", w)) and (len(w.strip("\"“().,;:!?…”")) > 1)
        if mo: dang = True
        s = w.replace("*", ""); d = viet_so(s, mien, tu[-1]["w"] if tu else "")
        n = sum(_so_tieng(x, over) for x in d.split())
        if s: tu.append(dict(w=s, n=n, nhan=dang, nghi=0.0, ngat=bool(re.search(r"[.,;:!?…][\"”)]*$", s)))); doc.append(d)
        if dong: dang = False
    return " ".join(t["w"] for t in tu), " ".join(doc), kieu, tu


# ---------- tìm vị trí từng tiếng ----------
def _nang_luong(x):
    n = len(x); f = np.fft.rfftfreq(n, 1 / SR); X = np.fft.rfft(x); X[(f < 300) | (f > 3000)] = 0; y = np.fft.irfft(X, n)
    H = SR // 100; c = np.concatenate([[0], np.cumsum(y.astype(np.float64) ** 2)]); i = np.arange(max(1, n // H)) * H
    E = 10 * np.log10((c[np.minimum(n, i + 2 * H)] - c[np.maximum(0, i - H)]) / (3 * H) + 1e-10)
    return np.convolve(np.pad(E, 1, mode="edge"), [.25, .5, .25], "valid")


def vi_tri(x, tu):
    """Trả về [(đầu, cuối)] theo giây cho từng từ. Mỗi chữ Việt là một tiếng, nên số tiếng biết trước;
    tìm cách cắt sao cho ranh giới rơi vào chỗ trũng năng lượng và khoảng lặng rơi vào dấu ngắt."""
    n = sum(t["n"] for t in tu)
    if not n or len(x) < SR // 10: return [(0.0, len(x) / SR)] * len(tu)
    E = _nang_luong(x); ng = np.quantile(E, .8) - 22; im = E < ng
    giu, cat, i = [], [], 0  # bỏ các khoảng lặng dài, nhớ chỗ đã bỏ
    while i < len(E):
        j = i
        while j < len(E) and im[j]: j += 1
        if j - i >= 8:
            if giu and j < len(E): cat.append(len(giu))
        elif j > i: giu += range(i, j)
        if j < len(E): giu.append(j)
        i = max(j + 1, i + 1)
    giu = np.array(giu); M = len(giu)
    if M < n * 3: return [(k * len(x) / SR / len(tu), (k + 1) * len(x) / SR / len(tu)) for k in range(len(tu))]
    G = E[giu]; mx = G.max(); tb = M / n; lmin, lmax = 4, min(M, int(tb * 3.4) + 2)
    la_cat = np.zeros(M + 1); la_cat[cat] = 1; C = np.concatenate([[0], np.cumsum(la_cat)])
    het = np.cumsum([t["n"] for t in tu]); ngat = {int(h) for h, t in zip(het, tu) if t["ngat"] or t["nghi"]}; giua = {int(h) for h in het}
    D = np.full(M + 1, 1e9); D[0] = 0; B = np.zeros((n + 1, M + 1), np.int32); e = np.arange(M + 1)
    for k in range(1, n + 1):
        T, hi = np.full(M + 1, 1e9), np.full(M + 1, -99.0)
        bien = np.where(la_cat > 0, -2.5 if k in ngat else -.6 if k in giua else 1.0, 0.0) + np.where(e < M, (G[np.minimum(e, M - 1)] - mx) * .09, 0)
        if k in ngat and cat: bien = bien + .8 * (la_cat == 0)
        for L in range(1, lmax + 1):
            hi[L:] = np.maximum(hi[L:], G[:M + 1 - L])
            if L < lmin: continue
            v = D[:M + 1 - L] + 1.6 * np.log(L / tb) ** 2 - (hi[L:] - mx) * .05 + 3 * (C[L:M + 1] - C[1:M + 2 - L] if L > 0 else 0)
            v = v + bien[L:]; t = T[L:]; tot = v < t; t[tot] = v[tot]; B[k][L:][tot] = L
        D = T
    if D[M] > 1e8: return [(k * len(x) / SR / len(tu), (k + 1) * len(x) / SR / len(tu)) for k in range(len(tu))]
    b = [M]
    for k in range(n, 0, -1): b.append(b[-1] - int(B[k][b[-1]]))
    b = b[::-1]; ra, k = [], 0
    for t in tu:
        a, z = b[k], b[k + t["n"]]; k += t["n"]
        ra.append((giu[min(a, M - 1)] / 100, (giu[z - 1] + 1) / 100 if z > a else giu[min(a, M - 1)] / 100))
    return ra


# ---------- chỉnh tiếng ----------
def _keo(x, ti_le):
    """WSOLA: đổi độ dài theo ti_le[i] mà giữ cao độ. Trả về (tiếng, vị trí vào của mỗi khung ra)."""
    W, H, S = SR * 30 // 1000 // 2 * 2, SR * 30 // 1000 // 2, SR * 7 // 1000
    w = np.hanning(W + 1)[:W].astype(np.float32); p = np.pad(x, (W, 2 * W + S)); out, ch, pos, pr = [], [], 0.0, None
    while pos < len(x):
        i = int(pos) + W - H
        if pr is not None:
            q = p[pr + H:pr + H + W:4]; lo = max(0, i - S); vung = p[lo:i + S + W:4]
            c = np.correlate(vung, q, "valid"); nl = np.sqrt(np.convolve(vung ** 2, np.ones(len(q)), "valid") + 1e-6); i = lo + 4 * int(np.argmax(c / nl))
        out.append(p[i:i + W] * w); ch.append(pos); pr = i; pos += H / ti_le[min(len(x) - 1, int(pos))]
    y = np.zeros(len(out) * H + W, np.float32)
    for k, o in enumerate(out): y[k * H:k * H + W] += o
    return y[H:H + max(1, int(round(sum(H for _ in ch))))], np.array(ch)


def chinh(x, tu, kieu="thuong", them_nhan=1.0):
    """Áp kiểu câu, nhấn và chỗ nghỉ. Trả về (tiếng, [(đầu, cuối)] mới của từng từ)."""
    td, cao, to, _ = KIEU[kieu or "thuong"]; vt = vi_tri(x, tu); N = len(x)
    st, db, dai = np.full(N, cao, np.float32), np.full(N, to, np.float32), np.full(N, 1 / td, np.float32)
    for (a, b), t in zip(vt, tu):
        if t["nhan"]: s = slice(int(a * SR), min(N, int(b * SR))); st[s] += NHAN["cao"] * them_nhan; db[s] += NHAN["to"] * them_nhan; dai[s] *= 1 + (NHAN["dai"] - 1) * them_nhan
    if any(t["nhan"] for t in tu) or kieu not in (None, "thuong"):
        k = SR * 40 // 1000; muot = lambda v: np.convolve(np.pad(v, (k // 2, k - k // 2 - 1), mode="edge"), np.ones(k) / k, "valid")
        st, db, dai = muot(st), muot(db), muot(dai); x = x * 10 ** (db / 20)
        p = 2 ** (st / 12); u = np.concatenate([[0], np.cumsum(1 / p)])[:-1]; n2 = int(u[-1]) + 1      # đổi cao độ bằng cách lấy mẫu lại
        t_u = np.interp(np.arange(n2), u, np.arange(N)); y = np.interp(t_u, np.arange(N), x).astype(np.float32)
        z, ch = _keo(y, np.interp(t_u, np.arange(N), p * dai))                                       # trả lại độ dài
        H = SR * 30 // 1000 // 2; ra = np.interp(np.arange(N, step=48), np.interp(ch, np.arange(n2), t_u), np.arange(len(ch)) * H)
        moi = lambda s: float(np.interp(s * 1000, np.arange(len(ra)), ra)) / SR
        vt = [(moi(a), moi(b)) for a, b in vt]; x = z
        if (d := np.abs(x).max()) > .97: x = x * (.97 / d)
    # chèn chỗ nghỉ ở điểm lặng nhất gần cuối từ
    E, them, manh, cu, vt2 = _nang_luong(x), 0.0, [], 0, []
    for i, ((a, b), t) in enumerate(zip(vt, tu)):
        vt2.append((a + them, b + them))
        if not t["nghi"] or i == len(tu) - 1: continue
        thieu = t["nghi"] - max(0, vt[i + 1][0] - b)
        if thieu <= .02: continue
        g = (b + vt[i + 1][0]) / 2; lo = max(0, int((g - .05) * 100)); s = (lo + int(np.argmin(E[lo:int((g + .05) * 100) + 1]))) * SR // 100 if lo < len(E) else len(x)
        s = max(cu + 1, min(s, len(x))); m = x[cu:s].copy(); f = min(240, len(m)); m[-f:] *= np.linspace(1, 0, f, dtype=np.float32); manh += [m, np.zeros(int(thieu * SR), np.float32)]; cu = s; them += thieu
    manh.append(x[cu:]); return np.concatenate(manh).astype(np.float32), vt2


# ---------- gợi ý ----------
_PD = "không chưa chẳng đừng khỏi".split(); _MUC = "nhất mất hết trước vẫn chỉ".split()


def goi_y(text, thu, cuoi):
    """Thêm dấu cho một câu chưa có dấu nào: tối đa một từ nhấn, kiểu câu, chỗ nghỉ."""
    if re.search(r"[*@]|\s//?(\s|$)", text): return text
    t = text.strip(); w = t.split(); s = lambda x: re.sub(r"[^\w]", "", unicodedata.normalize("NFC", x)).lower(); hoi = t.endswith("?")
    dau = "@ykien " if re.match(r"(?i)(theo mình|mình nghĩ|mình thấy|nhưng mình|nói cho công bằng)", t) else "@mo " if thu < 2 else "@hoi " if hoi else "@chot " if cuoi else ""
    for nhom in (_PD, _MUC):
        k = next((i for i, x in enumerate(w) if s(x) in nhom and not (hoi and i >= len(w) - 1) and i > 0), None)
        if k is not None: w[k] = re.sub(r"(\w+)", r"*\1*", w[k], count=1); break
    return dau + " ".join(w)
