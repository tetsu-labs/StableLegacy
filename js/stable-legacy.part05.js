function offerNpcLoan(farmId,amount=5000000){
 return safe(()=>{const farm=farmById(farmId),st=strategyState();amount=Math.floor(Number(amount)/100000)*100000;if(!farm||farm.acquired||amount<1000000)return false;if((S.influence||0)<40){showGameMoment("lock","影響力不足","融資には影響力40が必要");return false}if(S.money<amount){showGameMoment("lock","資金不足",yen(amount));return false}if(typeof udMacroLoanAllowed==="function"&&!udMacroLoanAllowed(farm,amount)){showGameMoment("lock","信用審査不可","信用収縮・債務超過","再建支援を検討してください。");return false}moneyOut(amount,"牧場融資",`${farm.name}へ融資`);farm.wealth+=amount;farm.debt=(farm.debt||0)+amount;const baseRate=clamp(.08-(farm.relation||0)/2000,.035,.10),rate=typeof udMacroLoanRate==="function"?udMacroLoanRate(baseRate):baseRate,loan={id:`loan-${Date.now()}-${ri(10,99)}`,farmId,principal:amount,rate,due:strategyWeekIndex()+48,status:"active"};st.loans.push(loan);changeRelation(farm,18,"資金支援");gainInfluence(2,"他牧場への融資");strategyLog(`${farm.name}へ ${yen(amount)} を年利${Math.round(rate*1000)/10}%で融資。`);showGameMoment("auction","牧場融資成立",`${farm.name}へ ${yen(amount)}`,`返済期限 48週 / 年利${Math.round(rate*1000)/10}%`);renderStrategy();renderTop();return loan},"offerNpcLoan")
}
function acquisitionPrice(farm){const intel=strategyState().intel,discount=intel?.type==="distress"&&intel.farmId===farm.id?.15:0;return Math.max(8000000,Math.round((farm.wealth*1.15+farm.reputation*180000+farm.strength*220000)*(1-discount)/100000)*100000)}
function acquireFarm(farmId){
 return safe(()=>{const farm=farmById(farmId),st=strategyState();if(!farm||farm.acquired)return false;if((S.influence||0)<80){showGameMoment("lock","影響力不足","牧場買収には影響力80が必要");return false}const price=acquisitionPrice(farm);if(S.money<price){showGameMoment("lock","買収資金不足",yen(price),`所持金 ${yen(S.money)}`);return false}moneyOut(price,"牧場買収",`${farm.name}買収`);farm.acquired=true;farm.playerEquity=100;farm.relation=100;st.acquisitions.push({farmId,price,at:Date.now(),date:dateText()});gainInfluence(10,"牧場買収");strategyLog(`${farm.name}を ${yen(price)} で買収。子会社化。`);showGameMoment("race","牧場買収完了",`<b>${farm.name}</b>を傘下へ。`,`買収額 ${yen(price)} / 以後週次配当`);playSfx("win");renderStrategy();renderTop();return true},"acquireFarm")
}
function buyInsiderInfo(){
 return safe(()=>{const st=strategyState();if(st.intelKey===turnKey()){showGameMoment("lock","今週は情報購入済み","情報屋は週1回まで");return false}const fee=350000;if(S.money<fee)return false;moneyOut(fee,"情報料","競馬界情報屋");st.intelKey=turnKey();const roll=runtimeRandom();let intel;if(roll<.42&&(S.market||[]).length){const h=S.market[ri(0,S.market.length-1)];h.intelRevealed=true;intel={type:"auction",horseId:h.id,title:`競り内部情報：${h.name}`,text:`ライバル入札上限は約 ${yen(h.aiLimit)}。`,expires:strategyWeekIndex()+4}}
 else if(roll<.78&&(S.npcFarms||[]).some(n=>!n.acquired)){const farms=S.npcFarms.filter(n=>!n.acquired),farm=farms.sort((a,b)=>a.wealth-b.wealth)[0];farm.distress=true;intel={type:"distress",farmId:farm.id,title:`資金難情報：${farm.name}`,text:"今後4週、買収評価額が15%低下。",expires:strategyWeekIndex()+4}}
 else{const farm=S.npcFarms.filter(n=>!n.acquired)[ri(0,Math.max(0,S.npcFarms.filter(n=>!n.acquired).length-1))];if(farm){changeRelation(farm,8,"情報屋の仲介");intel={type:"contact",farmId:farm.id,title:`人脈情報：${farm.name}`,text:"キーパーソンとの接点を獲得。関係+8。",expires:strategyWeekIndex()+4}}else intel={type:"market",title:"市場分析",text:"今週は決定的な情報なし。",expires:strategyWeekIndex()+1}}
 st.intel=intel;gainInfluence(1,"情報網の構築");strategyLog(`情報屋：${intel.title} — ${intel.text}`);showGameMoment("auction","情報を入手",intel.title,intel.text);playSfx("bid");renderStrategy();renderMarket();return intel},"buyInsiderInfo")
}
function diplomacyGift(farmId,amount=500000){const farm=farmById(farmId),st=strategyState();amount=Math.max(100000,Math.floor(Number(amount)/100000)*100000);if(!farm||farm.acquired||S.money<amount||st.negotiationKey===turnKey())return false;st.negotiationKey=turnKey();moneyOut(amount,"関係構築",`${farm.name}との共同イベント`);const plus=clamp(Math.round(amount/100000)+5,6,18);changeRelation(farm,plus,"共同事業・接待");gainInfluence(1,"業界人脈");renderStrategy();return true}
function npcManagementHtml(f){
 const p=npcBudgetPlan(f),last=(f.managementHistory||[]).slice(-1)[0];
 return `<div class="small" style="margin:8px 0">経営方針：<b>${p.policy}</b> / 投資予算 ${yen(p.investment)}${last?`<br>前年収支 ${yen(last.profit)} / 売上 ${yen(last.revenue)} / 投資 ${yen(last.investment)}`:"<br>決算記録なし"}</div>`;
}
function strategySummaryHtml(){const st=strategyState(),activeLoans=st.loans.filter(x=>x.status==="active"),owned=(S.npcFarms||[]).filter(n=>n.acquired);return `<div class="strategy-kpis"><div><small>影響力</small><b>${S.influence||0}/100</b></div><div><small>融資残高</small><b>${yen(activeLoans.reduce((s,x)=>s+x.principal,0))}</b></div><div><small>傘下牧場</small><b>${owned.length}</b></div><div><small>有効人材</small><b>${st.staffBonuses.length}</b></div></div>`}
function renderStrategy(){
 const el=document.getElementById("tab-strategy");if(!el)return;const st=strategyState(),intel=st.intel&&st.intel.expires>=strategyWeekIndex()?st.intel:null;
 const staff=st.staffBonuses.filter(b=>b.until>=strategyWeekIndex());
 el.innerHTML=`<div class="strategy-hero"><div><div class="eyebrow">INFLUENCE & NEGOTIATION</div><h2>調略・競馬界ネットワーク</h2><p>資金、人脈、契約、融資を使い、ライバル牧場との力関係を変える。</p></div><div class="influence-orb"><b>${S.influence||0}</b><small>影響力</small></div></div>${strategySummaryHtml()}${intel?`<div class="intel-card"><div class="eyebrow">ACTIVE INTEL</div><b>${intel.title}</b><div>${intel.text}</div><small>有効期限：あと${Math.max(0,intel.expires-strategyWeekIndex())}週</small></div>`:""}<div class="strategy-actions"><button class="primary" onclick="buyInsiderInfo()" ${st.intelKey===turnKey()?"disabled":""}>情報屋に35万円払う</button><div class="small">情報屋：競り上限、資金難牧場、業界人脈などを入手。</div></div><div class="strategy-grid">${(S.npcFarms||[]).map(f=>{const price=acquisitionPrice(f),rel=f.relation||0;return `<div class="farm-strategy-card ${f.acquired?"acquired":""}"><div class="top"><div><b>${f.name}</b><small>${f.acquired?"あなたの傘下":relationLabel(rel)} / 関係 ${rel>=0?"+":""}${rel}</small></div><span class="tag">影響 ${f.reputation}</span></div><div class="farm-bars"><div><span>資金力</span><i style="width:${clamp(f.wealth/50000000*100,5,100)}%"></i></div><div><span>競走力</span><i style="width:${f.strength}%"></i></div></div><div class="small">資産 ${yen(f.wealth)} / G1 ${f.g1||0} / 持分 ${f.playerEquity||0}%${f.debt?` / 借入 ${yen(f.debt)}`:""}</div>${npcManagementHtml(f)}${f.acquired?`<div class="good" style="margin-top:8px">子会社化済み — 週次配当あり</div>`:`<div class="strategy-buttons"><button onclick="diplomacyGift('${f.id}',500000)">関係構築 50万</button><button ${(S.influence||0)<20?"disabled":""} onclick="poachTrainer('${f.id}')">調教師引抜</button><button ${(S.influence||0)<20?"disabled":""} onclick="poachJockey('${f.id}')">騎手引抜</button><button ${(S.influence||0)<40?"disabled":""} onclick="offerNpcLoan('${f.id}',5000000)">500万融資</button><button class="primary" ${(S.influence||0)<80||S.money<price?"disabled":""} onclick="acquireFarm('${f.id}')">買収 ${yen(price)}</button></div>`}</div>`}).join("")}</div><div class="card" style="margin-top:12px"><h3>有効な人材・契約</h3>${staff.length?staff.map(b=>`<div class="lineage"><span><b>${b.source}</b> — ${b.type==="training"?"調教":b.type==="recovery"?"回復":"レース"}</span><span>+${Math.round(b.value*1000)/10}% / 残${Math.max(0,b.until-strategyWeekIndex())}週</span></div>`).join(""):"<div class='muted'>なし</div>"}</div><div class="card" style="margin-top:12px"><h3>調略履歴</h3>${st.history.slice(0,15).map(x=>`<div class="item small"><b>${x.date}</b> ${x.text}</div>`).join("")||"<div class='muted'>まだ記録なし</div>"}</div>`
}

