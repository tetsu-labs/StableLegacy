import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";

const root=path.resolve(process.argv[2]||".");
const port=Number(process.env.PORT||process.argv[3]||4173);
const types={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".mjs":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".svg":"image/svg+xml",".json":"application/json; charset=utf-8",".txt":"text/plain; charset=utf-8"};
const server=http.createServer((req,res)=>{
  try{
    const raw=decodeURIComponent((req.url||"/").split("?")[0]);
    const rel=raw==="/"?"index.html":raw.replace(/^\/+/, "");
    const file=path.resolve(root,rel);
    if(!file.startsWith(root)){res.writeHead(403);res.end("Forbidden");return}
    const stat=fs.statSync(file);
    const target=stat.isDirectory()?path.join(file,"index.html"):file;
    res.writeHead(200,{"content-type":types[path.extname(target)]||"application/octet-stream","cache-control":"no-store"});
    fs.createReadStream(target).pipe(res);
  }catch(e){res.writeHead(404);res.end("Not Found")}
});
server.listen(port,"127.0.0.1",()=>console.log("QA server http://127.0.0.1:"+port));
process.on("SIGTERM",()=>server.close(()=>process.exit(0)));
