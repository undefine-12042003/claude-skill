#!/usr/bin/env python3
"""Đồng bộ ~/.claude/skills lên repo này.

  dong_bo.py          cập nhật file, commit và push nếu có thay đổi
  dong_bo.py --thu    chỉ cập nhật file, không commit
"""
import json, os, re, shutil, subprocess, sys, time, zipfile
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
SRC = Path.home() / '.claude/skills'
GOC, ZIP = REPO / '.claude/skills', REPO / 'claude-ai'
QUAN_LY = ['.claude/skills', 'claude-ai', 'README.md', 'danh_muc.json', 'scripts', '.gitignore']
BO_QUA = shutil.ignore_patterns('.DS_Store', '__pycache__', '*.pyc', 'node_modules', '.git', '.env*', '*.log')
DUOC_PHEP = {'name', 'description', 'license', 'compatibility', 'metadata', 'allowed-tools'}  # claude.ai từ chối khóa khác
BI_MAT = re.compile(
    r'''sk-[A-Za-z0-9_-]{20,}|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_\w{20,}|\bAKIA[0-9A-Z]{16}\b|\bAIza[\w-]{35}\b|xox[abprs]-[\w-]{10,}'''
    r'''|-----BEGIN [A-Z ]*PRIVATE KEY|(?i:password|passwd|secret|api[_-]?key|token)["']?\s*[:=]\s*["'][^"'\s$<{]{8,}["']''')


def git(*a, check=True):
    r = subprocess.run(['git', '-C', str(REPO), *a], capture_output=True, text=True, env={**os.environ, 'GIT_TERMINAL_PROMPT': '0'})
    if check and r.returncode:
        raise RuntimeError(f"git {a[0]}: {(r.stderr or r.stdout).strip()}")
    return r.stdout.strip() if r.returncode == 0 else ''


def tach(md):
    m = re.match(r'---\n(.*?)\n---\n(.*)', md, re.S)
    if not m:
        raise RuntimeError('SKILL.md thiếu phần đầu ---')
    khoi, khoa = {}, None
    for dong in m[1].split('\n'):
        k = re.match(r'([\w-]+):', dong)
        if k:
            khoa = k[1]; khoi[khoa] = []
        if khoa:
            khoi[khoa].append(dong)
    return {k: '\n'.join(v) for k, v in khoi.items()}, m[2]


def ban_claude_ai(ten, md):
    """Bỏ khóa riêng của Claude Code, đổi các câu chỉ đúng khi chạy trong subagent, đổi đường dẫn."""
    dau, than = tach(md)
    if dau.get('context', '').endswith('fork'):
        dau['description'] = re.sub(r' Truyền vào [^\n]*không thấy hội thoại\.', '', dau['description'])
        than = than.replace('Bạn chạy trong subagent, không hỏi trực tiếp người dùng được', 'Chỉ hỏi người dùng khi không thể tiếp tục an toàn')
        than = than.replace('(đây là thứ duy nhất được trả về)', '(trả lời trong chat)')
    than = than.replace('$ARGUMENTS', 'Lấy từ tin nhắn của người dùng và ngữ cảnh liên quan trong hội thoại.')
    moi = than.replace(f'~/.claude/skills/{ten}/', '<thư-mục-skill>/')
    if moi != than:
        i = max(moi.find('```bash'), 0)
        moi = moi[:i] + '`<thư-mục-skill>` là thư mục chứa file SKILL.md này; thay bằng đường dẫn tuyệt đối trước khi chạy.\n\n' + moi[i:]
    d = dau.get('description', '')
    gia_tri = d.partition(':')[2].strip()
    if '\n' not in d and gia_tri[:1] not in ('"', "'", '|', '>'):
        dau['description'] = 'description: ' + json.dumps(gia_tri, ensure_ascii=False)
    return '---\n' + '\n'.join(v for k, v in dau.items() if k in DUOC_PHEP) + '\n---\n' + moi


def nen(goc, ten, dich):
    # Ngày giờ cố định để nội dung không đổi thì file zip cũng không đổi
    with zipfile.ZipFile(dich, 'w', zipfile.ZIP_DEFLATED) as z:
        for f in sorted(p for p in goc.rglob('*') if p.is_file()):
            rel = f.relative_to(goc)
            data = f.read_bytes()
            if str(rel) == 'SKILL.md':
                data = ban_claude_ai(ten, data.decode()).encode()
            i = zipfile.ZipInfo(f'{ten}/{rel.as_posix()}', (2026, 1, 1, 0, 0, 0))
            i.compress_type = zipfile.ZIP_DEFLATED
            i.external_attr = (0o755 if f.suffix in ('.sh', '.mjs', '.py') else 0o644) << 16
            z.writestr(i, data)


