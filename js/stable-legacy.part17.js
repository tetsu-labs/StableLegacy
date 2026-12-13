/* hotfix29: integrated horse & dynasty chronicle */
function chronicleEnsure(){
 S.chronicle=Array.isArray(S.chronicle)?S.chronicle:[];
 S.chronicleSeq=Number(S.chronicleSeq)||0;
 return S.chronicle;
}
function chronicleOwnerSnapshot(){
 const d=typeof dynastyEnsure==="function"?dynastyEnsure():null;
 return d?{generation:d.generation,name:d.familyName+d.owner.name,trait:d.owner.trait,prestige:d.prestige}:null;
}
function addChronicleEvent(type,title,detail="",opts={}){
 const list=chronicleEnsure(),row={
  id:"chron-"+(++S.chronicleSeq),
  year:Number(opts.year||S.year)||1,month:Number(opts.month||S.month)||1,week:Number(opts.week||S.week)||1,
  type,title,detail,horseId:opts.horseId||null,horse:opts.horse||null,line:opts.line||null,
  generation:opts.generation||chronicleOwnerSnapshot()?.generation||null,
  owner:opts.owner||chronicleOwnerSnapshot()?.name||null,
  importance:clamp(Number(opts.importance)||1,1,5),meta:opts.meta||{}
 };
 list.unshift(row);S.chronicle=list.slice(0,1200);return row;
}
function chronicleHas(type,key){
 return chronicleEnsure().some(x=>x.type===type&&(x.meta?.key===key||x.id===key));
}
function significantHorseStory(text){
 return /デビュー|初勝利|G1|引退|誕生|種牡馬|繁殖牝馬|Legacy Trait|系統|年度代表|三冠|無敗|名繁殖|名種牡馬/.test(String(text||""));
}
function horseChronicleEvents(h){
 return chronicleEnsure().filter(x=>x.horseId===h?.id||(!x.horseId&&x.horse===h?.name)).sort((a,b)=>a.year-b.year||a.month-b.month||a.week-b.week);
}
function chronicleTypeLabel(t){
 return {horse:"名馬",race:"競走",breeding:"繁殖",bloodline:"血統",dynasty:"一族",season:"年度",legacy:"Legacy",business:"経営"}[t]||t;
}
function chronicleIcon(t){return{horse:"♞",race:"旗",breeding:"仔",bloodline:"血",dynasty:"家",season:"年",legacy:"★",business:"営"}[t]||"•"}
function chronicleRebuildFromExisting(){
 chronicleEnsure();
 if(S.chronicle.length)return S.chronicle;
 for(const h of [...(S.horses||[]),...(S.mares||[]),...(S.stallions||[]),...(S.hallOfFame||[])]){
   for(const text of (h.story||[]).slice().reverse())if(significantHorseStory(text))addChronicleEvent("horse",h.name,text,{horseId:h.id,horse:h.name,importance:/G1|三冠|系統|Legacy/.test(text)?4:2});
 }
 for(const x of (S.seasonHistory||[]).slice().reverse())addChronicleEvent("season",x.year+"年 年度代表 "+x.champion,"Leading Sire: "+(x.leadingSire||"-"),{year:x.year,month:12,week:4,importance:3,horse:x.champion});
 const d=typeof dynastyEnsure==="function"?dynastyEnsure():null;
 if(d)for(const x of (d.history||[]).slice().reverse())addChronicleEvent("dynasty","第"+x.generation+"代 "+d.familyName+x.name+" の時代","在任 "+x.fromYear+"〜"+x.toYear+"年 / G1 "+x.totalG1+"勝 / "+x.totalWins+"勝",{year:x.toYear||x.fromYear,month:12,week:4,generation:x.generation,owner:d.familyName+x.name,importance:4});
 for(const l of (S.playerBloodlines||[]))addChronicleEvent("bloodline","自家系統 "+l.name,"始祖 "+l.founderName+" / "+(PLAYER_LINE_LEVELS?.find(x=>x.level===l.level)?.name||"自家系統"),{year:l.createdYear,line:l.name,horseId:l.founderId,horse:l.founderName,importance:5});
 S.chronicle=S.chronicle.sort((a,b)=>b.year-a.year||b.month-a.month||b.week-a.week).slice(0,1200);
 return S.chronicle;
}
function dynastyEraForYear(year){
 const d=typeof dynastyEnsure==="function"?dynastyEnsure():null;if(!d)return null;
 const hist=(d.history||[]).map(x=>({generation:x.generation,name:d.familyName+x.name,from:x.fromYear,to:x.toYear}));
 hist.push({generation:d.generation,name:d.familyName+d.owner.name,from:d.owner.startedYear,to:S.year});
 return hist.find(x=>year>=x.from&&year<=x.to)||null;
}
function chronicleYearSummary(year){
 const ev=chronicleEnsure().filter(x=>x.year===year),season=(S.seasonHistory||[]).find(x=>x.year===year),era=dynastyEraForYear(year);
 const horses=[...new Set(ev.filter(x=>x.horse).map(x=>x.horse))];
 const top=ev.slice().sort((a,b)=>b.importance-a.importance)[0];
 return{year,events:ev.length,season,era,horses,top};
}
function chronicleTimelineHtml(){
 chronicleRebuildFromExisting();
 const list=chronicleEnsure().slice().sort((a,b)=>b.year-a.year||b.month-a.month||b.week-a.week);
 const years=[...new Set(list.map(x=>x.year))].slice(0,30);
 if(!years.length)return '<section class="chronicle card"><div class="eyebrow">LEGACY CHRONICLE</div><h2>名馬史・一族史</h2><div class="muted">歴史イベントはまだありません。</div></section>';
 return '<section class="chronicle card"><div class="chronicle-head"><div><div class="eyebrow">LEGACY CHRONICLE</div><h2>名馬史・一族史</h2><div class="small">馬・血統・G1・Legacy Traits・歴代当主を同じ年代記で追跡。</div></div><div class="chronicle-kpis"><span>記録 <b>'+list.length+'</b></span><span>年代 <b>'+years.length+'</b></span><span>世代 <b>'+(dynastyEnsure()?.generation||1)+'</b></span></div></div><div class="chronicle-years">'+years.map(year=>{const y=chronicleYearSummary(year),ev=list.filter(x=>x.year===year).slice(0,10);return '<div class="chronicle-year"><div class="chronicle-year-head"><div><strong>'+year+'年</strong><small>'+(y.era?'第'+y.era.generation+'代 '+y.era.name:'')+'</small></div><div>'+(y.season?'<b>年度代表 '+y.season.champion+'</b><small>Leading Sire '+(y.season.leadingSire||"-")+'</small>':'')+'</div></div><div class="chronicle-events">'+ev.map(x=>'<div class="chronicle-event imp'+x.importance+'"><i>'+chronicleIcon(x.type)+'</i><div><div><span class="chron-type">'+chronicleTypeLabel(x.type)+'</span><b>'+x.title+'</b></div><small>'+x.month+'月'+x.week+'週'+(x.detail?' — '+x.detail:'')+(x.owner?' / '+x.owner:'')+'</small></div></div>').join("")+'</div></div>'}).join("")+'</div></section>';
}
function famousHorseHistoryRows(){
 const pool=[...(S.hallOfFame||[]),...(S.horses||[]),...(S.mares||[]),...(S.stallions||[])],map=new Map();
 for(const h of pool)if(h?.id&&!map.has(h.id))map.set(h.id,h);
 return [...map.values()].filter(h=>(h.g1Wins||0)>0||(h.earnings||0)>=25000000||(h.legacyTraits||[]).length||h.playerLineFounder).sort((a,b)=>(b.g1Wins||0)-(a.g1Wins||0)||(b.earnings||0)-(a.earnings||0)).slice(0,20);
}
function famousHorseHistoryHtml(){
 const hs=famousHorseHistoryRows();
 return '<section class="famous-history card"><div class="top"><div><div class="eyebrow">HORSE HISTORY</div><h2>名馬の生涯</h2></div><span class="tag">'+hs.length+'頭</span></div><div class="famous-grid">'+(hs.map(h=>{const ev=horseChronicleEvents(h),traits=(h.legacyTraits||[]).map(x=>x.name).join(" / ");return '<details class="famous-horse"><summary><span>'+horseVisualHtml(h,"small")+'</span><div><b>'+h.name+'</b><small>'+((h.g1Wins||0))+' G1 / '+(h.wins||0)+'勝 / '+yen(h.earnings||0)+(h.playerLineFounder?' / 系統始祖':'')+'</small></div></summary><div class="famous-body">'+(traits?'<div class="small"><b>Legacy:</b> '+traits+'</div>':'')+'<div class="famous-timeline">'+(ev.length?ev.map(x=>'<div><time>'+x.year+'年 '+x.month+'月</time><span>'+x.title+(x.detail?' — '+x.detail:'')+'</span></div>').join(""):(h.story||[]).slice().reverse().map(x=>'<div><time>記録</time><span>'+x+'</span></div>').join(""))+'</div></div></details>'}).join("")||'<div class="muted">殿堂級の馬はまだいません。</div>')+'</div></section>';
}
const __hotfix28DefaultState=defaultState;
defaultState=function(){const s=__hotfix28DefaultState();s.chronicle=[];s.chronicleSeq=0;return s};
const __hotfix28Migrate=migrate;
migrate=function(s){const out=__hotfix28Migrate(s);out.chronicle=Array.isArray(out.chronicle)?out.chronicle:[];out.chronicleSeq=Number(out.chronicleSeq)||out.chronicle.length;S=out;chronicleRebuildFromExisting();return out};
const __hotfix28StoryEvent=storyEvent;
storyEvent=function(h,text){const before=(h?.story||[]).includes(text);__hotfix28StoryEvent(h,text);if(h&&!before&&significantHorseStory(text))addChronicleEvent("horse",h.name,text,{horseId:h.id,horse:h.name,importance:/G1|三冠|系統|Legacy|名種牡馬|名繁殖/.test(text)?4:2})};
const __hotfix28SelectHeir=selectHeir;
selectHeir=function(id,opts={}){const d=dynastyEnsure(),old={generation:d.generation,name:d.familyName+d.owner.name,age:d.owner.age};const ok=__hotfix28SelectHeir(id,opts);if(ok){const nd=dynastyEnsure();addChronicleEvent("dynasty","第"+nd.generation+"代 "+nd.familyName+nd.owner.name+" が当主就任","先代 "+old.name+"（"+old.age+"歳）から継承",{generation:nd.generation,owner:nd.familyName+nd.owner.name,importance:5});}return ok};
const __hotfix28FoundPlayerBloodline=foundPlayerBloodline;
foundPlayerBloodline=function(h,opts={}){const l=__hotfix28FoundPlayerBloodline(h,opts);if(l)addChronicleEvent("bloodline","自家系統「"+l.name+"」創設","始祖 "+l.founderName+" / 母体 "+l.rootLine,{horseId:h.id,horse:h.name,line:l.name,importance:5});return l};
const __hotfix28PromotePlayerBloodlines=promotePlayerBloodlines;
promotePlayerBloodlines=function(opts={}){const ps=__hotfix28PromotePlayerBloodlines(opts);for(const p of ps||[])addChronicleEvent("bloodline",p.line.name+" が "+p.level+" へ昇格","世界シェア "+p.stats.share.toFixed(2)+"% / G1 "+p.stats.g1+"勝",{line:p.line.name,horse:p.line.founderName,importance:p.level==="LEGACY LINE"?5:4});return ps};
const __hotfix28AwardLegacyTrait=awardLegacyTrait;
awardLegacyTrait=function(h,key,opts={}){const ok=__hotfix28AwardLegacyTrait(h,key,opts);if(ok){const m=LEGACY_TRAIT_META[key];addChronicleEvent("legacy",h.name+" — "+m.name,m.desc,{horseId:h.id,horse:h.name,importance:m.rarity==="legend"||m.rarity==="dynasty"?4:3,meta:{key:"legacy:"+h.id+":"+key}})}return ok};
const __hotfix28CloseSeason=closeSeason;
closeSeason=function(year){const before=(S.seasonHistory||[]).length,out=__hotfix28CloseSeason(year),x=(S.seasonHistory||[])[0];if(x&&x.year===year&&!chronicleHas("season","season:"+year))addChronicleEvent("season",year+"年 年度代表 "+x.champion,"G1 "+(x.g1||0)+"勝 / Leading Sire "+(x.leadingSire||"-"),{year,month:12,week:4,horse:x.champion,importance:3,meta:{key:"season:"+year}});return out};
const __hotfix28ArchiveHorse=archiveHorse;
archiveHorse=function(h,owner="あなたの牧場"){const existed=(S.hallOfFame||[]).some(x=>x.id===h?.id);const out=__hotfix28ArchiveHorse(h,owner);if(h&&!existed&&(S.hallOfFame||[]).some(x=>x.id===h.id))addChronicleEvent("horse",h.name+" 殿堂入り","通算 "+(h.wins||0)+"勝 / G1 "+(h.g1Wins||0)+"勝 / "+yen(h.earnings||0),{horseId:h.id,horse:h.name,importance:4});return out};
window.addChronicleEvent=addChronicleEvent;
window.chronicleTimelineHtml=chronicleTimelineHtml;
window.famousHorseHistoryHtml=famousHorseHistoryHtml;
window.horseChronicleEvents=horseChronicleEvents;
