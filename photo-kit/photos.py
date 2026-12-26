"""Run with python3 photo-kit/photos.py from your portfolio checkout."""
from pathlib import Path
from urllib.parse import quote
import json, shutil, re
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
items=[]
for p in sorted(folder.iterdir(),key=lambda p:p.name,reverse=True):
    if p.is_symlink() or not p.is_file() or p.name.startswith('.') or p.suffix.lower() not in {'.jpg','.jpeg','.webp','.png'}:
        continue
    title=re.sub(r'^\d{4}-\d{2}-\d{2}[_ ]+', '', p.stem).replace('_',' ')
    items.append(dict(title=title,src='photos/'+quote(p.name)))
if not gallery.exists():
    shutil.copyfile(kit/'gallery.js',gallery)
data.write_text(prefix+json.dumps(items,ensure_ascii=False,indent=2)+';\n',encoding='utf-8')
if tag not in html:
    mark='</body>' if '</body>' in html else '</html>'
    index.write_bytes(html.replace(mark,tag+'\n'+mark,1).encode('utf-8'))
print('写真タブを更新しました。合計',len(items),'枚')
