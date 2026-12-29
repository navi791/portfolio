// Article route shared by the public site and local editor.
;(() => {
  const root=document.documentElement
  const defaultTitle=document.title
  const header=document.querySelector('header')
  const bar=header.querySelector('.bar')
  const back=document.createElement('a')
  back.className='reader-back'
  back.href='#blog'
  back.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg>記事一覧'
  bar.querySelector('.brand').after(back)
  const progress=document.createElement('div')
  progress.className='reader-progress'
  header.append(progress)
  let stop=null, savedY=0
  function mount(post,items,editing){
    const container=document.querySelector('#feed')
    const index=items.findIndex(p=>p.id===post.id)
    const next=items.length>1?items[(index+1)%items.length]:null
    const action=editing?'<a class="outline" href="#write-'+esc(post.id)+'">この記事を編集</a>':
      '<button class="outline" type="button" id="reader-copy">'+icon('link')+' リンクをコピー</button>'
    container.innerHTML=`
      <img src="${editing?'docs/':''}reader-night.png" width="500" height="110" class="reader-banner" alt="夜景の見える窓辺でネットワークスイッチの上に眠る猫">
      <div class="reader-grid"><article class="reader-text">
        <div class="reader-intro">${by(post)}<h1 tabindex="-1">${esc(post.title)}</h1>${topics(post)}</div>
        <details class="reader-mobile"><summary>目次</summary></details>
        ${blogHTML(post.body)}
        <div class="reader-end"><a href="#blog">← 記事一覧</a>${action}</div>
        ${next?'<a class="reader-next" href="#post-'+esc(next.id)+'"><span><small>次の記事</small>'+esc(next.title)+'</span><span aria-hidden="true">→</span></a>':''}
      </article><aside class="reader-aside" aria-label="記事の目次">
        <div class="reader-label"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13"/></svg>目次</div>
        <button class="reader-up" type="button">↑　ページ上部へ</button>
      </aside></div>`
    const find=s=>container.querySelector(s)
    const body=find('.blog-body')
    body.querySelector('details')?.remove()
    const heads=Array.from(body.querySelectorAll('h3,h4'))
    // The blog renderer also serves dialogs; use h2 / h3 below the page title here.
    const sections=heads.map(h=>{
      const node=document.createElement(h.tagName==='H3'?'h2':'h3')
      node.innerHTML=h.innerHTML
      node.tabIndex=-1
      h.replaceWith(node)
      return node
    })
    const mobile=find('.reader-mobile')
    const aside=find('.reader-aside')
    const jumps=[]
    if(!sections.length){
      mobile.remove()
      aside.remove()
      find('.reader-grid').classList.add('reader-single')
    }else{
      mobile.querySelector('summary').textContent='目次（'+sections.length+'）'
      find('.reader-up').onclick=()=>{window.scrollTo(0,0);find('h1').focus({preventScroll:true})}
      for(const parent of [aside,mobile]){
        const menu=document.createElement('div')
        menu.className='reader-links'
        sections.forEach((node,i)=>{
          const btn=document.createElement('button')
          btn.type='button'
          btn.textContent=node.textContent
          if(node.tagName==='H3')btn.className='nested'
          btn.onclick=()=>{
            mobile.open=false
            node.focus({preventScroll:true})
            node.scrollIntoView({block:'start'})
          }
          menu.append(btn)
          jumps.push([btn,i])
        })
        if(parent===aside)find('.reader-up').before(menu)
        else parent.append(menu)
      }
    }
    if(!editing)find('#reader-copy').onclick=e=>copyLink(location.hash,e.currentTarget)
    art(find('.mini'),'fox')
    document.title=post.title+' | navi.log'
    window.scrollTo(0,0)
    find('h1').focus({preventScroll:true})
    let frame=0,active=-1
    function update(){
      frame=0
      const max=Math.max(0,root.scrollHeight-window.innerHeight)
      const ratio=max?Math.max(0,Math.min(1,window.scrollY/max)):1
      progress.style.transform='scaleX('+ratio+')'
      let current=0
      const threshold=header.offsetHeight+42
      sections.forEach((h,i)=>{if(h.getBoundingClientRect().top<=threshold)current=i})
      if(max>0&&ratio>=.999)current=sections.length-1
      if(current!==active){
        active=current
        for(const [btn,i] of jumps){
          if(i===active)btn.setAttribute('aria-current','location')
          else btn.removeAttribute('aria-current')
        }
      }
    }
    const queue=()=>{if(!frame)frame=requestAnimationFrame(update)}
    window.addEventListener('scroll',queue,{passive:true})
    window.addEventListener('resize',queue)
    container.addEventListener('load',queue,true)
    const observer=window.ResizeObserver?new ResizeObserver(queue):null
    observer?.observe(container)
    queue()
    return ()=>{
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll',queue)
      window.removeEventListener('resize',queue)
      container.removeEventListener('load',queue,true)
      observer?.disconnect()
    }
  }
  window.readerPage=(hash,items,editing)=>{
    const item=hash.startsWith('post-')&&items.find(p=>'post-'+p.id===hash)
    const wasReading=!!stop
    if(stop){stop();stop=null}
    if(!item){
      if(wasReading){
        root.classList.remove('reading')
        document.title=defaultTitle
        const y=hash==='blog'?savedY:0
        requestAnimationFrame(()=>{if(!stop)window.scrollTo(0,y)})
      }
      return false
    }
    if(!wasReading)savedY=window.scrollY
    if(modal.open)modal.close()
    root.classList.add('reading')
    stop=mount(item,items,editing)
    return true
  }
})()
