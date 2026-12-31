"""Import selected Markdown posts into the static navi.log feed."""
import sys
sys.dont_write_bytecode = True
import argparse
import datetime
import json
import os
from pathlib import Path
import re
import tempfile

TARGET = Path(__file__).resolve().parents[1] / "docs/posts.js"
LEGACY = re.compile(r"""\{id:'([\w-]+)',title:'([^'\\]*)',date:'([\d-]+)',tags:\[('[^'\\]*'(?:,'[^'\\]*')*)?\],art:'([\w-]+)',body:`([^`\\]*)`\}""", re.ASCII)


def load_posts(text):
    match = re.fullmatch(r"\s*window\.posts\s*=\s*(\[.*\])\s*;?\s*", text, re.S)
    if not match:
        raise ValueError("posts.js の形式を確認してね")
    src = match[1]
    try:
        posts = json.loads(src)
    except ValueError:
        # Original static sample data only. Never execute JavaScript.
        posts = []
        for item in LEGACY.finditer(src):
            key, title, date, tags, art, body = item.groups()
            if '${' in body:
                raise ValueError("動的な本文には非対応だよ")
            posts.append(dict(id=key, title=title, date=date,
                              tags=re.findall("'([^']*)'", tags or ''), art=art, body=body))
        if not posts or re.sub(r'\s+', '', LEGACY.sub('X', src)) != '['+','.join(['X']*len(posts))+']':
            raise ValueError("旧形式を読み取れなかったよ。エディタで対象記事を開き、1本を反映した posts.js を出力してね")
    if not isinstance(posts, list) or any(not isinstance(p, dict) or not isinstance(p.get('id'), str) for p in posts):
        raise ValueError("記事形式エラー")
    if len({p['id'] for p in posts}) != len(posts):
        raise ValueError("posts.js 内に重複 ID があるよ")
    return posts


def read_note(path):
    if path.suffix.lower() != '.md':
        raise ValueError("拡張子は .md にしてね")
    body = path.read_text(encoding='utf-8-sig')
    meta = {}
    if body.startswith('---\n'):
        head = re.match(r'^---\n([\s\S]*?)\n---(?:\n|$)', body)
        if not head:
            raise ValueError("冒頭の設定を --- で閉じてね")
        body = body[head.end():]
        for row in head[1].splitlines():
            if not row.strip():
                continue
            key, sep, raw = row.partition(':')
            if not sep or key not in ('id','title','date','tags','art','slug','summary') or key in meta:
                raise ValueError('設定を確認してね → '+row)
            raw = raw.strip()
            value = json.loads(raw) if raw.startswith(('"','[')) else raw
            if key == 'tags' and isinstance(value, list) and all(isinstance(t,str) for t in value):
                value = ', '.join(value)
            if not isinstance(value,str) or '\n' in value or '\r' in value:
                raise ValueError(key+' の形式エラー')
            meta[key] = value
    meta.setdefault('id',path.stem)
    if not re.fullmatch(r'[a-zA-Z0-9_-]+',meta['id']):
        raise ValueError("id またはファイル名には半角英数字、-、_ を使ってね")
    if not meta.get('title'):
        title = re.match(r'^# (.+)',body)
        meta['title'] = title[1] if title else path.stem
        body = re.sub(r'^# .+\n?', '', body)
    meta.setdefault('date',datetime.date.today().isoformat())
    if datetime.date.fromisoformat(meta['date']).isoformat() != meta['date']:
        raise ValueError("日付は YYYY-MM-DD で指定してね")
    meta.setdefault('art','cli')
    if meta['art'] not in ('cli','wifi','switch','rack','network','cable','cloud','lock','code','notes','night','cat',
                             'router','ap','fiber','noc','route','packet','terminal','data',
                             'merge','stamp','database','bug','talk','lab','foxdesk','catbox'):
        raise ValueError("art の値を blog-kit/README.md で確認してね")
    if not body.strip() or not meta['title'].strip() or len(meta['title'])>120:
        raise ValueError("タイトル（120文字以内）と本文を確認してね")
    meta['tags'] = [t.strip() for t in re.split('[,、，]',meta.get('tags','')) if t.strip()]
    return dict(meta,body=body)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('files',type=Path,nargs='+')
    parser.add_argument('--update',action='store_true',help='同じ ID の記事を更新する')
    parser.add_argument('--check',action='store_true',help='変更せずに確認する')
    args = parser.parse_args()
    original = TARGET.read_bytes()
    posts = load_posts(original.decode('utf-8-sig'))
    ids = {p['id'] for p in posts}
    incoming = {}
    for path in args.files:
        p = read_note(path)
        key = p['id']
        if key in incoming:
            raise ValueError('入力の ID 重複 → '+key)
        if key in ids and not args.update:
            raise ValueError('同じ ID があるよ。更新する場合は --update を追加してね → '+key)
        incoming[key] = p
        print('更新' if key in ids else '追加', key, p['title'])
    from build import routes, build
    for old in posts:
        if old['id'] in incoming and old.get('slug'):
            incoming[old['id']].setdefault('slug',old['slug'])
    result = list(incoming.values()) + [p for p in posts if p['id'] not in incoming]
    routes(result)
    if args.check:
        return
    content = 'window.posts='+json.dumps(result,ensure_ascii=False,indent=2)+';\n'
    with tempfile.NamedTemporaryFile(dir=TARGET.parent,delete=False) as f:
        tmp = Path(f.name)
    try:
        tmp.write_text(content,encoding='utf-8')
        os.chmod(tmp, TARGET.stat().st_mode & 0o777)
        if TARGET.read_bytes() != original:
            raise ValueError('処理中に posts.js が変更されたよ')
        os.replace(tmp,TARGET)
    finally:
        if tmp.exists():
            tmp.unlink()
    build()
    print('docs/posts.js を更新 · 合計',len(result),'記事')


if __name__ == '__main__':
    try:
        main()
    except (OSError, ValueError) as error:
        raise SystemExit('更新を中止したよ → '+str(error))
