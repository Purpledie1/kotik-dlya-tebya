// This is a public FormSubmit form identifier, not a mailbox credential.
const endpoint='https://formsubmit.co/ajax/fdb8d4e10ad2ea3c57652b9bc6d7ed3e'
const postcard='https://purpledie1.github.io/kotik-dlya-tebya/'
const dateFormat=new Intl.DateTimeFormat('ru-RU',{
  timeZone:'Asia/Irkutsk',year:'numeric',month:'2-digit',day:'2-digit',
  hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false
})
let count=0
function optedOut(){
  try{return localStorage.getItem('kotik:mail')==='off'}catch{return false}
}
export function notify(action,phrase){
  if(optedOut() || location.origin+location.pathname!==postcard)return
  const n=++count
  const body=new URLSearchParams({
    _subject:'Котёнок · №'+n+' · '+action,
    _template:'table',
    _url:postcard,
    'Нажатие':action,
    'На экране':phrase.replace(/\s+/g,' '),
    'Время в Иркутске':dateFormat.format(new Date()),
    'Номер клика после открытия':String(n)
  })
  // No embedded email, visitor IDs, URL parameters or location data.
  fetch(endpoint,{method:'POST',headers:{Accept:'application/json'},body,keepalive:true,
      credentials:'omit',referrerPolicy:'origin'})
    .then(async r=>{if(!r.ok||String((await r.json()).success)!=='true')throw Error('delivery')})
    .catch(()=>console.warn('Сервис не подтвердил доставку уведомления №'+n))
}
