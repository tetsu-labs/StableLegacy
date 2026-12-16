const SAVE_KEY="stableLegacySave",BACKUP_KEY="stableLegacySaveBackup",CORRUPT_KEY="stableLegacyCorruptSave";
// hotfix22: file:// / content:// safe persistence. Storage errors must never block boot.
const volatileStorage=new Map();
let storageAvailable=true;
function storageGet(key){
 try{const v=globalThis.localStorage.getItem(key);storageAvailable=true;return v}
 catch(e){storageAvailable=false;return volatileStorage.has(key)?volatileStorage.get(key):null}
}
function storageSet(key,value){
 const text=String(value);volatileStorage.set(key,text);
 try{globalThis.localStorage.setItem(key,text);storageAvailable=true;return true}
 catch(e){storageAvailable=false;return false}
}
function storageRemove(key){
 volatileStorage.delete(key);
 try{globalThis.localStorage.removeItem(key);storageAvailable=true;return true}
 catch(e){storageAvailable=false;return false}
}
function hasPersistentSave(){return !!storageGet(SAVE_KEY)||!!storageGet(BACKUP_KEY)}
function autosaveGame(reason="auto"){
 try{
  if(!S||typeof S!=="object")return false;
  S.version=VERSION;
  const raw=JSON.stringify(S);
  const prev=storageGet(SAVE_KEY);
  if(prev&&prev!==raw)storageSet(BACKUP_KEY,prev);
  const ok=storageSet(SAVE_KEY,raw);
  return ok;
 }catch(e){try{captureError(e,"autosave:"+reason)}catch(_){}return false}
}

