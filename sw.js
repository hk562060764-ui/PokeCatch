importScripts('./reader.js')
const base=self.registration.scope+'play/'
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
let data
self.addEventListener('message',()=>{data=null})
async function serve(url){
 const path=decodeURIComponent(url.slice(base.length).split('?')[0])||'index.html'
 if(!data){
 const r=await (await caches.open('pc-local-v1')).match('./local.zip')
 if(!r)return Response.redirect(self.registration.scope)
 data=archive(await r.arrayBuffer())
 }
 if(!data.has(path))return new Response('Missing file',{status:404})
 let body=await data.get(path)()
 if(path==='index.html')body=(await body.text()).replaceAll('"/boot.js"','"./boot.js"')
 if(path==='boot.js')body=(await body.text()).replaceAll('http://127.0.0.1:8765/',base).replace('c = A.includes(s) ? s : p()', 'c = "zh-Hans"')
 const type={html:'text/html; charset=utf-8',js:'application/javascript',css:'text/css',png:'image/png',webp:'image/webp',jpg:'image/jpeg',svg:'image/svg+xml',json:'application/json',woff2:'font/woff2',mp3:'audio/mpeg'}[path.split('.').pop()]
 return new Response(body,{headers:{'Content-Type':type||'application/octet-stream','Cache-Control':'no-store'}})
}
self.addEventListener('fetch',e=>{if(e.request.url.startsWith(base))e.respondWith(serve(e.request.url))})
