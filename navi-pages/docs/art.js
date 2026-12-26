function art(canvas,type){
const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height
let seed=21
function rand(n){seed=seed*16807%2147483647;return Math.floor(n*seed/2147483647)}
function r(x,y,a,b,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),a,b)}
function line(x,y,X,Y,c,s=1){let n=Math.max(Math.abs(X-x),Math.abs(Y-y),1);for(let i=0;i<=n;i++)r(x+(X-x)*i/n,y+(Y-y)*i/n,s,s,c)}
function dot(x,y,d,c){for(let i=-d;i<=d;i++){let t=Math.round(Math.sqrt(d*d-i*i));r(x-t,y+i,2*t+1,1,c)}}
function sky(...colors){let a=g.createLinearGradient(0,0,0,h);colors.forEach((v,i)=>a.addColorStop(i/(colors.length-1),v));r(0,0,w,h,a)}
const ink='#251e49',white='#fff6db',pink='#ffafbd'
function star(x,y,c=white){r(x-1,y,3,1,c);r(x,y-2,1,5,c)}
if(type==='city'){
sky('#5449ae','#9072de','#ee98ca','#ffbd98','#ffdf9e')
for(let i=0;i<115;i++){let x=rand(w),y=rand(47);if(i%12===0)star(x,y);else r(x,y,1,1,'#ffdcdc')}
for(let i=0;i<44;i++){
let x=rand(w),y=rand(56)+6,l=rand(43)+8
for(let j=0;j<9;j++){let a=rand(l);r(x+a,y-rand(5),rand(l-a)+2,2,y<32?'#b485dd':'#ffb2c4')}
r(x,y,l,1,y<32?'#e39edd':'#ffd1bb')}
dot(323,60,19,'#ffcb9955');dot(323,60,16,'#ffe1a2');dot(323,60,15,'#fff5c9')
for(let i=0;i<18;i++)r(282+rand(60),61+rand(15),rand(30),1,'#ffbf9f')
for(let j=0;j<2;j++)for(let x=0;x<w;x++){let y=72+j*7+4*Math.sin(x/19)+2*Math.sin(x/7)+rand(2);r(x,y,1,50,['#aa75ad','#8666aa'][j])}
function tower(x,y,b,c){r(x,y,b,110,c);r(x+2,y-3,b-4,4,c);if(rand(2))r(x+3,y-rand(12),1,16,c)
r(x,y,1,90,'#ef92ac88')
for(let i=2;i<b-1;i+=3)for(let j=y+3;j<h;j+=4)r(x+i,j,2,2,rand(4)?'#9280cb66':rand(2)?'#ffbf9b':'#ef93c0')}
for(let j=0;j<3;j++)for(let x=-5;x<w;){let b=6+rand(10+j*5);tower(x,76+13*j-rand(17)-Math.floor(Math.abs(x-300)*.049),b,['#8464a6','#504588','#302d63'][j]);x+=b+rand(4)}
for(let i=0;i<45;i++){let d=Math.floor(i*i/310);r(390-d,40+i,2*d+1,1,ink);if(d>2)r(392-d,40+i,2*d-3,1,'#c382a2')}
r(390,27,1,20,ink);r(390,26,1,2,'#ff645b');r(386,49,9,4,ink);r(385,50,10,1,pink);r(382,69,17,4,ink)
function pole(x,y){r(x,y,3,120,ink);for(let a of [6,15,25]){r(x-10,y+a,23,2,ink);for(let b of [-8,-4,6,10])r(x+b,y+a-3,2,4,ink)}
r(x-5,y+30,6,12,ink);line(x-10,y+17,x,y+29,ink)}
pole(79,11);pole(193,52);pole(451,5)
for(let [x,y,X,Y] of [[-15,-20,79,16],[79,16,193,57],[193,57,451,10],[451,10,515,-3]]){
for(let j of [0,4,13,20,22])for(let a=x;a<X;a++){let t=(a-x)/(X-x);r(a,y+(Y-y)*t+j+(j%3+2)*.12*(X-x)*t*(1-t),1,1,ink)}}
for(let x=0;x<w;x+=4)r(x,108-rand(5),5,12,ink)
for(let x=0;x<140;x+=14)r(x,87,2,28,ink)
r(0,88,140,2,ink);r(0,95,140,1,ink)
return}
if(type==='fox'){
sky('#a299ff','#e5cbff')
let rows=[
'   ##         ##   ',
'  #oo#       #oo#  ',
'  #oco#######oco#  ',
'  #occoooooooccо#  ',
'  #ooooooooooooo#  ',
' #ooooooooooooooo# ',
' #oooo#ooooo#oooo# ',
'#coooo#ooooo#ooooc#',
'#cccoppocccoppoccc#',
' #cccccc###cccccc# ',
'  ##ccccc#ccccc##  ',
'    ###ccccc###    ',
'     #vv###vv#     ',
'    #vvvvvvvvv#    ',
'   #vvvvcvcvvvv#   ']
rows.forEach((row,y)=>[...row].forEach((v,x)=>{if(v!=' ')r(x+5,y+6,1,1,({'#':ink,o:'#ff9644',p:'#f66b51',c:white,v:'#6753bf'})[v]||'#ff9644')}))
for(let i=0;i<2;i++){let x=i?21:5;r(x,11,3,5,ink);r(x+1,12,1,3,'#7568bc');r(i?21:7,7,1,5,ink);r(i?20:7,6,2,2,ink);r(i?19:8,5,2,2,ink)}
r(10,4,9,2,ink);r(11,4,7,1,'#615b99');r(9,5,1,1,ink);r(19,5,1,1,ink);star(4,8);star(25,17);return}
let col=type==='wifi'?['#ffc6c0','#ffdfb2']:type==='cli'?['#97d9de','#c1f1e3']:['#aba1ff','#e2cbff']
sky(...col)
for(let i=0;i<11;i++)star(rand(w),rand(h))
if(type==='wifi'){
for(let d of [11,21,31])for(let x=-d*.76;x<=d*.76;x++)r(46+x,47-Math.sqrt(d*d-x*x),4,5,ink)
dot(48,50,4,ink);dot(48,49,2,white)
}else if(type==='cli'){
r(17,12,62,43,ink);r(19,14,58,7,'#9287e7');for(let i=0;i<3;i++)r(22+i*5,16,3,3,white)
line(25,29,31,35,white,2);line(31,35,25,41,white,2);r(36,41,11,2,'#75eed8')
}else{
for(let [x,y] of [[9,25],[40,43]]){
r(x-3,y+9,40,4,'#7e62bf');r(x,y,38,10,ink);r(x+1,y+1,36,8,'#564697')
for(let a=0;a<7;a++){r(x+3+a*4,y+3,3,4,ink);r(x+3+a*4,y+3,2,1,'#ffeab2')}
r(x+33,y+4,2,2,'#5effc4')
for(let a=0;a<10;a++)r(x+a,y-a,38,1,a===9?ink:'#eae6ff')
line(x,y,x+9,y-9,ink);line(x+37,y,x+46,y-9,ink);line(x+37,y+9,x+46,y,ink);for(let a=1;a<=9;a++)r(x+37+a,y-a,1,10,ink)
}
line(17,31,17,47,ink,3);line(17,47,17,52,ink,3);line(17,52,49,52,ink,3);line(49,52,55,46,ink,3)
}}
