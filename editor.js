const paths={terminal:'M4 5l7 7-7 7M13 19h8',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',moon:'M21 14A9 9 0 0 1 10 3 9 9 0 1 0 21 14',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2M12 21v2M1 12h2M21 12h2M4 4l2 2M18 18l2 2M20 4l-2 2M6 18l-2 2',share:'M12 15V3m-5 5 5-5 5 5M5 11H3v10h18V11h-2',school:'M1 9l11-6 11 6-11 6zM6 12v5q6 5 12 0v-5M22 10v7',network:'M9 2h6v6H9zM2 16h6v6H2zM16 16h6v6h-6zM12 8v4M5 16v-4h14v4',book:'M12 6Q8 3 2 5v15q6-2 10 0 4-2 10 0V5q-6-2-10 1v14',case:'M2 7h20v14H2zM8 7V3h8v4M2 12q10 4 20 0M12 13v3',user:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0',close:'M6 6l12 12M18 6 6 18',link:'M9 15l6-6M10 7l3-3a5 5 0 0 1 7 7l-3 3M7 10l-3 3a5 5 0 0 0 7 7l3-3'}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const $=id=>document.getElementById(id), feed=$('feed'),modal=$('modal'),content=$('content'),theme=$('theme')
document.querySelectorAll('[data-i]').forEach(e=>e.insertAdjacentHTML('afterbegin',icon(e.dataset.i)))
function paint(){document.querySelectorAll('[data-art]').forEach(e=>art(e,e.dataset.art))}
function mode(d){document.body.classList.toggle('dark',d);theme.innerHTML=icon(d?'sun':'moon')}
mode(localStorage.mode==='dark');theme.onclick=()=>{mode(!document.body.classList.contains('dark'));localStorage.mode=document.body.className}
paint()
async function copyLink(hash,b){alert('ローカル編集用です。共有リンクは公開サイトからコピーしてください。');return;let url=location.href.split('#')[0]+hash;try{await navigator.clipboard.writeText(url);let prev=b.innerHTML;b.innerHTML='コピー済み';setTimeout(()=>b.innerHTML=prev,1300)}catch{prompt('リンクをコピー',url)}}
const draft=()=>JSON.parse(localStorage.naviDrafts||'[]')
const all=()=>[...draft(),...posts.filter(p=>!draft().some(x=>x.id===p.id))].sort((a,b)=>b.date.localeCompare(a.date))
const topics=p=>'<div class="tags">'+p.tags.map(t=>'<button onclick="search(this.textContent.slice(2))"># '+esc(t)+'</button>').join('')+'</div>'
const by=p=>'<div class="by"><canvas class="mini" width="29" height="29" data-art="fox"></canvas><strong>navi</strong> @navi_net · '+esc(p.date.replaceAll('-','.'))+(draft().some(x=>x.id===p.id)?'（下書き）':'')+'</div>'
function list(arr){feed.innerHTML=arr.map(p=>`<article class="post"><div class="row" style="margin:0;gap:0">${by(p)}<button class="ico" aria-label="記事リンクをコピー" onclick="copyLink('#post-${p.id}',this)">${icon('link')}</button></div><div class="row"><div><h2><a href="#post-${p.id}">${esc(p.title)}</a></h2><p>${esc(p.body.split('\n')[0])}</p>${topics(p)}</div><canvas class="thumb" width="96" height="68" data-art="${p.art}"></canvas></div></article>`).join('');paint()}
function openModal(title,html){$('label').textContent=title;content.innerHTML=html;if(!modal.open)modal.showModal();modal.scrollTop=0}
function search(q=''){openModal('記事を検索','<div class="edit"><input id="query" aria-label="検索キーワード" placeholder="タイトル・本文・タグから検索"><div id="hits"></div></div>')
let input=$('query');input.value=q;input.oninput=()=>{$('hits').innerHTML=all().filter(p=>[p.title,...p.tags,p.body].join(' ').toLowerCase().includes(input.value.trim().toLowerCase())).map(p=>'<a href="#post-'+p.id+'" onclick="if(location.hash===this.hash)route()">'+esc(p.title)+'</a>').join('')||'該当する記事はありません。'};input.oninput();input.focus()}
function editor(id){
let p=all().find(x=>x.id===id)||{title:'',date:new Date().toLocaleDateString('sv-SE'),tags:[],body:'',art:'cli'}
openModal('記事を書く','<form class="edit" id="form"><p class="sub">下書きはこのブラウザだけに保存されます。保存後に「記事を書く」を開き直して全記事を出力し、docs/posts.js を置き換えてください。未公開の下書きもすべて含まれます。</p><label>タイトル<input required maxlength="120" name="title" value="'+esc(p.title)+'"></label><label>日付<input required name="date" type="date" value="'+esc(p.date)+'"></label><label>タグ（カンマ区切り）<input name="tags" value="'+esc(p.tags.join(', '))+'"></label><label>本文<textarea name="body" required placeholder="最初の段落が一覧に表示されます。見出しは ## 、コードは行頭に半角スペース4つ。">'+esc(p.body)+'</textarea></label><button class="outline primary">下書きを保存</button><button type="button" class="outline" id="export">全記事を出力</button></form><div class="edit">記事を編集'+all().map(x=>'<a href="#write-'+x.id+'" onclick="if(location.hash===this.hash)route()">'+esc(x.title)+'</a>').join('')+'<a href="#write">新規作成</a></div>')
$('form').onsubmit=e=>{e.preventDefault();let data=Object.fromEntries(new FormData(e.target));data.tags=data.tags.split(/[,、，]/).map(x=>x.trim()).filter(Boolean);data.id=p.id||(crypto.randomUUID?.() || 'post'+Date.now());data.art=p.art;localStorage.naviDrafts=JSON.stringify([data,...draft().filter(x=>x.id!==data.id)]);location.hash='post-'+data.id}
$('export').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['window.posts='+JSON.stringify(all(),null,2)],{type:'text/javascript'}));a.download='posts.js';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
}
function route(){
let hash=location.hash.slice(1)||'blog',tab=['about','work'].includes(hash)?hash:'blog'
document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+tab))
if(tab==='work')feed.innerHTML='<section class="prose"><h2>学園祭のWi-Fi運用</h2><p>来場者向けの無線LANを構築・運用しました。ArubaのアクセスポイントとCiscoのスイッチを使い、VLANによるネットワークの分離や端末からの速度測定に取り組みました。</p><h2>ChuNOG8 でのネットワーク構築</h2><p>イベントの通信環境を支えるNOCチームに参加しました。VyOSを使い、BGPの経路交換やDHCPリレー、IPv6のルータ広告を扱いました。</p><h2>ConvivialNet での技術教育</h2><p>大学のネットワーク部でサブリーダーと教育係を務めています。15人が参加した体験会では、LANケーブルを実際に作るプログラムを運営しました。</p></section>'
else if(tab==='about')feed.innerHTML='<section class="prose"><h2>ConvivialNet</h2><p>中京大学の学生が運営するプロジェクトで、ネットワーク部のサブリーダーと教育係を務めています。体験会では、参加者と一緒にLANケーブルを作りました。</p><div class="by"><a class="outline" href="https://www.convivial.ne.jp/index.php" target="_blank" rel="noopener noreferrer">公式サイト</a><a class="outline" href="https://x.com/ConvivialNet" target="_blank" rel="noopener noreferrer">公式X（@ConvivialNet）</a></div><h2>ネットワークを学ぶ理由</h2><p>中京大学 工学部 情報工学科で学んでいます。イベント会場で利用者の端末が通信できるまでに、無線LANやスイッチ、ルータがどう連携するのかに興味があります。将来は通信事業者のネットワーク設計・構築に携わりたいです。</p><h3>検証や運用で使った技術</h3><p>Cisco IOS、VyOS、Aruba AP、VLAN、OSPF、BGP、IPv6、Linux、Docker</p><h3>研究テーマ</h3><p>機能安全通信における暗号方式の誤り伝搬特性を調べています。通信中に生じたビット誤りが復号後のデータにどう現れるかを、方式ごとに整理しています。</p><h3>取得資格</h3><p>ITパスポート、情報セキュリティマネジメント、生成AIパスポート</p></section>'
else list(all())
if(hash==='write'||hash.startsWith('write-'))return editor(hash.slice(6))
let p=all().find(x=>'post-'+x.id===hash)
if(p){openModal('技術ブログ','<article class="prose">'+by(p)+'<h2>'+esc(p.title)+'</h2>'+topics(p)+p.body.split(/\n\s*\n/).map(s=>s.startsWith('    ')?'<pre>'+esc(s.replace(/^    /gm,''))+'</pre>':s.startsWith('## ')?'<h3>'+esc(s.split('\n')[0].slice(3))+'</h3><p>'+esc(s.split('\n').slice(1).join('\n'))+'</p>':'<p>'+esc(s)+'</p>').join('')+'<button class="outline" onclick="copyLink(location.hash,this)">'+icon('link')+' リンクをコピー</button></article>');paint()}else modal.close()}
modal.onclose=()=>{if(/^#(post-|write)/.test(location.hash))history.replaceState(null,'','#blog')}
modal.onclick=e=>{if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left)modal.close()}
window.onhashchange=route;route()
