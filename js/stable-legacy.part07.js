function buyHorse(id){return bidHorse(id)}
function postRaceAdvice(h){const a=nextRaceAdvice(h);return{...a,label:a.status}}
function initTitleScreen(){const n=document.getElementById("titleNotice");if(!n)return;const has=hasPersistentSave();n.textContent=has?"セーブデータを検出しました。続きから再開できます。":(storageAvailable?"新しい牧場史を始められます。":"端末の保存領域を利用できません。新規ゲームは遊べますが、終了前にセーブJSONを書き出してください。")}
function autoClassEligible(h,rc){
 return gradeEntryStatus(h,rc.grade).ok;
}
function bestAutoEligibleForRace(rc){return [...S.horses].filter(h=>eligible(h,rc)&&autoClassEligible(h,rc)).map(h=>({h,fit:(ability(h)+(rc.dist>=h.distanceMin&&rc.dist<=h.distanceMax?8:-8)+(rc.surface==="芝"?h.turf:h.dirt)/12-h.fatigue/12)})).sort((a,b)=>b.fit-a.fit)[0]?.h||null}
function autoRaceWeek(){
 const target={"条件戦":46,"OP":62,"G3":67,"G2":73,"G1":79};
 const choices=[];
 for(const [idx,rc] of currentRaces.entries()){
  if(isRaceCompleted(idx))continue;
  for(const h of S.horses){
   if(!eligible(h,rc)||!canHorseSpend(h,2,true)||h.fatigue>25||h.health<80||h.condition<75||(h.autoRaceCooldown||0)>0)continue;
   const classTarget=target[rc.grade]+(rc.grade==="条件戦"?Math.min(3,h.wins||0)*5:0);
   const strength=previewStrength(h,rc),margin=strength-classTarget;
   if(margin<(rc.grade==="G1"?-10:rc.grade==="G3"?-7:-4))continue;
   const progression=rc.grade==="G1"?36:rc.grade==="G3"&&!(h.gradeWins||0)?30:rc.grade==="条件戦"?8:4;
   choices.push({h,idx,rc,score:margin+progression+Math.log10(rc.prize)*2});
  }
 }
 choices.sort((a,b)=>b.score-a.score);
 const pick=choices[0];if(!pick)return null;
 const jockeyId=["G1","G2","G3"].includes(pick.rc.grade)&&S.money>weeklyOperatingCost()*24?([...JOCKEYS].sort((a,b)=>(b.skill+(b.style===pick.h.style?10:0)+b.finish*.2)-(a.skill+(a.style===pick.h.style?10:0)+a.finish*.2))[0].id):S.money>weeklyOperatingCost()*24?"j4":"j5";
 const fee=JOCKEYS.find(j=>j.id===jockeyId)?.fee||0;if(S.money<fee)return null;
 const out=enterRace(pick.h.id,pick.idx,jockeyId,true);if(out){pick.h.autoRaceCooldown=2;S.autoStats.races++;if(out.rank===1)S.autoStats.wins++}return out
}
function autoBreedSeason(){if(!(S.month===1&&S.week===1))return;for(const m of S.mares){
 if(S.foalQueue.some(f=>f.mareId===m.id))continue;
 const reserve=Math.max(500000,weeklyOperatingCost()*20),budget=Math.min(S.money>20000000?2500000:800000,Math.max(0,(S.money-reserve)*.10));
 if(budget<=0)continue;
 const affordable=S.stallions.filter(st=>st.fee<=budget);if(!affordable.length)continue;
 const st=affordable.map(st=>({st,p:breedingPreview(m,st),value:breedingPreview(m,st).score-Math.log10(Math.max(1,st.fee))*2.2})).sort((a,b)=>b.value-a.value)[0]?.st;
 if(st)breed(m.id,st.id,true)
}}
function geneticPotential(h){const keys=["speed","stamina","power","guts"];return keys.reduce((sum,k)=>sum+(h.genes?.[k]??h[k]??50),0)/keys.length;}
function trainingPotential(h){return (1.38*(h.trainingCaps?.speed??h.speed)+(h.trainingCaps?.stamina??h.stamina)+.70*(h.trainingCaps?.power??h.power)+.45*(h.trainingCaps?.guts??h.guts))/3.53;}
function autoReplenish(){
 const reserve=Math.max(350000,weeklyOperatingCost()*14);
 if(S.mares.length<1&&hasStallSpace(1)&&S.money>reserve+250000){
   refreshMareMarket();const m=[...(S.mareMarket||[])].sort((a,b)=>a.price-b.price)[0];
   if(m&&m.price<=Math.min(900000,S.money-reserve)){moneyOut(m.price,"繁殖牝馬購入",`${m.name}自動補充`);const copy={...m};delete copy.price;S.mares.push(copy);S.mareMarket=S.mareMarket.filter(x=>x.id!==m.id)}
 }
 const raceable=S.horses.filter(h=>h.age>=2).length;
 if(raceable>=3||!hasStallSpace(1)||S.money<=reserve+250000)return;
 refreshMarket(true);
 const candidates=[...S.market].map(h=>({h,price:h.currentBid||h.startPrice||0,score:trainingPotential(h)})).filter(x=>x.price>0&&x.price<=Math.min(S.money>15000000?3500000:1800000,S.money-reserve)).sort((a,b)=>(b.score-Math.log10(b.price)*3)-(a.score-Math.log10(a.price)*3));
 const pick=candidates[0];if(!pick)return;
 moneyOut(pick.price,"競走馬購入",`${pick.h.name}自動補充`);delete pick.h.startPrice;delete pick.h.currentBid;delete pick.h.aiLimit;S.horses.push(pick.h);S.market=S.market.filter(x=>x.id!==pick.h.id)
}
function autoCull(){
 const sellHorse=h=>{const v=Math.max(100000,Math.round((ability(h)**2*320+Math.min(1000000,h.earnings*.015))/10000)*10000);moneyIn(v,"競走馬売却",`${h.name}自動売却`);archiveHorse(h);S.horses=S.horses.filter(x=>x.id!==h.id)};
 const old=S.horses.filter(h=>h.age>=7).sort((a,b)=>ability(a)-ability(b));for(const h of old){
   if(S.horses.length<=2)break;archiveHorse(h);S.horses=S.horses.filter(x=>x.id!==h.id);
   if(h.sex==="牝"&&(S.mares.length<2||geneticPotential(h)>Math.min(...S.mares.map(geneticPotential))+2)){h.retired=true;S.mares.push(h);log(`${h.name}を自動で繁殖牝馬入り。`)}else{const v=Math.max(100000,Math.round((ability(h)**2*320+Math.min(1000000,h.earnings*.015))/10000)*10000);moneyIn(v,"競走馬売却",`${h.name}自動引退売却`)}
 }
 while(S.horses.filter(h=>h.age>=2).length>4){const h=S.horses.filter(h=>h.age>=2).sort((a,b)=>(trainingPotential(a)+Math.min(4,a.wins||0)*3+(a.homebred?4:0))-(trainingPotential(b)+Math.min(4,b.wins||0)*3+(b.homebred?4:0)))[0];if(!h)break;sellHorse(h)}
 while(S.mares.length>2){const m=[...S.mares].sort((a,b)=>geneticPotential(a)-geneticPotential(b)||b.age-a.age)[0];const v=mareMarketValue(m);moneyIn(v,"繁殖牝馬売却",`${m.name}自動整理`);S.mares=S.mares.filter(x=>x.id!==m.id)}
 if(S.money<weeklyOperatingCost()*10&&S.horses.filter(h=>h.age>=2).length>2){const h=[...S.horses].filter(h=>h.age>=2).sort((a,b)=>potentialScore(a)-potentialScore(b))[0];if(h)sellHorse(h)}
}
function autoInvest(){
 const reserve=Math.max(8000000,weeklyOperatingCost()*52);
 if(S.money<reserve)return;
 const order=["clinic","barn","track","gym"];
 for(const k of order){
   if(facilityLevel(k)>=5)continue;
   const cost=facilityUpgradeCost(k);
   if(S.money-cost>reserve*1.25){moneyOut(cost,"施設投資",`${FACILITY_META[k].name} Lv${facilityLevel(k)+1} / 自動投資`);S.facilities[k]=facilityLevel(k)+1;break}
 }
 const avg=S.horses.filter(h=>h.age>=2).length?S.horses.filter(h=>h.age>=2).reduce((a,h)=>a+ability(h),0)/S.horses.filter(h=>h.age>=2).length:0;
 if(S.money>18000000&&avg>=62)S.trainerId="t2";
 if(S.money>35000000&&avg>=70)S.trainerId="t3";
}
function autoPlay(weeks=4){return safe(()=>{weeks=clamp(Math.floor(Number(weeks)||0),1,4800);const before=S.money;for(let i=0;i<weeks;i++){
 (S.horses||[]).forEach(h=>h.autoRaceCooldown=Math.max(0,(h.autoRaceCooldown||0)-1));autoReplenish();autoCull();autoBreedSeason();if(S.week===1)autoInvest();const raced=autoRaceWeek();
 const racedId=raced?S.lastRace?.runner?.find(x=>x.user)?.id:null;
 for(const h of [...S.horses]){
   if(h.age<2)continue;
   if(h.injury||h.id===racedId||h.fatigue>=30||h.condition<75){train(h.id,"rest",true);continue}
   if(h.fatigue<=24){const type=bestTrainingType(h);if(type)train(h.id,type,true);else if(h.condition<85)train(h.id,"rest",true)}
 }
 chargeWeeklyOperatingCost();weeklyRecovery();weeklyHorseEvents(true);strategyTick();checkCampaignProgress(false);advanceDate();if(S.week===1){refreshMarket();refreshMareMarket()}refreshRaces();checkCampaignProgress(false);S.autoStats.weeks=(S.autoStats.weeks||0)+1
 }S.autoStats.profit=(S.autoStats.profit||0)+(S.money-before);log(`自動運営 ${weeks}週を完了。収支 ${yen(S.money-before)}。`);renderAll();return{weeks,profit:S.money-before}},"autoPlay")}
