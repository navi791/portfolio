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
  cat:['おやすみ猫','#10152e','#393760']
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
  switch(key){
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
