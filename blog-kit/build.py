"""Generate public article routes from docs/posts.js only."""
import sys
sys.dont_write_bytecode = True
import json
import re
from html import escape
from urllib.parse import urlsplit
from posts import TARGET, load_posts

DOCS = TARGET.parent
BLOG = DOCS / 'blog'
MAP = BLOG / 'routes.js'
PREFIX = 'window.naviRoutes='
MARK = '<!-- navi.log generated post -->'
DEFAULTS = {'post-1798642110932':'macbook-air-3months',
            'post-1798536344790':'team-development'}


def site_url():
    url = (DOCS.parent/'blog-kit/site-url.txt').read_text(encoding='utf8').strip().rstrip('/')
    parts = urlsplit(url)
    if parts.scheme != 'https' or not parts.hostname or parts.query or parts.fragment or parts.username:
        raise ValueError('site-url.txt に公開先の https URL を1行で指定してね')
    return url+'/'


def routes(posts):
    result = {}
    used = set()
    for p in posts:
        key = p['id']
        slug = p.get('slug', DEFAULTS.get(key, key.lower().replace('_','-')))
        if not re.fullmatch('[a-zA-Z0-9_-]+', key) or not isinstance(slug,str) or len(slug)>80 or not re.fullmatch('[a-z0-9]+(-[a-z0-9]+)*', slug):
            raise ValueError('slug を確認してね → '+key)
        if slug in used:
            raise ValueError('slug が重複しているよ → '+slug)
        used.add(slug)
        result[key] = slug
    return result


def page(template, p, slug, root):
    url = root+'blog/'+slug+'/'
    desc = p.get('summary') or ' '.join(line.strip() for line in p['body'].splitlines()
                                         if not line.lstrip().startswith(('#','```','|')))[:150]
    tags = {'og:type':'article', 'og:site_name':'navi.log', 'og:title':p['title'],
            'og:description':desc, 'og:url':url, 'og:image':root+'reader-night.png',
            'article:published_time':p['date']}
    head = [MARK, '<base href="../../">', '<title>'+escape(p['title'])+' | navi.log</title>',
            '<link rel="canonical" href="'+escape(url)+'">',
            '<meta name="description" content="'+escape(desc)+'">',
            '<meta name="twitter:card" content="summary_large_image">']
    head.extend(f'<meta property="{key}" content="{escape(value)}">' for key,value in tags.items())
    return template.replace('<html lang="ja">','<html lang="ja" data-article="'+p['id']+'" class="reading">',1).replace(
        '@@ARTICLE_HEAD@@', '\n'.join(head),1).replace(
        '<script src="photos.js"></script><script src="gallery.js"></script>','')


def plan(posts):
    mapping = routes(posts)
    root = site_url()
    template = (DOCS/'index.html').read_text(encoding='utf8')
    template, count = re.subn(r'<meta name="description"[^>]*><title>.*?</title>', '@@ARTICLE_HEAD@@',template)
    if count != 1 or '<html lang="ja">' not in template:
        raise ValueError('docs/index.html のヘッダーを確認してね')
    if BLOG.is_symlink() or MAP.is_symlink():
        raise ValueError('blog のリンクを確認してね')
    files = {BLOG/mapping[p['id']]/'index.html':page(template,p,mapping[p['id']],root) for p in posts}
    stale = set()
    for path in set(BLOG.glob('*/index.html')) | set(files):
        if path.parent.is_symlink() or path.is_symlink():
            raise ValueError(str(path))
        if path.exists():
            if MARK in path.read_text(encoding='utf8')[:500]:
                if path not in files:
                    stale.add(path)
            elif path in files:
                raise ValueError('既存ファイルと衝突 → '+str(path))
    if MAP.exists() and not MAP.read_text(encoding='utf8').startswith(PREFIX):
        raise ValueError('既存ファイルと衝突 → '+str(MAP))
    files[MAP] = PREFIX+json.dumps(dict(root=root,slugs=mapping),indent=2)+';\n'
    return files, stale


def build():
    posts = load_posts(TARGET.read_text(encoding='utf-8-sig'))
    files, stale = plan(posts)
    for path, html in files.items():
        path.parent.mkdir(parents=True, exist_ok=True)
        if not path.exists() or path.read_text(encoding='utf8') != html:
            path.write_text(html,encoding='utf8')
    for path in stale:
        path.unlink()
        if not any(path.parent.iterdir()):
            path.parent.rmdir()
    print('公開ページを生成 ·',len(posts),'記事 ·',site_url())


if __name__ == '__main__':
    try:
        build()
    except (ValueError, OSError, KeyError, TypeError) as e:
        sys.exit(str(e))
