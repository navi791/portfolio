"""Run with python3 photo-kit/photos.py from your portfolio checkout."""
from pathlib import Path
from urllib.parse import quote
import json, shutil, re, unicodedata
from datetime import date
kit = Path(__file__).resolve().parent
docs = kit.parent / 'docs'
index = docs / 'index.html'
if not index.is_file():
    raise SystemExit('photo-kit を docs と同じ階層に置いてね。')
html = index.read_bytes().decode('utf-8')
tag = '<script src="photos.js"></script><script src="gallery.js"></script>'
if not all(key in html for key in ['<nav','id="feed"', '</html>']):
    raise SystemExit('HTML の構成が違うため変更を中止しました。')
gallery = docs / 'gallery.js'
data = docs / 'photos.js'
prefix = '// Created by photo-kit\nwindow.portfolioPhotos = '
if gallery.exists() and gallery.read_bytes() != (kit/'gallery.js').read_bytes():
    raise SystemExit('既存の gallery.js があるため中止しました。')
if data.exists() and not data.read_text(encoding='utf-8').startswith(prefix):
    raise SystemExit('既存の photos.js があるため中止しました。')
if tag not in html and ('gallery.js' in html or 'photos.js' in html):
    raise SystemExit('別の写真用スクリプトがあります。変更を中止しました。')
folder = docs / 'photos'
folder.mkdir(exist_ok=True)
def norm(value):
    return unicodedata.normalize('NFC', value)

# Optional metadata overrides. Never read EXIF or publish GPS fields.
config = kit / 'metadata.json'
metadata = json.loads(config.read_text(encoding='utf-8')) if config.is_file() else {}
if not isinstance(metadata, dict):
    raise SystemExit('metadata.json はファイル名をキーとするオブジェクトにしてください。')
metadata = {norm(name): value for name, value in metadata.items()}
if 'overrides' in globals():
    metadata=overrides
items=[]
for p in sorted(folder.iterdir(),key=lambda p:p.name,reverse=True):
    if p.is_symlink() or not p.is_file() or p.name.startswith('.') or p.suffix.lower() not in {'.jpg','.jpeg','.webp','.png'}:
        continue
    info = metadata.get(norm(p.name), {})
    if not isinstance(info, dict):
        raise SystemExit(f'{p.name} の設定を確認してください。')
    name, *tags = re.split(r'[#＃]',norm(p.stem))
    parts = re.split(r'[@＠]', name, maxsplit=1)
    name = parts[0]
    location = parts[1].strip() if len(parts) == 2 else ''
    match = re.match(r'^(\d{4}-\d{2}-\d{2})(?:[ _]+|$)',name.strip())
    day = match.group(1) if match else ''
    title = (name.strip()[match.end():] if match else name).strip().replace('_',' ')
    tags = info.get('tags',tags)
    if not isinstance(tags,list) or not all(isinstance(t,str) for t in tags):
        raise SystemExit(f'{p.name} の tags は文字列の配列にしてください。')
    tags = list(dict.fromkeys(t.strip().lstrip('#＃').strip() for t in tags))
    entry = dict(src='photos/'+quote(p.name),tags=[t for t in tags if t])
    for key,default in [('title',title),('date',day),('description',''),('location',location),('alt','')]:
        value = info.get(key,default)
        if not isinstance(value,str):
            raise SystemExit(f'{p.name} の {key} は文字列にしてください。')
        if value.strip():
            entry[key]=value.strip()
    if 'date' in entry:
        try:
            if date.fromisoformat(entry['date']).isoformat()!=entry['date']:
                raise ValueError
        except ValueError:
            raise SystemExit(f'{p.name} の日付は YYYY-MM-DD で指定してください。')
    items.append(entry)
items.sort(key=lambda entry:entry.get('date',''),reverse=True)
if not globals().get('preview_only'):
    if not gallery.exists():
        shutil.copyfile(kit/'gallery.js',gallery)
    data.write_text(prefix+json.dumps(items,ensure_ascii=False,indent=2)+';\n',encoding='utf-8')
    if tag not in html:
        mark='</body>' if '</body>' in html else '</html>'
        index.write_bytes(html.replace(mark,tag+'\n'+mark,1).encode('utf-8'))
    print('写真タブを更新しました。合計',len(items),'枚')