function parseSave(raw){if(!raw)return null;const x=JSON.parse(raw);if(!x||typeof x!=="object")throw new Error("invalid save object");return x}
function loadGame(){
 try{
  let loaded=null,raw=storageGet(SAVE_KEY);
  try{loaded=parseSave(raw)}catch(e){if(raw)storageSet(CORRUPT_KEY,raw);try{logError("save.parse",e)}catch(_){}}
  if(!loaded){try{loaded=parseSave(storageGet(BACKUP_KEY))}catch(e){try{logError("save.backup",e)}catch(_){}}}
  S=migrate(loaded||defaultState());
  refreshMarket(true);refreshMareMarket();refreshRaces();renderAll();showTab(S.activeTab||"home");
  return true;
 }catch(e){
  try{S=migrate(defaultState());refreshMarket(true);refreshMareMarket();refreshRaces();renderAll();showTab("home")}catch(_){}
  try{captureError(e,"loadGame.failsafe")}catch(_){}
  return false;
 }
}
function saveGame(){safe(()=>{const ok=autosaveGame("manual");log(ok?"ゲームを保存した。":"保存領域を利用できないため、この起動中のみ保持します。セーブJSON書出しも利用してください。");renderAll()},"saveGame")}
function resetGame(){if(confirm("セーブデータを初期化しますか？")){storageRemove(SAVE_KEY);storageRemove(BACKUP_KEY);S=defaultState();refreshMarket(true);refreshMareMarket();refreshRaces();renderAll();showTab("stable")}}
function log(s){S.log.unshift(`[${S.year}年 ${S.month}月${S.week}週] ${s}`);S.log=S.log.slice(0,180)}function dateText(){return `${S.year}年 ${S.month}月 第${S.week}週`}
function markTutorial(key){if(!S.tutorial)S.tutorial={dismissed:false,flags:{}};S.tutorial.flags=S.tutorial.flags||{};S.tutorial.flags[key]=true}
function tutorialSteps(){const f=S.tutorial?.flags||{};return[
 {key:"stable",title:"① 厩舎を見る",desc:"所有馬の能力と疲労を確認",tab:"stable",action:"厩舎へ"},
 {key:"train",title:"② 調教する",desc:"坂路などを1回実行",tab:"stable",action:"調教へ"},
 {key:"race",title:"③ 出走する",desc:"条件に合うレースへ1回出走",tab:"race",action:"レースへ"},
 {key:"week",title:"④ 週を進める",desc:"疲労回復と番組更新を確認",direct:"nextWeek",action:"1週進める"},
 {key:"breed",title:"⑤ 配合する",desc:"繁殖牝馬と種牡馬を選び次世代へ",tab:"breed",action:"繁殖へ"}
].map(x=>({...x,done:!!f[x.key]}))}
function tutorialAction(key){const step=tutorialSteps().find(x=>x.key===key);if(!step)return;if(step.direct==="nextWeek")nextWeek();else showTab(step.tab)}
function hideTutorial(){S.tutorial.dismissed=true;renderAll()}
function openTutorial(){S.tutorial.dismissed=false;showTab("home");renderAll()}
function resetTutorial(){S.tutorial={dismissed:false,flags:{stable:false,train:false,race:false,week:false,breed:false}};showTab("home");renderAll()}
function renderTutorialCard(){if(S.tutorial?.dismissed)return`<div class="card span12"><span class="small">操作ガイドは非表示です。</span> <button onclick="openTutorial()">ガイドを表示</button></div>`;const steps=tutorialSteps(),done=steps.filter(x=>x.done).length,next=steps.find(x=>!x.done);if(!next)return`<div class="card span12 tutorial-card"><div class="tutorial-head"><div><div class="eyebrow">STARTER GUIDE</div><h2>基本操作チュートリアル完了</h2></div><span class="tag">5 / 5</span></div><p class="good">育成 → 出走 → 時間経過 → 繁殖という基本ループを一通り確認した。</p><div class="actions"><button onclick="hideTutorial()">閉じる</button><button onclick="resetTutorial()">最初から確認</button></div></div>`;const pct=done/steps.length*100;return`<div class="card span12 tutorial-card"><div class="tutorial-head"><div><div class="eyebrow">STARTER GUIDE</div><h2>次にやること：${next.title}</h2><div class="small">${next.desc}</div></div><b>${done} / ${steps.length}</b></div><div class="tutorial-progress"><i style="width:${pct}%"></i></div><div class="actions"><button class="primary" onclick="tutorialAction('${next.key}')">${next.action}</button><button onclick="hideTutorial()">ガイドを隠す</button></div><div class="tutorial-steps">${steps.map(x=>`<div class="tutorial-step ${x.done?"done":x.key===next.key?"current":""}"><b>${x.done?"✓ ":""}${x.title}</b>${x.desc}</div>`).join("")}</div></div>`}
function trainer(){const base=TRAINERS.find(t=>t.id===S.trainerId)||TRAINERS[3],tb=activeStaffBonus("training"),rb=activeStaffBonus("recovery");return{...base,training:base.training*(1+tb),recovery:base.recovery*(1+rb)}}
function setTrainer(id){const t=TRAINERS.find(x=>x.id===id);if(!t)return;S.trainerId=id;log(`調教師を ${t.name} に変更した。`);renderAll()}
function facilityLevel(k){return S.facilities?.[k]||1}function facilityUpgradeCost(k){const lv=facilityLevel(k),m=FACILITY_META[k];return Math.round(m.base*Math.pow(1.75,lv-1)/10000)*10000}
function upgradeFacility(k){safe(()=>{const lv=facilityLevel(k);if(lv>=5){log(`${FACILITY_META[k].name}は最大レベル。`);return}const cost=facilityUpgradeCost(k);if(S.money<cost){log(`${FACILITY_META[k].name}の改修資金が不足。`);return}moneyOut(cost,"施設投資",`${FACILITY_META[k].name} Lv${lv+1}`);S.facilities[k]=lv+1;log(`${FACILITY_META[k].name}をLv${lv+1}へ改修。${yen(cost)}。`);renderAll()},"upgradeFacility")}

function ensureFinance(){
  S.finance=S.finance||{};
  S.finance.weeklyCosts=S.finance.weeklyCosts||[];
  S.finance.totalCosts=S.finance.totalCosts||0;
  S.finance.ledger=S.finance.ledger||[];
}
function addTransaction(type,category,amount,note=""){
  ensureFinance();
  const value=Math.round(Number(amount)||0);
  S.finance.ledger.unshift({
    id:(globalThis.crypto&&crypto.randomUUID?crypto.randomUUID():`${Date.now()}-${runtimeRandom()}`),
    year:S.year,month:S.month,week:S.week,type,category,amount:value,note
  });
  S.finance.ledger=S.finance.ledger.slice(0,1000);
}
function financePeriodSummary(year=S.year,month=null,week=null){
  ensureFinance();
  const rows=S.finance.ledger.filter(x=>x.year===year && (month==null||x.month===month) && (week==null||x.week===week));
  const income=rows.filter(x=>x.type==="income").reduce((s,x)=>s+x.amount,0);
  const expense=rows.filter(x=>x.type==="expense").reduce((s,x)=>s+x.amount,0);
  const byCategory={};
  rows.forEach(x=>{const key=`${x.type}:${x.category}`;byCategory[key]=(byCategory[key]||0)+x.amount});
  return {rows,income,expense,profit:income-expense,byCategory};
}
function currentWeekSummary(){return financePeriodSummary(S.year,S.month,S.week)}
function currentYearSummary(){return financePeriodSummary(S.year)}
function moneyIn(amount,category,note=""){S.money+=amount;addTransaction("income",category,amount,note)}
function moneyOut(amount,category,note=""){S.money-=amount;addTransaction("expense",category,amount,note)}

