// Each illustration is drawn at the feed's native 96 × 68 resolution.
const covers = {
  cli:['ターミナル'], switch:['スイッチ'], wifi:['Wi-Fi'],
  rack:['サーバー','#859bfe','#c9e7ff'],
  network:['構成図','#8bddcf','#d8f6cb'],
  cable:['LANケーブル','#f6ae79','#ffe5ae'],
  cloud:['クラウド','#62a9ef','#bbf1fe'],
  lock:['セキュリティ','#e39bc7','#ffe1d8'],
  code:['プログラム','#9279d7','#f1c3f8'],
  notes:['学習ノート','#ffd477','#fff1cc'],
  night:['夜の街','#191c4a','#9972c0'],
  cat:['おやすみ猫','#10152e','#393760'],
  router:['ルータ','#75a7ef','#bdeaf9'],
  ap:['無線AP','#56cbbc','#cbf6e0'],
  fiber:['光ファイバー','#423595','#9787eb'],
  noc:['NOC卓','#161c40','#5952a6'],
  route:['経路制御','#638adf','#97deea'],
  packet:['パケット','#7d72da','#d2abff'],
  terminal:['コンソール接続','#8cc9de','#cceace'],
  data:['データセンター','#222048','#534690'],
  merge:['共同開発','#f59eae','#ffe3bf'],
  stamp:['スタンプラリー','#ee9389','#ffdfa3'],
  database:['データベース','#90a3ed','#e9d3ff'],
  bug:['デバッグ','#5ec6ce','#c2efdd'],
  talk:['登壇・LT','#6552aa','#efa4bf'],
  lab:['研究・検証','#8b91ef','#c9e2fa'],
  foxdesk:['作業中のキツネ','#f6b893','#fceacc'],
  catbox:['箱入り猫','#544885','#baa2ea'],
}

