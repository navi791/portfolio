// Matching coordinates for the 500 × 110 city in art.js.
;(()=>{
  const sky=document.querySelector('canvas[data-art="city"]')
  if(!sky || document.getElementById('packet-layer'))return
  const layer=document.createElement('canvas')
  layer.id='packet-layer'
  layer.width=500
  layer.height=110
  layer.className=sky.className
  layer.setAttribute('aria-hidden','true')
  layer.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
  const wrapper=document.createElement('div')
  wrapper.style.position='relative'
  sky.before(wrapper)
  wrapper.append(sky,layer)
  const g=layer.getContext('2d')
  const poles=[[79,16],[193,57],[451,10]]
  function point(x,j){
    const i=x<193?0:1
    const [a,y]=poles[i],[b,z]=poles[i+1]
    const u=(x-a)/(b-a)
    return Math.round(y+(z-y)*u+j+(j%3+2)*.12*(b-a)*u*(1-u))
  }
  function box(x,y,w,h,color){
    g.fillStyle=color
    g.fillRect(Math.round(x),Math.round(y),w,h)
  }
  function pulse(x,y,k,color){
    if(k<0||k>1)return
    const d=3+Math.round(k*9)
    g.globalAlpha=1-k
    for(const dir of [-1,1]){
      box(x+dir*d-1,y,3,1,color)
      box(x,y+dir*d-1,1,3,color)
    }
    box(x-2,y-2,5,5,'white')
    g.globalAlpha=1
  }
  function draw(ms,dir){
    g.clearRect(0,0,500,110)
    for(const [j,delay,bright,edge] of [[4,0,'#78fff7','#1857bf'],[20,130,'#ffe9a2','#cf4c84']]){
      const t=(ms-delay)/790
      const x=Math.round(dir>0?79+372*t:451-372*t)
      for(const [p] of poles)pulse(p,point(p,j),(x-p)*dir/83,bright)
      if(t<0||t>1)continue
      const y=point(x,j)
      for(let i=1;i<34;i++){
        const a=x-dir*i
        if(a<79||a>451)break
        g.globalAlpha=(1-i/34)*.95
        box(a,point(a,j)-1,1,3,bright)
      }
      g.globalAlpha=1
      const angle=Math.atan((point(x+1,j)-point(x-1,j))/2)
      g.save();g.translate(x,y);g.rotate(angle);g.scale(dir,1)
      g.shadowBlur=8;g.shadowColor=bright
      box(-6,-4,12,8,edge);g.shadowBlur=0
      box(-5,-3,10,6,bright);box(-4,-2,6,4,'#fff');box(2,-3,1,6,edge)
      g.restore()
    }
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let frame=0
  function play(dir=1,speed=1){
    cancelAnimationFrame(frame)
    g.clearRect(0,0,500,110)
    if(reduced.matches)return
    const start=performance.now()
    function step(now){
      const ms=(now-start)*speed
      if(ms>=1110||reduced.matches){g.clearRect(0,0,500,110);return}
      draw(ms,dir)
      frame=requestAnimationFrame(step)
    }
    frame=requestAnimationFrame(step)
  }
  const tabs=['#blog','#work','#about','#photos']
  let last=tabs.indexOf(location.hash||'#blog')
  window.addEventListener('hashchange',()=>{
    const next=tabs.indexOf(location.hash||'#blog')
    if(next<0)return
    if(last!==next)play(next<last?-1:1)
    last=next
  })
  // Optional controls in the offline demo only.
  document.querySelectorAll('[data-replay]').forEach(button=>{
    button.onclick=()=>play(1,Number(button.dataset.replay))
  })
})()
