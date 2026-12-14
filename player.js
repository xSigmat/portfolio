// Local playback first. Only open an iframe for the selected project on request.
// One shared health probe is reused by all players for 15 seconds.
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
const videoServerPath=path=>hybridBase===null?path:hybridBase?hybridBase+path:''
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
  const strings={
    ru:['Смотреть','Пауза','Звук','Громкость','Перемотка','Во весь экран','Скорость','Плеер YouTube','Локальная запись','Для просмотра запустите локальный сервер.','Не удалось загрузить запись.','YouTube не отвечает. Переключитесь на локальную запись.','Выйти из полноэкранного режима','Моменты','Загрузка YouTube…','Повторить загрузку','Загрузка записи…'],
    en:['Play','Pause','Sound','Volume','Seek','Fullscreen','Speed','YouTube player','Local video','Start the local server to watch.','Could not load the recording.','YouTube is unavailable. Switch to the local video.','Exit fullscreen','Highlights','Loading YouTube…','Retry loading','Loading recording…'],
    sr:['Pusti','Pauza','Zvuk','Jačina zvuka','Premotavanje','Ceo ekran','Brzina','YouTube plejer','Lokalni snimak','Pokrenite lokalni server za gledanje.','Snimak nije moguće učitati.','YouTube nije dostupan. Izaberite lokalni snimak.','Izađi iz celog ekrana','Izdvojeni trenuci','Učitavanje YouTube plejera…','Pokušaj ponovo','Učitavanje snimka…']
  }[lang]
  const [play,pause,sound,volume,seek,full,speed,embed,local,server,failed,network,exit,moments,waiting,retryLabel,waitingMedia]=strings
  const unavailable={ru:'Видео временно недоступно. Попробуйте позже.',en:'Video temporarily unavailable. Please try again later.',sr:'Video trenutno nije dostupan. Pokušajte kasnije.'}[lang]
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
    full:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
    volume:'M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6M19 6q6 6 0 12',
    muted:'M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5'
  }
  const glyph=id=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(['play','pause'].includes(id)?'currentColor':'none')+'"><path d="'+paths[id]+'"/></svg>'
  root.innerHTML=`<div class="screen"></div>
    <div class="notice" hidden></div><div class="status" role="status" aria-live="polite" hidden></div>
    <button class="retry" type="button" hidden>${retryLabel}</button>
    <div class="transport">
      <div class="rail">
        <div class="marks" role="group" aria-label="${moments}"></div>
        <input type="range" class="seek" aria-label="${seek}" min="0" value="0" step="0.01">
        <div class="hint" hidden><div></div><span></span><strong></strong></div>
      </div>
      <div class="keys">
        <button class="toggle" aria-label="${play}"></button>
        <span class="clock"></span>
        <button class="mute" aria-label="${sound}"></button>
        <input type="range" class="volume" aria-label="${volume}" min="0" max="1" step="0.01" value="1">
        <select class="rate" aria-label="${speed}">${[.5,.75,1,1.25,1.5,2].map(x=>'<option '+(x===1?'selected':'')+' value="'+x+'">'+x+'×</option>').join('')}</select>
        <button class="expand" aria-label="${full}">${glyph('full')}</button>
      </div>
    </div>`
  const screen=elem('.screen'),slider=elem('.seek'),marks=elem('.marks'),hint=elem('.hint'),toggle=elem('.toggle')
  const chapterBox=byId('chapters'),provider=byId('embed'),link=byId('moment')
  let duration=project.duration,video,remote,ready=false,online=false,drag=false,disposed=false
  let requestedTime=null,requestedPlay=false,canRecover=project.localVideo,triedRemote=false
  const fallback={ru:'YouTube не загрузил видео. Открыта локальная запись.',en:'YouTube could not load the video. Switched to the local recording.',sr:'YouTube nije učitao video. Otvoren je lokalni snimak.'}[lang]
  let version=0,last=0,lastMarker=-1,hideTimer,watch,loadTimer,poll,volumeBeforeMute=1,desiredMuted=false
  const clamp=n=>Math.max(0,Math.min(duration,n))
  const label=(button,value)=>{button.title=value;button.setAttribute('aria-label',value)}
  function status(msg='',loading=false){
    elem('.status').textContent=msg
    elem('.status').hidden=!msg
    if(loading)elem('.status').dataset.loading='true'
    else delete elem('.status').dataset.loading
  }
  function now(){
    if(video)return video.readyState?video.currentTime:last
    return ready?remote.getCurrentTime()||0:last
  }
  function update(){
    if(disposed)return
    const t=drag?Number(slider.value):now()
    const total=video?.duration||(ready&&remote.getDuration())
    if(total>0 && Number.isFinite(total) && total!==duration){duration=total;layout()}
    if(!drag){slider.value=t;last=t}
    const clock=format(t)+' / '+format(duration)
    if(project.introEnd&&video)elem('.skip').hidden=t>=project.introEnd||!screen.classList.contains('started')
    if(intervals.length)badge.hidden=!intervals.some(([a,b])=>t>=a&&t<b)
    if(elem('.clock').textContent!==clock){
      elem('.clock').textContent=clock
      slider.setAttribute('aria-valuetext',clock)
    }
    slider.style.setProperty('--played',100*t/duration+'%')
    const active=clips.findIndex(m=>t>=m.start-.05&&t<m.end)
    if(active!==lastMarker){
      entries.forEach(({mark,row},i)=>{for(const b of [mark,row])b.setAttribute('aria-pressed',i===active)})
      lastMarker=active
    }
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
    elem('.volume').value=muted?0:level
  }
  function to(t,run=false){
    t=clamp(t)
    if(video){
      video.currentTime=t
      if(run)playLocal()
    }else if(ready){
      requestedTime=t
      requestedPlay=run||remote.getPlayerState()===1
      remote.seekTo(t,true)
      if(run)remote.playVideo()
      watchRemote()
    }
    update()
  }
  function playLocal(){
    const current=video
    current.play().catch(e=>{
      if(current!==video||e.name==='AbortError')return
      if(e.name==='NotAllowedError')screen.classList.remove('started')
      else status(failed)
    })
  }
  function preview(px,t,m){
    clearTimeout(hideTimer)
    hint.classList.remove('privacy-hint')
    const image=hint.firstElementChild
    const cell=Math.min(project.tiles-1,Math.floor(t/duration*project.tiles))
    const rows=project.tiles/10
    if(online)return
    image.style.backgroundImage='url("'+(m?m.preview:project.sprite)+'")'
    image.style.backgroundSize=m?'contain':'1000% '+rows*100+'%'
    image.style.backgroundPosition=m?'center':(cell%10)*100/9+'% '+Math.floor(cell/10)*100/(rows-1)+'%'
    hint.children[1].textContent=m?format(m.start)+' – '+format(m.end):format(t)
    hint.lastElementChild.textContent=m?m.title[lang]:''
    showHint(px)
  }
  function showHint(px){
    hint.hidden=false
    hint.style.left=Math.max(0,Math.min(marks.clientWidth-hint.offsetWidth,px-hint.offsetWidth/2))+'px'
  }
  const hide=()=>{hint.hidden=true;clearTimeout(hideTimer)}
  function revealScreen(){
    const dialog=root.closest('dialog')
    if(screen.getBoundingClientRect().top<dialog.getBoundingClientRect().top+40)
      dialog.scrollTop=0
  }
  function changeMoment(t){
    if(!youtube)return
    link.href='https://youtu.be/'+youtube+'?t='+Math.floor(t)
    link.firstElementChild.textContent='YouTube · '+format(t)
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
      hint.lastElementChild.textContent=privacyText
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
  const entries=clips.map(m=>{
    const mark=document.createElement('button')
    const row=document.createElement('button')
    const time=format(m.start)+' – '+format(m.end)
    mark.className='mark'
    mark.setAttribute('aria-label',time+' '+m.title[lang])
    mark.innerHTML='<i></i>'
    row.className='chapter'
    row.innerHTML='<img alt="" width="384" height="216" src="'+m.preview+'"><span class="timing"></span><span class="chapter-text"><strong></strong><small></small></span>'
    row.children[1].textContent=time
    row.querySelector('strong').textContent=m.title[lang]
    row.querySelector('small').textContent=m.description[lang]
    const show=()=>preview(m.start/duration*marks.clientWidth,m.start,m)
    mark.onpointerenter=mark.onfocus=show
    mark.onpointerleave=e=>{if(e.pointerType!=='touch')hide()}
    mark.onblur=hide
    mark.onclick=row.onclick=e=>{
      changeMoment(m.start)
      to(m.start,true)
      if(e.currentTarget===mark){show();hideTimer=setTimeout(hide,2800)}
      else {hide();revealScreen()}
    }
    marks.append(mark)
    chapterBox.append(row)
    return {mark,row,m}
  })
  // Adjacent moments share the same track. Leave the lower edge available for fine seeking.
  function layout(){
    slider.max=duration
    const w=marks.clientWidth
    if(!w)return
    // Share a touch target for nearby starts without joining gaps in playback.
    const spacing=matchMedia('(pointer:coarse)').matches?24:12
    let previousX=-Infinity
    stars.forEach((star,i)=>{
      const x=intervals[i][0]/duration*w
      star.hidden=x-previousX<spacing
      if(!star.hidden){
        star.style.left=x+'px'
        previousX=x
      }
    })
    entries.forEach(({mark,m},i)=>{
      const x=m.start/duration*w
      const left=i===0?0:(entries[i-1].m.start+m.start)/(2*duration)*w
      const right=i===entries.length-1?w:(m.start+entries[i+1].m.start)/(2*duration)*w
      const radius=matchMedia('(pointer:coarse)').matches?16:12
      const hitLeft=Math.max(left,x-radius)
      const hitRight=Math.min(right,x+radius)
      mark.style.left=hitLeft+'px'
      mark.style.width=Math.max(1,hitRight-hitLeft)+'px'
      mark.style.setProperty('--tick-x',Math.max(0,Math.min(hitRight-hitLeft,x-hitLeft))+'px')
    })
  }
  const size=new ResizeObserver(layout)
  size.observe(marks)
  function dragPreview(e){
    const r=slider.getBoundingClientRect()
    const x=Math.min(r.width,Math.max(0,e.clientX-r.left))
    const position=x/r.width*duration
    if(drag){slider.value=position;update()}
    preview(x,position)
  }
  slider.onpointermove=dragPreview
  slider.onpointerdown=e=>{
    if(e.button||slider.disabled)return
    e.preventDefault()
    slider.focus({preventScroll:true})
    slider.setPointerCapture(e.pointerId)
    drag=true
    dragPreview(e)
  }
  slider.onpointerleave=()=>{if(!drag)hide()}
  slider.oninput=()=>{if(!drag)to(+slider.value);else update()}
  slider.onchange=()=>{drag=false;to(+slider.value);hide()}
  slider.onpointerup=e=>{
    if(!drag)return
    dragPreview(e)
    drag=false
    to(+slider.value)
    hide()
  }
  slider.onpointercancel=()=>{drag=false;hide();update()}
  slider.onkeydown=e=>{
    const step={ArrowLeft:-5,ArrowRight:5,ArrowUp:5,ArrowDown:-5}[e.key]
    if(step){e.preventDefault();to(now()+step)}
  }
  toggle.onclick=()=>{
    if(video)return video.paused?playLocal():video.pause()
    if(!ready)return
    if(remote.getPlayerState()===1){
      requestedPlay=false
      remote.pauseVideo()
    }else{
      requestedPlay=true
      remote.playVideo()
      watchRemote()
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
  elem('.expand').onclick=async()=>{
    try{
      if(document.fullscreenElement)await document.exitFullscreen()
      else if(root.requestFullscreen)await root.requestFullscreen()
      else video?.webkitEnterFullscreen?.()
    }catch{video?.webkitEnterFullscreen?.()}
  }
  root.onfullscreenchange=()=>label(elem('.expand'),document.fullscreenElement?exit:full)
  function watchRemote(){
    const key=version
    clearTimeout(watch)
    watch=setTimeout(()=>remoteError('timeout',key),requestedTime===null?20000:10000)
  }
  function remoteError(code,key=version){
    if(disposed||!online||key!==version)return
    clearTimeout(watch)
    if(canRecover){
      const resume=requestedPlay
      const target=requestedTime??now()
      load(false,target,resume)
      revealScreen()
      status(fallback)
      elem('.status').dataset.code=String(code)
      return
    }
    clear()
    status(network)
    elem('.status').dataset.code=String(code)
    enable(false)
    elem('.retry').hidden=false
  }
  function clear(){
    version++
    ready=false
    requestedTime=null
    requestedPlay=false
    drag=false
    clearTimeout(watch);clearTimeout(loadTimer);loadTimer=null
    clearInterval(poll)
    if(video){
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
    for(const el of [slider,toggle,elem('.volume'),elem('.mute'),elem('.rate')])el.disabled=!ok
    for(const {mark,row} of entries)mark.disabled=row.disabled=!ok
  }
  elem('.retry').onclick=()=>{
    healthAt=0
    triedRemote=false
    elem('.retry').hidden=true
    canRecover=project.localVideo
    load(project.localVideo?false:!!youtube,last,false)
  }
  async function load(yt,offset=now(),resume=false){
    const level=volumeBeforeMute
    last=offset
    clear()
    const key=version
    online=yt
    provider.textContent=online?local:embed
    root.classList.toggle('remote',online)
    screen.classList.remove('started')
    status()
    elem('.retry').hidden=true
    delete elem('.status').dataset.code
    enable(!yt&&hybridBase===null)
    update()
    if(!yt){
      if(hybridBase!==null)status(waitingMedia,true)
      const available=hybridBase===null||await videoServerAvailable()
      if(key!==version||disposed)return
      if(!available){
        canRecover=false
        if(youtube&&!triedRemote){triedRemote=true;load(true,offset,resume);return}
        status(unavailable)
        enable(false)
        elem('.retry').hidden=false
        return
      }
      status()
      enable(true)
      for(const option of elem('.rate').options)option.hidden=false
      video=document.createElement('video')
      const v=video
      v.playsInline=true
      v.muted=desiredMuted||!level
      if(level!==1)v.volume=level
      if(offset===0)v.poster=project.openingPoster
      v.preload='metadata'
      v.src=videoServerPath(project.video)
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
      v.onplay=()=>{screen.classList.add('started');update()}
      function waitForMedia(delay){
        if(loadTimer!==null)return
        const started=performance.now()
        let progress=started
        v.onprogress=()=>{progress=performance.now()}
        loadTimer=setTimeout(()=>{
          if(v!==video||key!==version)return
          status(waitingMedia,true)
          loadTimer=setTimeout(function checkTransfer(){
            if(v!==video||key!==version)return
            // Multi-megabyte MP4 indexes can still be arriving before loadedmetadata.
            const nowMs=performance.now()
            const remaining=Math.min(progress+15000,started+60000)-nowMs
            if(remaining>0){
              loadTimer=setTimeout(checkTransfer,remaining)
              return
            }
            loadTimer=null
            v.onprogress=null
            if(hybridBase!==null){
              last=now()
              clear()
              healthAt=0
              status(unavailable)
              enable(false)
            }
            elem('.retry').hidden=false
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
      v.onplaying=()=>{mediaReady();update()}
      v.onpause=()=>{if(v.readyState>=1&&!v.error)mediaReady();update()}
      v.ontimeupdate=v.onvolumechange=update
      v.onloadedmetadata=()=>{
        if(key!==version||v!==video)return
        mediaReady()
        if(offset>0 && !v.currentTime)v.currentTime=offset
        if(resume)playLocal()
        update()
      }
      v.onerror=()=>{
        if(v!==video||key!==version)return
        v.onprogress=null
        clearTimeout(loadTimer);loadTimer=null
        healthAt=0
        if(hybridBase!==null)canRecover=false
        if(youtube&&location.protocol!=='file:'&&!triedRemote){
          triedRemote=true
          load(true,now(),false)
          return
        }
        canRecover=false
        status(hybridBase!==null?unavailable:location.protocol==='file:'?server:failed)
        elem('.start').hidden=true
        enable(false)
        elem('.retry').hidden=false
      }
      waitForMedia(1600)
      v.playbackRate=+elem('.rate').value
      update()
      return
    }
    status(waiting,true)
    watchRemote()
    try{
      const api=await loadIFrameAPI()
      if(key!==version)return
      const slot=document.createElement('div')
      screen.append(slot)
      remote=new api.Player(slot,{host:'https://www.youtube-nocookie.com',videoId:youtube,
        playerVars:{playsinline:1,controls:0,autoplay:0,origin:location.origin,hl:lang,start:Math.floor(offset)},
        events:{
          onReady:()=>{
            if(key!==version)return
            ready=true
            clearTimeout(watch)
            status()
            enable(true)
            const rates=remote.getAvailablePlaybackRates?.()||[1]
            const rate=elem('.rate')
            for(const option of [...rate.options])option.hidden=!rates.includes(+option.value)
            if(!rates.includes(+rate.value))rate.value=String(rates.includes(1)?1:rates[0])
            remote.setPlaybackRate(+rate.value)
            if(desiredMuted)remote.mute()
            else {remote.unMute();remote.setVolume(level*100)}
            // Native video emits timeupdate. Only a live iframe needs polling.
            clearInterval(poll)
            poll=setInterval(update,250)
            update()},
          onStateChange:e=>{
            if(key!==version)return
            if(e.data===1){requestedTime=null;requestedPlay=true}
            if(e.data===0||e.data===2)requestedPlay=false
            if([0,1,2,5].includes(e.data)){status();clearTimeout(watch)}
            if(e.data===3){watchRemote();status(waiting,true)}
            update()
          },
          onPlaybackRateChange:e=>{if(key===version)elem('.rate').value=String(e.data)},
          onAutoplayBlocked:()=>{if(key===version){requestedPlay=false;status({ru:'Нажмите «Смотреть», чтобы запустить видео.',en:'Press Play to start the video.',sr:'Pritisnite „Pusti” da biste pokrenuli video.'}[lang]);clearTimeout(watch)}},
          onError:e=>{if(key===version)remoteError(e.data,key)}
        }})
    }catch{if(key===version)remoteError('network',key)}
  }
  byId('external').hidden=!youtube
  provider.hidden=location.protocol==='file:'
  if(youtube){
    byId('full').href='https://youtu.be/'+youtube
    changeMoment(clips[0].start)
    provider.onclick=()=>{
      load(!online,requestedTime??now())
      revealScreen()
    }
  }
  layout()
  load(!project.localVideo&&!!youtube,0)
  return {destroy(){
    disposed=true
    size.disconnect()
    clear()
    root.replaceChildren()
    chapterBox.replaceChildren()
    provider.onclick=root.onfullscreenchange=null
  }}
}
