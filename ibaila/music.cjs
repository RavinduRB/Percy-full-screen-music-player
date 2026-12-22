const fs=require('fs')
for(let j=0;j<6;j++){
const rate=32000,b=Buffer.alloc(rate*2*72),step=[.5,.45,.6,.375,.48,.4][j]
for(let i=0;i<b.length/2;i++){
 let t=i/rate,n=Math.floor(t/step),v=0
 for(let k=0;k<8&&k<=n;k++){
 let m=n-k,x=t-m*step,r=[0,-5,-3,-7][m>>3&3]+j-3
 let f=2*Math.PI*110*2**((r+[0,7,15,19,22,19,15,7][m*(j%2?3:1)%8])/12)
 v+=(Math.sin(f*x)+.26*Math.sin(2.003*f*x))*Math.exp(-2*x)*(1-Math.exp(-45*x))
 if(!(m%4))v+=.8*Math.sin(f*x/2)*Math.exp(-1.6*x)*(1-Math.exp(-22*x))
 }
 b.writeInt16LE(10500*Math.tanh(v)*Math.min(1,72-t),i*2)
}
fs.writeFileSync('loop.raw',b)
require('child_process').execFileSync('ffmpeg',['-loglevel','error','-f','s16le','-ar','32000','-i','loop.raw','dist/'+j+'.mp3'])
}
fs.unlinkSync('loop.raw')
