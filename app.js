const $ = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const projects = JSON.parse($('#data').textContent)
// Public hybrid builds inject a video origin. Local builds keep their existing paths.
const videoBase = typeof window.PORTFOLIO_VIDEO_BASE === 'string'
  ? (window.PORTFOLIO_VIDEO_BASE.trim() ? window.PORTFOLIO_VIDEO_BASE.trim().replace(/\/?$/, '/') : '') : null
const localPreviews=videoBase===null||window.PORTFOLIO_PAGES_PREVIEWS===true
const mediaUrl = path => localPreviews ? asset(path) : videoBase ? videoBase + path : ''
const copy = {
  ru: {
    language:'Язык',filters:'К фильтрам',
    short:'Короткометражный фильм',paint:'Рука художника ведёт мастихином по холсту.',enlarge:'Увеличить кадр',stills:['Луч света на подушке','На кухне','У окна мастерской','Выбор кисти','Работа за компьютером'],
    skip:'К работам',behind:'Запись беседы в Teplica Studio. Вокруг стола стоят камеры и студийный свет.',first:'Матвей',last:'Бусыгин',job:'Режиссёр прямых трансляций',skills:'Видеооператор | монтажёр',
    works:'Работы',about:'Обо мне',contact:'Контакты',location:'Белград, Сербия',selected:'Работы',watch:'Смотреть фильм',
    category:'Фильтр по категориям',all:'Все',live:'Трансляции',camera:'Съёмка',edit:'Монтаж',motion:'Моушн',film:'Кино',learn:'Обучение',
    introBio:'В видеопроизводстве с 2019 года.',
    studioName:'Teplica Studio, Санкт-Петербург',studioBio:'Оператор и режиссёр прямых трансляций с сентября 2024 по октябрь 2026 года.',
    schoolName:'СПбГИКиТ, 2024',schoolBio:'Санкт-Петербургский государственный институт кино и телевидения. Радиотехника, профиль «Аудиовизуальная техника».',
    hours:'часов студийных съёмок и прямых эфиров',tenure:'2 года',years:'работы в Teplica Studio',
    clients:'Проводил трансляции для',channel:'Мой YouTube-канал',
    experience:'Навыки',director:'Режиссёр трансляций',operator:'Оператор',editor:'Монтажёр',
    cinemaLead:'Опыт на студенческих съёмках',cinemaRoles:'Работал режиссёром, оператором-постановщиком, ассистентом режиссёра, гафером, осветителем, звукорежиссёром и монтажёром.',
    practice:{
      live:[
        ['Подготовка','Сборка проекта в vMix под каждый эфир. Подключение камер, настройка графики и титров.'],
        ['Эфир','Переключение планов, контроль звука, записи и выдачи сигнала.'],
        ['Удалённые спикеры','Подключение к эфиру с других площадок через Zoom и другие сервисы видеоконференций.'],
        ['Оборудование и софт','vMix, OBS, Resolume Arena, видеомикшеры Blackmagic ATEM.']
      ],
      camera:[
        ['Форматы','Подкасты, интервью, рекламные и образовательные ролики. Многокамерная съёмка.'],
        ['Площадка','Подготовка площадки, постановка света, настройка камер и звука.'],
        ['Опыт с камерами','Кинокамера Blackmagic Pocket, камеры Sony FX и Alpha, Panasonic, Canon и Nikon.'],
        ['Опыт со светом','Осветительные приборы Aputure, Godox и Nanlite.'],
        ['Опыт аэросъёмки','Съёмка на дроны DJI и FPV-дроны.'],
        ['Опыт со звуком','Петличные, студийные микрофоны и микрофоны-пушки. Радиосистемы Sennheiser, DJI и Hollyland, рекордеры Zoom, микшерные пульты Behringer и Yamaha.']
      ],
      edit:[
        ['Форматы','Длинные ролики для YouTube, подкасты, интервью, вертикальные видео.\nМонтаж на заказ с 2019 года.'],
        ['Сценарий','Монтаж по готовому сценарию или сборка истории из отснятого материала.'],
        ['Premiere Pro','Монтаж, цветокоррекция, обработка звука.'],
        ['After Effects','Инфографика и анимация с нуля, маски, ротоскопинг, трекинг, кеинг.'],
        ['Другие программы','Photoshop, Audition, генерация изображений и видео с помощью AI.']
      ]
    },
    available:'Открыт к постоянной работе и отдельным проектам.',
    share:'Скопировать ссылку',copied:'Ссылка скопирована',up:'Наверх',prev:'Предыдущий проект',next:'Следующий проект',close:'Закрыть',youtube:'Открыть на YouTube',play:'Смотреть'
  },
  en: {
    language:'Language',filters:'Back to filters',
    short:'Short film',paint:'An artist draws a palette knife across the canvas.',enlarge:'Enlarge still',stills:['A beam of light on the pillow','In the kitchen','By the studio window','Choosing a brush','Working at the computer'],
    skip:'Skip to work',behind:'Recording a conversation at Teplica Studio with cameras and lights around the table.',first:'Matvei',last:'Busygin',job:'Live broadcast director',skills:'Camera operator | Video editor',
    works:'Work',about:'About me',contact:'Contact',location:'Belgrade, Serbia',selected:'Work',watch:'Watch the film',
    category:'Filter by category',all:'All',live:'Live broadcasts',camera:'Camera work',edit:'Editing',motion:'Motion graphics',film:'Film',learn:'Tutorials',
    introBio:'In video production since 2019.',
    studioName:'Teplica Studio, Saint Petersburg',studioBio:'Camera operator and live broadcast director, September 2024 to October 2026.',
    schoolName:'Film school, 2024',schoolBio:'Saint Petersburg State Institute of Film and Television. Degree in radio engineering, specialising in audiovisual technology.',
    hours:'hours on studio shoots and live broadcasts',tenure:'2 years',years:'at Teplica Studio',
    clients:'I’ve run live broadcasts for',channel:'My YouTube channel',
    experience:'Skills',director:'Broadcast director',operator:'Camera operator',editor:'Editor',
    cinemaLead:'Experience on student film sets',cinemaRoles:'I’ve worked as a director, director of photography, assistant director, gaffer, lighting technician, sound recordist and editor.',
    practice:{
      live:[
        ['Preparation','A vMix project built for each broadcast. Camera setup, graphics and titles.'],
        ['On air','Switching between shots, monitoring audio, recording and the outgoing feed.'],
        ['Remote guests','Bringing speakers in from other locations via Zoom and other video conferencing services.'],
        ['Equipment and software','vMix, OBS, Resolume Arena, Blackmagic ATEM switchers.']
      ],
      camera:[
        ['Formats','Podcasts, interviews, commercials and educational videos. Multi-camera shoots.'],
        ['On set','Set preparation, lighting, camera and audio setup.'],
        ['Camera experience','Blackmagic Pocket cinema camera, Sony FX and Alpha, Panasonic, Canon and Nikon cameras.'],
        ['Lighting experience','Aputure, Godox and Nanlite fixtures.'],
        ['Aerial experience','Filming with DJI and FPV drones.'],
        ['Audio experience','Lavalier, studio and shotgun microphones. Sennheiser, DJI and Hollyland wireless systems, Zoom recorders, Behringer and Yamaha mixing consoles.']
      ],
      edit:[
        ['Formats','Long-form YouTube videos, podcasts, interviews, vertical videos.\nClient work since 2019.'],
        ['Script','Editing to a finished script or building the story from the footage.'],
        ['Premiere Pro','Editing, colour correction, audio processing.'],
        ['After Effects','Infographics and animation from scratch, masks, rotoscoping, tracking, keying.'],
        ['Other tools','Photoshop, Audition, AI image and video generation.']
      ]
    },
    available:'Available for full-time roles and freelance projects.',
    share:'Copy link',copied:'Link copied',up:'Back to top',prev:'Previous project',next:'Next project',close:'Close',youtube:'Open on YouTube',play:'Watch'
  },
  sr: {
    language:'Jezik',filters:'Nazad na filtere',
    short:'Kratki film',paint:'Slikar povlači špahtlu po platnu.',enlarge:'Uvećaj kadar',stills:['Zrak svetlosti na jastuku','U kuhinji','Kraj prozora u ateljeu','Izbor četkice','Rad za računarom'],
    skip:'Pređi na radove',behind:'Snimanje razgovora u studiju Teplica. Oko stola su kamere i rasveta.',first:'Matvej',last:'Busigin',job:'Reditelj prenosa uživo',skills:'Snimatelj | Montažer',
    works:'Radovi',about:'O meni',contact:'Kontakt',location:'Beograd, Srbija',selected:'Radovi',watch:'Pogledaj film',
    category:'Filtriraj po kategoriji',all:'Sve',live:'Prenosi uživo',camera:'Snimanje',edit:'Montaža',motion:'Animirana grafika',film:'Film',learn:'Edukacija',
    introBio:'U video produkciji od 2019. godine.',
    studioName:'Teplica Studio, Sankt Peterburg',studioBio:'Snimatelj i reditelj prenosa uživo od septembra 2024. do oktobra 2026.',
    schoolName:'Filmski institut, 2024.',schoolBio:'Državni institut za film i televiziju u Sankt Peterburgu. Radiotehnika, usmerenje Audiovizuelna tehnika.',
    hours:'sati studijskih snimanja i prenosa uživo',tenure:'2 godine',years:'rada u studiju Teplica',
    clients:'Režirao sam prenose uživo za',channel:'Moj YouTube kanal',
    experience:'Veštine',director:'Reditelj prenosa',operator:'Snimatelj',editor:'Montažer',
    cinemaLead:'Iskustvo na studentskim snimanjima',cinemaRoles:'Radio sam kao reditelj, direktor fotografije, asistent režije, šef rasvete, rasvetljivač, snimatelj zvuka i montažer.',
    practice:{
      live:[
        ['Priprema','Izrada vMix projekta za svaki prenos. Povezivanje kamera, priprema grafike i potpisa.'],
        ['Prenos','Izbor kadrova, kontrola zvuka, snimanja i izlaznog signala.'],
        ['Gosti na daljinu','Uključivanje sagovornika sa drugih lokacija preko aplikacije Zoom i drugih servisa za video-konferencije.'],
        ['Oprema i softver','vMix, OBS, Resolume Arena, video-mikseri Blackmagic ATEM.']
      ],
      camera:[
        ['Formati','Podkasti, intervjui, reklame i obrazovni video-sadržaji. Snimanje sa više kamera.'],
        ['Na setu','Priprema prostora, postavljanje rasvete, podešavanje kamera i zvuka.'],
        ['Iskustvo s kamerama','Filmska kamera Blackmagic Pocket, kamere Sony FX i Alpha, Panasonic, Canon i Nikon.'],
        ['Iskustvo s rasvetom','Rasvetna oprema Aputure, Godox i Nanlite.'],
        ['Snimanje iz vazduha','Snimanje DJI i FPV dronovima.'],
        ['Iskustvo sa zvukom','Bubice, studijski i usmereni mikrofoni. Bežični sistemi Sennheiser, DJI i Hollyland, snimači Zoom, miksete Behringer i Yamaha.']
      ],
      edit:[
        ['Formati','Duži video-snimci za YouTube, podkasti, intervjui, vertikalni snimci.\nMontaža za klijente od 2019.'],
        ['Scenario','Montaža po gotovom scenariju ili oblikovanje priče od snimljenog materijala.'],
        ['Premiere Pro','Montaža, korekcija boja, obrada zvuka.'],
        ['After Effects','Infografike i animacije od početka, maske, rotoskopija, praćenje pokreta, keying.'],
        ['Drugi alati','Photoshop, Audition, generisanje slika i video-snimaka uz pomoć AI.']
      ]
    },
    available:'Otvoren sam za stalni posao i angažovanje na projektima.',
    share:'Kopiraj link',copied:'Link je kopiran',up:'Na vrh',prev:'Prethodni projekat',next:'Sledeći projekat',close:'Zatvori',youtube:'Otvori na YouTube-u',play:'Pogledaj'
  }
}
const savedKey='portfolio-language'
let language=(navigator.languages||[navigator.language]).map(tag=>tag.split('-')[0].toLowerCase())
  .find(code=>Object.hasOwn(copy,code))||'en'