def readme(ten_skill):
    nhom = json.loads((REPO / 'danh_muc.json').read_text())
    da_co = {s for n in nhom for s in n['skill']}
    la = {s: '' for s in ten_skill if s not in da_co}
    if la:
        nhom.append({'nhom': 'Chưa phân nhóm', 'mo_ta': 'Skill mới, thêm vào `danh_muc.json` để xếp nhóm.', 'skill': la})
    ra = ['# claude-skill', '', f'Bộ {len(ten_skill)} skill Claude cá nhân, tự đồng bộ hằng ngày từ `~/.claude/skills`.', '', '## Danh mục', '']
    for n in nhom:
        co = [s for s in n['skill'] if s in ten_skill]
        if not co:
            continue
        ra += [f"### {n['nhom']}", '']
        if n['mo_ta']:
            ra += [n['mo_ta'], '']
        ra += ['| Skill | Công dụng | Bản claude.ai |', '|---|---|---|']
        for s in co:
            mo_ta = n['skill'][s]
            if not mo_ta:
                g = tach((GOC / s / 'SKILL.md').read_text())[0].get('description', '').partition(':')[2].strip().strip('"\'')
                mo_ta = g[:160].replace('|', '\\|') + ('…' if len(g) > 160 else '')
            ra.append(f'| [{s}](.claude/skills/{s}/SKILL.md) | {mo_ta} | [zip](claude-ai/{s}.zip) |')
        ra.append('')
    ra += ['## Cách dùng', '',
           '- **Claude Code trên máy khác:** chép các thư mục trong `.claude/skills/` vào `~/.claude/skills/`.',
           '- **Claude Code cloud:** mở phiên với repo này, hoặc chép `.claude/skills/` vào repo cần dùng rồi commit.',
           '- **claude.ai:** tải từng file trong `claude-ai/` lên ở mục Plugins → Add → Upload plugin. Bản này đã bỏ các khóa mà claude.ai không nhận.', '',
           'Giọng đọc cần VieNeu-TTS. Dựng video và ảnh bìa cần Node 22 trở lên, Chrome và ffmpeg.', '',
           '## Đồng bộ', '',
           'Sửa skill ở `~/.claude/skills`, không sửa trong repo: `.claude/skills/`, `claude-ai/` và file README này được ghi đè mỗi lần đồng bộ. Nhóm và mô tả ngắn nằm trong `danh_muc.json`.', '',
           '```bash', 'python3 scripts/dong_bo.py', '```', '']
    (REPO / 'README.md').write_text('\n'.join(ra))


def main():
    thu = '--thu' in sys.argv
    nguon = sorted(p.parent for p in SRC.glob('*/SKILL.md'))
    if not nguon:
        raise RuntimeError(f'không thấy skill nào trong {SRC}, dừng để khỏi xóa nhầm')
    if not thu and git('ls-remote', '--heads', 'origin', 'main'):
        git('pull', '--rebase', '--autostash', 'origin', 'main')
    tam = REPO / '.git/dong-bo-tam'
    shutil.rmtree(tam, ignore_errors=True)
    for p in nguon:
        shutil.copytree(p, tam / p.name, ignore=BO_QUA)
    lo = [str(f.relative_to(tam)) for f in tam.rglob('*') if f.is_file() and BI_MAT.search(f.read_text(errors='ignore'))]
    if lo:
        shutil.rmtree(tam)
        raise RuntimeError('nghi có mật khẩu hoặc khóa, chưa đẩy gì: ' + ', '.join(lo))
    shutil.rmtree(GOC, ignore_errors=True); GOC.parent.mkdir(exist_ok=True); shutil.move(tam, GOC)
    shutil.rmtree(ZIP, ignore_errors=True); ZIP.mkdir()
    ten = [p.name for p in nguon]
    for t in ten:
        nen(GOC / t, t, ZIP / f'{t}.zip')
    readme(ten)
    if thu:
        return print(f'Đã cập nhật {len(ten)} skill, chưa commit.')
    git('add', '-A', '--', *QUAN_LY)
    doi = git('diff', '--cached', '--name-only').splitlines()
    if doi:
        s = sorted({f.split('/')[2] for f in doi if f.startswith('.claude/skills/')})
        git('commit', '-m', 'Đồng bộ skill: ' + (', '.join(s) if s else 'cập nhật danh mục và script'))
    if git('rev-parse', 'HEAD') != git('ls-remote', 'origin', 'refs/heads/main').split('\t')[0]:
        git('push', '-u', 'origin', 'main')
        print(f'Đã push {git("rev-parse", "--short", "HEAD")} ({len(doi)} file đổi).')
    else:
        print('Không có gì thay đổi.')


if __name__ == '__main__':
    print(time.strftime('%Y-%m-%d %H:%M:%S'), end='  ', flush=True)
    try:
        main()
    except Exception as e:
        print('LỖI:', e)
        subprocess.run(['osascript', '-e', 'on run a', '-e', 'display notification (item 1 of a) with title "Đồng bộ skill lỗi"', '-e', 'end run', str(e)[:200]], capture_output=True)
        sys.exit(1)
