function stopPremiumReplay(){if(replayAutoTimer){clearInterval(replayAutoTimer);replayAutoTimer=null}}

function advanceDate(){S.week++;if(S.week>4){S.week=1;S.month++;if(S.month>12){S.month=1;S.year++;annualAging()}}}
function annualAging(){closeSeason(S.year-1);[...S.horses,...S.mares].forEach(h=>h.age++);S.mares=S.mares.filter(h=>h.age<=16);S.horses.forEach(h=>{if(h.age>=9)h.retired=true});const forced=S.horses.filter(h=>h.retired);forced.forEach(h=>{archiveHorse(h);storyEvent(h,"競走生活を引退");if(h.sex==="牝"){S.mares.push(h);log(`${h.name}は高齢のため繁殖牝馬入り。`)}else{const v=Math.round((ability(h)**2*700+h.earnings*.03)/10000)*10000;moneyIn(v,"競走馬売却",`${h.name}高齢引退売却`);log(`${h.name}は高齢引退し ${yen(v)} を得た。`)}});S.horses=S.horses.filter(h=>!h.retired);S.foalQueue.forEach(f=>f.due--);const born=S.foalQueue.filter(f=>f.due<=0);born.forEach(f=>{f.horse.age=0;if(hasStallSpace(1)){S.horses.push(f.horse);lineageBirth(f.horse);storyEvent(f.horse,`${S.year}年に誕生`);log(`新馬 ${f.horse.name} が誕生。血統評価 ${breedingScore(f.horse)}。`)}else{const sale=Math.max(120000,Math.round((ability(f.horse)**2*350)/10000)*10000);moneyIn(sale,"産駒売却",`${f.horse.name}自動売却`);log(`馬房不足のため、新馬 ${f.horse.name} を ${yen(sale)} で売却した。`)}});S.foalQueue=S.foalQueue.filter(f=>f.due>0);const studIncome=S.stallions.filter(x=>x.ownedStud).reduce((sum,st)=>{const bookings=clamp(Math.round(3+S.fame/25+st.g1Wins*4+r(-2,5)),1,28);const inc=Math.round(st.fee*bookings*.65);st.studEarnings=(st.studEarnings||0)+inc;return sum+inc},0);if(studIncome){moneyIn(studIncome,"種付け収入","自家種牡馬年間種付収入");log(`自家種牡馬の年間種付収入 ${yen(studIncome)}。`)}const retiring=(S.rivalPool||[]).filter(h=>h.age>=8);retiring.forEach(h=>archiveHorse(h,h.owner));S.rivalPool=(S.rivalPool||[]).filter(h=>h.age<8);S.rivalPool.forEach(h=>h.age++);while(S.rivalPool.filter(h=>!h.npcFarmId).length<30){const h=mkRival(2,ri(52,82));S.rivalPool.push(h);lineageBirth(h)}simulateNpcYear();if(typeof udGenerationYear==="function")udGenerationYear();S.seasonG1=0;S.autoStats.years=(S.autoStats.years||0)+1}
function weeklyRecovery(){const t=trainer(),clinic=facilityLevel("clinic"),barn=facilityLevel("barn");S.horses.forEach(h=>{if(h.injury){injuryRecoveryTick(h,false);return}h.fatigue=clamp(h.fatigue-Math.round(ri(4,9)*t.recovery*(1+(barn-1)*.07)),0,100);h.condition=clamp(h.condition+ri(-3,5),30,100);h.health=clamp(h.health+Math.round(ri(0,3)*(1+(clinic-1)*.22)),0,100)});recoverRivals()}
function nextRaceAdvice(h){if(h.age<2)return{weeks:0,status:"幼駒育成中",tone:"warn",text:`${h.age}歳のためレースには出走できない。2歳から本格調教・出走を解禁。`};if(h.injury)return{weeks:Math.max(1,h.injury.weeksRemaining||1),status:"治療優先",tone:"bad",text:`${h.injury.name}の治療中。復帰まで残り${h.injury.weeksRemaining}週を目安に出走を避ける。`};let weeks=0,reasons=[];if(h.fatigue>=82){weeks=Math.max(weeks,4);reasons.push(`疲労${h.fatigue}`)}else if(h.fatigue>=70){weeks=Math.max(weeks,3);reasons.push(`疲労${h.fatigue}`)}else if(h.fatigue>=55){weeks=Math.max(weeks,2);reasons.push(`疲労${h.fatigue}`)}else if(h.fatigue>=40){weeks=Math.max(weeks,1);reasons.push(`疲労${h.fatigue}`)}if(h.health<60){weeks=Math.max(weeks,3);reasons.push(`健康${h.health}`)}else if(h.health<75){weeks=Math.max(weeks,2);reasons.push(`健康${h.health}`)}if(h.condition<50){weeks=Math.max(weeks,2);reasons.push(`調子${h.condition}`)}else if(h.condition<65){weeks=Math.max(weeks,1);reasons.push(`調子${h.condition}`)}if(h.age>=6&&weeks>0){weeks=Math.min(6,weeks+1);reasons.push(`${h.age}歳`)}const status=weeks===0?"次走可能":weeks===1?"軽め調整":weeks<=2?"短期休養":"休養推奨";const tone=weeks===0?"good":weeks<=2?"warn":"bad";const text=weeks===0?"状態は許容範囲。次走候補を検討できる。":`${reasons.join("・")}を考慮し、約${weeks}週あけるのを推奨。`;return{weeks,status,tone,text}}
function postRaceDiagnosis(h,rc,rank){const a=nextRaceAdvice(h);h.lastDiagnosis={date:dateText(),race:rc.name,rank,fatigue:h.fatigue,health:h.health,condition:h.condition,recommendedWeeks:a.weeks,status:a.status,text:a.text};storyEvent(h,`レース後診断：${a.status}${a.weeks?`（推奨${a.weeks}週）`:""}`);return h.lastDiagnosis}
function diagnosisHtml(h){const a=nextRaceAdvice(h),d=h.lastDiagnosis;return `<div class="diagnosis ${a.tone}"><div class="diag-head"><b>次走診断：${a.status}</b><span>${a.weeks?`推奨 ${a.weeks}週`:"出走可"}</span></div><div class="small">${a.text}</div>${d?`<div class="small muted">前走後：${d.race} ${d.rank}着 / 疲労${d.fatigue}・健康${d.health}・調子${d.condition}</div>`:""}</div>`}

