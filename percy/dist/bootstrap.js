const media=$('media'), current=()=>songs[index]
let player,playing=false,session=0,timer
function notify(msg){
 clearTimeout(timer);$('notice').textContent=msg;$('notice').hidden=!msg
 timer=setTimeout(()=>$('notice').hidden=true,4000)
}
function read(key){try{return JSON.parse(localStorage.getItem(key)||'[]')}catch{return []}}
function track(raw,title,artist){
 const u=new URL(raw),h=u.hostname.replace(/^www\./,''),p=u.pathname.split('/').filter(Boolean)
 if(u.protocol!=='https:'||!p.length)throw Error()
 let service,id,embed
 if(['youtu.be','youtube.com','music.youtube.com','m.youtube.com'].includes(h)){
  id=h==='youtu.be'?p[0]:u.searchParams.get('v')||p[1]
  if(!/^[\w-]{11}$/.test(id||''))throw Error()
  service='YouTube'
 }else if(['open.spotify.com','spotify.link'].includes(h)){
  service='Spotify';embed='https://open.spotify.com/embed/'+p.slice(-2).join('/')
 }else if(h==='music.apple.com'){
  service='Apple Music';embed='https://embed.music.apple.com'+u.pathname+u.search
 }else if(['soundcloud.com','m.soundcloud.com','on.soundcloud.com'].includes(h)){
  service='SoundCloud';embed='https://w.soundcloud.com/player/?visual=true&url='+encodeURIComponent(u.href)
 }else if(/^music\.amazon\.[a-z.]+$/.test(h)||h==='amzn.to'){
  service='Amazon Music';embed='https://music.amazon.com/embed/'+(u.searchParams.has('trackAsin')?'tracks/'+encodeURIComponent(u.searchParams.get('trackAsin')):p.join('/'))
 }else throw Error()
 return {url:u.href,id,embed,needsTitle:!title,name:title||service+' · '+(id||p.at(-1)),artist:artist||service,img:id?'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg':'0.jpg'}
}
const saved=read('links'),removed=read('removedTracks'),positions=new Map(read('undoPositions'))
const key=s=>s.localKey||s.id||s.url||s.src
const catalog=imported.map(t=>track(t.url,t.title,t.artist)).concat(demos)
for(const entry of saved){
 try{const s=track(...entry);if(!catalog.some(t=>key(t)===key(s)))catalog.unshift(s)}catch{}
}
const customTitles=new Map(read('customTitles'))
for(const song of catalog){
 const title=customTitles.get(key(song))
 if(title){song.name=title;song.needsTitle=false}
}
const songs=catalog.filter(s=>!removed.includes(key(s)))