// NPC management: annual budget allocation, bounded investment and persistent accounts.
function npcBudgetPlan(n){
 const cash=Math.max(0,Number(n.wealth)||0),debt=Math.max(0,Number(n.debt)||0);
 const reserve=4000000+Math.min(debt,10000000);
 const policy=cash<reserve?"再建":debt>cash*.35?"債務優先":n.strength<72?"育成重視":cash>22000000?"拡張":"安定経営";
 const operating=Math.min(cash,Math.round(900000+n.strength*18000));
 const available=Math.max(0,cash-operating-reserve);
 const investment=Math.round(Math.min(6000000,available*({再建:0,債務優先:.08,育成重視:.48,拡張:.55,安定経営:.25}[policy])));
 return {policy,operating,investment,reserve};
}
function simulateNpcYear(){
 for(const n of S.npcFarms||[]){
  if(typeof udInsolvent==="function"&&udInsolvent(n)){n.seasonG1=0;continue;}
  const plan=npcBudgetPlan(n),opening=Math.max(0,Number(n.wealth)||0);
  const chance=clamp((n.strength-50)/50+Math.min(opening,50000000)/80000000,.10,.86);
  const liveRacing=!!((n.startup||n.managedRacing)&&typeof underdogState==="function"&&underdogState());
  let wins=0;if(!liveRacing)for(const race of CALENDAR)if(runtimeRandom()<chance*.16)wins++;
  const demand=typeof udMacroFactor==="function"?udMacroFactor("demand"):1,prizeFactor=typeof udMacroFactor==="function"?udMacroFactor("prize"):1;
  const revenue=Math.max(0,Math.round((1800000+n.reputation*26000)*demand+wins*9000000*prizeFactor+ri(-900000,900000)));
  const expense=plan.operating+plan.investment;
  n.wealth=opening+revenue-expense;
  if(liveRacing){n.lastSeasonG1=n.seasonG1||0;n.seasonG1=0;}else{n.g1=(n.g1||0)+wins;n.seasonG1=wins;}
  n.reputation=clamp(n.reputation+wins*4+ri(-2,2)+(n.acquired?1:0),10,99);
  n.strength=clamp(n.strength+ri(-2,1)+Math.min(4,Math.floor(plan.investment/1000000))-(plan.policy==="再建"?1:0),45,95);
  n.best=!liveRacing&&wins?horseName():n.best;n.distress=n.wealth<4500000;
  const entry={year:S.year-1,policy:plan.policy,opening,revenue,operating:plan.operating,investment:plan.investment,profit:revenue-expense,closing:n.wealth};
  n.managementHistory=[...(Array.isArray(n.managementHistory)?n.managementHistory:[]),entry].slice(-30);
  if(n.acquired&&wins>0)gainInfluence(1,`${n.name}のG1実績`);
 }
}
function leaderboard(){const rows=[{name:"あなたの牧場",wealth:S.money,reputation:S.fame,g1:S.totalG1,seasonG1:S.seasonG1,player:true},...(S.npcFarms||[])];return rows.sort((a,b)=>(b.g1*100+b.reputation)-(a.g1*100+a.reputation))}
function repeatedAncestors(a,b){const aa=[a.sire,a.dam,...(a.ancestors||[])].filter(Boolean),bb=[b.sire,b.dam,...(b.ancestors||[])].filter(Boolean);const ca={},cb={};aa.forEach(x=>ca[x]=(ca[x]||0)+1);bb.forEach(x=>cb[x]=(cb[x]||0)+1);return Object.keys(ca).filter(k=>cb[k]).map(k=>[k,Math.min(ca[k],cb[k])+1]).sort((x,y)=>y[1]-x[1])}
function nickBonus(m,st){const arr=LINE_NICKS[st.sireLine]||[];return arr.includes(m.damLine)?6:0}
function lineTrait(line){return SIRE_LINE_TRAITS[line]||{label:"バランス型",boost:{consistency:2}}}
function broodmareSireEffect(m){const e=BMS_LINE_EFFECTS[m.sireLine]||{label:"母父バランス",boost:{consistency:1}};return e}
function outcrossEffect(m,st,reps){const distant=(reps||[]).length===0&&m.sireLine!==st.sireLine&&m.damLine!==st.sireLine;return distant?{active:true,bonus:4,label:"アウトブリード",boost:{health:3,consistency:2,temper:1}}:{active:false,bonus:0,label:"なし",boost:{}}}
function mergeBoosts(...objs){const out={};objs.forEach(o=>Object.entries(o||{}).forEach(([k,v])=>out[k]=(out[k]||0)+v));return out}
function breedingPreview(m,st){const reps=repeatedAncestors(m,st);const inbreed=Math.min(10,reps.reduce((s,x)=>s+(x[1]-1)*1.5,0));const nick=nickBonus(m,st);const sireTrait=lineTrait(st.sireLine),bms=broodmareSireEffect(m),outcross=outcrossEffect(m,st,reps);const base=Math.round((rawAbility(m)+rawAbility(st))/2);const traitValue=Object.values(sireTrait.boost).reduce((a,b)=>a+b,0)*.35;const bmsValue=Object.values(bms.boost).reduce((a,b)=>a+b,0)*.30;const score=Math.round(base+nick+outcross.bonus+traitValue+bmsValue-inbreed*.6);return{reps,inbreed,nick,sireTrait,bms,outcross,score,reasons:[sireTrait.label,bms.label,outcross.active?"アウトブリード+4":"",nick?`ニックス+${nick}`:""].filter(Boolean)}}
function breedingScore(h){return Math.round(rawAbility(h)+(h.nickBonus||0)+(h.outcrossBonus||0)-(h.inbreedCoeff||0)*.4)}
function breed(mareId,stallionId,quiet=false){return safe(()=>{const m=S.mares.find(x=>x.id===mareId),st=S.stallions.find(x=>x.id===stallionId);if(!m||!st)return false;if(S.money<st.fee){if(!quiet)log("種付け料が不足している。");return false}if(S.foalQueue.some(f=>f.mareId===m.id)){if(!quiet)log(`${m.name}はすでに受胎中。`);return false}moneyOut(st.fee,"種付け費",`${m.name} × ${st.name}`);const pv=breedingPreview(m,st),mid=k=>((m.genes?.[k]??m[k])+(st.genes?.[k]??st[k]))/2,n=()=>ri(-10,10),boost=mergeBoosts(pv.sireTrait.boost,pv.bms.boost,pv.outcross.boost);let foal=mkHorse({age:0,quality:50,sire:st.name,dam:m.name});["speed","stamina","power","guts","temper","turf","dirt","startSkill","burst","wet","hill","bigRace","consistency"].forEach(k=>foal[k]=clamp(Math.round(mid(k)+n()+pv.nick*.35-pv.inbreed*.2+(boost[k]||0)),20,99));initGenetics(foal,true);if(boost.health)foal.health=clamp(foal.health+boost.health,60,100);foal.turn=runtimeRandom()<.55?m.turn:st.turn;foal.distanceMin=clamp(Math.round((m.distanceMin+st.distanceMin)/200)*100+ri(-200,200),1000,2400);foal.distanceMax=clamp(Math.round((m.distanceMax+st.distanceMax)/200)*100+ri(-200,200),1800,3600);foal.sireLine=st.sireLine;foal.damLine=m.damLine;foal.ancestors=[st.name,m.name,...(st.ancestors||[]).slice(0,6),...(m.ancestors||[]).slice(0,6)];foal.pedigree={name:foal.name,sire:clonePed(st.pedigree||legacyPedigree(st),1),dam:clonePed(m.pedigree||legacyPedigree(m),1)};foal.nickBonus=pv.nick;foal.outcrossBonus=pv.outcross.bonus;foal.inbreedCoeff=+pv.inbreed.toFixed(1);foal.inheritanceNotes=pv.reasons;foal.quirks=traitTags(foal).filter(x=>!["素直","闘争心旺盛","慎重","気難しい","のんびり","勝負好き"].includes(x)&&!x.includes("回り"));if(pv.inbreed>6&&runtimeRandom()<.22){foal.health=ri(75,92);foal.temper=clamp(foal.temper-ri(4,10),20,99);storyEvent(foal,"濃いインブリードを持って誕生")};if(pv.outcross.active)storyEvent(foal,"アウトブリード配合で丈夫さと安定性を期待");storyEvent(foal,`父系特性: ${pv.sireTrait.label} / 母父効果: ${pv.bms.label}`);S.foalQueue.push({horse:foal,due:1,mareId:m.id});if(!quiet)markTutorial("breed");if(!quiet)log(`${m.name} × ${st.name} を配合。${pv.reasons.join(" / ")} / インブリード ${pv.inbreed.toFixed(1)}。`);return true},"breed")}
function raceCard(grade,dist,surface,prize,name=null,age="2+"){return{id:uid(),name:name||`${TRACKS[ri(0,TRACKS.length-1)]} ${dist}m ${grade}`,grade,dist,surface,prize:Math.round(prize*(typeof udMacroFactor==="function"?udMacroFactor("prize"):1)),age,going:GOINGS[ri(0,GOINGS.length-1)],direction:DIRECTIONS[ri(0,1)],hill:runtimeRandom()<.55}}
function gradeQuality(g){return g==="G1"?[72,96]:g==="G2"?[66,90]:g==="G3"?[58,85]:g==="OP"?[50,79]:[40,70]}