try {
  const saved=localStorage.getItem(savedKey)
  if(Object.hasOwn(copy,saved))language=saved
} catch {}
// A language page always opens in its own language.
const pageLanguage=document.documentElement.dataset.lang
if(Object.hasOwn(copy,pageLanguage||''))language=pageLanguage
function setUrl(change){
  if(location.protocol==='file:')return
  const url=new URL(location.href)
  change(url)
  history.replaceState(null,'',url)
}
// Anonymous visit counter: no cookies, the server stores no addresses. ?nostats=1 excludes this browser.
const statsUrl=videoBase?videoBase+'event':''
const statsKey='portfolio-no-stats'
let statsOff=navigator.webdriver===true
try {
  const choice=new URL(location.href).searchParams.get('nostats')
  if(choice==='1')localStorage.setItem(statsKey,'1')
  if(choice==='0')localStorage.removeItem(statsKey)
  if(localStorage.getItem(statsKey))statsOff=true
  if(choice!==null){
    setUrl(url=>url.searchParams.delete('nostats'))
    alert(choice==='1'?'Визиты из этого браузера больше не учитываются.':'Визиты из этого браузера снова учитываются.')
  }
} catch {}
const visitId=[...crypto.getRandomValues(new Uint8Array(8))].map(n=>n.toString(16).padStart(2,'0')).join('')
function track(e,detail={}){
  if(!statsUrl||statsOff)return
  try{navigator.sendBeacon(statsUrl,JSON.stringify({v:visitId,e,...detail}))}catch{}
}
let t,category='all',index=0,player
const project=id=>projects.find(p=>p.id===id)
const film=project('film')
const categories=['all','live','camera','edit','motion','film','learn']
function urlFilter(){
  const key=new URL(location.href).searchParams.get('category')
  return categories.includes(key)?key:'all'
}
category=urlFilter()
window.addEventListener('popstate',()=>{
  if(category===urlFilter())return
  category=urlFilter()
  gallery()
})
const labels=p=>p.categories.map(k=>t[k]).join(' · ')
const pad=n=>String(n).padStart(2,'0')
function time(seconds) {
  const n=Math.floor(seconds)
  return (n>=3600?Math.floor(n/3600)+':':'')+pad(Math.floor(n/60)%60)+':'+pad(n%60)
}
for(const box of all('.social')) box.append($('#links').content.cloneNode(true))
for(const button of all('#lang button')){
  button.onclick=()=>{
    const unchanged=button.lang.startsWith(language)
    language=button.lang.slice(0,2)
    try { localStorage.setItem(savedKey,language) } catch {}
    if(!unchanged){render();track('lang',{k:language})}
    setUrl(url=>{url.pathname=new URL(language+'/',siteRoot).pathname})
  }
}
const mobile=matchMedia('(max-width:680px)')
const shots=[['film','film-title'],['studio','discussion'],['quiz','host'],['zanzibar','wake'],['band','stage-light']]
const mosaic=$('.feature')
function feature(step=0){
  stopPreview()
  index=(index+step+shots.length)%shots.length
  const group=mobile.matches?[shots[index]]:shots
  mosaic.replaceChildren(...group.map(([id,file])=>{
    const p=project(id),button=document.createElement('button')
    button.className='shot'
    button.setAttribute('aria-label',t.play+' · '+p.title[language])
    const img=new Image()
    img.draggable=false
    button.dataset.project=id
    img.width=1280
    img.height=720
    img.loading='lazy'
    img.src=asset('media/'+file+'.webp')
    img.alt=''
    const caption=document.createElement('span')
    caption.textContent=p.title[language]
    button.append(img,caption)
    bindPreview(button,mediaUrl('previews/hero'+id+'.mp4'))
    button.onclick=()=>{
      index=shots.findIndex(([key])=>key===id)
      openProject(p,button)
    }
    return button
  }))
  const current=project(shots[index][0])
  $('#position').textContent=pad(index+1)+' / '+pad(shots.length)
  $('#feature-title').textContent=current.title[language]
  $('#feature-title').onclick=e=>openProject(current,e.currentTarget)
  if(step&&!reducedMotion.matches)
    mosaic.firstElementChild.animate([{opacity:.6,transform:'translateX('+step*8+'px)'},{opacity:1,transform:'none'}],{duration:240,easing:'ease-out'})
}
mobile.onchange=()=>feature()
$('#prev').onclick=()=>feature(-1)
$('#next').onclick=()=>feature(1)
let startPoint
mosaic.ontouchstart=e=>{startPoint=e.touches.length===1?e.touches[0]:null}
mosaic.ontouchcancel=()=>{startPoint=null}
mosaic.ontouchend=e=>{
  if(!startPoint||!mobile.matches)return
  const dx=e.changedTouches[0].clientX-startPoint.clientX
  const dy=e.changedTouches[0].clientY-startPoint.clientY
  if(Math.abs(dx)>44 && Math.abs(dx)>Math.abs(dy)*1.5)feature(dx>0?-1:1)
  startPoint=null
}
$('#watch-film').onclick=$('#cinema-frame').onclick=e=>openProject(film,e.currentTarget)
const frames=['beam','kitchen','window','brush','night']
const arrangement=frames.map((_,i)=>i)
function filmGallery(){
  $('#film-title').textContent=film.title[language]
  $('#film-credit').textContent=t.short+'  /  '+film.year
  $('#film-story').textContent=film.description[language]
  $('#film-role').textContent=film.role[language]
  $('#film-author').textContent=t.first+' '+t.last
  $('.painting img').alt=t.paint
  const main=$('#cinema-frame img')
  const stills=$('.stills')
  const assign=(img,i)=>{
    img.alt=t.stills[arrangement[i]]
    img.src=asset('media/film-'+frames[arrangement[i]]+'.webp')
    if(i) img.parentElement.setAttribute('aria-label',t.enlarge+' · '+img.alt)
    else $('#cinema-frame').setAttribute('aria-label',t.watch+' · '+img.alt)
  }
  assign(main,0)
  for(const old of stills.children)reveal.unobserve(old)
  stills.replaceChildren(...arrangement.slice(1).map((_,j)=>{
    const i=j+1,b=document.createElement('button'),img=new Image()
    img.loading='lazy'
    img.width=1280
    img.height=720
    b.append(img)
    assign(img,i)
    b.onclick=()=>{
      const prev=arrangement[0]
      arrangement[0]=arrangement[i]
      arrangement[i]=prev
      assign(main,0)
      assign(img,i)
      if(!reducedMotion.matches)
        main.animate([{opacity:.55},{opacity:1}],{duration:320})
      if(main.getBoundingClientRect().top<0)main.scrollIntoView({block:'center'})
    }
    enter(b)
    return b
  }))
}