function weeklyCostBreakdown(){
 const t=trainer(),total=(S.horses?.length||0)+(S.mares?.length||0);
 // Prize money is expressed on a compact indie-game scale, so recurring costs must live on the same scale.
 // A tiny stable can run lean; staff/facility costs step up as the roster grows instead of charging a full crew from day one.
 const trainerCost=total===0?0:t.weekly;
 const grooms=total===0?0:total<=2?5000:Math.ceil((total-2)/4)*12000+5000;
 const vet=total===0?0:5000+Math.max(0,facilityLevel("clinic")-1)*3000;
 const barnDisc=Math.max(.75,1-(facilityLevel("barn")-1)*.06);
 const feed=Math.round(total*4000*barnDisc);
 const facilityLevels=Object.keys(FACILITY_META).reduce((sum,k)=>sum+Math.max(0,facilityLevel(k)-1),0);
 const facility=total===0?0:5000+facilityLevels*2000;
 const totalCost=trainerCost+grooms+vet+feed+facility;
 return {trainer:trainerCost,grooms,vet,feed,facility,total:totalCost};
}
function weeklyOperatingCost(){return weeklyCostBreakdown().total}
function chargeWeeklyOperatingCost(){
 const c=weeklyCostBreakdown();
 ensureFinance();
 moneyOut(c.total,"維持費","週次維持費");
 S.finance.weeklyCosts.unshift({year:S.year,month:S.month,week:S.week,...c});
 S.finance.weeklyCosts=S.finance.weeklyCosts.slice(0,52);
 S.finance.totalCosts=(S.finance.totalCosts||0)+c.total;
 log(`週次維持費 ${yen(c.total)}（調教師 ${yen(c.trainer)} / 厩務員 ${yen(c.grooms)} / 獣医 ${yen(c.vet)} / 飼養 ${yen(c.feed)} / 施設 ${yen(c.facility)}）`);
 if(S.money<0)log("資金がマイナス。馬の売却・固定費削減・賞金獲得が必要。");
}
function ageCurve(h){const a=h.age;let c=1;if(h.growth==="早熟")c=a<=2?.96:a===3?1.07:a===4?.97:a===5?.85:.72;else if(h.growth==="晩成")c=a<=2?.76:a===3?.87:a===4?.98:a===5?1.08:a===6?1.05:.94;else if(h.growth==="持続")c=a<=2?.88:a<=5?1.03:a===6?.99:.9;else c=a<=2?.88:a===3?.98:a===4?1.05:a===5?1:.9;return clamp(c+(h.peakOffset||0)/100,.65,1.12)}
function rawAbility(h){return (h.speed*1.45+h.stamina+h.power*.8+h.guts*.55+h.temper*.25)/4.05}function ability(h){return Math.round(rawAbility(h)*ageCurve(h))}function stars(n){return "★".repeat(Math.max(1,Math.min(5,Math.round(n/20))))}
const HORSE_AP_MAX=3;
function turnKey(){return `${S.year}-${S.month}-${S.week}`}
function horseActionState(h){
  const ta=h?.turnAction;
  if(!ta||ta.key!==turnKey())return{used:false,spent:0,remaining:HORSE_AP_MAX,raced:false,label:"未行動",labels:[]};
  const legacySpent=Number.isFinite(Number(ta.spent))?Number(ta.spent):(String(ta.label||"").includes("出走")?HORSE_AP_MAX:1);
  const raced=!!ta.raced||String(ta.label||"").includes("出走");
  const spent=raced?HORSE_AP_MAX:clamp(legacySpent,0,HORSE_AP_MAX);
  const labels=Array.isArray(ta.labels)?ta.labels:[ta.label].filter(Boolean);
  return{used:spent>0,spent,remaining:Math.max(0,HORSE_AP_MAX-spent),raced,label:labels.join(" → ")||"未行動",labels};
}
function canHorseSpend(h,cost=1,quiet=false,label="行動"){
  if(!h)return false;
  const st=horseActionState(h);
  if(st.raced){if(!quiet){log(`${h.name}は今週すでにレースへ出走している。次週まで行動できない。`);showGameMoment("lock","今週の行動は終了",`${h.name}はレース出走済み。次週へ進めてください。`)}return false}
  if(st.remaining<cost){if(!quiet){log(`${h.name}は${label}に必要なAPが不足している（残り${st.remaining}AP）。`);showGameMoment("lock","AP不足",`${h.name} 残り${st.remaining}AP / 必要${cost}AP`)}return false}
  return true;
}
function canHorseAct(h,quiet=false){return canHorseSpend(h,1,quiet)}
function consumeHorseAction(h,label,cost=1,{raced=false}={}){
  const st=horseActionState(h),labels=[...st.labels,label];
  const spent=raced?HORSE_AP_MAX:clamp(st.spent+cost,0,HORSE_AP_MAX);
  h.turnAction={key:turnKey(),label:labels.join(" → "),labels,spent,raced:!!raced,at:Date.now()};
  return horseActionState(h);
}
function auctionAvailable(){return S.auctionActionKey!==turnKey()}
function consumeAuctionAction(){S.auctionActionKey=turnKey()}