function makeMarketHorse(){let h=mkHorse({age:2,quality:ri(42,76)});const est=Math.round((ability(h)**2*360+r(80000,420000))*(typeof udMacroFactor==="function"?udMacroFactor("horse"):1)/10000)*10000;h.startPrice=Math.round(est*r(.72,.92)/10000)*10000;h.currentBid=h.startPrice;h.aiLimit=Math.round(est*r(.92,1.22)/10000)*10000;return h}
function refreshMarket(force=false){if(force||!S.market||S.market.length<3)S.market=Array.from({length:6},makeMarketHorse)}

function auctionSessionHtml(){
 const a=S.auctionSession;if(!a)return "";const h=(S.market||[]).find(x=>x.id===a.horseId);if(!h)return "";
 const mood=a.currentBid>=a.aiLimit*.90?"ライバルも限界間近":a.round>=3?"会場がざわつく":"まだ競る気配";
 return `<div class="auction-live card"><div class="auction-live-head"><div><div class="eyebrow">LIVE AUCTION</div><h2>${h.name}</h2><div class="small">${h.age}歳${h.sex} / ${horseVisual(h).coatLabel} / 総合${ability(h)}</div></div>${horseVisualHtml(h,"large")}</div><div class="auction-price">${yen(a.currentBid)}</div><div class="small">${mood} / あなたの上限 ${yen(a.budgetCap)}</div><div class="auction-meter"><i style="width:${clamp(a.currentBid/Math.max(1,a.budgetCap)*100,0,100)}%"></i></div><div class="auction-actions"><button onclick="auctionBid(50000)">+5万円</button><button class="primary" onclick="auctionBid(100000)">+10万円</button><button onclick="auctionBid(250000)">+25万円</button><button class="danger" onclick="auctionPass()">撤退</button></div><div class="small" style="margin-top:6px">ラウンド ${a.round} / ${a.message||"あなたの判断待ち"}</div></div>`;
}
function startAuction(id){
 return safe(()=>{const h=S.market.find(x=>x.id===id);if(!h)return false;if(!auctionAvailable()){showGameMoment("lock","今週の競りは終了","次週まで競りには参加できません。");return false}if(!hasStallSpace(1)){showGameMoment("lock","馬房不足",`${occupiedStalls()}/${stableCapacity()}頭`,"厩舎を拡張してください。");return false}consumeAuctionAction();const cap=Math.min(S.money,Math.max(h.currentBid+500000,Math.round(h.aiLimit*1.25/10000)*10000));S.auctionSession={horseId:id,currentBid:h.currentBid,aiLimit:h.aiLimit,round:1,budgetCap:cap,message:"開始価格。入札するか撤退するか。"};log(`${h.name}のライブ競りに参加。開始 ${yen(h.currentBid)}。`);playSfx("auction");renderMarket();return true},"startAuction")
}
function finishAuctionWin(h,price){
 if(S.money<price){S.auctionSession=null;showGameMoment("lock","資金不足",yen(price),`所持金 ${yen(S.money)}`);renderMarket();return false}
 moneyOut(price,"競走馬購入",`${h.name}競り落札`);delete h.startPrice;delete h.currentBid;delete h.aiLimit;S.horses.push(h);S.market=S.market.filter(x=>x.id!==h.id);S.auctionSession=null;log(`${h.name}を ${yen(price)} で落札した。`);showGameMoment("auction","落札！",`<div class="auction-win">${horseVisualHtml(h,"large")}<b>${h.name}</b></div>`,`${yen(price)} / 厩舎に新戦力`);playSfx("win");renderAll();return true;
}
function auctionBid(step=50000){
 return safe(()=>{const a=S.auctionSession,h=S.market.find(x=>x.id===a?.horseId);if(!a||!h)return false;const playerBid=Math.round((a.currentBid+Math.max(10000,Number(step)||50000))/10000)*10000;if(playerBid>a.budgetCap||playerBid>S.money){a.message="予算上限を超えるため入札できない。";renderMarket();return false}a.currentBid=playerBid;a.round++;playSfx("bid");const pressure=clamp((a.aiLimit-playerBid)/Math.max(1,a.aiLimit),-.5,1),rivalContinues=playerBid<a.aiLimit&&runtimeRandom()<clamp(.78+pressure*.12,.35,.92);if(!rivalContinues)return finishAuctionWin(h,playerBid);const counter=Math.max(50000,Math.round(playerBid*(.045+r(0,.035))/10000)*10000);a.currentBid=playerBid+counter;h.currentBid=a.currentBid;a.message=`ライバルが ${yen(a.currentBid)} に更新。もう一声？`;log(`${h.name}：ライバルが ${yen(a.currentBid)} を提示。`);playSfx("auction");renderMarket();return true},"auctionBid")
}
function auctionPass(){const a=S.auctionSession,h=S.market.find(x=>x.id===a?.horseId);if(!a)return false;if(h)h.currentBid=a.currentBid;log(`${h?.name||"競走馬"}の競りから ${yen(a.currentBid)} で撤退。`);S.auctionSession=null;showGameMoment("auction","競りから撤退",h?.name||"","予算を守って見送った。");renderMarket();return true}
function bidHorse(id){return startAuction(id)}

