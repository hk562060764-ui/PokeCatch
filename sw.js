importScripts('./reader.js')
const base=self.registration.scope+'play/'
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
let data
self.addEventListener('message',()=>{data=null})
async function serve(url){
 let path=decodeURIComponent(url.slice(base.length).split('?')[0])||'index.html'
 if(url.includes('?clock='))return new Response(null,{headers:{Date:new Date().toUTCString(),'Cache-Control':'no-store'}})
 if(!data){
 const r=await (await caches.open('pc-local-v1')).match('./local.zip')
 if(!r)return Response.redirect(self.registration.scope)
 data=archive(await r.arrayBuffer())
 }
 if(!data.has(path)){
 const m=path.match(/^assets\/pokemon\/(?:art|anim)\/(shiny\/)?(?:still\/)?(\d+)\.(?:png|gif|webp)$/)
 if(m){
 const alt='assets/pokemon/'+(m[1]||'')+m[2]+'.png'
 if(data.has(alt))path=alt
 }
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
 if(path==='bundle/app.4a1547283b.js'){
 const code=(await body.text()).trimEnd() 
 // V011 local ZIP only. Omit the timed text/image corruption observers.
 .replace(/\(\(\)=>\{const \w+=a,\w+=document,\w+=Symbol\.for\("otrorr"\);[^]{1,7000}?addEventListener\("DOMContentLoaded",\w+,\{once:!0\}\)\}\)\(\);/g,'')
 .replace('function ta(){q(),ia(),a.TabLock','function ta(){ia(),a.TabLock')
 .replace('os(h)?en(nn(h.id)).bonus:', 'os(h)?Math.max(t.SHINY_STAT_BONUS,en(nn(h.id)).bonus):')
 .replace('OFFLINE_MAX_MS:8*3600*1e3','OFFLINE_MAX_MS:24*3600*1e3')
 .replace('+i.speed==2&&(i.speed=4)','+i.speed===5&&(i.speed=1),+i.speed==2&&(i.speed=4)')
 .replace('try{await Fo(Gs)}catch(un)', 'try{await localEffect(Gs,()=>Fo(Gs))}catch(un)')
 .replace('const ns=3e4;async function Ms()',localEffect.toString()+';const ns=3e4;async function Ms()')
 .replace('async function os(Ps){if(ss||a.TabLock?.lost)return;', 'document.addEventListener("pc-resume-local",()=>{if(!a.Cloud?.user&&!document.hidden&&!a.CatchUp?.held&&!a.TabLock?.lost)os(B.S.lastTick)});async function os(Ps){if(ss||a.TabLock?.lost)return;')
 .replace('>ns){await it(500),s=xe.time();continue}', '>ns){await it(500);if(!document.hidden&&!a.Cloud?.user&&!a.CatchUp?.held&&!a.TabLock?.lost&&xe.time()-(xe.S.lastTick??xe.time())>ns&&xe.teamMons().length){document.dispatchEvent(new Event("pc-resume-local"));await it(5000)}s=xe.time();continue}')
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

async function localEffect(event,run){
 if(!['attack','send','allyKo','enemyKo','fled','status','reveal','battleStart','capture','rage'].includes(event.type))return run()
 let timer
 try{
 await Promise.race([run(),new Promise((_,fail)=>{
 let ticks=0
 timer=setInterval(()=>{
 if(document.hidden||document.querySelector('.modal,dialog[open]'))return
 if(++ticks>=20)fail(Error('Battle animation timeout: '+event.type))
 },1000)
 })])
 }finally{clearInterval(timer)}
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
 <nav><button id="mon" class="on">图鉴 · 闪光</button><button id="bag">道具 · 糖果</button></nav>
 <section id="dexbox"><input type="search" placeholder="中文名或编号，例如 025" id="q">
 <select aria-label="宝可梦" id="id"></select><small id="info"></small><button id="dex">仅登记图鉴</button>
 <label>闪光等级 · 1–100<input type="number" inputmode="numeric" value="5" id="level"></label><button id="star">✦ 添加闪光到盒子</button></section>
 <section hidden id="sweets"><label>选择道具<select id="kind"></select></label><div id="stock"></div>
 <label>每种添加数量<input id="count" type="number" inputmode="numeric" value="10" min="1" max="99999999"></label>
 <button id="give">添加道具</button></section>
 <div role="status" id="msg"></div><small>仅限单机 · 每次修改前保留一份最新存档</small>
 <div style="display:flex;gap:6px;margin-top:8px"><button style="flex:1" id="unova">解锁至合众</button><button style="flex:1" id="resume">恢复战斗</button></div>
 <button hidden id="restoreMap" style="width:100%;margin-top:8px">恢复解锁前存档</button>
 <button hidden id="undo">恢复上次修改前的存档</button></dialog>`
 const $=id=>root.getElementById(id),dlg=root.querySelector('dialog'),msg=t=>$('msg').textContent=t
 const insert=()=>{const ref=document.getElementById('save-btn');if(ref&&!host.isConnected)ref.before(host)}
 insert();if(!host.isConnected){const wait=setInterval(()=>{insert();if(host.isConnected)clearInterval(wait)},500)}
 const berries={'berry-oran':'橙橙果','berry-pecha':'桃桃果','berry-sitrus':'文柚果','razz-berry':'蔓莓果','golden-razz-berry':'金色蔓莓果','cheri-berry':'樱子果','bluk-berry':'墨莓果','nanab-berry':'蕉香果','enigma-berry':'谜芝果','pinap-berry':'凰梨果','lansat-berry':'兰萨果','starf-berry':'星桃果','rowap-berry':'雾莲果','pomeg-berry':'榴石果','belue-berry':'靛莓果'}
 const goods={money:'金币（当前钱包）','event-shard':'地下通道碎片（神奥）','master-ball':'大师球',...berries,...candy}
 const ids=Object.keys(goods)
 const wallet=(x,fn)=>x==='event-shard'?G.withWallet(G.groupOf('sinnoh'),fn):fn()
 const stock=x=>wallet(x,()=>x==='money'?G.S.money:G.itemCount(x))
 const selected=k=>k==='all'?Object.keys(candy):k==='fruit'?Object.keys(berries):[k]
 for(const k of ids){
 if(k==='berry-oran')$('kind').add(new Option('全部 15 种树果','fruit'))
 if(k==='rare-candy')$('kind').add(new Option('全部 5 种糖果','all'))
 $('kind').add(new Option(goods[k],k))
 }
 $('kind').onchange=()=>{display();msg('')}
 const name=i=>window.I18N_DATA?.['zh-Hans']?.pokemon?.[i]?.[0]||G.DEX[i]?.name
 function check(){
 if(app.Cloud?.user||Object.keys(localStorage).some(k=>/^sb-.*-auth-token$/.test(k)&&localStorage.getItem(k)))throw Error('请只在本机离线存档中使用')
 if(!G.S?.trainer||!G.S?.mons?.length||G.S.v!==2||G.inSandbox()||app.TabLock?.lost)throw Error('请在单机游戏完成初始选择后使用')
 }
 function display(){
 const s=G.S,i=+$('id').value,own=s.mons.filter(m=>m.id===i)
 $('info').textContent=i?(s.dex[i]?'图鉴已登记':'图鉴未登记')+' · 已持有 '+own.length+' 只':'没有匹配项'
 $('dex').disabled=!i||!!s.dex[i];$('star').disabled=!i||own.some(m=>m.shiny)
 $('stock').textContent='当前持有 · '+selected($('kind').value).map(x=>goods[x]+' × '+stock(x)).join('，')
 $('restoreMap').hidden=!localStorage.getItem('pc-map-backup-16')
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
 const s=G.S,i=+$('id').value,n=+$('count').value,lv=+$('level').value,k=$('kind').value,keys=selected(k)
 if(mode!=='resume'&&app.CatchUp?.held)throw Error('正在结算，若长时间无响应请点恢复战斗')
 if(['unova','resume','restoreMap'].includes(mode)){
 const mapKey='pc-map-backup-16'
 if(mode==='resume'){
 const held=app.CatchUp?.held
 if(!confirm(held?'结算尚未结束。恢复将读取最近一次已保存的进度，跳过未完成的离线结算并重开当前遭遇。未保存的进度可能丢失，继续吗？':'备份后重开当前遭遇，保留章节和队伍。继续吗？'))return
 check()
 if(!held)G.save()
 const raw=localStorage.getItem(key),copy=JSON.parse(raw)
 if(!copy?.adv||copy.v!==2||!copy.trainer||!copy.mons?.length||(!held&&raw!==JSON.stringify(s)))throw Error('未找到可安全恢复的存档')
 localStorage.setItem(backup,raw)
 copy.lastTick=G.time()
 copy.adv.paused=false
 copy.adv.speed=1
 if(!copy.adv.pending)copy.adv.battle=null
 localStorage.setItem(key,JSON.stringify(copy))
 G.stopSaving()
 location.reload()
 return
 }
 if(mode==='restoreMap'){
 const raw=localStorage.getItem(mapKey),old=JSON.parse(raw)
 if(old?.v!==2||!old.adv||!old.trainer)throw Error('没有可恢复的存档')
 if(!confirm('恢复解锁前存档？后续进度会回退。'))return
 check();G.save();localStorage.setItem(backup,localStorage.getItem(key));localStorage.setItem(key,raw);G.stopSaving();location.reload();return
 }
 const map=mode==='unova'
 if(!confirm(map?'解锁关都、城都、丰缘、神奥和合众主线章节、徽章及联盟。保留队伍与图鉴，备份后重载。':'保存并重新加载当前战斗？不会重置章节。'))return
 check();G.save()
 const raw=localStorage.getItem(key)
 if(!raw||raw!==JSON.stringify(s))throw Error('存档正忙，请稍后再试')
 const copy=JSON.parse(raw),adv=copy.adv
 if(!adv)throw Error('尚无冒险记录')
 if(map){
 const story=app.STORY,regions=['kanto','johto','hoenn','sinnoh','unova']
 const chapters=regions.flatMap(r=>story.chaptersOf(r))
 if(!regions.every(r=>story.chaptersOf(r).length))throw Error('当前版本章节不完整')
 copy.travel={...copy.travel,to:[...new Set([...(copy.travel?.to||[]),...regions.slice(1)])],at:copy.travel?.at||Date.now()}
 adv.unlocked=Math.max(adv.unlocked||0,...chapters)
 const badges=new Set(adv.badges||[])
 for(const ch of chapters)for(const step of story.CHAPTERS[ch].steps||[]){
 if(step.kind==='gym'&&step.badge)badges.add(step.badge)
 }
 adv.badges=[...badges]
 if(!localStorage.getItem(mapKey))localStorage.setItem(mapKey,raw)
 }
 adv.paused=false
 if(adv.speed===5||!map)adv.speed=1
 localStorage.setItem(backup,raw)
 localStorage.setItem(key,JSON.stringify(copy));G.stopSaving();location.reload();return
 }
 if(mode==='undo'){
 const raw=localStorage.getItem(backup),old=JSON.parse(raw)
 if(!old||old.v!==2||!old.trainer||!Array.isArray(old.mons))throw Error('备份不可用')
 if(!confirm('恢复备份并重新载入游戏？修改后获得的进度也会回退。'))return
 localStorage.setItem(key,raw);G.stopSaving();localStorage.removeItem(backup);location.reload();return
 }
 let label,mon
 if(mode==='give'){
 if(!Number.isInteger(n)||n<1||n>(k==="money"?99999999:9999)||!keys.every(x=>ids.includes(x)&&Number.isSafeInteger(stock(x)+n)))throw Error(k==='money'?'请输入 1–99999999 的整数':'请输入 1–9999 的整数')
 label=(k==='all'?'五种糖果各':k==='fruit'?'15 种树果各':goods[k])+' +'+n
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
 if(mode==='give')for(const x of keys)wallet(x,()=>x==='money'?G.moneyIn(n):G.addItem(x,n))
 else{
 if(mon){s.mons.push(mon);if(Array.isArray(s.pcOrder))s.pcOrder.push(mon.uid)}
 G.registerDex(i,!!mon,G.homeHere())
 }
 G.save();display()
 if(localStorage.getItem(key)!==JSON.stringify(s))throw Error('修改尚未写入，请勿重复添加，检查剩余空间')
 msg('已完成 · '+label);app.App?.refresh?.()
 }
 for(const action of ['give','star','dex','undo','resume','unova','restoreMap'])$(action).onclick=()=>{try{run(action)}catch(e){msg(e.message)}}
}