let audioCtx=null;
function ensureAudioContext(){
 if(!S?.soundEnabled)return null;
 try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;audioCtx=audioCtx||new AC();if(audioCtx.state==="suspended")audioCtx.resume();return audioCtx}catch(_){return null}
}
function playTone(freq=440,duration=.08,volume=.035,type="sine",delay=0){
 const ctx=ensureAudioContext();if(!ctx)return;
 try{const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay;o.type=type;o.frequency.setValueAtTime(freq,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.001,volume),t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+duration+.02)}catch(_){}
}
function playSfx(kind){
 if(!S?.soundEnabled)return;
 if(kind==="training"){playTone(330,.08,.03,"triangle");playTone(495,.11,.028,"triangle",.07)}
 else if(kind==="great"){playTone(523,.08,.035,"triangle");playTone(659,.08,.035,"triangle",.08);playTone(784,.14,.035,"triangle",.16)}
 else if(kind==="auction"){playTone(220,.05,.03,"square");playTone(260,.05,.025,"square",.06)}
 else if(kind==="bid"){playTone(420,.05,.025,"square");playTone(520,.06,.025,"square",.05)}
 else if(kind==="win"){playTone(523,.10,.035,"triangle");playTone(659,.10,.035,"triangle",.09);playTone(784,.18,.04,"triangle",.18)}
 else if(kind==="race"){playTone(196,.07,.028,"sawtooth");playTone(247,.07,.028,"sawtooth",.07);playTone(294,.09,.03,"sawtooth",.14)}
 else if(kind==="click")playTone(360,.035,.015,"square");
}
function toggleSound(){S.soundEnabled=!S.soundEnabled;if(S.soundEnabled){ensureAudioContext();playSfx("click")}renderAll();return S.soundEnabled}

