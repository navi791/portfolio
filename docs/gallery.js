;(() => {
  const nav = document.querySelector('main nav')
  const feed = document.querySelector('#feed')
  if (!nav || !feed) return
  const make = (kind, cls, text) => {
    const node = document.createElement(kind)
    node.className = cls
    if (text !== undefined) node.textContent = text
    return node
  }
  const style = make('style', '')
  style.textContent = `
  .photo-log{padding:26px 32px 38px}
  .photo-log .pl-head,.pl-actions,.pl-tags,#photoView .pl-head{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
  .photo-log .pl-head,#photoView .pl-head{justify-content:space-between}
  .pl-heading{display:flex;align-items:baseline;gap:12px}
  .pl-heading h2{font-size:24px;letter-spacing:-.04em}
  .pl-count,.pl-date,.pl-actions{color:var(--sub);font-size:14px}
  .photo-log .pl-actions{gap:12px}
  .pl-actions select{
    -webkit-appearance:none;appearance:none;cursor:pointer;color:inherit;
    font:inherit;line-height:1.4;padding:8px 36px 8px 12px;
    border:1px solid var(--line);border-radius:8px;background-color:var(--paper);
    background-image:linear-gradient(45deg,transparent 42%,currentColor 42% 60%,transparent 60%),
      linear-gradient(-45deg,transparent 42%,currentColor 42% 60%,transparent 60%);
    background-position:right 17px center,right 12px center;
    background-repeat:no-repeat;background-size:5px 6px
  }
  @media(forced-colors:active){
    .pl-actions select{appearance:auto;background-image:none;padding-right:12px}
  }
  .pl-tags{margin:14px 0 22px}
  .pl-tag{padding:5px 13px;font-size:14px;border:1px solid var(--line);border-radius:32px;overflow-wrap:anywhere}
  .pl-tag[aria-pressed=true]{background:var(--accent);color:var(--paper);border-color:transparent}
  .pl-tag:hover{border-color:var(--accent)}
  .pl-grid{position:relative;isolation:isolate}
  .pl-tile{display:block;position:absolute;top:0;left:0;overflow:hidden;border-radius:12px;background:var(--tag);cursor:zoom-in}
  .pl-tile img{display:block;width:100%;height:auto}
  .pl-tile:hover{filter:brightness(.94)}
  .pl-tile:focus-visible,.pl-tag:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
  .pl-empty{padding:44px 10px;text-align:center;color:var(--sub);background:var(--bg);border-radius:12px}
  .pl-empty svg{height:32px;width:32px;color:var(--accent);display:block;margin:0 auto 12px}
  .pl-empty button{display:block;color:var(--accent);margin:8px auto 0}
  #photoView{width:min(960px,96vw);max-height:94dvh;overscroll-behavior:contain}
  #photoView::backdrop{background:#101021dc}
  #photoView .pl-head{padding:7px 16px}
  #photoView button{min-width:38px;min-height:38px;font-size:14px}
  #photoView button[hidden]{display:none}
  #photoView .pl-stage{background:#10111b;touch-action:pan-y pinch-zoom}
  #photoView img{display:block;width:100%;height:62vh;height:62dvh;object-fit:contain;color:white}
  #photoView .pl-meta{padding:16px 22px;overflow-wrap:anywhere}
  #photoView .pl-date{display:flex;gap:4px 18px;flex-wrap:wrap;margin:5px 0}
  #photoView .pl-meta:empty{display:none}
  #photoView p{white-space:pre-line}
  #photoView .pl-tags{margin:8px 0 0}
  #photoView .pl-token{font-size:14px;color:var(--accent)}
  body:has(#photoView[open]){overflow:hidden}
  @media(max-width:680px){
    main nav:has(a[href="#photos"]){gap:0;padding:0;justify-content:space-around}
    main nav:has(a[href="#photos"]) a{flex-direction:column;padding:9px 2px;font-size:13px;gap:3px}
    .photo-log{padding:16px 12px 24px}.pl-tag{padding:5px 10px}
    .pl-heading{gap:8px}.pl-heading h2{font-size:21px}.pl-tile{border-radius:8px}
    #photoView img{height:54dvh}
  }`
  document.head.append(style)
  const camera = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h4l2-3h6l2 3h4q1 0 1 2v11q0 1-1 1H3q-1 0-1-1V8q0-2 1-2Z"/><circle cx="12" cy="13" r="4"/></svg>'
  const link = make('a','')
  link.href = '#photos'
  link.innerHTML = camera+'写真'
  nav.append(link)

  const items = (window.portfolioPhotos || []).map(p=>({
    ...p, src:p.src || p.image, date:p.date || '',
    tags:[...new Set((p.tags || []).map(t=>t.trim().replace(/^#+/,'')).filter(Boolean))]
  })).filter(p=>p.src)
  const tags = [...new Set(items.flatMap(p=>p.tags))]
  const chosen = new Set()
  const years = [...new Set(items.filter(p=>p.date).map(p=>p.date.slice(0,4)))].sort().reverse()
  const root = make('section','photo-log')
  root.innerHTML = `<div class="pl-head"><div class="pl-heading"><h2>Photo Log</h2><span class="pl-count" role="status"></span></div>
  <div class="pl-actions"><select aria-label="撮影年"><option value="">すべての年</option></select>
  <select aria-label="写真の並び順"><option value="desc">新しい順</option><option value="asc">古い順</option></select></div></div>`
  const [year,order] = root.querySelectorAll('select')
  years.forEach(y=>year.add(new Option(y+"年",y)))
  year.hidden = !years.length
  if (!items.length) root.querySelector('.pl-actions').style.display='none'
  const filters=make('div','pl-tags'),grid=make('div','pl-grid'),empty=make('div','pl-empty')
  filters.setAttribute('role','group')
  filters.setAttribute('aria-label','タグをすべて含む写真で絞り込み')
  const tagButtons = ['',...tags].map(t=>{
    const b=make('button','pl-tag',t?'#'+t:'すべて')
    b.onclick=()=>{
      if(!t){chosen.clear();year.value=''}
      else if(chosen.has(t))chosen.delete(t)
      else chosen.add(t)
      update()
    }
    filters.append(b)
    return b
  })
  if(tags.length)root.append(filters)
  root.append(grid,empty)
  let visible=[], current=0, frame
  function layout(){
    if(!grid.isConnected || !grid.clientWidth)return
    const width=grid.clientWidth
    const n=width>=840?4:width>=600?3:2
    const gap=n===2?8:12, w=(width-(n-1)*gap)/n, heights=Array(n).fill(0)
    for(const tile of grid.children){
      const col=heights.indexOf(Math.min(...heights))
      const img=tile.querySelector('img')
      const ratio=img?.naturalWidth ? img.naturalHeight/img.naturalWidth : Number(tile.dataset.ratio)
      const h=w*ratio
      Object.assign(tile.style,{width:w+'px',height:h+'px',left:col*(w+gap)+'px',top:heights[col]+'px'})
      heights[col]+=h+gap
    }
    grid.style.height=Math.max(0,Math.max(...heights)-gap)+'px'
  }
  function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(layout)}
  if(window.ResizeObserver)new ResizeObserver(schedule).observe(grid)
  else window.addEventListener('resize',schedule)
  function update(){
    visible=items.filter(p=>p.date.startsWith(year.value)&&[...chosen].every(t=>p.tags.includes(t)))
    visible.sort((a,b)=>a.date&&b.date ? (order.value==='asc'?1:-1)*a.date.localeCompare(b.date) : Number(!!b.date)-Number(!!a.date))
    root.querySelector('.pl-count').textContent=visible.length+' 枚'
    tagButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i?chosen.has(tags[i-1]):!chosen.size&&!year.value)))
    empty.hidden=!!visible.length
    if(!visible.length){
      empty.innerHTML=camera
      empty.append(items.length?'選んだ条件に合う写真がありません。':'写真はまだありません。')
      if(items.length){
        const clear=make('button','','絞り込みを解除')
        clear.onclick=()=>{tagButtons[0].click();tagButtons[0].focus()}
        empty.append(clear)
      }
    }
    grid.replaceChildren(...visible.map((p,i)=>{
      const tile=make('button','pl-tile')
      tile.dataset.ratio=p.width>0&&p.height>0?p.height/p.width:1
      const img=new Image()
      img.alt=p.alt||p.title||p.tags.join('、')||'写真 '+(i+1)
      tile.setAttribute('aria-label',img.alt+'を拡大')
      img.loading='lazy';img.decoding='async'
      img.onload=schedule
      img.onerror=()=>{
        if(p.thumbnail && img.getAttribute('src')!==p.src){img.src=p.src;return}
        tile.textContent='画像を読み込めません';tile.disabled=true
      }
      img.src=p.thumbnail||p.src
      tile.append(img);tile.onclick=()=>show(i)
      return tile
    }))
    layout()
  }
  year.onchange=order.onchange=update
  const view=make('dialog','')
  view.id='photoView'
  view.setAttribute('aria-label','写真の拡大表示')
  view.innerHTML=`<div class="pl-head"><div class="pl-actions"><button>前へ</button><span aria-live="polite"></span><button>次へ</button></div><button autofocus aria-label="閉じる">✕</button></div><div class="pl-stage"><img alt=""></div><div class="pl-meta"></div>`
  document.body.append(view)
  const [prev,next,close]=view.querySelectorAll('button')
  const photo=view.querySelector('img'),meta=view.querySelector('.pl-meta')
  function show(i){
    current=(i+visible.length)%visible.length
    const p=visible[current]
    photo.src=p.src;photo.alt=p.alt||p.title||'写真 '+(current+1)
    view.querySelector('span').textContent=(current+1)+' / '+visible.length
    prev.hidden=next.hidden=visible.length<2
    meta.replaceChildren()
    if(p.title)meta.append(make('strong','',p.title))
    if(p.location||p.date){
      const line=make('div','pl-date')
      if(p.location)line.append(make('span','','📍 '+p.location))
      if(p.date)line.append(make('span','','📅 '+p.date.replaceAll('-','.')))
      meta.append(line)
    }
    if(p.description)meta.append(make('p','',p.description))
    if(p.tags.length){
      const bar=make('div','pl-tags')
      p.tags.forEach(t=>bar.append(make('span','pl-token','#'+t)))
      meta.append(bar)
    }
    if(!view.open)view.showModal()
    view.scrollTop=0
  }
  prev.onclick=()=>show(current-1)
  next.onclick=()=>show(current+1)
  close.onclick=()=>view.close()
  view.onkeydown=e=>{
    if(e.key==='ArrowLeft')prev.click()
    if(e.key==='ArrowRight')next.click()
  }
  view.onclick=e=>{
    const r=view.getBoundingClientRect()
    if(e.target===view && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))view.close()
  }
  let touch
  photo.ontouchstart=e=>{touch=e.touches.length===1?e.touches[0]:null}
  photo.ontouchend=e=>{
    if(!touch)return
    const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY
    if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.6)show(current+(dx<0?1:-1))
    touch=null
  }
  function render(){
    if(view.open)view.close()
    if(location.hash!=='#photos')return
    nav.querySelectorAll('a').forEach(a=>a.classList.toggle('active',a===link))
    feed.replaceChildren(root)
    update()
  }
  window.addEventListener('hashchange',render)
  render()
})()