function pedigreeRows(h){const cols=flattenPed(h.pedigree||legacyPedigree(h));return `<div class="ped-tree">${cols.map((col,i)=>`<div class="ped-col"><b class="small">${i===0?"本馬":i+"代"}</b>${col.map(n=>`<div class="ped-node">${n}</div>`).join("")}</div>`).join("")}</div>`}
function horseStatus(h){if(h.age<2)return{label:`幼駒育成中・${h.age}歳`,cls:"warn",dot:"status-warn"};if(h.injury)return{label:`故障・残${h.injury.weeksRemaining}週`,cls:"bad",dot:"status-bad"};if(h.fatigue>=70||h.health<65)return{label:"休養優先",cls:"bad",dot:"status-bad"};if(h.fatigue>=50||h.condition<55)return{label:"要調整",cls:"warn",dot:"status-warn"};return{label:"出走候補",cls:"good",dot:"status-good"}}
function recommendedAction(h){if(h.age<2)return h.age===0?"幼駒育成期間。2歳から本格調教・出走可能":"デビュー準備期間。翌年2歳で本格調教解禁";if(h.injury)return"治療・休養";if(h.fatigue>=65||h.health<70)return"休養";if(h.condition<55)return"軽い調整";const vals=[["坂路",h.speed],["長距離",h.stamina],["ダート",h.power],["併せ馬",h.guts]].sort((a,b)=>a[1]-b[1]);return `${vals[0][0]}で弱点補強`}

