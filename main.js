import {$,garden,draw,burst} from './garden.js'
import {kitten} from './cat.js'
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,canvas=$('#scene')
let w=0,h=0,u=1,cat,time=0,age=0,given=null,last=0,look=0,target=0,timer,frameId
const clamp=x=>Math.min(1,Math.max(0,x))
function resize(){
 w=canvas.clientWidth;h=canvas.clientHeight;u=Math.min(h/7.68,w/3.78)
 garden(w,h,u);cat?.resize(w,h,u);paint()
}
function paint(){
 const p=reduced?1:clamp(age/2.75)
 const g=given===null?0:reduced?1:clamp((time-given)/1.07)
 cat?.frame(reduced?0:time,1-(1-p)**1.4,g,look,reduced)
 draw(reduced?0:time,g===1&&!reduced)
}
function tick(ms){
 if(ms-last<15){frameId=requestAnimationFrame(tick);return}
 const dt=Math.min(.066,(ms-last)/1000);last=ms;time+=dt;age+=dt*(given!==null?9:1);look+=(target-look)*.13
 paint()
 if(!reduced)frameId=requestAnimationFrame(tick)
}
function change(done){
 $('h1 span').textContent=done?'Ты чудо!':'Это тебе!'
 $('#take span').textContent=done?'Ещё раз':'Забрать цветочек'
 const title=$('h1');title.style.animation='none';void title.offsetWidth;title.style.animation=''
 if(!cat)$('#still').src=done?'happy.png':'hello.png'
 paint()
}
function replay(){given=null;age=0;target=0;change(false)}
function take(){
 if(given!==null){replay();return}
 given=time+Math.max(0,2.75-age)/9;target=0
 if(!reduced)burst(time,w*.5+u*.88,h*.52,48)
 change(true)
}
$('#take').onclick=take
$('#again').onclick=replay
canvas.onclick=e=>{
 if(given===null)take()
 else if(!reduced)burst(time,e.clientX,e.clientY,16)
}
canvas.onpointermove=e=>target=(e.clientX/w-.5)*2
canvas.onpointerleave=canvas.onpointerup=()=>target=0
$('#share').onclick=async()=>{
 const url=location.href
 try{
  if(navigator.share){await navigator.share({title:'Это тебе! 🌸',url});return}
  await navigator.clipboard.writeText(url)
  $('#toast').textContent='Ссылка скопирована';$('#toast').hidden=false
  clearTimeout(timer);timer=setTimeout(()=>$('#toast').hidden=true,2100)
 }catch(e){if(e.name!=='AbortError')prompt('Ссылка на открытку',url)}
}
function fallback(){
 cat=null;$('#still').style.display='block';change(given!==null)
}
try{cat=kitten(canvas)}catch(e){console.warn(e);fallback()}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()})
addEventListener('resize',resize)
resize();frameId=requestAnimationFrame(tick)

