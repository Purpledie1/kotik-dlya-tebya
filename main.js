import {$,garden,draw,burst,resetParticles} from './garden.js'
import {kitten} from './cat.js'
import {notify} from './notify.js'

const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const canvas=$('#scene'),still=$('#still'),stage=$('main'),title=$('h1'),phrase=$('h1 span')
const yes=$('#yes'),no=$('#no'),replay=$('#replay'),choices=$('#choices')
const compliments=['Ты самая\nкрасивая!','От твоей улыбки\nцветы цветут!','Ты моё\nсолнышко!']
const descriptions={
  intro:'Котёнок подбегает к цветам и срывает розовый цветок.',
  ask:'Котёнок протягивает тебе цветочек.',
  unsure:'Котёнок наклоняет голову и ждёт ответа.',
  happy:'Котёнок радуется и дарит тебе цветочек.',
  invite:'Котёнок смущённо наклоняет голову и приглашает на прогулку.',
  walk:'Котёнок подпрыгивает от радости и машет лапкой.',
  later:'Котёнок улыбается и машет лапкой на прощание.',
  sad:'Котёнок опустил уши, уронил цветочек и убежал. На цветок села бабочка.'
}
const clamp=x=>Math.min(1,Math.max(0,x))
let w=0,h=0,u=1,cat,time=0,age=0,elapsed=0,last=null,look=0,target=0
let state='intro',spoken=-8,petted=-8,fromUnsure=false,compliment=0
let stillName='',fastForward=false
function resize(){
  w=canvas.clientWidth;h=canvas.clientHeight
  u=Math.min(h/7.68,w/3.78)
  garden(w,h,u);cat?.resize(w,h,u);paint()
}
function say(text){
  if(text===phrase.textContent && time>0)return
  phrase.textContent=text
  const longest=Math.max(...text.split('\n').map(l=>l.length))
  title.toggleAttribute('data-wide',longest>9)
  title.style.fontSize=longest>=14?'min(9.1vw,6.1dvh)':''
  spoken=time
  if(!reduced)title.animate([{opacity:0,translate:'0 7px'},{opacity:1,translate:'0 0'}],{duration:450,easing:'ease-out'})
}
function buttons(end=false){
  const wasHidden=choices.hidden
  yes.hidden=no.hidden=end;replay.hidden=!end;choices.hidden=false
  if(wasHidden&&!reduced)choices.animate([{transform:'translateY(16px)',opacity:0},{transform:'translateY(0)',opacity:1}],{duration:310,easing:'ease-out'})
}
function change(to){
  fromUnsure=state==='unsure'
  state=to;stage.dataset.mood=to;elapsed=0;target=0
  canvas.setAttribute('aria-label',descriptions[to])
  choices.hidden=true
  if(state==='intro'){
    age=0;fastForward=false;look=0;resetParticles()
    if(reduced||!cat){age=4;change('ask');return}
    say('Привет!')
  }else if(state==='ask'){
    say('Примешь\nцветочек?')
    $('#yes span').textContent='Да';no.textContent='Нет'
    buttons()
  }else if(state==='unsure'){
    say('Ты уверена?')
    $('#yes span').textContent='Нет, беру!'
    no.textContent='Да, уверена'
    buttons()
  }else if(state==='happy'){
    compliment=0
    say(compliments[0])
    if(!reduced)burst(time,w*.5+u*.88,h*.52,28)
  }else if(state==='invite'){
    say('Может, погуляем\nвместе?')
    $('#yes span').textContent='Давай!'
    no.textContent='В другой раз'
    buttons()
  }else if(state==='walk'||state==='later'){
    say(state==='walk'?'Ура!\nДо встречи!':'Хорошо,\nв другой раз!')
    if(state==='walk'&&!reduced)burst(time,w*.5,h*.48,44)
    $('#replay span').textContent='Ещё раз'
  }else{
    resetParticles()
    say('Эх…')
    $('#replay span').textContent='Позвать котёнка'
  }
  advance()
  paint()
}
function advance(){
  if(state==='intro'){
    if(age>=3.9){change('ask');return}
    if(age>=1.35)say('Я кое-что нашёл\nдля тебя…')
  }
  if(state==='happy'){
    if(elapsed>=4.65){change('invite');return}
    if(elapsed>=2.55)say('И ещё кое-что…')
  }
  if((state==='walk'||state==='later')&&choices.hidden&&(reduced||elapsed>1.3))buttons(true)
  if(state==='sad'){
    if(reduced||elapsed>3.32)say('Оставлю его\nздесь…')
    if(choices.hidden&&(reduced||elapsed>4.07))buttons(true)
  }
}
function fallbackFrame(){
  const view=state==='sad'?(reduced||elapsed>1.85?'flower':'sad'):['happy','walk','later'].includes(state)?'happy':state==='unsure'?'unsure':'hello'
  if(view!==stillName){still.src=view+'.png?v=2';stillName=view}
}
function paint(){
  const ending=state==='walk'||state==='later'
  const joy=state==='happy'?(reduced?2:elapsed):state==='invite'||ending?5:0
  const shy=state==='happy'?clamp((elapsed-2.45)/1.05):state==='invite'?1:ending&&!reduced?clamp(1-elapsed/.6):0
  const wave=ending?(reduced?1:elapsed):0
  const sad=state==='sad'?(reduced?6:elapsed):0
  const unsure=state==='unsure'?(reduced?1:elapsed):fromUnsure&&!reduced?Math.max(0,.5-elapsed):0
  const t=reduced?0:time
  const speak=reduced?0:Math.abs(Math.sin((time-spoken)*13))*clamp(1.09-(time-spoken))
  const pet=reduced?0:Math.sin(Math.PI*clamp((time-petted)/.64))
  if(cat)cat.frame({t,age:age*.8,joy,unsure,sad,look,still:reduced,speak,pet,shy,wave,excited:state==='walk'})
  else fallbackFrame()
  draw(t,joy>=.67&&!reduced,sad,unsure)
}
function tick(ms){
  if(last===null)last=ms
  if(ms-last>=14){
    const dt=Math.min(.1,(ms-last)/1000);last=ms;time+=dt;elapsed+=dt
    age+=dt*(fastForward?3.4:1);look+=(target-look)*.13
    advance()
    paint()
  }
  if(!reduced||state==='happy')requestAnimationFrame(tick)
}
stage.addEventListener('click',e=>{
  const button=e.target.closest('button')
  if(button){
    const answer=button.textContent.trim()
    notify(answer,phrase.textContent)
    if(button===replay){change('intro');return}
    if(state==='invite'){change(button===yes?'walk':'later');return}
    if(state!=='ask'&&state!=='unsure')return
    if(button===yes){
      change('happy')
      if(reduced){last=null;requestAnimationFrame(tick)}
    }
    if(button===no)change(state==='ask'?'unsure':'sad')
    return
  }
  notify('Касание сцены',phrase.textContent)
  if(state==='intro'){fastForward=true;return}
  if(state==='sad')return
  petted=time
  if(!reduced)burst(time,e.clientX,e.clientY,state==='happy'?17:6)
  if(state==='walk'){
    compliment=(compliment+1)%compliments.length
    say(compliments[compliment])
  }
  if(reduced)paint()
})
canvas.onpointermove=e=>target=(e.clientX/w-.5)*2
canvas.onpointerleave=canvas.onpointerup=()=>target=0
function fallback(){
  cat=null;still.hidden=false;canvas.style.visibility='hidden'
  if(w&&state==='intro'){age=4;change('ask')}
  fallbackFrame()
}
try{cat=kitten(canvas)}catch(error){console.error(error);fallback()}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()})
addEventListener('resize',resize)
resize();change('intro')
if(!reduced)requestAnimationFrame(tick)
