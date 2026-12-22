const http=require('node:http'),fs=require('node:fs')
const types={png:'image/png',html:'text/html',js:'text/javascript',jpg:'image/jpeg',mp3:'audio/mpeg'}
const port=8176
http.createServer(async(req,res)=>{
 if(req.headers.host!=='127.0.0.1:'+port){res.writeHead(403).end();return}
 const url=new URL(req.url,'http://localhost')
 const file=url.pathname==='/'?'index.html':url.pathname.slice(1)
 if(!/^[a-z0-9-]+\.(html|js|png|jpg|mp3)$/.test(file))return res.writeHead(404).end()
 const path=__dirname+'/dist/'+file
 fs.stat(path,(err,{size}={})=>{
  if(err)return res.writeHead(404).end()
  const match=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range)
  const start=match?+match[1]:0,end=Math.min(size-1,Number(match?.[2]||size-1))
  if(start>end)return res.writeHead(416).end()
  if(match)res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size)
  res.writeHead(match?206:200,{'Content-Type':types[file.split('.')[1]],'Content-Length':end-start+1,'Accept-Ranges':'bytes'})
  fs.createReadStream(path,{start,end}).pipe(res)
 })
}).on('error',e=>{if(e.code!=='EADDRINUSE')throw e}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port))
