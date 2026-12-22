const fs=require('fs')
let h=fs.readFileSync('index.html','utf8')
.replace('left:59%;top:56%','left:50%;top:50%')
.replace(/<section>.*<\/section>/,'').replace(/function clock.*\r?\nclock.*$/m,'')
.replace('<aside>','<aside hidden>').replace('<strong>iBaila<b>.</b></strong>','')
.replaceAll('iBaila','Percy')
.replace('＋ Add music','Local files').replace('<nav>','<nav><button id="addLink" class="glass">＋ Add link</button><button id="sync" class="glass" title="Use this tab’s audio for the golden frame">Beat sync</button>')
.replace('</style>',`
[hidden],#queue{display:none!important}
#media{position:fixed;inset:0;background:black;display:grid;place-items:center}
#media iframe{width:100%;height:100%;border:none}
#media.yt{filter:brightness(.5);pointer-events:none}
#media:not(.yt) iframe{width:min(90vw,660px);height:min(52vh,400px)}
body:has(#media:not(.yt):not([hidden])) main{display:none}
header{position:relative;z-index:3}
nav{flex-wrap:wrap;gap:6px}
nav button{font-size:14px;padding:9px}
#edge{position:fixed;inset:0;pointer-events:none;z-index:20;opacity:0;
 box-shadow:inset 0 0 2px 2px #fff6ac,inset 0 0 9px 3px #ffcb32,inset 0 0 28px 6px #ffad0088,inset 0 0 70px #ff970047;
 background:radial-gradient(ellipse 42% 12px at 30% 0,#fff7a6,transparent),radial-gradient(ellipse 48% 14px at 70% 100%,#ffd544,transparent)}
dialog{background:#191728;color:white;border:1px solid #ffffff40;border-radius:22px;width:min(92vw,470px)}
dialog input{width:100%;height:44px;background:#ffffff15;border:1px solid #ffffff40;border-radius:10px;padding:8px;margin:6px 0;cursor:text}
dialog::backdrop{background:#0009}
#notice{position:fixed;bottom:24%;left:50%;transform:translateX(-50%);padding:12px;background:#171422;border-radius:15px;z-index:6}
@media(max-width:550px){header{padding:12px 5px}nav button,#add{font-size:12px;padding:7px}}
</style>
<div id="edge" aria-hidden="true"></div><div id="media" hidden></div><div id="notice" role="status" hidden></div>
<dialog id="connect"><form id="paste"><h3>Add a music link<button type="button" id="cancel">✕</button></h3><input id="custom" placeholder="Title (optional)"><input id="url" required type="url" placeholder="Paste music URL"><button class="glass">Add link</button><p id="error"></p></form></dialog>`)
.replace('const songs=', 'const demos=')
.replace('let index=0','</script><script src=library.js></script><script src=bootstrap.js></script><script src=beat.js></script><script>'+'\nlet index=0')
.replace('index=(i+songs','stopMedia();index=(i+songs')
.replace('audio.src=s.src;','if(s.src)audio.src=s.src;')
.replace('if(start)run()',"$('sync').hidden=!songs[index].url;state();if(start)run()")
.replace('function run(){audio.play()', 'function run(){if(current().url)return stream();localBeat();audio.play()')
.replace('function toggle(){audio.paused','function toggle(){if(current().url)return player?(playing?player.pauseVideo():player.playVideo()):media.hidden?stream():stopMedia();audio.paused')
.replace('function state(){audio.paused','function state(){(current().url?!playing:audio.paused)')
.replace("onloadedmetadata=()=>{","onloadedmetadata=()=>{if(current().url)return;")
.replace("oninput=()=>audio.currentTime=", "oninput=()=>player?player.seekTo(+$('seek').value,true):audio.currentTime=")
.replace('audio.onvolumechange=()=>icon','audio.onvolumechange=()=>{volumeSync();icon').replace("\n$('volume').oninput","}\n$('volume').oninput")
.replace("if(e.target.matches","if($('connect').open||e.target.matches")
.replace('select(0,false)','startPlayer()')
fs.writeFileSync('index.html',h)

