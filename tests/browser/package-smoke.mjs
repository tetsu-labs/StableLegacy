import assert from "node:assert/strict";
import path from "node:path";
import {pathToFileURL} from "node:url";
import {chromium} from "playwright";
const browser=await chromium.launch({headless:true});
try{
 const context=await browser.newContext({offline:true});
 const page=await context.newPage();
 const errors=[];
 page.on("pageerror",e=>errors.push(String(e)));
 await page.goto(pathToFileURL(path.resolve(process.argv[2],"index.html")).href);
 await page.waitForFunction(()=>!!window.__stableLegacyTest);
 await page.click('[data-action="startNewGameFromTitle"]');
 await page.waitForFunction(()=>document.getElementById("titleScreen")?.classList.contains("hidden-title"));
 const before=await page.evaluate(()=>window.__stableLegacyTest.getState().week);
 await page.evaluate(()=>window.nextWeek());
 assert.notEqual(await page.evaluate(()=>window.__stableLegacyTest.getState().week),before);
 assert.deepEqual(errors,[]);
 console.log("OFFLINE PACKAGE PASS");
}finally{await browser.close();}
