const $ = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const projects = JSON.parse($('#data').textContent)
// Public hybrid builds inject a video origin. Local builds keep their existing paths.
const videoBase = typeof window.PORTFOLIO_VIDEO_BASE === 'string'
  ? (window.PORTFOLIO_VIDEO_BASE.trim() ? window.PORTFOLIO_VIDEO_BASE.trim().replace(/\/?$/, '/') : '') : null
const localPreviews=videoBase===null||window.PORTFOLIO_PAGES_PREVIEWS===true
const mediaUrl = path => localPreviews ? path : videoBase ? videoBase + path : ''
const copy = {
  ru: {
    language:'Язык',filters:'К фильтрам',
    short:'Короткометражный фильм',paint:'Рука художника ведёт мастихином по холсту.',enlarge:'Увеличить кадр',stills:['Луч света на подушке','На кухне','У окна мастерской','Выбор кисти','Работа за компьютером'],
    skip:'К работам',behind:'Запись беседы в Teplica Studio. Вокруг стола стоят камеры и студийный свет.',first:'Матвей',last:'Бусыгин',job:'Режиссёр прямых трансляций',skills:'Видеооператор | монтажёр',
    works:'Работы',about:'Обо мне',contact:'Контакты',location:'Белград, Сербия',selected:'Работы',watch:'Смотреть фильм',filmName:'Гибернация',
    category:'Фильтр по категориям',all:'Все',live:'Трансляции',camera:'Съёмка',edit:'Монтаж',motion:'Моушн',film:'Кино',learn:'Обучение',
    introBio:'В видеопроизводстве с 2019 года.',
    bio:'В 2024 году окончил Санкт-Петербургский государственный институт кино и телевидения. Изучал радиотехнику по профилю «Аудиовизуальная техника».',
    studioBio:'С сентября 2024 по октябрь 2026 года работал оператором и режиссёром прямых трансляций в петербургской видеостудии Teplica.',
    currentBio:'Сейчас живу в Белграде. Рассматриваю постоянную и проектную работу.',
    hours:'часов студийных съёмок и прямых эфиров',tenure:'2 года',years:'работы в Teplica Studio',
    experience:'Мой опыт',broadcasts:'Прямые трансляции',
    practice:{
      live:[
        {brands:'В студии Teplica я проводил эфиры для этих компаний'},
        'Под каждый эфир сам собираю проект в vMix. Подключаю камеры и удалённых спикеров, настраиваю графику и титры. В эфире переключаю планы, слежу за звуком, записью и выдачей сигнала.',
        'Работал с Blackmagic ATEM и Zoom. Использую NDI, SRT и RTMP. С OBS Studio и Resolume знаком на базовом уровне.',
        ['На своём ', 'YouTube-канале', ' записываю уроки по vMix.']
      ],
      camera:[
        'Снимаю подкасты, интервью, рекламные и образовательные ролики.',
        'Могу сам подготовить площадку, выставить свет, настроить камеры и звук.',
        'В институте работал над студенческими фильмами. Был оператором-постановщиком, ассистентом режиссёра, гафером, осветителем и звукорежиссёром.',
        ['В 2023 году снял свою первую короткометражку ', '«Гибернация»', '. Сам её режиссировал и монтировал.']
      ],
      edit:[
        'Монтирую на заказ с 2019 года. Чаще всего работаю с длинными роликами для YouTube.',
        'Ещё монтирую подкасты, интервью и вертикальные видео. Работаю по сценарию или сам собираю историю из отснятого материала.',
        'В Premiere Pro монтирую, правлю цвет и обрабатываю звук. В After Effects делаю с нуля инфографику и анимацию. Работаю с масками, ротоскопингом, трекингом и кеингом.',
        'Если нужно, использую Photoshop и Audition. С помощью AI генерирую изображения и видео.'
      ]
    },
    available:'Открыт к постоянной работе и отдельным проектам.',
    up:'Наверх',prev:'Предыдущий проект',next:'Следующий проект',close:'Закрыть',full:'Полное видео',play:'Смотреть'
  },
  en: {
    language:'Language',filters:'Back to filters',
    short:'Short film',paint:'An artist draws a palette knife across the canvas.',enlarge:'Enlarge still',stills:['A beam of light on the pillow','In the kitchen','By the studio window','Choosing a brush','Working at the computer'],
    skip:'Skip to work',behind:'Recording a conversation at Teplica Studio with cameras and lights around the table.',first:'Matvei',last:'Busygin',job:'Live broadcast director',skills:'Camera operator | Video editor',
    works:'Work',about:'About me',contact:'Contact',location:'Belgrade, Serbia',selected:'Work',watch:'Watch the film',filmName:'Hibernation',
    category:'Filter by category',all:'All',live:'Live broadcasts',camera:'Camera work',edit:'Editing',motion:'Motion graphics',film:'Film',learn:'Tutorials',
    introBio:'I’ve worked in video production since 2019.',
    bio:'In 2024, I graduated from the Saint Petersburg State Institute of Film and Television with a degree in radio engineering, specialising in audiovisual technology.',
    studioBio:'From September 2024 to October 2026, I worked as a camera operator and live broadcast director at Teplica Studio in Saint Petersburg.',
    currentBio:'I’m now based in Belgrade and open to full-time roles and freelance projects.',
    hours:'hours on studio shoots and live broadcasts',tenure:'2 years',years:'at Teplica Studio',
    experience:'My experience',broadcasts:'Live broadcasts',
    practice:{
      live:[
        {brands:'At Teplica Studio, I ran live broadcasts for these companies'},
        'I build a vMix project for each broadcast, connect the cameras and remote guests, and set up graphics and titles. Once we’re live, I switch between shots and monitor the audio, recording and outgoing feed.',
        'I’ve worked with Blackmagic ATEM switchers and Zoom. I use NDI, SRT and RTMP and have basic experience with OBS Studio and Resolume.',
        ['I share vMix tutorials on my ', 'YouTube channel', '.']
      ],
      camera:[
        'I shoot podcasts, interviews, commercials and educational videos.',
        'I can set up a shoot on my own, from preparing the space and lighting the set to configuring the cameras and audio.',
        'At film school, I worked on student films as a director of photography, assistant director, gaffer, lighting technician and sound recordist.',
        ['In 2023, I made my first short film, ', 'Hibernation', '. I directed and edited it myself.']
      ],
      edit:[
        'I’ve been editing video for clients since 2019. Most of my work is long-form YouTube content.',
        'I also edit podcasts, interviews and vertical videos. Sometimes I follow a script. Other times I build the story from the footage.',
        'I edit in Premiere Pro, where I also correct colour and process audio. In After Effects, I create infographics and animations from scratch. I work with masks, rotoscoping, tracking and keying.',
        'When needed, I use Photoshop and Audition, as well as AI to generate images and video.'
      ]
    },
    available:'Available for full-time roles and freelance projects.',
    up:'Back to top',prev:'Previous project',next:'Next project',close:'Close',full:'Full video',play:'Watch'
  },
  sr: {
    language:'Jezik',filters:'Nazad na filtere',
    short:'Kratki film',paint:'Slikar povlači špahtlu po platnu.',enlarge:'Uvećaj kadar',stills:['Zrak svetlosti na jastuku','U kuhinji','Kraj prozora u ateljeu','Izbor četkice','Rad za računarom'],
    skip:'Pređi na radove',behind:'Snimanje razgovora u studiju Teplica. Oko stola su kamere i rasveta.',first:'Matvej',last:'Busigin',job:'Reditelj prenosa uživo',skills:'Snimatelj | Montažer',
    works:'Radovi',about:'O meni',contact:'Kontakt',location:'Beograd, Srbija',selected:'Radovi',watch:'Pogledaj film',filmName:'Hibernacija',
    category:'Filtriraj po kategoriji',all:'Sve',live:'Prenosi uživo',camera:'Snimanje',edit:'Montaža',motion:'Animirana grafika',film:'Film',learn:'Edukacija',
    introBio:'Video produkcijom se bavim od 2019. godine.',
    bio:'Diplomirao sam 2024. na Državnom institutu za film i televiziju u Sankt Peterburgu, na smeru Radiotehnika, usmerenje Audiovizuelna tehnika.',
    studioBio:'Od septembra 2024. do oktobra 2026. radio sam kao snimatelj i reditelj prenosa uživo u studiju Teplica u Sankt Peterburgu.',
    currentBio:'Sada živim u Beogradu. Otvoren sam za stalni posao i rad na projektima.',
    hours:'sati studijskih snimanja i prenosa uživo',tenure:'2 godine',years:'rada u studiju Teplica',
    experience:'Moje iskustvo',broadcasts:'Prenosi uživo',
    practice:{
      live:[
        {brands:'U studiju Teplica realizovao sam prenose uživo za ove kompanije'},
        'Za svaki prenos samostalno pripremam projekat u programu vMix. Povezujem kamere, uključujem sagovornike na daljinu i pripremam grafiku i potpise. Tokom prenosa biram kadrove, pratim zvuk, snimanje i izlazni signal.',
        'Radio sam sa video-mikserima Blackmagic ATEM i aplikacijom Zoom. Koristim NDI, SRT i RTMP. Poznajem osnove rada u programima OBS Studio i Resolume.',
        ['Na svom ', 'YouTube kanalu', ' objavljujem lekcije o radu u programu vMix.']
      ],
      camera:[
        'Snimam podkaste, intervjue, reklame i obrazovne video-sadržaje.',
        'Mogu sam da pripremim sve za snimanje. Postavljam rasvetu, podešavam kamere i vodim računa o snimanju zvuka.',
        'Tokom studija radio sam na studentskim filmovima kao direktor fotografije, asistent režije, šef rasvete, rasvetljivač i snimatelj zvuka.',
        ['Godine 2023. snimio sam svoj prvi kratki film ', '„Hibernacija“', '. Film sam režirao i montirao.']
      ],
      edit:[
        'Od 2019. montiram video-sadržaje za klijente. Najviše iskustva imam u montaži dužih videa za YouTube.',
        'Montiram i podkaste, intervjue i vertikalne video-snimke. Nekad radim po gotovom scenariju, a nekad sam oblikujem priču od snimljenog materijala.',
        'U programu Premiere Pro montiram, korigujem boje i obrađujem zvuk. U programu After Effects od početka pravim infografike i animacije. Radim sa maskama i koristim rotoskopiju, praćenje pokreta i keying.',
        'Po potrebi koristim Photoshop i Audition, a uz pomoć AI generišem slike i video-snimke.'
      ]
    },
    available:'Otvoren sam za stalni posao i angažovanje na projektima.',
    up:'Na vrh',prev:'Prethodni projekat',next:'Sledeći projekat',close:'Zatvori',full:'Ceo video',play:'Pogledaj'
  }
}
const savedKey='portfolio-language'
let language=(navigator.languages||[navigator.language]).map(tag=>tag.split('-')[0].toLowerCase())
  .find(code=>Object.hasOwn(copy,code))||'ru'
