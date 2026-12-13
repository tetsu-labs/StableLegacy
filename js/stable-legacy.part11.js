function renderTop(){document.getElementById("datePill").textContent=dateText();document.getElementById("money").textContent=yen(S.money);document.getElementById("fame").textContent=S.fame;document.getElementById("g1wins").textContent=S.totalG1}

function renderMarket(){
 const el=document.getElementById("tab-market");if(!el)return;
 if(typeof refreshMarket==="function")refreshMarket();
 const horses=S.market||[],mares=S.mareMarket||[];
 el.innerHTML=`${auctionSessionHtml()}<div class="ops-kpis">
  <div class="ops-kpi"><div class="muted">資金</div><div class="kpi">${yen(S.money)}</div></div>
  <div class="ops-kpi"><div class="muted">競走馬房</div><div class="kpi">${occupiedStalls()}/${stableCapacity()}</div></div>
  <div class="ops-kpi"><div class="muted">競走馬市場</div><div class="kpi">${horses.length}頭</div></div>
  <div class="ops-kpi"><div class="muted">繁殖牝馬市場</div><div class="kpi">${mares.length}頭</div></div>
 </div>
 <div class="card"><div class="market-head"><div><h2>競走馬競り</h2><div class="small">候補を1頭選ぶ。今週の競り参加は1回だけ。</div></div><div class="auction-turn ${auctionAvailable()?"ready":"used"}">${auctionAvailable()?"競り参加可能":"今週は参加済み"}</div></div><div class="market-grid">${horses.map(h=>`<div class="market-card">
   <div class="market-art">${horseVisualHtml(h,"normal")}</div><div class="top"><b>${h.name}</b><span class="tag">${h.age}歳${h.sex}</span></div>
   <div class="small">能力 ${ability(h)} / 距離 ${h.distanceMin}〜${h.distanceMax}m</div>
   <div class="small">芝${h.turf} / ダ${h.dirt}${h.intelRevealed?` / <span class="good">情報: 上限約${yen(h.aiLimit)}</span>`:""}</div><div class="accent" style="font-size:20px;margin:7px 0">${yen(h.price||h.currentBid||0)}</div>
   <button class="primary auction-button" style="width:100%" ${auctionAvailable()?"":"disabled"} onclick="buyHorse('${h.id}')">${auctionAvailable()?"ライブ競りへ":"次週まで待つ"}</button>
  </div>`).join("")||'<span class="muted">出品なし</span>'}</div></div>
 <div class="card" style="margin-top:12px"><h2>繁殖牝馬市場</h2><div class="market-grid">${mares.map(m=>`<div class="market-card">
   <div class="market-art">♞</div><div class="top"><b>${m.name}</b><span class="tag">${m.age}歳</span></div>
   <div class="small">能力 ${ability(m)} / 父 ${m.sire}</div><div class="accent" style="font-size:20px;margin:7px 0">${yen(m.price||0)}</div>
   <button class="primary" style="width:100%" ${!hasBroodmareSpace(1)||S.money<(m.price||0)?"disabled":""} onclick="buyBroodmareFromMarket('${m.id}')">${!hasBroodmareSpace(1)?"繁殖牝馬枠満員":S.money<(m.price||0)?"資金不足":"購入"}</button>
  </div>`).join("")||'<span class="muted">出品なし</span>'}</div></div>`;
}

function renderFinance(){
 const el=document.getElementById("tab-finance");if(!el)return;
 if(typeof ensureFinance==="function")ensureFinance();
 const ws=typeof currentWeekSummary==="function"?currentWeekSummary():{income:0,expense:0,profit:0};
 const ys=typeof currentYearSummary==="function"?currentYearSummary():{income:0,expense:0,profit:0,byCategory:{}};
 const cost=typeof weeklyCostBreakdown==="function"?weeklyCostBreakdown():{total:0,trainer:0,grooms:0,vet:0,feed:0,facility:0};
 const tx=(S.finance?.ledger||[]).slice(0,20);
 el.innerHTML=`<div class="ops-kpis">
  <div class="ops-kpi"><div class="muted">今週損益</div><div class="kpi ${ws.profit>=0?"good":"bad"}">${ws.profit>=0?"+":""}${yen(ws.profit)}</div></div>
  <div class="ops-kpi"><div class="muted">${S.year}年損益</div><div class="kpi ${ys.profit>=0?"good":"bad"}">${ys.profit>=0?"+":""}${yen(ys.profit)}</div></div>
  <div class="ops-kpi"><div class="muted">次週固定費</div><div class="kpi">${yen(cost.total)}</div></div>
  <div class="ops-kpi"><div class="muted">現金</div><div class="kpi">${yen(S.money)}</div></div>
 </div>
 <div class="ops-grid">
  <div class="card"><h2>直近の取引</h2>${tx.length?`<div class="scroll"><table><tr><th>時期</th><th>区分</th><th>カテゴリ</th><th>金額</th></tr>${tx.map(x=>`<tr><td>${x.year}年${x.month}月${x.week}週</td><td>${x.type==="income"?"収入":"支出"}</td><td>${x.category}</td><td class="${x.type==="income"?"good":"bad"}">${x.type==="income"?"+":"-"}${yen(x.amount)}</td></tr>`).join("")}</table></div>`:'<span class="muted">取引履歴なし</span>'}</div>
  <div class="card"><h2>週次コスト</h2><table>
   <tr><td>調教師</td><td>${yen(cost.trainer||0)}</td></tr><tr><td>厩務員</td><td>${yen(cost.grooms||0)}</td></tr>
   <tr><td>獣医</td><td>${yen(cost.vet||0)}</td></tr><tr><td>飼養</td><td>${yen(cost.feed||0)}</td></tr>
   <tr><td>施設</td><td>${yen(cost.facility||0)}</td></tr>
  </table></div>
 </div>`;
}

