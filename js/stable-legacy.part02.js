function archiveHorse(h,owner="あなたの牧場"){if(!h)return;S.hallOfFame=S.hallOfFame||[];if((h.g1Wins||0)>0||(h.earnings||0)>=25000000){if(!S.hallOfFame.some(x=>x.id===h.id))S.hallOfFame.unshift({id:h.id,name:h.name,owner,g1Wins:h.g1Wins||0,wins:h.wins||0,races:h.races||0,earnings:h.earnings||0,titles:[...(h.titles||[])],sire:h.sire,sireLine:h.sireLine,homebred:!!h.homebred,year:S.year});S.hallOfFame=S.hallOfFame.slice(0,80)}}
function lineageEnsure(line){S.bloodlineStats=S.bloodlineStats||{};if(!S.bloodlineStats[line])S.bloodlineStats[line]={births:0,wins:0,g1:0,earnings:0,best:"-",bestG1:0};return S.bloodlineStats[line]}
function lineageBirth(h){const x=lineageEnsure(h.sireLine||"Unknown");x.births++}
function lineageResult(h,earned=0,win=false,g1=false){const x=lineageEnsure(h.sireLine||"Unknown");x.earnings+=earned||0;if(win)x.wins++;if(g1)x.g1++;if((h.g1Wins||0)>x.bestG1){x.bestG1=h.g1Wins||0;x.best=h.name}}
function mkRival(age=ri(2,6),quality=ri(54,84)){const h=mkHorse({age,quality});h.rival=true;h.owner=NPC_NAMES[ri(0,NPC_NAMES.length-1)];h.condition=ri(68,94);return h}
function seedRivals(n=30){return Array.from({length:n},()=>mkRival())}
function recoverRivals(){(S.rivalPool||[]).forEach(h=>{h.fatigue=clamp((h.fatigue||0)-ri(6,13),0,100);h.condition=clamp((h.condition||75)+ri(-3,5),45,100);h.health=clamp((h.health||100)+ri(0,2),50,100)})}
function racePayout(rank,prize){return Math.round(rank===1?prize:rank===2?prize*.4:rank===3?prize*.25:rank<=5?prize*.1:0)}
function nextG1(){for(let d=0;d<13;d++){const m=((S.month-1+d)%12)+1;const y=S.year+Math.floor((S.month-1+d)/12);const c=CALENDAR.filter(x=>x.m===m).sort((a,b)=>a.w-b.w);for(const x of c){if(y>S.year||m>S.month||(m===S.month&&x.w>=S.week))return{...x,year:y}}}return null}
function seasonHorseScore(h){return (h.seasonG1||0)*100+(h.seasonWins||0)*8+(h.seasonEarnings||0)/1000000}
function closeSeason(year){const all=[...(S.horses||[]),...(S.rivalPool||[])];const champ=[...all].sort((a,b)=>seasonHorseScore(b)-seasonHorseScore(a))[0];const sires={};all.forEach(h=>{const k=h.sire||"Unknown";sires[k]=(sires[k]||0)+(h.seasonG1||0)*100+(h.seasonWins||0)*5+(h.seasonEarnings||0)/2000000});const leading=Object.entries(sires).sort((a,b)=>b[1]-a[1])[0];S.seasonHistory=S.seasonHistory||[];S.seasonHistory.unshift({year,champion:champ?.name||"-",owner:champ?.owner||"あなたの牧場",g1:champ?.seasonG1||0,wins:champ?.seasonWins||0,earnings:champ?.seasonEarnings||0,leadingSire:leading?.[0]||"-"});S.seasonHistory=S.seasonHistory.slice(0,50);all.forEach(h=>{h.seasonG1=0;h.seasonWins=0;h.seasonEarnings=0})}
function raceTripEffect(h,field,pace,rc){
 const front=field.filter(x=>x.style==="逃げ"||x.style==="先行").length;
 const closers=field.filter(x=>x.style==="差し"||x.style==="追込").length;
 let mod=1,flags=[];
 const start=(h.startSkill||50),burst=(h.burst||50),guts=(h.guts||50),cons=(h.consistency||50);
 if((h.quirks||[]).includes("出遅れ癖")&&runtimeRandom()<.55){mod*=.978;flags.push("出遅れ")}
 if((h.style==="差し"||h.style==="追込")&&closers>=6&&start<58&&runtimeRandom()<.34){mod*=.974;flags.push("前詰まり")}
 if((h.style==="先行"||h.style==="差し")&&front>=6&&runtimeRandom()<.28){mod*=.982;flags.push("外々")}
 if(pace==="ハイ"&&(h.style==="差し"||h.style==="追込")&&burst>=72){mod*=1.014;flags.push("展開向く")}
 if(pace==="スロー"&&(h.style==="逃げ"||h.style==="先行")&&start>=68){mod*=1.012;flags.push("展開向く")}
 if(rc.grade==="G1"&&(h.bigRace||50)>=78){mod*=1.010;flags.push("大舞台○")}
 if(guts>=80&&runtimeRandom()<.25){mod*=1.006;flags.push("競り合い○")}
 const noise=(100-cons)*.00008;mod*=r(1-noise,1+noise);
 return{mod,flags};
}
function buildReplay(res,rc,pace){
 const max=res[0].s,min=res[res.length-1].s,scoreRange=Math.max(1,max-min);
 const phases=[{label:"スタート",base:11},{label:"1コーナー",base:24},{label:"向正面",base:45},{label:"3〜4コーナー",base:67},{label:"直線入口",base:82},{label:"残り200m",base:92},{label:"ゴール",base:100}];
 const phaseRows=[];
 phases.forEach((ph,pi)=>{
  let positions=res.map((z,finalRank)=>{
   const h=z.x,scoreNorm=(z.s-min)/scoreRange,flags=z.trip?.flags||[];
   const styleStart=h.style==="逃げ"?8:h.style==="先行"?5:h.style==="差し"?1:-3;
   const startAdj=((h.startSkill||50)-50)/10;
   const burstAdj=pi>=4?((h.burst||50)-50)/12:pi===3?((h.burst||50)-50)/28:0;
   const gutsAdj=pi>=5?((h.guts||50)-50)/22:0;
   const paceAdj=pace==="ハイ"?(h.style==="差し"||h.style==="追込"?2.5:-1.7):pace==="スロー"?(h.style==="逃げ"||h.style==="先行"?2.2:-1.1):0;
   const consistency=((h.consistency||50)-50)/70;
   let pct=ph.base+styleStart*(1-pi/6)+startAdj*(pi===0?1:pi===1?.46:.12)+scoreNorm*(pi*1.85)+burstAdj+gutsAdj+paceAdj*(pi>=3?1:.22)+consistency;
   if(flags.includes("出遅れ")&&pi<=1)pct-=4.5;
   if(flags.includes("前詰まり")&&pi===4)pct-=2.8;
   if(flags.includes("外々")&&(pi===2||pi===3))pct-=1.8;
   if(flags.includes("展開向く")&&pi>=4)pct+=1.3;
   if(flags.includes("競り合い○")&&pi>=5)pct+=.7;
   if((h.quirks||[]).includes("切れ味○")&&pi>=4)pct+=1.3;
   if(pi===6)pct=finalRank===0?100:clamp(99.35-finalRank*.30+scoreNorm*.20,94,99.55);
   return{id:h.id,name:h.name,owner:h.owner||"あなた",style:h.style,user:!h.rival,pct:+clamp(pct,2.5,100).toFixed(2),finalRank:finalRank+1,burst:h.burst||50,startSkill:h.startSkill||50,guts:h.guts||50,quirks:h.quirks||[],flags};
  });
  const order=[...positions].sort((a,b)=>b.pct-a.pct);order.forEach((p,i)=>p.liveRank=i+1);
  const leader=order[0],u=positions.find(p=>p.user),prev=phaseRows[pi-1]?.positions?.find(p=>p.user),parts=[];
  if(pi===0){parts.push(`${pace}ペース。${leader.name}が好スタート。`);if(u){if(u.flags.includes("出遅れ"))parts.push(`${u.name}は出遅れ、${u.liveRank}番手から。`);else if(u.liveRank<=3)parts.push(`${u.name}も前々の${u.liveRank}番手。`);else parts.push(`${u.name}は${u.liveRank}番手で折り合う。`)}}
  else if(pi===1){parts.push(`1コーナー、${leader.name}が主導権。`);if(u){if(u.flags.includes("外々"))parts.push(`${u.name}は外を回される形で距離ロス。`);else parts.push(`${u.name}は${u.liveRank}番手で馬群に収まる。`)}}
  else if(pi===2){parts.push(`向正面、先頭は${leader.name}。`);if(u){const move=prev?prev.liveRank-u.liveRank:0;if(move>=3)parts.push(`${u.name}が進出して${u.liveRank}番手へ。`);else if(move<=-3)parts.push(`${u.name}は位置を下げて${u.liveRank}番手。`);else parts.push(`${u.name}は${u.liveRank}番手で脚をためる。`)}}
  else if(pi===3){parts.push(`3〜4コーナー、馬群が凝縮。${leader.name}が先頭。`);if(u){if(u.flags.includes("外々"))parts.push(`${u.name}は外を回して進出。ロスはあるが手応えは残る。`);else if((prev?prev.liveRank-u.liveRank:0)>=2)parts.push(`${u.name}が手応え良く進出。現在${u.liveRank}番手。`);else parts.push(`${u.name}は${u.liveRank}番手から仕掛けを待つ。`)}}
  else if(pi===4){parts.push(`直線入口！ ${leader.name}が先頭。`);if(u){if(u.flags.includes("前詰まり"))parts.push(`${u.name}は前が壁！ 進路を探している。`);else if(u.liveRank<=4&&u.burst>=72)parts.push(`${u.name}、満を持して追い出し。`);else parts.push(`${u.name}も追撃態勢、現在${u.liveRank}番手。`)}}
  else if(pi===5){const second=order[1];parts.push(`残り200m、${leader.name}先頭！`);if(u){const move=prev?prev.liveRank-u.liveRank:0;if(u.liveRank===1&&second)parts.push(`${u.name}が先頭！ ${second.name}と激しい併せ馬。`);else if(move>=2)parts.push(`${u.name}が鋭く伸びて${u.liveRank}番手！`);else if(u.flags.includes("競り合い○")&&u.liveRank<=3)parts.push(`${u.name}、競り合いで一歩も引かない。`);else parts.push(`${u.name}は${u.liveRank}番手、最後まで追う。`)}}
  else {const rel=res.length>1?(res[0].s-res[1].s)/Math.max(1,res[0].s):1;parts.push(rel<.006?`${res[0].x.name}と${res[1].x.name}、並んでゴール！ 写真判定。`:`${res[0].x.name}が先頭でゴール！`);if(u)parts.push(`${u.name}は${u.finalRank}着。`);if(rc.grade==="G1"&&u?.finalRank===1)parts.push(`G1制覇！ 牧場史に残る勝利だ。`)}
  phaseRows.push({label:ph.label,commentary:parts.join(" "),positions});
 });
 return phaseRows;
}
let replayTimer=null;
function renderReplayFrame(i){const rp=S.lastRace?.replay?.[i];if(!rp)return;const c=document.getElementById("replayComment");if(c){const u=rp.positions.find(p=>p.user);c.innerHTML=`<span class="call">${rp.label}</span>：${rp.commentary}${u?` <span class="user-call">［${u.name} ${u.liveRank}番手］</span>`:""}`};rp.positions.forEach(p=>{const el=document.querySelector(`.replay-horse[data-rid="${p.id}"]`);if(el){const old=parseFloat(el.dataset.lastPct||"2");el.style.left=`${Math.min(95,p.pct*.95)}%`;el.title=`${p.name} / 現在${p.liveRank}番手`;el.classList.remove("surge","stumble","blocked","wide","duel");void el.offsetWidth;if(p.pct-old>8)el.classList.add("surge");if(i===0&&p.flags?.includes("出遅れ"))el.classList.add("stumble");if(i===4&&p.flags?.includes("前詰まり"))el.classList.add("blocked");if((i===2||i===3)&&p.flags?.includes("外々"))el.classList.add("wide");if(i===5&&p.liveRank<=2)el.classList.add("duel");el.dataset.lastPct=String(p.pct)}const rk=document.querySelector(`.replay-rank[data-rank-id="${p.id}"]`);if(rk){rk.textContent=i===S.lastRace.replay.length-1?`${p.finalRank}着`:`${p.liveRank}番`;rk.className=`replay-rank live ${i===S.lastRace.replay.length-1&&p.finalRank<=3?`rank${p.finalRank}`:""}`}})}
function playRaceReplay(){if(!S.lastRace?.replay)return;clearInterval(replayTimer);let i=0;renderReplayFrame(0);replayTimer=setInterval(()=>{i++;if(i>=S.lastRace.replay.length){clearInterval(replayTimer);return}renderReplayFrame(i)},900)}
function renameHorse(id){const h=[...(S.horses||[]),...(S.mares||[])].find(x=>x.id===id);if(!h)return;const n=prompt("馬名を入力",h.name);if(n&&n.trim()){h.name=n.trim().slice(0,20);if(h.pedigree)h.pedigree.name=h.name;log(`馬名を ${h.name} に変更した。`);renderAll()}}
function pedNode(name,depth=1,line=null){if(depth>=4)return{name};const ln=line||BLOOD[ri(0,BLOOD.length-1)];return{name:name||`${ln} ${String.fromCharCode(65+ri(0,4))}`,sire:pedNode(null,depth+1,ln),dam:pedNode(null,depth+1,BLOOD[ri(0,BLOOD.length-1)])}}
function legacyPedigree(h){return{name:h.name||"Unknown",sire:pedNode(h.sire||"Unknown sire",1,h.sireLine),dam:pedNode(h.dam||"Unknown dam",1,h.damLine)}}
function clonePed(n,depth=0){if(!n||depth>3)return null;return{name:n.name||"Unknown",sire:clonePed(n.sire,depth+1),dam:clonePed(n.dam,depth+1)}}
function parentFromHorse(h){return clonePed(h.pedigree||legacyPedigree(h),0)}
function initGenetics(h,reset=false){
 const keys=["speed","stamina","power","guts"];
 if(reset||!h.genes||typeof h.genes!=="object")h.genes={};
 if(reset||!h.trainingCaps||typeof h.trainingCaps!=="object")h.trainingCaps={};
 for(const k of keys){
   const current=clamp(Number(h[k])||50,20,100);
   if(reset||!Number.isFinite(Number(h.genes[k])))h.genes[k]=current;
   const g=clamp(Number(h.genes[k])||current,20,99);
   h.genes[k]=g;
   if(reset||!Number.isFinite(Number(h.trainingCaps[k])))h.trainingCaps[k]=clamp(Math.max(current,g+ri(6,16)),current,99);
   else h.trainingCaps[k]=clamp(Math.max(current,Number(h.trainingCaps[k])||current),current,99);
 }
 return h
}
function mkHorse({age=2,sex=null,quality=50,name=null,sire=null,dam=null}={}){const q=quality,noise=()=>ri(-12,12);const sireName=sire||BLOOD[ri(0,BLOOD.length-1)],damName=dam||BLOOD[ri(0,BLOOD.length-1)],ind=genIndividuality(q);let h={id:uid(),name:name||horseName(),age,sex:sex||(["牡","牝"][ri(0,1)]),speed:clamp(q+noise(),25,99),stamina:clamp(q+noise(),25,99),power:clamp(q+noise(),25,99),guts:clamp(q+noise(),25,99),temper:clamp(q+noise(),25,99),health:100,fatigue:0,condition:ri(65,90),weight:ri(430,520),distanceMin:ri(1000,1800),distanceMax:ri(2200,3400),turf:clamp(q+noise(),30,95),dirt:clamp(q+noise(),25,90),sire:sireName,dam:damName,sireLine:BLOOD[ri(0,7)],damLine:BLOOD[ri(0,7)],wins:0,races:0,earnings:0,gradeWins:0,g1Wins:0,retired:false,form:[],growth:GROWTH[ri(0,GROWTH.length-1)],style:STYLES[ri(0,STYLES.length-1)],peakOffset:ri(-3,3),ancestors:ancestorSeed(),titles:[],ownedStud:false,studEarnings:0,seasonWins:0,seasonG1:0,seasonEarnings:0,story:[],awakened:false,gradeWinCounts:{G3:0,G2:0,G1:0},developmentIntel:0,trainingSessions:0,...ind};initGenetics(h,true);h.pedigree={name:h.name,sire:pedNode(sireName,1,h.sireLine),dam:pedNode(damName,1,h.damLine)};if(h.distanceMin>=h.distanceMax-600)h.distanceMin=Math.max(1000,h.distanceMax-1000);storyEvent(h,`${age===0?"誕生":"入厩"}: ${h.name}`);return h}
function ensureHorse(h){const d=mkHorse({age:h.age||2,sex:h.sex||"牡",quality:50,name:h.name||horseName(),sire:h.sire,dam:h.dam});Object.keys(d).forEach(k=>{if(h[k]===undefined)h[k]=d[k]});if(!h.pedigree)h.pedigree=legacyPedigree(h);h.story=h.story||[];h.quirks=h.quirks||[];if(h.injury===undefined)h.injury=null;if(h.rehabCare===undefined)h.rehabCare=false;if(h.lastDiagnosis===undefined)h.lastDiagnosis=null;initGenetics(h,false);ensureCareerProgress(h);return h}
function mkBroodmare(q=55){let h=mkHorse({age:ri(4,8),sex:"牝",quality:q});h.retired=true;return h}function mkStallion(q=65){let h=mkHorse({age:ri(5,10),sex:"牡",quality:q});h.retired=true;h.fee=Math.round((q*q*140+r(50000,260000))/10000)*10000;return h}
function defaultState(){const state={version:VERSION,year:1,month:1,week:1,money:12000000,fame:0,horses:[mkHorse({age:2,quality:58}),mkHorse({age:2,quality:52})],mares:[mkBroodmare(56)],stallions:Array.from({length:8},(_,i)=>mkStallion(48+i*5)),records:[],log:["牧場を開設した。世代を重ねてG1制覇を目指そう。"],errorLogs:[],foalQueue:[],market:[],mareMarket:[],finance:{weeklyCosts:[],totalCosts:0,ledger:[]},errorLog:[],totalWins:0,totalEarnings:0,totalG1:0,seasonG1:0,autoStats:{weeks:0,races:0,wins:0,profit:0,years:0},activeTab:"home",trainerId:"t4",facilities:{track:1,gym:1,clinic:1,barn:1},npcFarms:NPC_NAMES.map((name,i)=>({id:`farm-${i+1}`,name,wealth:ri(5000000,15000000),reputation:ri(20,55),g1:0,seasonG1:0,strength:58+i*3,best:"-",relation:0,debt:0,acquired:false,playerEquity:0,distress:false})),lastRace:null,balanceRuns:[],pendingBets:[],betHistory:[],betStats:{staked:0,returned:0,wins:0},racePrograms:{},raceSelections:{},raceRegistrations:{},completedRaceEvents:{},rivalPool:seedRivals(30),hallOfFame:[],seasonHistory:[],bloodlineStats:{},horseEvents:[],tutorial:{dismissed:false,flags:{stable:false,train:false,race:false,week:false,breed:false}},trainingIntensity:{},soundEnabled:true,campaign:{clear:false,clearYear:null,deadlineNotice:false},lastBalanceAudit:null,auctionSession:null,casino:{city:null,travelKey:null,sessionsLeft:0,staked:0,returned:0,wins:0,history:[],blackjack:null},influence:0,strategy:{history:[],staffBonuses:[],intel:null,intelKey:null,negotiationKey:null,loans:[],acquisitions:[]}};[...state.horses,...state.mares,...state.rivalPool].forEach(h=>{const x=state.bloodlineStats[h.sireLine]||(state.bloodlineStats[h.sireLine]={births:0,wins:0,g1:0,earnings:0,best:"-",bestG1:0});x.births++});return state}
let S,currentRaces=[];
function migrate(s){
 const d=defaultState();s=(s&&typeof s==="object")?s:{};
 s.version=VERSION;
 for(const k of ["horses","mares","stallions","records","log","errorLogs","foalQueue","market","mareMarket","rivalPool","hallOfFame","seasonHistory","horseEvents","balanceRuns","pendingBets","betHistory"])if(!Array.isArray(s[k]))s[k]=d[k];s.betStats=(s.betStats&&typeof s.betStats==="object")?s.betStats:{staked:0,returned:0,wins:0};s.betStats.staked=Number(s.betStats.staked)||0;s.betStats.returned=Number(s.betStats.returned)||0;s.betStats.wins=Number(s.betStats.wins)||0;
 s.money=Number.isFinite(Number(s.money))?Number(s.money):d.money;s.fame=Number.isFinite(Number(s.fame))?Number(s.fame):0;
 s.year=Math.max(1,Number(s.year)||1);s.month=clamp(Number(s.month)||1,1,12);s.week=clamp(Number(s.week)||1,1,4);
 s.finance=(s.finance&&typeof s.finance==="object")?s.finance:d.finance;s.finance.weeklyCosts=Array.isArray(s.finance.weeklyCosts)?s.finance.weeklyCosts:[];s.finance.ledger=Array.isArray(s.finance.ledger)?s.finance.ledger:[];s.finance.totalCosts=Number(s.finance.totalCosts)||0;
 s.totalWins=Number(s.totalWins)||0;s.totalEarnings=Number(s.totalEarnings)||0;s.totalG1=Number(s.totalG1)||0;s.seasonG1=Number(s.seasonG1)||0;
 s.autoStats=(s.autoStats&&typeof s.autoStats==="object")?s.autoStats:{weeks:0,races:0,wins:0,profit:0,years:0};for(const k of ["weeks","races","wins","profit","years"])s.autoStats[k]=Number(s.autoStats[k])||0;
 s.activeTab=typeof s.activeTab==="string"?s.activeTab:"home";s.trainerId=s.trainerId||"t4";s.facilities=(s.facilities&&typeof s.facilities==="object")?s.facilities:{track:1,gym:1,clinic:1,barn:1};Object.keys(FACILITY_META).forEach(k=>s.facilities[k]=clamp(Number(s.facilities[k])||1,1,5));
 s.npcFarms=Array.isArray(s.npcFarms)?s.npcFarms:d.npcFarms;s.lastRace=s.lastRace||null;s.lastReplay=s.lastReplay||null;s.racePrograms=(s.racePrograms&&typeof s.racePrograms==="object")?s.racePrograms:{};s.raceSelections=(s.raceSelections&&typeof s.raceSelections==="object")?s.raceSelections:{};s.raceRegistrations=(s.raceRegistrations&&typeof s.raceRegistrations==="object")?s.raceRegistrations:{};s.completedRaceEvents=(s.completedRaceEvents&&typeof s.completedRaceEvents==="object")?s.completedRaceEvents:{};s.bloodlineStats=(s.bloodlineStats&&typeof s.bloodlineStats==="object")?s.bloodlineStats:{};
 s.trainingIntensity=(s.trainingIntensity&&typeof s.trainingIntensity==="object")?s.trainingIntensity:{};
 s.soundEnabled=s.soundEnabled!==false;
 s.campaign=(s.campaign&&typeof s.campaign==="object")?s.campaign:{clear:false,clearYear:null,deadlineNotice:false};
 s.campaign.clear=!!s.campaign.clear;s.campaign.clearYear=s.campaign.clearYear||null;s.campaign.deadlineNotice=!!s.campaign.deadlineNotice;
 s.lastBalanceAudit=(s.lastBalanceAudit&&typeof s.lastBalanceAudit==="object")?s.lastBalanceAudit:null;
 s.auctionSession=(s.auctionSession&&typeof s.auctionSession==="object")?s.auctionSession:null;
 s.casino=(s.casino&&typeof s.casino==="object")?s.casino:{city:null,travelKey:null,sessionsLeft:0,staked:0,returned:0,wins:0,history:[],blackjack:null};
 s.casino.city=["macau","vegas"].includes(s.casino.city)?s.casino.city:null;s.casino.travelKey=typeof s.casino.travelKey==="string"?s.casino.travelKey:null;s.casino.sessionsLeft=clamp(Number(s.casino.sessionsLeft)||0,0,5);s.casino.staked=Number(s.casino.staked)||0;s.casino.returned=Number(s.casino.returned)||0;s.casino.wins=Number(s.casino.wins)||0;s.casino.history=Array.isArray(s.casino.history)?s.casino.history:[];s.casino.blackjack=(s.casino.blackjack&&typeof s.casino.blackjack==="object")?s.casino.blackjack:null;
 s.influence=clamp(Number(s.influence)||0,0,100);
 s.strategy=(s.strategy&&typeof s.strategy==="object")?s.strategy:{history:[],staffBonuses:[],intel:null,intelKey:null,negotiationKey:null,loans:[],acquisitions:[]};
 s.strategy.history=Array.isArray(s.strategy.history)?s.strategy.history:[];s.strategy.staffBonuses=Array.isArray(s.strategy.staffBonuses)?s.strategy.staffBonuses:[];s.strategy.loans=Array.isArray(s.strategy.loans)?s.strategy.loans:[];s.strategy.acquisitions=Array.isArray(s.strategy.acquisitions)?s.strategy.acquisitions:[];
 s.strategy.intel=(s.strategy.intel&&typeof s.strategy.intel==="object")?s.strategy.intel:null;s.strategy.intelKey=typeof s.strategy.intelKey==="string"?s.strategy.intelKey:null;s.strategy.negotiationKey=typeof s.strategy.negotiationKey==="string"?s.strategy.negotiationKey:null;
 s.npcFarms=s.npcFarms.filter(n=>n&&typeof n==="object"&&!Array.isArray(n));
 const activeDebt=new Map();
 for(const loan of s.strategy.loans){if(loan?.status==="active"&&Number.isFinite(Number(loan.principal))&&Number(loan.principal)>0)activeDebt.set(loan.farmId,(activeDebt.get(loan.farmId)||0)+Number(loan.principal))}
 const npcNumber=(v,fallback,min,max)=>v!==null&&v!==""&&Number.isFinite(Number(v))?clamp(Number(v),min,max):fallback;
 s.npcFarms.forEach((n,i)=>{
  n.id=n.id||`farm-${i+1}`;n.relation=npcNumber(n.relation,0,-100,100);
  n.wealth=npcNumber(n.wealth,5000000,0,Number.MAX_SAFE_INTEGER);
  n.strength=npcNumber(n.strength,60,45,95);n.reputation=npcNumber(n.reputation,20,10,99);
  n.g1=npcNumber(n.g1,0,0,Number.MAX_SAFE_INTEGER);n.seasonG1=npcNumber(n.seasonG1,0,0,Number.MAX_SAFE_INTEGER);
  n.debt=activeDebt.get(n.id)||0;n.acquired=!!n.acquired;n.playerEquity=n.acquired?100:npcNumber(n.playerEquity,0,0,100);n.distress=n.wealth<4500000;
  n.managementHistory=(Array.isArray(n.managementHistory)?n.managementHistory:[]).filter(x=>x&&typeof x==="object"&&["opening","revenue","operating","investment","profit","closing"].every(k=>Number.isFinite(x[k]))).slice(-30);
 });
 s.tutorial=(s.tutorial&&typeof s.tutorial==="object")?s.tutorial:{dismissed:false,flags:{}};s.tutorial.flags=(s.tutorial.flags&&typeof s.tutorial.flags==="object")?s.tutorial.flags:{};const tf=s.tutorial.flags;tf.stable=!!tf.stable;tf.train=!!tf.train;tf.race=!!tf.race||s.records.length>0;tf.week=!!tf.week||!(s.year===1&&s.month===1&&s.week===1);tf.breed=!!tf.breed||s.foalQueue.length>0;
 s.horses.forEach(ensureHorse);s.mares.forEach(ensureHorse);s.stallions.forEach(x=>{ensureHorse(x);x.fee=x.fee||300000;x.studEarnings=x.studEarnings||0});s.foalQueue=s.foalQueue.filter(f=>f&&f.horse).map(f=>{ensureHorse(f.horse);f.due=Math.max(0,Number(f.due)||0);return f});s.rivalPool.forEach(h=>{ensureHorse(h);h.rival=true;h.owner=h.owner||NPC_NAMES[ri(0,NPC_NAMES.length-1)]});
 return s
}