let gameMomentTimer=null;
function showGameMoment(kind,title,body,sub=""){
  try{
    let el=document.getElementById("gameMoment");
    if(!el){el=document.createElement("div");el.id="gameMoment";el.className="game-moment";document.body.appendChild(el)}
    el.className=`game-moment ${kind||""} show`;
    el.innerHTML=`<div class="game-moment-card"><div class="game-moment-kicker">${kind==="race"?"RACE":kind==="training"?"TRAINING":kind==="auction"?"AUCTION":"NOTICE"}</div><h2>${title}</h2><div class="game-moment-body">${body}</div>${sub?`<div class="game-moment-sub">${sub}</div>`:""}<button onclick="document.getElementById('gameMoment')?.classList.remove('show')">閉じる</button></div>`;
    clearTimeout(gameMomentTimer);gameMomentTimer=setTimeout(()=>el.classList.remove("show"),kind==="race"?3200:2200);
  }catch(_){ }
}
let replayAutoTimer=null;
function replayIntervalMs(){return Math.round(820/clamp(Number(S.replaySpeed||1),.65,1.8))}
function setReplaySpeed(v){S.replaySpeed=clamp(Number(v)||1,.65,1.8);if(replayAutoTimer)playPremiumReplay(Number(S.replayUiIndex||0))}
function showReplayFinishMoment(){
  const u=S.lastRace?.runner?.find(x=>x.user);if(!u)return;
  const earned=S.records?.[0]?.horse===u.name?S.records[0].earned:0;
  const bet=S.lastRace?.betSettlement;playSfx(u.rank===1?"win":"race");showGameMoment("race",`${S.lastRace.race} — ${u.rank}着`,u.rank===1?`<b class="moment-win">${u.name}、先頭でゴール！</b>`:`${u.name}は${u.rank}着。`,`${S.lastRace.margin||""}${earned?` / 賞金 ${yen(earned)}`:""}${bet?.returned?` / 馬券払戻 ${yen(bet.returned)}`:""}`);
}
function renderReplayFrameCinematic(i){
  const frames=replayFrames();if(!frames.length)return;
  i=clamp(Number(i)||0,0,frames.length-1);S.replayUiIndex=i;
  const frame=frames[i],prev=frames[Math.max(0,i-1)];
  const prevMap=new Map((prev?.positions||[]).map(p=>[p.id,p]));
  (frame.positions||[]).forEach(p=>{
    const el=document.querySelector(`.replay-horse[data-rid="${p.id}"]`);if(!el)return;
    const pp=prevMap.get(p.id),flags=p.flags||[];
    const wide=flags.includes("外々")&&(i===2||i===3),blocked=flags.includes("前詰まり")&&i===4;
    const bottom=10+((Math.max(1,p.liveRank)-1)%6)*8.7+(wide?5:0);
    el.style.left=`${clamp(p.pct*.94,3,95)}%`;el.style.bottom=`${clamp(bottom,8,61)}%`;
    el.classList.toggle("stumble",i===0&&flags.includes("出遅れ"));
    el.classList.toggle("blocked",blocked);el.classList.toggle("wide",wide);
    el.classList.toggle("duel",i===5&&p.liveRank<=2);
    el.classList.toggle("surge",!!pp&&(pp.liveRank-p.liveRank>=2||p.pct-pp.pct>=6));
    el.classList.toggle("fade",!!pp&&p.liveRank-pp.liveRank>=2);
    el.style.zIndex=String(30-Math.min(20,p.liveRank));
    const badge=el.querySelector('.replay-live-rank');if(badge)badge.textContent=i===frames.length-1?`${p.finalRank}着`:`${p.liveRank}`;
    const fx=el.querySelector('.replay-fx');if(fx)fx.textContent=blocked?'前詰まり':wide?'外':(i===0&&flags.includes('出遅れ'))?'出遅れ':(i===5&&p.liveRank<=2)?'競り合い':'';
  });
  const com=document.getElementById('premiumReplayComment');if(com)com.innerHTML=`<strong>${frame.label||replayPhaseNames()[i]||''}</strong><br>${frame.commentary||'馬群が動く。'}`;
  const counter=document.getElementById('replayCounter');if(counter)counter.textContent=`${i+1}/${frames.length}`;
  document.querySelectorAll('.race-timeline .phase').forEach((el,n)=>el.classList.toggle('active',n===i));
  const top=document.getElementById('liveTop3');if(top){const ord=[...(frame.positions||[])].sort((a,b)=>a.liveRank-b.liveRank).slice(0,3);top.innerHTML=ord.map(p=>`<span><b>${p.liveRank}</b> ${p.name}</span>`).join('')}
  const stage=document.querySelector('.race-stage');if(stage){stage.dataset.phase=String(i);stage.classList.toggle('final-stretch',i>=4);stage.classList.toggle('photo-finish',i===frames.length-1&&!!S.lastRace?.photo)}
  if(i===frames.length-1){const result=document.getElementById('raceResultArea');if(result)result.innerHTML=raceResultCards(true)}
}
function playPremiumReplay(startAt=0){
  const frames=replayFrames();if(frames.length<2)return;
  stopPremiumReplay();S.replayUiIndex=clamp(Number(startAt)||0,0,frames.length-1);
  renderRace();
  setTimeout(()=>renderReplayFrameCinematic(S.replayUiIndex),20);
  replayAutoTimer=setInterval(()=>{
    let i=Number(S.replayUiIndex||0)+1;
    if(i>=frames.length){stopPremiumReplay();showReplayFinishMoment();return}
    renderReplayFrameCinematic(i);
    if(i===frames.length-1){setTimeout(()=>{stopPremiumReplay();showReplayFinishMoment()},replayIntervalMs())}
  },replayIntervalMs());
}
