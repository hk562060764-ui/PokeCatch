function archive(b){
 const v=new DataView(b),u=i=>v.getUint16(i,true),w=i=>v.getUint32(i,true),files=new Map()
 let end=b.byteLength-22
 while(end>=0&&w(end)!==0x06054b50)end--
 if(end<0||u(end+10)>12000)throw Error('请选择原始 ZIP 文件')
 let p=w(end+16),size=0
 for(let i=0;i<u(end+10);i++){
 if(w(p)!==0x02014b50)throw Error('ZIP 目录不完整')
 let path=new TextDecoder().decode(new Uint8Array(b,p+46,u(p+28))).replace(/^[^/]+\/(?=index\.html$|boot\.js$|bundle\/|assets\/)/,'')
 let offset=w(p+42),start=offset+30+u(offset+26)+u(offset+28),length=w(p+20),method=u(p+10)
 size+=w(p+24)
 if(size>90000000||start+length>b.byteLength)throw Error('文件过大或不完整')
 if(/^(index\.html$|boot\.js$|bundle\/|assets\/)/.test(path)&&!path.endsWith('/'))files.set(path,async()=>{
 const blob=new Blob([b.slice(start,start+length)])
 if(method===0)return blob
 if(method!==8)throw Error('压缩格式不支持')
 return new Response(blob.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob()
 })
 p+=46+u(p+28)+u(p+30)+u(p+32)
 }
 if(!files.has('index.html')||!files.has('boot.js')||![...files.keys()].some(k=>k.startsWith('bundle/app.')))throw Error('请选择 PokeCatch_V011.zip 游戏本体')
 return files
}