function renderRecord(){
 const el=document.getElementById("tab-record");if(!el)return;
 const all=[...(S.horses||[]),...(S.mares||[]),...(S.hallOfFame||[])];
 const ranked=all.slice().sort((a,b)=>(b.earnings||0)-(a.earnings||0));
 const g1=S.totalG1||all.reduce((s,h)=>s+(h.g1Wins||0),0);
 const season=(S.seasonHistory||[]).slice(0,12);
 el.innerHTML=`<div class="record-grid">
  <div class="record-stat"><div class="muted">通算勝利</div><div class="kpi">${S.totalWins||0}</div></div>
  <div class="record-stat"><div class="muted">通算獲得賞金</div><div class="kpi">${yen(S.totalEarnings||0)}</div></div>
  <div class="record-stat"><div class="muted">G1勝利</div><div class="kpi">${g1}</div></div>
 </div>
 <div style="margin-top:12px">${typeof chronicleTimelineHtml==="function"?chronicleTimelineHtml():""}</div>\n <div style="margin-top:12px">${typeof famousHorseHistoryHtml==="function"?famousHorseHistoryHtml():""}</div>\n <div style="margin-top:12px">${typeof legacyTraitRecordHtml==="function"?legacyTraitRecordHtml():""}</div>
 <div style="margin-top:12px">${typeof playerBloodlineHtml==="function"?playerBloodlineHtml():""}</div>\n <div style="margin-top:12px">${typeof bloodlineWorldHtml==="function"?bloodlineWorldHtml():""}</div>
 <div class="ops-grid" style="margin-top:12px">
  <div class="card"><h2>歴代トップホース</h2>${ranked.slice(0,10).map((h,i)=>`<div class="item"><div class="top"><b>${i+1}. ${h.name}</b><span>${yen(h.earnings||0)}</span></div><div class="small">${h.wins||0}勝 / G1 ${h.g1Wins||0}勝 / ${h.sireLine||"-"}</div></div>`).join("")||'<span class="muted">記録なし</span>'}</div>
  <div class="card"><h2>年度代表・リーディングサイアー</h2><div class="list">${season.map(x=>`<div class="item small"><div class="top"><b>${x.year}年 ${x.champion}</b><span>G1 ${x.g1||0}</span></div><div>${x.owner||""} / Leading Sire: <b>${x.leadingSire||"-"}</b></div></div>`).join("")||'<span class="muted">年度史なし</span>'}</div></div>
 </div>
 <div style="margin-top:12px">${typeof bloodlineHistoryHtml==="function"?bloodlineHistoryHtml():""}</div>`;
}

function renderAll(){
 const calls=[renderTop,renderHome,renderStable,renderBreed,renderRace,renderMarket,renderStrategy,renderCasino,renderRecord,renderFinance,renderTools];
 calls.forEach(fn=>{try{fn()}catch(e){if(typeof captureError==="function")captureError(e,fn.name)}});
 const active=S.activeTab||"home";
 document.querySelectorAll("main section").forEach(e=>e.classList.add("hidden"));
 document.getElementById("tab-"+active)?.classList.remove("hidden");
 document.querySelectorAll("[data-tab]").forEach(b=>b.classList.toggle("active",b.dataset.tab===active));
}
function showTab(name){
 try{
   const map={home:renderHome,stable:renderStable,breed:renderBreed,race:renderRace,market:renderMarket,strategy:renderStrategy,casino:renderCasino,record:renderRecord,finance:renderFinance,tools:renderTools};
   S.activeTab=name;
   if(name==="stable"&&typeof markTutorial==="function")markTutorial("stable");
   if(map[name])map[name]();
   document.querySelectorAll("main section").forEach(e=>e.classList.add("hidden"));
   document.getElementById("tab-"+name)?.classList.remove("hidden");
   document.querySelectorAll("[data-tab]").forEach(b=>b.classList.toggle("active",b.dataset.tab===name));
 }catch(e){
   if(typeof captureError==="function")captureError(e,"showTab:"+name);
   const el=document.getElementById("tab-"+name);
   if(el){el.classList.remove("hidden");el.innerHTML=`<div class="card"><h2>表示エラー</h2><div class="bad">${e.message}</div></div>`}
 }
}

