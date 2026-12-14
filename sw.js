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
 if(path==='boot.js')body=(await body.text()).replace('<button data-speed="4">×3</button>','<button data-speed="4">×3</button><button data-speed="5">×5</button>').replaceAll('http://127.0.0.1:8765/',base).replace('c = A.includes(s) ? s : p()', 'c = "zh-Hans"')
 if(path==='bundle/app.4a1547283b.js'){
 const code=(await body.text()).trimEnd().replace('SPEEDS:[1,4],SPEED_PACE:{4:2.5}', 'SPEEDS:[1,4,5],SPEED_PACE:{4:2.5,5:5}')
 .replace('OFFLINE_MAX_MS:8*3600*1e3','OFFLINE_MAX_MS:24*3600*1e3')
 .replace('OFFLINE_STEP_MS:1500','OFFLINE_STEP_MS:130')
 .replace('js=t.ACTION_MS/pr(qe);function*F','js=t.ACTION_MS/5;function*F')
 .replaceAll('Ne.steps>2e5)break;yield','Ne.steps>665000)break;yield')
 body=code.endsWith('})();')?code.slice(0,-5)+';('+pocketPanel.toString()+')(a);})();':code
 }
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

function pocketPanel(app){
 const G=app.Game, key='gachamon-save-v1',backup='pc-local-undo-v1'
 const candy={'rare-candy':'神奇糖果','exp-candy-s':'经验糖果 S','exp-candy-m':'经验糖果 M','exp-candy-xl':'经验糖果 XL','exp-candy-big':'经验糖果特大'}
 const host=document.createElement('span')
 const root=host.attachShadow({mode:'open'})
 root.innerHTML=`<style>
 :host{display:inline-flex;flex:none}*{box-sizing:border-box;font:600 15px/1.4 system-ui;color:#f5f6ff;letter-spacing:0;text-align:left;text-transform:none}
 button,input,select{border:1px solid #505977;border-radius:11px;padding:10px;background:#252b40;min-height:42px;cursor:pointer}
 button{text-align:center}button:active{transform:translateY(1px)}button:disabled{opacity:.45}
 #open{width:34px;padding:0;min-height:34px;color:#ffde76;border:2px solid #464d69;font-size:11px;border-radius:9px;box-shadow:0 3px #101423}
 dialog{padding:17px;background:#181d2e;border:1px solid #454d69;border-radius:22px;width:min(94vw,390px);max-height:88dvh;overflow:auto;overscroll-behavior:contain;white-space:normal;margin:auto;position:fixed;inset:0;height:fit-content;box-shadow:0 12px 60px #0007}
 dialog::backdrop{background:#050812ac}
 header,nav,.line{display:flex;align-items:center;justify-content:space-between;gap:6px}strong{font-size:20px}nav{margin:12px 0}nav button{flex:1}button.on,#give,#star{background:#ffdc79;color:#332913;border:0}
 input,select,section button,#undo{width:100%;margin:4px 0;font-size:16px}small,#msg,#info{display:block;color:#bdc6e1;font-size:13px;margin:6px 0}#msg{color:#9aebba}#undo{font-size:13px;color:#cad3eb;background:transparent}
 .line{border-bottom:1px solid #353b54;padding:7px 0}.line img{height:25px;width:25px;object-fit:contain;image-rendering:pixelated}.line span{flex:1}.line b{color:#ffdf80}label{display:block;margin-top:9px}
 </style><button id="open" aria-label="单机修改器">修改</button>
 <dialog><header><strong>单机修改器</strong><button id="close">关闭</button></header>
 <nav><button id="mon" class="on">图鉴 · 闪光</button><button id="bag">糖果</button></nav>
 <section id="dexbox"><input type="search" placeholder="中文名或编号，例如 025" id="q">
 <select aria-label="宝可梦" id="id"></select><small id="info"></small><button id="dex">仅登记图鉴</button>
 <label>闪光等级 · 1–100<input type="number" inputmode="numeric" value="5" id="level"></label><button id="star">✦ 添加闪光到盒子</button></section>
 <section hidden id="sweets"><div id="stock"></div><label>糖果种类<select id="kind"></select></label>
 <label>每种添加数量<input id="count" type="number" inputmode="numeric" value="10" min="1" max="9999"></label>
 <button id="give">添加糖果</button></section>
 <div role="status" id="msg"></div><small>仅限单机 · 每次修改前保留一份最新存档</small>
 <button hidden id="undo">恢复上次修改前的存档</button></dialog>`
 const $=id=>root.getElementById(id),dlg=root.querySelector('dialog'),msg=t=>$('msg').textContent=t
 const insert=()=>{const ref=document.getElementById('save-btn');if(ref&&!host.isConnected)ref.before(host)}
 insert();if(!host.isConnected){const wait=setInterval(()=>{insert();if(host.isConnected)clearInterval(wait)},500)}
 const ids=Object.keys(candy)
 for(const k of ids){
 $('kind').add(new Option(candy[k],k))
 const row=document.createElement('div');row.className='line';row.innerHTML='<img alt="" src="assets/items/'+k+'.png"><span>'+candy[k]+'</span><b id="'+k+'"></b>';$('stock').append(row)
 }
 $('kind').add(new Option('全部五种','all'))
 const name=i=>window.I18N_DATA?.['zh-Hans']?.pokemon?.[i]?.[0]||G.DEX[i]?.name
 function check(){
 if(app.Cloud?.user||Object.keys(localStorage).some(k=>/^sb-.*-auth-token$/.test(k)&&localStorage.getItem(k)))throw Error('请只在本机离线存档中使用')
 if(!G.S?.trainer||!G.S?.mons?.length||G.S.v!==2||G.inSandbox()||app.TabLock?.lost)throw Error('请在单机游戏完成初始选择后使用')
 }
 function display(){
 const s=G.S,i=+$('id').value,own=s.mons.filter(m=>m.id===i)
 $('info').textContent=i?(s.dex[i]?'图鉴已登记':'图鉴未登记')+' · 已持有 '+own.length+' 只':'没有匹配项'
 $('dex').disabled=!i||!!s.dex[i];$('star').disabled=!i||own.some(m=>m.shiny)
 for(const k of ids)$(k).textContent='× '+G.itemCount(k)
 $('undo').hidden=!localStorage.getItem(backup)
 }
 function search(){
 const q=$('q').value.trim().replace(/^#/,'')
 $('id').replaceChildren()
 for(let i=1;i<=721;i++)if(G.DEX[i]&&(!q||Number(q)===i||name(i)?.includes(q)))$('id').add(new Option('#'+String(i).padStart(3,'0')+' '+name(i),i))
 display()
 }
 $('q').oninput=search;$('id').onchange=display
 $('open').onclick=()=>{try{check();if(!$('id').options.length)search();display();msg('');dlg.showModal()}catch(e){alert(e.message)}}
 $('close').onclick=()=>dlg.close()
 for(const t of ['mon','bag'])$(t).onclick=()=>{const bag=t==='bag';$('dexbox').hidden=bag;$('sweets').hidden=!bag;$('mon').classList.toggle('on',!bag);$('bag').classList.toggle('on',bag);display();msg('')}
 function run(mode){
 check()
 const s=G.S,i=+$('id').value,n=+$('count').value,lv=+$('level').value,k=$('kind').value,keys=k==='all'?ids:[k]
 if(mode==='undo'){
 const raw=localStorage.getItem(backup),old=JSON.parse(raw)
 if(!old||old.v!==2||!old.trainer||!Array.isArray(old.mons))throw Error('备份不可用')
 if(!confirm('恢复备份并重新载入游戏？修改后获得的进度也会回退。'))return
 localStorage.setItem(key,raw);G.stopSaving();localStorage.removeItem(backup);location.reload();return
 }
 let label,mon
 if(mode==='give'){
 if(!Number.isInteger(n)||n<1||n>9999||!keys.every(x=>ids.includes(x)&&Number.isSafeInteger(G.itemCount(x)+n)))throw Error('请输入 1–9999 的整数')
 label=(k==='all'?'五种糖果各':candy[k])+' +'+n
 }else{
 if(!i||!G.DEX[i])return
 if(mode==='star'){
 if(!Number.isInteger(lv)||lv<1||lv>100)throw Error('等级应为 1–100 的整数')
 if(s.mons.some(m=>m.id===i&&m.shiny)||G.storageFull())throw Error('已持有该闪光或盒子已满')
 mon=G.makeMon(i,lv,{shiny:true});if(!mon.shiny)throw Error('该形态无闪光')
 mon.reg=G.homeHere();label='添加闪光'+name(i)+' Lv.'+lv
 }else{if(s.dex[i])return;label='登记图鉴 · '+name(i)}
 }
 if(!confirm(label+'？'))return
 check();G.save()
 const before=localStorage.getItem(key)
 if(!before||before!==JSON.stringify(s))throw Error('暂时无法保存，请稍后再试')
 localStorage.setItem(backup,before)
 if(mode==='give')for(const x of keys)G.addItem(x,n)
 else{
 if(mon){s.mons.push(mon);if(Array.isArray(s.pcOrder))s.pcOrder.push(mon.uid)}
 G.registerDex(i,!!mon,G.homeHere())
 }
 G.save();display()
 if(localStorage.getItem(key)!==JSON.stringify(s))throw Error('修改尚未写入，请勿重复添加，检查剩余空间')
 msg('已完成 · '+label);app.App?.refresh?.()
 }
 for(const action of ['give','star','dex','undo'])$(action).onclick=()=>{try{run(action)}catch(e){msg(e.message)}}
}
