/* hotfix27: player bloodline establishment & promotion */
const PLAYER_LINE_LEVELS=[
 {level:1,name:"自家系統",share:0,births:0,wins:0,g1:0,earnings:0,reward:{fame:2,influence:1,prestige:1}},
 {level:2,name:"有力系統",share:2,births:10,wins:5,g1:1,earnings:20000000,reward:{fame:8,influence:2,prestige:2}},
 {level:3,name:"世界系統",share:7,births:25,wins:15,g1:3,earnings:100000000,reward:{fame:18,influence:4,prestige:4}},
 {level:4,name:"LEGACY LINE",share:15,births:50,wins:35,g1:8,earnings:300000000,reward:{fame:35,influence:8,prestige:8}}
];
function playerBloodlineEnsure(){
 S.playerBloodlines=Array.isArray(S.playerBloodlines)?S.playerBloodlines:[];
 for(const l of S.playerBloodlines){
   l.id=l.id||("pline-"+stringHash((l.name||"line")+"|"+(l.founderId||"")));
   l.level=clamp(Number(l.level)||1,1,4);
   l.name=l.name||"PLAYER LINE";
   l.founderName=l.founderName||"-";
   l.founderId=l.founderId||null;
   l.createdYear=Math.max(1,Number(l.createdYear)||S.year||1);
   l.promotions=Array.isArray(l.promotions)?l.promotions:[];
   l.active=l.active!==false;
 }
 return S.playerBloodlines;
}
function playerBloodlineByName(name){return playerBloodlineEnsure().find(l=>l.name===name)||null}
function canFoundPlayerBloodline(h){
 if(!h||h.sex!=="牡"||!h.homebred)return false;
 if(playerBloodlineEnsure().some(l=>l.founderId===h.id))return false;
 return (h.g1Wins||0)>=1||(h.gradeWins||0)>=3||(h.earnings||0)>=30000000;
}
function uniquePlayerLineName(h){
 const base=((h.name||"LEGACY").replace(/[^\p{L}\p{N}]+/gu," ").trim().slice(0,18)||"LEGACY")+" LINE";
 let name=base,n=2;
 const used=new Set([...Object.keys(S.bloodlineStats||{}),...playerBloodlineEnsure().map(x=>x.name)]);
 while(used.has(name)){name=base+" "+n;n++}
 return name;
}
function foundPlayerBloodline(h,{silent=false}={}){
 if(!canFoundPlayerBloodline(h))return null;
 const oldLine=h.sireLine||"Unknown",name=uniquePlayerLineName(h);
 const line={id:"pline-"+stringHash(h.id+"|"+name),name,founderId:h.id,founderName:h.name,rootLine:oldLine,level:1,createdYear:S.year,promotions:[{year:S.year,level:1,name:"自家系統"}],active:true};
 playerBloodlineEnsure().push(line);
 h.rootSireLine=oldLine;h.sireLine=name;h.playerLineFounder=true;
 lineageEnsure(name);
 const reward=PLAYER_LINE_LEVELS[0].reward;
 S.fame=(S.fame||0)+reward.fame;gainInfluence(reward.influence,"自家系統創設");
 if(S.dynasty){dynastyEnsure().prestige+=reward.prestige}
 log(h.name+"を祖とする自家系統「"+name+"」を創設。");
 if(!silent)showGameMoment("race","自家系統を創設","<b>"+name+"</b>","始祖 "+h.name+" / 母体 "+oldLine);
 return line;
}
function playerLineStats(line){
 const row=worldBloodlineRows().find(x=>x.line===line.name);
 const st=(S.bloodlineStats||{})[line.name]||{};
 return{share:Number(row?.share)||0,births:Number(st.births)||0,wins:Number(st.wins)||0,g1:Number(st.g1)||0,earnings:Number(st.earnings)||0,best:st.best||"-",bestG1:Number(st.bestG1)||0,owned:Number(row?.owned)||0,activeWorld:Number(row?.activeWorld)||0};
}
function playerLineRequirement(level){
 return PLAYER_LINE_LEVELS.find(x=>x.level===level)||PLAYER_LINE_LEVELS[PLAYER_LINE_LEVELS.length-1];
}
function playerLineMeets(stats,req){
 return stats.share>=req.share&&stats.births>=req.births&&stats.wins>=req.wins&&stats.g1>=req.g1&&stats.earnings>=req.earnings;
}
function playerLineProgress(line){
 const stats=playerLineStats(line),next=playerLineRequirement(Math.min(4,line.level+1));
 if(line.level>=4)return{stats,next:null,percent:100,items:[]};
 const items=[
  {key:"share",label:"世界シェア",value:stats.share,target:next.share,display:stats.share.toFixed(2)+"% / "+next.share+"%"},
  {key:"births",label:"産駒",value:stats.births,target:next.births,display:stats.births+" / "+next.births+"頭"},
  {key:"wins",label:"勝利",value:stats.wins,target:next.wins,display:stats.wins+" / "+next.wins+"勝"},
  {key:"g1",label:"G1",value:stats.g1,target:next.g1,display:stats.g1+" / "+next.g1+"勝"},
  {key:"earnings",label:"賞金",value:stats.earnings,target:next.earnings,display:yen(stats.earnings)+" / "+yen(next.earnings)}
 ];
 const parts=items.map(x=>x.target<=0?1:clamp(x.value/x.target,0,1));
 return{stats,next,items,percent:Math.round(parts.reduce((a,b)=>a+b,0)/parts.length*100)};
}
function promotePlayerBloodlines({silent=false}={}){
 const promoted=[];
 for(const line of playerBloodlineEnsure()){
   let changed=false;
   while(line.level<4){
     const req=playerLineRequirement(line.level+1),stats=playerLineStats(line);
     if(!playerLineMeets(stats,req))break;
     line.level++;
     line.promotions.push({year:S.year,level:line.level,name:req.name});
     S.fame=(S.fame||0)+req.reward.fame;gainInfluence(req.reward.influence,line.name+" "+req.name+"昇格");
     if(S.dynasty)dynastyEnsure().prestige+=req.reward.prestige;
     log("自家系統「"+line.name+"」が "+req.name+" へ昇格。世界シェア "+stats.share.toFixed(2)+"%。");
     promoted.push({line:{...line},level:req.name,stats});changed=true;
   }
   if(changed&&!silent){
     const p=promoted[promoted.length-1];
     showGameMoment("race","血統系統昇格","<b>"+p.line.name+"</b> → "+p.level,"世界シェア "+p.stats.share.toFixed(2)+"% / G1 "+p.stats.g1+"勝");
     playSfx("win");
   }
 }
 return promoted;
}
function playerLineLevelBonus(lineName){
 const l=playerBloodlineByName(lineName);if(!l)return{consistency:0,bigRace:0,health:0};
 if(l.level===2)return{consistency:1,bigRace:0,health:0};
 if(l.level===3)return{consistency:1,bigRace:1,health:0};
 if(l.level>=4)return{consistency:2,bigRace:1,health:1};
 return{consistency:0,bigRace:0,health:0};
}
function playerBloodlineHtml(){
 const lines=playerBloodlineEnsure();
 if(!lines.length)return '<section class="player-lines card"><div class="eyebrow">PLAYER BLOODLINE</div><h2>自家系統</h2><div class="muted">自家生産の牡馬がG1勝利・重賞3勝・賞金3,000万円のいずれかを達成して種牡馬入りすると、その馬を始祖とする自家系統を創設できます。</div></section>';
 return '<section class="player-lines card"><div class="top"><div><div class="eyebrow">PLAYER BLOODLINE</div><h2>自家系統の確立・昇格</h2></div><span class="tag">'+lines.length+'系統</span></div><div class="player-line-grid">'+lines.map(line=>{const p=playerLineProgress(line),lv=playerLineRequirement(line.level);return '<div class="player-line-card lv'+line.level+'"><div class="player-line-head"><div><b>'+line.name+'</b><small>始祖 '+line.founderName+' / '+line.createdYear+'年創設 / 母体 '+line.rootLine+'</small></div><span>'+lv.name+'</span></div><div class="player-line-share"><strong>'+p.stats.share.toFixed(2)+'%</strong><small>世界支配率</small></div>'+(p.next?'<div class="player-line-next"><div class="top"><b>次：'+p.next.name+'</b><span>'+p.percent+'%</span></div><div class="bar"><i style="width:'+p.percent+'%"></i></div>'+p.items.map(x=>'<div class="pline-req '+(x.value>=x.target?'done':'')+'"><span>'+(x.value>=x.target?'✓ ':'')+x.label+'</span><b>'+x.display+'</b></div>').join("")+'</div>':'<div class="legacy-line-seal">LEGACY LINE<br><small>世界級の自家血統を確立</small></div>')+'<div class="small player-line-stats">産駒 '+p.stats.births+' / '+p.stats.wins+'勝 / G1 '+p.stats.g1+' / 賞金 '+yen(p.stats.earnings)+(p.stats.best!=="-"?' / 代表馬 '+p.stats.best:'')+'</div><div class="small">系統ボーナス：'+(line.level>=4?'安定+2・大舞台+1・健康+1':line.level===3?'安定+1・大舞台+1':line.level===2?'安定+1':'なし')+'</div></div>'}).join("")+'</div></section>';
}
const __hotfix26DefaultState=defaultState;
defaultState=function(){const s=__hotfix26DefaultState();s.playerBloodlines=[];return s};
const __hotfix26Migrate=migrate;
migrate=function(s){const out=__hotfix26Migrate(s);out.playerBloodlines=Array.isArray(out.playerBloodlines)?out.playerBloodlines:[];return out};
const __hotfix26StudHorse=studHorse;
studHorse=function(id){
 const h=(S.horses||[]).find(x=>x.id===id);
 const eligible=canFoundPlayerBloodline(h);
 __hotfix26StudHorse(id);
 if(eligible&&h){foundPlayerBloodline(h);promotePlayerBloodlines({silent:true});renderAll()}
};
const __hotfix26Breed=breed;
breed=function(mareId,stallionId,quiet=false){
 const st=(S.stallions||[]).find(x=>x.id===stallionId),before=(S.foalQueue||[]).length,ok=__hotfix26Breed(mareId,stallionId,quiet);
 if(ok&&st&&S.foalQueue.length>before){
   const f=S.foalQueue[S.foalQueue.length-1]?.horse,bonus=playerLineLevelBonus(st.sireLine);
   if(f&&playerBloodlineByName(st.sireLine)){
     f.playerBloodline=st.sireLine;f.homebred=true;
     f.consistency=clamp((f.consistency||50)+bonus.consistency,20,99);
     f.bigRace=clamp((f.bigRace||50)+bonus.bigRace,20,99);
     f.health=clamp((f.health||100)+bonus.health,20,100);
     storyEvent(f,"自家系統 "+st.sireLine+" の系統ボーナスを継承");
   }
 }
 return ok;
};
const __hotfix26LineageBirth=lineageBirth;
lineageBirth=function(h){__hotfix26LineageBirth(h);promotePlayerBloodlines({silent:true})};
const __hotfix26LineageResult=lineageResult;
lineageResult=function(h,earned=0,win=false,g1=false){__hotfix26LineageResult(h,earned,win,g1);if(playerBloodlineByName(h?.sireLine))promotePlayerBloodlines({silent:false})};
const __hotfix26CaptureBloodlineSnapshot=captureBloodlineSnapshot;
captureBloodlineSnapshot=function(year=S.year){const row=__hotfix26CaptureBloodlineSnapshot(year);promotePlayerBloodlines({silent:false});return row};
window.foundPlayerBloodline=foundPlayerBloodline;
window.promotePlayerBloodlines=promotePlayerBloodlines;
window.playerBloodlineHtml=playerBloodlineHtml;
window.playerLineProgress=playerLineProgress;
