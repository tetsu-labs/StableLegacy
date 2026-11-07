import fs from "node:fs";
import path from "node:path";
const js=fs.readdirSync("js").filter(x=>x.endsWith(".js")).sort().map(x=>fs.readFileSync(path.join("js",x),"utf8")).join("");
const css=fs.readdirSync("css").filter(x=>x.endsWith(".css")).sort().map(x=>fs.readFileSync(path.join("css",x),"utf8")).join("");
fs.writeFileSync("stable-legacy.bundle.js",js);
fs.writeFileSync("style.css",css);
console.log(`Built bundle: ${js.length} JS chars, ${css.length} CSS chars`);