function ensureCareerProgress(h){
 h.gradeWinCounts=(h.gradeWinCounts&&typeof h.gradeWinCounts==="object")?h.gradeWinCounts:{G3:0,G2:0,G1:h.g1Wins||0};
 for(const g of ["G3","G2","G1"])h.gradeWinCounts[g]=Number(h.gradeWinCounts[g])||0;
 h.developmentIntel=Number(h.developmentIntel)||0;
 h.trainingSessions=Number(h.trainingSessions)||0;
 return h
}
function raceClass(h){
 ensureCareerProgress(h);
 const w=h.wins||0;
 if(w<=0)return "未勝利";
 if(w===1)return "1勝級";
 if(w===2)return "2勝級";
 if(w===3)return "3勝級";
 return "OP";
}
function raceClassRank(h){
 const c=raceClass(h);
 return {"未勝利":0,"1勝級":1,"2勝級":2,"3勝級":3,"OP":4}[c]??0;
}
function gradeEntryStatus(h,grade){
 ensureCareerProgress(h);
 const open=raceClassRank(h)>=4;
 const graded=(h.gradeWinCounts.G3||0)+(h.gradeWinCounts.G2||0)+(h.gradeWinCounts.G1||0);
 if(grade==="条件戦")return {ok:raceClassRank(h)<=3,reason:open?"すでにOP馬":"条件戦出走可能"};
 if(grade==="OP")return {ok:open,reason:open?"OP出走可能":"通算4勝してOP入りが必要"};
 if(grade==="G3")return {ok:open,reason:open?"G3出走可能":"OP入り（通算4勝）が必要"};
 if(grade==="G2")return {ok:open&&graded>=1,reason:open&&graded>=1?"G2出走可能":"OP入り＋重賞1勝が必要"};
 if(grade==="G1")return {ok:open&&graded>=1,reason:open&&graded>=1?"G1出走可能":"OP入り＋重賞1勝が必要"};
 return {ok:true,reason:"出走可能"};
}
function nextClassGoal(h){
 const c=raceClass(h),w=h.wins||0,graded=(h.gradeWinCounts?.G3||0)+(h.gradeWinCounts?.G2||0)+(h.gradeWinCounts?.G1||0);
 if(c==="未勝利")return "あと1勝で1勝級";
 if(c==="1勝級")return "あと1勝で2勝級";
 if(c==="2勝級")return "あと1勝で3勝級";
 if(c==="3勝級")return "あと1勝でOP入り";
 if(!graded)return "重賞を1勝するとG1出走資格";
 return "G1出走資格あり";
}
function developmentPercent(h){
 initGenetics(h,false);
 const keys=["speed","stamina","power","guts"];
 const vals=keys.map(k=>{
   const base=Number(h.genes?.[k])||Number(h[k])||50;
   const cap=Math.max(base+1,Number(h.trainingCaps?.[k])||base+1);
   return clamp(((Number(h[k])||base)-base)/(cap-base)*100,0,100);
 });
 return Math.round(vals.reduce((a,b)=>a+b,0)/vals.length);
}
function potentialCeiling(h){
 initGenetics(h,false);
 const pseudo={...h,
   speed:h.trainingCaps.speed,
   stamina:h.trainingCaps.stamina,
   power:h.trainingCaps.power,
   guts:h.trainingCaps.guts
 };
 return Math.round(rawAbility(pseudo));
}
function potentialRange(h){
 ensureCareerProgress(h);
 const center=potentialCeiling(h);
 const intel=clamp((h.developmentIntel||0)+(h.races||0)*1.5,0,40);
 const width=Math.max(2,10-Math.floor(intel/5));
 return [clamp(center-width,20,99),clamp(center+width,20,99)];
}
function developmentComment(h){
 const p=developmentPercent(h),[lo,hi]=potentialRange(h);
 if(p<20)return `まだ伸びしろが大きい。完成予測は総合${lo}〜${hi}。`;
 if(p<50)return `成長途上。調教反応から完成予測は総合${lo}〜${hi}。`;
 if(p<80)return `能力の輪郭が見えてきた。完成予測は総合${lo}〜${hi}。`;
 if(p<97)return `完成に近い。上限は総合${lo}〜${hi}付近。`;
 return `ほぼ完成。現在値は能力上限にかなり近い。`;
}