function campaignProgress(){
 const all=[...(S.horses||[]),...(S.mares||[]),...(S.stallions||[]),...(S.hallOfFame||[])],homebredG1=!!S.campaign?.homebredG1||all.some(h=>h.homebred&&(h.g1Wins||0)>0&&(!h.owner||h.owner==="あなたの牧場")&&!h.rival);
 const goals=[{key:"g1",label:"G1通算5勝",value:S.totalG1||0,target:5,ok:(S.totalG1||0)>=5},{key:"homebred",label:"自家生産馬でG1制覇",value:homebredG1?1:0,target:1,ok:homebredG1},{key:"fame",label:"名声100",value:S.fame||0,target:100,ok:(S.fame||0)>=100},{key:"money",label:"資金3,000万円",value:S.money||0,target:30000000,ok:(S.money||0)>=30000000}];
 return{year:S.year,deadline:30,goals,complete:goals.every(g=>g.ok),withinDeadline:S.year<=30};
}
function endingGoals(){
 const normal=!!S.campaign?.clear, g1=Number(S.totalG1)||0, cash=Number(S.money)||0;
 const farms=S.npcFarms||[],owned=farms.filter(f=>f.acquired).length;
 const line=(S.playerBloodlines||[]).some(l=>l.level>=4);
 const champion=g1>=30,rich=cash>=300000000,empire=farms.length>0&&owned>farms.length/2;
 return [{id:"normal",name:"夢の牧場",ok:normal,goal:"30年キャンペーン達成"},
 {id:"good",name:"名門牧場",ok:champion&&rich,goal:"G1通算30勝・資金3億円"},
 {id:"bloodline",name:"血統の覇者",ok:line,goal:"LEGACY LINE確立"},
 {id:"empire",name:"競馬財閥",ok:empire,goal:"NPC牧場の過半数を買収"},
 {id:"true",name:"STABLE LEGACY",ok:normal&&champion&&rich&&line&&empire,goal:"全エンディング条件達成"}];
}
function endingHistory(){
 S.campaign=S.campaign||{};
 return S.campaign.endings=Array.isArray(S.campaign.endings)?S.campaign.endings:[];
}
function checkLegacyEndings(show=true){
 const history=endingHistory(), newly=[];
 for(const e of endingGoals()){
  if(!e.ok||history.some(x=>x.id===e.id))continue;
  const record={id:e.id,year:S.year,g1:S.totalG1||0,money:S.money,fame:S.fame||0,generation:S.dynasty?.generation||1};
  history.push(record);newly.push(e);log("エンディング達成："+e.name);
 }
 if(show&&newly.length){const e=newly.at(-1);showGameMoment("race",e.name,"<b>エンディング達成</b>",S.year+"年目 / G1 "+(S.totalG1||0)+"勝 / 資金 "+yen(S.money)+" / 継続プレイ可能");}
 return newly;
}
function endingPanelHtml(){
 const history=endingHistory();
 return '<div class="campaign-card"><h3>エンディング記録</h3>'+endingGoals().map(e=>{
 const r=history.find(x=>x.id===e.id);
 return '<div class="small">'+(r?'✓ '+r.year+'年目 ':'○ ')+e.name+' — '+e.goal+(r?' / G1 '+r.g1+'勝 / '+yen(r.money):'')+'</div>';
 }).join("")+'<div class="small">達成後も自由に継続できます。</div></div>';
}
function campaignHtml(){
 const c=campaignProgress();
 return `<div class="campaign-card"><div class="top"><div><div class="eyebrow">30 YEAR LEGACY</div><h3>30年キャンペーン</h3></div><span class="tag ${S.campaign?.clear?"good":c.year>30?"bad":""}">${S.campaign?.clear?"CLEAR":`${c.year}/30年`}</span></div><div class="campaign-goals">${c.goals.map(g=>`<div class="${g.ok?"done":""}"><span>${g.ok?"✓":"○"} ${g.label}</span><b>${g.key==="money"?yen(g.value):g.value}</b></div>`).join("")}</div><div class="small">${S.campaign?.clear?`${S.campaign.clearYear}年目にメインクリア。以後も継続可能。`:c.year<=30?"30年以内の達成を目指す。":"30年は経過。継続プレイで未達成目標を追えます。"}</div></div>${endingPanelHtml()}`;
}
function checkCampaignProgress(show=true){
 S.campaign=S.campaign||{clear:false,clearYear:null,deadlineNotice:false};const c=campaignProgress();
 if(c.goals.find(g=>g.key==="homebred")?.ok)S.campaign.homebredG1=true;
 if(!S.campaign.clear&&c.complete&&c.withinDeadline){S.campaign.clear=true;S.campaign.clearYear=S.year;log(`30年キャンペーンを${S.year}年目にクリア！`);if(show){showGameMoment("race","STABLE LEGACY CLEAR",`<b>${S.year}年目で30年キャンペーン達成</b>`,`G1 ${S.totalG1}勝 / 名声${S.fame} / 資金${yen(S.money)}`);playSfx("win")}checkLegacyEndings(false);return"clear"}
 if(!S.campaign.clear&&S.year>30&&!S.campaign.deadlineNotice){S.campaign.deadlineNotice=true;log("30年キャンペーン期限を経過。ゲームは継続できる。");if(show)showGameMoment("notice","30年目を終了","メイン目標は未達成。","このまま継続して達成を目指せます。");checkLegacyEndings(show);return"deadline"}
 checkLegacyEndings(show);return null;
}

