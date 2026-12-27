// A quiet resting spot below the SNS feed.
;(()=>{
 const feed=document.querySelector('main #feed')
 if(!feed||document.getElementById('footer-cat'))return
 const host=document.createElement('footer')
 host.style.cssText='position:relative;height:70px;margin:0 16px;overflow:hidden'
 const floor=document.createElement('div')
 floor.style.cssText='position:absolute;bottom:10px;left:0;right:0;height:2px;border-radius:2px;background:var(--line)'
 host.append(floor)
 feed.after(host)
 const cat=document.createElement('button'),c=document.createElement('canvas')
 cat.type='button';cat.id='footer-cat';cat.setAttribute('aria-label','猫をなでる')
 cat.style.cssText='position:absolute;bottom:12px;padding:0;border:0;display:block;z-index:1;cursor:pointer;touch-action:manipulation'
 c.width=84;c.height=52
 c.style.cssText='display:block;width:100%;height:auto;image-rendering:pixelated;filter:drop-shadow(0 1px 1px #10172a99)'
 cat.append(c);host.append(cat)
 const g=c.getContext('2d'),motion=matchMedia('(prefers-reduced-motion: reduce)')
 function draw(pose,t,flip,love,travel){
  g.clearRect(0,0,84,52)
  const fur='#d5daef',eye='#555e78',shade='#acb7d8',glow=document.body.classList.contains('dark')?'#e4d9ff':'#7854bf'
  function box(x,y,w,h,color=fur){
   g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),w,h)
  }
  function heart(x,y){
   ;['0110110','1111111','1111111','0111110','0011100','0001000'].forEach((row,j)=>{
    for(let i=0;i<7;i++)if(row[i]==='1')box(x+i*2,y+j*2,2,2,'#ff9cbd')
   })
  }
  function z(x,y){
   box(x,y,6,1,glow);box(x,y+5,6,1,glow)
   for(let i=1;i<=4;i++)box(x+5-i,y+i,2,1,glow)
  }
  const asleep=pose==='sleep',walk=pose==='walk',stretch=pose==='stretch'
  const blink=t%3.7<.15
  const lift=asleep?Math.round((1-Math.cos(t*2.3))/2):0
  g.save()
  g.translate(8,0)
  if(flip){g.translate(68,0);g.scale(-1,1)}
  if(asleep){
   // Same 46 × 21 silhouette as the cat on profile.html.
   box(7,37-lift,36,15+lift);box(43,40-lift,10,12+lift)
   box(53,44,7,4);box(58,44-(t%4>3.45?2:0),2,4)
   box(15,31-lift,8,6);box(35,31-lift,8,6)
   box(15,43-lift,7,2,eye);box(32,43-lift,7,2,eye)
  }else{
   // Keep the seated head, ear spacing, eyes and tail throughout the step.
   const phase=travel%14
   const liftBody=walk?Math.round(Math.sin(Math.PI*(phase%7)/7)):0
   const y=stretch?36:20-liftBody
   const x=stretch?4:walk?-4:10
   // The tail curls upward behind the rump.
   const swish=Math.round(Math.sin(t*3)*3)
   const base=stretch?32:walk?39-liftBody:41
   g.save()
   if(walk)g.translate(10,-5)
   box(43,base,13,5);box(53,base-5,6,8)
   box(55,base-11,6,9);box(55+Math.min(0,swish),base-15,6+Math.abs(swish),6)
   box(55+swish,base-19,6,5)
   g.restore()
   if(walk){
    // The supporting paw moves back at the speed of the ground.
    function leg(x,p,w,color){
     const swing=p>=7
     const step=swing?10.5-p:p-3.5
     const up=swing?Math.round(3*Math.sin((p-7)*Math.PI/7)):0
     const foot=Math.round(x+step)
     box(x,35-liftBody,w,9,color)
     box(foot,41,w,11-up,color)
    }
    leg(10,(phase+7)%14,6,shade)
    leg(50,phase,6,shade)
    box(5,28-liftBody,56,15)
    box(23,26-liftBody,34,3)
    box(8,42-liftBody,50,2)
    leg(9,phase,7,fur)
    leg(50,(phase+7)%14,7,fur)
   }else if(stretch){
    box(32,29,19,14);box(25,33,18,13);box(43,41,7,11)
    box(1,48,31,4);box(10,46,20,3)
   }else{
    box(15,32,31,18);box(39,39,10,13);box(13,48,34,4)
    box(24,45,2,7,shade);box(37,44,2,8,shade)
   }
   box(x,y,36,15);box(x+8,y-6,8,6);box(x+28,y-6-(t%5>4.7?2:0),8,8)
   for(const offset of [8,25]){
    const ex=x+offset-(walk?3:0)
    if(love){box(ex,y+6,6,2,eye);box(ex-1,y+8,2,2,eye);box(ex+5,y+8,2,2,eye)}
    else if(stretch||blink)box(ex,y+7,7,2,eye)
    else box(ex+1,y+5,4,6,eye)
   }
  }
  g.restore()
  if(love)heart(28,1+Math.round(Math.sin(t*5)))
  else if(asleep){
   const a=Math.round(Math.sin(t*2)*2)
   z(flip?13:48,23-a);z(flip?4:57,15-a)
  }
 }
 let start=performance.now(),last=-1,petAt=-5000,pausedAt=null
 const night=new Date().getHours()<6
 const nap=night?18:4
 let frame=0,visible=!('IntersectionObserver' in window)
 function tick(now){
  frame=0
  if(document.hidden||!visible)return
  const reduced=motion.matches
  if(reduced||now-last>=80||last<0){
   last=now
   const love=now-petAt<1700
   const width=host.clientWidth,size=width<550?54:68
   const space=Math.max(0,width-size),home=Math.round(space*.85)
   const stride=Math.min(56,Math.floor(space*.32*68/size))
   const s=((pausedAt??now)-start)/1000%(nap+37)
   let pose='sleep',flip=false,travel=0,position=home
   if(!reduced&&s>=nap){
    const u=s-nap
    if(u<2.5)pose='sit'
    else if(u<5)pose='stretch'
    else if(u<33){
     const returning=u>=19
     const leg=(u-5)%14
     flip=returning
     const elapsed=Math.min(4,leg)+Math.min(4,Math.max(0,leg-7))
     travel=stride*elapsed/4
     position=home-(returning?2*stride-travel:travel)*size/68
     pose=(leg<4||(leg>=7&&leg<11))?'walk':'sit'
    }else{pose=u<35?'sit':'stretch'}
   }
   if(pausedAt!==null&&!love){start+=now-pausedAt;pausedAt=null}
   cat.style.width=Math.round(size*84/68)+'px'
   cat.style.left=Math.round(position-8*size/68)+'px'
   draw(love?'sit':pose,reduced?1:now/1000,flip,love,travel)
  }
  if(!reduced)frame=requestAnimationFrame(tick)
 }
 function refresh(){cancelAnimationFrame(frame);last=-1;tick(performance.now())}
 let timer
 cat.onclick=()=>{
  petAt=performance.now();pausedAt??=petAt
  clearTimeout(timer);timer=setTimeout(refresh,1750);refresh()
 }
 motion.addEventListener('change',refresh)
 if('IntersectionObserver' in window){
  new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting
   refresh()
  }).observe(host)
 }
 window.addEventListener('resize',refresh)
 document.addEventListener('visibilitychange',refresh)
 refresh()
})()
