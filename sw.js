importScripts('./reader.js')
const base=self.registration.scope+'play/'
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
let data
self.addEventListener('message',()=>{data=null})
async function serve(url){
 let path=decodeURIComponent(url.slice(base.length).split('?')[0])||'index.html'
 if(!data){
 const r=await (await caches.open('pc-local-v1')).match('./local.zip')
 if(!r)return Response.redirect(self.registration.scope)
 data=archive(await r.arrayBuffer())
 }
 if(!data.has(path)&&/^assets\/trainers\/[\w-]+\.png$/.test(path)){
 const still=path.replace('trainers/','trainers/still/')
 if(data.has(still))path=still
 }
 if(!data.has(path)&&path.startsWith('assets/bg/'))return scenery(path)
 if(!data.has(path))return new Response('Missing file',{status:404})
 let body=await data.get(path)()
 if(path==='index.html')body=(await body.text()).replaceAll('"/boot.js"','"./boot.js"').replace('/manifest.webmanifest',self.registration.scope+'manifest.webmanifest')
 if(path==='boot.js')body=(await body.text()).replaceAll('http://127.0.0.1:8765/',base).replace('c = A.includes(s) ? s : p()', 'c = "zh-Hans"')
 const type={html:'text/html; charset=utf-8',js:'application/javascript',css:'text/css',png:'image/png',webp:'image/webp',jpg:'image/jpeg',svg:'image/svg+xml',json:'application/json',woff2:'font/woff2',mp3:'audio/mpeg'}[path.split('.').pop()]
 return new Response(body,{headers:{'Content-Type':type||'application/octet-stream','Cache-Control':'no-store'}})
}
self.addEventListener('fetch',e=>{if(e.request.url.startsWith(base))e.respondWith(serve(e.request.url))})

function scenery(path){
 const water=/sea-|mer-|berge|pontons|plage|archipel|ocean|iles-|cote-/.test(path), cave=/grotte|caverne|tunnel|souterrain|manoir/.test(path), hall=/arene|ligue|dojo|labo|maison|boutique|casino|centre-|musee|sylphe/.test(path)
 let seed=123
 for(const c of path)seed=(seed*31+c.charCodeAt(0))>>>0
 const rnd=n=>(seed=seed*16807%2147483647)%n
 let s='<svg xmlns="http://www.w3.org/2000/svg" width="710" height="400" viewBox="0 0 178 100" preserveAspectRatio="none" shape-rendering="crispEdges">'
 const box=(x,y,w,h,c)=>s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="#'+c+'"/>'
 box(0,0,178,100,cave?'393752':hall?'485675':'83c8ed')
 if(cave||hall){
 for(let x=0;x<178;x+=9){let y=hall?10:rnd(32);box(x,y,9,64,'646681');box(x,y,2,64,'86889e');if(cave)box(x,0,6,y+6,'272942');else if(x%27===0)box(x+2,16,5,18,'ffdb96')}
 }else{
 for(let i=0;i<7;i++){let x=rnd(175),y=6+rnd(26);box(x,y,18,3,'f7fbe9');box(x+4,y-3,9,4,'f7fbe9')}
 for(let x=0;x<178;x+=2){let y=39+Math.round(6*Math.sin(x/11)+4*Math.cos(x/7));box(x,y,2,30,'76adae');box(x,y+8+rnd(3),2,25,'50948b')}
 for(let x=0;x<178;x+=7){let y=40+rnd(10);box(x,y,9,23,'286859');box(x+2,y-3,5,5,'498653');box(x,y,7,4,'68a853');box(x+1,y,3,2,'9dcc60')}
 }
 box(0,58,178,42,water?'489ec0':cave?'716982':hall?'8b96ac':'91c75c')
 box(0,58,178,3,water?'92d8dd':cave||hall?'575b75':'5c9946')
 for(let i=0;i<115;i++){let x=rnd(178),y=62+rnd(39);box(x,y,water?6:2,1,i%2?(water?'a1e2ed':cave||hall?'aba5ac':'c0db6e'):(water?'377eab':cave||hall?'5a576a':'70ad4e'))}
 if(!water&&!hall&&!cave)for(let i=0;i<30;i++){let x=rnd(178),y=90+rnd(11);box(x,y,4,10,'59934c');box(x+1,y-2,1,3,'59934c');if(i%4===0)box(x,y-2,2,2,'ffda78')}
 return new Response(s+'</svg>',{headers:{'Content-Type':'image/svg+xml','Cache-Control':'no-store'}})
}