function audioStore(records){
 return new Promise((resolve,reject)=>{
  const open=indexedDB.open('percyAudio',1)
  open.onupgradeneeded=()=>open.result.createObjectStore('tracks',{keyPath:'localKey'})
  open.onerror=()=>reject(open.error)
  open.onsuccess=()=>{
   const db=open.result
   try{
    const tx=db.transaction('tracks',records?'readwrite':'readonly')
    const store=tx.objectStore('tracks')
    const request=records?null:store.getAll()
    tx.oncomplete=()=>resolve(request?.result)
    tx.onabort=()=>reject(tx.error)
    if(records)for(const record of records)store.put(record)
   }catch(error){reject(error)}
   finally{db.close()}
  }
 })
}
function localTrack(record){
 return {...record,artist:'Local music',src:URL.createObjectURL(record.file)}
}
async function loadLibrary(){
 document.querySelector('nav').inert=true
 let failed=false
 try{
  const records=await audioStore()
  catalog.unshift(...records.map(localTrack))
  const order=new Map(read('libraryOrder').map((id,i)=>[id,i]))
  catalog.sort((a,b)=>(order.get(key(a))??Infinity)-(order.get(key(b))??Infinity))
  songs.splice(0,songs.length,...catalog.filter(s=>!removed.includes(key(s))))
 }catch{failed=true}
 document.querySelector('nav').inert=false
 startPlayer()
 if(failed)notify('Could not load saved local audio. Check storage access.')
}
async function importAudio(files){
 if(!files.length)return
 const batch=new Map()
 for(const file of files){
  const localKey='local:'+JSON.stringify([file.name,file.size,file.lastModified])
  batch.set(localKey,{localKey,file,name:file.name.replace(/\.[^.]+$/,''),img:batch.size%5+'.jpg'})
 }
 let failed=false
 try{await audioStore([...batch.values()])}catch{failed=true}
 const tracks=[]
 for(const record of batch.values()){
  const id=record.localKey
  let song=catalog.find(t=>key(t)===id)
  if(!song){song=localTrack(record);catalog.push(song)}
  tracks.push(song)
 }
 addToLibrary(tracks)
 if(failed)notify('Audio not saved. These files are available only until you close Percy.')
}
function clearRemoval(id){
 const n=removed.indexOf(id)
 if(n>=0)removed.splice(n,1)
 positions.delete(id)
}
function persist(){
 try{localStorage.setItem('removedTracks',JSON.stringify(removed));localStorage.setItem('links',JSON.stringify(saved))
  localStorage.setItem('undoPositions',JSON.stringify([...positions]))
  localStorage.setItem('customTitles',JSON.stringify([...customTitles]))
  localStorage.setItem('libraryOrder',JSON.stringify(songs.map(key)))
 }
 catch{notify('Changes apply to this session only')}
}
function empty(){
 $('remove').disabled=!songs.length
 $('undo').hidden=!removed.length
 $('cover').hidden=!songs.length
 $('seek').value=0;$('elapsed').textContent='0:00';$('duration').textContent='–:––'
 if(songs.length)return false
 index=0;deck.replaceChildren();$('list').replaceChildren()
 $('nameText').textContent='No songs · Add music or undo';state();return true
}
$('remove').onclick=()=>{
 const song=current()
 if(!song)return
 positions.set(key(song),index)
 songs.splice(index,1)
 removed.push(key(song))
 deck.replaceChildren();select(index,false)
 notify('Removed '+song.name);persist()
}
function addToLibrary(tracks,i=0){
 const active=current()
 const additions=tracks.filter(song=>!songs.includes(song))
 for(const song of tracks)clearRemoval(key(song))
 songs.splice(i,0,...additions)
 if(!active)select(0,false)
 else{
  // Refresh only the library. Selecting again would restart the media.
  index=songs.indexOf(active)
  if(random){
   order=order.map(n=>n>=i?n+additions.length:n)
   order.push(...additions.map((_,n)=>i+n))
  }else rebuildOrder()
  deck.replaceChildren()
  renderDeck()
  library()
 }
 $('undo').hidden=!removed.length
 notify(additions.length?'Added '+(additions.length===1?additions[0].name:additions.length+' tracks'):'Already in your library')
 persist()
}
$('undo').onclick=()=>{
 const id=removed.at(-1)
 const song=catalog.find(t=>key(t)===id)
 if(song)addToLibrary([song],Math.min(positions.get(id)??0,songs.length))
 else notify('This track is unavailable. Try reopening Percy.')
}
$('addLink').onclick=()=>$('connect').showModal()
$('cancel').onclick=()=>$('connect').close()
$('paste').onsubmit=e=>{
 e.preventDefault()
 const entry=[$('url').value.trim()]
 let s
 try{s=track(...entry)}catch{$('error').textContent='Enter a supported music link.';return}
 const known=catalog.find(t=>key(t)===key(s))
 if(!known){saved.push(entry);catalog.unshift(s)}


 const song=known||s
 addToLibrary([song]);$('connect').close();$('paste').reset();$('error').textContent=''
 lookupTitle(song)
}
function applyTitle(song,title){
 if(!song.needsTitle||typeof title!=='string'||!title.trim())return
 song.name=title.trim()
 song.needsTitle=false
 customTitles.set(key(song),song.name)
 persist()
 library()
 for(const card of deck.children){
  if(!card.inert&&songs[card.dataset.i]===song){
   card.querySelector('span').firstChild.textContent=song.name
   card.setAttribute('aria-label',song.name)
  }
 }
 if(current()===song)showTrackName(song)
}
async function lookupTitle(song){
 if(!song.needsTitle)return
 const url=new URL(song.url)
 const parts=url.pathname.split('/').filter(Boolean)
 const encoded=encodeURIComponent(song.id?'https://www.youtube.com/watch?v='+song.id:song.url)
 let endpoint
 if(song.id)endpoint='https://www.youtube.com/oembed?format=json&url='+encoded
 else if(song.artist==='Spotify')endpoint='https://open.spotify.com/oembed?url='+encoded
 else if(song.artist==='SoundCloud')endpoint='https://soundcloud.com/oembed?format=json&url='+encoded
 else if(song.artist==='Apple Music'){
  const id=url.searchParams.get('i')||parts.at(-1)
  if(/^\d+$/.test(id))endpoint='https://itunes.apple.com/lookup?id='+id+'&country='+encodeURIComponent(parts[0])
 }
 try{
  if(endpoint){
   const response=await fetch(endpoint,{signal:AbortSignal.timeout(6000),credentials:'omit'})
   if(response.ok){
    const data=await response.json()
    const item=data.results?.[0]
    applyTitle(song,data.title||item?.trackName||item?.collectionName)
   }
  }
  if(song.needsTitle&&song.artist==='Amazon Music'&&parts.includes('dp')){
   const slug=parts[parts.indexOf('dp')-1]
   if(slug)applyTitle(song,decodeURIComponent(slug).replace(/-/g,' '))
  }
 }catch{ /* Keep the playable link and retry when it is added again. */ }
}
function volumeSync(){
 if(!player?.setVolume)return
 player.setVolume(audio.volume*100);audio.muted?player.mute():player.unMute()
}
function stopMedia(){
 session++;audio.pause();player?.destroy?.();player=null;playing=false
 media.hidden=true;media.replaceChildren();notify('')
}
async function stream(){
 const s=current(),ticket=++session
 if(location.protocol==='file:'){
  const host='http://127.0.0.1:8176/',probe=new Image()
  probe.onload=()=>{if(ticket===session)location.replace(host+'#video='+encodeURIComponent(s.url))}
  probe.onerror=()=>notify('Run Start Player.cmd to start the local server.')
  probe.src=host+'0.jpg';return
 }
 media.hidden=false;media.className=s.id?'yt':''
 if(!s.id){
  const f=document.createElement('iframe');f.allow='autoplay; encrypted-media; fullscreen';f.src=s.embed;media.replaceChildren(f);return
 }
 const fail=()=>{if(ticket===session){stopMedia();state();notify('Video unavailable. Try another song.')}}
 if(!window.YT?.Player){
  await new Promise(resolve=>{
   window.onYouTubeIframeAPIReady=resolve
   const script=document.createElement('script');script.src='https://www.youtube.com/iframe_api';script.onerror=fail;document.head.append(script)
  })
 }
 if(ticket!==session)return
 const slot=document.createElement('div');media.replaceChildren(slot)
 // YouTube can restore a saved caption track after the player becomes ready.
 function captionsOff({target}){
  if(ticket!==session)return
  try{
   target.setOption?.('captions','track',{})
   target.unloadModule?.('captions')
  }catch{ /* Some embeds don't expose caption controls. */ }
 }
 player=new YT.Player(slot,{videoId:s.id,playerVars:{origin:location.origin,playsinline:1,autoplay:1,cc_load_policy:0},events:{
  onApiChange:captionsOff,
  onReady:e=>{if(ticket===session){volumeSync();captionsOff(e);e.target.playVideo()}},onError:fail,
  onStateChange:e=>{
   if(ticket!==session)return
   playing=e.data===1||e.data===3
   if(e.data===1){captionsOff(e);applyTitle(s,e.target.getVideoData?.()?.title)}
   if(e.data!==3)media.classList.toggle('playing',e.data===1)
   state()
   if(e.data===0)audio.loop?e.target.playVideo():$('next').click()
  }
 }})
}
setInterval(()=>{
 if(!player?.getCurrentTime)return
 const t=player.getCurrentTime()||0,d=player.getDuration()||0
 $('seek').max=d||1;$('seek').value=t;$('elapsed').textContent=fmt(t);$('duration').textContent=fmt(d)
},400)
function startPlayer(){
 const url=new URLSearchParams(location.hash.slice(1)).get('video')
 if(url&&location.protocol==='http:'){
  history.replaceState(null,'',location.pathname)
  try{
   const s=track(url),i=songs.findIndex(t=>key(t)===key(s))
   if(i<0)songs.unshift(s)
   return select(Math.max(i,0))
  }catch{}
 }
 select(0,false)
}
