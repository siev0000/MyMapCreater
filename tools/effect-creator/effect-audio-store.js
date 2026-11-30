/* Per-effect audio overrides; repository defaults remain independent. */
const EffectAudioStore=(()=>{
const DB="myMapCreater.effect.audio",TABLE="settings",SCHEMA="effect-audio-overrides";
const clone=x=>JSON.parse(JSON.stringify(x)),validKey=k=>typeof k==="string"&&/^shader:[a-zA-Z0-9_-]{1,120}$/.test(k);
function parse(raw,valid,normalize){
 if(!raw||raw.schema!==SCHEMA||raw.version!==1||!Array.isArray(raw.entries)||raw.entries.length>20000)throw Error("効果音差分JSONの形式が不正です");
 const out=new Map();
 for(const e of raw.entries){
  if(!e||!validKey(e.key)||out.has(e.key)||!Array.isArray(e.tracks)||e.tracks.length>16)throw Error("不正または重複したエフェクトID");
  const tracks=normalize(e.tracks,valid);
  if(tracks.length!==e.tracks.length)throw Error("不明な音源または不正な設定: "+e.key);
  out.set(e.key,{key:e.key,tracks,status:e.status==="done"?"done":"edit",updatedAt:typeof e.updatedAt==="string"?e.updatedAt.slice(0,40):""});
 }return out;
}
function payload(map){return {schema:SCHEMA,version:1,entries:[...map.values()].sort((a,b)=>a.key.localeCompare(b.key)).map(clone)}}
function open(factory){
 if(!factory)return Promise.reject(Error("IndexedDBを利用できません"));
 return new Promise((resolve,reject)=>{const q=factory.open(DB,1);q.onupgradeneeded=()=>{if(!q.result.objectStoreNames.contains(TABLE))q.result.createObjectStore(TABLE,{keyPath:"key"})};q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error||Error("保存DBを開けません"));q.onblocked=()=>reject(Error("保存DBが他のタブで使用中です"))});
}
function transaction(db,mode,operation){return new Promise((resolve,reject)=>{const tx=db.transaction(TABLE,mode),s=tx.objectStore(TABLE);let request;try{request=operation(s)}catch(e){tx.abort();reject(e);return}tx.oncomplete=()=>resolve(request?.result);tx.onerror=()=>reject(tx.error||Error("保存に失敗"));tx.onabort=()=>reject(tx.error||Error("保存を中断"))})}
function create({valid,normalize,factory=globalThis.indexedDB}){
 let map=new Map(),db=null,error=null,queue=Promise.resolve();
 const init=open(factory).then(async x=>{db=x;const rows=await transaction(db,"readonly",s=>s.getAll());map=parse({schema:SCHEMA,version:1,entries:rows},valid,normalize)}).catch(e=>{error=e});
 function enqueue(op){const run=queue.then(async()=>{await init;return op()});queue=run.catch(()=>{});return run}
 async function persist(op){if(!db||error)throw error||Error("保存DBが利用できません");await transaction(db,"readwrite",op)}
 return {init,get error(){return error},get:k=>map.has(k)?clone(map.get(k)):null,entries:()=>[...map.values()].map(clone),export:()=>payload(map),flush:()=>queue,
 put(key,tracks,status="edit"){if(!validKey(key))return Promise.reject(Error("保存対象外のエフェクト"));const row={key,tracks:clone(tracks),status:status==="done"?"done":"edit",updatedAt:new Date().toISOString()};return enqueue(async()=>{map.set(key,row);await persist(s=>s.put(row));return clone(row)})},
 remove(key){return enqueue(async()=>{map.delete(key);await persist(s=>s.delete(key))})},
 import(raw){const incoming=parse(raw,valid,normalize);return enqueue(async()=>{for(const [k,v] of incoming)map.set(k,v);await persist(s=>{for(const row of incoming.values())s.put(row)});return incoming.size})}
 };
}
return {create,parse,payload,validKey};
})();
if(typeof module!=="undefined")module.exports=EffectAudioStore;
