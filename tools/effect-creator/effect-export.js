const EffectExport=(()=>{
// File labels are separate from project IDs and image contents.
// Export only the asset label. Technical descriptions and revision tags remain in catalog/manifest metadata.
function assetName(value){return String(value||"").normalize("NFC")
 .replace(/[（(][^（）()]*?(?:表示用|調整)[^（）()]*?[）)]/g,"")
 .replace(/[（(](?:試作|雷魔法方式|巨大雷噴流方式)[）)]/g,"")
 .replace(/\s*(?:\[\s*v\d+(?:\.\d+)*\s*\]|［\s*v\d+(?:\.\d+)*\s*］|[（(]\s*v\d+(?:\.\d+)*\s*[）)])/gi,"")
 .replace(/\s+v\d+(?:\.\d+)*(?=\s*$)/gi,"")
 .replace(/\s*[／/]\s*/g,"・").replace(/\s*＋\s*/g,"＋").trim();}
function magicName(r){if(!r||typeof r.name!=="string")return "";const name=assetName(r.name);if(!name)return "";const label={activation:"発動",sustain:"持続",attack:"攻撃"}[r.variant];return label&&!name.endsWith("（"+label+"）")&&!name.endsWith("("+label+")")?name+"（"+label+"）":name;}
function recordName(r,category=""){const name=category==="magic"?magicName(r):typeof r?.name==="string"?assetName(r.name):"";return name&&category==="physical"&&r.attackCount===1&&!name.endsWith("（1回）")?name+"（1回）":name;}
function safeName(value){let s=Array.from(String(value||"").normalize("NFC").replace(/[<>:"/\\|?*\u0000-\u001f\u007f]/g,"_").replace(/^[ .]+|[ .]+$/g,"")).slice(0,64).join("").replace(/[ .]+$/g,"");if(/^(?:CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)/i.test(s))s="_"+s;return s||"effect";}
function prefixFor(p,name){return safeName(name)+(p.physicalDepthSide?"-"+safeName(name?({front:"前面",back:"背面",hit:"ヒット"}[p.physicalDepthSide]||p.physicalDepthSide):p.physicalDepthSide):"");}
function download(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000)}
function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function blob(c,type='image/png'){return new Promise((resolve,reject)=>c.toBlob(b=>b&&b.type===type?resolve(b):reject(Error('出力形式に未対応、または画像生成失敗: '+type)),type,.9))}
function frame(p,i,c=canvas(p.width,p.height)){EffectEngine.draw(c.getContext('2d'),p,i/p.fps);return c}
function crc32(a){let c=0xffffffff;for(const v of a){c^=v;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0)}return (c^0xffffffff)>>>0}
function zip(files){const parts=[],central=[];let offset=0,total=0;const enc=new TextEncoder();for(const f of files){let n=enc.encode(f.name),a=f.bytes,crc=crc32(a),h=new Uint8Array(30+n.length),v=new DataView(h.buffer);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint32(14,crc,true);v.setUint32(18,a.length,true);v.setUint32(22,a.length,true);v.setUint16(26,n.length,true);h.set(n,30);let d=new Uint8Array(46+n.length),dv=new DataView(d.buffer);dv.setUint32(0,0x02014b50,true);dv.setUint16(4,20,true);dv.setUint16(6,20,true);dv.setUint16(8,0x800,true);dv.setUint32(16,crc,true);dv.setUint32(20,a.length,true);dv.setUint32(24,a.length,true);dv.setUint16(28,n.length,true);dv.setUint32(42,offset,true);d.set(n,46);parts.push(h,a);central.push(d);offset+=h.length+a.length;total+=d.length}let end=new Uint8Array(22),e=new DataView(end.buffer);e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,total,true);e.setUint32(16,offset,true);return new Blob([...parts,...central,end],{type:'application/zip'})}
async function run(p,kind,current,progress,provider,name){const prefix=prefixFor(p,name);const a=EffectEngine.plan(p);let c=canvas(p.width,p.height);const getFrame=async i=>provider?await provider(p,i,c):frame(p,i,c);if(kind==='png'){download(await blob(await getFrame(current)),prefix+'-'+String(current+1).padStart(3,'0')+'.png');return}
if(kind==='zip'){if(a.frames*p.width*p.height>100000000)throw Error('連番出力が大きすぎます。解像度・時間・FPSを下げてください');let files=[];for(let i=0;i<a.frames;i++){let b=await blob(await getFrame(i));files.push({name:prefix+'-'+String(i+1).padStart(4,'0')+'.png',bytes:new Uint8Array(await b.arrayBuffer())});progress(i+1,a.frames)}download(zip(files),prefix+'-frames.zip');return}
if(a.width>16384||a.height>16384||a.width*a.height>32000000)throw Error('シートが大きすぎます。列数や解像度を変更してください');let sheet=canvas(a.width,a.height),ctx=sheet.getContext('2d');for(let i=0;i<a.frames;i++){ctx.drawImage(await getFrame(i),i%a.cols*p.width,Math.floor(i/a.cols)*p.height);if(i%10===0){progress(i+1,a.frames);await new Promise(r=>setTimeout(r,0))}}let webp=kind==='webp';download(await blob(sheet,webp?'image/webp':'image/png'),prefix+'-'+a.cols+'x'+a.rows+(webp?'.webp':'.png'))}
async function packageExport(p,progress,provider,wav,settings,sources,name){
 const prefix=prefixFor(p,name),imageName=name?prefix+'.png':'effect.png';
 const a=EffectEngine.plan(p);if(a.width>16384||a.height>16384||a.width*a.height>32000000)throw Error("シートが大きすぎます。列数や解像度を変更してください");
 const c=canvas(p.width,p.height),sheet=canvas(a.width,a.height),ctx=sheet.getContext("2d");
 for(let i=0;i<a.frames;i++){ctx.drawImage(await provider(p,i,c),i%a.cols*p.width,Math.floor(i/a.cols)*p.height);if(i%10===0){progress(i+1,a.frames);await new Promise(r=>setTimeout(r,0))}}
 const enc=new TextEncoder(),png=new Uint8Array(await (await blob(sheet)).arrayBuffer());
 download(zip([{name:imageName,bytes:png},{name:"effect-audio.wav",bytes:wav},{name:"effect.json",bytes:enc.encode(JSON.stringify(settings,null,2))},{name:"audio-sources.json",bytes:enc.encode(JSON.stringify(sources,null,2))}]),prefix+"-package.zip");
}
return {run,download,zip,crc32,package:packageExport,magicName,recordName,assetName,safeName,prefixFor};})();
if(typeof module!=='undefined')module.exports=EffectExport;