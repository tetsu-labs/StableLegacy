import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {chromium} from "playwright";
const port=4176;
const server=spawn(process.execPath,["scripts/qa-server.mjs",".",String(port)],{stdio:["ignore","pipe","pipe"]});
let log="";server.stdout.on("data",d=>log+=d);server.stderr.on("data",d=>log+=d);
let browser;
try{
 for(let i=0;i<100&&!log.includes("QA server");i++)await new Promise(r=>setTimeout(r,100));
 assert.ok(log.includes("QA server"),log);
 browser=await chromium.launch({headless:true});
 const page=await browser.newPage();const errors=[];page.on("pageerror",e=>errors.push(String(e)));
 await page.goto("http://127.0.0.1:"+port+"/index.html");
 await page.waitForFunction(()=>!!window.__stableLegacyTest&&typeof window.buildUnderdogState==="function");
 // Strategist invariants: preparation cannot bypass intelligence or waiting.
 const scheme=await page.evaluate(()=>{
  const t=window.__stableLegacyTest;window.resetRuntimeSeed(123);
  t.setState(window.buildUnderdogState("diplomat"));
  const s=t.getState(),[a,b]=s.npcFarms;
  const initial=s.money;
  const blockedWithoutIntel=!window.udScheme("prepare",a.id,b.id);
  const first=window.udAction("intel",a.id);
  const blockedSameWeek=!window.udAction("intel",b.id);
  t.advanceDate();
  const second=window.udAction("intel",b.id);
  t.advanceDate();
  const prepared=window.udScheme("prepare",a.id,b.id);
  const blockedEarly=!window.udScheme("execute",a.id,b.id);
  const pending=window.udPlanInfo(a.id,b.id);
  for(let i=0;i<3;i++)t.advanceDate();
  const ready=window.udPlanInfo(a.id,b.id);
  const executed=window.udScheme("execute",a.id,b.id);
  const consumed=!window.udPlanInfo(a.id,b.id).p;
  const attempts=s.underdog.schemeStats.attempts;
  return {blockedWithoutIntel,first,blockedSameWeek,second,prepared,blockedEarly,pendingMature:pending.mature,readyMature:ready.mature,executed,consumed,attempts,initial,final:s.money};
 });
 assert.ok(scheme.blockedWithoutIntel&&scheme.first&&scheme.blockedSameWeek&&scheme.second&&scheme.prepared&&scheme.blockedEarly&&scheme.readyMature&&scheme.executed&&scheme.consumed);
 assert.equal(scheme.pendingMature,false);assert.equal(scheme.attempts,1);
 console.log("STRATEGIST QA",JSON.stringify(scheme));
 // Economic rivalry must affect cash, human capital and valuation without touching neutral firms.
 const economy=await page.evaluate(()=>{
  const t=window.__stableLegacyTest;window.resetRuntimeSeed(321);
  t.setState(window.buildUnderdogState("diplomat"));
  const s=t.getState(),[a,b,c]=s.npcFarms;
  const opening=a.wealth,neutral=c.wealth,price=window.acquisitionPrice(a);
  window.udChange(a.id,b.id,-80);
  for(let i=0;i<12;i++)window.udEconomicMonth(s.npcFarms);
  const e=window.udEconomy(a);
  const result={opening,closing:a.wealth,neutralUnchanged:c.wealth===neutral,losses:e.losses,trust:e.trust,staff:e.staff,price,closingPrice:window.acquisitionPrice(a)};
  window.udChange(a.id,b.id,100);window.udEconomicMonth(s.npcFarms);
  result.recovery=window.udEconomy(a).trust>result.trust;
  t.setState(t.defaultState());result.classic=window.udEconomy(t.getState().npcFarms[0])===null;
  return result;
 });
 assert.ok(economy.closing<economy.opening&&economy.losses===economy.opening-economy.closing);
 assert.ok(economy.neutralUnchanged&&economy.trust<70&&economy.staff<70&&economy.closingPrice<economy.price&&economy.recovery&&economy.classic);
 console.log("ECONOMIC WAR QA",JSON.stringify(economy));
 // Joint takeover invariants: votes, genuine capital costs and loss of allied voting support.
 const joint=await page.evaluate(()=>{
  const t=window.__stableLegacyTest;window.resetRuntimeSeed(444);
  t.setState(window.buildUnderdogState("diplomat"));const s=t.getState(),[a,b,c]=s.npcFarms;
  const target=b; s.money=1000000000;s.influence=80;
  s.underdog.allies=[a.id,c.id];a.relation=80;c.relation=80;
  const blocked=!window.udStakeAction(target.id,"control");
  const initial=s.money,quote=window.udStakeQuote(target.id,"buy");
  const own1=window.udStakeAction(target.id,"buy");
  const sameWeekBlocked=!window.udStakeAction(target.id,"buy");t.advanceDate();
  const own2=window.udStakeAction(target.id,"buy");t.advanceDate();
  const partnerCash=a.wealth,firstJoint=window.udStakeQuote(target.id,"joint",a.id);
  const joint1=window.udStakeAction(target.id,"joint",a.id);
  const partnerPaid=partnerCash-a.wealth===firstJoint.price;
  t.advanceDate();const joint2=window.udStakeAction(target.id,"joint",a.id);
  t.advanceDate();const joint3=window.udStakeAction(target.id,"joint",c.id);
  t.advanceDate();const joint4=window.udStakeAction(target.id,"joint",c.id);
  t.advanceDate();
  const before=window.udStakeQuote(target.id,"buy");
  a.relation=0;const after=window.udStakeQuote(target.id,"buy");
  const blockedDefection=!window.udStakeAction(target.id,"control");
  a.relation=70;const control=window.udStakeAction(target.id,"control");
  const acq=s.strategy.acquisitions.find(x=>x.farmId===target.id);
  return {blocked,own1,own2,sameWeekBlocked,joint1,joint2,joint3,joint4,partnerPaid,initial,quote:quote.price,before:before.votes,after:after.votes,blockedDefection,control,acquired:target.acquired,equity:target.playerEquity,joint:!!acq?.joint};
 });
 assert.ok(joint.blocked&&joint.own1&&joint.own2&&joint.sameWeekBlocked&&joint.joint1&&joint.joint2&&joint.joint3&&joint.joint4&&joint.partnerPaid&&joint.blockedDefection&&joint.control&&joint.acquired&&joint.joint);
 assert.equal(joint.before,60);assert.equal(joint.after,40);assert.equal(joint.equity,20);
 console.log("JOINT TAKEOVER QA",JSON.stringify(joint));
 // Sandbox: free travel, persistence and existing screen integration.
 const world=await page.evaluate(()=>{
  const t=window.__stableLegacyTest;t.setState(window.buildUnderdogState("diplomat"));
  const s=t.getState(),initial=s.money,week=s.week,year=s.year,month=s.month;
  window.showTab("world");const visible=!document.getElementById("tab-world").classList.contains("hidden");
  const moved=window.udTravel("stable"),same=window.udTravel("stable"),invalid=!window.udTravel("unknown");
  const w=window.udWorld(),visits=w.visits,location=w.location;
  const noCost=s.money===initial&&s.week===week&&s.year===year&&s.month===month;
  const copy=JSON.parse(JSON.stringify(s));t.setState(copy);
  const persisted=window.udWorld().location==="stable"&&window.udWorld().visits===1;
  const buttons=[...document.querySelectorAll("#tab-world button")];
  buttons.find(b=>b.textContent==="厩舎の機能を開く").click();
  const linked=t.getState().activeTab==="stable";
  t.setState(t.defaultState());const classic=window.udWorld()===null&&!window.udTravel("stable");
  return {visible,moved,same,invalid,visits,location,noCost,persisted,linked,classic};
 });
 assert.ok(world.visible&&world.moved&&world.same&&world.invalid&&world.noCost&&world.persisted&&world.linked&&world.classic);
 assert.equal(world.visits,1);assert.equal(world.location,"stable");
 console.log("SANDBOX WORLD QA",JSON.stringify(world));
 // NPC autonomy: weekly idempotence, bounded budget, movement, persistence and classic isolation.
 const npc=await page.evaluate(()=>{
  const t=window.__stableLegacyTest;t.setState(window.buildUnderdogState("diplomat"));
  const s=t.getState(),initial=window.udAgents().length,playerCash=s.money;
  const initialCash=s.npcFarms.reduce((n,f)=>n+f.wealth,0);
  const positions=new Set(),actions=new Set();
  let duplicateBlocked=true;
  for(let i=0;i<12;i++){
   window.udAgentTick();
   const count=window.udAgents().reduce((n,a)=>n+a.actions,0);
   duplicateBlocked=duplicateBlocked&&!window.udAgentTick()&&count===window.udAgents().reduce((n,a)=>n+a.actions,0);
   for(const a of window.udAgents()){positions.add(a.location);actions.add(a.action);}
   if(i<11)t.advanceDate();
  }
  const totalActions=window.udAgents().reduce((n,a)=>n+a.actions,0);
  const valid=window.udAgents().every(a=>a.actions===12&&a.lastWeek>=0&&s.npcFarms.some(f=>f.id===a.farmId));
  const cash=s.npcFarms.reduce((n,f)=>n+f.wealth,0);
  const unchangedPlayer=s.money===playerCash;
  const events=window.udWorld().events.length;
  const snapshot=JSON.parse(JSON.stringify(s));t.setState(snapshot);
  const persisted=window.udAgents().reduce((n,a)=>n+a.actions,0)===totalActions;
  const repeatAfterLoad=!window.udAgentTick();
  t.setState(t.defaultState());const classic=window.udAgents().length===0&&!window.udAgentTick();
  return {initial,expected:s.npcFarms.length*3,totalActions,valid,duplicateBlocked,positions:positions.size,actions:actions.size,cash,initialCash,unchangedPlayer,events,persisted,repeatAfterLoad,classic};
 });
 assert.equal(npc.initial,npc.expected);assert.equal(npc.totalActions,npc.initial*12);
 assert.ok(npc.valid&&npc.duplicateBlocked&&npc.positions>=3&&npc.actions>=3&&npc.cash<=npc.initialCash&&npc.unchangedPlayer&&npc.events<=60&&npc.events>0&&npc.persisted&&npc.repeatAfterLoad&&npc.classic);
 console.log("AUTONOMOUS NPC QA",JSON.stringify(npc));
 // Personal time budget and household accounting.
 const life=await page.evaluate(()=>{
  const t=window.__stableLegacyTest;t.setState(window.buildUnderdogState("diplomat"));
  const s=t.getState(),f=s.npcFarms[0],opening=s.money;
  const work=window.udWork(),workAgain=!window.udWork();
  const intel=window.udAction("intel",f.id);
  const fatigue=window.udLife().fatigue,rest=window.udRest(),restAgain=window.udRest();
  const capped=!window.udCanSpend(1),spent=window.udLife().spent;
  const before=s.money,charged=window.udLivingTick(),duplicate=!window.udLivingTick(),fee=before-s.money;
  const total=window.udLife().livingTotal;
  t.advanceDate();const reset=window.udLife().spent===0;
  const snapshot=JSON.parse(JSON.stringify(s));t.setState(snapshot);
  const persisted=window.udLife().livingTotal===total;
  t.setState(t.defaultState());const classic=window.udLife()===null&&window.udCanSpend(99)&&!window.udLivingTick();
  return {work,workAgain,intel,fatigue,rest,restAgain,capped,spent,charged,duplicate,fee,total,reset,persisted,classic,opening};
 });
 assert.ok(life.work&&life.workAgain&&life.intel&&life.rest&&!life.restAgain&&!life.capped&&life.charged&&life.duplicate&&life.reset&&life.persisted&&life.classic);
 assert.equal(life.spent,5);assert.equal(life.fatigue,20);assert.equal(life.fee,10000);assert.equal(life.total,10000);
 console.log("PERSONAL TIME QA",JSON.stringify(life));
 // Personal contacts require co-location, time, trust and limited employer loyalty.
 const social=await page.evaluate(()=>{
  const t=window.__stableLegacyTest;t.setState(window.buildUnderdogState("diplomat"));
  const s=t.getState(),a=window.udAgents()[0],p=window.udPerson(a);
  window.udTravel("track");a.location="home";
  const remoteBlocked=!window.udTalk(a.id,"meet");
  window.udTravel("home");
  const earlyConsult=!window.udTalk(a.id,"consult"),earlyOffer=!window.udTalk(a.id,"offer");
  const opening=s.money,met=window.udTalk(a.id,"meet"),duplicate=!window.udTalk(a.id,"meet");
  const firstTrust=p.trust,ap=window.udLife().spent;
  for(let i=0;i<7;i++){t.advanceDate();a.location="home";window.udTalk(a.id,"meet");}
  t.advanceDate();a.location="home";const consulted=window.udTalk(a.id,"consult"),intel=!!s.underdog.intel[a.farmId];
  t.advanceDate();a.location="home";const loyalBlocked=!window.udTalk(a.id,"offer");
  p.loyalty=40;const offer=window.udTalk(a.id,"offer"),contact=p.contact;
  const cost=opening-s.money;
  const saved=JSON.parse(JSON.stringify(s));t.setState(saved);
  const restored=window.udPerson(window.udAgents().find(x=>x.id===a.id)).contact;
  t.setState(t.defaultState());const classic=!window.udTalk(a.id,"meet");
  return {remoteBlocked,earlyConsult,earlyOffer,met,duplicate,firstTrust,ap,consulted,intel,loyalBlocked,offer,contact,cost,restored,classic};
 });
 assert.ok(social.remoteBlocked&&social.earlyConsult&&social.earlyOffer&&social.met&&social.duplicate&&social.consulted&&social.intel&&social.loyalBlocked&&social.offer&&social.contact&&social.restored&&social.classic);
 assert.equal(social.ap,1);assert.equal(social.cost,40000);assert.ok(social.firstTrust>=5);
 console.log("PERSONAL RELATIONS QA",JSON.stringify(social));
 // Employment: actual payroll, shared work lock, promotions, transfer and independence.
 const career=await page.evaluate(()=>{
  const t=window.__stableLegacyTest;t.setState(window.buildUnderdogState("diplomat"));
  let s=t.getState(),[a,b]=s.npcFarms;
  const boss=id=>window.udAgents().find(x=>x.farmId===id&&x.role===0);
  const remote=!window.udCareerAction("apply",a.id);
  window.udTravel("office");
  const noTrust=!window.udCareerAction("apply",a.id);
  window.udPerson(boss(a.id)).trust=10;
  const hired=window.udCareerAction("apply",a.id);
  const sameWeek=!window.udCareerAction("quit");
  const wrongPlace=!window.udWork();
  window.udTravel("stable");
  const opening=s.money,employerCash=a.wealth;
  a.wealth=0;const unpaidBlocked=!window.udWork()&&window.udLife().spent===1&&s.money===opening;a.wealth=employerCash;
  const shift=window.udWork(),duplicate=!window.udWork(),pay=s.money-opening,debit=employerCash-a.wealth,ap=window.udLife().spent;
  window.udLivingTick();t.advanceDate();window.udTravel("office");
  const premature=!window.udCareerAction("promote");
  let allShifts=true;
  for(let j=1;j<4;j++){window.udTravel("stable");allShifts=window.udWork()&&allShifts;window.udLivingTick();t.advanceDate();}
  window.udTravel("office");const promoted=window.udCareerAction("promote"),trainerPay=window.udCareerInfo().pay;
  const saved=JSON.parse(JSON.stringify(s));window.udLivingTick();t.advanceDate();
  const transferBlocked=!window.udCareerAction("apply",b.id);
  window.udPerson(boss(b.id)).trust=25;
  const transfer=window.udCareerAction("apply",b.id);
  const transferred=window.udCareer().employer===b.id&&window.udCareer().rank===1&&window.udCareer().tenure===0&&window.udCareer().experience===4;
  window.udLivingTick();t.advanceDate();const quit=window.udCareerAction("quit")&&window.udCareer().rank===0&&window.udCareer().experience===4;
  t.setState(saved);s=t.getState();[a,b]=s.npcFarms;
  const restored=window.udCareer().rank===2&&window.udCareer().tenure===4&&window.udCareer().employer===a.id;
  for(let j=4;j<12;j++){window.udTravel("stable");allShifts=window.udWork()&&allShifts;window.udLivingTick();t.advanceDate();}
  window.udTravel("office");const executive=window.udCareerAction("promote"),executivePay=window.udCareerInfo().pay;
  const prematureIndependence=!window.udCareerAction("independent");
  for(let j=12;j<20;j++){window.udTravel("office");allShifts=window.udWork()&&allShifts;window.udLivingTick();t.advanceDate();}
  s.money=1999999;const insufficientCapital=!window.udCareerAction("independent");
  s.money=2000000;const independent=window.udCareerAction("independent");
  const capital=s.money,experience=window.udCareer().experience,running=window.udCareerInfo().name;
  const noRepeat=!window.udCareerAction("independent");
  window.udTravel("stable");const contract=window.udWork(),contractPay=s.money-capital;
  t.setState(t.defaultState());const classic=window.udCareer()===null&&!window.udCareerAction("apply",a.id)&&!window.udWork();
  return {remote,noTrust,hired,sameWeek,wrongPlace,unpaidBlocked,shift,duplicate,pay,debit,ap,premature,allShifts,promoted,trainerPay,transferBlocked,transfer,transferred,quit,restored,executive,executivePay,prematureIndependence,insufficientCapital,independent,capital,experience,running,noRepeat,contract,contractPay,classic};
 });
 assert.ok(career.remote&&career.noTrust&&career.hired&&career.sameWeek&&career.wrongPlace&&career.unpaidBlocked&&career.shift&&career.duplicate&&career.premature&&career.allShifts&&career.promoted&&career.transferBlocked&&career.transfer&&career.transferred&&career.quit&&career.restored&&career.executive&&career.prematureIndependence&&career.insufficientCapital&&career.independent&&career.noRepeat&&career.contract&&career.classic);
 assert.equal(career.pay,90000);assert.equal(career.debit,90000);assert.equal(career.ap,4);
 assert.equal(career.trainerPay,140000);assert.equal(career.executivePay,220000);
 assert.equal(career.capital,1500000);assert.equal(career.experience,20);assert.equal(career.running,"独立経営者");assert.equal(career.contractPay,100000);
 console.log("CAREER QA",JSON.stringify(career));
 const rows=[];
 for(const seed of [1,2,3])for(const diplomacy of [false,true]){
  const row=await page.evaluate(({seed,diplomacy})=>{
   const t=window.__stableLegacyTest;
   window.resetRuntimeSeed(seed);
   t.setState(window.buildUnderdogState("diplomat"));
   const s=t.getState();
   const initial={money:s.money,horses:s.horses.length,mares:s.mares.length,maxRival:Math.max(...s.npcFarms.map(f=>f.wealth))};
   let firstWin=null,firstG1=null,firstBuyout=null,firstNegative=null,clearYear=null,minCash=s.money,actions=0;
   for(let month=0;month<360;month++){
    const reserve=t.weeklyOperatingCost()*12;
    if(diplomacy&&s.money>reserve+40000){
     const candidates=s.npcFarms.filter(f=>!f.acquired).sort((a,b)=>a.wealth-b.wealth);
     const f=candidates.find(f=>!s.underdog.allies.includes(f.id));
     if(f){
      const type=f.relation>=15?"alliance":"mediate";
      if(window.udAction(type,f.id))actions++;
     }else if(s.influence<80&&candidates[0]&&window.udAction("intel",candidates[0].id))actions++;
    }
    const candidate=s.npcFarms.filter(f=>!f.acquired).sort((a,b)=>t.acquisitionPrice(a)-t.acquisitionPrice(b))[0];
    if(candidate&&s.influence>=80&&s.money>=t.acquisitionPrice(candidate)+reserve)t.acquireFarm(candidate.id);
    window.autoPlay(4);
    const year=Math.floor(month/12)+1;
    minCash=Math.min(minCash,s.money);
    if(firstNegative===null&&s.money<0)firstNegative=month+1;
    if(firstWin===null&&s.totalWins>0)firstWin=year;
    if(firstG1===null&&s.totalG1>0)firstG1=year;
    if(firstBuyout===null&&s.npcFarms.some(f=>f.acquired))firstBuyout=year;
    if(clearYear===null&&s.underdog.victory)clearYear=year;
   }
   return {seed,diplomacy,initial,firstWin,firstG1,firstBuyout,firstNegative,clearYear,minCash,money:s.money,g1:s.totalG1,acquired:s.npcFarms.filter(f=>f.acquired).length,allies:s.underdog.allies.length,actions,winRate:s.autoStats.races?s.autoStats.wins/s.autoStats.races:0,errors:(s.errorLogs||[]).length+(s.errorLog||[]).length};
  },{seed,diplomacy});
  assert.deepEqual(row.initial,{money:1000000,horses:1,mares:0,maxRival:10000000000});
  assert.equal(row.errors,0);
  assert.ok(Number.isFinite(row.money));
  rows.push(row);console.log("UNDERDOG SEED",JSON.stringify(row));
 }
 assert.equal(errors.length,0,errors.join("\n"));
 const summary=[false,true].map(diplomacy=>{const group=rows.filter(r=>r.diplomacy===diplomacy);return {diplomacy,n:group.length,clearRate:group.filter(r=>r.clearYear!==null).length/group.length,g1Rate:group.filter(r=>r.g1>0).length/group.length,everNegativeRate:group.filter(r=>r.firstNegative!==null).length/group.length};});
 console.log("UNDERDOG AUDIT",JSON.stringify({summary,rows},null,2));
}finally{if(browser)await browser.close();server.kill("SIGTERM");}
