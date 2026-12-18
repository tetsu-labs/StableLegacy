function raceScore(x,rc,jockey,pace,isPlayer=false){const dfit=(rc.dist>=x.distanceMin&&rc.dist<=x.distanceMax)?1:Math.max(.72,1-Math.min(Math.abs(rc.dist-x.distanceMin),Math.abs(rc.dist-x.distanceMax))/4500);const surf=clamp(1+((rc.surface==="芝"?x.turf:x.dirt)-65)/250,.86,1.12);const jockeyBoost=jockey?1+(jockey.skill-70)/550+(jockey.style===x.style?.018:0):1;const finish=jockey?1+(jockey.finish-70)*(x.style==="差し"||x.style==="追込"?.0008:.0003):1;const trainerBoost=isPlayer?trainer().race:1;const wetSeverity=rc.going==="稍重"?.35:rc.going==="重"?.7:rc.going==="不良"?1:0;const wetFit=1+((x.wet||50)-50)/500*wetSeverity;const turnFit=x.turn==="両"||x.turn===rc.direction?1.025:.985;const hillFit=rc.hill?1+((x.hill||50)-50)/650:1;const bigFit=rc.grade==="G1"?1+((x.bigRace||50)-50)/700:1;const startFit=(x.style==="逃げ"||x.style==="先行")?1+((x.startSkill||50)-50)/650:1;const burstFit=(x.style==="差し"||x.style==="追込")?1+((x.burst||50)-50)/500:1+((x.burst||50)-50)/1100;const improve=(x.quirks||[]).includes("叩き良化")&&x.races>=2?1.018:1;const base=x.speed*1.38+x.stamina*(rc.dist/2050)+x.power*.70+x.guts*.45+(x.burst||50)*.16+(x.startSkill||50)*.06;const spread=.025+(100-(x.consistency||50))*.00035;const rand=r(1-spread,1+spread);return base*ageCurve(x)*(x.condition/82)*(1-x.fatigue/190)*dfit*surf*styleFit(x.style,pace)*jockeyBoost*finish*trainerBoost*wetFit*turnFit*hillFit*bigFit*startFit*burstFit*improve*rand}
function raceFinishMeta(res){const top=res[0],second=res[1];const rel=second?(top.s-second.s)/Math.max(1,top.s):1;const photo=!!second&&rel<.006;const margin=!second?"大差":photo?"写真判定":rel<.015?"クビ差":rel<.03?"半馬身差":rel<.06?"1馬身差":"2馬身以上";const user=res.find(z=>!z.x.rival);const urank=user?res.indexOf(user)+1:null;const moments=[];if(user){const h=user.x,flags=user.trip?.flags||[];if(flags.includes("出遅れ"))moments.push("出遅れで序盤にロス");if(flags.includes("前詰まり"))moments.push("直線入口で前が詰まり進路確保に時間を要した");if(flags.includes("外々"))moments.push("コーナーで外を回る距離ロス");if(flags.includes("展開向く"))moments.push("脚質に展開が向いた");if((h.burst||0)>=82)moments.push("直線で高い瞬発力を発揮");if((h.guts||0)>=82&&urank<=3)moments.push("ゴール前の競り合いで勝負根性を発揮");if(urank===1)moments.push("勝利して能力を結果につなげた");else if(urank<=3)moments.push("上位争いに加わった");else moments.push("次走は展開・適性の見直し余地あり")};return{photo,margin,moments}}
function buildPremiumReplaySnapshot(res,h,rank,pace){
 const lastResults=res.map((z,i)=>({x:z.x,rank:i+1,score:z.s,margin:i===0?"":`${Math.max(0.1,(res[0].s-z.s)/20).toFixed(1)}馬身`}));
 const phaseNames=replayPhaseNames();
 const frames=phaseNames.map((name,idx)=>({name,order:lastResults.slice().sort((a,b)=>{
   const sa=(idx-phaseNames.length/2)*(((a.x.runningStyle||a.x.style)==="追込")?-0.8:0.15);
   const sb=(idx-phaseNames.length/2)*(((b.x.runningStyle||b.x.style)==="追込")?-0.8:0.15);
   return (a.rank+sa+r(-0.35,0.35))-(b.rank+sb+r(-0.35,0.35));
 }).map(z=>z.x.id),commentary:idx===0?`${h.name}、まずまずのスタート。`:idx===phaseNames.length-1?`${h.name}は${rank}着でゴール。`:`${name}、馬群が動く。${h.name}は進出を狙う。`}));
 S.lastReplay={field:lastResults,results:lastResults,frames,pace,trackCondition:S.lastRace?.going||"良",tactics:{blocked:S.lastRace?.tactics?.includes("前詰まり")||false,wideLoss:S.lastRace?.tactics?.includes("外々")||false,move:"標準"},diagnosis:`${h.name}: 疲労${h.fatigue} / 健康${h.health}。${h.fatigue>70?"休養推奨":"次走可能"}`};
 S.replayUiIndex=0;
}