function calendarRace(){const x=CALENDAR.find(x=>x.m===S.month&&x.w===S.week);return x?raceCard(x.grade,x.dist,x.surface,x.prize,x.name,x.age):null}
function weeklyRaces(){const ds=[1200,1400,1600,1800,2000,2200,2400,3000];const arr=[];const c=calendarRace();if(c)arr.push(c);arr.push(raceCard(runtimeRandom()<.23?"G2":"G3",ds[ri(0,ds.length-1)],runtimeRandom()<.84?"芝":"ダート",runtimeRandom()<.23?9000000:5000000));arr.push(raceCard("OP",ds[ri(0,ds.length-1)],runtimeRandom()<.8?"芝":"ダート",2200000));arr.push(raceCard("条件戦",ds[ri(0,ds.length-1)],runtimeRandom()<.78?"芝":"ダート",1000000));return arr.slice(0,4)}function refreshRaces(){currentRaces=weeklyRaces();S.racePrograms={};S.raceSelections={}}
function eligible(h,rc){
 if(h.age<2)return false;
 if(h.injury)return false;
 if(rc.age==="3"&&h.age!==3)return false;
 if(rc.age==="3F"&&(h.age!==3||h.sex!=="牝"))return false;
 if(rc.age==="4+"&&h.age<4)return false;
 if(h.fatigue>86||h.health<45)return false;
 if(!h.rival&&!gradeEntryStatus(h,rc.grade).ok)return false;
 return true
}
function styleFit(style,pace){if(pace==="ハイ")return style==="差し"||style==="追込"?1.06:style==="逃げ"?.93:.99;if(pace==="スロー")return style==="逃げ"||style==="先行"?1.06:style==="追込"?.94:.99;return 1}

