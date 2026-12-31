"""navi.log Studio — python3 navi.py [--no-open]"""
import sys
import hashlib
sys.dont_write_bytecode = True
import json, os, re, runpy, subprocess, tempfile, webbrowser, unicodedata
from pathlib import Path
from datetime import date
from urllib.parse import unquote
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

ROOT = Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT/'blog-kit'))
import serve, build
DOC = ROOT/'docs'
PHOTOS = DOC/'photos'
PHOTO_JS = DOC/'photos.js'
POSTS = DOC/'posts.js'
URL = serve.ORIGIN+'/studio.html'


def check_path(p):
    if p.resolve()!=p or not ROOT in p.parents:
        raise ValueError('リンク先には保存できないよ。'+p.name)


def atomic(p, data):
    check_path(p)
    if data is None:
        p.unlink(missing_ok=True)
        return
    p.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=p.parent,delete=False) as f:
        tmp=Path(f.name)
    try:
        tmp.write_bytes(data)
        tmp.chmod(p.stat().st_mode & 0o777 if p.exists() else 0o644)
        os.replace(tmp,p)
    finally:
        tmp.unlink(missing_ok=True)


def apply(files, expected):
    # Snapshot only changed outputs. Never touch the Git index.
    changes={}
    for p,v in files.items():
        check_path(p)
        before=p.read_bytes() if p.exists() else None
        after=v.encode() if v is not None else None
        if before!=after:
            changes[p]=(before,after)
    if POSTS.read_bytes()!=expected:
        raise serve.Conflict
    if not changes:
        return
    serve.BACKUPS.mkdir(parents=True,exist_ok=True)
    backup=Path(tempfile.mkdtemp(prefix='studio-',dir=serve.BACKUPS))
    done=[]
    try:
        for p,(before,after) in changes.items():
            if before is not None:
                dest=backup/p.relative_to(ROOT)
                dest.parent.mkdir(parents=True,exist_ok=True)
                dest.write_bytes(before)
            if (p.read_bytes() if p.exists() else None)!=before:
                raise serve.Conflict
            atomic(p,after)
            done.append(p)
    except Exception:
        for p in reversed(done):
            atomic(p,changes[p][0])
        raise
    print('控え',backup,flush=True)


def photo_data():
    check_path(PHOTOS)
    try:
        config=runpy.run_path(str(ROOT/'photo-kit/photos.py'),init_globals={'preview_only':True})
    except SystemExit as exc:
        raise ValueError(str(exc))
    return config['items'],config['prefix']+json.dumps(config['items'],ensure_ascii=False,indent=2)+';\n'


def git(*args):
    return subprocess.run(['git','--no-optional-locks','-c','core.quotepath=false',*args],cwd=ROOT,
                          check=True,capture_output=True,text=True,timeout=5).stdout


def state():
    records=serve.load_posts(POSTS.read_text(encoding='utf-8-sig'))
    pages,stale=build.plan(records)
    ready=not stale and all(p.exists() and p.read_text(encoding='utf8')==v for p,v in pages.items())
    try:
        items,data=photo_data()
        synced=PHOTO_JS.read_text(encoding='utf8')==data
        warning=''
    except (ValueError,OSError) as exc:
        items,synced,warning=[],False,str(exc)
    try:
        branch=git('branch','--show-current').strip() or 'HEAD'
        changes=git('status','--porcelain','--untracked-files=all').splitlines()
    except (OSError,subprocess.SubprocessError,UnicodeError):
        branch,changes='',[]
    return dict(posts=[{k:p[k] for k in ('id','date','title')} for p in records],photos=items,
                ready=ready,synced=synced,warning=warning,branch=branch,changes=changes,
                slugs=build.routes(records),site=build.site_url())


def update(action,req):
    raw=POSTS.read_bytes()
    records=serve.load_posts(raw.decode('utf-8-sig'))
    files={}
    if action=='save':
        if req['expected']!=records:
            raise serve.Conflict
        p=req['post']
        if not all(isinstance(p[k],str) and p[k].strip() for k in ('title','body','id','slug','date','art')):
            raise ValueError('記事の必須項目を確認してね。')
        if not (re.fullmatch('[a-zA-Z0-9_-]+',p['art']) and isinstance(p['tags'],list)
                and all(isinstance(tag,str) for tag in p['tags']) and isinstance(p.get('summary',''),str)
                and date.fromisoformat(p['date']).isoformat()==p['date'] and len(p['title'])<=120):
            raise ValueError('記事の形式を確認してね。')
        records=[p]+[old for old in records if old['id']!=p['id']]
        files[POSTS]='window.posts='+json.dumps(records,ensure_ascii=False,indent=2,allow_nan=False)+';\n'
    if action in ('save','build'):
        pages,stale=build.plan(records)
        files.update(pages)
        files.update({path:None for path in stale})
    if action in ('photos','build'):
        items,files[PHOTO_JS]=photo_data()
    apply(files,raw)
    return {'ok':True,'slugs':build.routes(records)}


