export const $=s=>document.querySelector(s), PI=Math.PI, {sin,cos,random}=Math
const bed=$('#grass'), air=$('#air'), ctx=air.getContext('2d')
let w,h,u,particles=[],decor=[]
function oval(c,x,y,rx,ry,col,angle=0){
 c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,angle,0,2*PI);c.fill()
}
function grad(c,y,d,a,b){
 const g=c.createLinearGradient(0,y,0,y+d);g.addColorStop(0,a);g.addColorStop(1,b);return g
}
export function garden(W,H,U){
 w=W;h=H;u=U
 let seed=812
 function r(){seed=(seed*16807)%2147483647;return seed/2147483647}
 const sky=$('#sky')
 sky.innerHTML=''
 const bg=document.createElement('canvas');sky.append(bg)
 for(let el of [bed,air,bg]){
  const d=Math.min(devicePixelRatio,2)
  el.width=w*d;el.height=h*d;el.getContext('2d').scale(d,d)
 }
 const b=bg.getContext('2d')
 function cloud(x,y,s){
  b.save();b.translate(x,y);b.scale(s,s);b.globalAlpha=.76
  b.fillStyle=grad(b,-.55,.65,'#fffdf1','#ffefda')
  b.beginPath()
  b.moveTo(-1,0);b.bezierCurveTo(-1.3,-.08,-1.02,-.35,-.73,-.28)
  b.bezierCurveTo(-.62,-.69,-.02,-.74,.1,-.38)
  b.bezierCurveTo(.32,-.53,.61,-.4,.61,-.22)
  b.bezierCurveTo(.98,-.28,1.3,.04,.89,.06)
  b.quadraticCurveTo(-.25,.17,-1,0);b.fill();b.restore()
 }
 cloud(.045*w,.31*h,.19*h);cloud(.98*w,.38*h,.18*h)
 cloud(.13*w,.506*h,.12*h);cloud(.79*w,.245*h,.062*h)
 if(w>h){cloud(.24*w,.44*h,.13*h);cloud(.84*w,.53*h,.2*h)}
 const c=bed.getContext('2d')
 for(const [x,y,a,l] of [[.06,.542,'#e5e99a','#b3d988'],[.93,.518,'#f3ed9c','#c3df87'],[.32,.596,'#d7e98c','#abd374']]){
  oval(c,w*x,h*(y+.22),w*.58,h*.22,grad(c,h*y,h*.18,a,l))
 }
 for(let i=0;i<70;i++){
  const x=r()*w, y=h*(.62-.056*Math.abs(x/w-.5)*2+r()*.02),z=(.016+r()*.035)*h
  oval(c,x,y,z,z,grad(c,y-z,z*2,'#c7e37c','#95c967'))
 }
 oval(c,w*.5,h*1.12,w*1.45,h*.52,grad(c,h*.6,h*.4,'#e7ee96','#93cf76'))
 const glow=c.createRadialGradient(w/2,h*.75,0,w/2,h*.75,u*2.35)
 glow.addColorStop(0,'#fff7b4');glow.addColorStop(1,'#ffec9700');c.fillStyle=glow;c.fillRect(0,h*.61,w,h*.39)
 function daisy(x,y,s,color,n){
  c.save();c.translate(x,y);c.rotate(sin(x)*.28)
  oval(c,0,s*.85,s*.085,s*.89,'#7ab357')
  oval(c,s*.32,s*1.3,.18*s,.5*s,'#7eb957',.96)
  oval(c,-s*.35,s*1.43,.21*s,.52*s,'#92c65a',-1)
  for(let i=0;i<n;i++){c.rotate(2*PI/n);oval(c,0,-.55*s,s*.35,s*.57,color)}
  oval(c,0,0,s*.4,s*.4,grad(c,-s*.4,s*.8,'#ffe85e','#ffad25'));c.restore()
 }
 for(let i=0;i<650*w/h;i++){
  const x=w*r(),t=r(),y=h*(.607+.4*t),s=h*(.002+.007*t)*(.3+r())
  c.globalAlpha=.25+.68*r()
  if(r()<.73)oval(c,x,y,s*1.55,s*.52,r()<.5?'#fff9b3':'#99c555')
  else for(let j=-1;j<=1;j++)oval(c,x+j*s*.48,y,s*.25,s*.97,'#89bf63',j*.68)
 }
 c.globalAlpha=1
 for(let i=0;i<145*w/h;i++){
  let t=r(),x=r()*w
  if(Math.abs(x-w/2)<u*(1.04+t*.3))continue
  daisy(x,h*(.58+.35*t),h*(.004+.014*t)*(.5+r()),['#fffdf4','#ffadb3','#ffdc56'][i%3],6)
 }
 for(let f of [-1,1]){
  const edge=w*.5+f*Math.min(w*.443,u*2.57)
  daisy(edge,h*(f===1?.71:.675),u*.145,'#fffdf4',7)
  daisy(edge-f*u*.24,h*(f===1?.76:.74),u*.082,'#ff95aa',6)
  for(let i=0;i<28;i++){
   let x=w*.5+f*(w*.35+r()*w*.18),y=h*(.96+r()*.09),s=u*(.24+r()*.46)
   oval(c,x,y,s*.32,s,grad(c,y-s,s,'#bada69','#62b776'),f*(r()*2-1))
  }
  daisy(w*(f===1?.951:.045),h*(f===1?.925:.878),u*.285,f===1?'#ff88a5':'#fff9ec',7)
  daisy(w*(f===1?.86:.13),h*(f===1?.97:.986),u*.18,f===1?'#fffdf0':'#ffafac',6)
 }
 decor=Array.from({length:Math.round(16*w/h)+10},()=>[r(),r(),r(),r()])
}
function heart(c,x,y,s,a){
 c.save();c.translate(x,y);c.rotate(a);c.scale(s,s)
 c.fillStyle=grad(c,-1,1.88,'#ff91a4','#f44a68')
 c.beginPath();c.moveTo(0,-.51);c.bezierCurveTo(-.77,-1.49,-1.88,-.25,0,.98)
 c.bezierCurveTo(1.88,-.25,.77,-1.49,0,-.51);c.fill()
 oval(c,-.47,-.5,.18,.097,'#ffe0dc',-.8);c.restore()
}
export function burst(t,x,y,count){
 for(let i=0;i<count;i++){
  let a=2*PI*i/count
  particles.push({x,y,vx:sin(a)*(1+random()*3),vy:-1.9+cos(a)*(1+random()*2),s:.05+random()*.13,k:i%3,born:t})
 }
}
export function resetParticles(){particles=[]}
export function draw(t,done,sad=0,unsure=0){
 const c=ctx;c.clearRect(0,0,w,h)
 for(let [x,y,z,j] of decor){
  let X=x*w+sin(t*.72+j*78)*u*.2,Y=((y+t*(.016+.011*z))%1)*h
  c.save();c.translate(X,Y);c.rotate(t+j*35)
  oval(c,0,0,(.015+j*.05)*u,(.004+.025*z)*u,j<.45?'#fff9d9cc':'#ff97a8ae');c.restore()
 }
 c.save();c.globalAlpha=Math.max(0,1-sad*1.6-.42*Math.min(1,unsure*2))
 for(let [x,y,z] of [[-1.42,.37,.14],[1.38,.29,.1],[1.6,.47,.16],[-1.60,.55,.09],[-1.18,.244,.065]]){
   heart(c,w/2+u*(x+.04*sin(t*1.2+y*45)),h*y+u*.06*sin(t*1.8+x*12),z*u*(1+.07*cos(t*3+x)),.27*x)
 }
 for(let [x,y] of [[-1.55,.453],[1.55,.365],[1.11,.227],[-1.18,.615],[1.31,.68],[-1.53,.261],[.86,.31]]){
  c.save();c.translate(w/2+x*u,h*y);let s=u*(.067+.032*sin(t*3+x*21+y*34))
  c.scale(s,s*1.23);c.fillStyle='#fffef1';c.beginPath();c.moveTo(0,-1)
  for(let j=0;j<4;j++){c.quadraticCurveTo(.1,-.1,1,0);c.rotate(PI/2)}c.fill();c.restore()
 }
 c.restore()
 // Little puffs trail the kitten across the meadow.
 if(sad>2.17&&sad<4.4){
  for(let i=0;i<13;i++){
   const k=i/13,d=(sad-2.17-1.77*k)/.55
   if(d<0||d>1)continue
   const x=w/2-(w/2+.94*u)*k**1.25+.22*u*d,y=.759*h-(1.29*k+d*.33)*u
   c.globalAlpha=.61*(1-d)
   for(let j=0;j<3;j++)oval(c,x+.1*u*j,y+sin(j*3.88)*u*.046,u*(.055+.121*d),u*(.043+.103*d),'#fffae8')
  }
  c.globalAlpha=1
 }
 particles=particles.filter(p=>t-p.born<2.1)
 for(let p of particles){
  let d=t-p.born,x=p.x+p.vx*u*d,y=p.y+u*(p.vy*d+2.35*d*d),s=u*p.s*Math.min(1,(2.1-d)*2)
  if(!p.k)heart(c,x,y,s,sin(d*4+p.vx))
  else oval(c,x,y,s*.65,s*(.18+.28*Math.abs(cos(d*6))),p.k===1?'#ff98af':'#fff5ca',d*5+p.vy)
 }
 if(done)for(let i=0;i<8;i++){
  let k=(i*.123+t*.21)%1
  heart(c,w*.5+u*(1.25*(i%2?1:-1)+.33*sin(i+k*7)),h*(.68-.49*k),u*.118*sin(k*PI),sin(7*k+i)*.45)
 }
}