try {
  const saved=localStorage.getItem(savedKey)
  if(Object.hasOwn(copy,saved))language=saved
} catch {}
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
const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>'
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
    if(!unchanged)render()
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
    if(id==='film')img.fetchPriority='high'
    img.src='media/'+file+'.webp'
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
    img.src='media/film-'+frames[arrangement[i]]+'.webp'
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
  tab.onclick=()=>selectExperience(i)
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

function broadcastBrands(caption){
  const figure=document.createElement('figure')
  figure.className='broadcast-brands'
  const title=document.createElement('figcaption')
  title.textContent=caption
  const list=document.createElement('ul')
  const names=language==='ru'
    ? ['Bnovo','Avito Tech','Яндекс Пэй','Газпром','Газпромбанк','Т-Банк']
    : ['Bnovo','Avito Tech','Yandex Pay','Gazprom','Gazprombank','T-Bank']
  names.forEach(name=>{
    const item=document.createElement('li')
    item.textContent=name
    list.append(item)
  })
  figure.append(title,list)
  return figure
}

function renderExperience(){
  for(const [key,paragraphs] of Object.entries(t.practice)){
    $('#exp-'+key).replaceChildren(...paragraphs.map(text=>{
      if(text.brands)return broadcastBrands(text.brands)
      const p=document.createElement('p')
      if(Array.isArray(text)){
        const [before,label,after]=text
        const link=document.createElement('a')
        link.textContent=label
        if(key==='live'){
          link.href='https://www.youtube.com/@bus_mat'
          link.target='_blank'
          link.rel='noopener noreferrer'
        }else link.href='#cinema'
        p.append(before,link,after)
      }else p.textContent=text
      return p
    }))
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
  renderExperience()
  feature()
  $('#filters').replaceChildren(...categories.map(key=>{
    const el=document.createElement('button')
    el.textContent=t[key]
    el.dataset.key=key
    el.onclick=()=>{
      if(category===key)return
      category=key
      const url=new URL(location.href)
      if(key==='all')url.searchParams.delete('category')
      else url.searchParams.set('category',key)
      if(url.hash)url.hash='works'
      if(location.protocol!=='file:')history.replaceState(null,'',url)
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
    img.src=p.poster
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
  node.innerHTML='<span class="picture"><span class="circle">'+icon('play')+'</span></span><span class="line"><strong></strong><small></small></span><span class="sub"></span>'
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
  dialog.scrollTop=0
  player=createPlayer(p,language,time)
}
$('#dismiss').onclick=()=>dialog.close()
dialog.onclick=e=>{
  if(e.target!==dialog)return
  const b=dialog.getBoundingClientRect()
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()
}
dialog.onclose=()=>{
  if(dialog.open)return
  player?.destroy()
  player=null
  // A rotation can replace the slide while the native dialog holds focus.
  if(opener?.matches('.shot,#feature-title')&&(!opener.isConnected||!opener.getClientRects().length))
    opener=$('.shot[data-project="'+shots[index][0]+'"]')||$('.shot')
  if(opener?.isConnected&&opener!==document.activeElement)opener.focus({preventScroll:true})
  opener=null
}
render()
// Only now does native lazy loading see the full height of the gallery.
for(const img of all('img[data-src]'))img.src=img.dataset.src
for(const el of all('.intro,.feature,.section-top,.film-heading,#cinema-frame,.painting,.about-copy,.contact-line'))
  enter(el)
