// Language pages live one level deeper, and the address changes without a reload.
const siteRoot=new URL(document.documentElement.dataset.root||'./',document.baseURI)
const asset=path=>path?new URL(path,siteRoot).href:''
// Health is only a hint for remote hover previews. Playback tests the actual MP4.
const hybridBase=typeof window.PORTFOLIO_VIDEO_BASE==='string'
  ? (window.PORTFOLIO_VIDEO_BASE.trim()?window.PORTFOLIO_VIDEO_BASE.trim().replace(/\/?$/,'/'):'') : null
let healthValue=false,healthAt=0,healthPending=null
function videoServerAvailable(){
  if(hybridBase===null)return Promise.resolve(true)
  if(!hybridBase)return Promise.resolve(false)
  if(Date.now()-healthAt<15000)return Promise.resolve(healthValue)
  if(healthPending)return healthPending
  const controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),3500)
  healthPending=fetch(hybridBase+'health',{mode:'cors',cache:'no-store',credentials:'omit',signal:controller.signal})
    .then(async r=>r.ok&&await r.text()==='ok').catch(()=>false).then(ok=>{
      clearTimeout(timer)
      healthValue=ok;healthAt=Date.now();healthPending=null;return ok
    })
  return healthPending
}
window.portfolioVideoServerAvailable=videoServerAvailable
const videoServerPath=path=>hybridBase===null?asset(path):hybridBase?hybridBase+path:''
let apiReady
function loadIFrameAPI(){
  if(window.YT?.Player) return Promise.resolve(window.YT)
  if(!apiReady) apiReady=new Promise((resolve,reject)=>{
    let script=document.querySelector('script[data-portfolio-youtube]')
    let settled=false
    const previous=window.onYouTubeIframeAPIReady
    const finish=(error)=>{
      if(settled)return
      settled=true
      clearTimeout(timer)
      if(window.onYouTubeIframeAPIReady===ready)window.onYouTubeIframeAPIReady=previous||null
      if(error){apiReady=null;script?.remove();reject(error)}
      else resolve(window.YT)
    }
    const ready=()=>{try{previous?.()}finally{finish(window.YT?.Player?null:new Error('YouTube API unavailable'))}}
    const timer=setTimeout(()=>finish(new Error('YouTube API timeout')),12000)
    window.onYouTubeIframeAPIReady=ready
    if(!script){
      script=document.createElement('script')
      script.dataset.portfolioYoutube=''
      script.src='https://www.youtube.com/iframe_api'
      script.onerror=()=>finish(new Error('YouTube API network error'))
      document.head.append(script)
    }
  })
  return apiReady
}
function createPlayer(project,lang,format){
  const [play,pause,sound,volume,seek,full,speed,exit,moments,retryLabel,waitingMedia,network]={
    ru:['Смотреть','Пауза','Звук','Громкость','Перемотка','Во весь экран','Скорость','Выйти из полноэкранного режима','Моменты','Повторить загрузку','Загрузка записи…','Не удалось загрузить видео. Попробуйте открыть его на YouTube.'],
    en:['Play','Pause','Sound','Volume','Seek','Fullscreen','Speed','Exit fullscreen','Highlights','Retry loading','Loading recording…','Could not load the video. Try opening it on YouTube.'],
    sr:['Pusti','Pauza','Zvuk','Jačina zvuka','Premotavanje','Ceo ekran','Brzina','Izađi iz celog ekrana','Izdvojeni trenuci','Pokušaj ponovo','Učitavanje snimka…','Video nije moguće učitati. Pokušajte da ga otvorite na YouTube-u.']
  }[lang]
  const unavailable={ru:'Видео временно недоступно. Попробуйте позже.',en:'Video temporarily unavailable. Please try again later.',sr:'Video trenutno nije dostupan. Pokušajte kasnije.'}[lang]
  // Short works are stored next to the page and do not depend on the video server.
  const source=project.hosted?asset(project.video):videoServerPath(project.video)
  const root=document.getElementById('player')
  const elem=q=>root.querySelector(q)
  const byId=id=>document.getElementById(id)
  const {youtube,clips}=project
  const [privacyText,privacyNote]={
    ru:['Фрагмент скрыт в целях конфиденциальности','В целях конфиденциальности отдельные фрагменты изображения скрыты, а звук местами отключён.'],
    en:['This section is hidden for privacy.','For privacy, parts of the picture are obscured and the audio is muted in some sections.'],
    sr:['Ovaj deo snimka je sakriven radi zaštite privatnosti.','Radi zaštite privatnosti, delovi slike su sakriveni, a zvuk je povremeno isključen.']
  }[lang]
  const intervals=[]
  if(project.id==='master'&&project.privacy){
    const {image,audio}=project.privacy
    for(const [start,end] of [...image,...audio].sort((a,b)=>a[0]-b[0])){
      const previous=intervals.at(-1)
      if(previous&&start<=previous[1])previous[1]=Math.max(previous[1],end)
      else intervals.push([start,end])
    }
  }
  const paths={
    play:'M7 4v16l13-8Z',pause:'M7 4h3v16H7zm7 0h3v16h-3z',
    exit:'M4 10h6V4m4 0v6h6m0 4h-6v6m-4 0v-6H4',
    full:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
    volume:'M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6M19 6q6 6 0 12',
    muted:'M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5'
  }
  const glyph=id=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(['play','pause'].includes(id)?'currentColor':'none')+'"><path d="'+paths[id]+'"/></svg>'
  root.innerHTML=`<div class="stage">
    <div class="screen"></div>
    <div class="notice" hidden></div>
    <div class="transport">
      <div class="rail">
        <div class="track" aria-hidden="true"><div class="buffer"></div><div class="played"></div></div>
        <div class="marks" role="group" aria-label="${moments}"></div>
        <div class="playhead" aria-hidden="true"></div>
        <input type="range" class="seek" aria-label="${seek}" min="0" value="0" step="any">
        <div class="hint" hidden aria-hidden="true"><div><time></time></div><strong></strong><span></span></div>
      </div>
      <div class="keys">
        <button class="toggle" aria-label="${play}"></button>
        <span class="clock"><time></time><span></span></span>
        <button class="mute" aria-label="${sound}"></button>
        <input type="range" class="volume" aria-label="${volume}" min="0" max="1" step="0.01" value="1">
        <div class="speed"><select class="rate" aria-label="${speed}">${[.5,.75,1,1.25,1.5,2].map(x=>'<option '+(x===1?'selected':'')+' value="'+x+'">'+x+'×</option>').join('')}</select><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></div>
        <button class="expand" aria-label="${full}">${glyph('full')}</button>
      </div>
    </div></div>
    <div class="status" role="status" aria-live="polite" hidden></div>
    <button class="retry" type="button" hidden>${retryLabel}</button>`
  const screen=elem('.screen'),slider=elem('.seek'),marks=elem('.marks'),hint=elem('.hint'),toggle=elem('.toggle')
  const chapterBox=byId('chapters'),external=byId('external'),youtubeLink=byId('youtube')
  const stage=elem('.stage'),rail=elem('.rail'),buffer=elem('.buffer'),clock=elem('.clock')
  const levelControl=elem('.volume')
  const sprite=new Image()
  sprite.fetchPriority='low'
  sprite.src=asset(project.sprite)
  let frame,idleTimer
  let duration=project.duration,video,remote,ready=false,online=false,drag=false,disposed=false
  let requestedTime=null,requestedPlay=false
  // Reviewed pairs only. A new upload needs its own edit check.
  const matched={
    film:'zeqKAOwgReY',studio:'ZLqd3ZUSUKI',gis:'Rl1ayPoQsvA',
    podcast:'C5zBSqJ8NNY',vmix:'y2lIBZ5vmOo',making:'43rLIFw77YI'
  }[project.id]===youtube
  let aligned=true
  let version=0,last=0,lastMarker,hideTimer,watch,loadTimer,poll,volumeBeforeMute=1,desiredMuted=false
  const clamp=n=>Math.max(0,Math.min(duration,n))
  const label=(button,value)=>{button.title=value;button.setAttribute('aria-label',value)}
  function status(msg='',loading=false){
    elem('.status').textContent=msg
    elem('.status').hidden=!msg
    if(loading)elem('.status').dataset.loading='true'
    else delete elem('.status').dataset.loading
  }
  function now(){
    if(video)return (video.readyState||video.currentTime)?video.currentTime:last
    return ready?remote.getCurrentTime()||requestedTime||0:last
  }
  function wake(){
    clearTimeout(idleTimer)
    stage.classList.remove('idle')
    if(video&&!video.paused){
      idleTimer=setTimeout(()=>{
        if(video&&!drag&&!video.paused&&!video.seeking)stage.classList.add('idle')
      },2600)
    }
  }
  stage.onpointermove=stage.onpointerdown=stage.onfocusin=stage.onfocusout=wake
  function buffered(){
    if(!video||!duration)return
    // A seek can also fetch isolated ranges far ahead of the playhead.
    const ranges=video.buffered,t=video.currentTime
    for(let i=0;i<ranges.length;i++){
      if(ranges.start(i)>t)break
      const end=clamp(ranges.end(i))
      if(end<=t)continue
      const part=buffer.firstElementChild||document.createElement('i')
      part.style.left='var(--played)'
      part.style.right=100*(duration-end)/duration+'%'
      if(!part.parentNode)buffer.append(part)
      return
    }
    if(buffer.firstElementChild)buffer.replaceChildren()
  }
  // The media clock is the only source of progress. Never extrapolate during buffering.
  function position(){
    const t=clamp(now())
    last=t
    slider.value=t
    if(project.introEnd&&video)elem('.skip').hidden=t>=project.introEnd||!screen.classList.contains('started')
    if(intervals.length)badge.hidden=!intervals.some(([a,b])=>t>=a&&t<b)
    const current=format(t),total=' / '+format(duration)
    if(clock.textContent!==current+total){
      clock.firstElementChild.textContent=current
      clock.lastElementChild.textContent=total
      slider.setAttribute('aria-valuetext',current+total)
    }
    rail.style.setProperty('--played',100*t/duration+'%')
    const active=aligned?clips.findIndex(m=>t>=m.start&&t<m.end):-1
    entries.forEach((entry,i)=>{
      const {mark,row,m,fill}=entry
      const amount=Math.max(0,Math.min(1,(t-m.start)/(m.end-m.start)))
      if(entry.amount!==amount){
        fill.style.transform='scaleX('+amount+')'
        entry.amount=amount
      }
      if(active!==lastMarker){
        mark.setAttribute('aria-pressed',i===active)
        row.setAttribute('aria-pressed',i===active)
      }
    })
    lastMarker=active
  }
  function follow(){
    if(!video||video.paused||video.ended||disposed)return
    position()
    frame=requestAnimationFrame(follow)
  }
  function update(){
    if(disposed)return
    const total=video?.duration||(ready&&remote.getDuration())
    if(ready&&total>0&&aligned&&Math.abs(total-project.duration)>1){
      setAligned(false)
      if(requestedTime>0){requestedTime=null;remote.seekTo(0,true)}
    }
    if(total>0&&Number.isFinite(total)&&total!==duration){duration=total;layout()}
    position()
    buffered()
    const paused=video ? video.paused||video.ended : !ready||remote.getPlayerState()!==1
    if(toggle.title!==(paused?play:pause)){
      label(toggle,paused?play:pause)
      toggle.innerHTML=glyph(paused?'play':'pause')
    }
    const level=video?video.volume:ready?remote.getVolume()/100:volumeBeforeMute
    const muted=(video?video.muted:ready?remote.isMuted():desiredMuted)||!level
    const mute=elem('.mute')
    if(mute.dataset.state!==String(muted)){
      mute.dataset.state=muted
      mute.innerHTML=glyph(muted?'muted':'volume')
      mute.setAttribute('aria-pressed',muted)
    }
    if(!muted&&level>0)volumeBeforeMute=level
    desiredMuted=muted
    levelControl.value=muted?0:level
    levelControl.style.setProperty('--level',(muted?0:level*100)+'%')
  }
  function to(t,run=false){
    t=clamp(t)
    if(video){
      last=t
      wake()
      video.currentTime=t
      if(run)playLocal()
    }else if(ready){
      requestedTime=t
      remote.seekTo(t,true)
      if(run||remote.getPlayerState()===1)watchRemote()
      if(run)remote.playVideo()
    }
    update()
  }
  function playLocal(){
    const current=video
    requestedPlay=true
    current.play().catch(e=>{
      if(current!==video||e.name==='AbortError')return
      if(e.name==='NotAllowedError'){
        requestedPlay=false
        screen.classList.remove('started')
      }else localError()
    })
  }
  function preview(px,t,m){
    clearTimeout(hideTimer)
    hint.classList.remove('privacy-hint')
    const image=hint.firstElementChild
    // For sparse contact sheets a dedicated chapter still may be the closest sample.
    const cell=Math.min(project.tiles-1,Math.floor(t/duration*project.tiles))
    const rows=project.tiles/10
    const still=m&&(!sprite.naturalWidth||Math.abs(t-m.previewTime)<Math.abs(t-(cell+.5)*duration/project.tiles))
    image.style.backgroundImage='url("'+(still?asset(m.preview):sprite.src)+'")'
    image.style.backgroundSize=still?'contain':'1000% '+rows*100+'%'
    image.style.backgroundPosition=still?'center':(cell%10)*100/9+'% '+Math.floor(cell/10)*100/(rows-1)+'%'
    image.firstElementChild.textContent=format(t)
    hint.querySelector('strong').textContent=m?m.title[lang]:''
    hint.lastElementChild.textContent=m?format(m.start)+' – '+format(m.end):''
    showHint(px)
  }
  function showHint(px){
    hint.hidden=false
    const left=Math.max(0,Math.min(rail.clientWidth-hint.offsetWidth,px-hint.offsetWidth/2))
    hint.style.setProperty('--offset',left+'px')
    hint.style.setProperty('--anchor',px-left+'px')
  }
  function hide(){
    hint.hidden=true
    clearTimeout(hideTimer)
    for(const {mark} of entries)mark.classList.remove('target')
  }
  function revealScreen(){
    const dialog=root.closest('dialog')
    if(screen.getBoundingClientRect().top<dialog.getBoundingClientRect().top+40)
      dialog.scrollTop=0
  }
  function setAligned(value){
    aligned=value
    chapterBox.hidden=marks.hidden=!value||!clips.length
  }
  chapterBox.replaceChildren()
  const badge=elem('.notice')
  const stars=intervals.map(([start])=>{
    const star=document.createElement('button')
    star.type='button'
    star.className='privacy-star'
    star.textContent='*'
    star.setAttribute('aria-label',format(start)+' '+privacyText)
    const show=()=>{
      clearTimeout(hideTimer)
      hint.classList.add('privacy-hint')
      hint.querySelector('strong').textContent=privacyText
      showHint(star.offsetLeft)
    }
    star.onpointerenter=e=>{if(e.pointerType!=='touch')show()}
    star.onpointerleave=e=>{if(e.pointerType!=='touch')hide()}
    star.onfocus=show
    star.onblur=hide
    star.onclick=()=>{show();hideTimer=setTimeout(hide,3200)}
    return star
  })
  if(stars.length){
    badge.textContent=privacyText
    const row=document.createElement('div')
    row.className='privacy-stars'
    row.append(...stars)
    elem('.rail').before(row)
    const note=document.createElement('p')
    note.className='privacy-note'
    note.textContent='* '+privacyNote
    root.append(note)
  }
  const heading=document.createElement('h3')
  heading.textContent=moments
  if(clips.length)chapterBox.append(heading)
  const entries=clips.map(m=>{
    const mark=document.createElement('button')
    const row=document.createElement('button')
    const time=format(m.start)+' – '+format(m.end)
    mark.className='mark'
    mark.setAttribute('aria-label',time+' '+m.title[lang])
    mark.innerHTML='<i></i>'
    row.className='chapter'
    row.innerHTML='<img alt="" width="384" height="216" src="'+asset(m.preview)+'"><span class="timing"></span><span class="chapter-text"><strong></strong></span>'
    row.children[1].textContent=time
    row.querySelector('strong').textContent=m.title[lang]
    if(m.description?.[lang]){
      const note=document.createElement('small')
      note.textContent=m.description[lang]
      row.querySelector('.chapter-text').append(note)
    }
    const show=()=>preview(m.start/duration*marks.clientWidth,m.start,m)
    mark.onfocus=show
    mark.onblur=hide
    mark.onclick=row.onclick=e=>{
      to(m.start,true)
      if(e.currentTarget===mark){show();hideTimer=setTimeout(hide,2800)}
      else {hide();revealScreen()}
    }
    marks.append(mark)
    chapterBox.append(row)
    return {mark,row,m,fill:mark.firstElementChild}
  })
  function layout(){
    slider.max=duration
    entries.forEach(({mark,m})=>{
      mark.style.left=100*m.start/duration+'%'
      mark.style.width=100*(m.end-m.start)/duration+'%'
    })
    const w=rail.clientWidth
    const spacing=matchMedia('(pointer:coarse)').matches?28:20
    let previousX=-Infinity
    stars.forEach((star,i)=>{
      const x=intervals[i][0]/duration*w
      star.hidden=x-previousX<spacing
      if(!star.hidden){
        star.style.left=x+'px'
        previousX=x
      }
    })
    if(!hint.hidden)hide()
  }
  const size=new ResizeObserver(layout)
  size.observe(rail)
  // Keep the lower edge and drags precise. Only expand the hit area of short clips.
  function pointer(e){
    const r=slider.getBoundingClientRect()
    const x=Math.min(r.width,Math.max(0,e.clientX-r.left))
    const t=x/r.width*duration
    const exact=aligned&&clips.find(m=>t>=m.start&&t<m.end)
    const touch=e.pointerType==='touch'
    if(drag&&Math.abs(e.clientX-drag.x)>(touch?6:2))drag.moved=true
    let target=null
    if(aligned&&!drag?.moved&&e.clientY<r.bottom-8&&x>0&&x<r.width){
      let nearest=Infinity
      for(const m of clips){
        const distance=Math.abs(t-(m.start+m.end)/2)*r.width/duration
        if(distance<nearest&&distance<(touch?16:10)){
          nearest=distance
          target=m
        }
      }
      target=exact||target
    }
    for(const {mark,m} of entries)mark.classList.toggle('target',m===target)
    if(aligned)preview(x,t,exact)
    else hide()
    return {t,target}
  }
  slider.onpointermove=e=>{
    if(!slider.disabled&&(!drag||drag.id===e.pointerId))pointer(e)
  }
  slider.onpointerdown=e=>{
    if(e.button||slider.disabled||drag||!e.isPrimary)return
    e.preventDefault()
    slider.focus({preventScroll:true})
    slider.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,moved:false}
    pointer(e)
  }
  slider.onpointerleave=()=>{if(!drag)hide()}
  slider.oninput=()=>{if(!drag)to(+slider.value)}
  slider.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return
    const {t,target}=pointer(e)
    drag=false
    if(target)to(target.start,true)
    else to(t)
    hide()
    wake()
  }
  slider.onpointercancel=slider.onlostpointercapture=e=>{
    if(drag?.id===e.pointerId){drag=false;hide();update();wake()}
  }
  slider.onkeydown=e=>{
    const step={ArrowLeft:-5,ArrowRight:5,ArrowUp:5,ArrowDown:-5}[e.key]
    if(step||e.key==='Home'||e.key==='End'){
      e.preventDefault()
      to(step?now()+step:e.key==='Home'?0:duration)
    }
  }
  toggle.onclick=()=>{
    if(video)return video.paused?playLocal():video.pause()
    if(!ready)return
    if(remote.getPlayerState()===1){
      remote.pauseVideo()
    }else{
      watchRemote()
      remote.playVideo()
    }
  }
  elem('.mute').onclick=()=>{
    if(video){
      if(video.muted||!video.volume){video.volume=volumeBeforeMute||1;video.muted=false;desiredMuted=false}
      else {volumeBeforeMute=video.volume;video.muted=true;desiredMuted=true}
    }else if(ready){
      if(remote.isMuted()||!remote.getVolume()){remote.setVolume((volumeBeforeMute||1)*100);remote.unMute();desiredMuted=false}
      else {volumeBeforeMute=remote.getVolume()/100;remote.mute();desiredMuted=true}
    }
  }
  elem('.volume').oninput=e=>{
    if(video){video.muted=false;video.volume=+e.target.value;desiredMuted=video.volume===0;if(video.volume)volumeBeforeMute=video.volume}
    else if(ready){remote.unMute();remote.setVolume(+e.target.value*100);desiredMuted=+e.target.value===0;if(+e.target.value)volumeBeforeMute=+e.target.value}
  }
  elem('.rate').onchange=e=>{
    if(video)video.playbackRate=+e.target.value
    else if(ready)remote.setPlaybackRate(+e.target.value)
  }
  const dialog=root.closest('dialog')
  const expanded=()=>document.fullscreenElement===root||root.classList.contains('theater')
  function theater(on){
    root.classList.toggle('theater',on)
    root.onfullscreenchange()
    dialog.scrollTop=0
  }
  function cancelTheater(e){
    if(!root.classList.contains('theater'))return
    e.preventDefault()
    theater(false)
  }
  dialog.addEventListener('cancel',cancelTheater)
  elem('.expand').onclick=async()=>{
    if(root.classList.contains('theater'))return theater(false)
    if(document.fullscreenElement)return document.exitFullscreen()
    if(root.requestFullscreen){
      try{return await root.requestFullscreen()}catch{}
    }
    if(disposed)return
    if(video?.webkitEnterFullscreen){
      try{return video.webkitEnterFullscreen()}catch{}
    }
    // iPhone browsers may expose fullscreen only for native video, never for an iframe.
    theater(true)
  }
  root.onfullscreenchange=()=>{
    label(elem('.expand'),expanded()?exit:full)
    elem('.expand').innerHTML=glyph(expanded()?'exit':'full')
    elem('.expand').disabled=!expanded()&&toggle.disabled
    wake()
    layout()
  }
  function watchRemote(){
    const key=version
    clearTimeout(watch)
    watch=setTimeout(()=>remoteError('timeout',key),requestedTime===null?20000:10000)
  }
  function unavailableMedia(code){
    clear()
    const still=new Image()
    still.alt=''
    still.src=asset(project.poster)
    window.track?.('fail',{id:project.id})
    screen.append(still)
    status(code?network:unavailable)
    if(code){
      elem('.status').dataset.code=String(code)
    }
    enable(false)
    elem('.retry').hidden=false
  }
  function remoteError(code,key=version){
    if(disposed||!online||key!==version)return
    unavailableMedia(code)
  }
  function localError(){
    if(disposed||online)return
    if(video){
      last=video.currentTime||last
      if(video.volume>0)volumeBeforeMute=video.volume
      desiredMuted=video.muted||!video.volume
    }
    const sameEdit=matched&&Math.abs(duration-project.duration)<=1
    if(youtube&&location.protocol!=='file:')load(true,sameEdit?last:0,requestedPlay)
    else unavailableMedia()
  }
  function clear(){
    version++
    ready=false
    requestedTime=null
    requestedPlay=false
    drag=false
    clearTimeout(watch);clearTimeout(loadTimer);loadTimer=null
    clearInterval(poll)
    cancelAnimationFrame(frame)
    clearTimeout(idleTimer)
    stage.classList.remove('idle')
    buffer.replaceChildren()
    if(video){
      video.removeEventListener('progress',buffered)
      video.onseeking=video.onseeked=video.oncanplay=video.onended=null
      video.onclick=video.onplay=video.onplaying=video.onwaiting=video.onpause=null
      video.ontimeupdate=video.onvolumechange=video.onloadedmetadata=video.onerror=video.onprogress=null
      video.pause()
      video.removeAttribute('src')
      video.load()
      video=null
    }
    remote?.destroy?.()
    remote=null
    screen.replaceChildren()
    hide()
  }
  function enable(ok){
    for(const el of [slider,toggle,levelControl,elem('.mute'),elem('.rate')])el.disabled=!ok
    elem('.expand').disabled=!ok&&!expanded()
    for(const {mark,row} of entries)mark.disabled=row.disabled=!ok
  }
  external.hidden=!youtube
  if(youtube)youtubeLink.href='https://www.youtube.com/watch?v='+youtube
  else youtubeLink.removeAttribute('href')
  // Do not leave the same recording playing behind the new tab.
  youtubeLink.onclick=()=>{
    if(video)video.pause()
    else if(ready)remote.pauseVideo()
  }
  elem('.retry').onclick=()=>load(false,aligned?last:0)
  async function load(yt,offset=0,resume=false){
    const level=volumeBeforeMute
    last=offset
    clear()
    const key=version
    online=yt
    duration=project.duration
    setAligned(!yt||matched)
    layout()
    root.classList.toggle('remote',online)
    root.classList.toggle('has-privacy',!!intervals.length)
    screen.classList.remove('started')
    status()
    elem('.retry').hidden=true
    delete elem('.status').dataset.code
    enable(false)
    update()
    if(!yt){
      if(!project.localVideo||!source)return localError()
      enable(true)
      for(const option of elem('.rate').options)option.hidden=false
      video=document.createElement('video')
      const v=video
      v.playsInline=true
      v.muted=desiredMuted||!level
      if(level!==1)v.volume=level
      if(offset===0)v.poster=asset(project.openingPoster)
      v.preload='metadata'
      v.src=source
      screen.append(v)
      screen.insertAdjacentHTML('beforeend','<button class="circle start" aria-label="'+play+'">'+glyph('play')+'</button>')
      if(project.introEnd){
        const skip=document.createElement('button')
        skip.hidden=true
        skip.className='skip'
        skip.textContent={ru:'Пропустить заставку',en:'Skip intro',sr:'Preskoči uvod'}[lang]+'   '+format(project.introEnd)
        skip.onclick=()=>to(project.introEnd,true)
        screen.append(skip)
      }
      elem('.start').onclick=v.onclick=()=>toggle.click()
      v.onplay=()=>{
        requestedPlay=true
        screen.classList.add('started')
        if(v.readyState<3)waitForMedia(900)
        wake()
        update()
      }
      v.addEventListener('progress',buffered)
      v.onseeking=()=>{waitForMedia(900);wake();update()}
      v.onseeked=()=>{if(v.paused||v.readyState>=3)mediaReady();wake();update()}
      v.oncanplay=()=>{if(!v.seeking)mediaReady()}
      function waitForMedia(delay){
        if(loadTimer!==null)return
        let progress=performance.now()
        v.onprogress=()=>{progress=performance.now()}
        loadTimer=setTimeout(()=>{
          if(v!==video||key!==version)return
          status(waitingMedia,true)
          loadTimer=setTimeout(function checkTransfer(){
            if(v!==video||key!==version)return
            // Multi-megabyte MP4 indexes can still be arriving before loadedmetadata.
            const nowMs=performance.now()
            const remaining=progress+15000-nowMs
            if(remaining>0){
              loadTimer=setTimeout(checkTransfer,remaining)
              return
            }
            localError()
          },15000)
        },delay)
      }
      function mediaReady(){
        v.onprogress=null
        clearTimeout(loadTimer)
        loadTimer=null
        elem('.retry').hidden=true
        if(elem('.status').dataset.loading)status()
      }
      v.onwaiting=()=>{if(v.readyState>=1)waitForMedia(900)}
      v.onplaying=()=>{mediaReady();wake();update();cancelAnimationFrame(frame);follow()}
      v.onpause=()=>{
        if(!v.error)requestedPlay=false
        wake()
        cancelAnimationFrame(frame)
        if(v.readyState>=1&&!v.error&&!v.seeking)mediaReady()
        update()
      }
      v.onended=()=>{requestedPlay=false}
      v.ontimeupdate=v.onvolumechange=update
      v.onloadedmetadata=()=>{
        if(key!==version||v!==video)return
        mediaReady()
        if(!v.paused&&v.readyState<3)waitForMedia(900)
        if(last>0&&!v.currentTime)v.currentTime=last
        update()
      }
      v.onerror=()=>{if(v===video&&key===version)localError()}
      waitForMedia(1600)
      v.playbackRate=+elem('.rate').value
      update()
      return
    }
    status(waitingMedia,true)
    watchRemote()
    try{
      const api=await loadIFrameAPI()
      if(key!==version)return
      const slot=document.createElement('div')
      screen.append(slot)
      remote=new api.Player(slot,{host:'https://www.youtube-nocookie.com',videoId:youtube,
        playerVars:{playsinline:1,controls:0,autoplay:0,origin:location.origin,hl:lang},
        events:{
          onReady:()=>{
            if(key!==version)return
            ready=true
            clearTimeout(watch)
            const length=remote.getDuration()
            if(length>0&&Math.abs(length-project.duration)>1)setAligned(false)
            if(offset>0&&aligned){
              requestedTime=offset
              if(resume)remote.seekTo(offset,true)
              else remote.cueVideoById({videoId:youtube,startSeconds:offset})
            }
            status()
            enable(true)
            const rates=remote.getAvailablePlaybackRates?.()||[1]
            const rate=elem('.rate')
            for(const option of [...rate.options])option.hidden=!rates.includes(+option.value)
            if(!rates.includes(+rate.value))rate.value=String(rates.includes(1)?1:rates[0])
            remote.setPlaybackRate(+rate.value)
            remote.setVolume(Math.round(level*100))
            if(desiredMuted)remote.mute()
            else remote.unMute()
            if(resume){
              watchRemote()
              remote.playVideo()
            }
            // Native video emits timeupdate. Only a live iframe needs polling.
            clearInterval(poll)
            poll=setInterval(update,250)
            update()},
          onStateChange:e=>{
            if(key!==version)return
            if(e.data===1||e.data===0)requestedTime=null
            if([0,1,2,5].includes(e.data)){status();clearTimeout(watch)}
            if(e.data===3){watchRemote();status(waitingMedia,true)}
            update()
          },
          onPlaybackRateChange:e=>{if(key===version)elem('.rate').value=String(e.data)},
          onAutoplayBlocked:()=>{if(key===version){requestedPlay=false;status({ru:'Нажмите «Смотреть», чтобы запустить видео.',en:'Press Play to start the video.',sr:'Pritisnite „Pusti” da biste pokrenuli video.'}[lang]);clearTimeout(watch)}},
          onError:e=>{if(key===version)remoteError(e.data,key)}
        }})
    }catch{if(key===version)remoteError('network',key)}
  }
  // Seconds actually played, not the position reached by seeking.
  let watched=0,reached=0,reported=0
  const meter=setInterval(()=>{
    const playing=video?!video.paused&&!video.seeking&&video.readyState>2:ready&&remote.getPlayerState()===1
    if(!playing)return
    if(!watched++)window.track?.('play',{id:project.id})
    reached=Math.max(reached,Math.min(100,Math.round(100*now()/duration)))
  },1000)
  function report(){
    if(watched===reported)return
    reported=watched
    window.track?.('watch',{id:project.id,s:watched,p:reached})
  }
  load(false)
  return {report,destroy(){
    clearInterval(meter)
    report()
    disposed=true
    dialog.removeEventListener('cancel',cancelTheater)
    root.classList.remove('theater')
    size.disconnect()
    clear()
    root.replaceChildren()
    chapterBox.replaceChildren()
    youtubeLink.onclick=root.onfullscreenchange=null
  }}
}