function raceEventKey(idx){return `${turnKey()}|${idx}`}
function registeredHorseIds(idx){
 const key=raceEventKey(idx),ids=Array.isArray(S.raceRegistrations?.[key])?S.raceRegistrations[key]:[];
 return ids.filter(id=>S.horses.some(h=>h.id===id));
}
function registeredHorses(idx){return registeredHorseIds(idx).map(id=>S.horses.find(h=>h.id===id)).filter(Boolean)}
function isRaceCompleted(idx){return !!S.completedRaceEvents?.[raceEventKey(idx)]}
function previewStrength(h,rc){
 const dfit=(rc.dist>=h.distanceMin&&rc.dist<=h.distanceMax)?1:Math.max(.72,1-Math.min(Math.abs(rc.dist-h.distanceMin),Math.abs(rc.dist-h.distanceMax))/4500);
 const surf=clamp(1+((rc.surface==="芝"?h.turf:h.dirt)-65)/250,.86,1.12);
 const cond=clamp((h.condition||75)/85,.78,1.12),fatigue=clamp(1-(h.fatigue||0)/350,.76,1);
 const big=rc.grade==="G1"?1+((h.bigRace||50)-50)/700:1;
 return ability(h)*dfit*surf*cond*fatigue*big;
}
function programOdds(field,rc){
 const rows=field.map(h=>({h,strength:Math.max(1,previewStrength(h,rc))})).sort((a,b)=>b.strength-a.strength);
 const weights=rows.map(x=>Math.pow(x.strength,4.25)),sum=weights.reduce((a,b)=>a+b,0);
 rows.forEach((x,i)=>{
   const p=weights[i]/sum;
   x.popularity=i+1;
   x.winOdds=clamp(Math.round((.80/Math.max(.008,p))*10)/10,1.3,99.9);
   const pp=clamp(p*2.6,.08,.72);
   x.placeOdds=clamp(Math.round((.82/pp)*10)/10,1.1,18);
 });
 return rows;
}
function setRaceRegistration(idx,hid,checked=true,quiet=false){
 const rc=currentRaces[idx],h=S.horses.find(x=>x.id===hid);if(!rc||!h)return false;
 if(isRaceCompleted(idx)){if(!quiet)showGameMoment("lock","開催済み",rc.name,"このレースは今週すでに終了しています。");return false}
 if(checked){
   if(!eligible(h,rc)){if(!quiet){const es=gradeEntryStatus(h,rc.grade);showGameMoment("lock","出走登録不可",h.name,es.reason)}return false}
   if(!canHorseSpend(h,2,true,`${rc.name} 出走登録`)){if(!quiet)showGameMoment("lock","AP不足",h.name,"レースには2AP必要です。");return false}
 }
 const key=raceEventKey(idx),ids=new Set(registeredHorseIds(idx));
 if(checked)ids.add(hid);else ids.delete(hid);
 if(ids.size>11){if(!quiet)showGameMoment("lock","登録頭数上限","最大11頭","12頭立てのためNPC馬を最低1頭残します。");return false}
 S.raceRegistrations=S.raceRegistrations||{};S.raceRegistrations[key]=[...ids];
 // Registration change invalidates odds/program and any pending bets on this event.
 const oldProgram=S.racePrograms?.[key];
 if(oldProgram){
   const betKeys=new Set((S.pendingBets||[]).filter(b=>b.programKey===oldProgram.key).map(b=>b.key));
   if(betKeys.size){
     const refund=(S.pendingBets||[]).filter(b=>betKeys.has(b.key)).reduce((sum,b)=>sum+(b.amount||0),0);
     if(refund>0){S.money+=refund;addTransaction("income","馬券取消返金",refund,`${rc.name} 出走登録変更`);S.betStats.staked=Math.max(0,(S.betStats.staked||0)-refund)}
     S.pendingBets=S.pendingBets.filter(b=>!betKeys.has(b.key));
   }
 }
 if(S.racePrograms)delete S.racePrograms[key];
 if(!quiet)log(`${rc.name}：${h.name}を${checked?"出走登録":"登録取消"}。現在${ids.size}頭登録。`);
 renderRace();return true;
}
function toggleRaceRegistration(idx,hid){
 const checked=!registeredHorseIds(idx).includes(hid);
 return setRaceRegistration(idx,hid,checked,false);
}
function prepareRaceProgram(idx,hidOrForce=null,force=false){
 const rc=currentRaces[idx];if(!rc)return null;
 const eventKey=raceEventKey(idx);
 // Backward-compatible API: supplying a horse id registers it, but never creates a separate race.
 if(typeof hidOrForce==="string"&&S.horses.some(h=>h.id===hidOrForce)&&!registeredHorseIds(idx).includes(hidOrForce)){
   setRaceRegistration(idx,hidOrForce,true,true);
 }
 if(typeof hidOrForce==="boolean")force=hidOrForce;
 if(!force&&S.racePrograms?.[eventKey])return S.racePrograms[eventKey];

 const owned=registeredHorses(idx);
 if(!owned.length)return null;

 const q=gradeQuality(rc.grade),classLevel=rc.grade==="条件戦"?Math.min(3,Math.min(...owned.map(h=>h.wins||0))):0;
 const lo=rc.grade==="条件戦"?44+classLevel*7:rc.grade==="OP"?68:rc.grade==="G3"?73:rc.grade==="G2"?78:83;
 const hi=Math.min(99,lo+14);
 let rivals=(S.rivalPool||[]).filter(x=>eligible(x,rc)&&!owned.some(h=>h.id===x.id)&&(x.npcFarmId&&typeof udNpcCanEnter==="function"?udNpcCanEnter(x,rc):ability(x)>=lo&&ability(x)<=hi));
 for(let i=rivals.length-1;i>0;i--){const j=ri(0,i);[rivals[i],rivals[j]]=[rivals[j],rivals[i]]}
 rivals.sort((a,b)=>Number(!!b.npcFarmId)-Number(!!a.npcFarmId));
 rivals=rivals.slice(0,12-owned.length);
 while(rivals.length<12-owned.length){
   const age=rc.age.startsWith("3")?3:ri(rc.age==="4+"?4:2,5);
   const nh=mkRival(age,ri(lo,hi));
   // Match generated entrants to effective ability rather than unadjusted genetic quality.
   for(let attempt=0;attempt<8&&(ability(nh)<lo||ability(nh)>hi);attempt++){
     const delta=ability(nh)<lo?lo-ability(nh):hi-ability(nh);
     for(const k of ["speed","stamina","power","guts","temper"])nh[k]=clamp(nh[k]+delta,20,99);
   }
   if(rc.age==="3F")nh.sex="牝";
   nh.transientRaceEntry=true;rivals.push(nh);
 }
 const field=[...owned,...rivals].slice(0,12),odds=programOdds(field,rc);
 const entries=odds.map((row,n)=>({
   gate:n+1,id:row.h.id,name:row.h.name,owner:row.h.owner||"あなた",style:row.h.style,age:row.h.age,sex:row.h.sex,
   ability:ability(row.h),popularity:row.popularity,winOdds:row.winOdds,placeOdds:row.placeOdds,user:owned.some(h=>h.id===row.h.id),horse:row.h
 }));
 const p={key:eventKey,turn:turnKey(),raceIndex:idx,raceId:rc.id,raceName:rc.name,playerHorseIds:owned.map(h=>h.id),entries,createdAt:Date.now()};
 S.racePrograms=S.racePrograms||{};S.racePrograms[eventKey]=p;return p;
}
function updateRaceProgram(idx){prepareRaceProgram(idx,true);renderRace()}
function raceRegistrationControls(idx){
 const rc=currentRaces[idx],done=isRaceCompleted(idx),ids=registeredHorseIds(idx);
 const rows=(S.horses||[]).map(h=>{
   const reg=ids.includes(h.id),es=gradeEntryStatus(h,rc.grade),ap=horseActionState(h),ok=!done&&eligible(h,rc)&&ap.remaining>=2&&!ap.raced;
   return `<button class="race-reg ${reg?"registered":""}" ${(!ok&&!reg)?"disabled":""} onclick="toggleRaceRegistration(${idx},'${h.id}')"><span>${reg?"✓":"+"}</span><b>${h.name}</b><small>${raceClass(h)} / AP${ap.remaining}${!eligible(h,rc)?` / ${es.reason}`:""}</small></button>`;
 }).join("");
 return `<div class="race-registration"><div class="program-head"><b>持ち馬 出走登録</b><span class="small">${ids.length}頭登録${done?" / 開催済み":""}</span></div><div class="race-reg-list">${rows}</div></div>`;
}
function raceProgramTable(idx){
 const p=prepareRaceProgram(idx,false);if(!p)return '<div class="muted">出走可能な持ち馬を登録してください。</div>';
 return `<div class="program-head"><b>確定出馬表 12頭</b><span class="small">持ち馬${p.playerHorseIds.length}頭 / 人気・オッズ固定</span></div><div class="program-table">${[...p.entries].sort((a,b)=>a.popularity-b.popularity).map(e=>`<div class="program-row ${e.user?"user":""}"><span class="gate">${e.gate}</span><span class="pop">${e.popularity}人気</span><span class="runner"><b>${e.name}</b><small>${e.age}歳${e.sex} / ${e.owner}</small></span><span class="style">${e.style}</span><span class="odds">単 <b>${e.winOdds.toFixed(1)}</b><small>複 ${e.placeOdds.toFixed(1)}</small></span>${e.user?'<span class="tag good">MY</span>':""}</div>`).join("")}</div>`;
}
function placeProgramBet(idx,hid,targetHorseId,type,amount){return safe(()=>{amount=Math.floor(Number(amount)/100)*100;if(!["win","place"].includes(type)||amount<100||amount>100000){log("馬券は1点100〜100,000円（100円単位）。");return false}if(isRaceCompleted(idx)){log("このレースはすでに終了している。");return false}const rc=currentRaces[idx],p=prepareRaceProgram(idx,false);if(!rc||!p)return false;const e=p.entries.find(x=>x.id===targetHorseId);if(!e)return false;const key=`${p.key}|${targetHorseId}|${type}`,existing=(S.pendingBets||[]).find(b=>b.key===key),combined=(existing?.amount||0)+amount;if(combined>100000){log("同一馬・同一券種の購入上限は100,000円。");return false}if(S.money<amount){log("馬券購入資金が不足。");return false}const odds=type==="win"?e.winOdds:e.placeOdds;moneyOut(amount,"馬券購入",`${rc.name} / ${e.name} / ${type==="win"?"単勝":"複勝"}`);if(existing)existing.amount=combined;else S.pendingBets.push({key,programKey:p.key,turn:turnKey(),raceIndex:idx,race:rc.name,playerHorseId,targetHorseId,horseId:targetHorseId,horse:e.name,type,amount,odds,placedAt:Date.now()});S.betStats.staked+=amount;log(`${rc.name} ${e.name} ${type==="win"?"単勝":"複勝"} ${yen(amount)} を購入（${odds.toFixed(1)}倍）。`);renderRace();return true},"placeProgramBet")
}
function settleProgramBets(program,idx,rc,res){
 const targets=(S.pendingBets||[]).filter(b=>b.programKey===program.key),rankMap=new Map(res.map((z,i)=>[z.x.id,i+1]));let staked=0,returned=0,wins=0;
 targets.forEach(b=>{staked+=b.amount;const rank=rankMap.get(b.targetHorseId||b.horseId)||99,hit=b.type==="win"?rank===1:rank<=3,payout=hit?Math.round(b.amount*b.odds):0;if(payout){moneyIn(payout,"馬券払戻",`${rc.name} / ${b.horse}`);returned+=payout;wins++;S.betStats.returned+=payout;S.betStats.wins++}S.betHistory.unshift({...b,rank,hit,payout,settledAt:Date.now()});log(`${rc.name} 馬券結果：${b.horse} ${rank}着 / ${hit?`的中 ${yen(payout)}`:"不的中"}`)});S.betHistory=S.betHistory.slice(0,100);const keys=new Set(targets.map(b=>b.key));S.pendingBets=S.pendingBets.filter(b=>!keys.has(b.key));return{staked,returned,wins};
}

