{
 const byId=id=>document.getElementById(id)
 const clock=byId('clock'),dialog=byId('layouts'),choices=byId('clockChoices')
 const font=byId('clockFont'),color=byId('clockColor')
 const styles=['Classic','Reverse','Stacked','Split','Sidebar','Flip','Rail','Badge','Offset','Frame','Inline']
 const fonts={System:'system-ui',Serif:'Georgia,serif',Mono:'Consolas,monospace',Rounded:'"Arial Rounded MT Bold","Trebuchet MS",sans-serif',Bold:'"Arial Black",sans-serif',Script:'"Segoe Script",cursive',Narrow:'"Arial Narrow",sans-serif'}
 const defaults={face:'Classic',font:'System',color:'#ffffff'}
 let settings={...defaults}
 try{
  const saved=JSON.parse(localStorage.getItem('clockStyle'))
  if(styles.includes(saved?.face)&&Object.hasOwn(fonts,saved.font)&&/^#[0-9a-f]{6}$/i.test(saved.color))settings=saved
 }catch{}
 for(const name of Object.keys(fonts))font.add(new Option(name,name))
 const template='<div class="day"></div><div class="digits"><div class="part hour"></div><div class="colon">:</div><div class="part minute"></div></div>'
 clock.innerHTML=template
 for(const name of styles){
  const button=document.createElement('button')
  button.innerHTML='<div class="face" aria-hidden="true" data-face="'+name+'">'+template+'</div>'+name
  button.onclick=()=>{settings.face=name;apply();dialog.close()}
  choices.append(button)
 }
 function apply(save=true){
  clock.dataset.face=settings.face
  font.value=settings.font
  color.value=settings.color
  for(const el of [clock,choices]){
   el.style.setProperty('--clockFont',fonts[settings.font])
   el.style.setProperty('--clockInk',settings.color)
  }
  for(const button of choices.children)button.setAttribute('aria-pressed',button.firstChild.dataset.face===settings.face)
  if(save)try{localStorage.setItem('clockStyle',JSON.stringify(settings))}catch{notify('Clock settings apply only to this session')}
 }
 function updateClock(){
  const now=new Date()
  const date=now.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})
  const [hour,minute]=now.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}).split(':')
  for(const face of document.querySelectorAll('.face')){
   face.querySelector('.day').textContent=date
   face.querySelector('.hour').textContent=hour
   face.querySelector('.minute').textContent=minute
  }
  clearTimeout(updateClock.timer)
  updateClock.timer=setTimeout(updateClock,60000-now.getTime()%60000)
 }
 font.onchange=()=>{settings.font=font.value;apply()}
 color.oninput=()=>{settings.color=color.value;apply(false)}
 color.onchange=()=>{settings.color=color.value;apply()}
 byId('resetClock').onclick=()=>{settings={...defaults};apply()}
 apply(false)
 updateClock()
 document.addEventListener('visibilitychange',updateClock)
}
