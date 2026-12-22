// Slots run from -2 to +2. Coordinates are measured in card widths.
// Each pose is [x, y, scale, rotation, perspective angle].
const albumLayouts={
 Classic:(j,a)=>[j*.72,0,1-a*.13],
 Gallery:j=>[j*.92,0,.87],
 Fan:(j,a)=>[j*.57,a*a*.085-.13,1-a*.08,j*13],
 Spotlight:(j,a)=>[j*.8,0,[1.15,.56,.4][a]],
 Vinyl:(j,a)=>[j*.85,0,1-a*.12],
 Cascade:(j,a)=>[j*.58,j*.16,1-a*.09,-7],
 Arch:(j,a)=>[j*.79,a*a*.13-.2,.83,j*12],
 Valley:(j,a)=>[j*.77,.22-a*a*.14,.86,-j*11],
 Tiles:(j,a)=>j?[Math.sign(j)*.87,a===1?-.3:.3,.56]:[0,0,1.1],
 Wings:(j,a)=>[j*.76,0,1-a*.07,0,Math.sign(j)*52],
 Stack:(j,a)=>[j*.26,-a*.09+.08,1-a*.05,j*6]
}
function positionCard(card){
 const j=Number(card.dataset.slot)
 const [x,y,scale,angle=0,yaw=0]=albumLayouts[deck.dataset.layout](j,Math.abs(j))
 card.style.setProperty('--lx',x)
 card.style.setProperty('--ly',y)
 card.style.setProperty('--zoom',scale)
 card.style.setProperty('--tilt',angle+'deg')
 card.style.setProperty('--yaw',yaw+'deg')
}
{
 const dialog=$('layouts')
 let selected='Classic'
 try{
  const savedLayout=localStorage.getItem('albumLayout')
  if(Object.hasOwn(albumLayouts,savedLayout))selected=savedLayout
 }catch{}
 deck.dataset.layout=selected
 for(const [name,pose] of Object.entries(albumLayouts)){
  const button=document.createElement('button')
  const shapes=[-2,2,-1,1,0].map(j=>{
   const [x,y,scale,angle=0,yaw=0]=pose(j,Math.abs(j))
   const width=22*Math.cos(yaw*Math.PI/180)
   const color=['#ffafcf','#aba1d3','#716b90'][Math.abs(j)]
   const radius=name==='Vinyl'?11:3
   return '<rect x="'+(-width/2)+'" y="-11" width="'+width+'" height="22" rx="'+radius+'" fill="'+color+'" transform="translate('+(60+x*24)+' '+(27+y*24)+') rotate('+angle+') scale('+scale+')"/>'
  })
  button.innerHTML='<svg viewBox="0 0 120 54" aria-hidden="true">'+shapes.join('')+'</svg>'+name
  button.setAttribute('aria-pressed',name===selected)
  button.onclick=()=>{
   deck.dataset.layout=name
   for(const card of deck.children)positionCard(card)
   for(const option of $('choices').children)option.setAttribute('aria-pressed',option===button)
   try{localStorage.setItem('albumLayout',name)}catch{notify('Layout changed for this session only')}
   dialog.close()
  }
  $('choices').append(button)
 }
 const modes=[...$('layoutMode').children]
 for(const mode of modes)mode.onclick=()=>{
  for(const option of modes){
   option.setAttribute('aria-pressed',option===mode)
   $(option.getAttribute('aria-controls')).hidden=option!==mode
  }
 }
 $('chooseLayout').onclick=()=>{
  modes[0].click()
  dialog.showModal()
  $('choices').querySelector('[aria-pressed=true]').focus()
 }
 $('closeLayouts').onclick=()=>dialog.close()
 dialog.addEventListener('close',()=>$('moreActions').focus())
}
