const paths={terminal:'M4 5l7 7-7 7M13 19h8',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',moon:'M21 14A9 9 0 0 1 10 3 9 9 0 1 0 21 14',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2M12 21v2M1 12h2M21 12h2M4 4l2 2M18 18l2 2M20 4l-2 2M6 18l-2 2',share:'M12 15V3m-5 5 5-5 5 5M5 11H3v10h18V11h-2',school:'M1 9l11-6 11 6-11 6zM6 12v5q6 5 12 0v-5M22 10v7',network:'M9 2h6v6H9zM2 16h6v6H2zM16 16h6v6h-6zM12 8v4M5 16v-4h14v4',book:'M12 6Q8 3 2 5v15q6-2 10 0 4-2 10 0V5q-6-2-10 1v14',case:'M2 7h20v14H2zM8 7V3h8v4M2 12q10 4 20 0M12 13v3',user:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0',close:'M6 6l12 12M18 6 6 18',link:'M9 15l6-6M10 7l3-3a5 5 0 0 1 7 7l-3 3M7 10l-3 3a5 5 0 0 0 7 7l3-3'}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const $=id=>document.getElementById(id), feed=$('feed'),modal=$('modal'),content=$('content')
document.querySelectorAll('[data-i]').forEach(e=>e.insertAdjacentHTML('afterbegin',icon(e.dataset.i)))
function paint(){document.querySelectorAll('[data-art]').forEach(e=>e.classList.contains('thumb')?drawCover(e,e.dataset.art):art(e,e.dataset.art))}
paint()
function postLink(p){
  const slug=window.naviRoutes?.slugs?.[p.id]
  return typeof slug==='string'?'blog/'+slug+'/':'#post-'+p.id
}
const copyTimers=new WeakMap()
async function copyLink(hash,b){
  const url=new URL(hash,document.baseURI).href
  try{await navigator.clipboard.writeText(url)}
  catch{prompt('リンクをコピー',url);return}
  if(!b.isConnected)return
  clearTimeout(copyTimers.get(b))
  let note=b.querySelector('.copy-note')
  if(!note){
    note=document.createElement('span')
    note.className='copy-note'
    note.setAttribute('role','status')
    const compact=b.classList.contains('ico')
    const side=b.getBoundingClientRect().left>=130?'right':'left'
    b.style.position='relative'
    note.style.cssText='position:absolute;pointer-events:none;white-space:nowrap;font:600 13px/1.5 system-ui,sans-serif;border-radius:18px;display:grid;place-items:center;'+
      (compact?side+':calc(100% + 8px);top:50%;transform:translateY(-50%);padding:5px 12px;background:var(--tag);color:var(--accent);box-shadow:0 1px 5px #18163022':'inset:0;background:var(--paper);color:var(--accent)')
    b.append(note)
  }
  note.textContent='コピー済み'
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)note.animate?.([{opacity:0},{opacity:1}],{duration:130})
  copyTimers.set(b,setTimeout(()=>{note.remove();copyTimers.delete(b)},1300))
}
const all=()=>[...posts].sort((a,b)=>b.date.localeCompare(a.date))
const topics=p=>'<div class="tags">'+p.tags.map(t=>'<button onclick="search(this.textContent.slice(2))"># '+esc(t)+'</button>').join('')+'</div>'
const by=p=>'<div class="by"><canvas class="mini" width="29" height="29" data-art="fox"></canvas><strong>navi</strong> @navi_net · '+esc(p.date.replaceAll('-','.'))+'</div>'
function summaryLine(p){
  const text=cardSummary(p)
  return text?'<p>'+esc(text)+'</p>':''
}
function list(arr){feed.innerHTML=arr.map(p=>`<article class="post"><div class="row" style="margin:0;gap:0">${by(p)}<button class="ico" aria-label="記事リンクをコピー" onclick="copyLink('${postLink(p)}',this)">${icon('link')}</button></div><div class="row"><div><h2><a href="${postLink(p)}">${esc(p.title)}</a></h2>${summaryLine(p)}${topics(p)}</div><canvas class="thumb" width="96" height="68" data-art="${p.art}"></canvas></div></article>`).join('');paint()}
function openModal(title,html){$('label').textContent=title;content.innerHTML=html;if(!modal.open)modal.showModal();modal.scrollTop=0}
function search(q=''){openModal('記事を検索','<div class="edit"><input id="query" aria-label="検索キーワード" placeholder="タイトル・本文・タグから検索"><div id="hits"></div></div>')
let input=$('query');input.value=q;input.oninput=()=>{$('hits').innerHTML=all().filter(p=>[p.title,...p.tags,p.summary||'',p.body].join(' ').toLowerCase().includes(input.value.trim().toLowerCase())).map(p=>'<a href="'+postLink(p)+'" onclick="if(location.href===this.href)modal.close()">'+esc(p.title)+'</a>').join('')||'該当する記事はありません。'};input.oninput();input.focus()}
function route(){
const id=document.documentElement.dataset.article
const legacy=posts.find(p=>'#post-'+p.id===location.hash)
if(legacy && !postLink(legacy).startsWith('#')){
  location.replace(new URL(postLink(legacy),document.baseURI))
  return
}
if(id && !posts.some(p=>p.id===id)){
  location.replace(new URL('#blog',document.baseURI))
  return
}
if(window.readerPage(id?'post-'+id:location.hash.slice(1)||'blog',all(),false))return
let hash=location.hash.slice(1)||'blog',tab=['about','work'].includes(hash)?hash:'blog'
document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+tab))
if(tab==='work')feed.innerHTML='<section class="prose"><h2>学園祭のWi-Fi運用</h2><p>来場者向けの無線LANを構築・運用しました。ArubaのアクセスポイントとCiscoのスイッチを使い、VLANによるネットワークの分離や端末からの速度測定に取り組みました。</p><h2>ChuNOG8 でのネットワーク構築</h2><p>イベントの通信環境を支えるNOCチームに参加しました。VyOSを使い、BGPの経路交換やDHCPリレー、IPv6のルータ広告を扱いました。</p><h2>ConvivialNet での技術教育</h2><p>大学のネットワーク部でサブリーダーと教育担当を務めています。新入生15人が参加したLANケーブル作成体験会では、参加者と一緒にLANケーブルの作成指導を行いました。</p></section>'
else if(tab==='about')feed.innerHTML='<section class="prose"><h2>ConvivialNet</h2><p>中京大学の学生が運営するプロジェクトで、ネットワーク部のサブリーダーと教育係を務めています。体験会では、参加者と一緒にLANケーブルを作りました。</p><div class="by"><a class="outline" href="https://www.convivial.ne.jp/index.php" target="_blank" rel="noopener noreferrer">公式サイト</a><a class="outline" href="https://x.com/ConvivialNet" target="_blank" rel="noopener noreferrer">公式X（@ConvivialNet）</a></div><h2>現在の取り組み</h2><p>普段何気なく利用しているインターネットが、どのような仕組みで世界中のネットワークとつながっているのかに興味を持ったことをきっかけに、ネットワークについて学び始めました。現在は、学内のプロジェクトやイベントでのNOC活動を通して、ネットワークの設計・構築・運用に取り組んでいます。<br>将来は通信事業者のネットワーク設計・構築に携わり、ネットワークエンジニアとして専門性を高めていきたいと考えています。</p><h3>検証や運用で使った技術</h3><p>Cisco IOS、VyOS、VLAN、OSPF、BGP、IPv6、Linux、Docker</p><h3>研究テーマ</h3><p>機能安全通信における暗号方式の誤り伝搬特性を調べています。通信中に生じたビット誤りが復号後のデータにどう現れるかを、方式ごとに整理しています。</p><h3>取得資格</h3><p>ITパスポート、情報セキュリティマネジメント、生成AIパスポート</p></section>'
else list(all())

if(modal.open)modal.close()
}

modal.onclick=e=>{if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left)modal.close()}
window.onhashchange=route;route()
if(location.hash==='#search'){
  history.replaceState(null,'','#blog')
  search()
}