function settleRaceBets(h,idx,rc,rank){const targets=(S.pendingBets||[]).filter(b=>b.turn===turnKey()&&b.raceIndex===idx&&b.horseId===h.id);if(!targets.length)return{staked:0,returned:0,wins:0};let staked=0,returned=0,wins=0;targets.forEach(b=>{staked+=b.amount;const hit=b.type==="win"?rank===1:rank<=3,payout=hit?Math.round(b.amount*b.odds):0;if(payout>0){moneyIn(payout,"馬券払戻",`${rc.name} / ${h.name} / ${b.type==="win"?"単勝":"複勝"}`);returned+=payout;wins++;S.betStats.returned+=payout;S.betStats.wins++}S.betHistory.unshift({...b,rank,hit,payout,settledAt:Date.now()});log(`${rc.name} 馬券：${h.name} ${rank}着 / ${b.type==="win"?"単勝":"複勝"} ${hit?`的中 ${yen(payout)}`:"不的中"}`)});S.betHistory=S.betHistory.slice(0,100);const keys=new Set(targets.map(b=>b.key));S.pendingBets=S.pendingBets.filter(b=>!keys.has(b.key));return{staked,returned,wins}}
function betPanelForRace(r,i){
 const p=prepareRaceProgram(i,false),entries=p?.entries||[];
 if(!p)return '<div class="bet-box"><div class="muted">先に持ち馬を1頭以上出走登録してください。</div></div>';
 const opts=[...entries].sort((a,b)=>a.popularity-b.popularity).map(e=>`<option value="${e.id}">${e.popularity}人気 ${e.name} / 単${e.winOdds.toFixed(1)} / 複${e.placeOdds.toFixed(1)}</option>`).join("");
 const bets=(S.pendingBets||[]).filter(b=>b.programKey===p.key);
 return `<div class="bet-box"><div class="bet-title">馬券購入 — 同一レース12頭</div><select id="betHorse${i}">${opts}</select><div class="bet-controls"><select id="betType${i}"><option value="win">単勝</option><option value="place">複勝</option></select><input id="betAmount${i}" type="number" min="100" max="100000" step="100" value="1000"><button ${isRaceCompleted(i)?"disabled":""} onclick="placeProgramBet(${i},'',document.getElementById('betHorse${i}').value,document.getElementById('betType${i}').value,document.getElementById('betAmount${i}').value)">購入</button></div>${bets.length?`<div class="small bet-pending">${bets.map(b=>`${b.horse} ${b.type==="win"?"単勝":"複勝"} ${yen(b.amount)} @${b.odds.toFixed(1)}`).join("<br>")}</div>`:""}</div>`;
}
function bettingSummaryHtml(){const s=S.betStats||{staked:0,returned:0,wins:0},profit=s.returned-s.staked;return `<div class="bet-summary"><div><span>累計購入</span><b>${yen(s.staked)}</b></div><div><span>累計払戻</span><b>${yen(s.returned)}</b></div><div><span>収支</span><b class="${profit>=0?"good":"bad"}">${profit>=0?"+":""}${yen(profit)}</b></div><div><span>的中</span><b>${s.wins}回</b></div></div>`}
function recordRaceRunnerResult(x,rc,rk,earned,autonomous=false){
     x.races=(x.races||0)+1;x.form=x.form||[];x.form.unshift(rk);x.form=x.form.slice(0,5);
     x.earnings=(x.earnings||0)+earned;x.seasonEarnings=(x.seasonEarnings||0)+earned;
     if(rk===1){
       x.wins=(x.wins||0)+1;x.seasonWins=(x.seasonWins||0)+1;
       if(["G1","G2","G3"].includes(rc.grade)){x.gradeWins=(x.gradeWins||0)+1;ensureCareerProgress(x);x.gradeWinCounts[rc.grade]=(x.gradeWinCounts[rc.grade]||0)+1}
       if(rc.grade==="G1"){x.g1Wins=(x.g1Wins||0)+1;x.seasonG1=(x.seasonG1||0)+1;x.titles=x.titles||[];x.titles.push(rc.name)}
     }
     lineageResult(x,earned,rk===1,rk===1&&rc.grade==="G1");
     if(x.rival){x.fatigue=clamp((x.fatigue||0)+ri(8,16),0,100);x.condition=clamp((x.condition||75)+ri(-5,3),45,100)}
   if(x.npcFarmId&&typeof udRecordNpcRaceResult==="function")udRecordNpcRaceResult(x,rc,rk,earned,autonomous);
}