def upload(name,data):
    name=unicodedata.normalize('NFC',unquote(name))
    if (not name or name.startswith('.') or len(name.encode())>250 or re.search(r'[/\\:\x00-\x1f]',name)
        or not ((name.endswith('.jpg') and data.startswith(b'\xff\xd8\xff') and data.endswith(b'\xff\xd9'))
        or (name.endswith('.webp') and data[:4]==b'RIFF' and data[8:12]==b'WEBP'))):
        raise ValueError('ファイル名か画像形式を確認してね。')
    check_path(PHOTOS)
    PHOTOS.mkdir(exist_ok=True)
    path=PHOTOS/name
    check_path(path)
    if any(unicodedata.normalize('NFC',p.name).casefold()==name.casefold() for p in PHOTOS.iterdir()):
        raise ValueError('同名の写真があるよ。タイトルを変えてね。')
    with path.open('xb') as f:
        try:
            f.write(data)
            f.close()
            return update('photos',{})
        except Exception:
            path.unlink(missing_ok=True)
            raise


def article_image(data):
    # Do not use the client-supplied filename or MIME type as a path.
    if data.startswith(b'\x89PNG\r\n\x1a\n') and data[12:16]==b'IHDR' and b'IEND' in data[-16:]:
        ext='png'
    elif data.startswith(b'\xff\xd8\xff') and data.endswith(b'\xff\xd9'):
        ext='jpg'
    elif data[:6] in (b'GIF87a',b'GIF89a') and len(data)>13 and data.endswith(b';'):
        ext='gif'
    elif data[:4]==b'RIFF' and data[8:12]==b'WEBP' and data[12:16] in (b'VP8 ',b'VP8L',b'VP8X'):
        ext='webp'
    else:
        raise ValueError('PNG・JPEG・WebP・GIF の画像を選んでね。')
    name='article-'+hashlib.sha256(data).hexdigest()[:24]+'.'+ext
    path=DOC/'images'/name
    check_path(path)
    path.parent.mkdir(exist_ok=True)
    if path.exists():
        if path.read_bytes()!=data:
            raise ValueError('同名の別ファイルがあるため保存できません。')
    else:
        atomic(path,data)
    return dict(src='images/'+name)


class Studio(serve.Handler):
    def send_head(self):
        if self.headers.get('Host')!=serve.HOST:
            return self.send_error(403)
        path=Path(self.translate_path(self.path))
        if path.resolve()!=path:
            return self.send_error(403)
        if self.path in ('/studio.html','/studio.js','/studio.css'):
            return SimpleHTTPRequestHandler.send_head(self)
        return super().send_head()

    def do_POST(self):
        if self.path=='/_navi/remove':
            return super().do_POST()
        if (self.headers.get('Host')!=serve.HOST or self.headers.get('Origin')!=serve.ORIGIN or
            self.headers.get('X-Navi-Studio')!='1' or self.headers.get('Transfer-Encoding')):
            return self.reply(403,error='Studio を 127.0.0.1:8000 から開いてね。')
        if self.path not in ['/_studio/'+k for k in ('state','build','save','photos','upload','image')]:
            return self.reply(404,error='操作が見つかりません。')
        action=self.path.split('/')[-1]
        try:
            self.connection.settimeout(20)
            size=int(self.headers.get('Content-Length','0'))
            if not 0<size<=32*1024**2:
                return self.reply(413,error='32MB 以内にしてね。')
            data=self.rfile.read(size)
            if len(data)!=size:
                raise ValueError('転送が中断されたよ。')
            with serve.LOCK:
                if action=='state':
                    result=state()
                elif action=='image':
                    result=article_image(data)
                elif action=='upload':
                    result=upload(self.headers['X-Navi-Name'],data)
                else:
                    result=update(action,json.loads(data))
        except serve.Conflict:
            return self.reply(409,error='別の画面で更新されたよ。下書きを保存して再読み込みしてね。')
        except (ValueError,KeyError,TypeError,OSError,RecursionError) as exc:
            return self.reply(400,error=str(exc) or 'データを確認してね。')
        self.reply(200,**result)


if __name__=='__main__':
    try:
        server=ThreadingHTTPServer(('127.0.0.1',8000),Studio)
    except OSError:
        sys.exit('8000 番が使用中だよ。前のサーバーを Control+C で止めてから再実行してね。')
    print('navi.log Studio  '+URL+'  終了 Control+C',flush=True)
    if '--no-open' not in sys.argv:
        import threading
        threading.Timer(.4,webbrowser.open,args=(URL,)).start()
    with server:
        try: server.serve_forever()
        except KeyboardInterrupt: pass