const tabs=all('.tabs [role=tab]')
const stackedTabs=matchMedia('(min-width:881px)')
function orientTabs(){
  $('.tabs').setAttribute('aria-orientation',stackedTabs.matches?'vertical':'horizontal')
}
orientTabs()
stackedTabs.addEventListener('change',orientTabs)
const panels=all('.panels [role=tabpanel]')
function selectExperience(active){
  tabs.forEach((tab,i)=>{
    tab.setAttribute('aria-selected',i===active)
    tab.tabIndex=i===active?0:-1
    panels[i].setAttribute('aria-hidden',i!==active)
  })
}
tabs.forEach((tab,i)=>{
  tab.onclick=()=>{selectExperience(i);track('tab',{k:tab.id.slice(4)})}
  tab.onkeydown=event=>{
    const n=tabs.length
    const arrows=stackedTabs.matches?{ArrowUp:-1,ArrowDown:1}:{ArrowLeft:-1,ArrowRight:1}
    const next=event.key in arrows?(i+n+arrows[event.key])%n:{Home:0,End:n-1}[event.key]
    if(next===undefined)return
    event.preventDefault()
    selectExperience(next)
    tabs[next].focus()
  }
})
selectExperience(0)

function renderClients(){
  const title=document.createElement('p')
  title.textContent=t.clients
  const list=document.createElement('ul')
  const names=language==='ru'
    ? ['Bnovo','Avito Tech','Яндекс Пэй','Газпром','Газпромбанк','Т-Банк']
    : ['Bnovo','Avito Tech','Yandex Pay','Gazprom','Gazprombank','T-Bank']
  names.forEach(name=>{
    const item=document.createElement('li')
    item.textContent=name
    list.append(item)
  })
  $('#clients').replaceChildren(title,list)
}