function enterRace(hid,idx,jockeyId=null,quiet=false){
 return safe(()=>{
   const rc=currentRaces[idx];if(!rc)return null;
   if(isRaceCompleted(idx)){if(!quiet)showGameMoment("lock","開催済み",rc.name,"このレースは今週すでに終了しています。");return null}
   if(hid&&S.horses.some(h=>h.id===hid)&&!registeredHorseIds(idx).includes(hid))setRaceRegistration(idx,hid,true,true);
   const owned=registeredHorses(idx);
   if(!owned.length){if(!quiet)showGameMoment("lock","出走馬未登録",rc.name,"持ち馬を1頭以上登録してください。");return null}

   for(const h of owned){
     if(!eligible(h,rc)){if(!quiet){const es=gradeEntryStatus(h,rc.grade);showGameMoment("lock","出走資格なし",h.name,es.reason)}return null}
     if(!canHorseSpend(h,2,true,`${rc.name} 出走`)){if(!quiet)showGameMoment("lock","AP不足",h.name,"登録馬全頭に2AP必要です。");return null}
   }

   const program=prepareRaceProgram(idx,false);if(!program)return null;
   if(typeof udNpcLiveHorse==="function"&&program.entries.some(e=>e.horse.npcFarmId&&(!udNpcLiveHorse(e.horse)||!udNpcCanEnter(udNpcLiveHorse(e.horse),rc))))return null;
   const availableJockeys=[...JOCKEYS].sort((a,b)=>b.skill-a.skill);
   const jockeyMap=new Map();
   owned.forEach((h,i)=>{
     const preferred=i===0&&jockeyId?JOCKEYS.find(j=>j.id===jockeyId):null;
     jockeyMap.set(h.id,preferred||availableJockeys[i%availableJockeys.length]||JOCKEYS[4]);
   });
   const totalFees=owned.reduce((s,h)=>s+(jockeyMap.get(h.id)?.fee||0),0);
   if(S.money<totalFees){if(!quiet)showGameMoment("lock","騎手料不足",yen(totalFees),`登録${owned.length}頭分の騎手料が必要です。`);return null}

   owned.forEach(h=>{
     consumeHorseAction(h,`${rc.name} 出走`,2,{raced:true});
     const j=jockeyMap.get(h.id);moneyOut(j.fee,"騎手料",`${j.name} / ${rc.name} / ${h.name}`);
   });

   const field=program.entries.map(e=>typeof udNpcLiveHorse==="function"?udNpcLiveHorse(e.horse):e.horse),front=field.filter(x=>x.style==="逃げ"||x.style==="先行").length;
   const pace=front>=7?"ハイ":front<=4?"スロー":"平均";
   const res=field.map(x=>{
     const trip=raceTripEffect(x,field,pace,rc),j=jockeyMap.get(x.id)||JOCKEYS[ri(1,4)];
     return{x,trip,s:raceScore(x,rc,j,pace,!x.rival)*trip.mod*(x.rival?1:(1+activeStaffBonus("race")))}
   }).sort((a,b)=>b.s-a.s);

   const ownedResults=owned.map(h=>({h,rank:res.findIndex(z=>z.x.id===h.id)+1,jockey:jockeyMap.get(h.id)})).sort((a,b)=>a.rank-b.rank);
   const priorRaces=new Map(owned.map(h=>[h.id,h.races||0]));

   res.forEach((z,i)=>recordRaceRunnerResult(z.x,rc,i+1,racePayout(i+1,rc.prize)));

   let totalPlayerPrize=0;
   ownedResults.forEach(({h,rank,jockey})=>{
     ensureCareerProgress(h);h.developmentIntel=clamp(h.developmentIntel+2,0,50);
     h.fatigue=clamp(h.fatigue+ri(15,25),0,100);h.condition=clamp(h.condition+ri(-8,3),25,100);
     postRaceDiagnosis(h,rc,rank);
     const earned=racePayout(rank,rc.prize);totalPlayerPrize+=earned;
     if(earned>0)moneyIn(earned,"賞金",`${h.name} / ${rc.name} ${rank}着`);
     S.totalEarnings+=earned;
     if(rank===1){
       S.totalWins++;const f=rc.grade==="G1"?25:rc.grade==="G2"?12:rc.grade==="G3"?8:rc.grade==="OP"?3:1;S.fame+=f;
       if(rc.grade==="G1"){S.totalG1++;S.seasonG1++;if(h.homebred){S.campaign=S.campaign||{};S.campaign.homebredG1=true;}gainInfluence(3,`${rc.name}制覇`)}else if(["G2","G3"].includes(rc.grade)){gainInfluence(1,`${rc.grade}勝利`)}
     }
     if((priorRaces.get(h.id)||0)===0)storyEvent(h,`${rc.name}でデビュー (${rank}着)`);
     if(rank===1&&h.wins===1)storyEvent(h,`${rc.name}で初勝利`);
     if(rank===1&&rc.grade==="G1")storyEvent(h,`G1 ${rc.name} 制覇`);
     S.records.unshift({date:dateText(),race:rc.name,grade:rc.grade,surface:rc.surface,dist:rc.dist,going:rc.going,direction:rc.direction,horse:h.name,jockey:jockey.name,pace,rank,earned,sameRaceGroup:program.key});
   });
   S.records=S.records.slice(0,500);

   const betSettlement=settleProgramBets(program,idx,rc,res),finishMeta=raceFinishMeta(res);
   const focus=ownedResults[0],focusHorse=focus.h,focusRank=focus.rank;
   S.lastRace={
     race:rc.name,grade:rc.grade,dist:rc.dist,surface:rc.surface,programKey:program.key,
     entries:program.entries.map(e=>({gate:e.gate,id:e.id,name:e.name,popularity:e.popularity,winOdds:e.winOdds,placeOdds:e.placeOdds,user:e.user})),
     ownedResults:ownedResults.map(x=>({id:x.h.id,name:x.h.name,rank:x.rank,earned:racePayout(x.rank,rc.prize)})),
     betSettlement,pace,going:rc.going,direction:rc.direction,hill:rc.hill,photo:finishMeta.photo,margin:finishMeta.margin,moments:finishMeta.moments,
     tactics:(res.find(z=>z.x.id===focusHorse.id)?.trip?.flags||[]),replay:buildReplay(res,rc,pace),
     runner:res.map((z,i)=>({id:z.x.id,name:z.x.name,owner:z.x.owner||"あなた",style:z.x.style,rank:i+1,user:!z.x.rival,pct:i===0?100:+clamp(99.2-i*.35,94,99).toFixed(1)}))
   };
   S.completedRaceEvents=S.completedRaceEvents||{};S.completedRaceEvents[raceEventKey(idx)]={at:Date.now(),race:rc.name,programKey:program.key,ownedHorseIds:owned.map(h=>h.id)};

   if(!quiet)markTutorial("race");
   if(!quiet)log(`${rc.name}(${rc.grade}) に持ち馬${owned.length}頭が同時出走。${ownedResults.map(x=>`${x.h.name}${x.rank}着`).join(" / ")}。`);
   buildPremiumReplaySnapshot(res,focusHorse,focusRank,pace);
   if(!quiet){
     showGameMoment("race",`${rc.name} — 発走`,`${owned.length}頭の持ち馬が同じレースにゲートイン。`,owned.map(h=>h.name).join(" / "));playSfx("race");
     setTimeout(()=>{document.getElementById('gameMoment')?.classList.remove('show');showTab('race');playPremiumReplay(0)},850)
   }
   return{rank:focusRank,results:ownedResults.map(x=>({horse:x.h.name,id:x.h.id,rank:x.rank,earned:racePayout(x.rank,rc.prize)})),earned:totalPlayerPrize,grade:rc.grade}
 },"enterRace")
}