function nextWeek(){safe(()=>{markTutorial("week");chargeWeeklyOperatingCost();weeklyRecovery();weeklyHorseEvents(false);strategyTick();checkCampaignProgress(true);advanceDate();if(S.week===1)refreshMarket();refreshRaces();checkCampaignProgress(true);autosaveGame("next-week");renderAll()},"nextWeek")}

function trainingIntensityFor(id){return S.trainingIntensity?.[id]||"normal"}
function setTrainingIntensity(id,v){if(!["light","normal","hard"].includes(v))v="normal";S.trainingIntensity=S.trainingIntensity||{};S.trainingIntensity[id]=v;renderStable()}
function trainingTime(h,type,intensity,gain){
 const base={speed:53.8,stamina:82.0,power:14.8,guts:12.9}[type]||60,stat={speed:h.speed,stamina:h.stamina,power:h.power,guts:h.guts}[type]||50;
 const v=Math.max(8,base+(intensity==="hard"?-1.3:intensity==="light"?1.2:0)+(stat-50)*-.025-gain*.18+r(-.6,.6));
 return type==="stamina"?`${Math.floor(v/60)}:${(v%60).toFixed(1).padStart(4,"0")}`:`${v.toFixed(1)}秒`;
}
function runTraining(id,type){return train(id,type,false,trainingIntensityFor(id))}
function train(id,type,quiet=false,intensity="normal"){
 return safe(()=>{
  let h=S.horses.find(x=>x.id===id);if(!h)return false;if(!["light","normal","hard"].includes(intensity))intensity="normal";
  const actionCost=(type==="rest"&&h.injury)?2:1,actionName=type==="rest"?(h.injury?"治療・休養":"休養"):({speed:"坂路調教",stamina:"長距離調教",power:"ダート調教",guts:"併せ馬"})[type]||"調教";
  if(!canHorseSpend(h,actionCost,quiet,actionName))return false;
  if(h.age<2){if(!quiet)showGameMoment("lock","幼駒は本格調教できません",`${h.name}は現在${h.age}歳。`,`2歳から本格調教・出走を解禁。`);return false}
  const t=trainer();
  if(type==="rest"){consumeHorseAction(h,h.injury?"治療・休養":"休養",actionCost);h.rehabCare=!!h.injury;const before=h.fatigue;h.fatigue=clamp(h.fatigue-Math.round(ri(16,30)*t.recovery*(1+(facilityLevel("barn")-1)*.07)),0,100);h.condition=clamp(h.condition+ri(2,8),0,100);if(h.injury)h.health=clamp(h.health+ri(3,7)+facilityLevel("clinic"),0,100);if(!quiet){showGameMoment("training",`${h.name} — ${h.injury?"治療・休養":"休養"}`,`疲労 ${before} → <b>${h.fatigue}</b>`,`調子 ${h.condition}`);playSfx("training")}return true}
  if(h.injury)return false;if(h.fatigue>82){if(!quiet)showGameMoment("lock","疲労過多",`${h.name} 疲労${h.fatigue}`,"休養を優先してください。");return false}
  if(!quiet)markTutorial("train");consumeHorseAction(h,actionName,actionCost);ensureCareerProgress(h);h.trainingSessions++;h.developmentIntel=clamp(h.developmentIntel+1,0,50);
  const im={light:{gain:.72,fat:.62,risk:.55,label:"軽め"},normal:{gain:1,fat:1,risk:1,label:"標準"},hard:{gain:1.42,fat:1.48,risk:1.75,label:"強め"}}[intensity];
  let mod=t.training;if(type==="speed"||type==="guts")mod*=1+(facilityLevel("track")-1)*.08;if(type==="stamina"||type==="power")mod*=1+(facilityLevel("gym")-1)*.08;
  const roll=runtimeRandom(),greatChance=clamp(.055+(h.condition-60)/900+(intensity==="hard"?.025:0),.03,.13),success=roll<greatChance?"great":roll<.24?"good":"normal",sm=success==="great"?1.55:success==="good"?1.20:1;
  const gain=clamp(Math.round(ri(1,3)*mod*im.gain*sm),1,7),fat=Math.max(3,Math.round(ri(7,14)*im.fat)),key={speed:"speed",stamina:"stamina",power:"power",guts:"guts"}[type],cap=h.trainingCaps?.[key]||99,beforeStat=h[key];
  h[key]=clamp(h[key]+gain,0,cap);const actualGain=h[key]-beforeStat;h.fatigue=clamp(h.fatigue+fat,0,100);h.condition=clamp(h.condition+ri(-2,4)+(success==="great"?2:0),0,100);const time=trainingTime(h,type,intensity,actualGain);
  if(success==="great")recordHorseEvent(h,"調教絶好調",`${im.label}${actionName}で抜群の動き。+${actualGain}。`,quiet,"good");
  const injuryMult=t.injury*Math.pow(.84,facilityLevel("clinic")-1),risk=Math.max(0,(h.fatigue-62))/205*injuryMult*im.risk;if(runtimeRandom()<risk)inflictInjury(h,"調教",quiet,h.fatigue>=88?ri(3,5):ri(1,3));
  if(!quiet){const statName=type==="speed"?"スピード":type==="stamina"?"スタミナ":type==="power"?"パワー":"根性",grade=success==="great"?"大成功":success==="good"?"好調教":"完了";log(`${h.name}を${im.label}${actionName}。${statName}+${actualGain} / ${time}`);showGameMoment("training",`${h.name} — ${grade}`,`<div class="training-result-scene"><div class="training-runner">${horseVisualHtml(h,"large")}</div><div><b>${im.label} ${actionName}</b><br><span class="${success==="great"?"good":""}">${statName} +${actualGain}</span><br><small>計測 ${time}</small></div></div>`,`疲労 +${fat} / 調子 ${h.condition}`);playSfx(success==="great"?"great":"training")}
  return true;
 },"train")
}
function retireHorse(id){safe(()=>{const h=S.horses.find(x=>x.id===id);if(!h)return;archiveHorse(h);storyEvent(h,"競走生活を引退");if(h.sex==="牝"){h.retired=true;S.mares.push(h);S.horses=S.horses.filter(x=>x.id!==id);log(`${h.name}を繁殖牝馬入りさせた。`)}else{if((h.g1Wins>0||h.gradeWins>=2||ability(h)>=74)&&confirm(`${h.name}を自家種牡馬入りさせますか？\nキャンセルで売却します。`)){studHorse(id);return}const v=Math.round((ability(h)**2*1000+h.earnings*.06+h.g1Wins*2500000)/10000)*10000;moneyIn(v,"競走馬売却",`${h.name}引退売却`);S.horses=S.horses.filter(x=>x.id!==id);log(`${h.name}を引退・売却。${yen(v)}を得た。`)}renderAll()},"retireHorse")}
function studHorse(id){const h=S.horses.find(x=>x.id===id);if(!h||h.sex!=="牡")return;h.retired=true;h.ownedStud=true;h.fee=Math.max(120000,Math.round((ability(h)*ability(h)*180+h.g1Wins*750000+h.earnings*.012)/50000)*50000);h.studEarnings=h.studEarnings||0;S.stallions.push(h);S.horses=S.horses.filter(x=>x.id!==id);log(`${h.name}が自家種牡馬入り。初年度種付料 ${yen(h.fee)}。`);renderAll()}

