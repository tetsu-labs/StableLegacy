/* hotfix25: breeding simulator */
function breedingSimQuantile(values,q){const a=[...values].sort((x,y)=>x-y);if(!a.length)return 0;const p=(a.length-1)*q,lo=Math.floor(p),hi=Math.ceil(p);return +(a[lo]+(a[hi]-a[lo])*(p-lo)).toFixed(1)}
function breedingSimulation(m,st,samples=240){
 if(!m||!st)return null;
 const pv=breedingPreview(m,st),boost=mergeBoosts(pv.sireTrait.boost,pv.bms.boost,pv.outcross.boost);
 const seed=stringHash(String(m.id||m.name)+"|"+String(st.id||st.name)+"|"+String(S.year||1));
 const rng=createRng(seed),stats=["speed","stamina","power","guts","temper","turf","dirt","startSkill","burst","wet","hill","bigRace","consistency"];
 const rows=[];
 const mid=k=>((m.genes?.[k]??m[k]??50)+(st.genes?.[k]??st[k]??50))/2;
 for(let i=0;i<samples;i++){
   const f={};
   for(const k of stats)f[k]=clamp(Math.round(mid(k)+rng.int(-10,10)+pv.nick*.35-pv.inbreed*.2+(boost[k]||0)),20,99);
   f.health=clamp(100+(boost.health||0)-(pv.inbreed>6&&rng.next()<.22?rng.int(8,25):0),60,100);
   f.distanceMin=clamp(Math.round((m.distanceMin+st.distanceMin)/200)*100+rng.int(-200,200),1000,2400);
   f.distanceMax=clamp(Math.round((m.distanceMax+st.distanceMax)/200)*100+rng.int(-200,200),1800,3600);
   const raw=(f.speed*1.45+f.stamina+f.power*.8+f.guts*.55+f.temper*.25)/4.05;
   const raceIndex=raw+(f.burst-50)*.08+(f.bigRace-50)*.06+(Math.max(f.turf,f.dirt)-60)*.035+(f.consistency-50)*.025;
   rows.push({...f,raw,raceIndex});
 }
 const range=k=>({lo:Math.round(breedingSimQuantile(rows.map(x=>x[k]),.10)),mid:Math.round(breedingSimQuantile(rows.map(x=>x[k]),.50)),hi:Math.round(breedingSimQuantile(rows.map(x=>x[k]),.90))});
 const ability=range("raw"),g1Prob=+(rows.filter(x=>x.raceIndex>=80).length/rows.length*100).toFixed(1);
 const riskPct=clamp(Math.round(10+pv.inbreed*2.8-(pv.outcross.active?6:0)-(boost.health||0)*1.5),4,45);
 const riskLabel=riskPct<=10?"低":riskPct<=20?"標準":riskPct<=30?"注意":"高";
 const distMin=Math.round(breedingSimQuantile(rows.map(x=>x.distanceMin),.25)/100)*100;
 const distMax=Math.round(breedingSimQuantile(rows.map(x=>x.distanceMax),.75)/100)*100;
 const surfaceTurf=Math.round(breedingSimQuantile(rows.map(x=>x.turf),.5)),surfaceDirt=Math.round(breedingSimQuantile(rows.map(x=>x.dirt),.5));
 const surface=surfaceTurf-surfaceDirt>=8?"芝寄り":surfaceDirt-surfaceTurf>=8?"ダート寄り":"芝・ダート兼用";
 const confidence=Math.min(99,Math.round(74+samples/24));
 return{samples,pv,boost,stats:{speed:range("speed"),stamina:range("stamina"),power:range("power"),guts:range("guts"),burst:range("burst"),bigRace:range("bigRace"),consistency:range("consistency")},ability,g1Prob,riskPct,riskLabel,distMin,distMax,surface,confidence};
}
function breedingRangeHtml(label,x){return '<div class="sim-stat"><span>'+label+'</span><b>'+x.lo+'–'+x.hi+'</b><small>中央値 '+x.mid+'</small><div class="sim-range"><i style="left:'+clamp(x.lo,0,100)+'%;width:'+clamp(x.hi-x.lo,1,100)+'%"></i><em style="left:'+clamp(x.mid,0,100)+'%"></em></div></div>'}
function breedingSimulatorHtml(m,st){
 const s=breedingSimulation(m,st);if(!s)return "";
 const p=s.pv;
 return '<section class="breeding-simulator"><div class="sim-head"><div><div class="eyebrow">BREEDING SIMULATOR</div><h3>仮想産駒 '+s.samples+'頭シミュレーション</h3><div class="small">実際の産駒生成式と同系統の遺伝計算。表示レンジは10–90パーセンタイル。</div></div><div class="sim-grade"><b>'+((s.g1Prob>=35)?"S":(s.g1Prob>=20)?"A":(s.g1Prob>=10)?"B":"C")+'</b><small>G1級 '+s.g1Prob+'%</small></div></div>'+
 '<div class="sim-kpis"><div><small>総合能力</small><b>'+s.ability.lo+'–'+s.ability.hi+'</b><span>中央値 '+s.ability.mid+'</span></div><div><small>距離予測</small><b>'+s.distMin+'–'+s.distMax+'m</b><span>'+s.surface+'</span></div><div><small>故障リスク推定</small><b class="'+(s.riskPct>=30?"bad":s.riskPct<=10?"good":"")+'">'+s.riskLabel+'</b><span>'+s.riskPct+'%</span></div><div><small>予測信頼度</small><b>'+s.confidence+'%</b><span>固定シード '+s.samples+'試行</span></div></div>'+
 '<div class="sim-stat-grid">'+breedingRangeHtml("SP",s.stats.speed)+breedingRangeHtml("ST",s.stats.stamina)+breedingRangeHtml("PW",s.stats.power)+breedingRangeHtml("根性",s.stats.guts)+breedingRangeHtml("瞬発",s.stats.burst)+breedingRangeHtml("大舞台",s.stats.bigRace)+'</div>'+
 '<div class="sim-factors"><div class="'+(p.nick?"good":"")+'"><span>ニックス</span><b>'+(p.nick?"+"+p.nick:"なし")+'</b></div><div class="'+(p.outcross.active?"good":"")+'"><span>アウトブリード</span><b>'+(p.outcross.active?"+4":"なし")+'</b></div><div class="'+(p.inbreed>=6?"bad":"")+'"><span>インブリード</span><b>'+p.inbreed.toFixed(1)+'</b></div><div><span>父系特性</span><b>'+p.sireTrait.label+'</b></div><div><span>母父効果</span><b>'+p.bms.label+'</b></div></div>'+
 '<details class="sim-details"><summary>計算根拠</summary><div class="small">主要能力は親の遺伝値の中間を基準に、個体差±10、ニックス、父系特性、母父効果、アウトブリード、インブリード補正を適用。G1級確率は総合能力・瞬発力・大舞台・適性・安定性から算出した競走指数80以上の割合。</div></details></section>';
}
const __hotfix24RenderBreed=renderBreed;
renderBreed=function(){
 const el=document.getElementById("tab-breed");if(!el)return;
 const mares=S.mares||[],sts=S.stallions||[];
 if(!breedSelectedMare&&mares[0])breedSelectedMare=mares[0].id;if(!breedSelectedStallion&&sts[0])breedSelectedStallion=sts[0].id;
 const m=mares.find(x=>x.id===breedSelectedMare)||mares[0],st=sts.find(x=>x.id===breedSelectedStallion)||sts[0],pv=(m&&st)?breedingPreview(m,st):null;
 el.innerHTML='<div class="breed-workspace"><div class="breed-col"><div class="card"><h2>繁殖牝馬</h2><div class="small">'+mares.length+'頭 / 繁殖牝馬枠 '+occupiedBroodmareStalls()+'/'+broodmareCapacity()+'</div><div class="breed-list">'+(mares.map(x=>'<div class="breed-row '+(m&&x.id===m.id?'active':'')+'" onclick="selectBreedMare(\''+x.id+'\')"><div><b>'+x.name+'</b><div class="small">'+x.age+'歳 / 能力'+ability(x)+' / 父 '+x.sire+'</div></div><div class="accent">'+yen(mareMarketValue(x))+'</div></div>').join('')||'<span class="muted">繁殖牝馬なし</span>')+'</div></div><div class="card"><h2>繁殖牝馬市場</h2><div class="small">競走馬とは別枠 / 最大 '+broodmareCapacity()+'頭</div><div class="market-grid">'+(S.mareMarket||[]).slice(0,4).map(x=>{const full=!hasBroodmareSpace(1),poor=S.money<x.price;return '<div class="market-card"><b>'+x.name+'</b><div class="small">'+x.age+'歳 / 能力'+ability(x)+'</div><div class="accent">'+yen(x.price)+'</div><button '+(full||poor?'disabled':'')+' onclick="buyBroodmareFromMarket(\''+x.id+'\')">'+(full?'繁殖牝馬枠満員':poor?'資金不足':'購入')+'</button></div>'}).join('')+'</div></div></div>'+
 '<div class="breed-col"><div class="card"><h2>種牡馬</h2><div class="breed-list">'+sts.map(x=>'<div class="breed-row '+(st&&x.id===st.id?'active':'')+'" onclick="selectBreedStallion(\''+x.id+'\')"><div><b>'+x.name+'</b><div class="small">能力'+ability(x)+' / '+(x.sireLine||x.sire)+'</div></div><div class="accent">'+yen(x.fee)+'</div></div>').join('')+'</div></div><div class="card"><h2>血統プレビュー</h2><div class="pedigree-board">'+(m?pedigreePreview(m):'')+'</div></div></div>'+
 '<div class="breed-col"><div class="card"><h2>配合評価</h2>'+(m&&st?'<div class="breed-pair"><div class="breed-horse"><div class="breed-avatar">♞</div><b>'+m.name+'</b><div class="small">繁殖牝馬</div></div><div class="kpi">×</div><div class="breed-horse"><div class="breed-avatar">♞</div><b>'+st.name+'</b><div class="small">種牡馬</div></div></div><div class="breed-score">'+(pv.score>=90?'SS':pv.score>=82?'S':pv.score>=74?'A':pv.score>=65?'B':'C')+' <span class="small">'+pv.score+'/100</span></div>'+breedingSimulatorHtml(m,st)+'<button class="primary" style="width:100%;margin-top:12px" onclick="breed(\''+m.id+'\',\''+st.id+'\')">この配合を実行</button>':'<span class="muted">牝馬と種牡馬を選択してください。</span>')+'</div><div class="card"><h2>受胎中</h2>'+(S.foalQueue.length?S.foalQueue.map(f=>'<div class="item"><b>'+f.horse.dam+' × '+f.horse.sire+'</b><div class="small">あと'+f.due+'年 / '+(f.horse.inheritanceNotes?.join('・')||'')+'</div></div>').join(''):'<span class="muted">受胎中なし</span>')+'</div></div></div>';
};
window.breedingSimulation=breedingSimulation;
window.breedingSimulatorHtml=breedingSimulatorHtml;
