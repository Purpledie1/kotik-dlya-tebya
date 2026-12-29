// Public delivery key only. It cannot read submissions or access the mailbox.
const endpoint='https://api.contactform.dev/submit'
const formKey='f2e0732b-caf2-4c2b-a802-2f4e4d72f285'
const postcard='https://purpledie1.github.io/kotik-dlya-tebya/'
const dateFormat=new Intl.DateTimeFormat('ru-RU',{
  timeZone:'Asia/Irkutsk',year:'numeric',month:'2-digit',day:'2-digit',
  hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false
})
const waiting=[],sentAt=[]
let count=0,timer,pausedUntil=0
function optedOut(){
  try{return localStorage.getItem('kotik:mail')==='off'}catch{return false}
}
// The queue lives only in this page. Old opt-outs remain in force.
function pump(){
  clearTimeout(timer)
  if(!waiting.length)return
  if(optedOut()){waiting.length=0;return}
  if(navigator.onLine===false)return
  const now=Date.now()
  while(sentAt.length && sentAt[0]+61000<=now)sentAt.shift()
  // Leave one second of margin on the provider's rolling minute.
  const resume=Math.max(pausedUntil,sentAt.length>=10?sentAt[0]+61000:0)
  if(resume>now){timer=setTimeout(pump,resume-now+50);return}
  sentAt.push(now)
  send(waiting.shift())
  if(waiting.length)timer=setTimeout(pump,100)
}
async function send(item){
  let retryAfter=0
  try{
    const r=await fetch(endpoint,{method:'POST',headers:{Accept:'application/json'},body:item.body,
      keepalive:true,credentials:'omit',referrerPolicy:'origin'})
    const result=await r.json().catch(()=>null)
    if(r.ok && result?.success===true)return
    if((r.status<500&&r.status!==429&&r.status!==408)||result?.code==='quota_exceeded'){
      console.warn('Отклонено уведомление №'+item.n,r.status)
      return
    }
    retryAfter=Math.max(r.status===429?61000:0,(Number(r.headers.get('Retry-After'))||0)*1000)
  }catch{/* Retry a failed connection with the original click time and number. */}
  if(item.attempt>=3){console.warn('Нет подтверждения для уведомления №'+item.n);return}
  const delay=Math.max(retryAfter,[3000,15000,60000][item.attempt++])
  pausedUntil=Math.max(pausedUntil,Date.now()+delay)
  waiting.push(item)
  waiting.sort((a,b)=>a.n-b.n)
  pump()
}
window.addEventListener('online',pump)
window.addEventListener('pageshow',pump)
export function notify(action,phrase){
  if(optedOut() || location.origin+location.pathname!==postcard)return
  const n=++count
  const body=new URLSearchParams({
    access_key:formKey,
    subject:'Котёнок · №'+n+' · '+action,
    'Нажатие':action,
    'На экране':phrase.replace(/\s+/g,' '),
    'Время в Иркутске':dateFormat.format(new Date()),
    'Номер клика после открытия':String(n)
  })
  waiting.push({n,body,attempt:0})
  pump()
}
