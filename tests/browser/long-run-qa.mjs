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

 assert.equal(pageErrors.length,0,"browser page errors: "+pageErrors.join("\n"));
 console.log("LONG-RUN PASS",JSON.stringify({audit30,long100},null,2));
}finally{
 await browser.close();
 server.kill("SIGTERM");
}