function drawCover(canvas,key){
  const colors=Object.hasOwn(covers,key)?covers[key]:covers.cli
  if(colors.length===1) return art(canvas,Object.hasOwn(covers,key)?key:'cli')
  const g=canvas.getContext('2d')
  const ink='#251e49', ivory='#fff8df', aqua='#6bf4dc', pink='#ff9a9f', violet='#8779dc', blue='#4d4386'
  function r(x,y,w,h,c=ink){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
  function box(x,y,w,h,c){r(x,y,w,h);r(x+2,y+2,w-4,h-4,c)}
  function line(x,y,x2,y2,c=ink,w=2){
    const n=Math.max(1,Math.abs(x2-x),Math.abs(y2-y))
    for(let i=0;i<=n;i++)r(x+(x2-x)*i/n,y+(y2-y)*i/n,w,w,c)
  }
  function star(x,y){r(x-2,y,5,1,ivory);r(x,y-2,1,5,ivory)}
  const bg=g.createLinearGradient(0,0,0,68)
  bg.addColorStop(0,colors[1]);bg.addColorStop(1,colors[2]);r(0,0,96,68,bg)
  for(const [x,y] of [[10,16],[80,10],[87,47],[13,56]])star(x,y)
  for(const x of [5,17,25,43,64,77,90])r(x,x*13%29+3,1,1,ivory)
  function server(x,y){
    box(x,y,50,12,blue)
    r(x+2,y+2,46,1,violet)
    for(let j=0;j<6;j++)r(x+5+j*4,y+5,2,4,ink)
    r(x+36,y+5,3,3,aqua);r(x+42,y+5,3,3,pink)
  }
  function oval(x,y,w,h,color){
    for(let j=-h;j<=h;j++){
      const a=Math.round(w*Math.sqrt(1-j*j/(h*h)))
      r(x-a,y+j,2*a+1,1,color)
    }
  }
  function floor(y){r(0,y,96,68-y,ink);r(0,y,96,2,violet)}
  switch(key){
    case 'router':{
      for(let i=0;i<16;i++)oval(48,26+i,27,10,ink)
      oval(48,40,25,9,blue);r(23,28,51,13,blue)
      oval(48,26,27,10,ink);oval(48,26,25,8,violet)
      for(const sign of [-1,1]){
        const x=47+sign*16
        line(47+sign*4,25,x,25,ivory)
        line(x,25,x-sign*4,22,ivory);line(x,25,x-sign*4,28,ivory)
        line(47,25+sign,47,25+sign*6,ivory)
        line(47,25+sign*6,44,25+sign*3,ivory);line(47,25+sign*6,50,25+sign*3,ivory)
      }
      for(let i=0;i<5;i++)r(36+5*i,40,3,3,i===2?pink:aqua)
      break
    }
    case 'ap':{
      for(const s of [-1,1])for(let d of [22,28,34]){
        for(let y=-11;y<=11;y++)r(47+s*Math.sqrt(d*d-y*y),33+y,2,2,blue)
      }
      for(let i=0;i<3;i++)oval(48,34+i,19,19,ink)
      oval(48,34,17,17,ivory);oval(48,34,11,11,'#acc6f7')
      oval(48,34,9,9,'#e2eeff');r(44,46,9,2,blue);r(46,46,5,2,'#308896')
      break
    }
    case 'fiber':{
      for(let i=0;i<2;i++){
        const x=25+i*24,c=i?pink:aqua
        r(x+6,41,8,27);r(x+8,43,4,25,'#f9c359')
        box(x+3,31,14,19,blue);box(x,19,20,21,c)
        box(x+5,11,10,11,ivory);r(x+2,24,16,3,ivory)
        r(x+5,28,10,8,blue);r(x+7,29,6,3,violet)
        for(let j=0;j<3;j++)r(x+5,41+j*3,10,1,violet)
        star(x+9,8)
      }
      r(41,31,12,7);r(43,33,8,3,violet)
      break
    }
    case 'noc':{
      floor(54)
      for(const x of [8,49]){
        box(x,15,39,29,'#292959');r(x+2,17,35,4,violet)
        r(x+16,44,7,8);r(x+10,51,19,2)
      }
      for(let j=0;j<5;j++){
        r(13,24+4*j,3,2,j===2?pink:aqua);r(18,24+4*j,10+(j*7)%14,2,j%2?ivory:violet)
      }
      for(let i=0;i<7;i++)r(54+4*i,40-[4,7,5,11,8,14,12][i],3,[4,7,5,11,8,14,12][i],i===5?pink:aqua)
      box(30,52,35,7,blue);r(33,54,29,1,violet)
      break
    }
    case 'route':{
      const pts=[[14,36],[35,15],[62,18],[82,36],[52,51],[31,46]]
      for(const [i,j] of [[0,5],[5,4],[4,3],[1,5],[1,4],[4,2],[5,2]])line(...pts[i],...pts[j],blue,2)
      for(let i=0;i<3;i++)line(...pts[i],...pts[i+1],ivory,3)
      pts.forEach(([x,y],i)=>{oval(x,y,7,7,ink);oval(x,y,5,5,i<4?i===3?pink:aqua:violet);r(x-2,y-2,3,2,ivory)})
      break
    }
    case 'packet':{
      for(let i=0;i<3;i++)r(6+i%2*7,25+8*i,14,2,ivory)
      box(26,17,47,35,ivory)
      for(const x of [28,69])line(x,48,48,31,blue)
      for(const x of [28,69])line(x,19,48,35,ink,3)
      for(let j=0;j<2;j++){line(76+7*j,29,81+7*j,34,aqua);line(76+7*j,39,81+7*j,34,aqua)}
      break
    }
    case 'terminal':{
      box(10,14,45,32,blue);r(13,17,39,26)
      line(18,23,23,28,aqua);line(23,28,18,33,aqua);r(27,33,9,2,ivory)
      box(5,45,55,6,violet);r(28,47,11,2,ivory)
      r(55,29,17,3);r(69,29,3,13)
      box(62,36,19,20,blue);r(64,40,15,5,ink)
      for(let i=0;i<3;i++)r(65+i*5,41,3,2,i===1?pink:aqua)
      r(66,49,11,2,ivory)
      break
    }
    case 'data':{
      for(let i=0;i<3;i++){
        const x=10+26*i
        box(x,11,24,46,blue)
        r(x+3,14,18,3,violet)
        for(let j=0;j<6;j++){
          r(x+3,19+j*6,18,5)
          r(x+5,20+j*6,2,2,(j+i)%4? aqua:pink)
          r(x+10,21+j*6,8,1,blue)
        }
        r(x+2,58,20,2,violet)
      }
      break
    }
    case 'merge':{
      r(31,12,5,43);line(33,45,47,31,ink,4);r(47,31,17,4);r(61,17,4,18)
      for(const [x,y,c] of [[33,13,ivory],[33,33,ivory],[33,54,aqua],[63,17,pink]]){
        oval(x,y,7,7,ink);oval(x,y,4,4,c)
      }
      line(53,50,57,54,blue,3);line(57,54,67,44,blue,3)
      break
    }
    case 'stamp':{
      box(15,17,53,39,ivory);r(20,22,21,3,blue)
      for(let i=0;i<3;i++){
        oval(26+i*15,39,6,6,i<2?'#e76574':'#d8bed2')
        oval(26+i*15,39,4,4,ivory)
        if(i<2)r(24+i*15,37,5,5,pink)
      }
      oval(65,15,8,8,ink);oval(65,15,6,6,pink);r(62,11,4,2,ivory)
      box(60,20,11,11,pink);box(50,26,31,10,blue);r(52,28,27,2,violet);r(55,36,21,3,'#df4854')
      break
    }
    case 'database':{
      for(let j=2;j>=0;j--){
        const y=17+12*j
        oval(48,y+9,21,8,ink);r(27,y,43,10)
        oval(48,y+9,19,6,blue);r(29,y,39,11,blue)
        r(32,y+3,4,8,violet)
        oval(48,y,21,7,ink);oval(48,y,19,5,ivory)
        r(53,y+10,3,2,aqua);r(59,y+9,3,2,pink)
      }
      break
    }
    case 'bug':{
      line(56,39,73,56,ink,7);line(59,42,74,57,violet,4)
      oval(42,29,22,22,ink);oval(42,29,20,20,blue);oval(42,29,17,17,ivory)
      for(let d of [-1,1]){
        line(41,24,41+d*5,19)
        for(let j=-1;j<2;j++)line(41+5*d,30+4*j,41+10*d,30+7*j)
      }
      oval(42,30,7,9,ink);r(38,27,9,9,pink);r(41,27,2,9)
      break
    }
    case 'talk':{
      box(18,10,60,36,ivory);r(16,8,64,5)
      r(26,20,21,3,blue);r(26,27,14,2,violet);r(26,32,20,2,violet)
      for(let i=0;i<3;i++)r(53+i*6,32-i*5,4,6+i*5,['#48afac',pink,violet][i])
      for(let x of [17,37,57,77]){
        oval(x,67,11,10,ink);oval(x,55,6,6,ink);r(x-3,50,6,1,violet)
      }
      break
    }
    case 'lab':{
      for(let y=12;y<57;y++){
        const width=Math.min(22,Math.max(7,y-22))
        r(48-width,y,2*width+1,1)
        if(y<54)r(51-width,y,2*width-5,1,y>37?'#38c6b4':ivory)
      }
      box(36,9,25,7,ivory);r(26,55,45,3)
      for(const [x,y] of [[43,43],[51,49],[57,41],[63,28],[69,19],[34,23]])oval(x,y,2,2,ivory)
      r(44,30,6,4,aqua);r(48,22,4,4,violet)
      break
    }
    case 'foxdesk':{
      floor(55)
      for(let x of [26,51]){
        box(x,11,10,17,'#f58541');r(x+3,15,4,8,ivory)
      }
      box(24,19,39,25,'#ff9542')
      r(26,35,35,7,ivory);r(38,32,11,7,ivory)
      r(33,26,3,6);r(51,26,3,6);r(41,34,5,2)
      r(25,21,2,6,ivory);r(60,21,2,6,ivory);r(30,32,5,2,pink);r(52,32,5,2,pink)
      box(19,24,7,11,violet);box(61,24,7,11,violet);r(21,16,3,9);r(63,16,3,9);r(23,9,4,8);r(60,9,4,8);r(26,7,35,4);r(29,8,29,1,violet)
      box(20,37,47,19,blue);r(22,39,43,2,violet)
      line(38,43,41,46,ivory);line(41,46,38,49,ivory);r(45,49,5,2,aqua)
      box(76,45,8,7,ivory);box(70,42,10,13,violet);r(73,35,2,4,ivory)
      break
    }
    case 'catbox':{
      const fur='#dedff9'
      for(const c of [ink,fur]){
        const d=c===ink?2:0
        for(const [x,y,w,h] of [[29,20,38,20],[29,12,8,13],[59,12,8,13]])r(x-d,y-d,w+2*d,h+2*d,c)
      }
      r(37,26,4,6,blue);r(55,26,4,6,blue)
      box(24,36,48,23,'#e7a370');box(20,35,56,9,'#ffd199')
      r(44,44,8,13,'#ffe4aa')
      for(let x of [30,58]){box(x,34,9,8,fur);r(x+2,39,5,3,fur)}
      break
    }

    case 'rack':
      r(20,56,57,3,'#7565b7')
      for(let i=0;i<3;i++)server(23,18+13*i)
      for(let i=0;i<7;i++)r(23+i,18-i,50-2*i,1,i===6?ink:ivory)
      break
    case 'network':
      r(47,25,2,22);r(18,33,60,2);r(18,33,2,14);r(76,33,2,14)
      box(35,10,26,16,blue);r(39,14,18,2,aqua)
      for(let i=0;i<5;i++)r(39+i*4,19,2,3,ivory)
      for(let x of [9,38,67]){
        box(x,42,20,14,ivory);r(x+2,44,16,3,violet);r(x+8,56,4,2);r(x+4,58,12,2)
        box(x+7,31,6,6,pink)
      }
      break
    case 'cable':
      r(44,43,8,25);r(46,43,4,25,violet)
      box(34,32,28,17,blue);r(37,41,22,2,violet)
      box(30,12,36,25,ivory);r(33,30,30,4,'#c7d3f2')
      ;[pink,'#fe8445','#91d395','#5c85e4','#91c9ff','#35ad87','#dc9f89','#995043'].forEach((c,i)=>{
        r(33+i*4,16,2,13,c);r(33+i*4,14,2,6,'#fdb536')
      })
      break
    case 'cloud':
      for(let d of [2,0]){
        const c=d?ink:ivory
        for(const [x,y,a,b] of [[21,25,55,12],[26,20,45,19],[35,14,24,20],[40,10,14,11],[18,28,60,6]])
          r(x-d,y-d,a+2*d,b+2*d,c)
      }
      for(const x of [39,55]){
        const sign=x===39?1:-1, y=44+(sign===1?0:14)
        r(x,44,3,17)
        for(let j=0;j<7;j++)r(x-j,y+j*sign,3+j*2,2)
      }
      break
    case 'lock':
      box(34,13,28,24,ivory);box(39,18,18,14,colors[1])
      r(39,10,18,5);r(39,12,18,4,ivory)
      box(27,27,42,30,blue);r(29,29,38,3,violet);r(29,52,38,3,'#393164')
      r(44,36,8,7,ivory);r(46,42,4,6,ivory)
      break
    case 'code':
      box(20,12,56,39,ivory);r(24,16,48,31)
      for(let i of [0,1]){
        const x=32+i*29,s=i?-1:1
        line(x,31,x+s*6,25,aqua,3);line(x,31,x+s*6,37,aqua,3)
      }
      line(44,40,50,22,pink,3);box(13,50,70,7,ivory);r(41,52,14,2,violet);r(18,57,60,2)
      break
    case 'notes':
      box(25,12,40,46,violet);box(23,10,40,46,ivory)
      for(let i=0;i<5;i++)r(20,15+i*9,8,3)
      r(33,18,17,4,pink)
      for(let i=0;i<4;i++)r(33,28+i*6,i===3?13:22,2,'#9993bd')
      line(54,48,73,21,ink,8);line(56,48,75,23,pink,4);r(53,53,4,4)
      break
    case 'night':
      for(let j=-8;j<=8;j++){
        const dx=Math.floor(Math.sqrt(64-j*j))
        r(66-dx,16+j,dx*2+1,1,ivory)
      }
      for(let i=0;i<13;i++){
        const y=30+((i*17)%21)
        r(i*8,y,8,68-y,'#46417f')
        for(let j=y+3;j<60;j+=6)r(i*8+3,j,2,3,(j+i)%4?pink:ivory)
      }
      for(let i=0;i<9;i++){
        const y=46+(i*7)%15
        r(i*12,y,13,68-y,ink)
        for(let j=y+3;j<66;j+=6)r(i*12+3,j,4,2,j%3?ivory:violet)
      }
      r(22,9,3,59);r(15,14,17,2);r(18,19,12,2)
      for(let i=0;i<96;i++)r(i,14+Math.sin((i-23)/28)*10,1,1)
      break
    case 'cat': {
      const fur='#d7def5'
      r(0,56,96,12,'#1e263e');server(23,44)
      r(33,32,30,12,fur);r(38,28,5,4,fur);r(52,28,5,4,fur)
      r(63,39,6,3,fur);r(67,36,3,4,fur)
      r(38,37,5,2,blue);r(50,37,5,2,blue)
      for(let [x,y] of [[60,22],[68,14]]){
        r(x,y,5,1,ivory);line(x+4,y,x,y+4,ivory,1);r(x,y+4,5,1,ivory)
      }
    }
  }
}
