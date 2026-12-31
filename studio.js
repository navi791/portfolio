'use strict'
;(()=>{
const el=id=>document.getElementById(id)
const text=(id,v)=>el(id).textContent=v
const make=(tag,t)=>{const n=document.createElement(tag);n.textContent=t;return n}
let state,local=[],busy=false
function theme(light){
  document.documentElement.classList.toggle('light',light)
  document.body.classList.toggle('dark',!light)
  text('mode',light?'☾':'☀')
}
theme(localStorage.studioTheme==='light')
el('theme').onclick=el('mode').onclick=()=>{
  const light=!document.documentElement.classList.contains('light')
  localStorage.studioTheme=light?'light':'dark'
  theme(light)
}
function route(){
  const id=['posts','photos','git','settings'].includes(location.hash.slice(1))?location.hash.slice(1):'home'
  for(const section of document.querySelectorAll('section'))section.hidden=section.id!==id
  for(const a of document.querySelectorAll('nav a')){
    if(a.hash==='#'+id)a.setAttribute('aria-current','page')
    else a.removeAttribute('aria-current')
  }
}
function rows(id,entries){
  const box=el(id)
  box.replaceChildren()
  if(!entries.length)box.append(make('p','該当する記事はないよ。'))
  for(const p of entries){
    const row=make('div',''),info=make('div',''),link=make('a',p.title)
    row.className='entry'
    link.className='title'
    const slug=state.slugs[p.id]
    const edit='/editor.html#write-'+encodeURIComponent(p.id)
    link.href=p.draft?edit:state.ready?'/docs/blog/'+slug+'/':'/docs/#post-'+encodeURIComponent(p.id)
    info.append(link,make('small',p.date+(p.draft?'':'　/blog/'+slug+'/')))
    const button=make('a',p.draft?'再開':'編集')
    button.href=edit
    row.append(info,make('span',p.draft?'下書き':'公開用'),button)
    box.append(row)
  }
}
function articles(){
  if(!state)return
  const match=p=>p.title.toLowerCase().includes(el('filter').value.trim().toLowerCase())
  const sorted=[...state.posts].sort((a,b)=>b.date.localeCompare(a.date))
  rows('local',local.filter(match))
  rows('public',sorted.filter(match))
  const recent=JSON.parse(localStorage.naviRecent||'{}')
  const items=[...local,...sorted.filter(p=>!local.some(d=>d.id===p.id))]
  rows('recent',items.sort((a,b)=>(recent[b.id]||0)-(recent[a.id]||0)||b.date.localeCompare(a.date)).slice(0,4))
}
el('filter').oninput=articles
function render(){
  local=JSON.parse(localStorage.naviDrafts||'[]').map(p=>({...p,draft:true}))
  text('total',state.posts.length);text('drafts',local.length)
  text('count',state.warning?'–':state.photos.length);text('changes',state.branch?state.changes.length:'–')
  text('branch',state.branch?'⑂ '+state.branch:'Git の状態を取得できなかったよ')
  text('files',state.changes.join('\n')||(state.branch?'変更なし':'VS Code で確認してね。'))
  text('site',state.site)
  for(const k of ['ready','synced']){
    text(k,state[k]?'✓ 最新':'要更新')
    el(k).style.color=state[k]?'var(--green)':'var(--accent)'
  }
  articles()
  text('warning',state.warning||('全 '+state.photos.length+' 枚'))
  el('grid').replaceChildren()
  for(const p of state.photos){
    const fig=make('figure',''),img=make('img','')
    img.loading='lazy';img.alt=p.alt||p.title||'写真';img.src='/docs/'+p.src
    fig.append(img,make('figcaption',[p.title,p.date,p.location,...p.tags.map(t=>'#'+t)].filter(Boolean).join('  ')))
    el('grid').append(fig)
  }
}
async function call(action){
  const r=await fetch('/_studio/'+action,{method:'POST',headers:{'X-Navi-Studio':'1','Content-Type':'application/json'},body:'{}'})
  if(!r.headers.get('content-type')?.includes('json'))throw Error('python3 navi.py で起動してね。')
  const data=await r.json()
  if(!r.ok)throw Error(data.error)
  return data
}
async function refresh(action='state'){
  if(busy)return
  busy=true
  const buttons=document.querySelectorAll('[data-do]')
  buttons.forEach(b=>b.disabled=true)
  try{
    if(action!=='state'){
      text('status','生成中…')
      await call(action)
    }
    state=await call('state')
    render()
    text('status',action==='state'?'':action==='photos'?'写真一覧を更新したよ。':'記事ページと写真一覧を生成したよ。')
  }catch(e){text('status',e.message)}
  finally{buttons.forEach(b=>b.disabled=false);busy=false}
}
for(const b of document.querySelectorAll('[data-do]'))b.onclick=()=>refresh(b.dataset.do)
window.addEventListener('hashchange',()=>{route();refresh()})
window.addEventListener('pageshow',()=>refresh())
window.addEventListener('focus',()=>refresh())
window.addEventListener('storage',()=>{if(state)render()})
route()
})()
