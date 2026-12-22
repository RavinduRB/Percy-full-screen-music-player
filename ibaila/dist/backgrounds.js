{
 const grid=$('backgroundGrid'),scene=$('scenery'),picker=$('pictureFiles')
 const add=$('addPictures'),restore=$('restorePictures'),status=$('photoStatus')
 const defaults=[0,1,3,2,4].map(n=>({id:n+'.jpg',name:'Default '+(n+1)}))
 let db,photos=[],active,interval,generation=0
 const timing=$('photoInterval')
 try{
  const saved=localStorage.getItem('photoInterval')
  if([...timing.options].some(option=>option.value===saved))timing.value=saved
 }catch{}
 function scheduleSlides(){
  clearInterval(interval)
  if(photos.length>1)interval=setInterval(()=>display(photos[(photos.indexOf(active)+1)%photos.length]),Number(timing.value)*1000)
 }
 timing.onchange=()=>{
  scheduleSlides()
  try{localStorage.setItem('photoInterval',timing.value)}
  catch{status.textContent='Timing changed for this session only.'}
 }
 function busy(value){
  grid.inert=value
  add.disabled=value
  restore.disabled=value||defaults.every(d=>photos.some(p=>p.id===d.id))
 }
 function storeChanges(write){
  return new Promise((resolve,reject)=>{
   const tx=db.transaction('photos',write?'readwrite':'readonly')
   const store=tx.objectStore('photos')
   const request=write?write(store):store.getAll()
   tx.oncomplete=()=>resolve(request?.result)
   tx.onabort=()=>reject(tx.error)
  })
 }
 async function display(photo){
  const token=++generation
  active=photo
  if(!photo){scene.replaceChildren();return}
  const img=new Image()
  img.alt=''
  img.src=photo.src
  try{await img.decode()}catch{return}
  if(token!==generation)return
  const previous=scene.lastElementChild
  scene.append(img)
  if(previous){
   const fade=img.animate([{opacity:0},{opacity:1}],{duration:matchMedia('(prefers-reduced-motion: reduce)').matches?0:1800,easing:'ease-in-out'})
   fade.onfinish=()=>previous.remove()
  }
 }
 function render(first){
  grid.replaceChildren()
  for(const photo of photos){
   const cell=document.createElement('div'),img=new Image(),button=document.createElement('button')
   img.src=photo.src;img.alt=photo.name;img.loading='lazy'
   button.textContent='\u00d7'
   button.title='Remove '+photo.name
   button.setAttribute('aria-label',button.title)
   button.onclick=()=>change(async()=>{
    await storeChanges(store=>photo.file?store.delete(photo.id):store.put({id:photo.id,hidden:true}))
    photos=photos.filter(p=>p!==photo)
    if(photo.file)URL.revokeObjectURL(photo.src)
    render()
   })
   cell.append(img,button);grid.append(cell)
  }
  status.textContent=photos.length>1?photos.length+' pictures':photos.length?'One picture · Slideshow paused':'No pictures · Plain background'
  if(first||!photos.includes(active))display(first||photos[0])
  scheduleSlides()
  busy(false)
 }
 async function change(action){
  busy(true)
  try{await action()}catch{
   status.textContent='Could not save pictures. Check available space and storage access.'
   busy(false)
  }
 }
 function builtIn(p){return {...p,src:p.id}}
 function custom(p){return {...p,src:URL.createObjectURL(p.file)}}
 add.onclick=()=>picker.click()
 picker.onchange=()=>change(async()=>{
  const files=[...picker.files]
  picker.value=''
  status.textContent='Adding pictures...'
  const batch=new Map()
  let skipped=0
  for(const file of files){
   const id=JSON.stringify([file.name,file.size,file.lastModified])
   if(photos.some(p=>p.id===id)||batch.has(id)){skipped++;continue}
   const photo=custom({file,id,name:file.name})
   const probe=new Image()
   probe.src=photo.src
   try{await probe.decode();batch.set(id,photo)}
   catch{URL.revokeObjectURL(photo.src);skipped++}
  }
  const items=[...batch.values()]
  try{await storeChanges(store=>{for(const {id,name,file} of items)store.put({id,name,file})})}
  catch(error){for(const p of items)URL.revokeObjectURL(p.src);throw error}
  photos.unshift(...items)
  render(items[0])
  if(skipped)status.textContent+=' · Skipped '+skipped+' duplicate or unreadable file(s).'
 })
 restore.onclick=()=>change(async()=>{
  await storeChanges(store=>{for(const d of defaults)store.delete(d.id)})
  photos=[...defaults.map(builtIn),...photos.filter(p=>p.file)]
  render()
 })
 async function initPictures(){
  try{
   db=await new Promise((resolve,reject)=>{
    const open=indexedDB.open('percyBackgrounds',1)
    open.onupgradeneeded=()=>open.result.createObjectStore('photos',{keyPath:'id'})
    open.onsuccess=()=>resolve(open.result)
    open.onerror=()=>reject(open.error)
   })
   const records=await storeChanges()
   photos=records.filter(p=>p.file).map(custom).concat(defaults.filter(d=>!records.some(p=>p.id===d.id)).map(builtIn))
   render()
  }catch{
   photos=defaults.map(builtIn);render();busy(true)
   status.textContent='Picture storage unavailable. Showing default backgrounds.'
  }
 }
 initPictures()
}