function bestTrainingType(h){
 initGenetics(h,false);
 const caps=h.trainingCaps||{};
 const avgDist=((h.distanceMin||1600)+(h.distanceMax||2000))/2;
 const dirtBias=(h.dirt||50)>(h.turf||50);
 const weights={speed:avgDist<=2000?1.22:1.05,stamina:avgDist>=2100?1.28:avgDist>=1800?1.12:.92,power:dirtBias?1.22:1.0,guts:.88};
 const rows=[["speed",Math.max(0,(caps.speed??99)-(h.speed||0))*weights.speed],["stamina",Math.max(0,(caps.stamina??99)-(h.stamina||0))*weights.stamina],["power",Math.max(0,(caps.power??99)-(h.power||0))*weights.power],["guts",Math.max(0,(caps.guts??99)-(h.guts||0))*weights.guts]].sort((a,b)=>b[1]-a[1]);
 return rows[0][1]>0?rows[0][0]:null;
}
function autoBestActionForHorse(h,quiet=true){if(!h||h.age<2)return{ok:false,action:"skip",reason:"幼駒"};const st=horseActionState(h);if(st.raced||st.remaining<=0)return{ok:false,action:"skip",reason:st.raced?"出走済み":"APなし"};if(h.injury){if(st.remaining<2)return{ok:false,action:"skip",reason:"治療AP不足"};const ok=train(h.id,"rest",quiet)!==false;return{ok,action:"treatment",reason:ok?"故障治療":"治療不可"}}if(h.fatigue>=60||h.health<70||h.condition<45){const ok=train(h.id,"rest",quiet)!==false;return{ok,action:"rest",reason:ok?"疲労・体調優先":"休養不可"}}const type=bestTrainingType(h);if(!type){const ok=h.fatigue>=25?train(h.id,"rest",quiet)!==false:false;return{ok,action:ok?"rest":"skip",reason:ok?"能力上限付近のため休養":"能力上限付近"}}const ok=train(h.id,type,quiet)!==false;return{ok,action:type,reason:ok?"上限までの伸びしろを優先":"調教不可"}}
function autoManageAllHorses(){return safe(()=>{const summary={trained:0,rested:0,treated:0,skipped:0,details:[]};for(const h of S.horses){const result=autoBestActionForHorse(h,true);if(!result.ok){summary.skipped++;continue}if(result.action==="rest")summary.rested++;else if(result.action==="treatment")summary.treated++;else summary.trained++;summary.details.push(`${h.name}: ${result.action==="speed"?"坂路":result.action==="stamina"?"長距離":result.action==="power"?"ダート":result.action==="guts"?"併せ馬":result.action==="rest"?"休養":"治療"}`)}const total=summary.trained+summary.rested+summary.treated;log(`全頭おまかせ調整：調教${summary.trained}頭 / 休養${summary.rested}頭 / 治療${summary.treated}頭 / 対象外${summary.skipped}頭`);showGameMoment("training","全頭おまかせ調整 完了",`調教 <b>${summary.trained}</b>頭 ・ 休養 <b>${summary.rested}</b>頭 ・ 治療 <b>${summary.treated}</b>頭`,total?summary.details.slice(0,6).join(" / "):"今週実行できる馬はいません。");renderAll();return summary},"autoManageAllHorses")}
function topBreedingPairs(){const out=[];(S.mares||[]).forEach(m=>(S.stallions||[]).forEach(st=>out.push({m,st,p:breedingPreview(m,st)})));return out.sort((a,b)=>b.p.score-a.p.score).slice(0,5)}
function bestEligibleForRace(rc){return [...S.horses].filter(h=>eligible(h,rc)).map(h=>({h,fit:(ability(h)+(rc.dist>=h.distanceMin&&rc.dist<=h.distanceMax?8:-8)+(rc.surface==="芝"?h.turf:h.dirt)/12-h.fatigue/12)})).sort((a,b)=>b.fit-a.fit)[0]?.h||null}
function stableCapacity(){const lv=(S.facilities&&S.facilities.barn)?S.facilities.barn:1;return 8+Math.max(0,lv-1)*4}
function occupiedStalls(){return (S.horses?.length||0)}
function hasStallSpace(extra=1){return occupiedStalls()+extra<=stableCapacity()}
function broodmareCapacity(){const lv=(S.facilities&&S.facilities.barn)?S.facilities.barn:1;return 6+Math.max(0,lv-1)*2}
function occupiedBroodmareStalls(){return (S.mares?.length||0)}
function hasBroodmareSpace(extra=1){return occupiedBroodmareStalls()+extra<=broodmareCapacity()}
function mareMarketValue(m){const blood=(m.gradeWins||0)*220000+(m.wins||0)*45000+(m.earnings||0)*0.08;const ageFactor=m.age<=6?1.15:m.age<=9?1:m.age<=12?.78:.52;const base=140000+ability(m)*ability(m)*260;return Math.max(100000,Math.round((base+blood)*ageFactor/10000)*10000)}
function sellMare(id){const m=S.mares.find(x=>x.id===id);if(!m)return;const price=mareMarketValue(m);if(!confirm(`${m.name}を${yen(price)}で売却しますか？`))return;moneyIn(price,"繁殖牝馬売却",`${m.name}売却`);S.mares=S.mares.filter(x=>x.id!==id);S.foalQueue=(S.foalQueue||[]).filter(f=>f.horse?.dam!==m.name);log(`${m.name}を繁殖牝馬市場へ売却。${yen(price)}を得た。`);renderAll()}
function buyBroodmareFromMarket(id){const m=(S.mareMarket||[]).find(x=>x.id===id);if(!m)return false;if(!hasBroodmareSpace(1)){const msg=`繁殖牝馬枠が満員。現在 ${occupiedBroodmareStalls()}/${broodmareCapacity()}頭。`;log(msg);showGameMoment("lock","繁殖牝馬枠が満員",`${occupiedBroodmareStalls()} / ${broodmareCapacity()}頭`,"厩舎施設を拡張すると繁殖牝馬枠も増える。");renderAll();return false}if(S.money<m.price){log("資金不足で繁殖牝馬を購入できない。");showGameMoment("lock","資金不足",yen(m.price),`所持金 ${yen(S.money)}`);renderAll();return false}moneyOut(m.price,"繁殖牝馬購入",`${m.name}購入`);const copy={...m};delete copy.price;S.mares.push(copy);S.mareMarket=S.mareMarket.filter(x=>x.id!==id);refreshMareMarket();log(`${copy.name}を繁殖牝馬市場から${yen(m.price)}で購入した。`);showGameMoment("breeding","繁殖牝馬を購入",copy.name,`${yen(m.price)} / ${S.mares.length}/${broodmareCapacity()}頭`);renderAll();return true}

