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
 // Corporate factions, autonomous labor market, recruiting and staged insider politics.
 const politics=await page.evaluate(()=>{
  const t=window.__stableLegacyTest;const reset=()=>t.setState(window.buildUnderdogState("diplomat"));
  const worker=(id,role=1)=>window.udAgents().find(x=>x.farmId===id&&x.role===role);
  reset();let s=t.getState(),[f,g]=s.npcFarms,a=worker(f.id),id=a.id;
  const p=window.udPerson(a),j=window.udJob(a),initialCount=window.udAgents().length;
  p.loyalty=15;a.ambition=95;a.caution=30;window.udEconomy(f).trust=30;window.udEconomy(f).staff=35;
  const formed=window.udFactionMonth(),faction=window.udFactionInfo(f.id),sameMonth=!window.udFactionMonth(),tieCount=Object.keys(window.udPolitics().ties).length;
  const initialStrength=f.strength;
  for(let n=0;n<12;n++)t.advanceDate();
  // Only the dissatisfied employee qualifies; destinations compete by staffing and trust.
  const assets=s.npcFarms.reduce((sum,x)=>sum+x.wealth,0);
  const moved=window.udLaborMonth(),newFirm=s.npcFarms.find(x=>x.id===a.farmId),newName=a.farmId;
  const autonomous=moved&&!!newFirm&&newFirm!==f&&a.id===id&&j.moves===1;
  const laborFee=assets-s.npcFarms.reduce((sum,x)=>sum+x.wealth,0),lostStrength=f.strength===Math.max(45,initialStrength-1);
  const noRepeat=!window.udLaborMonth(),stableIdentity=window.udAgents().length===initialCount&&new Set(window.udAgents().map(x=>x.id)).size===initialCount;
  const saved=JSON.parse(JSON.stringify(s));t.setState(saved);
  const laborPersisted=window.udAgents().find(x=>x.id===id).farmId===newName&&!window.udLaborMonth();
  // Player recruiting costs money, changes actual employer and pays wages once per week.
  reset();s=t.getState();[f,g]=s.npcFarms;a=worker(f.id);id=a.id;
  const social=window.udPerson(a);social.contact=true;social.trust=50;social.loyalty=40;
  a.location="stable";window.udTravel("home");const remote=!window.udPoach(id);
  window.udTravel("stable");const money=s.money,sourceStaff=window.udEconomy(f).staff;
  const hired=window.udPoach(id),fee=money-s.money,ap=window.udLife().spent,poachRepeat=!window.udPoach(id);
  const staffLost=window.udEconomy(f).staff===sourceStaff-5;
  s.horses[0].condition=70;const beforePay=s.money,worked=window.udStaffTick(),pay=beforePay-s.money;
  const helped=s.horses[0].condition===72,paidOnce=!window.udStaffTick();
  t.advanceDate();window.udTravel("office");const released=window.udReleaseStaff(id)&&a.farmId==="@free";
  // An insider needs trust, preparation, time, funds and the original company.
  reset();s=t.getState();[f,g]=s.npcFarms;a=worker(f.id);id=a.id;a.location="office";window.udTravel("office");
  const untrusted=!window.udInside(id,"prepare"),ins=window.udPerson(a);ins.contact=true;ins.trust=65;ins.loyalty=35;
  const noPrep=!window.udInside(id,"execute"),opening=s.money,prepared=window.udInside(id,"prepare"),early=!window.udInside(id,"execute");
  t.advanceDate();const stillEarly=!window.udInside(id,"execute");t.advanceDate();
  const trustBefore=window.udEconomy(f).trust,suspicion=s.underdog.suspicion;
  const ready=window.udInsideInfo(id).ready,executed=window.udInside(id,"execute"),consumed=!window.udInsideInfo(id).valid;
  const pol=window.udPolitics(),cost=opening-s.money,attempts=pol.attempts;
  const effect=pol.success===1?window.udEconomy(f).trust===trustBefore-6&&window.udJob(a).faction==="改革派":!ins.contact&&s.underdog.suspicion===suspicion+20;
  const snap=JSON.parse(JSON.stringify(s));t.setState(snap);const insidePersisted=window.udPolitics().attempts===1&&!window.udInside(id,"execute");
  t.setState(t.defaultState());const classic=window.udPolitics()===null&&!window.udPoach(id)&&!window.udInside(id,"prepare")&&!window.udPoliticsTick();
  return {formed,faction,sameMonth,tieCount,autonomous,laborFee,lostStrength,noRepeat,stableIdentity,laborPersisted,remote,hired,fee,ap,poachRepeat,staffLost,worked,pay,helped,paidOnce,released,untrusted,noPrep,prepared,early,stillEarly,ready,executed,consumed,cost,attempts,effect,insidePersisted,classic};
 });
 assert.ok(politics.formed&&politics.faction.reform>=1&&politics.faction.support>0&&politics.sameMonth&&politics.tieCount>0);
 assert.ok(politics.autonomous&&politics.lostStrength&&politics.noRepeat&&politics.stableIdentity&&politics.laborPersisted);
 assert.equal(politics.laborFee,180000);
 assert.ok(politics.remote&&politics.hired&&politics.poachRepeat&&politics.staffLost&&politics.worked&&politics.helped&&politics.paidOnce&&politics.released);
 assert.equal(politics.fee,180000);assert.equal(politics.pay,90000);assert.equal(politics.ap,2);
 assert.ok(politics.untrusted&&politics.noPrep&&politics.prepared&&politics.early&&politics.stillEarly&&politics.ready&&politics.executed&&politics.consumed&&politics.effect&&politics.insidePersisted&&politics.classic);
 assert.equal(politics.cost,80000);assert.equal(politics.attempts,1);
 console.log("CORPORATE POLITICS QA",JSON.stringify(politics));
 // NPC careers: conserved payroll, earned promotions, founder capital and stable identity.
 const npcCareer=await page.evaluate(()=>{
  const t=window.__stableLegacyTest;t.setState(window.buildUnderdogState("diplomat"));
  let s=t.getState(),f=s.npcFarms[0],a=window.udAgents().find(a=>a.farmId===f.id&&a.role===1);
  const id=a.id,origin=f.id,initialAgents=window.udAgents().length,initialFarms=s.npcFarms.length,playerCash=s.money;
  for(const b of window.udAgents())b.ambition=35;a.ambition=95;
  const j=window.udNpcCareer(a),initialCash=f.wealth;
  const blocked=!!window.udFoundingCheck(a),paid=window.udNpcCareerMonth(),duplicate=!window.udNpcCareerMonth();
  const payroll=initialCash-f.wealth,firstSaving=j.cash,firstExperience=j.experience;
  let promoted=false,executive=false,started=false,preCapital=0,postCapital=0,sourceUnchanged=false,months=1;
  for(let i=0;i<30;i++){
   for(let k=0;k<4;k++)t.advanceDate();
   window.udNpcCareerMonth();months++;
   promoted=promoted||j.rank>=2;executive=executive||j.rank===3;
   preCapital=j.cash;const sourceCash=f.wealth;
   if(window.udStartupMonth()){started=true;postCapital=j.cash;sourceUnchanged=f.wealth===sourceCash;break;}
  }
  const firm=s.npcFarms.find(x=>x.startup),founder=window.udAgents().find(b=>b.id===id);
  const uniqueFounder=!!firm&&window.udAgents().filter(b=>b.farmId===firm.id&&b.role===0).length===1&&founder.farmId===firm.id&&founder.role===0&&firm.founderId===id;
  const firmCount=s.npcFarms.length,agentCount=window.udAgents().length;
  const uniqueIds=new Set(window.udAgents().map(b=>b.id)).size===agentCount;
  const capital=firm?.wealth,fee=preCapital-postCapital,price=firm?window.acquisitionPrice(firm):0;
  const noFundingFromPlayer=s.money===playerCash,noDuplicate=!window.udStartupMonth();
  const saved=JSON.parse(JSON.stringify(s));t.setState(saved);s=t.getState();
  const preserved=s.npcFarms.some(x=>x.startup&&x.founderId===id)&&window.udNpcCareer(window.udAgents().find(b=>b.id===id)).founded===firm.id&&window.udAgents().length===agentCount&&!window.udStartupMonth();
  // The startup participates in the market but cannot replace an original campaign target.
  const newFirm=s.npcFarms.find(x=>x.startup);newFirm.acquired=true;
  const original=s.npcFarms.filter(x=>!x.startup);original[0].acquired=true;original[1].acquired=true;s.totalG1=5;
  while(s.week!==4)t.advanceDate();window.udTick();const victoryProtected=!s.underdog.victory;
  // Full payroll is skipped when the reserve cannot be maintained.
  t.setState(window.buildUnderdogState("diplomat"));s=t.getState();f=s.npcFarms[0];a=window.udAgents().find(b=>b.farmId===f.id&&b.role===1);f.wealth=1000000;
  const brokeJob=window.udNpcCareer(a),brokeLoyalty=window.udPerson(a).loyalty;window.udNpcCareerMonth();
  const reserveProtected=f.wealth===1000000&&brokeJob.cash===0&&brokeJob.experience===0&&brokeJob.missed===1&&window.udPerson(a).loyalty===brokeLoyalty-4;
  t.setState(t.defaultState());const classic=!window.udNpcCareerMonth()&&!window.udStartupMonth();
  return {blocked,paid,duplicate,payroll,firstSaving,firstExperience,promoted,executive,started,months,uniqueFounder,firmCount,initialFarms,agentCount,initialAgents,uniqueIds,capital,fee,price,noFundingFromPlayer,sourceUnchanged,noDuplicate,preserved,victoryProtected,reserveProtected,classic,origin};
 });
 assert.ok(npcCareer.blocked&&npcCareer.paid&&npcCareer.duplicate&&npcCareer.promoted&&npcCareer.executive&&npcCareer.started&&npcCareer.uniqueFounder&&npcCareer.uniqueIds&&npcCareer.noFundingFromPlayer&&npcCareer.sourceUnchanged&&npcCareer.noDuplicate&&npcCareer.preserved&&npcCareer.victoryProtected&&npcCareer.reserveProtected&&npcCareer.classic);
 assert.equal(npcCareer.payroll,560000);assert.equal(npcCareer.firstSaving,100000);assert.equal(npcCareer.firstExperience,4);
 assert.equal(npcCareer.firmCount,npcCareer.initialFarms+1);assert.equal(npcCareer.agentCount,npcCareer.initialAgents+2);
 assert.equal(npcCareer.capital,5000000);assert.equal(npcCareer.fee,6000000);assert.ok(npcCareer.price>=8000000);
 console.log("NPC CAREER AND STARTUP QA",JSON.stringify(npcCareer));
 // Governance contests: a delayed vote, player backing, ownership conservation, and stable startup identity.
 const board=await page.evaluate(()=>{
  const t=window.__stableLegacyTest,reset=()=>t.setState(window.buildUnderdogState("diplomat"));
  const prepare=(f,trust=70,staff=65)=>{
   const members=window.udAgents().filter(a=>a.farmId===f.id),old=members.find(a=>a.role===0),workers=members.filter(a=>a.role!==0);
   for(const a of workers){const j=window.udNpcCareer(a);j.rank=2;j.experience=16;j.faction="改革派";a.ambition=75;}
   workers[0].ambition=95;window.udPolitics().factions[f.id]={tension:65};
   const e=window.udEconomy(f);e.trust=trust;e.staff=staff;return {old,next:workers[0]};
  };
  const advance=()=>{for(let i=0;i<4;i++)t.advanceDate();};
  reset();let s=t.getState(),f=s.npcFarms[0],{old,next}=prepare(f);
  const oldId=old.id,nextId=next.id,oldRole=next.role,amount=f.wealth,agentCount=window.udAgents().length;
  f.playerEquity=20;const pc=window.udCareer();pc.rank=1;pc.employer=f.id;window.udNpcCareer(old).cash=123456;window.udNpcCareer(next).cash=234567;
  const opened=window.udBoardMonth(),pending=window.udBoardInfo(f.id).pending,early=!window.udBoardMonth();
  window.udTravel("office");const noTrust=!window.udBoardSupport(f.id,"reform");window.udPerson(next).trust=40;
  window.udTravel("home");const remote=!window.udBoardSupport(f.id,"reform");window.udTravel("office");
  const opening=s.money,influence=s.influence;
  const backed=window.udBoardSupport(f.id,"reform"),cost=opening-s.money,ap=window.udLife().spent;
  const repeat=!window.udBoardSupport(f.id,"management"),score=window.udBoardInfo(f.id).score;
  const snapshot=JSON.parse(JSON.stringify(s));t.setState(snapshot);s=t.getState();f=s.npcFarms[0];
  const persisted=window.udBoardInfo(f.id).pending?.backing==="reform";
  advance();const voted=window.udBoardMonth(),result=window.udBoardInfo(f.id),again=!window.udBoardMonth();
  old=window.udAgents().find(a=>a.id===oldId);next=window.udAgents().find(a=>a.id===nextId);
  const exchanged=next.role===0&&old.role===oldRole&&window.udNpcCareer(next).rank===4&&window.udNpcCareer(old).rank===2;
  const conserved=f.wealth===amount&&f.playerEquity===20&&!f.acquired&&window.udNpcCareer(old).cash===123456&&window.udNpcCareer(next).cash===234567;
  const unique=window.udAgents().length===agentCount&&window.udAgents().filter(a=>a.farmId===f.id&&a.role===0).length===1;
  const rewarded=s.influence===influence+3&&f.relation===12,supervisor=window.udCareerInfo().employer?.id===f.id&&window.udCareerInfo().trust===40;
  reset();s=t.getState();f=s.npcFarms[0];({old,next}=prepare(f,55,65));window.udPerson(old).trust=40;
  window.udBoardMonth();window.udTravel("office");const defended=window.udBoardSupport(f.id,"management");
  advance();window.udBoardMonth();const rejected=window.udBoardInfo(f.id).lastResult?.passed===false&&old.role===0&&next.role!==0;
  // A takeover by the player cancels a pending internal contest without changing the CEO.
  reset();s=t.getState();f=s.npcFarms[0];({old,next}=prepare(f,40,40));window.udBoardMonth();f.acquired=true;advance();window.udBoardMonth();
  const cancelled=window.udBoardRecord(f.id).pending===null&&old.role===0;
  // A startup retains its historical founder, even after another executive wins the vote.
  reset();s=t.getState();f=s.npcFarms[0];let founder=window.udAgents().find(a=>a.farmId===f.id&&a.role===1);
  const cj=window.udNpcCareer(founder);Object.assign(cj,{rank:3,experience:48,service:28,cash:6000000});founder.ambition=95;
  const founded=window.udStartupMonth(),venture=s.npcFarms.find(x=>x.startup),founderId=venture?.founderId;
  if(!venture)throw Error("startup not created");
  ({old,next}=prepare(venture,40,40));const before=window.udAgents().length;
  window.udBoardMonth();advance();window.udBoardMonth();
  const startupSwap=venture.founderId===founderId&&next.role===0&&old.id===founderId&&old.role!==0&&window.udAgents().length===before&&window.udAgents().filter(a=>a.farmId===venture.id&&a.role===0).length===1;
  const startupSaved=JSON.parse(JSON.stringify(s));t.setState(startupSaved);
  const startupRestored=window.udAgents().length===before&&window.udBoardInfo(venture.id).incumbent===next.id;
  t.setState(t.defaultState());const classic=!window.udBoardMonth()&&!window.udBoardSupport(f.id,"reform");
  return {opened,pending:!!pending,early,noTrust,remote,backed,cost,ap,repeat,score,persisted,voted,passed:result.lastResult?.passed,again,exchanged,conserved,unique,rewarded,supervisor,cooldown:result.cooldown,defended,rejected,cancelled,founded,startupSwap,startupRestored,classic};
 });
 assert.ok(board.opened&&board.pending&&board.early&&board.noTrust&&board.remote&&board.backed&&board.repeat&&board.persisted&&board.voted&&board.passed&&board.again&&board.exchanged&&board.conserved&&board.unique&&board.rewarded&&board.supervisor&&board.defended&&board.rejected&&board.cancelled&&board.founded&&board.startupSwap&&board.startupRestored&&board.classic);
 assert.equal(board.cost,100000);assert.equal(board.ap,2);assert.equal(board.score,62);assert.equal(board.cooldown,24);
 console.log("BOARD GOVERNANCE QA",JSON.stringify(board));
 // Loyalty: staged rival offers, retention, insider leaks, payroll exit and saved warnings.
 const loyalty=await page.evaluate(()=>{
  const t=window.__stableLegacyTest,reset=()=>t.setState(window.buildUnderdogState("diplomat")),advance=n=>{for(let i=0;i<n;i++)t.advanceDate();};
  const hire=()=>{
   const a=window.udAgents().find(a=>a.role===1),social=window.udPerson(a);
   social.contact=true;social.trust=50;social.loyalty=40;a.location="stable";window.udTravel("stable");
   if(!window.udPoach(a.id))throw Error("hire failed");advance(8);return a;
  };
  reset();let s=t.getState(),a=hire(),id=a.id,social=window.udPerson(a);
  social.trust=10;social.loyalty=20;a.ambition=95;
  const opened=window.udLoyaltyMonth(),v=window.udLoyaltyInfo(id),pending=!!v.pending,duplicate=!window.udLoyaltyMonth();
  const before=s.money,agentCount=window.udAgents().length,savings=window.udNpcCareer(a).cash;
  const snapshot=JSON.parse(JSON.stringify(s));t.setState(snapshot);s=t.getState();a=window.udAgents().find(a=>a.id===id);
  const persisted=!!window.udLoyaltyInfo(id).pending;
  advance(4);const offer=window.udLoyaltyInfo(id).offer,firm=s.npcFarms.find(f=>f.id===offer),assets=firm.wealth;
  const resolved=window.udLoyaltyMonth(),r=window.udLoyaltyRecord(id);
  const moved=a.farmId===offer&&r.departures===1&&window.udNpcCareer(a).rank===2;
  const fee=assets-firm.wealth,paid=window.udNpcCareer(a).cash-savings,playerUnchanged=s.money===before,unique=window.udAgents().length===agentCount;
  const noRepeat=!window.udLoyaltyMonth();
  reset();s=t.getState();a=hire();id=a.id;social=window.udPerson(a);social.trust=35;social.loyalty=40;a.ambition=80;
  window.udLoyaltyMonth();const warn=!!window.udLoyaltyInfo(id).pending;window.udTravel("home");const remote=!window.udRetention(id);
  window.udTravel("office");const cash=s.money,savedCash=window.udNpcCareer(a).cash,retained=window.udRetention(id),cost=cash-s.money,bonus=window.udNpcCareer(a).cash-savedCash;
  const blockedAgain=!window.udRetention(id);advance(4);window.udLoyaltyMonth();
  const stayed=a.farmId==="@player"&&window.udLoyaltyRecord(id).retained===1&&!window.udLoyaltyInfo(id).pending;
  reset();s=t.getState();a=window.udAgents().find(a=>a.role===1);id=a.id;social=window.udPerson(a);social.contact=true;social.trust=40;a.location="office";window.udTravel("office");
  const consulted=window.udTalk(id,"consult"),f=s.npcFarms.find(f=>f.id===a.farmId),other=s.npcFarms.find(x=>x!==f);
  const sourced=s.underdog.intel[f.id]?.sourceAgent===id;s.underdog.intel[other.id]={until:9999};
  social.loyalty=80;a.caution=90;s.underdog.suspicion=40;window.udPolitics().plans[id]={farmId:f.id,ready:0,expires:9999};
  const oldRelation=f.relation;window.udLoyaltyMonth();const leakWarning=!!window.udLoyaltyInfo(id).pending;
  advance(4);window.udLoyaltyMonth();
  const leaked=!social.contact&&window.udLoyaltyRecord(id).leaks===1&&!window.udPolitics().plans[id]&&!s.underdog.intel[f.id]&&!!s.underdog.intel[other.id]&&s.underdog.suspicion===55&&f.relation===oldRelation-12;
  social.trust=50;social.loyalty=40;a.location="office";const cooldown=!window.udTalk(id,"offer");advance(12);const restoredOffer=window.udTalk(id,"offer");
  reset();s=t.getState();a=hire();id=a.id;s.money=0;const unpaid=window.udStaffTick()&&a.farmId==="@free"&&window.udLoyaltyRecord(id).last?.kind==="給与未払い"&&s.money===0;
  t.setState(t.defaultState());const classic=!window.udLoyaltyMonth()&&!window.udRetention(id);
  return {opened,pending,duplicate,persisted,resolved,moved,fee,paid,playerUnchanged,unique,noRepeat,warn,remote,retained,cost,bonus,blockedAgain,stayed,consulted,sourced,leakWarning,leaked,cooldown,restoredOffer,unpaid,classic};
 });
 assert.ok(loyalty.opened&&loyalty.pending&&loyalty.duplicate&&loyalty.persisted&&loyalty.resolved&&loyalty.moved&&loyalty.playerUnchanged&&loyalty.unique&&loyalty.noRepeat&&loyalty.warn&&loyalty.remote&&loyalty.retained&&loyalty.blockedAgain&&loyalty.stayed&&loyalty.consulted&&loyalty.sourced&&loyalty.leakWarning&&loyalty.leaked&&loyalty.cooldown&&loyalty.restoredOffer&&loyalty.unpaid&&loyalty.classic);
 assert.equal(loyalty.fee,180000);assert.equal(loyalty.paid,180000);assert.equal(loyalty.cost,120000);assert.equal(loyalty.bonus,120000);
 console.log("NPC LOYALTY QA",JSON.stringify(loyalty));
 // Insolvency: two warning months, genuine suspension, conserved rescue resources and group affiliation.
 const reorg=await page.evaluate(()=>{
  const t=window.__stableLegacyTest,reset=()=>t.setState(window.buildUnderdogState("diplomat")),advance=n=>{for(let i=0;i<n;i++)t.advanceDate();};
  reset();let s=t.getState(),[f,g]=s.npcFarms,id=f.id,playersCash=s.money;
  const count=window.udAgents().length,workerCount=window.udAgents().filter(a=>a.farmId===id&&a.role!==0).length;
  f.wealth=1000000;f.playerEquity=20;s.underdog.allies=[id];window.udChange(id,g.id,100);
  const warned=window.udReorgMonth()&&window.udReorgInfo(id).status==="watch",sameMonth=!window.udReorgMonth();
  advance(4);const failed=window.udReorgMonth()&&window.udInsolvent(f),d=window.udReorgInfo(id);
  const workforce=window.udAgents().filter(a=>a.farmId===id&&a.role!==0).length===workerCount-1&&window.udAgents().length===count;
  const noAlliance=!s.underdog.allies.includes(id),boardBlocked=window.udBoardInfo(id)===null;
  const beforeAnnual=f.wealth,beforeWins=f.g1;window.simulateNpcYear();const suspended=f.wealth===beforeAnnual&&f.g1===beforeWins&&f.seasonG1===0;
  const snapshot=JSON.parse(JSON.stringify(s));t.setState(snapshot);s=t.getState();[f,g]=s.npcFarms;
  const persisted=window.udInsolvent(f)&&window.udReorgInfo(id).failures===1&&!window.udReorgMonth();
  advance(4);const assets=g.wealth,oldCash=f.wealth;const backed=window.udReorgMonth(),v=window.udReorgInfo(id);
  const sponsored=backed&&v.parent===g.id&&v.status==="recovering"&&!window.udInsolvent(f);
  const amount=f.wealth-oldCash,debit=assets-g.wealth,ownership=f.playerEquity===20&&!f.acquired;
  const playerUnchanged=s.money===playersCash;advance(8);window.udReorgMonth();const recovered=window.udReorgInfo(id).status==="normal";
  g.acquired=true;advance(4);window.udReorgMonth();const unlinked=!window.udReorgInfo(id).parent;
  // No eligible sponsor: the firm remains suspended until funded by the player.
  reset();s=t.getState();f=s.npcFarms[0];id=f.id;f.wealth=1000000;
  for(const other of s.npcFarms.filter(x=>x!==f))other.wealth=10000000;
  window.udReorgMonth();advance(4);window.udReorgMonth();advance(4);window.udReorgMonth();
  const unresolved=window.udInsolvent(f);
  window.udTravel("office");const insufficient=!window.udPlayerRescue(id);
  s.money=10000000;window.udTravel("home");const remote=!window.udPlayerRescue(id);window.udTravel("office");
  const cash=s.money,rel=f.relation,influence=s.influence,firmCash=f.wealth;
  const rescued=window.udPlayerRescue(id),cost=cash-s.money,credit=f.wealth-firmCash,ap=window.udLife().spent;
  const noShares=!f.acquired&&f.playerEquity===0&&f.relation===rel+15&&s.influence===influence+4;
  const noRepeat=!window.udPlayerRescue(id),rescueSaved=JSON.parse(JSON.stringify(s));t.setState(rescueSaved);
  const saved=window.udReorgInfo(id).status==="recovering"&&window.udReorgInfo(id).received===4000000;
  t.setState(t.defaultState());const classic=!window.udReorgMonth()&&!window.udPlayerRescue(id);
  return {warned,sameMonth,failed,failures:d.failures,workforce,noAlliance,boardBlocked,suspended,persisted,sponsored,amount,debit,ownership,playerUnchanged,recovered,unlinked,unresolved,insufficient,remote,rescued,cost,credit,ap,noShares,noRepeat,saved,classic};
 });
 assert.ok(reorg.warned&&reorg.sameMonth&&reorg.failed&&reorg.workforce&&reorg.noAlliance&&reorg.boardBlocked&&reorg.suspended&&reorg.persisted&&reorg.sponsored&&reorg.ownership&&reorg.playerUnchanged&&reorg.recovered&&reorg.unlinked&&reorg.unresolved&&reorg.insufficient&&reorg.remote&&reorg.rescued&&reorg.noShares&&reorg.noRepeat&&reorg.saved&&reorg.classic);
 assert.equal(reorg.failures,1);assert.equal(reorg.amount,4000000);assert.equal(reorg.debit,4000000);assert.equal(reorg.cost,4000000);assert.equal(reorg.credit,4000000);assert.equal(reorg.ap,2);
 console.log("CORPORATE RESTRUCTURING QA",JSON.stringify(reorg));
 // Venture racing: genuine persistent ownership, regular and autonomous entries, and conserved cash.
 const ventureRace=await page.evaluate(()=>{
  const t=window.__stableLegacyTest;t.setState(window.buildUnderdogState("diplomat"));
  let s=t.getState(),founder=window.udAgents().find(a=>a.role===1);
  Object.assign(window.udNpcCareer(founder),{rank:3,experience:48,service:28,cash:6000000});founder.ambition=95;
  const founded=window.udStartupMonth();let f=s.npcFarms.find(x=>x.startup),id=f.id;
  const cash=f.wealth,playerCash=s.money,basePool=s.rivalPool.length;
  const purchased=window.udNpcHorseMonth(),duplicate=!window.udNpcHorseMonth(),price=cash-f.wealth;
  let h=window.udNpcHorseList(id)[0],hid=h.id;
  const owned=h.rival&&h.owner===f.name&&h.npcFarmId===id&&s.rivalPool.length===basePool+1;
  const noPlayerSubsidy=s.money===playerCash;
  const ready=horse=>{
   horse.age=2;horse.condition=85;horse.fatigue=0;horse.health=100;horse.injury=null;
   for(let i=0;i<8;i++){const delta=52-ability(horse);if(Math.abs(delta)<=1)break;for(const k of ["speed","stamina","power","guts","temper"])horse[k]=Math.max(25,Math.min(99,horse[k]+delta));}
   refreshRaces();for(const rc of currentRaces)rc.age="all";
   return window.udNpcRaceSlot(horse);
  };
  let rc=ready(h),idx=currentRaces.indexOf(rc);
  const assigned=idx>=0&&currentRaces.filter(x=>window.udNpcCanEnter(h,x)).length===1;
  if(!assigned)throw Error("managed horse has no eligible race: "+ability(h));
  const player=s.horses[0];player.age=2;player.condition=85;player.health=100;player.fatigue=0;
  const registered=setRaceRegistration(idx,player.id,true,true),program=prepareRaceProgram(idx,false),entry=program?.entries.some(e=>e.id===hid&&e.owner===f.name);
  const beforeRace=f.wealth,beforeEarnings=h.earnings;
  const raced=window.enterRace(player.id,idx,"j5",true),stats=window.udNpcHorseStats(f);
  const regular=!!raced&&h.races===1&&stats.starts===1&&stats.fees===40000&&f.wealth-beforeRace===h.earnings-beforeEarnings-40000;
  const noRepeat=!window.enterRace(player.id,idx,"j5",true);
  const saved=JSON.parse(JSON.stringify(s));t.setState(saved);s=t.getState();f=s.npcFarms.find(x=>x.id===id);h=window.udNpcHorseList(id)[0];
  const persisted=h.id===hid&&h.races===1&&window.udNpcHorseStats(f).starts===1;
  t.advanceDate();rc=ready(h);const beforeAuto=f.wealth,playerBefore=s.money,earnings=h.earnings;
  const automatic=window.udAutonomousNpcRace(),aStats=window.udNpcHorseStats(f);
  const autoResult=automatic&&aStats.starts===2&&aStats.autonomousStarts===1&&h.races===2&&f.wealth-beforeAuto===h.earnings-earnings-40000&&s.money===playerBefore;
  const autoDuplicate=!window.udAutonomousNpcRace(),history=window.udPolitics().raceHistory.length===1;
  const priorG1=f.g1;window.simulateNpcYear();const noFakeG1=f.g1===priorG1;
  window.udReorgRecord(id).status="insolvent";t.advanceDate();ready(h);
  window.udPolitics().horseMonth=-1;
  const insolventBlocked=!currentRaces.some(rc=>window.udNpcCanEnter(h,rc)),noBuy=window.udNpcHorseMonth()&&window.udNpcHorseList(id).length===1;
  window.udReorgRecord(id).status="normal";h.age=8;const year=s.year;while(s.year===year)t.advanceDate();
  const retired=!s.rivalPool.some(h=>h.id===hid)&&s.rivalPool.filter(h=>!h.npcFarmId).length===30;
  t.setState(t.defaultState());const classic=!window.udNpcHorseMonth()&&!window.udAutonomousNpcRace()&&t.getState().rivalPool.length===30;
  return {founded,purchased,duplicate,price,owned,noPlayerSubsidy,assigned,registered,entry,regular,noRepeat,persisted,autoResult,autoDuplicate,history,noFakeG1,insolventBlocked,noBuy,retired,classic};
 });
 assert.ok(ventureRace.founded&&ventureRace.purchased&&ventureRace.duplicate&&ventureRace.owned&&ventureRace.noPlayerSubsidy&&ventureRace.assigned&&ventureRace.registered&&ventureRace.entry&&ventureRace.regular&&ventureRace.noRepeat&&ventureRace.persisted&&ventureRace.autoResult&&ventureRace.autoDuplicate&&ventureRace.history&&ventureRace.noFakeG1&&ventureRace.insolventBlocked&&ventureRace.noBuy&&ventureRace.retired&&ventureRace.classic);
 assert.equal(ventureRace.price,750000);
 console.log("VENTURE HORSE RACING QA",JSON.stringify(ventureRace));
 // Capital market: conserved friendly placement, real hostile stakes, no double ownership.
 const capitalMarket=await page.evaluate(()=>{
  const t=window.__stableLegacyTest,reset=()=>t.setState(window.buildUnderdogState("diplomat")),advance=()=>{for(let i=0;i<4;i++)t.advanceDate();};
  reset();let s=t.getState(),[buyer,target,partner]=s.npcFarms;
  const setup=()=>{for(const f of s.npcFarms){f.wealth=10000000;f.debt=0;for(const g of s.npcFarms)window.udChange(f.id,g.id,-window.udRelation(f.id,g.id));}buyer.wealth=1000000000;target.wealth=5000000;};
  setup();window.udChange(buyer.id,target.id,80);
  let q=window.udCapitalQuote(buyer.id,target.id),before=buyer.wealth,treasury=target.wealth,player=s.money;
  const friendly=q?.mode==="alliance"&&window.udCapitalMonth()&&buyer.wealth===before-q.price&&target.wealth===treasury+q.price&&window.udCapitalTotal(target.id)===10&&s.money===player;
  const duplicate=!window.udCapitalMonth();advance();window.udCapitalMonth();
  const linked=window.udCapitalTotal(target.id)===20&&udGroupLinked(buyer,target);
  advance();window.udCapitalMonth();advance();const capped=!window.udCapitalMonth()&&window.udCapitalTotal(target.id)===30;
  reset();s=t.getState();[buyer,target,partner]=s.npcFarms;setup();window.udChange(buyer.id,target.id,-100);
  const id=target.id,bid=buyer.id,stake=udStake(target);stake.own=20;target.playerEquity=20;stake.partners[partner.id]=10;
  q=window.udCapitalQuote(bid,id);before=buyer.wealth;treasury=target.wealth;
  const hostile=q?.mode==="hostile"&&window.udCapitalMonth()&&buyer.wealth===before-q.price&&target.wealth===treasury;
  for(let i=0;i<5;i++){advance();window.udCapitalMonth();}
  const control=window.udCapitalController(id)===bid&&window.udCapitalTotal(id)===60&&!target.acquired&&target.playerEquity===20;
  const float=window.udCapitalFloat(target)===10&&window.udStakeQuote(id,"buy").pct===10;
  advance();const parentAssets=buyer.wealth,subAssets=target.wealth;window.udCapitalMonth();
  const distribution=window.udCapitalStakes(id)[bid].distributed>0&&buyer.wealth-parentAssets===subAssets-target.wealth;
  const noDirect=!window.acquireFarm(id),noCycle=!window.udCapitalQuote(id,bid);
  const saved=JSON.parse(JSON.stringify(s));t.setState(saved);s=t.getState();buyer=s.npcFarms.find(f=>f.id===bid);target=s.npcFarms.find(f=>f.id===id);
  const persisted=window.udCapitalController(id)===bid&&window.udCapitalBook().history.length===6&&!window.udCapitalMonth();
  s.money=100000000;s.influence=100;window.udTravel("home");
  const remote=!window.udCapitalBuyout(id,bid);window.udTravel("office");
  const quote=window.udCapitalBuyoutQuote(id,bid),cash=s.money,sellerCash=buyer.wealth;
  const bought=window.udCapitalBuyout(id,bid),balanced=s.money===cash-quote.price&&buyer.wealth===sellerCash+quote.price&&target.playerEquity===30&&window.udCapitalTotal(id)===50&&window.udCapitalFloat(target)===10;
  const freed=!window.udCapitalController(id),once=!window.udCapitalBuyout(id,bid),ap=window.udLife().spent;
  t.setState(t.defaultState());const classic=!window.udCapitalMonth()&&!window.udCapitalBuyout(id,bid);
  return {friendly,duplicate,linked,capped,hostile,control,float,distribution,noDirect,noCycle,persisted,remote,bought,balanced,freed,once,ap,classic};
 });
 assert.ok(capitalMarket.friendly&&capitalMarket.duplicate&&capitalMarket.linked&&capitalMarket.capped&&capitalMarket.hostile&&capitalMarket.control&&capitalMarket.float&&capitalMarket.distribution&&capitalMarket.noDirect&&capitalMarket.noCycle&&capitalMarket.persisted&&capitalMarket.remote&&capitalMarket.bought&&capitalMarket.balanced&&capitalMarket.freed&&capitalMarket.once&&capitalMarket.classic);
 assert.equal(capitalMarket.ap,1);
 console.log("NPC CAPITAL MARKET QA",JSON.stringify(capitalMarket));
 // Horse transfers: competitive bids, conserved cash, persistent identity and future race proceeds.
 const horseMarket=await page.evaluate(()=>{
  const t=window.__stableLegacyTest;t.setState(window.buildUnderdogState("diplomat"));
  let s=t.getState(),founder=window.udAgents().find(a=>a.role===1);
  Object.assign(window.udNpcCareer(founder),{rank:3,experience:48,service:28,cash:6000000});founder.ambition=95;
  window.udStartupMonth();let seller=s.npcFarms.find(f=>f.startup),sid=seller.id;
  window.udNpcHorseMonth();let h=window.udNpcHorseList(sid)[0],hid=h.id;
  const notPremature=!window.udHorseMarketReason(h);
  Object.assign(h,{races:6,wins:2,g1Wins:1,earnings:3000000,form:[2,1,3],age:3});
  const totalHorses=s.rivalPool.length,player=s.money,identity=JSON.stringify([h.id,h.sire,h.dam,h.races,h.wins,h.earnings,h.form,h.g1Wins]);
  seller.wealth=1000000;window.udReorgRecord(sid).status="insolvent";
  const other=s.npcFarms.filter(f=>f!==seller);
  for(const f of other){f.wealth=20000000;f.debt=0;f.reputation=75;f.strength=55;}
  other[0].wealth=1000000;window.udReorgRecord(other[1].id).status="insolvent";
  s.racePrograms={test:{turn:turnKey(),entries:[{id:hid}]}};
  const locked=!window.udHorseMarketQuote(hid);s.racePrograms={};
  const q=window.udHorseMarketQuote(hid),buyers=q?.bids||[],eligible=buyers.length>=2&&!buyers.some(x=>[other[0].id,other[1].id].includes(x.farmId));
  const bid=buyers[0],bidder=s.npcFarms.find(f=>f.id===bid.farmId),bidderId=bidder.id;
  const allCash=s.npcFarms.reduce((sum,f)=>sum+f.wealth,0),sellerCash=seller.wealth,buyerCash=bidder.wealth;
  const sold=window.udHorseMarketMonth(),once=!window.udHorseMarketMonth();
  const price=q.price,clearing=price<=bid.bid&&price>=q.reserve&&price===Math.min(bid.bid,Math.max(q.reserve,buyers[1].bid+10000));
  const balanced=seller.wealth-sellerCash===price&&buyerCash-bidder.wealth===price&&s.npcFarms.reduce((sum,f)=>sum+f.wealth,0)===allCash&&s.money===player;
  const sameHorse=s.rivalPool.length===totalHorses&&s.rivalPool.find(x=>x.id===hid)===h&&JSON.stringify([h.id,h.sire,h.dam,h.races,h.wins,h.earnings,h.form,h.g1Wins])===identity&&h.npcFarmId===bidderId&&h.owner===bidder.name&&bidder.managedRacing&&window.udNpcHorseList(sid).length===0;
  const stats=window.udNpcHorseStats(bidder).transferIn===1&&window.udNpcHorseStats(seller).transferOut===1&&window.udNpcHorseStats(seller).saleRevenue===price&&window.udNpcHorseStats(bidder).purchaseCost===price;
  const save=JSON.parse(JSON.stringify(s));t.setState(save);s=t.getState();seller=s.npcFarms.find(f=>f.id===sid);let buyer=s.npcFarms.find(f=>f.id===bidderId);h=window.udNpcHorseList(bidderId)[0];
  const persisted=h.id===hid&&window.udHorseMarket().history.length===1&&window.udHorseMarket().last.deal.buyerId===bidderId&&!window.udHorseMarketMonth();
  const noFlip=!window.udHorseMarketReason(h);
  const oldSeller=seller.wealth,oldBuyer=buyer.wealth,oldG1=buyer.g1;
  const payout=window.udRecordNpcRaceResult(h,{grade:"G1"},1,500000);
  const proceeds=payout&&buyer.wealth-oldBuyer===460000&&seller.wealth===oldSeller&&buyer.g1===oldG1+1&&!window.udRecordNpcRaceResult(h,{grade:"G1"},1,500000);
  const g1=buyer.g1;window.simulateNpcYear();const noFakeG1=buyer.g1===g1;
  // With a full stable, the buyer cannot bid on another horse.
  seller.wealth=1000000;let second=mkRival(3,65);second.npcFarmId=sid;second.owner=seller.name;s.rivalPool.push(second);
  let filler=mkRival(3,65);filler.npcFarmId=bidderId;filler.owner=buyer.name;s.rivalPool.push(filler);
  const capacity=!window.udHorseMarketQuote(second.id)?.bids.some(x=>x.farmId===bidderId);
  t.setState(t.defaultState());const classic=!window.udHorseMarketMonth()&&window.udHorseMarket()===null;
  return {notPremature,locked,eligible,sold,once,clearing,balanced,sameHorse,stats,persisted,noFlip,proceeds,noFakeG1,capacity,classic};
 });
 assert.ok(horseMarket.notPremature&&horseMarket.locked&&horseMarket.eligible&&horseMarket.sold&&horseMarket.once&&horseMarket.clearing&&horseMarket.balanced&&horseMarket.sameHorse&&horseMarket.stats&&horseMarket.persisted&&horseMarket.noFlip&&horseMarket.proceeds&&horseMarket.noFakeG1&&horseMarket.capacity&&horseMarket.classic);
 console.log("NPC HORSE TRANSFER QA",JSON.stringify(horseMarket));
 // Human generations: stable archived IDs, internal succession and funded replacements.
 const generation=await page.evaluate(()=>{
  const t=window.__stableLegacyTest;t.setState(window.buildUnderdogState("diplomat"));
  let s=t.getState(),[f,g]=s.npcFarms, fid=f.id,gid=g.id;
  let agents=window.udAgents(),boss=agents.find(a=>a.farmId===fid&&a.role===0),candidate=agents.find(a=>a.farmId===fid&&a.role===1),older=agents.find(a=>a.farmId===fid&&a.role===2),external=agents.find(a=>a.farmId===gid&&a.role===0);
  const bossId=boss.id,candidateId=candidate.id,olderId=older.id,externalId=external.id;
  const initialAge=window.udNpcAge(boss),initial=initialAge>=45&&initialAge<=58&&window.udNpcAge(candidate)>=25;
  for(const a of [boss,older,external])a.birthYear=s.year-64;
  Object.assign(window.udNpcCareer(candidate),{rank:3,experience:60,service:40,cash:1234567});window.udPerson(candidate).loyalty=80;
  f.playerEquity=20;udStake(f).own=20;window.udCapitalBook().targets[fid]={[gid]:{pct:30,spent:1000000,mode:"alliance"}};
  const founder=f.founderId,horseCount=window.udNpcHorseList(fid).length;
  window.udPolitics().plans[olderId]={farmId:fid,expires:100000};
  s.underdog.intel[fid]={sourceAgent:olderId,until:100000};
  window.udLoyaltyRecord(olderId).pending={kind:"contact",ready:100000};
  window.udBoardRecord(fid).pending={incumbent:bossId,candidate:candidateId,ready:100000};
  s.month=12;s.week=4;const previous=s.year,oldCount=agents.length;
  t.advanceDate();
  const book=window.udGenerationBook(),active=window.udAgents(),archive=window.udWorld().agents;
  const annual=s.year===previous+1&&book.year===s.year&&book.retirements===3&&book.successions===2&&!window.udGenerationYear();
  const retired=[bossId,olderId,externalId].every(id=>archive.some(a=>a.id===id&&a.retired&&window.udNpcAge(a)===65)&&!active.some(a=>a.id===id));
  const successor=active.find(a=>a.id===candidateId),internal=successor?.role===0&&successor.farmId===fid&&window.udNpcCareer(successor).rank===4&&window.udNpcCareer(successor).cash===1234567&&f.lastSuccession.to===candidateId;
  const newBoss=active.find(a=>a.farmId===gid&&a.role===0),outside=newBoss&&newBoss.id!==externalId&&g.lastSuccession.method==="外部後継者";
  const clean=!window.udPolitics().plans[olderId]&&!s.underdog.intel[fid]&&!window.udLoyaltyRecord(olderId).pending&&!window.udBoardRecord(fid).pending&&!udTalk(olderId,"meet");
  const equity=f.playerEquity===20&&window.udCapitalTotal(fid)===30&&f.founderId===founder&&window.udNpcHorseList(fid).length===horseCount;
  f.wealth=10000000;const cash=f.wealth,player=s.money;
  const recruits=window.udGenerationRecruitMonth(),sameMonth=!window.udGenerationRecruitMonth();
  const hired=window.udAgents().filter(a=>a.farmId===fid&&a.role!==0),funded=recruits&&hired.length===2&&cash-f.wealth===300000&&s.money===player&&hired.every(a=>a.generation===2&&window.udNpcAge(a)<35);
  const unique=new Set(window.udWorld().agents.map(a=>a.id)).size===window.udWorld().agents.length&&window.udAgents().length===oldCount;
  const snapshot=JSON.parse(JSON.stringify(s));t.setState(snapshot);s=t.getState();f=s.npcFarms.find(x=>x.id===fid);
  const saved=window.udGenerationBook().successions===2&&window.udWorld().agents.find(a=>a.id===bossId).retired&&f.lastSuccession.to===candidateId&&!window.udGenerationYear()&&!window.udGenerationRecruitMonth();
  t.setState(t.defaultState());const classic=!window.udGenerationYear()&&!window.udGenerationRecruitMonth()&&window.udGenerationBook()===null;
  return {initial,annual,retired,internal,outside,clean,equity,funded,sameMonth,unique,saved,classic};
 });
 assert.ok(generation.initial&&generation.annual&&generation.retired&&generation.internal&&generation.outside&&generation.clean&&generation.equity&&generation.funded&&generation.sameMonth&&generation.unique&&generation.saved&&generation.classic,JSON.stringify(generation));
 console.log("NPC GENERATIONAL SUCCESSION QA",JSON.stringify(generation));
 const multiGeneration=await page.evaluate(()=>{
  const t=window.__stableLegacyTest;t.setState(window.buildUnderdogState("diplomat"));
  const s=t.getState();
  for(let i=0;i<80;i++){
   s.month=12;s.week=4;t.advanceDate();
   // Isolate succession from insolvency: fund each employer's recruitment reserve.
   for(const f of s.npcFarms)f.wealth=Math.max(f.wealth,10000000);
   window.udGenerationRecruitMonth();
   const active=window.udAgents(),all=window.udWorld().agents;
   if(active.some(a=>window.udNpcAge(a)>=65)||s.npcFarms.some(f=>active.filter(a=>a.farmId===f.id&&a.role===0).length!==1)||new Set(all.map(a=>a.id)).size!==all.length)return false;
  }
  const g=window.udGenerationBook();return g.retirements>=20&&g.successions>=5&&g.recruits>=20&&window.udAgents().length===s.npcFarms.length*3;
 });
 assert.ok(multiGeneration);

 // Macro economy: cyclic markets, real operating cashflows and one-time counterparty failures.
 const macroEconomy=await page.evaluate(()=>{
  const t=window.__stableLegacyTest,reset=()=>t.setState(window.buildUnderdogState("diplomat")),advance=()=>{for(let i=0;i<4;i++)t.advanceDate();};
  reset();let s=t.getState(),[f,g]=s.npcFarms;
  for(const a of s.npcFarms){a.wealth=20000000;a.debt=0;}
  let m=window.udMacro();const basePrize=raceCard("G1",1600,"芝",10000000).prize;
  window.resetRuntimeSeed(777);const baseHorse=makeMarketHorse().startPrice,baseCash=f.wealth,player=s.money;
  m.originMonth=Math.floor(strategyWeekIndex()/4)-12;
  const boom=window.udMacroMonth()&&m.phase==="好景気"&&m.demand>100&&m.horse>100&&m.prize>100&&m.credit>100&&f.wealth>baseCash;
  const duplicate=!window.udMacroMonth();
  const boomPrize=raceCard("G1",1600,"芝",10000000).prize;
  window.resetRuntimeSeed(777);const boomHorse=makeMarketHorse().startPrice;
  const marketUp=boomPrize>basePrize&&boomHorse>baseHorse&&basePrize===10000000&&s.money===player;
  const boomReserve=window.udMacroReserve(8000000),boomRate=window.udMacroLoanRate(.08),boomCash=f.wealth;
  advance();m.originMonth=Math.floor(strategyWeekIndex()/4)-36;
  const recession=window.udMacroMonth()&&m.phase==="不況"&&m.demand<100&&m.credit<85&&f.wealth<boomCash;
  const downPrize=raceCard("G1",1600,"芝",10000000).prize;
  window.resetRuntimeSeed(777);const downHorse=makeMarketHorse().startPrice;
  const marketDown=downPrize<basePrize&&downHorse<baseHorse&&window.udMacroReserve(8000000)>boomReserve&&window.udMacroLoanRate(.08)>boomRate;
  s.money=100000000;s.influence=100;f.debt=18000000;
  const creditDenied=!window.offerNpcLoan(f.id,1000000);f.debt=0;
  const loan=window.offerNpcLoan(f.id,1000000),creditLoan=loan&&loan.rate>.08&&loan.principal===1000000;
  // A bankrupt partner pushes a weak but solvent company over the threshold.
  reset();s=t.getState();[f,g]=s.npcFarms;for(const a of s.npcFarms){a.wealth=20000000;a.debt=0;}
  f.wealth=100000;g.wealth=2150000;window.udChange(f.id,g.id,100);
  const fr=window.udReorgRecord(f.id);fr.status="insolvent";fr.failures=1;fr.review=strategyWeekIndex()+1000;
  m=window.udMacro();m.originMonth=Math.floor(strategyWeekIndex()/4)-36;
  window.udMacroMonth();const entry=m.last.entries.find(x=>x.farmId===g.id),shock=entry?.contagion===120000&&g.wealth<2000000&&m.last.contagion>=120000;
  window.udReorgMonth();const warned=window.udReorgInfo(g.id).status==="watch";
  advance();window.udMacroMonth();const noDouble=m.last.entries.find(x=>x.farmId===g.id)?.contagion===0;window.udReorgMonth();
  const cascade=window.udInsolvent(g);
  const save=JSON.parse(JSON.stringify(s));t.setState(save);s=t.getState();m=window.udMacro();
  const persisted=m.history.length===2&&m.exposures[g.id+"|"+f.id]===1&&!window.udMacroMonth();
  // Default conversion cannot exceed the unallocated share float.
  reset();s=t.getState();[f,g]=s.npcFarms;const h=udStake(f);h.own=20;f.playerEquity=20;h.partners[g.id]=30;
  window.udCapitalBook().targets[f.id]={[s.npcFarms[2].id]:{pct:45,spent:1000000,mode:"hostile"}};
  f.wealth=1000000;f.debt=5000000;
  const d={farmId:f.id,principal:5000000,rate:.08,due:strategyWeekIndex(),status:"active"};s.strategy.loans.push(d);
  strategyTick();const equity=d.equity===5&&d.unconvertedPrincipal>0&&f.playerEquity===25&&window.udCapitalFloat(f)===0;
  const d2={farmId:f.id,principal:2000000,rate:.08,due:strategyWeekIndex(),status:"active"};f.debt=2000000;s.strategy.loans.push(d2);strategyTick();
  const noFloat=d2.status==="lost"&&d2.equity===0&&f.playerEquity===25;
  t.setState(t.defaultState());const classic=window.udMacro()===null&&!window.udMacroMonth()&&raceCard("G1",1600,"芝",10000000).prize===10000000;
  return {boom,duplicate,marketUp,recession,marketDown,creditDenied,creditLoan,shock,warned,noDouble,cascade,persisted,equity,noFloat,classic};
 });
 assert.ok(macroEconomy.boom&&macroEconomy.duplicate&&macroEconomy.marketUp&&macroEconomy.recession&&macroEconomy.marketDown&&macroEconomy.creditDenied&&macroEconomy.creditLoan&&macroEconomy.shock&&macroEconomy.warned&&macroEconomy.noDouble&&macroEconomy.cascade&&macroEconomy.persisted&&macroEconomy.equity&&macroEconomy.noFloat&&macroEconomy.classic,JSON.stringify(macroEconomy));
 console.log("MACRO ECONOMY QA",JSON.stringify(macroEconomy));
 const longCycle=await page.evaluate(()=>{
  const t=window.__stableLegacyTest;t.setState(window.buildUnderdogState("diplomat"));
  const s=t.getState(),phases=new Set();let min=Infinity,max=0;
  for(let i=0;i<96;i++){
   // Isolate the cycle from bankruptcy feedback, which is tested above.
   for(const f of s.npcFarms){f.wealth=Math.max(f.wealth,15000000);f.debt=0;}
   window.udMacroMonth();const m=window.udMacro();phases.add(m.phase);min=Math.min(min,m.demand);max=Math.max(max,m.demand);
   if(m.credit<60||m.credit>120||m.prize<85||m.prize>110||m.horse<70||m.horse>120)return false;
   for(let j=0;j<4;j++)t.advanceDate();
  }
  return {phases:phases.size,min,max,history:window.udMacro().history.length};
 });
 assert.ok(longCycle.phases===4&&longCycle.min<=85&&longCycle.max>=112&&longCycle.history===60);
 console.log("96 MONTH MACRO QA",JSON.stringify(longCycle));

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
   return {seed,diplomacy,initial,startups:s.npcFarms.filter(f=>f.startup).length,npcPromotions:window.udAgents().reduce((sum,a)=>sum+window.udNpcCareer(a).promotions,0),boardVotes:Object.values(window.udPolitics().boards||{}).reduce((sum,b)=>sum+b.votes,0),boardChanges:Object.values(window.udPolitics().boards||{}).reduce((sum,b)=>sum+b.changes,0),insolvencies:Object.values(window.udPolitics().reorg||{}).reduce((sum,b)=>sum+b.failures,0),rescues:Object.values(window.udPolitics().reorg||{}).reduce((sum,b)=>sum+b.rescues,0),groupValid:s.npcFarms.every(f=>{const p=window.udReorgInfo(f.id).parent;return !p||(p!==f.id&&s.npcFarms.some(b=>b.id===p)&&!window.udReorgInfo(p).parent)}),uniqueManagers:s.npcFarms.every(f=>window.udAgents().filter(a=>a.farmId===f.id&&a.role===0).length===1),firstWin,firstG1,firstBuyout,firstNegative,clearYear,minCash,money:s.money,g1:s.totalG1,acquired:s.npcFarms.filter(f=>f.acquired).length,allies:s.underdog.allies.length,actions,winRate:s.autoStats.races?s.autoStats.wins/s.autoStats.races:0,errors:(s.errorLogs||[]).length+(s.errorLog||[]).length};
  },{seed,diplomacy});
  assert.deepEqual(row.initial,{money:1000000,horses:1,mares:0,maxRival:10000000000});
  assert.equal(row.errors,0);
  assert.ok(Number.isFinite(row.money));assert.ok(row.startups<=3&&row.npcPromotions>=0);assert.ok(row.boardVotes>=row.boardChanges&&row.uniqueManagers&&row.groupValid&&row.insolvencies>=row.rescues);
  rows.push(row);console.log("UNDERDOG SEED",JSON.stringify(row));
 }
 assert.equal(errors.length,0,errors.join("\n"));
 const summary=[false,true].map(diplomacy=>{const group=rows.filter(r=>r.diplomacy===diplomacy);return {diplomacy,n:group.length,clearRate:group.filter(r=>r.clearYear!==null).length/group.length,g1Rate:group.filter(r=>r.g1>0).length/group.length,everNegativeRate:group.filter(r=>r.firstNegative!==null).length/group.length};});
 console.log("UNDERDOG AUDIT",JSON.stringify({summary,rows},null,2));
}finally{if(browser)await browser.close();server.kill("SIGTERM");}

