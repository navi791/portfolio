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
  // A pixel is one unit in the original 500 × 110 illustration.
  function drawDesk(g, city, t){
    g.drawImage(city,0,0)
    const r=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h)}
    const dark='#101026',edge='#4c4781',lilac='#a69cec',fur='#dedff9',cream='#fff0ca',teal='#73efff',pink='#ff98be'
    r(0,96,500,14,dark);r(0,96,500,2,edge);r(0,98,500,2,'#302e56')
    r(320,94,154,2,dark)
    r(333,76,82,19,dark);r(335,78,78,15,edge);r(335,78,78,2,lilac);r(339,82,70,9,dark)
    // Each port has its own burst timing. Dim LEDs stay visible between bursts.
    const lights=[lilac,teal,teal,lilac,pink,teal,lilac,lilac,teal]
    for(let i=0;i<9;i++){
      const x=343+i*7, age=t+i*2.57
      const step=Math.floor(age*(2.5+i%4*.43))
      const active=Math.sin(step*17.83+i*51.9)+Math.sin(age*2.7+i*.31)>.28
      const bright=i===0||active
      r(x,85,4,3,'#272642')
      g.globalAlpha=bright?1:.24
      if(bright){g.shadowColor=lights[i];g.shadowBlur=3}
      r(x,85,4,3,lights[i])
      g.shadowBlur=0;g.globalAlpha=1
    }
    // Keep the underside flat against the switch, with a short pause on exhale.
    const breath=(1-Math.cos(t*2*Math.PI/4.6))*.5
    const lift=Math.round(2*breath*breath)
    const head=Math.round(breath*breath)
    const shape=[[349,56-lift,46,20+lift],[356,50-head,8,10],[376,50-head,8,10],
      [393,59-lift,8,17+lift],[400,70,9,5],[406,66,5,5]]
    for(const [x,y,w,h] of shape)r(x-1,y-1,w+2,h+2,dark)
    for(const [x,y,w,h] of shape)r(x,y,w,h,fur)
    r(357,65-head,7,2,edge);r(374,65-head,7,2,edge)
    for(const [x,y] of [[390,47],[400,36]]){
      r(x,y,6,1,cream);r(x,y+5,6,1,cream)
      for(let i=0;i<6;i++)r(x+5-i,y+i,1,1,cream)
    }
    // Move the code by one line at a time with pauses for typing.
    r(253,52,69,40,dark);r(255,54,65,37,lilac);r(257,56,61,34,'#18172f');r(257,56,61,5,edge)
    for(let i=0;i<3;i++)r(259+4*i,57,2,2,[pink,cream,teal][i])
    const n=Math.floor(t/2.3),phase=t/2.3-n
    const dy=Math.floor(Math.max(0,phase-.72)*4/.28)
    g.save();g.beginPath();g.rect(257,63,61,25);g.clip()
    for(let j=0;j<=6;j++){
      const i=(j+n)%12,y=64+4*j-dy,x=267+i%3*3
      const length=10+i%4*3
      const typed=j===5?Math.min(length,Math.floor(phase*length*2.1)):j===6?0:length
      r(261,y,2,2,edge)
      r(x,y,6+i%4,2,[lilac,pink,cream][i%3])
      r(x+12,y,typed,2,[teal,edge,lilac][i%3])
      if(j===5&&phase<.72&&t%1.2<.8)r(x+14+typed,y,1,3,cream)
    }
    g.restore()
    r(245,91,85,5,dark);r(246,92,83,2,lilac);r(281,92,13,2,edge)
    r(219,80,21,12,dark);r(221,82,16,7,edge);r(224,81,12,11,dark);r(218,77,17,18,dark)
    r(219,78,15,15,lilac);r(219,78,15,2,cream);r(220,80,3,12,fur)
    // Steam drifts outwards as it rises, thinning towards the top.
    for(let j=0;j<2;j++){
      for(let i=0;i<19;i++){
        const u=i/19, wave=t*2.2-i*.51+j*3
        const x=225+j*3+Math.round((.65+u*2.2)*Math.sin(wave)+u*1.8*Math.sin(t*1.3+i*.12))
        g.globalAlpha=(1-u*u)*(.73-j*.43)*(.76+.24*Math.sin(t*3-i*.72+j))
        r(x,75-i,i>13?1:2,1,'#fff1ed')
      }
    }
    g.globalAlpha=1
  }

  function animateDesk(img){
    const motion=window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if(!motion||typeof art!=='function')return ()=>{}
    const city=document.createElement('canvas'),canvas=document.createElement('canvas')
    for(const c of [city,canvas]){c.width=500;c.height=110}
    const g=canvas.getContext('2d')
    if(!g)return ()=>{}
    art(city,'city','night')
    canvas.className=img.className
    canvas.style.display='none'
    canvas.style.cursor='pointer'
    canvas.setAttribute('role','button')
    canvas.tabIndex=0
    img.after(canvas)
    let visible=true, paused=false, clock=0, timer=0, start=0
    function step(){
      drawDesk(g,city,(clock+performance.now()-start)/1000)
    }
    function sync(){
      if(timer){clearInterval(timer);timer=0;clock+=performance.now()-start}
      img.style.display=motion.matches?'':'none'
      canvas.style.display=motion.matches?'none':'block'
      const label=img.alt+'・アニメーションを'+(paused?'再生':'一時停止')
      canvas.setAttribute('aria-label',label)
      canvas.title=label
      if(!paused&&!motion.matches&&visible&&!document.hidden){
        start=performance.now()
        step()
        timer=setInterval(step,80)
      }
    }
    canvas.onclick=()=>{paused=!paused;sync()}
    canvas.onkeydown=e=>{
      if(!e.repeat&&(e.key==='Enter'||e.key===' ')){e.preventDefault();canvas.click()}
    }
    const observer=window.IntersectionObserver?new IntersectionObserver(entries=>{
      visible=entries[entries.length-1].isIntersecting
      if(canvas.isConnected)sync()
    }):null
    observer?.observe(canvas)
    motion.addEventListener('change',sync)
    document.addEventListener('visibilitychange',sync)
    sync()
    return ()=>{
      clearInterval(timer)
      observer?.disconnect()
      document.removeEventListener('visibilitychange',sync)
      motion.removeEventListener('change',sync)
    }
  }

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
        ${next?'<a class="reader-next" href="'+esc(editing?'#post-'+next.id:postLink(next))+'"><span><small>次の記事</small>'+esc(next.title)+'</span><span aria-hidden="true">→</span></a>':''}
      </article><aside class="reader-aside" aria-label="記事の目次">
        <div class="reader-label"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13"/></svg>目次</div>
        <button class="reader-up" type="button">↑　ページ上部へ</button>
      </aside></div>`
    const find=s=>container.querySelector(s)
    const stopDesk=animateDesk(find('.reader-banner'))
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
    if(!editing)find('#reader-copy').onclick=e=>copyLink(postLink(post),e.currentTarget)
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
      stopDesk()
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
