/* Effect audio tracks: shared sound-creator catalogue; no asset duplication. */
const EffectAudio=(()=>{
const MAX=16, RATE=44100;
const PREVIEW_KEY="myMapCreater.effect.audio.enabled.v1";
function previewPreference(storage){
 if(storage===undefined){try{storage=globalThis.localStorage}catch{storage=null}}
 return {read(){try{return storage?.getItem(PREVIEW_KEY)!=="false"}catch{return true}},write(v){try{storage?.setItem(PREVIEW_KEY,v?"true":"false")}catch{}}};
}
const finite=(v,d,min,max)=>Number.isFinite(Number(v))?Math.min(max,Math.max(min,Number(v))):d;
function catalog(synth,external){return [...Object.entries(synth.presets).map(([id,p])=>({id:"synth:"+id,name:p.name,category:"自作",search:id+" "+p.name})),...external.map(p=>({id:"external:"+p.id,name:p.name,category:p.category+" / "+p.group,search:[p.id,p.name,p.category,p.group,p.related,p.author].join(" "),path:p.path}))]}
function normalize(raw,valid){return Array.isArray(raw)?raw.slice(0,MAX).filter(t=>t&&typeof t.id==="string"&&valid.has(t.id)).map(t=>({id:t.id,start:finite(t.start,0,0,5),end:finite(t.end,5,0,5),volume:finite(t.volume,.8,0,1),rate:finite(t.rate,1,.25,4),loop:t.loop===true,sourceStart:finite(t.sourceStart,0,0,600),sourceEnd:finite(t.sourceEnd,0,0,600),fadeIn:finite(t.fadeIn,0,0,5),fadeOut:finite(t.fadeOut,0,0,5),echoDelay:finite(t.echoDelay,.2,.01,2),echoMix:finite(t.echoMix,0,0,1),echoFeedback:finite(t.echoFeedback,.35,0,.85)})).filter(t=>t.end>t.start&&(t.sourceEnd===0||t.sourceEnd>t.sourceStart)):[]}
function processTrack(t,b,duration,rate=44100){
 const first=Math.round(t.start*rate),last=Math.min(Math.round(duration*rate),Math.round(t.end*rate)),n=Math.max(0,last-first),out=new Float32Array(n);
 if(!b?.length||!n)return out;
 const lo=Math.min(b.length,Math.round(finite(t.sourceStart,0,0,600)*rate)),hi=t.sourceEnd>0?Math.min(b.length,Math.round(t.sourceEnd*rate)):b.length,len=hi-lo;
 if(len<=0)return out;
 const speed=finite(t.rate,1,.25,4),dryLength=t.loop?n:Math.min(n,Math.ceil(len/speed));
 const fadeIn=finite(t.fadeIn,0,0,5)*rate,fadeOut=finite(t.fadeOut,0,0,5)*rate,delay=Math.max(1,Math.round(finite(t.echoDelay,.2,.01,2)*rate)),wet=finite(t.echoMix,0,0,1),feedback=finite(t.echoFeedback,.35,0,.85);
 for(let i=0;i<dryLength;i++){let p=i*speed;if(t.loop)p%=len;const k=Math.floor(p),next=t.loop?(k+1)%len:Math.min(k+1,len-1);let v=(b[lo+k]+(b[lo+next]-b[lo+k])*(p-k))*t.volume;if(fadeIn>0)v*=Math.min(1,i/fadeIn);if(fadeOut>0)v*=Math.min(1,(dryLength-1-i)/fadeOut);out[i]=v;}
 if(wet>0){const dry=out.slice(),echo=new Float32Array(n);for(let i=delay;i<n;i++){echo[i]=dry[i-delay]+echo[i-delay]*feedback;out[i]+=echo[i]*wet;}if(fadeOut>0)for(let i=0;i<n;i++){const envelope=Math.min(1,(n-1-i)/fadeOut);out[i]=dry[i]+(out[i]-dry[i])*envelope;}}
 return out;
}
function mix(tracks,buffers,duration,rate=44100){const out=new Float32Array(Math.round(duration*rate));for(let j=0;j<tracks.length;j++){const t=tracks[j],first=Math.round(t.start*rate),samples=processTrack(t,buffers[j],duration,rate);for(let i=0;i<samples.length;i++)out[first+i]+=samples[i];}let peak=1;for(const x of out)peak=Math.max(peak,Math.abs(x));if(peak>1)for(let i=0;i<out.length;i++)out[i]/=peak;return out}
function setup({synth,external,host,getDuration,onChange,exporter,defaults=()=>[],previewStatus,previewToggle,previewStorage}){
 const entries=catalog(synth,external),byId=new Map(entries.map(e=>[e.id,e])),cache=new Map(),drafts=new Map(),store=EffectAudioStore.create({valid:byId,normalize});
 const preference=previewPreference(previewStorage);
 let tracks=[],key="",ctx=null,source=null,audition=null,buffer=null,revision=0,pending=null,enabled=preference.read(),locked=false,anchor=null,restoring=true,saveSerial=0,selectionSerial=0;
 const el=(tag,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;return e};
 const group=(tag,cls)=>{const e=el(tag);e.className=cls;return e};const advancedOpen=new Set();let selectedTrack=0;
 const search=el("input"),pick=el("select"),list=el("div"),status=el("p"),toggle=el("input"),add=el("button","音源追加"),test=el("button","選択音源を試聴"),stopTest=el("button","試聴停止"),wav=el("button","合成WAV出力"),reset=el("button","初期効果音に戻す"),unlock=el("button","音声を有効化 / 再生準備");
 search.type="search";search.placeholder="名前・属性・用途・作者で検索";search.setAttribute("aria-label","効果音検索");pick.setAttribute("aria-label","効果音素材");toggle.type="checkbox";toggle.checked=enabled;if(previewToggle)previewToggle.checked=enabled;status.setAttribute("role","status");const lab=el("label","同期音声 ");lab.append(toggle);
 list.className="audio-track-list";lab.className="audio-check";status.className="audio-status";
 const say=s=>{status.textContent=s;if(previewStatus)previewStatus.textContent=enabled?s:"同期音声OFF"};
 const saveStatus=el("p","保存DB読込中…"),saveNow=el("button","保存"),done=el("button","調整完了"),backup=el("button","変更差分を一括保存"),importButton=el("button","差分JSONを読み込む"),importFile=el("input"),summary=el("p"),history=el("details"),savedList=el("div");
 saveNow.className="audio-save-primary";saveNow.title="現在の効果音設定を保存";done.title="調整完了として保存";
 saveStatus.setAttribute("role","status");importFile.type="file";importFile.accept=".json,application/json";importFile.hidden=true;history.append(el("summary","変更済みエフェクト一覧"),savedList);
 const toolbar=group("div","audio-save-toolbar"),saveActions=group("div","audio-actions"),edit=group("section","audio-edit"),editTitle=el("h3","効果音設定"),count=el("span"),addBox=group("details","audio-fold"),addFields=group("div","audio-add-fields"),addActions=group("div","audio-actions"),management=group("details","audio-fold"),manageActions=group("div","audio-actions");
 toolbar.setAttribute("aria-label","固定保存操作");saveStatus.className="audio-save-status";saveActions.append(saveNow,done,stopTest);if(!previewToggle)saveActions.append(lab);toolbar.append(saveActions,saveStatus);
 const trackLayout=group("div","audio-track-layout"),trackNav=group("nav","audio-track-nav");trackNav.setAttribute("aria-label","効果音トラック");count.className="hint";editTitle.append(count);trackLayout.append(trackNav,list);edit.append(editTitle,trackLayout);
 addBox.append(el("summary","音源を追加・試聴"),addFields);addFields.append(search,pick,addActions);addActions.append(add,test);
 management.append(el("summary","保存管理・出力・初期化"),summary,manageActions,importFile,history);manageActions.append(backup,importButton,wav,reset,unlock);
 host.append(toolbar,edit,addBox,status,management);
 function updateSummary(){const rows=store.entries();summary.textContent="変更済み "+rows.length+"件 / 調整完了 "+rows.filter(r=>r.status==="done").length+"件";savedList.replaceChildren();for(const row of rows.sort((a,b)=>a.key.localeCompare(b.key))){const name=typeof ShaderStudio!=="undefined"?ShaderStudio.records.find(r=>"shader:"+r.id===row.key)?.name:null;savedList.append(el("p",(name||row.key)+" / "+(row.status==="done"?"完了":"編集中")))}}
 function showSaveStatus(){const row=store.get(key);saveStatus.textContent=store.error?"自動保存不可：差分JSONでバックアップしてください":row?(row.status==="done"?"調整完了・保存済み":"変更保存済み"):"初期設定（未変更）";updateSummary()}
 function persist(state="edit"){if(!EffectAudioStore.validKey(key))return;const serial=++saveSerial,k=key;saveStatus.textContent="保存中…";store.put(k,tracks,state).then(()=>{if(serial===saveSerial&&k===key)showSaveStatus();else updateSummary()}).catch(e=>{saveStatus.textContent="保存失敗： "+e.message+" / 差分JSONを保存してください";updateSummary()})}
 saveNow.onclick=()=>persist();done.onclick=()=>persist("done");
 backup.onclick=async()=>{await store.flush();exporter.download(new Blob([JSON.stringify(store.export(),null,2)],{type:"application/json"}),"effect-audio-overrides.json")};
 importButton.onclick=()=>importFile.click();
 importFile.onchange=async()=>{try{const file=importFile.files[0];if(!file)return;const raw=JSON.parse(await file.text());const incoming=EffectAudioStore.parse(raw,byId,normalize);if(!confirm("差分 "+incoming.size+"件を読み込みます。同じIDの保存済み設定は上書きします。よろしいですか？"))return;await store.import(raw);const row=store.get(key);if(row){tracks=row.tracks;change(false)}showSaveStatus();say("差分を読み込みました")}catch(e){say("差分読込失敗: "+e.message)}finally{importFile.value=""}};
 store.init.then(()=>{restoring=false;showSaveStatus();draw()});

 function populate(){const q=search.value.trim().toLowerCase(),old=pick.value;pick.replaceChildren();for(const e of entries.filter(e=>!EffectAudioDefaults.retroIds.has(e.id)&&e.search.toLowerCase().includes(q))){const o=el("option",e.category+" / "+e.name);o.value=e.id;pick.append(o)}if([...pick.options].some(o=>o.value===old))pick.value=old}
 function context(){if(!ctx){const C=globalThis.AudioContext||globalThis.webkitAudioContext;if(!C)throw Error("Web Audio非対応");ctx=new C({sampleRate:RATE})}return ctx}
 async function pcm(id){if(!cache.has(id)){const p=(async()=>{const e=byId.get(id);if(!e)throw Error("不明な音源");if(id.startsWith("synth:"))return synth.synth({type:id.slice(6),seed:1},RATE);const response=await fetch("../sound-creator/"+e.path);if(!response.ok)throw Error(e.name+" の取得失敗 "+response.status);const decoded=await context().decodeAudioData(await response.arrayBuffer());const out=new Float32Array(Math.round(decoded.duration*RATE));const channels=Array.from({length:decoded.numberOfChannels},(_,i)=>decoded.getChannelData(i));for(let i=0;i<out.length;i++){const p=i*decoded.sampleRate/RATE,k=Math.min(decoded.length-1,Math.floor(p)),n=Math.min(decoded.length-1,k+1);for(const c of channels)out[i]+=(c[k]+(c[n]-c[k])*(p-k))/channels.length}return out})();cache.set(id,p);p.catch(()=>cache.delete(id))}return cache.get(id)}
 function stopSource(){if(source){try{source.stop()}catch{}source.disconnect();source=null}anchor=null}
 function stopAudition(){if(audition){try{audition.stop()}catch{}audition.disconnect();audition=null}}
 function playBuffer(samples,offset=0,speed=1){const c=context(),b=c.createBuffer(1,samples.length,RATE);b.copyToChannel(samples,0);const s=c.createBufferSource();s.buffer=b;s.playbackRate.value=speed;s.connect(c.destination);s.start(0,offset);s.onended=()=>{if(audition===s){audition=null;s.disconnect()}};return s}
 function invalidate(){revision++;buffer=null;pending=null;stopSource()}
 async function prepare(duration,strict=false){const rev=revision;if(buffer?.duration===duration){if(strict&&buffer.errors.length)throw Error(buffer.errors.join(" / "));return buffer.samples}if(pending?.duration===duration){await pending.promise;return prepare(duration,strict)}const snapshot=tracks.map(t=>({...t}));const promise=Promise.allSettled(snapshot.map(t=>pcm(t.id))).then(results=>{const errors=results.flatMap((v,i)=>v.status==="rejected"?[byId.get(snapshot[i].id).name+": "+(v.reason?.message||String(v.reason))]:[]);const samples=mix(snapshot,results.map(v=>v.status==="fulfilled"?v.value:null),duration);if(rev===revision){buffer={duration,samples,errors};say(errors.length?"音源読込失敗 "+errors.length+"件 / "+errors.join(" / "):snapshot.length?"音源準備完了":"効果音なし")}return samples});pending={duration,promise};try{const samples=await promise;if(strict&&buffer?.errors.length)throw Error(buffer.errors.join(" / "));return samples}finally{if(pending?.promise===promise)pending=null}}
 function change(save=true){tracks=normalize(tracks,byId);stopAudition();drafts.set(key,tracks.map(t=>({...t})));invalidate();draw();onChange?.();if(save)persist();if(tracks.length){say("音源準備中…");prepare(getDuration()).catch(e=>say(e.message))}else say("効果音なし")}
 function draw(){
  list.replaceChildren();trackNav.replaceChildren();count.textContent="　"+tracks.length+" / "+MAX;selectedTrack=Math.max(0,Math.min(selectedTrack,tracks.length-1));
  if(!tracks.length)list.append(el("p","効果音がありません。下の「音源を追加・試聴」から設定できます。"));
  for(const [i,t] of tracks.entries()){const nav=el("button",(i+1)+" "+byId.get(t.id).name);nav.type="button";nav.title=byId.get(t.id).name;nav.setAttribute("aria-pressed",String(i===selectedTrack));nav.onclick=()=>{selectedTrack=i;draw()};trackNav.append(nav);if(i!==selectedTrack)continue;
   const row=group("fieldset","audio-track"),title=el("legend",(i+1)+" "+byId.get(t.id).name);row.append(title);
   const src=el("select"),srcLabel=el("label","音源を変更");src.setAttribute("aria-label","トラック "+(i+1)+" の音源");
   const groups=new Map();
   for(const e of entries){if(EffectAudioDefaults.retroIds.has(e.id)&&e.id!==t.id)continue;let g=groups.get(e.category);if(!g){g=el("optgroup");g.label=e.category;groups.set(e.category,g);src.append(g)}const o=el("option",e.name);o.value=e.id;g.append(o)}
   src.value=t.id;src.onchange=()=>{if(!byId.has(src.value)||src.value===t.id)return;t.id=src.value;t.sourceStart=0;t.sourceEnd=0;change()};srcLabel.append(src);row.append(srcLabel);
   const entry=byId.get(t.id),file=group("p","audio-file");if(entry.path){const link=el("a","元音源ファイルを開く");link.href="../sound-creator/"+entry.path;link.target="_blank";link.rel="noopener";link.title=entry.path;file.append(link);const filename=el("span","　"+entry.path.split("/").pop());file.append(filename)}else file.textContent="自作音源（プログラム生成）";row.append(file);
   const bar=group("div","audio-time-bar"),segment=el("div"),d=Math.max(.01,getDuration());segment.style.cssText="position:absolute;height:100%;background:#589f9b;left:"+Math.min(100,t.start/d*100)+"%;width:"+Math.max(0,Math.min(100,t.end/d*100)-Math.min(100,t.start/d*100))+"%";bar.append(segment);row.append(bar);
   const basic=group("div","audio-basic-fields"),advanced=group("details","audio-fold audio-advanced"),advancedFields=group("div","audio-advanced-fields");advanced.append(el("summary","詳細：切り出し・フェード・エコー"),advancedFields);advanced.open=advancedOpen.has(i);advanced.ontoggle=()=>{if(!row.isConnected)return;if(advanced.open)advancedOpen.add(i);else advancedOpen.delete(i)};
   for(const [prop,label,min,max,step] of [["start","配置開始秒",0,5,.01],["end","配置終了秒",0,5,.01],["volume","音量",0,1,.05],["rate","速度・音程",.25,4,.05],["sourceStart","元音源の開始秒",0,600,.01],["sourceEnd","元音源の終了秒（0=末尾）",0,600,.01],["fadeIn","フェードイン秒",0,5,.01],["fadeOut","フェードアウト秒",0,5,.01],["echoDelay","エコー間隔秒",.01,2,.01],["echoMix","エコー音量",0,1,.05],["echoFeedback","エコー減衰・残響率",0,.85,.05]]){
 const l=group("label","audio-slider"),head=group("span","audio-slider-head"),readout=el("output"),n=el("input");
 const isSource=prop==="sourceStart"||prop==="sourceEnd";
 let limit=isSource?Math.min(600,Math.max(10,t.sourceStart,t.sourceEnd)):["start","end","fadeIn","fadeOut"].includes(prop)?Math.min(max,Math.max(.01,getDuration(),t[prop])):max;
 n.type="range";n.min=min;n.max=limit;n.step=step;n.value=t[prop];n.setAttribute("aria-label",label);
 const show=v=>{readout.textContent=prop==="sourceEnd"&&Number(v)===0?"末尾":prop==="volume"||prop==="echoMix"||prop==="echoFeedback"?Math.round(Number(v)*100)+"%":Number(v).toFixed(2)+(prop==="rate"?"倍":"秒")};
 show(t[prop]);head.append(el("span",label),readout);n.oninput=()=>show(n.value);
 n.onchange=()=>{const v=finite(n.value,t[prop],min,limit);if(prop==="start"&&v>=t.end||prop==="end"&&v<=t.start||prop==="sourceStart"&&t.sourceEnd>0&&v>=t.sourceEnd||prop==="sourceEnd"&&v>0&&v<=t.sourceStart){n.value=t[prop];show(t[prop]);say("終了秒は開始秒より後にしてください");return}t[prop]=v;change()};
 l.append(head,n);(["start","end","volume","rate"].includes(prop)?basic:advancedFields).append(l);
 if(isSource)pcm(t.id).then(samples=>{if(!row.isConnected||document.activeElement===n)return;limit=Math.min(600,Math.max(.01,Math.ceil(samples.length/RATE*100)/100,t.sourceStart,t.sourceEnd));n.max=limit;n.value=t[prop];show(t[prop])}).catch(()=>{});
 }
   const loop=el("input"),ll=el("label","区間内ループ "),remove=el("button","削除"),auditionTrack=el("button","加工済み音源を試聴"),actions=group("div","audio-actions");ll.className="audio-check";loop.type="checkbox";loop.checked=t.loop;loop.onchange=()=>{t.loop=loop.checked;change()};ll.append(loop);
   remove.onclick=()=>{tracks.splice(i,1);const next=[...advancedOpen].filter(x=>x!==i).map(x=>x>i?x-1:x);advancedOpen.clear();next.forEach(x=>advancedOpen.add(x));change()};
   auditionTrack.onclick=async()=>{try{const rev=revision,snapshot={...t};await context().resume();const original=await pcm(snapshot.id);if(rev!==revision)return;const samples=mix([{...snapshot,start:0,end:snapshot.end-snapshot.start}],[original],snapshot.end-snapshot.start);stopSource();stopAudition();audition=playBuffer(samples);say("加工済み音源を試聴中: "+byId.get(snapshot.id).name)}catch(e){say(e.message)}};
   actions.append(ll,auditionTrack,remove);row.append(basic,actions,advanced);list.append(row)
  }
  host.querySelectorAll("button,input,select").forEach(e=>e.disabled=locked||restoring);add.disabled=locked||restoring||tracks.length>=MAX;importFile.hidden=true;
 }
 search.oninput=populate;add.onclick=()=>{if(!byId.has(pick.value)||tracks.length>=MAX)return;tracks.push({id:pick.value,start:0,end:getDuration(),volume:.8,rate:1,loop:false});selectedTrack=tracks.length-1;change()};function enable(v){enabled=v;preference.write(v);toggle.checked=v;if(previewToggle)previewToggle.checked=v;stopSource();if(!v)say("同期音声OFF");else say("同期音声ON")}toggle.onchange=()=>enable(toggle.checked);if(previewToggle)previewToggle.onchange=()=>enable(previewToggle.checked);
 unlock.onclick=async()=>{try{await context().resume();await prepare(getDuration());if(!buffer?.errors.length)say("音声再生準備完了")}catch(e){say(e.message)}};
 test.onclick=async()=>{try{const id=pick.value;if(!byId.has(id))return;await context().resume();const samples=await pcm(id);stopAudition();audition=playBuffer(samples);say("試聴中: "+byId.get(id).name)}catch(e){say(e.message)}};stopTest.onclick=stopAudition;
 wav.onclick=async()=>{try{if(!tracks.length)throw Error("音源を追加してください");const samples=await prepare(getDuration(),true);exporter.download(new Blob([synth.wav(samples,RATE)],{type:"audio/wav"}),"effect-audio.wav")}catch(e){say(e.message)}};
 reset.onclick=()=>{if(!confirm("現在の効果音設定を初期割り当てに戻しますか？"))return;tracks=normalize(defaults(key,getDuration()),byId);advancedOpen.clear();selectedTrack=0;drafts.delete(key);change(false);const k=key;store.remove(k).then(()=>{if(k===key)showSaveStatus();else updateSummary()}).catch(e=>{saveStatus.textContent="初期化の保存失敗: "+e.message})};
 populate();draw();if(!enabled)say("同期音声OFF");
 return {read:()=>tracks.map(t=>({...t})),select(next,raw){if(next===key&&raw===undefined){draw();return;}const serial=++selectionSerial;advancedOpen.clear();selectedTrack=0;key=next;tracks=normalize(raw===undefined?(store.get(key)?.tracks??defaults(key,getDuration())):raw,byId);change(false);if(raw!==undefined){persist();return}store.init.then(()=>{if(serial!==selectionSerial||key!==next)return;const row=store.get(next);if(row){tracks=row.tracks;change(false)}showSaveStatus()})},lock(v){if(v===locked)return;locked=v;draw()},stop(){stopSource();stopAudition()},unlock:()=>{try{const c=context();return c.resume().then(()=>true).catch(e=>{say("音声有効化失敗: "+e.message);return false})}catch(e){say(e.message);return Promise.resolve(false)}},async ready(duration){await store.init;await store.flush();while(true){const rev=revision;await prepare(duration);if(rev===revision)return}},get enabled(){return enabled},get unlocked(){return ctx?.state==="running"},sync({playing,time,duration,speed}){if(audition){if(source)stopSource();return}if(!enabled||!playing||!tracks.length||!ctx||ctx.state!=="running"){if(source)stopSource();return}if(buffer?.duration!==duration){if(pending?.duration!==duration)prepare(duration).catch(e=>say(e.message));return}if(time>=duration){stopSource();return;}const expected=anchor?anchor.time+(ctx.currentTime-anchor.clock)*anchor.speed:-1;if(!anchor||speed!==anchor.speed||Math.abs(time-expected)>.12){stopSource();try{source=playBuffer(buffer.samples,time,speed);anchor={time,clock:ctx.currentTime,speed}}catch(e){say(e.message)}}},sources(){return [...new Set(tracks.map(t=>t.id))].map(id=>{if(id.startsWith("synth:"))return {id,kind:"synth",name:byId.get(id).name};const e=external.find(x=>"external:"+x.id===id);return {id,kind:"external",name:e.name,author:e.author,source:e.source,license:e.license,original:e.original,sha:e.sha}})},async wavBytes(duration){return new Uint8Array(synth.wav(await prepare(duration,true),RATE))}};
}
return {catalog,normalize,processTrack,mix,setup,previewPreference};
})();
if(typeof module!=="undefined")module.exports=EffectAudio;
