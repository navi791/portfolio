(()=>{
const nav=document.querySelector('main nav'),area=document.querySelector('#feed')
if(!nav||!area)return
const style=document.createElement('style')
style.textContent=`
#albumGrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;padding:6px}
#albumGrid button{display:block;overflow:hidden;background:var(--tag);aspect-ratio:1;width:100%;position:relative}
#albumGrid img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .25s}
#albumGrid span{position:absolute;inset:auto 0 0;text-align:left;padding:28px 12px 10px;background:linear-gradient(transparent,#141227be);color:white;font-size:14px;opacity:0}
#albumGrid button:is(:hover,:focus-visible) span{opacity:1}
@media(prefers-reduced-motion:no-preference){#albumGrid button:hover img{transform:scale(1.035)}}
#photoView{width:min(920px,96vw);max-height:96dvh}
#photoView img{display:block;width:100%;height:65dvh;object-fit:contain;background:#10101a}
#photoView .row{gap:10px;padding:12px 18px;flex-wrap:wrap}
#photoView strong{overflow-wrap:anywhere;flex:1}
#photoView button{min-height:40px;min-width:40px}
@media(max-width:620px){main nav:has(a[href="#photos"]){gap:0;padding:0;justify-content:space-around}main nav:has(a[href="#photos"]) a{flex-direction:column;padding:9px 2px;font-size:13px;gap:3px}#albumGrid{gap:3px;padding:3px}#photoView img{height:55dvh}}
`
document.head.append(style)
const link=document.createElement('a')
link.href='#photos'
link.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h4l2-3h6l2 3h4q1 0 1 2v11q0 1-1 1H3q-1 0-1-1V8q0-2 1-2Z"/><circle cx="12" cy="13" r="4"/></svg>写真'
nav.append(link)
const viewer=document.createElement('dialog')
viewer.id='photoView'
viewer.setAttribute('aria-label','写真の拡大表示')
viewer.innerHTML='<div class="row"><strong></strong><button aria-label="閉じる" autofocus>✕</button></div><img alt=""><div class="row"><button>前の写真</button><span aria-live="polite"></span><button>次の写真</button></div>'
document.body.append(viewer)
const [close,prev,next]=viewer.querySelectorAll('button'), photo=viewer.querySelector('img')
const items=window.portfolioPhotos||[]
let current=0
function show(i){
 current=(i+items.length)%items.length
 const entry=items[current]
 photo.alt=entry.title
 photo.src=entry.src
 viewer.querySelector('strong').textContent=entry.title
 viewer.querySelector('span').textContent=(current+1)+' / '+items.length
 prev.hidden=next.hidden=items.length<2
 prev.style.display=next.style.display=items.length<2?'none':''
 if(!viewer.open)viewer.showModal()
}
close.onclick=()=>viewer.close()
prev.onclick=()=>show(current-1)
next.onclick=()=>show(current+1)
viewer.onkeydown=e=>{if(e.key==='ArrowLeft')prev.click();if(e.key==='ArrowRight')next.click()}
function render(){
 if(viewer.open)viewer.close()
 if(location.hash!=='#photos')return
 nav.querySelectorAll('a').forEach(a=>a.classList.toggle('active',a===link))
 area.replaceChildren()
 if(!items.length){
 const msg=document.createElement('p')
 msg.className='prose';msg.textContent='写真は準備中です。';area.append(msg);return
 }
 const grid=document.createElement('div');grid.id='albumGrid'
 items.forEach(({title,src},i)=>{
 const btn=document.createElement('button'),img=new Image(),caption=document.createElement('span')
 btn.setAttribute('aria-label',title+'を拡大')
 img.alt=title;img.loading='lazy';img.src=src;caption.textContent=title
 btn.onclick=()=>show(i);btn.append(img,caption);grid.append(btn)
 })
 area.append(grid)
}
window.addEventListener('hashchange',render)
render()
})()