function strategyState(){if(!S.strategy)S.strategy={history:[],staffBonuses:[],intel:null,intelKey:null,negotiationKey:null,loans:[],acquisitions:[]};return S.strategy}
function gainInfluence(n,reason=""){const before=S.influence||0;S.influence=clamp(before+Number(n||0),0,100);if(reason&&S.influence!==before)log(`影響力 ${n>=0?"+":""}${S.influence-before}：${reason}`);return S.influence}
function farmById(id){return (S.npcFarms||[]).find(n=>n.id===id)}
function relationLabel(v){return v>=70?"盟友":v>=35?"友好":v>=10?"好意":v>-10?"中立":v>-40?"警戒":v>-70?"敵対":"宿敵"}
function changeRelation(farm,n,reason=""){if(!farm)return 0;const before=farm.relation||0;farm.relation=clamp(before+n,-100,100);if(reason)strategyLog(`${farm.name}との関係 ${n>=0?"+":""}${farm.relation-before}：${reason}`);return farm.relation}
function strategyLog(text){const st=strategyState(),row={at:Date.now(),date:dateText(),text};st.history.unshift(row);st.history=st.history.slice(0,100);log(`調略：${text}`);return row}
function activeStaffBonus(type){const now=S.year*48+(S.month-1)*4+S.week;const st=strategyState();st.staffBonuses=st.staffBonuses.filter(b=>b.until>=now);return st.staffBonuses.filter(b=>b.type===type).reduce((s,b)=>s+(b.value||0),0)}
function strategyWeekIndex(){return S.year*48+(S.month-1)*4+S.week}
function strategyTick(){
 const st=strategyState(),now=strategyWeekIndex();st.staffBonuses=st.staffBonuses.filter(b=>b.until>=now);
 if(st.intel&&st.intel.expires<now)st.intel=null;
 for(const loan of st.loans.filter(x=>x.status==="active"&&x.due<=now)){
  const farm=farmById(loan.farmId);if(!farm){loan.status="lost";continue}
  const repay=Math.round(loan.principal*(1+loan.rate));
  if(farm.wealth>=repay*1.15){farm.wealth-=repay;farm.debt=Math.max(0,(farm.debt||0)-loan.principal);moneyIn(repay,"牧場融資返済",`${farm.name} 融資返済`);loan.status="repaid";changeRelation(farm,6,"融資完済");gainInfluence(1,"融資回収");strategyLog(`${farm.name}から ${yen(repay)} を回収。`)}
  else{loan.status="equity";farm.debt=Math.max(0,(farm.debt||0)-loan.principal);const equity=clamp(Math.round(loan.principal/Math.max(1000000,farm.wealth+loan.principal)*100),5,35);const actual=typeof udMacroDebtEquity==="function"?udMacroDebtEquity(farm,equity):Math.max(0,Math.min(equity,80-(farm.playerEquity||0)));farm.playerEquity=clamp((farm.playerEquity||0)+actual,0,100);loan.equity=actual;loan.unconvertedPrincipal=Math.round(loan.principal*(1-actual/equity));if(!actual)loan.status="lost";changeRelation(farm,-8,"債務の持分転換");if(actual)gainInfluence(2,"牧場持分取得");strategyLog(`${farm.name}の返済不能債権を持分${actual}%へ転換。未転換元本 ${yen(loan.unconvertedPrincipal)}。`)}
 }
 for(const acq of st.acquisitions){const farm=farmById(acq.farmId);if(!farm||!farm.acquired)continue;const target=Math.max(20000,Math.round((farm.wealth*.0025+farm.reputation*1500+farm.strength*1200)/10000)*10000);const div=Math.min(Math.floor(target*(acq.joint?clamp(Number(farm.playerEquity)||0,0,100)/100:1)),Math.max(0,Math.floor(farm.wealth-1000000)));if(div>0){moneyIn(div,"子会社配当",`${farm.name} 牧場収益`);farm.wealth-=div}}
}
function poachTrainer(farmId){
 return safe(()=>{const farm=farmById(farmId),st=strategyState();if(!farm||farm.acquired)return false;if((S.influence||0)<20){showGameMoment("lock","影響力不足","必要影響力 20",`現在 ${S.influence||0}`);return false}if(st.negotiationKey===turnKey()){showGameMoment("lock","今週は交渉済み","交渉は週1回まで");return false}
 const fee=1800000+farm.strength*18000;if(S.money<fee){showGameMoment("lock","契約金不足",yen(fee));return false}st.negotiationKey=turnKey();moneyOut(fee,"人材獲得",`${farm.name} 調教師引き抜き交渉`);
 const chance=clamp(.30+(S.influence||0)/220+(farm.relation||0)/300-farm.reputation/500,.12,.85),ok=runtimeRandom()<chance;
 if(ok){const until=strategyWeekIndex()+52;st.staffBonuses.push({type:"training",value:.055,until,source:farm.name});st.staffBonuses.push({type:"recovery",value:.04,until,source:farm.name});changeRelation(farm,-20,"調教師を引き抜かれた");gainInfluence(3,"有力調教師獲得");strategyLog(`${farm.name}から調教師を獲得。52週、調教+5.5%・回復+4%。`);showGameMoment("auction","引き抜き成功",`${farm.name}の有力調教師と契約。`,`52週間 調教+5.5% / 回復+4%`);playSfx("win")}
 else{changeRelation(farm,-9,"引き抜き交渉失敗");strategyLog(`${farm.name}の調教師引き抜きに失敗。`);showGameMoment("lock","交渉失敗",farm.name,"関係が悪化した。");playSfx("bid")}
 renderStrategy();renderTop();return ok},"poachTrainer")
}
function poachJockey(farmId){
 return safe(()=>{const farm=farmById(farmId),st=strategyState();if(!farm||farm.acquired)return false;if((S.influence||0)<20)return false;if(st.negotiationKey===turnKey()){showGameMoment("lock","今週は交渉済み","交渉は週1回まで");return false}const fee=1200000+farm.reputation*22000;if(S.money<fee)return false;st.negotiationKey=turnKey();moneyOut(fee,"人材獲得",`${farm.name} 主戦騎手引き抜き交渉`);const chance=clamp(.34+(S.influence||0)/230+(farm.relation||0)/320-farm.reputation/520,.12,.88),ok=runtimeRandom()<chance;if(ok){st.staffBonuses.push({type:"race",value:.022,until:strategyWeekIndex()+52,source:farm.name});changeRelation(farm,-18,"主戦騎手を引き抜かれた");gainInfluence(2,"主戦騎手獲得");strategyLog(`${farm.name}の主戦騎手を獲得。52週、レース補正+2.2%。`);showGameMoment("race","主戦騎手獲得",farm.name,"52週間 レース補正+2.2%");playSfx("win")}else{changeRelation(farm,-7,"騎手交渉失敗");strategyLog(`${farm.name}の主戦騎手交渉に失敗。`);showGameMoment("lock","交渉失敗",farm.name)}renderStrategy();return ok},"poachJockey")
}

