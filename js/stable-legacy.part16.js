/* hotfix28: Legacy Traits */
const LEGACY_TRAIT_META={
 triple_crown:{name:"クラシック三冠",icon:"冠",rarity:"legend",desc:"皐月・ダービー・菊花の三冠を制覇",boost:{bigRace:2,guts:1},inherit:.28},
 undefeated:{name:"無敗王者",icon:"零",rarity:"legend",desc:"5戦以上無敗かつG1を2勝以上",boost:{consistency:2,bigRace:1},inherit:.24},
 global_legend:{name:"G1レジェンド",icon:"王",rarity:"legend",desc:"G1を5勝以上",boost:{bigRace:2,consistency:1},inherit:.30},
 mud_master:{name:"道悪巧者",icon:"雨",rarity:"rare",desc:"重・不良馬場で複数勝利",boost:{wet:2,power:1},inherit:.34},
 late_bloomer:{name:"晩成王",icon:"晩",rarity:"rare",desc:"晩成型で5歳以降にG1制覇",boost:{stamina:1,consistency:1},inherit:.30},
 iron_horse:{name:"鉄馬",icon:"鉄",rarity:"rare",desc:"25戦以上を走り抜いたタフネス",boost:{health:2,consistency:1},inherit:.32},
 big_stage:{name:"大舞台の鬼",icon:"舞",rarity:"rare",desc:"G1を3勝以上かつ大舞台適性が高い",boost:{bigRace:2,guts:1},inherit:.28},
 speed_icon:{name:"快速王",icon:"速",rarity:"rare",desc:"短距離G1級実績と高いスピード",boost:{speed:2,startSkill:1},inherit:.30},
 stamina_icon:{name:"長距離王",icon:"長",rarity:"rare",desc:"長距離G1級実績と高いスタミナ",boost:{stamina:2,guts:1},inherit:.30},
 broodmare_queen:{name:"名繁殖牝馬",icon:"母",rarity:"dynasty",desc:"産駒から複数のG1馬を輩出",boost:{consistency:2,health:1},inherit:.38},
 great_sire:{name:"名種牡馬",icon:"父",rarity:"dynasty",desc:"産駒G1実績と種付け収入を確立",boost:{bigRace:1,consistency:2},inherit:.38},
 line_founder:{name:"系統始祖",icon:"祖",rarity:"dynasty",desc:"自家系統の始祖となった",boost:{consistency:1,bigRace:1},inherit:.42}
};
function legacyTraitsEnsure(h){
 if(!h)return[];
 h.legacyTraits=Array.isArray(h.legacyTraits)?h.legacyTraits:[];
 h.legacyTraitBlood=Array.isArray(h.legacyTraitBlood)?h.legacyTraitBlood:[];
 return h.legacyTraits;
}
function horseWinRecords(h){return (S.records||[]).filter(r=>r.horse===h.name&&r.rank===1)}
function descendantsOf(h,role="either"){
 const pool=[...(S.horses||[]),...(S.mares||[]),...(S.stallions||[]),...(S.rivalPool||[]),...(S.hallOfFame||[])];
 return pool.filter(x=>(role==="sire"?x.sire===h.name:role==="dam"?x.dam===h.name:(x.sire===h.name||x.dam===h.name)));
}
function legacyTraitConditions(h){
 legacyTraitsEnsure(h);
 const wins=horseWinRecords(h),titles=new Set(h.titles||[]),mudWins=wins.filter(r=>r.going==="重"||r.going==="不良").length;
 const shortG1=wins.some(r=>r.grade==="G1"&&r.dist<=1600),longG1=wins.some(r=>r.grade==="G1"&&r.dist>=2500);
 const progDam=descendantsOf(h,"dam"),progSire=descendantsOf(h,"sire");
 const damG1=progDam.filter(x=>(x.g1Wins||0)>0).length,sireG1=progSire.filter(x=>(x.g1Wins||0)>0).length;
 return{
  triple_crown:titles.has("皐月クラシック")&&titles.has("王道ダービー")&&titles.has("菊花クラシック"),
  undefeated:(h.races||0)>=5&&(h.wins||0)===(h.races||0)&&(h.g1Wins||0)>=2,
  global_legend:(h.g1Wins||0)>=5,
  mud_master:mudWins>=2||(mudWins>=1&&(h.wet||0)>=88),
  late_bloomer:h.growth==="晩成"&&h.age>=5&&(h.g1Wins||0)>=1,
  iron_horse:(h.races||0)>=25,
  big_stage:(h.g1Wins||0)>=3&&(h.bigRace||0)>=80,
  speed_icon:shortG1&&(h.speed||0)>=82,
  stamina_icon:longG1&&(h.stamina||0)>=82,
  broodmare_queen:h.sex==="牝"&&progDam.length>=3&&damG1>=2,
  great_sire:h.sex==="牡"&&progSire.length>=5&&sireG1>=2&&(h.studEarnings||0)>=5000000,
  line_founder:!!h.playerLineFounder
 };
}
function awardLegacyTrait(h,key,{silent=false}={}){
 const meta=LEGACY_TRAIT_META[key];if(!h||!meta)return false;
 const list=legacyTraitsEnsure(h);if(list.some(x=>x.key===key))return false;
 const row={key,name:meta.name,earnedYear:S.year,date:dateText(),rarity:meta.rarity};
 list.push(row);
 storyEvent(h,"Legacy Trait獲得: "+meta.name);
 S.legacyTraitHistory=Array.isArray(S.legacyTraitHistory)?S.legacyTraitHistory:[];
 S.legacyTraitHistory.unshift({horseId:h.id,horse:h.name,key,name:meta.name,year:S.year,rarity:meta.rarity});
 S.legacyTraitHistory=S.legacyTraitHistory.slice(0,200);
 if(meta.rarity==="legend"){S.fame=(S.fame||0)+4;if(typeof gainInfluence==="function")gainInfluence(1,meta.name+"獲得")}
 if(meta.rarity==="dynasty"&&S.dynasty)dynastyEnsure().prestige+=2;
 log(h.name+"がLegacy Trait「"+meta.name+"」を獲得。");
 if(!silent)showGameMoment("race","LEGACY TRAIT",'<b>'+h.name+'</b> — '+meta.name,meta.desc);
 return true;
}
function evaluateLegacyTraits(h,{silent=false}={}){
 if(!h)return[];
 const cond=legacyTraitConditions(h),earned=[];
 for(const [key,ok] of Object.entries(cond))if(ok&&awardLegacyTrait(h,key,{silent})){earned.push(key);silent=true}
 return earned;
}
function evaluateAllLegacyTraits({silent=true}={}){
 const pool=[...(S.horses||[]),...(S.mares||[]),...(S.stallions||[]),...(S.rivalPool||[])];
 const out=[];for(const h of pool){const got=evaluateLegacyTraits(h,{silent});if(got.length)out.push({horse:h.name,traits:got})}
 return out;
}
function legacyTraitBoostFromParents(m,st,foal){
 const candidates=[];
 for(const [parent,role] of [[m,"母"],[st,"父"]]){
   for(const row of legacyTraitsEnsure(parent)){
     const meta=LEGACY_TRAIT_META[row.key];if(!meta)continue;
     const score=stringHash(String(foal.id)+"|"+row.key+"|"+role)%10000/10000;
     if(score<meta.inherit)candidates.push({key:row.key,source:parent.name,role,meta,score});
   }
 }
 candidates.sort((a,b)=>a.score-b.score);
 const picked=[],used=new Set();
 for(const x of candidates){if(used.has(x.key)||picked.length>=2)continue;used.add(x.key);picked.push(x)}
 for(const x of picked){
   const b=x.meta.boost||{};
   for(const [k,v] of Object.entries(b)){
     if(k==="health")foal.health=clamp((foal.health||100)+v,20,100);
     else foal[k]=clamp((foal[k]||50)+v,20,99);
   }
   foal.legacyTraitBlood.push({key:x.key,name:x.meta.name,source:x.source,role:x.role});
 }
 if(picked.length)storyEvent(foal,"血統レガシー: "+picked.map(x=>x.meta.name+"("+x.role+x.source+")").join(" / "));
 return picked;
}
function legacyTraitBadgesHtml(h){
 const own=legacyTraitsEnsure(h),blood=h.legacyTraitBlood||[];
 if(!own.length&&!blood.length)return '<span class="muted">Legacy Traitなし</span>';
 return '<div class="legacy-trait-badges">'+own.map(x=>{const m=LEGACY_TRAIT_META[x.key]||{};return '<span class="legacy-badge '+(m.rarity||"rare")+'" title="'+(m.desc||"")+'"><i>'+(m.icon||"★")+'</i>'+x.name+'</span>'}).join("")+blood.map(x=>'<span class="legacy-badge inherited" title="'+x.role+x.source+'からの血統レガシー"><i>血</i>'+x.name+'</span>').join("")+'</div>';
}
function legacyTraitRecordHtml(){
 const hist=S.legacyTraitHistory||[],counts={legend:0,rare:0,dynasty:0};
 hist.forEach(x=>counts[x.rarity]=(counts[x.rarity]||0)+1);
 return '<section class="legacy-traits-record card"><div class="top"><div><div class="eyebrow">LEGACY TRAITS</div><h2>名馬のレガシー</h2><div class="small">競走・繁殖実績から獲得。配合時は一部が弱い血統レガシーとして産駒へ影響。</div></div><div class="legacy-counts"><span>Legend <b>'+counts.legend+'</b></span><span>Dynasty <b>'+counts.dynasty+'</b></span><span>Rare <b>'+counts.rare+'</b></span></div></div><div class="legacy-history">'+(hist.slice(0,16).map(x=>{const m=LEGACY_TRAIT_META[x.key]||{};return '<div class="legacy-history-row '+(x.rarity||"rare")+'"><i>'+(m.icon||"★")+'</i><div><b>'+x.horse+' — '+x.name+'</b><small>'+x.year+'年 / '+(m.desc||"")+'</small></div></div>'}).join("")||'<div class="muted">まだLegacy Trait獲得馬はいません。</div>')+'</div></section>';
}
const __hotfix27DefaultState=defaultState;
defaultState=function(){const s=__hotfix27DefaultState();s.legacyTraitHistory=[];return s};
const __hotfix27Migrate=migrate;
migrate=function(s){
 const out=__hotfix27Migrate(s);out.legacyTraitHistory=Array.isArray(out.legacyTraitHistory)?out.legacyTraitHistory:[];
 [...(out.horses||[]),...(out.mares||[]),...(out.stallions||[]),...(out.rivalPool||[])].forEach(legacyTraitsEnsure);
 return out;
};
const __hotfix27EnterRace=enterRace;
enterRace=function(hid,idx,jockeyId=null,quiet=false){
 const result=__hotfix27EnterRace(hid,idx,jockeyId,quiet);
 if(result){
   const ids=new Set((result.results||[]).map(x=>x.id));
   const targets=(S.horses||[]).filter(h=>ids.has(h.id));
   targets.forEach(h=>evaluateLegacyTraits(h,{silent:quiet}));
   evaluateAllLegacyTraits({silent:true});
   renderAll();
 }
 return result;
};
const __hotfix27Breed=breed;
breed=function(mareId,stallionId,quiet=false){
 const m=(S.mares||[]).find(x=>x.id===mareId),st=(S.stallions||[]).find(x=>x.id===stallionId),before=(S.foalQueue||[]).length;
 if(m)evaluateLegacyTraits(m,{silent:true});if(st)evaluateLegacyTraits(st,{silent:true});
 const ok=__hotfix27Breed(mareId,stallionId,quiet);
 if(ok&&S.foalQueue.length>before){
   const f=S.foalQueue[S.foalQueue.length-1]?.horse;if(f){legacyTraitsEnsure(f);legacyTraitBoostFromParents(m,st,f)}
 }
 return ok;
};
const __hotfix27ArchiveHorse=archiveHorse;
archiveHorse=function(h,owner="あなたの牧場"){evaluateLegacyTraits(h,{silent:true});return __hotfix27ArchiveHorse(h,owner)};
const __hotfix27StudHorse=studHorse;
studHorse=function(id){const h=(S.horses||[]).find(x=>x.id===id);const out=__hotfix27StudHorse(id);if(h)evaluateLegacyTraits(h,{silent:false});return out};
const __hotfix27CloseSeason=closeSeason;
closeSeason=function(year){evaluateAllLegacyTraits({silent:true});return __hotfix27CloseSeason(year)};
const __hotfix27TraitTags=traitTags;
traitTags=function(h){
 const base=__hotfix27TraitTags(h),legacy=legacyTraitsEnsure(h).map(x=>"★"+x.name);
 return [...base,...legacy].slice(0,7);
};
window.evaluateLegacyTraits=evaluateLegacyTraits;
window.evaluateAllLegacyTraits=evaluateAllLegacyTraits;
window.legacyTraitBadgesHtml=legacyTraitBadgesHtml;
window.legacyTraitRecordHtml=legacyTraitRecordHtml;
