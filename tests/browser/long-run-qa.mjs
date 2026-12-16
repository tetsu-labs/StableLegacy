import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {chromium} from "playwright";

const PORT=4174,URL="http://127.0.0.1:"+PORT+"/index.html";
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const server=spawn(process.execPath,["scripts/qa-server.mjs",".",String(PORT)],{stdio:["ignore","pipe","pipe"]});
let log="";
server.stdout.on("data",d=>log+=d.toString());server.stderr.on("data",d=>log+=d.toString());
for(let i=0;i<50&&!log.includes("QA server");i++)await sleep(100);
if(!log.includes("QA server"))throw new Error("QA server failed: "+log);

const browser=await chromium.launch({headless:true});
const page=await browser.newPage();
const pageErrors=[];
page.on("pageerror",e=>pageErrors.push(String(e)));
try{
 await page.goto(URL,{waitUntil:"load"});
 await page.waitForFunction(()=>!!window.__stableLegacyTest);
 await page.click('[data-action="startNewGameFromTitle"]');

 const audit30=await page.evaluate(()=>window.runBalanceAudit(30));
 assert.equal(audit30.years,30);
 assert.equal(Number.isFinite(audit30.endingMoney),true);
 assert.equal(Number.isFinite(audit30.winRate),true);
 assert.equal(audit30.rivals,30);
 assert.equal(audit30.errors,0);

 const long100=await page.evaluate(()=>{
   const t=window.__stableLegacyTest;
   const prior=t.getState();
   const fresh=t.defaultState();
   t.setState(fresh);
   window.autoPlay(4800);
   const s=t.getState();
   return{
     year:s.year,month:s.month,week:s.week,money:s.money,
     horses:s.horses.length,mares:s.mares.length,rivals:s.rivalPool.length,
     totalWins:s.totalWins,totalG1:s.totalG1,
     bloodlineHistory:(s.bloodlineHistory||[]).length,
     chronicle:(s.chronicle||[]).length,
     dynastyGeneration:s.dynasty?.generation||1,
     errors:(s.errorLogs||[]).length+(s.errorLog||[]).length
   };
 });
 assert.equal(long100.year>=100,true,"100-year simulation should reach year 100");
 assert.equal(Number.isFinite(long100.money),true);
 assert.equal(long100.horses>=0,true);
 assert.equal(long100.mares>=0,true);
 assert.equal(long100.rivals,30);
 assert.equal(long100.errors,0);
 assert.equal(long100.bloodlineHistory>0,true);
 assert.equal(long100.chronicle>0,true);
 assert.equal(long100.dynastyGeneration>=1,true);

 // Seeded strategy audit: independent fresh campaigns, no save modification.
 const campaigns=await page.evaluate(()=>{
   const t=window.__stableLegacyTest,prior=t.getState(),rows=[];
   try{
     for(let seed=1;seed<=5;seed++){
       window.resetRuntimeSeed(seed);
       t.setState(t.defaultState());
       window.refreshRaces();
       let firstWin=null,firstG1=null,firstGraded=null,peakAbility=0,peakPotential=0,openHorses=0,homebredG1=false;
       for(let year=1;year<=30;year++){
         window.autoPlay(48);
         const s=t.getState();
         if(firstWin===null&&s.totalWins>0)firstWin=year;
         if(firstG1===null&&s.totalG1>0)firstG1=year;
         const horses=[...s.horses,...s.mares,...s.stallions,...(s.hallOfFame||[])];
         if(firstGraded===null&&horses.some(h=>(h.gradeWins||0)>0||(h.g1Wins||0)>0))firstGraded=year;
         peakAbility=Math.max(peakAbility,...s.horses.map(h=>window.ability(h)));
         peakPotential=Math.max(peakPotential,...s.horses.map(h=>window.trainingPotential(h)));
         openHorses=Math.max(openHorses,s.horses.filter(h=>(h.wins||0)>=4).length);
         homebredG1=homebredG1||horses.some(h=>h.homebred&&(h.g1Wins||0)>0);

       }
       const s=t.getState();
       rows.push({seed,firstWin,firstG1,firstGraded,peakAbility,peakPotential,openHorses,homebredG1,clear:!!s.campaign?.clear,money:s.money,winRate:s.autoStats.races?s.autoStats.wins/s.autoStats.races:0,g1:s.totalG1,horses:s.horses.length,errors:(s.errorLogs||[]).length});
     }
     return rows;
   }finally{t.setState(prior);window.refreshRaces();}
 });
 assert.equal(campaigns.length,5);
 assert.ok(campaigns.every(x=>Number.isFinite(x.money)&&x.errors===0),"seeded audit runtime errors");
 console.log("SEEDED CAMPAIGN AUDIT",JSON.stringify({campaigns,clearRate:campaigns.filter(x=>x.clear).length/5,g1Rate:campaigns.filter(x=>x.g1>0).length/5,insolvencyRate:campaigns.filter(x=>x.money<0).length/5},null,2));
 assert.equal(pageErrors.length,0,"browser page errors: "+pageErrors.join("\n"));
 console.log("LONG-RUN PASS",JSON.stringify({audit30,long100},null,2));
}finally{
 await browser.close();
 server.kill("SIGTERM");
}
