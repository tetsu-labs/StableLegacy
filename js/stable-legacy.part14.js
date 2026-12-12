/* hotfix26: world bloodline share */
function bloodlineDominanceScore(line,st){
 const births=Math.max(0,Number(st?.births)||0),wins=Math.max(0,Number(st?.wins)||0),g1=Math.max(0,Number(st?.g1)||0),earnings=Math.max(0,Number(st?.earnings)||0);
 const active=[...(S.horses||[]),...(S.mares||[]),...(S.rivalPool||[])].filter(h=>(h.sireLine||"Unknown")===line).length;
 return births*1+wins*4+g1*22+(earnings/1000000)*.45+active*.65;
}
function worldBloodlineRows(){
 const stats=S.bloodlineStats||{},lines=new Set([...Object.keys(stats),...BLOOD]);
 [...(S.horses||[]),...(S.mares||[]),...(S.rivalPool||[]),...(S.stallions||[])].forEach(h=>lines.add(h.sireLine||"Unknown"));
 const rows=[...lines].map(line=>{
   const st=stats[line]||{births:0,wins:0,g1:0,earnings:0,best:"-",bestG1:0};
   const score=bloodlineDominanceScore(line,st);
   const owned=[...(S.horses||[]),...(S.mares||[]),...(S.stallions||[])].filter(h=>(h.sireLine||"Unknown")===line).length;
   const activeWorld=[...(S.horses||[]),...(S.mares||[]),...(S.rivalPool||[])].filter(h=>(h.sireLine||"Unknown")===line).length;
   return{line,score,births:st.births||0,wins:st.wins||0,g1:st.g1||0,earnings:st.earnings||0,best:st.best||"-",bestG1:st.bestG1||0,owned,activeWorld};
 }).filter(x=>x.score>0||x.activeWorld>0);
 const total=rows.reduce((s,x)=>s+x.score,0)||1;
 rows.forEach(x=>x.share=+(x.score/total*100).toFixed(2));
 rows.sort((a,b)=>b.share-a.share||b.g1-a.g1||b.earnings-a.earnings);
 return rows;
}
function bloodlineRankTier(share){
 if(share>=25)return{label:"覇権",cls:"empire"};
 if(share>=15)return{label:"大系統",cls:"major"};
 if(share>=7)return{label:"有力",cls:"rising"};
 if(share>=2)return{label:"存続",cls:"stable"};
 return{label:"希少",cls:"rare"};
}
function captureBloodlineSnapshot(year=S.year){
 S.bloodlineHistory=Array.isArray(S.bloodlineHistory)?S.bloodlineHistory:[];
 const rows=worldBloodlineRows().slice(0,12).map(x=>({line:x.line,share:x.share,g1:x.g1,wins:x.wins,births:x.births,earnings:x.earnings}));
 const row={year,rows};
 const idx=S.bloodlineHistory.findIndex(x=>x.year===year);
 if(idx>=0)S.bloodlineHistory[idx]=row;else S.bloodlineHistory.unshift(row);
 S.bloodlineHistory=S.bloodlineHistory.sort((a,b)=>b.year-a.year).slice(0,100);
 return row;
}
function bloodlineTrend(line){
 const hist=(S.bloodlineHistory||[]).slice().sort((a,b)=>a.year-b.year);
 const pts=hist.map(y=>({year:y.year,share:Number(y.rows?.find(r=>r.line===line)?.share)||0}));
 if(pts.length<2)return{delta:0,label:"—"};
 const delta=+(pts[pts.length-1].share-pts[Math.max(0,pts.length-4)].share).toFixed(2);
 return{delta,label:delta>0.2?"上昇":delta<-.2?"低下":"横ばい"};
}
function bloodlineSparkline(line){
 const hist=(S.bloodlineHistory||[]).slice(0,10).reverse();
 const vals=hist.map(y=>Number(y.rows?.find(r=>r.line===line)?.share)||0);
 if(!vals.length)return '<span class="blood-spark empty">記録待ち</span>';
 const max=Math.max(1,...vals);
 return '<span class="blood-spark">'+vals.map(v=>'<i style="height:'+Math.max(8,v/max*100)+'%"></i>').join("")+'</span>';
}
function bloodlineWorldHtml(){
 const rows=worldBloodlineRows(),top=rows[0],ownedLeader=rows.filter(x=>x.owned>0).sort((a,b)=>b.share-a.share)[0],hist=S.bloodlineHistory||[];
 return '<section class="blood-world card"><div class="blood-world-head"><div><div class="eyebrow">WORLD BLOODLINE POWER</div><h2>世界血統支配率</h2><div class="small">出生・勝利・G1・賞金・現役頭数から算出した支配指数を全系統で100%に正規化。</div></div><div class="blood-world-kpis"><div><small>世界首位</small><b>'+(top?.line||"-")+'</b><span>'+(top?.share||0).toFixed(1)+'%</span></div><div><small>自牧場の最大系統</small><b>'+(ownedLeader?.line||"-")+'</b><span>'+(ownedLeader?.share||0).toFixed(1)+'%</span></div><div><small>記録年数</small><b>'+hist.length+'</b><span>最大100年</span></div></div></div>'+
 '<div class="blood-share-bar">'+rows.slice(0,8).map((x,i)=>'<i class="seg s'+(i%6)+'" style="width:'+Math.max(.35,x.share)+'%" title="'+x.line+' '+x.share+'%"></i>').join("")+'</div>'+
 '<div class="blood-table">'+rows.slice(0,12).map((x,i)=>{const tier=bloodlineRankTier(x.share),tr=bloodlineTrend(x.line);return '<div class="blood-row '+tier.cls+'"><div class="blood-rank">'+(i+1)+'</div><div class="blood-name"><b>'+x.line+'</b><small>'+tier.label+(x.owned?' / 自牧場 '+x.owned+'頭':'')+'</small></div><div class="blood-meter"><i style="width:'+clamp(x.share*2.8,1,100)+'%"></i></div><div class="blood-share">'+x.share.toFixed(2)+'%</div><div class="blood-trend '+(tr.delta>0?"good":tr.delta<0?"bad":"")+'">'+(tr.delta>0?"▲":tr.delta<0?"▼":"→")+' '+tr.label+'</div><div class="blood-stats"><span>出生 '+x.births+'</span><span>勝 '+x.wins+'</span><span>G1 '+x.g1+'</span><span>'+yen(x.earnings)+'</span></div>'+bloodlineSparkline(x.line)+'</div>'}).join("")+'</div>'+
 '<div class="blood-legend small"><span>覇権 ≥25%</span><span>大系統 ≥15%</span><span>有力 ≥7%</span><span>存続 ≥2%</span><span>希少 &lt;2%</span></div></section>';
}
function bloodlineHistoryHtml(){
 const hist=(S.bloodlineHistory||[]).slice(0,12);
 if(!hist.length)return '<div class="card"><h2>血統勢力史</h2><div class="muted">年末になると世界血統支配率のスナップショットを保存します。</div></div>';
 const lines=[...new Set(hist.flatMap(y=>(y.rows||[]).slice(0,5).map(r=>r.line)))].slice(0,6);
 return '<div class="card"><h2>血統勢力推移</h2><div class="small">直近'+hist.length+'年。各年の上位系統シェア。</div><div class="blood-history-grid">'+lines.map(line=>'<div class="blood-history-line"><div class="top"><b>'+line+'</b><span>'+((hist[0].rows||[]).find(r=>r.line===line)?.share||0).toFixed(1)+'%</span></div><div class="blood-history-bars">'+hist.slice().reverse().map(y=>{const v=Number((y.rows||[]).find(r=>r.line===line)?.share)||0;return '<i style="height:'+Math.max(3,clamp(v*3,0,100))+'%" title="'+y.year+'年 '+v+'%"></i>'}).join("")+'</div></div>').join("")+'</div></div>';
}
const __hotfix25DefaultState=defaultState;
defaultState=function(){const s=__hotfix25DefaultState();s.bloodlineHistory=[];return s};
const __hotfix25Migrate=migrate;
migrate=function(s){const out=__hotfix25Migrate(s);out.bloodlineHistory=Array.isArray(out.bloodlineHistory)?out.bloodlineHistory:[];return out};
const __hotfix25CloseSeason=closeSeason;
closeSeason=function(year){__hotfix25CloseSeason(year);captureBloodlineSnapshot(year)};
const __hotfix25Breed=breed;
breed=function(mareId,stallionId,quiet=false){const before=(S.foalQueue||[]).length,ok=__hotfix25Breed(mareId,stallionId,quiet);if(ok&&S.foalQueue.length>before){const f=S.foalQueue[S.foalQueue.length-1]?.horse;if(f)f.homebred=true}return ok};
window.worldBloodlineRows=worldBloodlineRows;
window.captureBloodlineSnapshot=captureBloodlineSnapshot;
window.bloodlineWorldHtml=bloodlineWorldHtml;
window.bloodlineHistoryHtml=bloodlineHistoryHtml;
