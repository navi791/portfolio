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
 // Same coordinates as the LAN vignette. Keep the hit target over the cat.
 const scene=document.createElement('canvas')
 scene.width=232;scene.height=60
 scene.setAttribute('aria-hidden','true')
 scene.style.cssText='position:absolute;bottom:12px;image-rendering:pixelated;pointer-events:none;display:none'
 host.append(scene)
 function cable(t,love){
  const g=scene.getContext('2d')
  g.clearRect(0,0,232,60)
  g.save();g.translate(0,-12)
  const fur='#d5daef',ink='#555e78',shade='#acb7d8',lav=document.body.classList.contains('dark')?'#c9baf8':'#8062c7',blue='#76d9ff'
  function b(x,y,w,h,col=fur){g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),w,h)}
  function line(x,y,X,Y,w,col){const n=Math.max(1,Math.ceil(Math.hypot(X-x,Y-y)));for(let i=0;i<=n;i++)b(x+(X-x)*i/n,y+(Y-y)*i/n,w,w,col)}
  const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x))
  function seq(...a){for(let i=2;i<a.length;i+=2)if(t<=a[i])return a[i-1]+(a[i+1]-a[i-1])*ease((t-a[i-2])/(a[i]-a[i-2]));return a.at(-1)}
  // A loose plug lying flat. Each horizontal movement is driven by the paw.
  const push=seq(0,0,4.0,0,4.33,4,6.33,4,6.60,7,10,7,10.8,0)
  const tip=143-push
  const low=seq(0,0,1.9,0,2.65,4,3.25,2,4.3,5,5.4,2,6.66,6,7.5,3,8.7,9,9.45,11,10.8,7,11.6,6,13,8,14.4,0)
  const reach=seq(0,0,3,0,4,1,4.7,1,5.35,0,5.7,0,6.33,1,6.78,1,7.5,0,8.8,0,9.9,1,12.4,1,13.5,0)
  const pawLift=seq(0,0,3,0,3.5,11,4,0,4.7,0,4.95,7,5.35,0,5.7,0,6.03,9,6.33,0,6.78,0,7.15,6,7.5,0,8.8,0,9.35,13,9.9,0,12.4,0,12.9,9,13.5,0)
  const hug=seq(0,0,8,0,9.8,1,12.5,1,14,0)
  const x=152-5*reach-9*hug,y=40+low
  const flick=Math.sin(t*4)*2
  g.save()
  g.globalAlpha=clamp(Math.min(t,16-t)*2)
  b(8,54,60,18,'#374465');b(11,57,54,11,'#11182c')
  for(let i=0;i<5;i++)b(15+i*8,61,4,3,Math.sin(t*7+i*19.4)>.15?(i%2?lav:blue):'#32415e')
  b(55,59,8,7,ink);b(56,60,6,5,blue)
  const py=68
  for(let i=0;i<=160;i++){
   const a=i/160
   const xx=58+(tip-72)*a
   const yy=62+7*ease(a*4)-(3+push*.85)*Math.sin(Math.PI*clamp((a-.36)/.55))**2-2*ease((a-.87)/.13)
   b(xx,yy,3,3,'#3878ae');b(xx,yy,2,2,blue)
  }
  b(tip-17,py-3,8,7,'#499ddd');b(tip-14,py-4,6,8,blue)
  b(tip-9,py-4,10,8,'#a8cee7');b(tip-8,py-3,8,6,'#567b9e');b(tip-10,py-7,4,2);b(tip-7,py-6,4,2)
  for(let j=0;j<3;j++)b(tip-4+j*2,py-3,1,5,'#ffdc95')
  b(tip-8,py-1,4,1,'#e5f7ff')
  g.restore()
  const base=61-3*hug
  const tail=185
  b(tail,base,13,5);b(tail+10,base-5,6,8);b(tail+12,base-11,6,9);b(tail+12+Math.min(0,flick),base-15,6+Math.abs(flick),6);b(tail+12+flick,base-19,6,5)
  b(157-13*hug,51,31+13*hug,15)
  b(181,57,10,15)
  b(166,65,21,7);b(179,64,2,8,shade)
  b(155,64,12,8-4*reach)
  const px=155+(tip-155-7*hug)*reach
  const pY=66-pawLift-3*reach
  line(162,59,px+2,pY,6,fur);b(px,pY,9,6)
  b(x,y,36,15);b(x+8,y-6,8,6);b(x+28,y-6-((t>1.9&&t<2.3)||(t>10&&t<10.3)?2:0),8,8)
  for(const v of [8,25]){
  const u=x+v
  if(t<1.4||t>14.7||(t>4.5&&t<4.72)||(t>8.42&&t<8.6))b(u,y+7,7,2,ink)
  else if(t>10.85&&t<12.8){b(u,y+6,6,2,ink);b(u-1,y+8,2,2,ink);b(u+5,y+8,2,2,ink)}
  else b(u+(t<2||t>13.8?1:-2),y+6,4,6,ink)
  }
  if(love||(t>10.9&&t<12.65)) ['0110110','1111111','1111111','0111110','0011100','0001000'].forEach((row,j)=>[...row].forEach((v,i)=>{if(+v)b(x+10+i*2,y-22+j*2+Math.sin(t*5),2,2,'#ffa4bf')}))
  for(const start of [1.8,4.05,6.4,9.95]){
   const a=t-start
   if(a>0&&a<.46){const X=start===1.8?153:tip-7
   for(let i=0;i<3;i++){const q=i*.76-2.6,r=a*18+3
   line(X+Math.cos(q)*r,52+Math.sin(q)*r,X+Math.cos(q)*(r+4),52+Math.sin(q)*(r+4),2,lav)}
   }
  }
  g.restore()
 }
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
   // The base rests on the floor. Only the last few pixels curl and flick.
   const phase=t%6
   const twitch=Math.exp(-(((phase-2.55)/.19)**2))+.38*Math.exp(-(((phase-3.02)/.16)**2))
   const curl=2+Math.round(1.2*Math.sin(t*Math.PI/2)+6*twitch)
   box(51,47,8,5)
   box(59,48,7,4)
   box(64,48-Math.round(curl*.28),5,4)
   box(67,48-Math.round(curl*.6),5,4)
   box(70-Math.round(twitch*2),48-curl,4,4)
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
   z(flip?16:46,21-a);z(flip?7:55,13-a)
  }
 }
 let elapsed=0,last=-1,petAt=-5000
 const night=new Date().getHours()<6
 const nap=night?18:4
 let frame=0,visible=!('IntersectionObserver' in window)
 function tick(now){
  frame=0
  if(document.hidden||!visible)return
  const reduced=motion.matches
  if(reduced||now-last>=80||last<0){
   if(last>=0&&!reduced)elapsed+=Math.max(0,now-Math.max(last,petAt+1700))
   last=now
   const love=now-petAt<1700
   const width=host.clientWidth,size=width<550?54:68
   const space=Math.max(0,width-size),home=Math.round(space*.85)
   const stride=Math.min(56,Math.floor(space*.32*68/size))
   const cycle=nap+37
   const clock=(elapsed/1000+2*cycle-2)%(2*cycle+16)
   const play=!reduced&&clock>=2*cycle
   const s=elapsed<2000?nap+1:clock%cycle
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
   scene.style.display=play?'block':'none'
   c.style.visibility=play?'hidden':'visible'
   if(play){
    const scale=Math.min(size/68,width/232)
    const offset=Math.max(0,Math.min(width-232*scale,home-142*scale))
    scene.style.width=Math.round(232*scale)+'px'
    scene.style.left=Math.round(offset)+'px'
    position=offset+142*scale
    cable(clock-2*cycle,love)
   }
   cat.style.width=Math.round(size*84/68)+'px'
   cat.style.left=Math.round(position-8*size/68)+'px'
   if(!play)draw(love?'sit':pose,reduced?1:now/1000,flip,love,travel)
  }
  if(!reduced)frame=requestAnimationFrame(tick)
 }
 function refresh(){cancelAnimationFrame(frame);last=-1;tick(performance.now())}
 let timer
 cat.onclick=()=>{
  petAt=performance.now()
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