function renderExperience(){
  for(const [key,facts] of Object.entries(t.practice)){
    const list=document.createElement('dl')
    for(const [name,value] of facts){
      const row=document.createElement('div'),term=document.createElement('dt'),text=document.createElement('dd')
      term.textContent=name
      text.textContent=value
      row.append(term,text)
      list.append(row)
    }
    $('#exp-'+key).replaceChildren(list)
  }
}

function render(){
  t=copy[language]
  document.documentElement.lang=language==='sr'?'sr-Latn':language
  document.title=t.first+' '+t.last+' | '+t.job
  $('meta[name=description]').content=[t.job,t.skills,t.location].join('. ')
  all('[data-t]').forEach(el=>el.textContent=t[el.dataset.t])
  all('[data-label]').forEach(el=>el.setAttribute('aria-label',t[el.dataset.label]))
  all('#lang button').forEach(el=>el.setAttribute('aria-pressed',el.lang.startsWith(language)))
  $('#signature').textContent=t.first+' '+t.last
  $('[data-behind]').alt=t.behind
  renderClients()
  renderExperience()
  feature()
  $('#filters').replaceChildren(...categories.map(key=>{
    const el=document.createElement('button')
    el.textContent=t[key]
    el.dataset.key=key
    el.onclick=()=>{
      if(category===key)return
      category=key
      setUrl(url=>{
        if(key==='all')url.searchParams.delete('category')
        else url.searchParams.set('category',key)
        if(url.hash)url.hash='works'
      })
      track('filter',{k:key})
      gallery()
    }
    return el
  }))
  gallery()
  filmGallery()
}
// Only replay an entrance after scrolling above the element and coming down again.
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
const returnLink=$('.to-filters')
let previousY=scrollY,goingUp=false,scrollPeak=scrollY
window.addEventListener('scroll',()=>{
  if(scrollY===previousY)return
  goingUp=scrollY<previousY
  if(!goingUp)scrollPeak=scrollY
  if(mobile.matches){
    const show=scrollPeak-scrollY>60&&$('#grid').getBoundingClientRect().top < -innerHeight*.6
    returnLink.classList.toggle('visible',show)
  }
  previousY=scrollY
},{passive:true})
const reveal=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting,boundingClientRect} of entries){
    if(!isIntersecting){
      if(preview&&target.contains(preview.card))stopPreview()
      if(goingUp||boundingClientRect.bottom<=0)target.classList.remove('arrived')
    }else if(!goingUp||target.classList.contains('fresh')){
      target.classList.add('arrived')
    }
    target.classList.remove('fresh')
  }
})
function enter(el){
  el.classList.add('flow','fresh')
  reveal.observe(el)
}
// Limit look-ahead on the long grid independently of Chrome's network-based lazy threshold.
const covers=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
    if(!isIntersecting||!target.isConnected)continue
    const img=new Image()
    img.draggable=false
    img.alt=''
    img.decoding='async'
    const p=project(target.dataset.id)
    img.width=p.size[0]
    img.height=p.size[1]
    img.src=asset(p.poster)
    target.querySelector('.picture').prepend(img)
    covers.unobserve(target)
  }
},{rootMargin:'480px 0px'})
const mousePreview=matchMedia('(hover:hover) and (pointer:fine)')
const holdDelay=120, movementLimit=10
let preview,heldCard
function stopPreview(){
  if(!preview)return
  const {timer,video:v}=preview
  preview=null
  clearTimeout(timer)
  if(!v)return
  v.onplaying=v.onerror=null
  v.pause()
  v.remove()
  v.removeAttribute('src')
  v.load()
}
// A compatibility click can arrive after pointerup and lostpointercapture.
// A new press always starts clean, even if the browser never sent that click.
document.addEventListener('pointerdown',e=>{
  heldCard=null
  if(preview?.touch||e.pointerType==='touch')stopPreview()
},true)
function bindPreview(card,src){
  const box=card.querySelector('.picture')||card
  box.addEventListener('dragstart',e=>e.preventDefault())
  box.addEventListener('contextmenu',e=>e.preventDefault())
  card.onpointerenter=e=>{if(e.pointerType==='mouse')startPreview(card,box,src)}
  card.onpointerleave=e=>{
    if(e.pointerType==='mouse'&&preview?.card===card&&!preview.touch)stopPreview()
  }
  box.onpointerdown=e=>{
    if(e.pointerType==='touch'&&e.isPrimary)
      startPreview(card,box,src,{id:e.pointerId,x:e.clientX,y:e.clientY})
  }
  // Implicit capture keeps sending moves to the original target outside the image.
  box.onpointermove=e=>{
    const touch=preview?.touch
    if(!touch||touch.id!==e.pointerId)return
    const {clientX:x,clientY:y}=e
    const rect=box.getBoundingClientRect()
    if(Math.hypot(x-touch.x,y-touch.y)>movementLimit||
       x<rect.left||x>rect.right||y<rect.top||y>rect.bottom)stopPreview()
  }
  box.onpointerup=box.onpointercancel=box.onlostpointercapture=e=>{
    if(preview?.touch?.id===e.pointerId)stopPreview()
  }
  card.addEventListener('click',e=>{
    if(heldCard!==card||!e.detail)return
    heldCard=null
    e.preventDefault()
    e.stopImmediatePropagation()
  },true)
}
function startPreview(card,box,src,touch){
  if(dialog.open)return
  if(!touch&&!mousePreview.matches)return
  stopPreview()
  const session=preview={card,touch}
  session.timer=setTimeout(async()=>{
    if(preview!==session)return
    if(touch)heldCard=card
    if(!src||reducedMotion.matches||navigator.connection?.saveData)return stopPreview()
    try{
      // The held preview itself tests availability. A quick tap needs no preview request.
      const ok=touch||localPreviews||await window.portfolioVideoServerAvailable()
      if(preview!==session)return
      if(!ok||!card.isConnected||(!touch&&!card.matches(':hover')))return stopPreview()
      const v=session.video=document.createElement('video')
      v.defaultMuted=v.muted=true
      v.playsInline=true
      v.loop=!!touch
      v.disablePictureInPicture=true
      v.setAttribute('aria-hidden','true')
      v.onerror=()=>{if(preview===session)stopPreview()}
      v.onplaying=()=>{if(preview===session)v.classList.add('playing')}
      v.src=src
      box.append(v)
      await v.play()
    }catch{
      if(preview===session)stopPreview()
    }
  },touch?holdDelay:100)
}
mousePreview.addEventListener('change',()=>{if(!preview?.touch)stopPreview()})
reducedMotion.addEventListener('change',stopPreview)
window.addEventListener('scroll',()=>{if(preview?.touch)stopPreview()},{passive:true})
document.addEventListener('visibilitychange',stopPreview)
window.addEventListener('blur',stopPreview)
function card(p){
  const node=document.createElement('button')
  node.className='card'
  node.dataset.id=p.id
  node.innerHTML='<span class="picture"></span><span class="line"><strong></strong><small></small></span><span class="sub"></span>'
  covers.observe(node)
  node.querySelector('strong').textContent=p.title[language]
  node.querySelector('small').textContent=time(p.duration)
  node.querySelector('.sub').textContent=[labels(p),p.role?.[language],p.year].filter(Boolean).join('   /   ')
  node.onclick=()=>openProject(p,node)
  bindPreview(node,mediaUrl(p.preview))
  enter(node)
  return node
}
function gallery(){
  stopPreview()
  for(const node of $('#grid').children){
    reveal.unobserve(node)
    covers.unobserve(node)
  }
  returnLink.classList.remove('visible')
  all('#filters button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.key===category))
  const list=projects.filter(p=>category==='all'||p.categories.includes(category))
  $('#count').textContent='('+pad(list.length)+')'
  $('#grid').replaceChildren(...list.map(card))
}
const dialog=$('dialog')
let opener
function openProject(p,trigger){
  stopPreview()
  opener=trigger
  $('#meta').textContent=[labels(p),p.year].filter(Boolean).join('  /  ')
  $('#project-title').textContent=p.title[language]
  $('#role').textContent=p.role?.[language]||''
  $('#summary').textContent=p.description[language]
  player?.destroy()
  dialog.showModal()
  // Focus on the close button would turn the first Space into closing the project.
  dialog.focus()
  dialog.scrollTop=0
  player=createPlayer(p,language,time)
  setUrl(url=>url.searchParams.set('work',p.id))
  const share=$('#share'),label=share.querySelector('span')
  share.classList.remove('done')
  label.textContent=t.share
  share.onclick=async()=>{
    const url=new URL(language+'/',siteRoot)
    url.searchParams.set('work',p.id)
    try{await navigator.clipboard.writeText(url.href)}catch{return}
    share.classList.add('done')
    label.textContent=t.copied
    track('link',{k:'share',id:p.id})
  }
  track('open',{id:p.id})
}
$('#dismiss').onclick=()=>dialog.close()
document.addEventListener('keydown',e=>{
  if(!dialog.open||e.key!==' '||e.ctrlKey||e.altKey||e.metaKey||e.target.closest?.('button,a,select'))return
  e.preventDefault()
  if(!e.repeat)$('#player .toggle')?.click()
})
dialog.onclick=e=>{
  if(e.target!==dialog)return
  const b=dialog.getBoundingClientRect()
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()
}
dialog.onclose=()=>{
  if(dialog.open)return
  player?.destroy()
  player=null
  setUrl(url=>url.searchParams.delete('work'))
  // A rotation can replace the slide while the native dialog holds focus.
  if(opener?.matches('.shot,#feature-title')&&(!opener.isConnected||!opener.getClientRects().length))
    opener=$('.shot[data-project="'+shots[index][0]+'"]')||$('.shot')
  if(opener?.isConnected&&opener!==document.activeElement)opener.focus({preventScroll:true})
  opener=null
}
render()
// Only now does native lazy loading see the full height of the gallery.
for(const img of all('img[data-src]'))img.src=asset(img.dataset.src)
for(const el of all('.intro,.feature,.section-top,.film-heading,#cinema-frame,.painting,.about-copy,.contact-line'))
  enter(el)

let visibleFrom=document.hidden?0:performance.now(),visibleTime=0
{
  const query=new URL(location.href).searchParams
  let ref=''
  try{ref=new URL(document.referrer).hostname}catch{}
  let tz=''
  try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch{}
  track('visit',{lang:language,ref:ref===location.hostname?'':ref,src:query.get('utm_source')||query.get('from')||'',tz})
}
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden){visibleFrom=performance.now();return}
  visibleTime+=performance.now()-visibleFrom
  player?.report()
  track('time',{s:Math.round(visibleTime/1000)})
})
const linkName=a=>a.id==='youtube'?'video':a.classList.contains('channel')?'channel':
  {'t.me':'telegram','youtube.com':'youtube','www.instagram.com':'instagram'}[a.hostname]
document.addEventListener('click',e=>{
  const a=e.target.closest?.('a[target=_blank]'),k=a&&linkName(a)
  if(k)track('link',{k})
})
const sections=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
    if(!isIntersecting)continue
    sections.unobserve(target)
    track('section',{k:target.id})
  }
},{rootMargin:'0px 0px -35%'})
for(const el of all('#about,#works,#cinema,#contact'))sections.observe(el)
// ?work=ID opens a single project straight away.
const linked=project(new URL(location.href).searchParams.get('work'))
if(linked)openProject(linked,$('.card[data-id="'+linked.id+'"]'))
