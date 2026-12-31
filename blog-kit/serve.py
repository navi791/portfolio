"""Local-only navi.log preview and article removal. Python 3.9+."""
import sys
sys.dont_write_bytecode = True
import json
import os
import tempfile
import threading
from datetime import datetime
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re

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

ROOT = TARGET.parents[1]
HOST = '127.0.0.1:8000'
ORIGIN = 'http://' + HOST
BACKUPS = Path.home() / 'Library/Application Support/navi.log/backups'
LOCK = threading.Lock()


class Conflict(Exception):
    pass


def remove(request):
    expected, selected = request['expected'], request['ids']
    if not isinstance(selected, list) or not selected or not all(isinstance(i, str) for i in selected):
        raise ValueError
    ids = set(selected)
    if len(ids) != len(selected):
        raise ValueError
    if TARGET.resolve() != TARGET:
        raise ValueError
    before = TARGET.read_bytes()
    records = load_posts(before.decode('utf-8-sig'))
    if records != expected or not ids.issubset({p['id'] for p in records}):
        raise Conflict
    kept = [p for p in records if p['id'] not in ids]
    data = 'window.posts=' + json.dumps(kept, ensure_ascii=False, indent=2, allow_nan=False) + ';\n'
    BACKUPS.mkdir(mode=0o700, parents=True, exist_ok=True)
    stamp = datetime.now().strftime('%Y%m%d-%H%M%S-')
    with tempfile.NamedTemporaryFile(dir=BACKUPS, prefix=stamp, suffix='-posts.js', delete=False) as backup:
        backup.write(before)
        backup.flush()
        os.fsync(backup.fileno())
    with tempfile.NamedTemporaryFile(dir=TARGET.parent, delete=False) as f:
        tmp = Path(f.name)
    try:
        tmp.write_text(data, encoding='utf-8')
        tmp.chmod(TARGET.stat().st_mode & 0o777)
        if TARGET.read_bytes() != before:
            raise Conflict
        os.replace(tmp, TARGET)
    finally:
        tmp.unlink(missing_ok=True)
    from build import build
    build()
    print('控え', backup.name, flush=True)
    return {'remaining':len(kept), 'backup':Path(backup.name).name}


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Frame-Options','DENY')
        self.send_header('X-Content-Type-Options','nosniff')
        super().end_headers()

    def send_head(self):
        if self.headers.get('Host') != HOST:
            return self.send_error(403)
        path = Path(self.translate_path(self.path)).resolve()
        if path == ROOT:
            path = ROOT/'index.html'
        allowed = {'editor.html','editor.js','manage.js','index.html'}
        if not ((path.parent == ROOT and path.name in allowed) or ROOT/'docs' in path.parents or path == ROOT/'docs'):
            return self.send_error(404)
        if any(part.startswith('.') for part in path.relative_to(ROOT).parts):
            return self.send_error(404)
        for h in ('If-Modified-Since','If-None-Match'):
            del self.headers[h]
        return super().send_head()

    def list_directory(self, path):
        return self.send_error(404)

    def reply(self, code, **obj):
        data = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header('Content-Type','application/json; charset=utf-8')
        self.send_header('Content-Length',str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_POST(self):
        if self.path != '/_navi/remove':
            return self.reply(404,error='URL が違います。')
        if (self.headers.get('Host') != HOST or self.headers.get('Origin') != ORIGIN
                or self.headers.get('X-Navi-Editor') != 'remove-v1'
                or self.headers.get_content_type() != 'application/json'
                or self.headers.get('Transfer-Encoding')):
            return self.reply(403,error='ローカル編集画面から操作してね。')
        try:
            n = int(self.headers.get('Content-Length','0'))
            if not 0 < n <= 16777216:
                return self.reply(413,error='データ量を確認してね。上限は16 MiBだよ。')
            self.connection.settimeout(15)
            req = json.loads(self.rfile.read(n))
            with LOCK:
                result = remove(req)
        except Conflict:
            return self.reply(409,error='記事が別の画面で変更されたよ。再読み込みして選び直してね。')
        except (ValueError, TypeError, KeyError, RecursionError):
            return self.reply(400,error='記事データを確認できなかったので中止したよ。')
        except OSError:
            return self.reply(500,error='控えの作成かファイルの更新に失敗したよ。保存先を確認してね。')
        self.reply(200,**result)


if __name__ == '__main__':
    if not (ROOT/'manage.js').is_file() or not TARGET.is_file():
        sys.exit('portfolio のファイル配置を確認してね。')
    try:
        server = ThreadingHTTPServer(('127.0.0.1',8000), Handler)
    except OSError as e:
        sys.exit('8000番を利用できません。以前のサーバーを Control+C で終了してね。 '+str(e))
    print('記事管理  '+ORIGIN+'/editor.html#blog\n公開確認  '+ORIGIN+'/docs/#blog\n終了  Control+C',flush=True)
    with server:
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