const uiActions={
 startNewGameFromTitle,continueFromTitle,openTitleSettings,showTitleCredits,showTab,renderAll,renderHome,renderStable,renderBreed,renderRace,renderMarket,renderStrategy,renderCasino,renderFinance,renderRecord,renderTools,nextWeek,saveGame,resetGame,train,retireHorse,breed,enterRace,placeBet,buyHorse,buyBroodmareFromMarket,sellMare,exportErrorLogTxt,exportErrorLogJson,exportSaveData,importSaveData,testError,clearErrorLog,bidHorse,advanceReplay,playPremiumReplay,stopPremiumReplay,setReplaySpeed,renderReplayFrameCinematic,showGameMoment,hideTutorial,openTutorial,resetTutorial,tutorialAction,renameHorse,selectBreedMare,selectBreedStallion,selectStableHorse,setStableFilter,setTrainer,studHorse,autoPlay,autoInvest,autoManageAllHorses,prepareRaceProgram,updateRaceProgram,placeProgramBet,setRaceRegistration,toggleRaceRegistration,setTrainingIntensity,runTraining,startAuction,auctionBid,auctionPass,toggleSound,runBalanceAudit,checkCampaignProgress,travelCasino,slotSpin,blackjackStart,blackjackHit,blackjackStand,pokerTournament,renderStrategy,gainInfluence,poachTrainer,poachJockey,offerNpcLoan,acquireFarm,buyInsiderInfo,diplomacyGift
};
Object.assign(window,uiActions);

document.addEventListener("click",function(ev){const btn=ev.target.closest("button");if(!btn)return;if(btn.dataset.tab){ev.preventDefault();uiActions.showTab(btn.dataset.tab);return}if(btn.dataset.action&&typeof uiActions[btn.dataset.action]==="function"){ev.preventDefault();uiActions[btn.dataset.action]()}});
function bootHealthCheck(){const required=["startNewGameFromTitle","continueFromTitle","showTab","renderAll","renderStable","renderBreed","renderRace","renderMarket","renderStrategy","renderCasino","renderFinance","renderRecord","renderTools"];const missing=required.filter(n=>typeof window[n]!=="function");if(missing.length)logError("bootHealthCheck",new Error("Missing globals: "+missing.join(", ")));return missing}
window.addEventListener("pagehide",()=>autosaveGame("pagehide"));document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")autosaveGame("hidden")});
loadGame();initTitleScreen();bootHealthCheck();
window.__stableLegacyTest={getState:()=>S,setState:(x)=>{S=migrate(x);refreshMarket(true);refreshMareMarket();refreshRaces();renderAll();return S},defaultState,migrate,inflictInjury,injuryRecoveryTick,weeklyOperatingCost,autoPlay,saveGame,loadGame,advanceDate,horseActionState,ability,raceScore,raceClass,gradeEntryStatus,developmentPercent,potentialRange,potentialCeiling,bestTrainingType,autoBestActionForHorse,autoManageAllHorses,validateImportedSaveObject,importSaveObject,importSaveText,broodmareCapacity,hasBroodmareSpace,buyBroodmareFromMarket,bettingOdds,placeBet,settleRaceBets,prepareRaceProgram,programOdds,previewStrength,placeProgramBet,settleProgramBets,setRaceRegistration,registeredHorseIds,registeredHorses,isRaceCompleted,getCurrentRaces:()=>currentRaces,horseVisual,trainingIntensityFor,setTrainingIntensity,runTraining,startAuction,auctionBid,auctionPass,gameAdvisor,campaignProgress,checkCampaignProgress,runBalanceAudit,travelCasino,slotSpin,blackjackStart,blackjackHit,blackjackStand,pokerTournament,casinoValidateWager,casinoState,bjHandValue,strategyState,gainInfluence,relationLabel,changeRelation,poachTrainer,poachJockey,offerNpcLoan,acquisitionPrice,acquireFarm,buyInsiderInfo,diplomacyGift,strategyTick,activeStaffBonus,storageGet,storageSet,storageRemove,autosaveGame,hasPersistentSave};
const devPanel=mountDevPanel({getState:()=>S,getFlags:()=>({stableLegacy:true,version:VERSION})});window.toggleDeveloperPanel=devPanel.toggle;logger.info('stable-legacy.started',{version:VERSION});
