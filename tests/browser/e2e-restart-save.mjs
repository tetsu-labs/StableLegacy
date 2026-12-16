import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {mkdtemp,rm} from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {chromium} from "playwright";

const PORT=4173,URL="http://127.0.0.1:"+PORT+"/index.html";
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const server=spawn(process.execPath,["scripts/qa-server.mjs",".",String(PORT)],{stdio:["ignore","pipe","pipe"]});
let serverLog="";
server.stdout.on("data",d=>serverLog+=d.toString());server.stderr.on("data",d=>serverLog+=d.toString());
for(let i=0;i<50&&!serverLog.includes("QA server");i++)await sleep(100);
if(!serverLog.includes("QA server"))throw new Error("QA server failed: "+serverLog);

const errors=[];
async function openPersistent(dir){
 const ctx=await chromium.launchPersistentContext(dir,{headless:true});
 const page=ctx.pages()[0]||await ctx.newPage();
 page.on("pageerror",e=>errors.push(String(e)));
 await page.goto(URL,{waitUntil:"load"});
 await page.waitForFunction(()=>!!window.__stableLegacyTest);
 return{ctx,page};
}
const profile=await mkdtemp(path.join(os.tmpdir(),"stable-legacy-e2e-"));
try{
 // 1) new game + UI navigation + mode switch
 let {ctx,page}=await openPersistent(profile);
 await page.click('[data-action="startNewGameFromTitle"]');
 await page.waitForFunction(()=>document.getElementById("titleScreen")?.classList.contains("hidden-title"));
 for(const tab of ["home","stable","race","breed","market","strategy","casino","record","finance","tools"]){
   await page.evaluate(t=>window.showTab(t),tab);
   const hidden=await page.$eval("#tab-"+tab,e=>e.classList.contains("hidden"));
   assert.equal(hidden,false,"tab should be visible: "+tab);
 }
 await page.evaluate(()=>window.setUiMode("advanced"));
 assert.equal(await page.evaluate(()=>window.__stableLegacyTest.getState().uiMode),"advanced");

 // 2) save known state, close browser process
 await page.evaluate(()=>{
   const s=window.__stableLegacyTest.getState();
   s.money=12345678;s.year=7;s.month=4;s.week=2;s.fame=33;
   window.saveGame();
 });
 const savedBefore=await page.evaluate(()=>JSON.parse(localStorage.getItem("stableLegacySave")));
 assert.equal(savedBefore.money,12345678);
 await ctx.close();

 // 3) persistent browser profile restart, continue and verify
 ({ctx,page}=await openPersistent(profile));
 await page.click('[data-action="continueFromTitle"]');
 const restored=await page.evaluate(()=>({money:window.__stableLegacyTest.getState().money,year:window.__stableLegacyTest.getState().year,mode:window.__stableLegacyTest.getState().uiMode}));
 assert.deepEqual(restored,{money:12345678,year:7,mode:"advanced"});

 // 4) corrupt primary save, keep valid backup, verify recovery path
 await page.evaluate(()=>{
   const good=localStorage.getItem("stableLegacySave");
   localStorage.setItem("stableLegacySaveBackup",good);
   localStorage.setItem("stableLegacySave","{broken-json");
 });
 await page.reload({waitUntil:"load"});
 await page.waitForFunction(()=>!!window.__stableLegacyTest);
 await page.evaluate(()=>window.loadGame());
 const recovered=await page.evaluate(()=>({money:window.__stableLegacyTest.getState().money,year:window.__stableLegacyTest.getState().year}));
 assert.deepEqual(recovered,{money:12345678,year:7});

 // 5) autosave on week advance
 const beforeWeek=await page.evaluate(()=>window.__stableLegacyTest.getState().week);
 await page.evaluate(()=>window.nextWeek());
 const autosaved=await page.evaluate(()=>JSON.parse(localStorage.getItem("stableLegacySave")));
 assert.notEqual(autosaved.week,beforeWeek);

 // 6) showcase mode must not overwrite normal save
 const normalSaveBeforeDemo=await page.evaluate(()=>localStorage.getItem("stableLegacySave"));
 await page.evaluate(()=>window.startDemoMode());
 const demoState=await page.evaluate(()=>({
   demo:window.__stableLegacyTest.getState().demoMode===true,
   year:window.__stableLegacyTest.getState().year,
   horses:window.__stableLegacyTest.getState().horses.map(h=>h.name),
   playerLines:(window.__stableLegacyTest.getState().playerBloodlines||[]).length
 }));
 assert.equal(demoState.demo,true);
 assert.equal(demoState.year,18);
 assert.equal(demoState.horses.includes("LEGACY NOVA"),true);
 assert.equal(demoState.playerLines>0,true);
 await page.evaluate(()=>window.saveGame());
 const normalSaveAfterDemo=await page.evaluate(()=>localStorage.getItem("stableLegacySave"));
 assert.equal(normalSaveAfterDemo,normalSaveBeforeDemo,"showcase must not overwrite normal save");
 await page.evaluate(()=>window.exitDemoMode());
 await page.click('[data-action="continueFromTitle"]');
 const restoredAfterDemo=await page.evaluate(()=>{const s=window.__stableLegacyTest.getState();return {money:s.money,year:s.year,month:s.month,week:s.week,uiMode:s.uiMode};});
 const expectedAfterDemo=JSON.parse(normalSaveBeforeDemo);
 assert.deepEqual(restoredAfterDemo,{money:expectedAfterDemo.money,year:expectedAfterDemo.year,month:expectedAfterDemo.month,week:expectedAfterDemo.week,uiMode:expectedAfterDemo.uiMode},"continuing after showcase must restore the latest normal save, including weekly costs");

 // 7) browser smoke for critical new systems
 const smoke=await page.evaluate(()=>({
   bloodlines:typeof window.worldBloodlineRows==="function",
   simulator:typeof window.breedingSimulation==="function",
   rotation:typeof window.rotationPlan==="function",
   chronicle:typeof window.chronicleTimelineHtml==="function",
   uiMode:typeof window.setUiMode==="function"
 }));
 assert.deepEqual(smoke,{bloodlines:true,simulator:true,rotation:true,chronicle:true,uiMode:true});
 // 8) NPC budgets and financial conservation (isolated in-memory fixtures)
 const financeChecks=await page.evaluate(()=>{
   const s=window.__stableLegacyTest.getState();
   const base={strength:65,reputation:40,wealth:0,debt:0};
   const cases=[{...base},{...base,wealth:8000000,debt:6000000},{...base,wealth:12000000},{...base,wealth:30000000,strength:80},{...base,wealth:1000000000,strength:85}];
   const plans=cases.map(n=>window.npcBudgetPlan(n));
   const budgetOk=plans.every((p,i)=>Number.isFinite(p.investment)&&p.investment>=0&&p.investment<=6000000&&p.operating+p.investment<=cases[i].wealth);
   const original=structuredClone(s);
   try{
     const farm={id:"qa-farm",name:"QA Farm",wealth:10000000,debt:5000000,reputation:40,strength:65,relation:0,g1:0,acquired:false,playerEquity:0};
     s.npcFarms=[farm];s.strategy.loans=[{farmId:farm.id,principal:5000000,rate:.08,due:0,status:"active"}];s.strategy.acquisitions=[];
     const before=s.money+farm.wealth;
     window.strategyTick();
     const repaymentOk=farm.debt===0&&s.strategy.loans[0].status==="repaid"&&s.money+farm.wealth===before;
     farm.acquired=true;farm.wealth=1000000;s.strategy.acquisitions=[{farmId:farm.id}];
     const noCash=s.money;window.strategyTick();
     const reserveOk=s.money===noCash&&farm.wealth===1000000;
     farm.wealth=1010000;const total=s.money+farm.wealth;window.strategyTick();
     const dividendOk=farm.wealth===1000000&&s.money+farm.wealth===total;
     farm.acquired=false;farm.wealth=1000000;farm.debt=5000000;s.strategy.acquisitions=[];s.strategy.loans=[{farmId:farm.id,principal:5000000,rate:.08,due:0,status:"active"}];
     const beforeDefault=s.money;window.strategyTick();
     const defaultOk=farm.debt===0&&s.strategy.loans[0].status==="equity"&&farm.playerEquity>0&&s.money===beforeDefault;
     farm.wealth=12000000;window.simulateNpcYear();
     const account=farm.managementHistory.at(-1);
     const annualOk=account.opening+account.revenue-account.operating-account.investment===account.closing&&account.closing===farm.wealth;
     return {budgetOk,repaymentOk,reserveOk,dividendOk,defaultOk,annualOk};
   }finally{for(const k of Object.keys(s))delete s[k];Object.assign(s,original);}
 });
 assert.deepEqual(financeChecks,{budgetOk:true,repaymentOk:true,reserveOk:true,dividendOk:true,defaultOk:true,annualOk:true});
 console.log("NPC finance PASS: budgets/repayment/reserve/dividend/default/annual accounts");
 // 9) Legacy NPC save migration: missing fields, stale debt and corrupt history.
 const migration=await page.evaluate(()=>{
   const fixture=structuredClone(window.__stableLegacyTest.getState());
   fixture.npcFarms=[null,{id:"legacy-qa",name:"Legacy QA",wealth:-1,strength:200,debt:9000000,acquired:false,managementHistory:[null,{opening:1}]}];
   fixture.strategy.loans=[{farmId:"legacy-qa",principal:5000000,status:"repaid"},{farmId:"legacy-qa",principal:2000000,status:"active"}];
   const migrated=window.migrate(fixture);
   const farm=migrated.npcFarms[0];
   return {count:migrated.npcFarms.length,wealth:farm.wealth,strength:farm.strength,debt:farm.debt,history:farm.managementHistory.length,distress:farm.distress};
 });
 assert.deepEqual(migration,{count:1,wealth:0,strength:95,debt:2000000,history:0,distress:true});
 console.log("Legacy NPC migration PASS");
 // 10) Ending unlocks are persistent, unique and do not stop the game.
 const endings=await page.evaluate(()=>{
   const s=window.__stableLegacyTest.getState(), original=structuredClone(s);
   try{
     s.campaign={clear:false,clearYear:null,deadlineNotice:false,endings:[]};
     s.year=10;s.totalG1=30;s.money=300000000;s.fame=100;
     s.horses[0].homebred=true;s.horses[0].g1Wins=1;
     s.playerBloodlines=[{level:4}];
     s.npcFarms.forEach(f=>f.acquired=true);
     window.checkCampaignProgress(false);
     window.checkCampaignProgress(false);
     const migrated=window.migrate(JSON.parse(JSON.stringify(s)));
     return {clear:s.campaign.clear,ids:s.campaign.endings.map(e=>e.id).sort(),persisted:migrated.campaign.endings.length};
   }finally{for(const k of Object.keys(s))delete s[k];Object.assign(s,original);}
 });
 assert.deepEqual(endings,{clear:true,ids:["bloodline","empire","good","normal","true"],persisted:5});
 console.log("Multiple endings PASS");
 // A homebred milestone survives retirement/archive pruning and a year-30 deadline.
 const milestone=await page.evaluate(()=>{
   const s=window.__stableLegacyTest.getState(),original=structuredClone(s);
   try{
     s.campaign={clear:false,clearYear:null,deadlineNotice:false,endings:[]};
     s.year=30;s.month=12;s.week=4;s.totalG1=4;s.money=30000000;s.fame=100;
     s.horses=[{homebred:true,g1Wins:1}];s.mares=[];s.stallions=[];s.hallOfFame=[];
     window.checkCampaignProgress(false);
     s.horses=[];s.totalG1=5;
     const result=window.checkCampaignProgress(false);
     const migrated=window.migrate(structuredClone(s));
     return {result,clearYear:s.campaign.clearYear,homebred:migrated.campaign.homebredG1};
   }finally{for(const k of Object.keys(s))delete s[k];Object.assign(s,original);}
 });
 assert.deepEqual(milestone,{result:"clear",clearYear:30,homebred:true});
 console.log("Persistent homebred milestone PASS");



 await ctx.close();

 assert.equal(errors.length,0,"browser page errors: "+errors.join("\n"));
 console.log("E2E PASS: navigation/save/restart/recovery/autosave/showcase/new systems");
}finally{
 server.kill("SIGTERM");
 await rm(profile,{recursive:true,force:true});
}
