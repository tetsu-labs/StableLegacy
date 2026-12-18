/* hotfix34: sales showcase / demo mode */
const DEMO_SAVE_KEY="stableLegacyDemoSnapshot";
const DEMO_STEPS=[
 {id:"home",tab:"home",title:"100年を育てる牧場",desc:"牧場発展・一族・資産・次の一手を一画面で確認。"},
 {id:"stable",tab:"stable",title:"名馬を育てる",desc:"能力・疲労・調教・ローテーションAIを確認。"},
 {id:"race",tab:"race",title:"レースを読む",desc:"順位変化・位置取り・自馬強調のライブリプレイ。"},
 {id:"breed",tab:"breed",title:"血統を設計する",desc:"配合シミュレーターで産駒レンジとG1級確率を予測。"},
 {id:"record",tab:"record",title:"歴史を残す",desc:"血統支配率・自家系統・Legacy Traits・一族史を統合。"},
 {id:"strategy",tab:"strategy",title:"競馬帝国へ",desc:"影響力・買収・人材・金融まで牧場経営を拡張。"}
];
function demoHorse(name,sex,age,q,opts={}){
 const h=mkHorse({name,sex,age,quality:q,sire:opts.sire,dam:opts.dam});
 Object.assign(h,opts);
 h.homebred=opts.homebred!==false;
 h.condition=opts.condition??88;h.health=opts.health??96;h.fatigue=opts.fatigue??18;
 h.wins=opts.wins??6;h.races=opts.races??12;h.earnings=opts.earnings??68000000;
 h.g1Wins=opts.g1Wins??2;h.gradeWins=opts.gradeWins??4;
 h.gradeWinCounts={G3:1,G2:1,G1:h.g1Wins};
 h.story=opts.story||[
   "誕生: "+name,
   "デビュー勝ち",
   "G1初制覇",
   "年度代表候補へ"
 ];
 return h;
}
function buildDemoState(){
 let s=migrate(defaultState());
 s.demoMode=true;s.uiMode="advanced";s.year=18;s.month=10;s.week=2;
 s.money=286000000;s.fame=92;s.influence=78;
 s.facilities={track:5,gym:5,clinic:4,barn:5};
 const a=demoHorse("LEGACY NOVA","牡",5,88,{
   speed:94,stamina:87,power:89,guts:91,turf:96,dirt:64,
   distanceMin:1600,distanceMax:2800,wins:12,races:18,g1Wins:5,gradeWins:8,
   earnings:428000000,sireLine:"NOVA LINE",playerLineFounder:true,
   titles:["皐月クラシック","王道ダービー","菊花クラシック"],
   legacyTraits:[
     {key:"triple_crown",name:"クラシック三冠",earnedYear:15,rarity:"legend"},
     {key:"global_legend",name:"G1レジェンド",earnedYear:16,rarity:"legend"}
   ],
   story:["誕生: LEGACY NOVA","無敗でクラシック路線へ","クラシック三冠達成","G1 5勝達成","自家系統 NOVA LINE の始祖へ"]
 });
 const b=demoHorse("MOON VEIL","牝",4,83,{
   speed:88,stamina:79,power:82,guts:85,turf:91,dirt:58,
   distanceMin:1400,distanceMax:2200,wins:8,races:14,g1Wins:2,gradeWins:5,
   earnings:146000000,sireLine:"Royal Crest",
   legacyTraits:[{key:"big_stage",name:"大舞台の鬼",earnedYear:17,rarity:"rare"}],
   story:["誕生: MOON VEIL","重賞初制覇","G1初制覇","秋の女王決定戦を制覇"]
 });
 const c=demoHorse("IRON COMET","牡",3,79,{
   speed:86,stamina:75,power:90,guts:82,turf:73,dirt:94,
   distanceMin:1400,distanceMax:2200,wins:5,races:9,g1Wins:1,gradeWins:3,
   earnings:79000000,sireLine:"Sunday Vale",fatigue:28,condition:84,
   story:["誕生: IRON COMET","ダート路線へ転向","重賞連勝","G1初制覇"]
 });
 s.horses=[a,b,c];
 s.mares=[mkBroodmare(82),mkBroodmare(76),mkBroodmare(70)];
 s.mares[0].name="STAR EMPRESS";s.mares[0].homebred=true;s.mares[0].wins=7;s.mares[0].g1Wins=2;s.mares[0].earnings=118000000;
 s.stallions=[...s.stallions];
 const novaStud=mkStallion(91);novaStud.name="NOVA DYNASTY";novaStud.sireLine="NOVA LINE";novaStud.fee=6000000;novaStud.homebred=true;novaStud.g1Wins=4;novaStud.legacyTraits=[{key:"line_founder",name:"系統始祖",earnedYear:16,rarity:"dynasty"}];
 s.stallions.unshift(novaStud);
 s.totalWins=86;s.totalG1=14;s.totalEarnings=1120000000;
 s.dynasty={
   generation:3,familyName:"神崎",prestige:74,
   owner:{name:"蓮",age:38,trait:"breeder",startedYear:14},
   heirCandidates:[],legacyBonuses:[
     {generation:2,trait:"negotiator",label:"交渉人の人脈"},
     {generation:1,trait:"manager",label:"経営者の基盤"}
   ],
   successionCount:2,lastCandidateYear:null,
   history:[
     {generation:2,name:"隼人",trait:"negotiator",fromYear:8,toYear:13,retiredAge:67,money:124000000,totalWins:48,totalG1:7,fame:64,influence:70,horses:8,mares:5,subsidiaries:1},
     {generation:1,name:"宗一郎",trait:"manager",fromYear:1,toYear:7,retiredAge:68,money:52000000,totalWins:19,totalG1:2,fame:31,influence:28,horses:6,mares:3,subsidiaries:0}
   ]
 };
 s.playerBloodlines=[{
   id:"pline-demo-nova",name:"NOVA LINE",founderId:a.id,founderName:a.name,rootLine:"Royal Crest",
   level:3,createdYear:15,active:true,
   promotions:[
     {year:15,level:1,name:"自家系統"},
     {year:16,level:2,name:"有力系統"},
     {year:18,level:3,name:"世界系統"}
   ]
 }];
 s.bloodlineStats={
   "NOVA LINE":{births:38,wins:24,g1:6,earnings:318000000,best:"LEGACY NOVA",bestG1:5},
   "Royal Crest":{births:52,wins:31,g1:7,earnings:401000000,best:"ROYAL AURORA",bestG1:3},
   "Sunday Vale":{births:47,wins:27,g1:5,earnings:329000000,best:"IRON COMET",bestG1:1},
   "Northern Arc":{births:61,wins:34,g1:8,earnings:466000000,best:"ARC EMPEROR",bestG1:4}
 };
 s.bloodlineHistory=Array.from({length:8},(_,i)=>({
   year:18-i,rows:[
    {line:"NOVA LINE",share:+(12.4-i*.9).toFixed(2),g1:Math.max(0,6-i),wins:Math.max(1,24-i*2),births:Math.max(4,38-i*3),earnings:Math.max(10000000,318000000-i*24000000)},
    {line:"Northern Arc",share:+(24.1+i*.25).toFixed(2),g1:8,wins:34,births:61,earnings:466000000},
    {line:"Royal Crest",share:+(18.7-i*.15).toFixed(2),g1:7,wins:31,births:52,earnings:401000000},
    {line:"Sunday Vale",share:+(14.3+i*.1).toFixed(2),g1:5,wins:27,births:47,earnings:329000000}
   ]
 }));
 s.legacyTraitHistory=[
   {horseId:a.id,horse:a.name,key:"triple_crown",name:"クラシック三冠",year:15,rarity:"legend"},
   {horseId:a.id,horse:a.name,key:"global_legend",name:"G1レジェンド",year:16,rarity:"legend"},
   {horseId:b.id,horse:b.name,key:"big_stage",name:"大舞台の鬼",year:17,rarity:"rare"}
 ];
 s.seasonHistory=[
   {year:17,champion:"LEGACY NOVA",owner:"あなたの牧場",g1:3,wins:7,earnings:211000000,leadingSire:"NOVA DYNASTY"},
   {year:16,champion:"LEGACY NOVA",owner:"あなたの牧場",g1:2,wins:6,earnings:164000000,leadingSire:"Northern Arc"}
 ];
 s.npcFarms.forEach((f,i)=>{f.relation=25+i*5;f.reputation=50+i*6;if(i===0){f.acquired=true;f.playerEquity=100}});
 s.strategy={history:[],staffBonuses:[],intel:null,intelKey:null,negotiationKey:null,loans:[],acquisitions:[{farmId:s.npcFarms[0]?.id,year:16}]};
 s.chronicle=[];s.chronicleSeq=0;
 s.log=[
   "ショーケースモード：通常セーブには影響しません。",
   "NOVA LINE が世界系統へ昇格。",
   "LEGACY NOVA がG1レジェンドを獲得。",
   "第3代当主 神崎蓮 が生産重視の牧場改革を開始。"
 ];
 s.activeTab="home";
 s=migrate(s);
 try{chronicleRebuildFromExisting()}catch(_){}
 return s;
}
function demoShowcaseHtml(){
 if(!S.demoMode)return"";
 const step=Number(S.demoStep||0),x=DEMO_STEPS[step]||DEMO_STEPS[0];
 return '<div class="demo-showcase"><div class="demo-copy"><span>INTERACTIVE SHOWCASE</span><b>'+x.title+'</b><small>'+x.desc+'</small></div><div class="demo-progress">'+DEMO_STEPS.map((d,i)=>'<button class="'+(i===step?"active":"")+'" onclick="showDemoStep('+i+')" title="'+d.title+'">'+(i+1)+'</button>').join("")+'</div><div class="demo-controls"><button onclick="showDemoStep('+Math.max(0,step-1)+')">←</button><button class="primary" onclick="showDemoStep('+Math.min(DEMO_STEPS.length-1,step+1)+')">次の見せ場 →</button><button onclick="exitDemoMode()">終了</button></div></div>';
}
function showDemoStep(i){
 if(!S.demoMode)return false;
 S.demoStep=clamp(Number(i)||0,0,DEMO_STEPS.length-1);
 const x=DEMO_STEPS[S.demoStep];showTab(x.tab);renderAll();
 return true;
}
function startDemoMode(){
 try{
   const current=storageGet(SAVE_KEY);if(current)storageSet(DEMO_SAVE_KEY,current);else storageRemove(DEMO_SAVE_KEY);
   S=buildDemoState();S.demoStep=0;
   refreshMarket(true);refreshMareMarket();refreshRaces();
   renderAll();hideTitleScreen();showTab("home");
   return true;
 }catch(e){if(typeof captureError==="function")captureError(e,"startDemoMode");return false}
}
function exitDemoMode(){
 if(!S?.demoMode)return showTitleScreen();
 S=migrate(defaultState());renderAll();showTitleScreen();
 return true;
}
const __hotfix33AutosaveGame=autosaveGame;
autosaveGame=function(reason="auto"){
 if(S?.demoMode)return true;
 return __hotfix33AutosaveGame(reason);
};
const __hotfix33SaveGame=saveGame;
saveGame=function(){
 if(S?.demoMode){showGameMoment("save","ショーケースモード","通常セーブは変更されません。","終了後に元のセーブから続けられます。");return true}
 return __hotfix33SaveGame();
};
const __hotfix33PremiumHomeHtml=premiumHomeHtml;
premiumHomeHtml=function(){return demoShowcaseHtml()+__hotfix33PremiumHomeHtml()};
const __hotfix33RenderAll=renderAll;
renderAll=function(){__hotfix33RenderAll();if(S?.demoMode){document.body.classList.add("demo-mode");document.querySelectorAll("#tab-stable,#tab-race,#tab-breed,#tab-record,#tab-strategy").forEach(el=>{if(el&&!el.querySelector(".demo-inline-banner"))el.insertAdjacentHTML("afterbegin",'<div class="demo-inline-banner">SHOWCASE — '+((DEMO_STEPS.find(d=>d.tab===el.id.replace("tab-",""))||{}).title||"Stable Legacy")+'</div>')})}else document.body.classList.remove("demo-mode")};
window.startDemoMode=startDemoMode;
window.exitDemoMode=exitDemoMode;
window.showDemoStep=showDemoStep;
window.buildDemoState=buildDemoState;


/* Downfall to dominance: optional strategy campaign, isolated from classic saves. */
const UNDERDOG_PROFILES={analyst:"軍師",diplomat:"策士",investor:"投資家",scientist:"科学者",jockey:"騎手",manager:"経営者",demon:"悪魔"};
function underdogState(){
 if(!S.underdog||S.underdog.enabled!==true)return null;
 const u=S.underdog;
 u.profile=Object.hasOwn(UNDERDOG_PROFILES,u.profile)?u.profile:"analyst";
 u.relations=u.relations&&typeof u.relations==="object"?u.relations:{};
 u.intel=u.intel&&typeof u.intel==="object"?u.intel:{};
 u.allies=Array.isArray(u.allies)?u.allies:[];u.history=Array.isArray(u.history)?u.history.slice(-60):[];
 u.lastAction=Number.isFinite(u.lastAction)?u.lastAction:-1;u.lastTick=Number.isFinite(u.lastTick)?u.lastTick:-1;
 u.suspicion=clamp(Number(u.suspicion)||0,0,100);
 u.economy=u.economy&&typeof u.economy==="object"?u.economy:{};
 u.holdings=u.holdings&&typeof u.holdings==="object"?u.holdings:{};
 u.plans=u.plans&&typeof u.plans==="object"?u.plans:{};u.schemeStats=u.schemeStats||{attempts:0,success:0};
 return u;
}
function udPair(a,b){return [a,b].sort().join("|")}
function udRelation(a,b){const u=underdogState();return clamp(Number(u?.relations[udPair(a,b)])||0,-100,100)}
function udChange(a,b,n){const u=underdogState();u.relations[udPair(a,b)]=clamp(udRelation(a,b)+n,-100,100)}
function udLog(s){const u=underdogState();u.history.push({week:strategyWeekIndex(),text:s});u.history=u.history.slice(-60);strategyLog(s)}
function buildUnderdogState(profile="analyst"){
 const s=migrate(defaultState());s.money=1000000;s.horses=[mkHorse({age:2,quality:48})];s.mares=[];s.influence=10;s.uiMode="advanced";
 const funds=[6500000000,300000000,4000000000,1500000000,10000000000],strength=[89,64,84,76,94];
 s.npcFarms.forEach((f,i)=>{f.wealth=funds[i]??300000000;f.strength=strength[i]??70;f.reputation=50+i*10;f.relation=0;});
 s.underdog={enabled:true,profile:Object.hasOwn(UNDERDOG_PROFILES,profile)?profile:"analyst",relations:{},allies:[],intel:{},history:[],lastAction:-1,lastTick:-1,suspicion:0,coalition:[],victory:false};
 s.log.unshift("下剋上：資金100万円、弱小馬1頭から競馬界に挑む。");
 return s;
}
function startUnderdogGame(){
 const profile=document.getElementById("underdogProfile")?.value||"analyst";
 if(hasPersistentSave()&&!confirm("通常のセーブを上書きして下剋上を開始しますか？必要なら先にセーブを書き出してください。"))return false;
 S=buildUnderdogState(profile);refreshMarket(true);refreshMareMarket();refreshRaces();autosaveGame("underdog-new");renderAll();hideTitleScreen();showTab("home");return true;
}
// Original strategist: preparation and reliable information, not supernatural stat boosts.
function udPsychology(f){
 const index=S.npcFarms.indexOf(f);
 const ambition=clamp(Math.round(f.reputation*.6+f.strength*.3+(index%3)*8),0,100);
 const caution=clamp(Math.round(100-f.strength*.55+(f.debt||0)/Math.max(1,f.wealth)*20),10,95);
 return {ambition,caution,loyalty:clamp(Math.round(50+(f.relation||0)*.4),0,100)};
}
function udPlanInfo(id,target){
 const u=underdogState(),f=farmById(id),other=farmById(target),now=strategyWeekIndex();
 if(!u||u.profile!=="diplomat"||!f||!other||f===other||f.acquired||other.acquired)return null;
 const p=u.plans[udPair(id,target)],a=u.intel[id],b=u.intel[target];
 const informed=!!(a?.until>=now&&b?.until>=now&&a.psychology&&b.psychology);
 const mature=!!(p&&p.ready<=now&&p.expires>=now);
 const tension=Math.max(0,-udRelation(id,target));
 const chance=clamp(.30+(S.influence||0)/300+(informed?.18:0)+(mature?.20:0)+tension/500-(a?.psychology?.caution??60)/400-u.suspicion/300,.10,.88);
 return {informed,mature,chance,p,now};
}
function udScheme(type,id,target){
 const u=underdogState(),f=farmById(id),other=farmById(target),v=udPlanInfo(id,target);
 if(!v||!u||u.lastAction===v.now||!v.informed)return false;
 const key=udPair(id,target),cost=type==="prepare"?35000:type==="execute"?65000:0;
 if(!cost||S.money<cost)return false;
 if(type==="prepare"&&v.p&&v.p.expires>=v.now)return false;
 if(type==="execute"&&!v.mature)return false;
 u.lastAction=v.now;moneyOut(cost,"策士の策略",type);
 if(type==="prepare"){
  u.plans[key]={ready:v.now+3,expires:v.now+8};udLog(f.name+"と"+other.name+"の利害対立を分析。3週後に策略実行可能。");
 }else{
  delete u.plans[key];u.schemeStats.attempts++;
  if(runtimeRandom()<v.chance){
   u.schemeStats.success++;udChange(id,target,-45);gainInfluence(5,"連鎖策略成功");
   // A negotiated joint opportunity becomes cheaper when rival relations deteriorate.
   const gain=Math.min(150000,Math.max(0,Math.round((f.wealth-1000000)*.0002)));
   if(gain>0){f.wealth-=gain;moneyIn(gain,"競合取引の獲得","策略による契約獲得");}
   udLog(f.name+"と"+other.name+"の対立が深まり、競合取引の一部を獲得。");
  }else{
   u.suspicion=clamp(u.suspicion+30,0,100);changeRelation(f,-25,"策略発覚");changeRelation(other,-15,"策略発覚");udLog("策略失敗：両勢力が警戒を強化。");
  }
 }
 renderAll();return true;
}
function udAction(type,id,target=null){
 const u=underdogState(),f=farmById(id),now=strategyWeekIndex();if(!u||!f||f.acquired||u.lastAction===now)return false;
 const cost={intel:25000,alliance:40000,mediate:30000,split:60000}[type];if(!cost||S.money<cost)return false;
 const other=target&&farmById(target);
 if(type==="split"&&(!other||other===f||other.acquired||!u.intel[id]||u.intel[id].until<now))return false;
 if(type==="alliance"&&(udInsolvent(f)||u.allies.includes(id)||(f.relation||0)<15))return false;
 u.lastAction=now;moneyOut(cost,"下剋上戦略",type);
 if(type==="intel"){u.intel[id]={until:now+12,weakness:f.wealth<f.debt*2?"債務":f.strength>85?"高コスト":"人材依存",strength:f.strength,psychology:udPsychology(f)};gainInfluence(u.profile==="analyst"?4:2,"調査");udLog(f.name+"の経営情報を取得");}
 if(type==="mediate"){changeRelation(f,u.profile==="diplomat"?15:10,"関係改善");udLog(f.name+"との交渉を実施");}
 if(type==="alliance"){u.allies.push(id);changeRelation(f,12,"同盟締結");udLog(f.name+"と同盟を締結");}
 if(type==="split"){const chance=clamp(.35+(S.influence||0)/250+(u.profile==="diplomat"?.15:0)-f.reputation/400,.1,.8);if(runtimeRandom()<chance){udChange(id,target,-30);changeRelation(f,-8,"調略疑惑");udLog(f.name+"と"+other.name+"の関係が悪化");}else{changeRelation(f,-22,"調略失敗");u.suspicion=clamp(u.suspicion+18,0,100);udLog(f.name+"に調略が発覚");}}
 renderAll();return true;
}
// Rival firms have actual economic exposure to hostile bilateral relationships.
function udEconomy(f){
 const u=underdogState();if(!u||!f)return null;
 const e=u.economy[f.id]||(u.economy[f.id]={trust:70,staff:70,losses:0,lastLoss:0,contracts:0});
 return e;
}
function udEconomicMonth(farms){
 const u=underdogState();if(!u)return;
 for(const f of farms){
  const e=udEconomy(f);e.lastLoss=0;
  const enemies=farms.filter(b=>b!==f&&udRelation(f.id,b.id)<=-35);
  const partners=farms.filter(b=>b!==f&&udRelation(f.id,b.id)>=40);
  const severity=enemies.reduce((n,b)=>n+Math.max(0,-udRelation(f.id,b.id)-30),0);
  e.contracts=partners.length;
  if(severity>0){
   const loss=Math.min(Math.max(0,f.wealth-1000000),Math.round(f.wealth*Math.min(.025,severity*.00009)));
   f.wealth-=loss;e.losses+=loss;e.lastLoss=loss;
   e.trust=clamp(e.trust-Math.min(8,Math.ceil(severity/25)),0,100);
   e.staff=clamp(e.staff-Math.min(4,Math.ceil(severity/50)),0,100);
   if(e.staff<40&&runtimeRandom()<.25){f.strength=Math.max(45,f.strength-1);udLog(f.name+"で人材流出。競走力が低下。");}
   if(loss>0)udLog(f.name+"：対立による契約損失 "+yen(loss));
  }else{e.trust=clamp(e.trust+2+partners.length,0,100);e.staff=clamp(e.staff+1,0,100);}
 }
}
const __udAcquisitionPrice=acquisitionPrice;
acquisitionPrice=function(f){
 const base=__udAcquisitionPrice(f),u=underdogState();if(!u||!f||f.acquired)return base;
 const e=udEconomy(f);
 const discount=clamp((70-e.trust)*.005+(70-e.staff)*.003,0,.35);
 return Math.max(8000000,Math.round(base*(1-discount)*udMacroFactor("horse")/100000)*100000);
};
// Minority investments and negotiated joint control in the fictional corporate market.
function udStake(f){
 const u=underdogState();if(!u||!f)return null;
 return u.holdings[f.id]||(u.holdings[f.id]={own:0,partners:{}});
}
function udStakeQuote(id,kind,partnerId){
 const u=underdogState(),f=farmById(id);if(!u||!f||f.acquired)return null;
 const h=udStake(f),own=Math.max(h.own,Number(f.playerEquity)||0),partner=partnerId?farmById(partnerId):null;
 const pledged=Object.values(h.partners).reduce((a,b)=>a+b,0);
 const npc=udCapitalTotal(id),pct=Math.max(0,Math.min(10,100-own-pledged-npc));
 const price=Math.max(100000,Math.ceil(acquisitionPrice(f)*pct/100));
 const eligiblePartner=!!(partner&&partner!==f&&!partner.acquired&&u.allies.includes(partnerId)&&(partner.relation||0)>=30&&udRelation(partnerId,id)<40&&partner.wealth-price>=Math.max(1000000,partner.wealth*.15));
 const votes=own+Object.entries(h.partners).reduce((n,[pid,p])=>{const a=farmById(pid);return n+(a&&!a.acquired&&u.allies.includes(pid)&&(a.relation||0)>=30?p:0)},0);
 return {own,pledged,npc,pct,price,votes,eligiblePartner,kind};
}
function udStakeAction(id,kind,partnerId=null){
 const u=underdogState(),f=farmById(id),v=udStakeQuote(id,kind,partnerId),now=strategyWeekIndex();
 if(!u||!v||u.lastAction===now)return false;
 const h=udStake(f);
 if(kind==="control"){
  if(v.votes<51||v.own<20||(S.influence||0)<60||S.money<100000)return false;
  u.lastAction=now;moneyOut(100000,"経営権取得","取締役会交渉");
  f.acquired=true;f.playerEquity=v.own;f.relation=100;h.controlled=true;
  strategyState().acquisitions.push({farmId:id,price:0,at:Date.now(),date:dateText(),joint:true});
  gainInfluence(5,"経営権取得");udLog(f.name+"の経営権を取得。自己持分 "+v.own+"%、議決権連合 "+v.votes+"%。");
 }else if(kind==="buy"||kind==="joint"){
  if(v.pct<=0||(S.influence||0)<25)return false;
  if(kind==="buy"){
   if(S.money<v.price)return false;
   moneyOut(v.price,"株式取得",f.name);h.own=v.own+v.pct;f.playerEquity=h.own;
  }else{
   const partner=farmById(partnerId),fee=Math.ceil(v.price*.02);
   if(!v.eligiblePartner||S.money<fee)return false;
   moneyOut(fee,"共同買収交渉",f.name);partner.wealth-=v.price;h.partners[partnerId]=(h.partners[partnerId]||0)+v.pct;
   changeRelation(partner,-3,"共同投資負担");
  }
  u.lastAction=now;udLog(f.name+"の"+v.pct+"%を"+(kind==="buy"?"自己取得":"同盟企業が取得"));
 }else return false;
 renderAll();return true;
}
function udTick(){
 const u=underdogState();if(!u)return;const now=strategyWeekIndex();if(now===u.lastTick)return;u.lastTick=now;
 for(const [key,p] of Object.entries(u.plans))if(p.expires<now)delete u.plans[key];
 if(now%4!==0)return;
 const farms=S.npcFarms.filter(f=>!f.acquired&&!udInsolvent(f));
 for(const f of farms){if(u.allies.includes(f.id)){if((f.relation||0)<0){u.allies=u.allies.filter(id=>id!==f.id);udLog(f.name+"が同盟を破棄");}else{const support=Math.min(30000,Math.max(0,f.wealth-1000000));if(support>0){f.wealth-=support;moneyIn(support,"同盟支援",f.name);}}}
 if((f.relation||0)<-30&&runtimeRandom()<.25){const loss=Math.min(Math.max(0,S.money),25000+Math.round(S.money*.002));if(loss>0)moneyOut(loss,"競争対策費",f.name);udLog(f.name+"が対抗措置を実施");}}
 for(let i=0;i<farms.length;i++)for(let j=i+1;j<farms.length;j++){const a=farms[i],b=farms[j];udChange(a.id,b.id,udGroupLinked(a,b)?2:Math.abs(a.strength-b.strength)<10?-3:2);}
 udEconomicMonth(farms);
 u.allies=u.allies.filter(id=>farms.some(f=>f.id===id));
 const threat=(S.totalG1||0)>=5||(S.money||0)>100000000;
 u.coalition=threat?farms.filter(f=>!u.allies.includes(f.id)&&(f.relation||0)<20).map(f=>f.id):[];
 if(u.coalition.length>=2){for(const id of u.coalition){const f=farmById(id);if(f)changeRelation(f,-1,"対抗連合");}}
 u.suspicion=Math.max(0,u.suspicion-2);
 if(!u.victory&&(S.totalG1||0)>=5&&S.npcFarms.filter(f=>f.acquired&&!f.startup).length>=3){u.victory=true;udLog("下剋上達成：競馬界の勢力図を塗り替えた。");}
}
function renderUnderdog(){
 const u=underdogState(),el=document.getElementById("tab-strategy");if(!u||!el)return;
 const now=strategyWeekIndex(),wrap=document.createElement("div");wrap.className="card";
 const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const ready=u.lastAction!==now;
 wrap.innerHTML='<h2>下剋上・勢力外交</h2><p>主人公：'+UNDERDOG_PROFILES[u.profile]+' / 同盟 '+u.allies.length+' / 包囲網 '+(u.coalition||[]).length+' / 疑惑 '+u.suspicion+'</p><p>目標：G1通算5勝・既存3牧場買収 '+(u.victory?"達成":"未達成")+'</p><div class="small">外交行動は週1回。情報は12週間有効。同盟は月次支援を提供する。</div>';
 const career=udCareerInfo();const work=document.createElement("button");work.textContent=(career.employer?"勤務 ":"厩舎受託業務 ")+yen(career.pay)+"（出走しない週）";work.disabled=!!udCareerWorkCheck();work.title=udCareerWorkCheck();work.onclick=()=>{if(udWork())renderAll();};wrap.append(work);
 for(const f of S.npcFarms.filter(f=>!f.acquired)){
  const row=document.createElement("div");row.className="item";const label=document.createElement("div");label.textContent=f.name+" / 関係 "+(f.relation||0)+" / "+(u.allies.includes(f.id)?"同盟":(u.coalition||[]).includes(f.id)?"対抗連合":"中立");row.append(label);
  const eco=udEconomy(f);const econ=document.createElement("div");econ.className="small";econ.textContent="企業信用 "+eco.trust+" / 人材維持 "+eco.staff+" / 提携 "+eco.contracts+" / 累積対立損失 "+yen(eco.losses)+" / 買収評価 "+yen(acquisitionPrice(f));row.append(econ);renderUdReorg(row,f);renderUdCapital(row,f,true);
  const q=udStakeQuote(f.id,"buy");if(q){
   const stake=document.createElement("div");stake.textContent="自己持分 "+q.own+"% / 共同持分 "+q.pledged+"% / 有効議決権 "+q.votes+"%";row.append(stake);
   const sb=(label,kind,pid,disabled)=>{const b=document.createElement("button");b.textContent=label;b.disabled=!ready||disabled;b.onclick=()=>udStakeAction(f.id,kind,pid);row.append(b);};
   sb("株式 "+q.pct+"% "+yen(q.price),"buy",null,q.pct<=0||S.money<q.price||(S.influence||0)<25);
   for(const pid of u.allies){const p=farmById(pid),v=udStakeQuote(f.id,"joint",pid);if(p&&p!==f)sb(p.name+"と共同取得（手数料 "+yen(Math.ceil(v.price*.02))+"）","joint",pid,!v.eligiblePartner||v.pct<=0||S.money<Math.ceil(v.price*.02)||(S.influence||0)<25);}
   sb("経営権取得 10万円","control",null,q.votes<51||q.own<20||(S.influence||0)<60||S.money<100000);
  }
  const intel=u.intel[f.id];if(intel&&intel.until>=now){const detail=document.createElement("small");detail.textContent="調査："+intel.weakness+" / 競走力 "+intel.strength;row.append(detail);if(u.profile==="diplomat"&&intel.psychology){const psych=document.createElement("div");psych.className="small";psych.textContent="心理分析：野心 "+intel.psychology.ambition+" / 警戒 "+intel.psychology.caution+" / 忠誠 "+intel.psychology.loyalty;row.append(psych);}}
  const btn=(name,type,target,disabled)=>{const b=document.createElement("button");b.textContent=name;b.disabled=disabled||!ready;b.onclick=()=>udAction(type,f.id,target);row.append(b);};
  btn("調査 2.5万","intel",null,false);btn("交渉 3万","mediate",null,false);btn("同盟 4万","alliance",null,(f.relation||0)<15||u.allies.includes(f.id));
  for(const other of S.npcFarms.filter(x=>x.id!==f.id&&!x.acquired)){btn(other.name+"との離間 6万","split",other.id,!intel||intel.until<now);
   if(u.profile==="diplomat"){
    const v=udPlanInfo(f.id,other.id);
    for(const [type,label,disabled] of [["prepare","伏線準備 3.5万",!v?.informed||!!v?.p],["execute","連鎖策略 6.5万 ("+Math.round((v?.chance||0)*100)+"%)",!v?.informed||!v?.mature]]){
     const b=document.createElement("button");b.textContent=other.name+"："+label;b.disabled=!ready||disabled;b.onclick=()=>udScheme(type,f.id,other.id);row.append(b);
    }
    if(v?.p){const status=document.createElement("small");status.textContent="準備完了まで "+Math.max(0,v.p.ready-now)+"週 / 期限 "+Math.max(0,v.p.expires-now)+"週";row.append(status);}
   }
  }
  wrap.append(row);
 }
 const h=document.createElement("div");h.innerHTML="<h3>勢力間関係</h3>"+S.npcFarms.flatMap((a,i)=>S.npcFarms.slice(i+1).map(b=>'<div class="small">'+esc(a.name)+' / '+esc(b.name)+'：'+udRelation(a.id,b.id)+'</div>')).join("")+"<h3>最近の情勢</h3>"+u.history.slice(-8).reverse().map(x=>'<div class="small">'+esc(x.text)+'</div>').join("");wrap.append(h);el.prepend(wrap);
}
// Paid stable work is an alternative to racing, not a free subsidy.
function udWork(){
 const u=underdogState(),now=strategyWeekIndex();if(!u||u.workWeek===now)return false;
 if((S.horses||[]).some(h=>horseActionState(h).raced))return false;
 u.workWeek=now;moneyIn(75000,"厩舎受託業務","週次の厩舎業務");return true;
}
const __udStrategyTick=strategyTick;strategyTick=function(){__udStrategyTick();udTick();};
const __udAutoReplenish=autoReplenish;
autoReplenish=function(){
 if(underdogState()&&S.money<Math.max(4000000,weeklyOperatingCost()*52))return;
 return __udAutoReplenish();
};
const __udEligible=eligible;eligible=function(h,rc){if(underdogState()&&!h.rival&&S.underdog.workWeek===strategyWeekIndex())return false;return __udEligible(h,rc);};
const __udAutoRaceWeek=autoRaceWeek;
autoRaceWeek=function(){
 const u=underdogState();if(!u)return __udAutoRaceWeek();
 const out=__udAutoRaceWeek();
 if(!out&&S.money<3000000)udWork(true);
 return out;
};
window.udWork=udWork;
const __udRenderStrategy=renderStrategy;renderStrategy=function(){__udRenderStrategy();renderUnderdog();};
Object.assign(window,{startUnderdogGame,buildUnderdogState,udAction,udTick,udRelation,udScheme,udPlanInfo,udEconomicMonth,udEconomy,udChange,acquisitionPrice,udStakeQuote,udStakeAction});
if(window.__stableLegacyTest)window.__stableLegacyTest.acquisitionPrice=acquisitionPrice;


/* Facility-based sandbox: optional navigation layer, no heavy assets. */
const UD_PLACES=[
 {id:"track",name:"競馬場",tab:"race",x:0,y:0,desc:"出走・観戦・競走分析"},
 {id:"auction",name:"競り市場",tab:"market",x:1,y:0,desc:"競走馬・繁殖牝馬の取引"},
 {id:"ranch",name:"牧場",tab:"breed",x:2,y:0,desc:"配合・血統研究"},
 {id:"broker",name:"情報屋",tab:"strategy",x:0,y:1,desc:"調査・心理分析・策略"},
 {id:"home",name:"自宅",tab:"home",x:1,y:1,desc:"経営状況・計画"},
 {id:"office",name:"企業本社",tab:"strategy",x:2,y:1,desc:"同盟・株式取得・経営権"},
 {id:"stable",name:"厩舎",tab:"stable",x:0,y:2,desc:"調教・厩舎受託業務"},
 {id:"bank",name:"金融街",tab:"finance",x:1,y:2,desc:"収支・資金管理"},
 {id:"archive",name:"競馬資料館",tab:"record",x:2,y:2,desc:"競走成績・血統史"}
];
function udWorld(){
 const u=underdogState();if(!u)return null;
 if(!u.world||typeof u.world!=="object")u.world={location:"home",visits:0,visited:["home"]};
 const w=u.world;
 if(!UD_PLACES.some(p=>p.id===w.location))w.location="home";
 if(!Array.isArray(w.visited))w.visited=["home"];
 w.visits=Math.max(0,Number(w.visits)||0);
 return w;
}
/* Weekly utility AI: individual agents act for their employer, with bounded real effects. */
const UD_NPC_ROLES=["経営者","調教師","営業担当"];
function udAgents(){
 const w=udWorld();if(!w)return [];
 if(!Array.isArray(w.agents))w.agents=[];
 for(const f of S.npcFarms)for(let i=0;i<UD_NPC_ROLES.length;i++){
  if(i===0&&f.founderId&&w.agents.some(a=>a.farmId===f.id&&a.role===0))continue;
  const id=f.id+":"+i;if(w.agents.some(a=>a.id===id))continue;
  const seed=Array.from(id).reduce((n,ch)=>(n*31+ch.charCodeAt(0))>>>0,7);
  w.agents.push({id,farmId:f.id,name:f.name+" "+UD_NPC_ROLES[i],role:i,ambition:35+seed%61,caution:30+(seed>>>8)%66,location:"home",action:"待機",lastWeek:-1,actions:0});
 }
 for(const a of w.agents)udNpcAge(a);
 return w.agents.filter(a=>!a.retired);
}
// Personal relationships are distinct from corporate diplomacy.
function udPerson(a){
 if(!a)return null;
 if(!a.social||typeof a.social!=="object")a.social={trust:0,loyalty:65,interest:a.role===0?"経営権":a.role===1?"競走実績":"報酬",met:0,lastTalk:-1,contact:false};
 const p=a.social;p.trust=clamp(Number(p.trust)||0,-100,100);p.loyalty=clamp(Number(p.loyalty)||0,0,100);
 return p;
}
function udTalk(id,type){
 const w=udWorld(),a=udAgents().find(x=>x.id===id),now=strategyWeekIndex();
 if(!w||!a||a.location!==w.location||!udCanSpend(1))return false;
 const p=udPerson(a),f=farmById(a.farmId);if(!f||p.lastTalk===now)return false;
 const cost=type==="meet"?0:type==="consult"?10000:type==="offer"?30000:NaN;
 if(!Number.isFinite(cost)||S.money<cost)return false;
 if(type==="consult"&&p.trust<15)return false;
 if(type==="offer"&&(p.trust<35||p.loyalty>55||p.contact||udLoyaltyRecord(a.id).cooldown>now))return false;
 p.lastTalk=now;p.met++;udSpend(1);if(cost)moneyOut(cost,"人脈形成",a.name);
 if(type==="meet"){p.trust=clamp(p.trust+5+Math.floor((100-a.caution)/20),-100,100);udLog(a.name+"と面会。");}
 if(type==="consult"){p.trust=clamp(p.trust+4,-100,100);const u=underdogState();u.intel[f.id]={sourceAgent:a.id,until:now+12,weakness:f.wealth<(f.debt||0)*2?"債務":f.strength>85?"高コスト":"人材依存",strength:f.strength,psychology:udPsychology(f)};udLog(a.name+"から経営情報を取得。");}
 if(type==="offer"){p.contact=true;p.trust=clamp(p.trust+8,-100,100);udLog(a.name+"が協力者になった。");}
 renderAll();autosaveGame("person-talk");return true;
}
function udSocialTick(a,f){
 const p=udPerson(a),e=udEconomy(f);
 const change=e.staff<45?-2:e.staff>80?1:0;
 p.loyalty=clamp(p.loyalty+change-(a.ambition>75&&e.trust<40?1:0),0,100);
 if(p.contact&&p.trust<20){p.contact=false;udRecordWithdrawal(a,"信頼低下");}
}
function udAgentTick(){
 const w=udWorld();if(!w)return false;
 const now=strategyWeekIndex();if(w.agentWeek===now)return false;w.agentWeek=now;
 if(!Array.isArray(w.events))w.events=[];
 const event=(a,s)=>{w.events.push({week:now,agent:a.id,text:s});};
 const farms=S.npcFarms;
 for(const a of udAgents()){
  const f=farmById(a.farmId);if(!f||a.lastWeek===now)continue;
  a.lastWeek=now;a.actions++;
  if(udInsolvent(f)){a.location="home";a.action="再建待機";continue;}
  const cash=Math.max(0,Number(f.wealth)||0),reserve=Math.max(1000000,Math.round(cash*.10));
  const rivals=farms.filter(b=>b!==f&&!b.acquired&&!udInsolvent(b));
  const rival=rivals.slice().sort((b,d)=>udRelation(f.id,b.id)-udRelation(f.id,d.id)||String(b.id).localeCompare(String(d.id)))[0];
  const partner=rivals.slice().sort((b,d)=>udRelation(f.id,d.id)-udRelation(f.id,b.id)||String(b.id).localeCompare(String(d.id)))[0];
  const options=[{place:"home",label:"休息",score:15,run:()=>{}}];
  if(a.role===0){
   options.push({place:"bank",label:"財務見直し",score:cash<5000000?100:22+a.caution*.2,run:()=>{const e=udEconomy(f);e.trust=clamp(e.trust+1,0,100);}});
   if(partner)options.push({place:"office",label:"提携交渉",score:35+a.caution*.3+Math.max(0,udRelation(f.id,partner.id))*.15,run:()=>udChange(f.id,partner.id,2)});
   if(rival&&!f.acquired)options.push({place:"broker",label:"競合調査",score:25+a.ambition*.4+Math.max(0,-udRelation(f.id,rival.id))*.25,run:()=>{if(cash-reserve>=40000){f.wealth-=40000;udChange(f.id,rival.id,-2);}}});
  }else if(a.role===1){
   options.push({place:"stable",label:"調教計画",score:45+(95-f.strength)*.6,run:()=>{if(cash-reserve>=50000){f.wealth-=50000;const e=udEconomy(f);e.staff=clamp(e.staff+1,0,100);}}});
   options.push({place:"track",label:"競走分析",score:40+a.ambition*.25,run:()=>{}});
   options.push({place:"ranch",label:"血統研究",score:30+a.caution*.3,run:()=>{}});
  }else{
   if(partner)options.push({place:"office",label:"取引交渉",score:40+a.caution*.2+Math.max(0,udRelation(f.id,partner.id))*.2,run:()=>udChange(f.id,partner.id,1)});
   options.push({place:"auction",label:"市場調査",score:42+a.ambition*.25,run:()=>{}});
   options.push({place:"archive",label:"業界情報収集",score:35+a.caution*.3,run:()=>{}});
  }
  // Calendar rotation ensures agents can explore alternatives, without perturbing race RNG.
  const choice=options.map((o,i)=>({...o,utility:o.score+((now*17+i*23+a.ambition)%37)})).sort((b,d)=>d.utility-b.utility)[0];
  a.location=choice.place;a.action=choice.label;choice.run();event(a,a.name+"："+a.action);udSocialTick(a,f);
 }
 w.events=w.events.slice(-60);return true;
}
const __udAgentTick=udTick;udTick=function(){__udAgentTick();udAgentTick();};
window.udTick=udTick;
Object.assign(window,{udAgents,udAgentTick});
function udTravel(id){
 const w=udWorld(),p=UD_PLACES.find(p=>p.id===id);if(!w||!p)return false;
 if(w.location!==id){w.location=id;w.visits++;if(!w.visited.includes(id))w.visited.push(id);}
 renderUnderdogWorld();autosaveGame("world-travel");return true;
}
function renderUnderdogWorld(){
 const el=document.getElementById("tab-world");if(!el)return;
 const w=udWorld();el.replaceChildren();
 if(!w){el.textContent="自由行動マップは下剋上モード専用です。";return;}
 const p=UD_PLACES.find(p=>p.id===w.location);
 const head=document.createElement("div");head.className="card";
 const h=document.createElement("h2");h.textContent="競馬都市 — 自由行動";head.append(h);
 const status=document.createElement("p");status.textContent="現在地："+p.name+" / 訪問施設 "+w.visited.length+"/"+UD_PLACES.length+" / "+dateText();head.append(status);
 const life=udLife(),personal=document.createElement("div");personal.className="item";
 personal.textContent="主人公 行動力 "+(6-life.spent)+"/6 / 疲労 "+life.fatigue+"/100 / 生活費 週1万円 / 累計 "+yen(life.livingTotal);
 const rest=document.createElement("button");rest.textContent="休息（行動力1・疲労-25）";rest.disabled=life.spent>=6||life.fatigue===0;rest.onclick=()=>udRest();personal.append(rest);head.append(personal);
 const grid=document.createElement("div");grid.style.cssText="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:12px 0";
 for(const place of UD_PLACES){
  const b=document.createElement("button");b.className=place.id===w.location?"primary":"";b.style.cssText="min-height:76px;white-space:normal;overflow-wrap:anywhere";
  b.textContent=place.name+(place.id===w.location?"（現在地）":"");b.onclick=()=>udTravel(place.id);grid.append(b);
 }
 head.append(grid);
 const people=udAgents().filter(a=>a.location===p.id);
 const roster=document.createElement("div");roster.className="item";
 const title=document.createElement("h3");title.textContent="現在の滞在者 "+people.length+"人";roster.append(title);
 for(const a of people){
 const p=udPerson(a),line=document.createElement("div");line.className="item";
 const info=document.createElement("div");info.textContent=a.name+" / "+a.action+" / 信頼 "+p.trust+(p.contact?" / 協力者":"");line.append(info);
 if(p.met>0){const details=document.createElement("small");details.textContent="関心："+p.interest+" / 忠誠 "+(p.trust>=15?p.loyalty:"未調査")+" / 野心 "+(p.trust>=15?a.ambition:"未調査");line.append(details);}
 for(const [type,label,locked] of [["meet","面会",false],["consult","情報相談 1万円",p.trust<15],["offer","協力依頼 3万円",p.trust<35||p.loyalty>55||p.contact||udLoyaltyRecord(a.id).cooldown>strategyWeekIndex()]]){
 const b=document.createElement("button");b.textContent=label;b.disabled=locked||!farmById(a.farmId)||p.lastTalk===strategyWeekIndex()||!udCanSpend(1);b.onclick=()=>udTalk(a.id,type);line.append(b);}
 renderUdPoliticsPerson(line,a);roster.append(line);
 }
 if(!people.length){const line=document.createElement("div");line.textContent="滞在者なし";roster.append(line);}
 head.append(roster);
 const news=document.createElement("div");news.className="item";const nh=document.createElement("h3");nh.textContent="都市の動き";news.append(nh);
 for(const e of (w.events||[]).slice(-6).reverse()){const line=document.createElement("div");line.className="small";line.textContent=e.text;news.append(line);}head.append(news);
 const desc=document.createElement("p");desc.textContent=p.desc;head.append(desc);
 const open=document.createElement("button");open.textContent=p.name+"の機能を開く";open.onclick=()=>showTab(p.tab);head.append(open);
 renderUnderdogCareer(head);
 renderUdPolitics(head);
 const next=document.createElement("button");next.textContent="次の週へ";next.onclick=()=>{nextWeek();renderUnderdogWorld();};head.append(next);
 const note=document.createElement("p");note.className="small";note.textContent="施設間移動は無料・時間消費なし。既存の週次制限は各行動に適用されます。";head.append(note);
 el.append(head);
}
const __udWorldRenderAll=renderAll;renderAll=function(){__udWorldRenderAll();renderUnderdogWorld();};
const __udWorldShowTab=showTab;showTab=function(name){__udWorldShowTab(name);if(name==="world")renderUnderdogWorld();};
window.showTab=showTab;window.renderAll=renderAll;uiActions.showTab=showTab;uiActions.renderAll=renderAll;
Object.assign(window,{udWorld,udTravel,renderUnderdogWorld});

/* Personal time economy: shared weekly action budget, fatigue and household ledger. */
function udLife(){
 const u=underdogState();if(!u)return null;
 const now=strategyWeekIndex();
 if(!u.life||typeof u.life!=="object")u.life={week:now,spent:0,fatigue:0,lastCharge:-1,livingTotal:0};
 const l=u.life;
 if(l.week!==now){l.week=now;l.spent=0;}
 l.spent=clamp(Number(l.spent)||0,0,6);l.fatigue=clamp(Number(l.fatigue)||0,0,100);
 l.livingTotal=Math.max(0,Number(l.livingTotal)||0);
 return l;
}
function udCanSpend(cost){const l=udLife();return !l||(l.spent+cost<=6&&l.fatigue+cost*5<=100);}
function udSpend(cost){const l=udLife();if(l){l.spent+=cost;l.fatigue=clamp(l.fatigue+cost*5,0,100);}}
function udRest(){
 const l=udLife();if(!l||l.spent>=6||l.fatigue===0)return false;
 l.spent++;l.fatigue=Math.max(0,l.fatigue-25);renderAll();autosaveGame("personal-rest");return true;
}
function udLivingTick(){
 const l=udLife(),now=strategyWeekIndex();if(!l||l.lastCharge===now)return false;
 l.lastCharge=now;const fee=10000;moneyOut(fee,"生活費","主人公の週次生活費");l.livingTotal+=fee;
 l.fatigue=Math.max(0,l.fatigue-25);return true;
}
const __udLifeTick=udTick;udTick=function(){__udLifeTick();udLivingTick();};
const __udLifeAction=udAction;udAction=function(...args){if(!udCanSpend(1))return false;const ok=__udLifeAction(...args);if(ok){udSpend(1);renderUnderdogWorld();}return ok;};
const __udLifeScheme=udScheme;udScheme=function(...args){if(!udCanSpend(2))return false;const ok=__udLifeScheme(...args);if(ok){udSpend(2);renderUnderdogWorld();}return ok;};
const __udLifeStake=udStakeAction;udStakeAction=function(...args){if(!udCanSpend(1))return false;const ok=__udLifeStake(...args);if(ok){udSpend(1);renderUnderdogWorld();}return ok;};
const __udLifeWork=udWork;udWork=function(){if(!udCanSpend(3))return false;const ok=__udLifeWork();if(ok)udSpend(3);return ok;};
// Owner supervision costs one point for active training, rest remains available.
const __udLifeTrain=train;train=function(id,type,...args){if(type!=="rest"&&!udCanSpend(1))return false;const ok=__udLifeTrain(id,type,...args);if(ok&&type!=="rest")udSpend(1);return ok;};
const __udLifeRace=enterRace;enterRace=function(...args){if(!udCanSpend(2))return false;const ok=__udLifeRace(...args);if(ok)udSpend(2);return ok;};
Object.assign(window,{udLife,udCanSpend,udRest,udLivingTick,udTick,udAction,udScheme,udStakeAction,udWork,train,enterRace});
uiActions.train=train;uiActions.enterRace=enterRace;

Object.assign(window,{udPerson,udTalk});

/* Career: optional employment alongside ownership, with real employer payroll. */
const UD_CAREER_GRADES=[
 {name:"受託業務",pay:75000,place:"stable"},
 {name:"厩務員",pay:90000,place:"stable"},
 {name:"調教師",pay:140000,place:"stable"},
 {name:"企業幹部",pay:220000,place:"office"}
];
function udCareer(){
 const u=underdogState();if(!u)return null;
 if(!u.career||typeof u.career!=="object")u.career={rank:0,employer:null,tenure:0,experience:0,earnings:0,independent:false,lastChange:-1};
 const c=u.career;
 c.rank=clamp(Math.floor(Number(c.rank)||0),0,3);
 for(const key of ["tenure","experience","earnings"])c[key]=Math.max(0,Math.floor(Number(c[key])||0));
 c.lastChange=Number.isFinite(c.lastChange)?c.lastChange:-1;
 c.independent=c.independent===true;
 const f=c.employer?farmById(c.employer):null;
 if(!f||f.acquired||!c.rank){c.rank=0;c.employer=null;c.tenure=0;}
 return c;
}
function udCareerSupervisor(id){return udAgents().find(a=>a.farmId===id&&a.role===0);}
function udCareerInfo(){
 const c=udCareer();if(!c)return null;
 const grade=UD_CAREER_GRADES[c.rank],f=c.employer?farmById(c.employer):null;
 const a=f?udCareerSupervisor(f.id):null;
 return {name:c.rank?grade.name:c.independent?"独立経営者":"無職・受託",pay:!c.rank&&c.independent?100000:grade.pay,place:grade.place,employer:f,trust:a?udPerson(a).trust:0};
}
function udCareerCheck(kind,id){
 const c=udCareer(),w=udWorld(),now=strategyWeekIndex();
 if(!c||!w)return "下剋上モード専用";
 if(w.location!=="office")return "企業本社へ移動";
 if(c.lastChange===now)return "職業変更は週1回";
 if(!udCanSpend(1))return "行動力不足";
 const f=id?farmById(id):null;
 const boss=f?udCareerSupervisor(f.id):null;
 const trust=boss?udPerson(boss).trust:0;
 const current=udCareerInfo();
 if(kind==="apply"){
  if(!f||f.acquired||udInsolvent(f)||!boss||c.employer===f.id)return "雇用先を選択";
  if((f.relation||0)<-20||trust<(c.rank?25:10))return "経営者の信頼が不足（就職10・転職25）";
  if(f.wealth<UD_CAREER_GRADES[1].pay*4)return "雇用先の資金不足";
 }else if(kind==="promote"){
  if(!c.rank||c.rank>=3||udInsolvent(current.employer))return "昇進対象外";
  const weeks=c.rank===1?4:12,required=c.rank===1?15:30;
  if(c.tenure<weeks||current.trust<required)return "勤務"+weeks+"週・上司の信頼"+required+"が必要";
  if(current.employer.wealth<UD_CAREER_GRADES[c.rank+1].pay*4)return "雇用先の資金不足";
 }else if(kind==="quit"){
  if(!c.rank)return "雇用されていない";
 }else if(kind==="independent"){
  if(c.independent||c.rank!==3||c.tenure<20||S.money<2000000)return "幹部・勤務通算20週（現職企業）・資金200万円が必要";
 }else return "不明な操作";
 return "";
}
function udCareerAction(kind,id){
 if(udCareerCheck(kind,id))return false;
 const c=udCareer(),old=udCareerInfo();
 if(kind==="apply"){
  c.employer=id;c.rank=1;c.tenure=0;
  udLog((old.employer?"転職：":"就職：")+farmById(id).name+"の厩務員");
 }else if(kind==="promote"){
  c.rank++;udLog("昇進："+UD_CAREER_GRADES[c.rank].name);
 }else if(kind==="quit"){
  c.employer=null;c.rank=0;c.tenure=0;udLog(old.employer.name+"を退職");
 }else if(kind==="independent"){
  moneyOut(500000,"独立準備費","受託事業の開業");c.independent=true;c.employer=null;c.rank=0;c.tenure=0;
  S.influence=clamp((S.influence||0)+5,0,100);udLog("独立：自身の牧場経営と受託事業に専念");
 }
 c.lastChange=strategyWeekIndex();udSpend(1);renderAll();autosaveGame("career-change");return true;
}
function udCareerWorkCheck(){
 const u=underdogState(),c=udCareer(),i=udCareerInfo();if(!u||!c)return "下剋上モード専用";
 if(u.workWeek===strategyWeekIndex()||S.horses.some(h=>horseActionState(h).raced))return "勤務済み・出走済み";
 if(!udCanSpend(3))return "行動力・疲労";
 if(c.rank&&udWorld().location!==i.place)return "勤務地へ移動";
 if(i.employer&&(udInsolvent(i.employer)||i.employer.wealth<i.pay))return "雇用先の給与資金不足・事業停止";
 return "";
}
// All old work entry points and automatic operation share one weekly work lock.
udWork=function(automatic=false){
 if(udCareerWorkCheck())return false;
 const u=underdogState(),c=udCareer(),i=udCareerInfo();
 u.workWeek=strategyWeekIndex();udSpend(3);
 if(i.employer){
  i.employer.wealth-=i.pay;c.tenure++;c.experience++;
  const boss=udCareerSupervisor(i.employer.id),p=udPerson(boss);
  if(p)p.trust=clamp(p.trust+2,-100,100);
  moneyIn(i.pay,"給与",i.employer.name+" / "+i.name);
 }else moneyIn(i.pay,"厩舎受託業務",i.name);
 c.earnings+=i.pay;if(!automatic)autosaveGame("career-work");return true;
};
function renderUnderdogCareer(container){
 const c=udCareer(),i=udCareerInfo();if(!c||!i)return;
 const section=document.createElement("div");section.className="item";
 const h=document.createElement("h3");h.textContent="職業・キャリア";section.append(h);
 const info=document.createElement("p");
 info.textContent=i.name+(i.employer?" / "+i.employer.name:"")+" / 週給 "+yen(i.pay)+" / 現職勤務 "+c.tenure+"週 / 雇用経験 "+c.experience+"週 / 勤労収入 "+yen(c.earnings)+(i.employer?" / 上司の信頼 "+i.trust:"");section.append(info);
 const button=(label,reason,fn)=>{const b=document.createElement("button");b.textContent=label+(reason?"（"+reason+"）":"");b.disabled=!!reason;b.onclick=fn;section.append(b);};
 const w=udWorld();
 if(w.location===i.place)button("勤務 "+yen(i.pay)+"（行動力3）",udCareerWorkCheck(),()=>{if(udWork())renderAll();});
 if(w.location==="office"){
  for(const f of S.npcFarms.filter(f=>!f.acquired&&f.id!==c.employer))
   button((c.rank?"転職：":"就職：")+f.name,udCareerCheck("apply",f.id),()=>udCareerAction("apply",f.id));
  if(c.rank){
   if(c.rank<3)button("昇進申請",udCareerCheck("promote"),()=>udCareerAction("promote"));
   if(!c.independent&&c.rank===3)button("独立（準備費50万円）",udCareerCheck("independent"),()=>udCareerAction("independent"));
   button("退職",udCareerCheck("quit"),()=>udCareerAction("quit"));
  }
 }else{
  const hint=document.createElement("p");hint.className="small";hint.textContent="就職・転職・昇進・退職・独立は企業本社で行えます。";section.append(hint);
 }
 container.append(section);
}
Object.assign(window,{udCareer,udCareerInfo,udCareerCheck,udCareerAction,udCareerWorkCheck,udWork});

/* Corporate politics: persistent factions, a labor market and abstract insider operations. */
const UD_PLAYER_EMPLOYER="@player",UD_FREE_AGENT="@free";
function udPolitics(){
 const w=udWorld();if(!w)return null;
 if(!w.politics||typeof w.politics!=="object")w.politics={month:-1,payWeek:-1,actionWeek:-1,factions:{},ties:{},plans:{},events:[],attempts:0,success:0};
 return w.politics;
}
function udJob(a){
 if(!a.job||typeof a.job!=="object")a.job={origin:a.farmId,since:strategyWeekIndex(),moves:0,cash:0,pressure:0,faction:"経営派"};
 return a.job;
}
function udEmployerName(a){
 if(a.farmId===UD_PLAYER_EMPLOYER)return "自牧場";
 if(a.farmId===UD_FREE_AGENT)return "フリー";
 return farmById(a.farmId)?.name||"所属なし";
}
function udPoliticalLog(message){
 const p=udPolitics();p.events.push({week:strategyWeekIndex(),text:message});p.events=p.events.slice(-60);udLog(message);
}
function udFactionInfo(id){
 const p=udPolitics();if(!p)return null;
 const members=udAgents().filter(a=>a.farmId===id),reform=members.filter(a=>udJob(a).faction==="改革派");
 const score=list=>list.reduce((sum,a)=>sum+(a.role===0?2:1),0);
 const leader=list=>list.slice().sort((a,b)=>b.ambition-a.ambition||a.id.localeCompare(b.id))[0]?.id||null;
 const weight=score(members),support=weight?Math.round(score(reform)*100/weight):0;
 return {members:members.length,reform:reform.length,management:members.length-reform.length,support,leader:leader(reform),tension:p.factions[id]?.tension||0};
}
function udFactionMonth(){
 const p=udPolitics(),now=strategyWeekIndex();if(!p||p.month===Math.floor(now/4))return false;
 p.month=Math.floor(now/4);
 for(const f of S.npcFarms.filter(f=>!f.acquired)){
  const members=udAgents().filter(a=>a.farmId===f.id),e=udEconomy(f);
  // Coworker affinities evolve independently of the player's reputation.
  for(let i=0;i<members.length;i++)for(let j=i+1;j<members.length;j++){
   const a=members[i],b=members[j],key=udPair(a.id,b.id);
   const compatible=Math.abs(a.ambition-b.ambition)+Math.abs(a.caution-b.caution)<45;
   const shared=udJob(a).faction===udJob(b).faction;
   p.ties[key]=clamp((p.ties[key]||0)+(compatible?2:-1)+(shared?1:-1),-30,30);
  }
  const next=members.map(a=>{
   const j=udJob(a),social=udPerson(a);if(a.role===0)return "経営派";
   const peer=members.filter(b=>b!==a&&udJob(b).faction==="改革派").reduce((n,b)=>n+Math.max(0,p.ties[udPair(a.id,b.id)]||0),0);
   const pressure= a.ambition*.45+(100-social.loyalty)*.6+(100-e.trust)*.25+j.pressure+Math.min(10,peer/3)-a.caution*.15;
   return pressure>=(j.faction==="改革派"?53:61)?"改革派":"経営派";
  });
  members.forEach((a,i)=>{const j=udJob(a);j.faction=next[i];j.pressure=Math.max(0,j.pressure-3);});
  const info=udFactionInfo(f.id),old=p.factions[f.id]?.tension||0;
  const target=info.support*1.2+Math.max(0,60-e.staff)*.6;
  const tension=clamp(Math.round(old*.55+target*.45),0,100);
  p.factions[f.id]={tension};
  if(tension>=45){e.trust=clamp(e.trust-2,0,100);e.staff=clamp(e.staff-1,0,100);}
  if(old<45&&tension>=45)udPoliticalLog(f.name+"：改革派と経営派の対立が表面化。");
 }
 return true;
}
function udHiringFee(a){return a.role===1?180000:120000;}
function udHiringWage(a){return a.role===1?90000:60000;}
function udMoveTalent(a,destination){
 const from=farmById(a.farmId),to=farmById(destination),old=udEmployerName(a),j=udNpcCareer(a),social=udPerson(a);
 if(from){const e=udEconomy(from);e.staff=clamp(e.staff-5,0,100);e.trust=clamp(e.trust-2,0,100);if(a.role===1)from.strength=Math.max(45,from.strength-1);}
 a.farmId=destination;j.since=strategyWeekIndex();j.moves++;j.pressure=0;j.faction="経営派";j.service=0;if(a.role!==0)j.rank=Math.min(2,j.rank);
 social.contact=false;social.loyalty=65;
 if(to){const e=udEconomy(to);e.staff=clamp(e.staff+4,0,100);if(a.role===1)to.strength=Math.min(100,to.strength+1);}
 a.location=destination===UD_FREE_AGENT?"home":a.role===1?"stable":"office";a.action="所属変更";
 const p=udPolitics();delete p.plans[a.id];const loyalty=udLoyaltyRecord(a.id);loyalty.pending=null;loyalty.protectedUntil=-1;
 udPoliticalLog(a.name+"："+old+" → "+udEmployerName(a));
}
function udLaborMonth(){
 const p=udPolitics(),now=strategyWeekIndex();if(!p||p.laborWeek===Math.floor(now/4))return false;
 p.laborWeek=Math.floor(now/4);
 const agents=udAgents(),farms=S.npcFarms.filter(f=>!f.acquired);
 const candidates=agents.filter(a=>{
  const f=farmById(a.farmId),j=udJob(a),social=udPerson(a);
  return a.role!==0&&a.farmId!==UD_PLAYER_EMPLOYER&&now-j.since>=12&&
   (a.farmId===UD_FREE_AGENT||(f&&!f.acquired&&social.loyalty<=50&&(udEconomy(f).staff<65||udFactionInfo(f.id).tension>=45)));
 }).sort((a,b)=>udPerson(a).loyalty-udPerson(b).loyalty||b.ambition-a.ambition||a.id.localeCompare(b.id));
 for(const a of candidates){
  const from=farmById(a.farmId),fee=udHiringFee(a);
  const options=farms.filter(f=>f.id!==a.farmId&&!udInsolvent(f)&&f.wealth>=1000000+fee&&agents.filter(b=>b.farmId===f.id&&b.role===a.role).length<2)
   .map(f=>({f,score:udEconomy(f).staff*.55+udEconomy(f).trust*.45+(agents.some(b=>b.farmId===f.id&&b.role===a.role)?0:15)}))
   .sort((a,b)=>b.score-a.score||String(a.f.id).localeCompare(String(b.f.id)));
  const best=options[0],current=from?(udEconomy(from).staff+udEconomy(from).trust)/2:0;
  if(!best||best.score<current+12)continue;
  best.f.wealth-=fee;udJob(a).cash+=fee;udMoveTalent(a,best.f.id);return true;
 }
 return false;
}
function udPoachCheck(a){
 const p=udPolitics(),w=udWorld();if(!p||!a||a.retired||!w)return "対象外";
 const social=udPerson(a),f=farmById(a.farmId);
 if(a.role===0||a.farmId===UD_PLAYER_EMPLOYER||(!f&&a.farmId!==UD_FREE_AGENT)||f?.acquired)return "対象外";
 if(a.location!==w.location)return "同じ施設で交渉";
 if(udLoyaltyRecord(a.id).cooldown>strategyWeekIndex())return "離反後の再雇用待機中";
 if(p.actionWeek===strategyWeekIndex()||social.lastTalk===strategyWeekIndex()||!udCanSpend(2))return "週次行動制限";
 if(f&&(!social.contact||social.trust<45||social.loyalty>55))return "協力者・信頼45・忠誠55以下";
 if(udAgents().filter(b=>b.farmId===UD_PLAYER_EMPLOYER).length>=2)return "雇用上限2人";
 if(S.money<udHiringFee(a)+udHiringWage(a)*4)return "契約金＋4週分の給与が必要";
 return "";
}
function udPoach(id){
 const a=udAgents().find(a=>a.id===id);if(udPoachCheck(a))return false;
 const p=udPolitics(),fee=udHiringFee(a);
 moneyOut(fee,"人材獲得",a.name);udJob(a).cash+=fee;
 p.actionWeek=strategyWeekIndex();udSpend(2);udMoveTalent(a,UD_PLAYER_EMPLOYER);
 renderAll();autosaveGame("npc-poach");return true;
}
function udStaffTick(){
 const p=udPolitics(),now=strategyWeekIndex();if(!p||p.payWeek===now)return false;
 p.payWeek=now;
 for(const a of udAgents().filter(a=>a.farmId===UD_PLAYER_EMPLOYER)){
  // The first paycheck is due at the end of the recruitment week.
  const wage=udHiringWage(a);if(S.money<wage){udMoveTalent(a,UD_FREE_AGENT);const r=udLoyaltyRecord(a.id);r.departures++;r.last={week:now,kind:"給与未払い"};r.cooldown=now+12;continue;}
  moneyOut(wage,"雇用人件費",a.name);const j=udNpcCareer(a),social=udPerson(a);j.cash+=wage;j.service++;j.experience++;social.loyalty=clamp(social.loyalty+(S.money>=wage*4?1:-2),0,100);a.lastWeek=now;a.actions++;
  if(a.role===1){for(const h of S.horses){if(!h.injury)h.condition=clamp((Number(h.condition)||0)+2,0,100);}a.action="自牧場の調教支援";}
  else{if(now%4===0)S.influence=clamp((S.influence||0)+1,0,100);a.action="自牧場の営業支援";}
 }
 return true;
}
function udReleaseStaff(id){
 const a=udAgents().find(a=>a.id===id),p=udPolitics(),w=udWorld();
 if(!p||!a||a.farmId!==UD_PLAYER_EMPLOYER||w.location!=="office"||p.actionWeek===strategyWeekIndex()||!udCanSpend(1))return false;
 p.actionWeek=strategyWeekIndex();udSpend(1);udMoveTalent(a,UD_FREE_AGENT);renderAll();autosaveGame("npc-release");return true;
}
function udInsideInfo(id){
 const p=udPolitics(),a=udAgents().find(a=>a.id===id),f=a&&farmById(a.farmId),now=strategyWeekIndex();
 if(!p||!a||!f||f.acquired||udInsolvent(f)||a.role===0)return null;
 const social=udPerson(a),plan=p.plans[id],info=udFactionInfo(f.id),u=underdogState();
 const valid=!!(plan&&plan.farmId===f.id&&plan.expires>=now);
 const chance=clamp(.35+social.trust/200+(100-social.loyalty)/300+info.tension/350-a.caution/350-u.suspicion/250,.15,.85);
 return {ready:valid&&plan.ready<=now,valid,chance,plan:valid?plan:null};
}
function udInsideCheck(a,kind){
 const p=udPolitics(),w=udWorld(),v=a&&udInsideInfo(a.id);
 if(!p||!v)return "対象外";
 const social=udPerson(a),cost=kind==="prepare"?30000:kind==="execute"?50000:Infinity;
 if(a.location!==w.location)return "同じ施設で交渉";
 if(p.actionWeek===strategyWeekIndex()||social.lastTalk===strategyWeekIndex()||!udCanSpend(2))return "週次行動制限";
 if(!social.contact||social.trust<35||social.loyalty>55)return "協力者・信頼35・忠誠55以下";
 if(S.money<cost)return "資金不足";
 if(kind==="prepare"&&v.valid)return "準備済み";
 if(kind==="execute"&&!v.ready)return "準備後2週待機";
 return "";
}
function udInside(id,kind){
 const a=udAgents().find(a=>a.id===id);if(udInsideCheck(a,kind))return false;
 const p=udPolitics(),u=underdogState(),f=farmById(a.farmId),social=udPerson(a),now=strategyWeekIndex(),v=udInsideInfo(id);
 p.actionWeek=now;udSpend(2);moneyOut(kind==="prepare"?30000:50000,"社内政治",a.name);
 if(kind==="prepare"){p.plans[id]={farmId:f.id,ready:now+2,expires:now+6};udLog(a.name+"と社内の改革提案を準備。");}
 else{
  delete p.plans[id];p.attempts++;
  // Local deterministic roll keeps the main race simulation RNG untouched.
  const roll=(Array.from(id+":"+now).reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619)>>>0,2166136261)>>>0)/4294967296;
  if(roll<v.chance){
   p.success++;const j=udJob(a),e=udEconomy(f);j.pressure=clamp(j.pressure+24,0,40);
   j.faction="改革派";e.trust=clamp(e.trust-6,0,100);e.staff=clamp(e.staff-3,0,100);
   p.factions[f.id]={tension:clamp(udFactionInfo(f.id).tension+15,0,100)};
   udPoliticalLog(f.name+"：改革提案をめぐり経営陣の信用が低下。");
  }else{
   social.contact=false;social.trust=clamp(social.trust-20,-100,100);
   u.suspicion=clamp(u.suspicion+20,0,100);changeRelation(f,-15,"内部工作発覚");
   udPoliticalLog(f.name+"：内部工作が発覚。協力関係を喪失。");
  }
 }
 renderAll();autosaveGame("npc-inside");return true;
}
function udPoliticsTick(){
 const p=udPolitics();if(!p)return false;
 udAutonomousNpcRace();udStaffTick();
 const now=strategyWeekIndex();
 for(const [id,plan] of Object.entries(p.plans))if(plan.expires<now)delete p.plans[id];
 if(now%4===0){udMacroMonth();udFactionMonth();udNpcCareerMonth();udReorgMonth();udLaborMonth();udStartupMonth();udNpcHorseMonth();udHorseMarketMonth();udCapitalMonth();udBoardMonth();udLoyaltyMonth();udGenerationRecruitMonth();}
 return true;
}
const __udPoliticsTick=udTick;udTick=function(){__udPoliticsTick();udPoliticsTick();};
window.udTick=udTick;
function renderUdPoliticsPerson(line,a){
 const social=udPerson(a),j=udJob(a),career=udNpcCareerInfo(a);
 const details=document.createElement("div");details.className="small";
 details.textContent="所属："+udEmployerName(a)+" / "+udNpcAge(a)+"歳 / "+career.title+(social.trust>=15?" / "+j.faction+" / 経験 "+career.experience+"週":"")+(career.founder?" / 創業者":"");line.append(details);
 if(a.farmId===UD_PLAYER_EMPLOYER)return;
 renderUdLoyalty(line,a);
 const add=(label,reason,fn)=>{const b=document.createElement("button");b.textContent=label;b.disabled=!!reason;b.title=reason;b.onclick=fn;line.append(b);};
 if(a.role!==0){add("引き抜き "+yen(udHiringFee(a)),udPoachCheck(a),()=>udPoach(a.id));
  const v=udInsideInfo(a.id);if(v){add("改革工作準備 3万円",udInsideCheck(a,"prepare"),()=>udInside(a.id,"prepare"));add("改革工作実行 5万円",udInsideCheck(a,"execute"),()=>udInside(a.id,"execute"));if(social.contact){const hint=document.createElement("small");hint.textContent=" / 成功見込 "+Math.round(v.chance*100)+"%"+(v.valid?" / "+(v.ready?"実行可能":"あと"+(v.plan.ready-strategyWeekIndex())+"週"):" / 未準備");line.append(hint);}}
 }
}
function renderUdPolitics(container){
 const p=udPolitics();if(!p)return;
 const section=document.createElement("div");section.className="item";
 const h=document.createElement("h3");h.textContent="企業内派閥・人材市場";section.append(h);
 for(const f of S.npcFarms.filter(f=>!f.acquired)){
  const i=udFactionInfo(f.id),line=document.createElement("div");line.className="small";
  line.textContent=f.name+(f.startup?"（新興企業）":"")+"：経営派 "+i.management+"人 / 改革派 "+i.reform+"人 / 改革派支持 "+i.support+"% / 対立 "+i.tension+"/100"+(i.leader?" / 改革派代表："+(udAgents().find(a=>a.id===i.leader)?.name||"不明"):"");renderUdBoard(line,f);renderUdReorg(line,f);renderUdNpcHorses(line,f);renderUdCapital(line,f,false);section.append(line);
 }
 renderUdHorseMarket(section);renderUdGeneration(section);renderUdMacro(section);
 const staff=udAgents().filter(a=>a.farmId===UD_PLAYER_EMPLOYER);
 const payroll=document.createElement("p");payroll.textContent="自牧場の雇用 "+staff.length+"/2人 / 週給合計 "+yen(staff.reduce((sum,a)=>sum+udHiringWage(a),0));section.append(payroll);
 for(const a of staff){const line=document.createElement("div");line.textContent=a.name+" / "+UD_NPC_ROLES[a.role]+" ";const b=document.createElement("button");b.textContent="契約解除";b.disabled=udWorld().location!=="office"||p.actionWeek===strategyWeekIndex()||!udCanSpend(1);b.onclick=()=>udReleaseStaff(a.id);line.append(b);renderUdLoyalty(line,a);section.append(line);}
 for(const e of p.events.slice(-5).reverse()){const line=document.createElement("div");line.className="small";line.textContent=e.text;section.append(line);}
 container.append(section);
}
Object.assign(window,{udPolitics,udJob,udFactionInfo,udFactionMonth,udLaborMonth,udPoachCheck,udPoach,udStaffTick,udReleaseStaff,udInsideInfo,udInside,udPoliticsTick});

/* Autonomous NPC careers: payroll, promotions, savings and financed startups. */
const UD_NPC_RANKS=["","担当者","主任","部門幹部","経営者"];
const UD_NPC_MONTHLY_PAY=[0,280000,420000,620000,0];
const UD_NPC_STARTUP_LIMIT=3,UD_NPC_STARTUP_CAPITAL=5000000,UD_NPC_STARTUP_FEE=1000000;
function udNpcCareer(a){
 if(!a)return null;
 const j=udJob(a);
 if(!Number.isFinite(j.rank))j.rank=a.role===0?4:1;
 j.rank=a.role===0?4:clamp(Math.floor(j.rank),1,3);
 for(const k of ["service","experience","cash","missed","promotions"])j[k]=Number.isFinite(Number(j[k]))?Math.max(0,Math.floor(Number(j[k]))):0;
 return j;
}
function udNpcCareerInfo(a){
 if(!a)return null;
 const j=udNpcCareer(a);
 return {rank:j.rank,title:UD_NPC_RANKS[j.rank],pay:UD_NPC_MONTHLY_PAY[j.rank],service:j.service,experience:j.experience,savings:j.cash,promotions:j.promotions,founder:!!j.founded};
}
function udNpcCareerMonth(){
 const p=udPolitics(),now=strategyWeekIndex(),month=Math.floor(now/4);if(!p||p.careerMonth===month)return false;
 p.careerMonth=month;
 // A monthly salary is transferred out of corporate assets; basic personal expenses
 // are deducted from the employee's account, not from the player's money.
 for(const a of udAgents()){
  const f=farmById(a.farmId),j=udNpcCareer(a);
  if(!f||f.acquired||a.role===0)continue;
  const salary=UD_NPC_MONTHLY_PAY[j.rank],e=udEconomy(f),social=udPerson(a);
  if(udInsolvent(f)||f.wealth<salary+1000000){j.missed++;social.loyalty=clamp(social.loyalty-4,0,100);continue;}
  f.wealth-=salary;j.cash+=salary;j.cash=Math.max(0,j.cash-180000);
  j.service+=4;j.experience+=4;
  // A stable company can promote an experienced employee when a management slot is open.
  const need=j.rank===1?12:28,experience=j.rank===1?12:32;
  const room=udAgents().filter(b=>b!==a&&b.farmId===f.id&&b.role!==0&&udNpcCareer(b).rank===3).length<1;
  if(j.rank<3&&j.service>=need&&j.experience>=experience&&a.ambition>=45&&social.loyalty>=35&&e.trust>=40&&
     f.wealth>=1000000+UD_NPC_MONTHLY_PAY[j.rank+1]*4&&(j.rank===1||room)){
   j.rank++;j.promotions++;e.staff=clamp(e.staff+2,0,100);social.loyalty=clamp(social.loyalty+3,0,100);
   udPoliticalLog(a.name+"："+UD_NPC_RANKS[j.rank]+"へ昇進（"+f.name+"）。");
  }
 }
 return true;
}
function udFoundingCheck(a){
 const p=udPolitics();if(!p||!a||a.retired||a.role===0)return "対象外";
 const j=udNpcCareer(a),f=farmById(a.farmId);
 if(!f||f.acquired||j.founded)return "独立対象外";
 if(S.npcFarms.filter(f=>f.startup===true).length>=UD_NPC_STARTUP_LIMIT)return "設立上限";
 if(j.rank<3||j.experience<48||j.service<28)return "幹部経験・勤務実績不足";
 if(j.cash<UD_NPC_STARTUP_CAPITAL+UD_NPC_STARTUP_FEE)return "開業資金600万円が必要";
 if(a.ambition<75)return "独立志向が不足";
 const social=udPerson(a);
 if(social.loyalty>55&&udFactionInfo(f.id).tension<45&&a.ambition<90)return "現職に満足している";
 return "";
}
function udStartupMonth(){
 const p=udPolitics(),now=strategyWeekIndex(),month=Math.floor(now/4);if(!p||p.startupMonth===month)return false;
 p.startupMonth=month;
 const a=udAgents().filter(a=>!udFoundingCheck(a)).sort((a,b)=>b.ambition-a.ambition||udNpcCareer(b).cash-udNpcCareer(a).cash||a.id.localeCompare(b.id))[0];
 if(!a)return false;
 const j=udNpcCareer(a),source=farmById(a.farmId);
 let n=1;while(farmById("venture-"+n))n++;
 const id="venture-"+n;
 // Founder's savings alone supply capital; no player subsidy or duplication.
 const firm={id,name:"新興牧場 "+n,wealth:UD_NPC_STARTUP_CAPITAL,reputation:clamp(Math.round(source.reputation*.4),20,35),
  strength:clamp(Math.round(source.strength*.65),45,60),g1:0,seasonG1:0,best:"-",relation:0,debt:0,acquired:false,playerEquity:0,distress:false,
  managementHistory:[],startup:true,founderId:a.id,foundingWeek:now,originFarmId:source.id};
 j.cash-=UD_NPC_STARTUP_CAPITAL+UD_NPC_STARTUP_FEE;
 S.npcFarms.push(firm);udMoveTalent(a,id);a.role=0;j.rank=4;j.founded=id;j.service=0;
 a.location="office";a.action="新企業設立";udPerson(a).interest="経営権";
 // New companies enter the existing rivalry and acquisition graph.
 udChange(source.id,id,-10);
 udPoliticalLog(a.name+"が独立："+firm.name+"を設立（資本金"+yen(UD_NPC_STARTUP_CAPITAL)+"）。");
 udAgents();
 return true;
}
Object.assign(window,{udPoliticsTick,udNpcCareer,udNpcCareerInfo,udNpcCareerMonth,udFoundingCheck,udStartupMonth});

/* Board contests: leadership is separate from equity and corporate ownership. */
function udBoardRecord(id){
 const p=udPolitics();if(!p)return null;
 if(!p.boards||typeof p.boards!=="object")p.boards={};
 return p.boards[id]||(p.boards[id]={pending:null,cooldown:-1,changes:0,votes:0,lastResult:null});
}
function udBoardCandidate(f,id=null){
 if(!f||f.acquired)return null;
 return udAgents().filter(a=>a.farmId===f.id&&a.role!==0&&udJob(a).faction==="改革派"&&udNpcCareer(a).rank>=2&&udNpcCareer(a).experience>=12&&(!id||a.id===id))
  .sort((a,b)=>udNpcCareer(b).rank-udNpcCareer(a).rank||b.ambition-a.ambition||a.id.localeCompare(b.id))[0]||null;
}
function udBoardInfo(id){
 const f=farmById(id),p=udPolitics();if(!p||!f||f.acquired||udInsolvent(f))return null;
 const r=udBoardRecord(id),i=udFactionInfo(id),e=udEconomy(f),now=strategyWeekIndex(),pending=r.pending;
 const incumbent=udAgents().find(a=>a.farmId===id&&a.role===0);
 const candidate=udBoardCandidate(f,pending?.candidate||null);
 // Staff faction weight plus independent board confidence. These are simulated
 // voting points, not shareholder equity percentages.
 const base=clamp(i.support+clamp((70-e.trust)*.5,-15,20)+clamp((65-e.staff)*.25,-8,10),0,100);
 const bonus=pending?.backing==="reform"?12:pending?.backing==="management"?-12:0;
 const score=clamp(Math.round(base+bonus),0,100);
 return {incumbent:incumbent?.id||null,candidate:candidate?.id||null,support:i.support,tension:i.tension,score,pending:pending?{...pending}:null,
  cooldown:Math.max(0,r.cooldown-now),changes:r.changes,votes:r.votes,lastResult:r.lastResult};
}
function udBoardSupportCheck(id,side){
 const p=udPolitics(),w=udWorld(),v=udBoardInfo(id),now=strategyWeekIndex();
 if(!p||!v||!["reform","management"].includes(side))return "対象外";
 if(w.location!=="office")return "企業本社へ移動";
 if(!v.pending||v.pending.ready<now||v.pending.backing)return "投票前・一度だけ支援可能";
 if(!v.candidate||v.incumbent!==v.pending.incumbent)return "候補者・経営者が変更済み";
 if(p.actionWeek===now||!udCanSpend(2))return "週次行動制限";
 if(S.money<100000)return "支援費10万円が必要";
 const ally=udAgents().some(a=>a.farmId===id&&udPerson(a).trust>=35&&(side==="reform"?udJob(a).faction==="改革派":udJob(a).faction==="経営派"));
 return ally?"":"支持派閥の信頼35が必要";
}
function udBoardSupport(id,side){
 if(udBoardSupportCheck(id,side))return false;
 const p=udPolitics(),r=udBoardRecord(id);
 r.pending.backing=side;p.actionWeek=strategyWeekIndex();udSpend(2);moneyOut(100000,"派閥支援",farmById(id).name);
 udLog(farmById(id).name+"："+(side==="reform"?"改革派":"経営派")+"を支援。");
 renderAll();autosaveGame("board-support");return true;
}
function udBoardSwap(f,old,next){
 const from=udNpcCareer(old),to=udNpcCareer(next),p=udPolitics(),now=strategyWeekIndex(),role=next.role;
 // Both people keep stable IDs, savings, experience, and their corporate employer.
 // The founder ID, player shareholding and the acquisition ledger are unchanged.
 old.role=role;from.rank=2;from.service=0;from.since=now;from.faction="改革派";from.pressure=10;
 old.location=role===1?"stable":"office";old.action="経営者退任";
 const oldSocial=udPerson(old);oldSocial.loyalty=35;oldSocial.contact=false;oldSocial.interest=role===1?"競走実績":"報酬";
 next.role=0;to.rank=4;to.service=0;to.since=now;to.faction="経営派";to.pressure=0;to.promotions++;
 next.location="office";next.action="経営者就任";
 const newSocial=udPerson(next);newSocial.loyalty=78;newSocial.contact=false;newSocial.interest="経営権";
 delete p.plans[old.id];delete p.plans[next.id];
 const e=udEconomy(f);e.trust=clamp(e.trust+5,0,100);e.staff=clamp(e.staff-2,0,100);
 p.factions[f.id]={tension:20};udPoliticalLog(f.name+"：経営者交代。"+old.name+" → "+next.name);
}
function udBoardMonth(){
 const p=udPolitics(),now=strategyWeekIndex(),month=Math.floor(now/4);
 if(!p||p.boardMonth===month)return false;p.boardMonth=month;
 for(const f of S.npcFarms){
  const r=udBoardRecord(f.id);
  if(f.acquired||udInsolvent(f)){r.pending=null;continue;}
  const v=udBoardInfo(f.id);
  if(r.pending){
   if(now<r.pending.ready)continue;
   const dispute=r.pending,old=udAgents().find(a=>a.id===dispute.incumbent&&a.farmId===f.id&&a.role===0),next=udBoardCandidate(f,dispute.candidate);
   const passed=!!(old&&next&&v.tension>=35&&v.score>=56);
   r.pending=null;r.votes++;r.cooldown=now+24;
   if(passed){udBoardSwap(f,old,next);r.changes++;}
   else{p.factions[f.id]={tension:Math.max(0,v.tension-15)};udPoliticalLog(f.name+"：経営者の続投が決定。");}
   const won=!!dispute.backing&&(passed===(dispute.backing==="reform"));
   if(dispute.backing){
    changeRelation(f,won?12:-8,won?"派閥支援成功":"派閥支援失敗");
    if(won)gainInfluence(3,"経営権争奪で支持派勝利");
   }
   r.lastResult={week:now,passed,score:v.score,incumbent:dispute.incumbent,candidate:dispute.candidate,backing:dispute.backing,won};
   continue;
  }
  if(now<r.cooldown||v.tension<40||v.support<25||v.score<40||!v.incumbent||!v.candidate)continue;
  r.pending={incumbent:v.incumbent,candidate:v.candidate,opened:now,ready:now+4,backing:null};
  udPoliticalLog(f.name+"：改革派が経営者交代を提案。4週後に採決。");
 }
 return true;
}
function renderUdBoard(line,f){
 const v=udBoardInfo(f.id);if(!v)return;
 const boss=udAgents().find(a=>a.id===v.incumbent),candidate=udAgents().find(a=>a.id===v.candidate);
 const status=document.createElement("div");status.className="small";
 status.textContent="現経営者："+(boss?.name||"不在")+(v.pending?" / 交代案："+(candidate?.name||"候補離脱")+" / 改革派票見込 "+v.score+" / 56点必要 / 採決まで "+Math.max(0,v.pending.ready-strategyWeekIndex())+"週"+(v.pending.backing?" / 支援済み":""):v.cooldown?" / 次の審議まで "+v.cooldown+"週":"");
 if(v.lastResult)status.textContent+=" / 前回："+(v.lastResult.passed?"交代":"続投");
 line.append(status);
 if(v.pending&&udWorld().location==="office"){
  for(const [side,label] of [["reform","改革派支援 10万円"],["management","経営派支援 10万円"]]){
   const reason=udBoardSupportCheck(f.id,side),b=document.createElement("button");b.textContent=label+(reason?"（"+reason+"）":"");b.disabled=!!reason;b.onclick=()=>udBoardSupport(f.id,side);line.append(b);
  }
 }
}
Object.assign(window,{udBoardInfo,udBoardRecord,udBoardSupportCheck,udBoardSupport,udBoardMonth});

/* Loyalty and defection: risk, advance warning, paid retention and real rival offers. */
function udLoyaltyRecord(id){
 const p=udPolitics();if(!p)return null;
 if(!p.loyalty||typeof p.loyalty!=="object")p.loyalty={};
 return p.loyalty[id]||(p.loyalty[id]={pending:null,protectedUntil:-1,cooldown:-1,last:null,departures:0,leaks:0,retained:0});
}
function udRivalOffer(a){
 if(!a||a.farmId!==UD_PLAYER_EMPLOYER||a.role===0)return null;
 const agents=udAgents(),fee=udHiringFee(a);
 return S.npcFarms.filter(f=>!f.acquired&&!udInsolvent(f)&&f.wealth>=1000000+fee+UD_NPC_MONTHLY_PAY[2]*4&&agents.filter(b=>b.farmId===f.id&&b.role===a.role).length<2)
  .map(f=>({f,score:udEconomy(f).staff*.55+udEconomy(f).trust*.45+Math.max(0,-(f.relation||0))*.15}))
  .sort((a,b)=>b.score-a.score||String(a.f.id).localeCompare(String(b.f.id)))[0]?.f||null;
}
function udLoyaltyInfo(id){
 const p=udPolitics(),a=udAgents().find(a=>a.id===id);if(!p||!a)return null;
 const r=udLoyaltyRecord(id),social=udPerson(a),j=udNpcCareer(a),u=underdogState(),now=strategyWeekIndex(),f=farmById(a.farmId);
 const staff=a.farmId===UD_PLAYER_EMPLOYER,contact=!!(f&&!f.acquired&&social.contact);
 if(!staff&&!contact)return null;
 const protectedNow=r.protectedUntil>now,offer=staff?udRivalOffer(a):null;
 const payroll=staff?udAgents().filter(b=>b.farmId===UD_PLAYER_EMPLOYER).reduce((n,b)=>n+udHiringWage(b),0):0;
 const risk=staff?
  (100-social.trust)*.43+(100-social.loyalty)*.48+a.ambition*.22+(offer?12:0)+(S.money<payroll*4?15:0):
  social.loyalty*.55+(100-social.trust)*.45+u.suspicion*.35+a.caution*.15+(p.plans[id]?10:0);
 const score=clamp(Math.round(risk-(protectedNow?18:0)),0,100);
 return {kind:staff?"staff":"contact",risk:score,offer:offer?.id||null,pending:r.pending?{...r.pending}:null,protectedUntil:r.protectedUntil,
  eligible:staff?now-j.since>=8:true,departures:r.departures,leaks:r.leaks,retained:r.retained};
}
function udRetentionCheck(id){
 const p=udPolitics(),a=udAgents().find(a=>a.id===id),w=udWorld(),v=udLoyaltyInfo(id),now=strategyWeekIndex();
 if(!p||!v||!a)return "対象外";
 if(v.kind==="staff"?w.location!=="office":a.location!==w.location)return v.kind==="staff"?"企業本社へ移動":"同じ施設で交渉";
 if(p.actionWeek===now||!udCanSpend(1))return "週次行動制限";
 if(v.protectedUntil>now)return "引き留め対応済み（8週）";
 if(S.money<(v.kind==="staff"?120000:50000))return "資金不足";
 return "";
}
function udRetention(id){
 if(udRetentionCheck(id))return false;
 const a=udAgents().find(a=>a.id===id),v=udLoyaltyInfo(id),p=udPolitics(),r=udLoyaltyRecord(id),social=udPerson(a),now=strategyWeekIndex();
 const cost=v.kind==="staff"?120000:50000;
 moneyOut(cost,v.kind==="staff"?"引き留め手当":"協力者フォロー",a.name);udNpcCareer(a).cash+=cost;
 social.trust=clamp(social.trust+12,-100,100);if(v.kind==="staff")social.loyalty=clamp(social.loyalty+15,0,100);
 r.protectedUntil=now+8;p.actionWeek=now;udSpend(1);
 udLog(a.name+"：関係維持のための交渉を実施。");renderAll();autosaveGame("npc-retention");return true;
}
function udRecordWithdrawal(a,reason,leak=false){
 const p=udPolitics(),r=udLoyaltyRecord(a.id),now=strategyWeekIndex(),u=underdogState();
 if(!p||!r||!u)return;
 const plan=p.plans[a.id],f=farmById(a.farmId);
 r.pending=null;r.cooldown=now+12;r.last={week:now,kind:reason};delete p.plans[a.id];
 if(leak){
  r.leaks++;u.suspicion=clamp(u.suspicion+15,0,100);
  if(f){changeRelation(f,-12,"協力者からの情報流出");if(u.intel[f.id]?.sourceAgent===a.id)delete u.intel[f.id];}
  udPoliticalLog(a.name+"が協力関係を解消し、"+(plan?"準備中の工作を暴露。":"協力関係を企業へ報告。"));
 }else udPoliticalLog(a.name+"との協力関係終了："+reason);
}
function udLoyaltyMonth(){
 const p=udPolitics(),now=strategyWeekIndex(),month=Math.floor(now/4);if(!p||p.loyaltyMonth===month)return false;
 p.loyaltyMonth=month;
 for(const a of udAgents()){
  const r=udLoyaltyRecord(a.id),v=udLoyaltyInfo(a.id);
  if(!v){r.pending=null;continue;}
  if(r.pending&&(r.pending.kind!==v.kind||r.pending.employer!==a.farmId))r.pending=null;
  if(r.pending){
   if(now<r.pending.ready)continue;
   r.pending=null;
   if(v.risk<70||(v.kind==="staff"&&!v.offer&&v.risk<85)){
    r.retained++;r.last={week:now,kind:"関係維持"};udPoliticalLog(a.name+"：離反の懸念が解消。");continue;
   }
   if(v.kind==="staff"){
    const destination=v.offer?farmById(v.offer):null,fee=udHiringFee(a);
    if(destination){destination.wealth-=fee;udNpcCareer(a).cash+=fee;}
    udMoveTalent(a,destination?destination.id:UD_FREE_AGENT);
    if(destination){udNpcCareer(a).rank=2;udPerson(a).trust=clamp(udPerson(a).trust-15,-100,100);}
    r.departures++;r.cooldown=now+12;r.last={week:now,kind:destination?"競合へ転職":"自主退職",destination:destination?.id||null};
   }else{
    const social=udPerson(a);social.contact=false;social.trust=clamp(social.trust-25,-100,100);udRecordWithdrawal(a,"情報流出",true);
   }
   continue;
  }
  if(now<r.cooldown||!v.eligible||v.risk<70||(v.kind==="staff"&&!v.offer&&v.risk<85))continue;
  r.pending={kind:v.kind,employer:a.farmId,opened:now,ready:now+4};
  udPoliticalLog(a.name+"："+(v.kind==="staff"?"離職の兆候":"協力関係に不穏な兆候")+"。4週後に再判断。");
 }
 return true;
}
function renderUdLoyalty(line,a){
 const v=udLoyaltyInfo(a.id);if(!v)return;
 const status=document.createElement("div");status.className="small";
 status.textContent="離反リスク "+v.risk+"/100"+(v.pending?" / 離反警告：残り"+Math.max(0,v.pending.ready-strategyWeekIndex())+"週":"")+(v.offer&&v.pending?" / 勧誘先："+(farmById(v.offer)?.name||"不明"):"")+(v.protectedUntil>strategyWeekIndex()?" / 関係維持対応中":"");
 line.append(status);
 const reason=udRetentionCheck(a.id),b=document.createElement("button");b.textContent=(v.kind==="staff"?"引き留め 12万円":"協力者フォロー 5万円")+(reason?"（"+reason+"）":"");b.disabled=!!reason;b.onclick=()=>udRetention(a.id);line.append(b);
}
Object.assign(window,{udLoyaltyInfo,udLoyaltyRecord,udLoyaltyMonth,udRetentionCheck,udRetention});

/* Corporate restructuring: distress, operational insolvency and funded rescue.
   A group affiliation is operating cooperation, not a transfer of legal shares. */
function udReorgRecord(id){
 const p=udPolitics();if(!p)return null;
 if(!p.reorg||typeof p.reorg!=="object")p.reorg={};
 return p.reorg[id]||(p.reorg[id]={status:"normal",streak:0,since:-1,review:-1,parent:null,failures:0,rescues:0,received:0,last:null});
}
function udInsolvent(f){
 if(!f||f.acquired||!underdogState())return false;
 return udPolitics()?.reorg?.[f.id]?.status==="insolvent";
}
function udReorgCritical(f){return f.wealth<2000000||((f.debt||0)>5000000&&(f.debt||0)>f.wealth*2);}
function udReorgAmount(f){return Math.max(2000000,Math.ceil(Math.max(5000000,(f.debt||0)/2+1000000)-f.wealth));}
function udReorgInfo(id){
 const f=farmById(id),r=udReorgRecord(id);if(!f||!r)return null;
 return {...r,status:f.acquired?"acquired":r.status,amount:udReorgAmount(f),critical:udReorgCritical(f)};
}
function udGroupLinked(a,b){
 const p=udPolitics();if(!p)return false;
 if(a.acquired||b.acquired)return false;
 const pa=p.reorg?.[a.id]?.parent,pb=p.reorg?.[b.id]?.parent;
 return pa===b.id||pb===a.id||!!(pa&&pa===pb)||udCapitalLinked(a,b);
}
function udReorgSponsor(f){
 const p=udPolitics(),amount=udReorgAmount(f),r=udReorgRecord(f.id);
 if(amount>30000000)return null;
 // One-level governance groups. A parent cannot simultaneously become a subsidiary.
 if(S.npcFarms.some(b=>!b.acquired&&(p.reorg?.[b.id]?.parent===f.id||udCapitalController(b.id)===f.id)))return null;
 const candidates=S.npcFarms.filter(b=>b!==f&&!b.acquired&&!udInsolvent(b)&&!udReorgCritical(b)&&!p.reorg?.[b.id]?.parent&&!udCapitalController(b.id)&&(!udCapitalController(f.id)||udCapitalController(f.id)===b.id)&&
  b.wealth>=udMacroReserve(20000000)+amount&&(r.parent===b.id||S.npcFarms.filter(c=>!c.acquired&&p.reorg?.[c.id]?.parent===b.id).length<2))
  .sort((a,b)=>(a.id===r.parent?-1:b.id===r.parent?1:0)||udRelation(f.id,b.id)-udRelation(f.id,a.id)||b.wealth-a.wealth||String(a.id).localeCompare(String(b.id)));
 return candidates[0]||null;
}
function udReorgDeclare(f){
 const p=udPolitics(),u=underdogState(),r=udReorgRecord(f.id),now=strategyWeekIndex(),e=udEconomy(f);
 r.status="insolvent";r.since=now;r.review=now+4;r.failures++;r.last={week:now,kind:"事業停止"};
 f.distress=true;f.strength=Math.max(45,f.strength-3);e.trust=clamp(e.trust-12,0,100);e.staff=clamp(e.staff-8,0,100);
 u.allies=u.allies.filter(id=>id!==f.id);u.coalition=(u.coalition||[]).filter(id=>id!==f.id);
 if(p.boards?.[f.id])p.boards[f.id].pending=null;
 for(const [id,plan] of Object.entries(p.plans))if(plan.farmId===f.id)delete p.plans[id];
 // Release one employee, retaining the exact person ID and employment history.
 const a=udAgents().filter(a=>a.farmId===f.id&&a.role!==0).sort((a,b)=>udPerson(a).loyalty-udPerson(b).loyalty||a.id.localeCompare(b.id))[0];
 if(a)udMoveTalent(a,UD_FREE_AGENT);
 for(const b of S.npcFarms)if(p.reorg?.[b.id]?.parent===f.id)p.reorg[b.id].parent=null;
 udPoliticalLog(f.name+"：資金繰り破綻、事業停止。再建スポンサーを募集。");
}
function udReorgRecover(f,amount,parent,kind){
 const r=udReorgRecord(f.id),e=udEconomy(f),now=strategyWeekIndex();
 f.wealth+=amount;r.received+=amount;r.rescues++;r.status="recovering";r.since=now;r.review=now+8;r.streak=0;r.parent=parent||null;r.last={week:now,kind,amount};
 e.trust=clamp(e.trust+8,0,100);e.staff=clamp(e.staff+3,0,100);f.distress=f.wealth<4500000;
 if(parent)udChange(f.id,parent,30);
 udPoliticalLog(f.name+"："+kind+"。再建資金 "+yen(amount)+"。");
}
function udReorgCheck(id){
 const f=farmById(id),p=udPolitics(),w=udWorld();if(!p||!f||!udInsolvent(f))return "事業停止企業のみ";
 if(w.location!=="office")return "企業本社へ移動";
 if(p.actionWeek===strategyWeekIndex()||!udCanSpend(2))return "週次行動制限";
 if(S.money<udReorgAmount(f))return "再建資金不足";
 return "";
}
function udPlayerRescue(id){
 if(udReorgCheck(id))return false;
 const f=farmById(id),p=udPolitics(),amount=udReorgAmount(f);
 moneyOut(amount,"企業再建支援",f.name);p.actionWeek=strategyWeekIndex();udSpend(2);
 udReorgRecover(f,amount,null,"主人公の資金支援");changeRelation(f,15,"再建支援");gainInfluence(4,"企業再建");
 renderAll();autosaveGame("corporate-rescue");return true;
}
function udReorgMonth(){
 const p=udPolitics(),now=strategyWeekIndex(),month=Math.floor(now/4);if(!p||p.reorgMonth===month)return false;
 p.reorgMonth=month;const funded=new Set();
 for(const f of S.npcFarms){
  const r=udReorgRecord(f.id);
  if(f.acquired){r.parent=null;r.streak=0;r.status="normal";continue;}
  if(r.parent){const parent=farmById(r.parent);if(!parent||parent.acquired||udInsolvent(parent))r.parent=null;}
  if(r.status==="insolvent"){
   if(now<r.review)continue;
   if(!udReorgCritical(f)&&f.wealth>=5000000){udReorgRecover(f,0,r.parent,"自己再建");continue;}
   const sponsor=udReorgSponsor(f),amount=udReorgAmount(f);
   if(sponsor&&!funded.has(sponsor.id)){
    sponsor.wealth-=amount;funded.add(sponsor.id);udReorgRecover(f,amount,sponsor.id,"企業グループへ再編");
   }
   continue;
  }
  if(udReorgCritical(f)){
   r.streak++;
   if(r.streak>=2){udReorgDeclare(f);continue;}
   if(r.status!=="watch"){r.status="watch";r.since=now;udPoliticalLog(f.name+"：資金繰り危機。");}
  }else{
   r.streak=0;
   if(r.status==="recovering"&&now>=r.review){r.status=f.wealth>=4000000?"normal":"watch";r.last={week:now,kind:r.status==="normal"?"再建完了":"再建監視継続"};udPoliticalLog(f.name+"："+r.last.kind+"。");}
   else if(r.status!=="recovering")r.status=f.wealth<4000000?"watch":"normal";
  }
 }
 return true;
}
function renderUdReorg(line,f){
 const v=udReorgInfo(f.id);if(!v)return;
 const labels={normal:"通常",watch:"経営難",insolvent:"事業停止",recovering:"再建中",acquired:"傘下企業"};
 const status=document.createElement("div");status.className="small";
 status.textContent="経営状態："+labels[v.status]+(v.parent?" / グループ："+(farmById(v.parent)?.name||"不明"):"")+(v.status==="insolvent"?" / 必要資金 "+yen(v.amount):"")+(v.status==="recovering"?" / 再建審査まで "+Math.max(0,v.review-strategyWeekIndex())+"週":"");
 line.append(status);
 if(v.status==="insolvent"&&udWorld().location==="office"){
  const reason=udReorgCheck(f.id),b=document.createElement("button");b.textContent="再建支援 "+yen(v.amount)+(reason?"（"+reason+"）":"");b.disabled=!!reason;b.onclick=()=>udPlayerRescue(f.id);line.append(b);
 }
}
Object.assign(window,{udReorgInfo,udReorgRecord,udReorgMonth,udInsolvent,udReorgCheck,udPlayerRescue});

/* Persistent venture-owned horses and actual race cashflows. */
const UD_NPC_HORSE_LIMIT=2,UD_NPC_HORSE_PRICE=750000,UD_NPC_HORSE_UPKEEP=60000,UD_NPC_RACE_FEE=40000;
function udNpcHorseOwner(h){
 if(!h?.npcFarmId||!underdogState())return null;
 const f=farmById(h.npcFarmId);return f&&(f.startup||f.managedRacing)?f:null;
}
function udNpcHorseStats(f){
 if(!f.raceStats||typeof f.raceStats!=="object")f.raceStats={purchases:0,purchaseCost:0,upkeep:0,starts:0,wins:0,prizes:0,fees:0,autonomousStarts:0};
 return f.raceStats;
}
function udNpcHorseList(id){return (S.rivalPool||[]).filter(h=>h.npcFarmId===id);}
function udNpcHorseMonth(){
 const p=udPolitics(),now=strategyWeekIndex(),month=Math.floor(now/4);if(!p||p.horseMonth===month)return false;
 p.horseMonth=month;
 for(const f of S.npcFarms.filter(f=>(f.startup||f.managedRacing)&&!udInsolvent(f))){
  const stats=udNpcHorseStats(f),roster=udNpcHorseList(f.id),upkeep=roster.length*UD_NPC_HORSE_UPKEEP;
  if(f.wealth>=1000000+upkeep){f.wealth-=upkeep;stats.upkeep+=upkeep;}
  else continue;
  if((!f.startup&&roster.length>0)||roster.length>=UD_NPC_HORSE_LIMIT||f.wealth<2000000+UD_NPC_HORSE_PRICE)continue;
  const h=mkRival(2,clamp(f.strength+6,52,78));h.owner=f.name;h.npcFarmId=f.id;h.npcLastRaceWeek=-1;h.npcAcquiredWeek=now;h.condition=Math.max(78,h.condition);
  f.wealth-=UD_NPC_HORSE_PRICE;stats.purchases++;stats.purchaseCost+=UD_NPC_HORSE_PRICE;
  S.rivalPool.push(h);lineageBirth(h);udPoliticalLog(f.name+"：競走馬 "+h.name+" を "+yen(UD_NPC_HORSE_PRICE)+" で取得。");
 }
 return true;
}
function udNpcRaceBand(rc){const lo=rc.grade==="条件戦"?44:rc.grade==="OP"?68:rc.grade==="G3"?73:rc.grade==="G2"?78:83;return [rc.grade==="条件戦"?35:lo,rc.grade==="条件戦"?67:rc.grade==="G1"?110:Math.min(99,lo+14)];}
function udNpcRaceSlot(h){
 const f=udNpcHorseOwner(h);if(!f||udInsolvent(f)||h.npcLastRaceWeek===strategyWeekIndex()||f.wealth<1000000+UD_NPC_RACE_FEE*udNpcHorseList(f.id).length)return null;
 // Choose exactly one eligible card per week, so cached programs cannot double-enter a horse.
 const candidates=currentRaces.filter(rc=>{
  const [lo,hi]=udNpcRaceBand(rc),a=ability(h);
  return __udEligible(h,rc)&&a>=lo&&a<=hi&&h.fatigue<=60&&h.condition>=60;
 });
 return candidates.find(rc=>rc.grade==="G1")||candidates.find(rc=>rc.grade==="G2")||candidates.find(rc=>rc.grade==="G3")||candidates.find(rc=>rc.grade==="OP")||candidates[0]||null;
}
function udNpcCanEnter(h,rc){return !h.npcFarmId||!underdogState()||udNpcRaceSlot(h)===rc;}
function udNpcLiveHorse(h){return h?.npcFarmId&&underdogState()?S.rivalPool.find(x=>x.id===h.id&&x.npcFarmId===h.npcFarmId)||null:h;}
function udRecordNpcRaceResult(h,rc,rank,earned,autonomous=false){
 const f=udNpcHorseOwner(h),now=strategyWeekIndex();
 if(!f||udInsolvent(f)||h.npcLastRaceWeek===now||f.wealth<UD_NPC_RACE_FEE)return false;
 const stats=udNpcHorseStats(f);h.npcLastRaceWeek=now;f.wealth+=earned-UD_NPC_RACE_FEE;
 stats.starts++;stats.prizes+=earned;stats.fees+=UD_NPC_RACE_FEE;if(autonomous)stats.autonomousStarts++;
 if(rank===1){stats.wins++;f.best=h.name;f.reputation=clamp(f.reputation+(rc.grade==="G1"?3:1),10,99);
  if(rc.grade==="G1"){f.g1=(f.g1||0)+1;f.seasonG1=(f.seasonG1||0)+1;}}
 return true;
}
function udAutonomousNpcRace(){
 const p=udPolitics(),now=strategyWeekIndex();if(!p||p.npcRaceWeek===now)return false;p.npcRaceWeek=now;
 const options=currentRaces.map((rc,idx)=>({rc,idx,entrants:S.rivalPool.filter(h=>h.npcFarmId&&udNpcCanEnter(h,rc))}))
  .filter(o=>o.entrants.length&&!isRaceCompleted(o.idx)&&!(S.pendingBets||[]).some(b=>b.turn===turnKey()&&b.raceIndex===o.idx)).sort((a,b)=>b.entrants.length-a.entrants.length||a.idx-b.idx);
 const pick=options[0];if(!pick)return false;
 const {rc,idx,entrants}=pick,[lo,hi]=udNpcRaceBand(rc),field=entrants.slice(0,12);
 const ordinary=S.rivalPool.filter(h=>!h.npcFarmId&&__udEligible(h,rc)&&ability(h)>=lo&&ability(h)<=hi);
 for(const h of ordinary){if(field.length>=12)break;field.push(h);}
 while(field.length<12){const h=mkRival(rc.age.startsWith("3")?3:rc.age==="4+"?4:2,Math.round((lo+hi)/2));if(rc.age==="3F")h.sex="牝";h.transientRaceEntry=true;field.push(h);}
 const front=field.filter(h=>h.style==="逃げ"||h.style==="先行").length,pace=front>=7?"ハイ":front<=4?"スロー":"平均";
 const res=field.map(h=>({h,score:raceScore(h,rc,JOCKEYS[4],pace,false)*raceTripEffect(h,field,pace,rc).mod})).sort((a,b)=>b.score-a.score);
 const rows=[];
 for(let i=0;i<res.length;i++){const h=res[i].h,earned=racePayout(i+1,rc.prize);recordRaceRunnerResult(h,rc,i+1,earned,true);if(h.npcFarmId)rows.push({id:h.id,name:h.name,farmId:h.npcFarmId,rank:i+1,earned});}
 S.completedRaceEvents=S.completedRaceEvents||{};S.completedRaceEvents[raceEventKey(idx)]={at:Date.now(),race:rc.name,autonomous:true,ownedHorseIds:[]};
 if(!Array.isArray(p.raceHistory))p.raceHistory=[];p.raceHistory.push({week:now,race:rc.name,grade:rc.grade,entries:rows});p.raceHistory=p.raceHistory.slice(-30);
 udPoliticalLog("NPC競走："+rc.name+" / NPC企業 "+rows.length+"頭出走。");return true;
}
function renderUdNpcHorses(line,f){
 if(!f.startup&&!f.managedRacing)return;
 const roster=udNpcHorseList(f.id),stats=udNpcHorseStats(f),d=document.createElement("div");d.className="small";
 d.textContent="保有競走馬 "+roster.length+"/"+UD_NPC_HORSE_LIMIT+"頭 / 実出走 "+stats.starts+" / 勝利 "+stats.wins+" / 獲得賞金 "+yen(stats.prizes)+" / 移籍取得 "+(stats.transferIn||0)+"頭 / 売却 "+(stats.transferOut||0)+"頭";
 line.append(d);
 for(const h of roster){const row=document.createElement("div");row.className="small";row.textContent=h.name+" "+h.age+"歳 / 能力 "+ability(h)+" / "+h.wins+"勝 / "+yen(h.earnings);line.append(row);}
 const latest=udPolitics().raceHistory?.slice().reverse().find(e=>e.entries.some(x=>x.farmId===f.id));if(latest){const row=document.createElement("div");row.className="small";row.textContent="最新NPC競走："+latest.race+" / "+latest.entries.filter(x=>x.farmId===f.id).map(x=>x.name+" "+x.rank+"着").join(" / ");line.append(row);}
}
Object.assign(window,{udNpcHorseList,udNpcHorseStats,udNpcHorseMonth,udNpcRaceSlot,udNpcCanEnter,udRecordNpcRaceResult,udAutonomousNpcRace});


/* NPC autonomous share market. Unallocated shares represent external holders.
   Cooperative placement credits the target treasury; hostile purchases pay
   external holders. Existing player and pledged shares are never duplicated. */
function udCapitalBook(){
 const p=udPolitics();if(!p)return null;
 if(!p.capital||typeof p.capital!=="object")p.capital={month:-1,targets:{},history:[]};
 return p.capital;
}
function udCapitalStakes(id){return udCapitalBook()?.targets[id]||{};}
function udCapitalTotal(id){return Object.values(udCapitalStakes(id)).reduce((n,v)=>n+(Number(v.pct)||0),0);}
function udCapitalFloat(f){
 const h=udStake(f);if(!h)return 0;
 return Math.max(0,100-Math.max(h.own||0,f.playerEquity||0)-Object.values(h.partners).reduce((n,v)=>n+v,0)-udCapitalTotal(f.id));
}
function udCapitalController(id){
 const f=farmById(id);if(!f||f.acquired)return null;
 return Object.entries(udCapitalStakes(id)).find(([pid,v])=>v.pct>=51&&farmById(pid)&&!farmById(pid).acquired&&!udInsolvent(farmById(pid)))?.[0]||null;
}
function udCapitalLinked(a,b){
 const ab=udCapitalStakes(b.id)[a.id],ba=udCapitalStakes(a.id)[b.id];
 const ca=udCapitalController(a.id),cb=udCapitalController(b.id);
 return ca===b.id||cb===a.id||!!(ca&&ca===cb)||
  !!(udRelation(a.id,b.id)>=40&&(ab?.pct>=20||ba?.pct>=20));
}
function udCapitalQuote(buyerId,targetId){
 const book=udCapitalBook(),buyer=farmById(buyerId),target=farmById(targetId);
 if(!book||!buyer||!target||buyer===target||buyer.acquired||target.acquired||udInsolvent(buyer)||udInsolvent(target)||udReorgCritical(buyer))return null;
 // No reciprocal holdings or nested control. A controlled firm cannot buy another firm.
 if(udCapitalController(buyerId)||udReorgRecord(buyerId).parent||udCapitalStakes(buyerId)[targetId]?.pct||
    S.npcFarms.some(f=>udCapitalController(f.id)===targetId||udReorgRecord(f.id).parent===targetId))return null;
 const controlling=udCapitalController(targetId);
 if((controlling&&controlling!==buyerId)||(udReorgRecord(targetId).parent&&udReorgRecord(targetId).parent!==buyerId))return null;
 const old=udCapitalStakes(targetId)[buyerId]?.pct||0,rel=udRelation(buyerId,targetId);
 const friendly=rel>=45,hostile=rel<=-30&&(target.distress||target.wealth<buyer.wealth*.45||udFactionInfo(targetId).tension>=45);
 if(!friendly&&!hostile)return null;
 const mode=friendly?"alliance":"hostile",limit=friendly?30:60;
 const pct=Math.min(10,limit-old,udCapitalFloat(target));
 if(pct<=0)return null;
 const price=Math.max(100000,Math.ceil(acquisitionPrice(target)*pct/100*(hostile?1.2:1)));
 const reserve=Math.max(udMacroReserve(8000000),Math.ceil(buyer.wealth*.25),(buyer.debt||0)+2000000);
 if(buyer.wealth-price<reserve)return null;
 return {buyerId,targetId,mode,pct,price,old,score:(old?100+old:0)+(friendly?rel:-rel)+(target.startup?15:0)};
}
function udCapitalMonth(){
 const book=udCapitalBook(),month=Math.floor(strategyWeekIndex()/4);if(!book||book.month===month)return false;
 book.month=month;
 // A controlled subsidiary remains operationally separate; a capped group
 // contribution is transferred only from cash above its operating reserve.
 for(const f of S.npcFarms){
  const owner=udCapitalController(f.id);if(!owner||udInsolvent(f))continue;
  const parent=farmById(owner),stake=udCapitalStakes(f.id)[owner];
  const amount=Math.min(100000,Math.floor(Math.max(0,f.wealth-Math.max(4000000,(f.debt||0)+2000000))*.005*stake.pct/100));
  if(amount>0){f.wealth-=amount;parent.wealth+=amount;stake.distributed=(stake.distributed||0)+amount;}
 }
 const options=S.npcFarms.flatMap(b=>S.npcFarms.map(f=>udCapitalQuote(b.id,f.id))).filter(Boolean)
  .sort((a,b)=>b.score-a.score||a.price-b.price||a.buyerId.localeCompare(b.buyerId)||a.targetId.localeCompare(b.targetId));
 const q=options[0];if(!q)return false;
 const buyer=farmById(q.buyerId),target=farmById(q.targetId),stakes=book.targets[target.id]||(book.targets[target.id]={});
 const record=stakes[buyer.id]||(stakes[buyer.id]={pct:0,spent:0});
 buyer.wealth-=q.price;
 if(q.mode==="alliance")target.wealth+=q.price;
 record.pct+=q.pct;record.spent+=q.price;record.mode=q.mode;
 const gained=q.old<51&&record.pct>=51;
 if(q.mode==="alliance")udChange(buyer.id,target.id,5);
 else{udChange(buyer.id,target.id,-5);const e=udEconomy(target);e.trust=clamp(e.trust-(gained?10:2),0,100);e.staff=clamp(e.staff-(gained?5:1),0,100);}
 if(gained){const board=udBoardRecord(target.id);board.pending=null;}
 book.history.push({...q,week:strategyWeekIndex(),total:record.pct,gained});book.history=book.history.slice(-60);
 udPoliticalLog(buyer.name+"："+target.name+"の株式 "+q.pct+"%取得（"+(q.mode==="alliance"?"資本提携":"敵対的買い増し")+"、計 "+record.pct+"%）"+(gained?"。経営支配権を取得。":"。"));
 return true;
}
function udCapitalBuyoutQuote(id,sellerId){
 const f=farmById(id),seller=farmById(sellerId),holding=udCapitalStakes(id)[sellerId];
 if(!f||f.acquired||!seller||!holding||holding.pct<=0||!underdogState())return null;
 const pct=Math.min(10,holding.pct),price=Math.max(100000,Math.ceil(acquisitionPrice(f)*pct/100*1.25));
 return {pct,price};
}
function udCapitalBuyout(id,sellerId){
 const q=udCapitalBuyoutQuote(id,sellerId),u=underdogState(),f=farmById(id),now=strategyWeekIndex();
 if(!q||!u||u.lastAction===now||udWorld().location!=="office"||!udCanSpend(1)||(S.influence||0)<25||S.money<q.price)return false;
 const h=udStake(f),seller=farmById(sellerId),holding=udCapitalStakes(id)[sellerId],before=udCapitalController(id);
 moneyOut(q.price,"NPC持分買い取り",f.name);seller.wealth+=q.price;holding.pct-=q.pct;
 if(!holding.pct)delete udCapitalBook().targets[id][sellerId];
 h.own=Math.max(h.own||0,f.playerEquity||0)+q.pct;f.playerEquity=h.own;u.lastAction=now;udSpend(1);
 const lost=before&&!udCapitalController(id);
 udCapitalBook().history.push({week:now,targetId:id,buyerId:"player",sellerId,mode:"buyout",pct:q.pct,price:q.price,lost:!!lost});
 udCapitalBook().history=udCapitalBook().history.slice(-60);
 udPoliticalLog(f.name+"：主人公が"+seller.name+"から "+q.pct+"%取得"+(lost?"。NPC支配権を解消。":"。"));
 renderAll();autosaveGame("capital-buyout");return true;
}
// Direct full purchase would otherwise bypass the share ledger.
const __udCapitalAcquire=acquireFarm;
acquireFarm=function(id){if(underdogState()&&udCapitalTotal(id)>0){showGameMoment("lock","NPC保有株式あり","株式交渉が必要","下剋上・勢力外交でNPC持分を買い取るか議決権を取得してください。");return false;}return __udCapitalAcquire(id);};
function renderUdCapital(line,f,actions){
 const stakes=Object.entries(udCapitalStakes(f.id)).filter(([,v])=>v.pct>0),owner=udCapitalController(f.id);
 if(!stakes.length)return;
 const d=document.createElement("div");d.className="small";d.textContent="NPC資本："+stakes.map(([id,v])=>(farmById(id)?.name||id)+" "+v.pct+"%").join(" / ")+" / 市場残 "+udCapitalFloat(f)+"%"+(owner?" / 支配企業："+farmById(owner).name:"");line.append(d);
 if(!actions)return;
 for(const [id] of stakes){const q=udCapitalBuyoutQuote(f.id,id);if(!q)continue;const b=document.createElement("button");b.textContent=(farmById(id)?.name||id)+" 持分 "+q.pct+"% 買取 "+yen(q.price);b.disabled=udWorld().location!=="office"||!udCanSpend(1)||underdogState().lastAction===strategyWeekIndex()||(S.influence||0)<25||S.money<q.price;b.onclick=()=>udCapitalBuyout(f.id,id);line.append(b);}
}
Object.assign(window,{udCapitalBook,udCapitalStakes,udCapitalTotal,udCapitalFloat,udCapitalController,udCapitalQuote,udCapitalMonth,udCapitalBuyoutQuote,udCapitalBuyout,acquireFarm});

/* Persistent horse transfer market: a single monthly clearing auction, no
   duplication of horse identity, cash, wins or lineage. */
const UD_HORSE_TRANSFER_HOLD=8;
function udHorseMarket(){
 const p=udPolitics();if(!p)return null;
 if(!p.horseMarket||typeof p.horseMarket!=="object")p.horseMarket={month:-1,history:[],last:null};
 return p.horseMarket;
}
function udHorseMarketLocked(h){
 // Programs can be serialized copies of the horse: never change the owner
 // while a current-week published race card still refers to it.
 return Object.values(S.racePrograms||{}).some(p=>p.turn===turnKey()&&p.entries?.some(e=>e.id===h.id));
}
function udHorseMarketReason(h){
 const f=udNpcHorseOwner(h),now=strategyWeekIndex();
 if(!f||f.acquired||h.retired||h.age>7||udHorseMarketLocked(h))return null;
 const distress=udInsolvent(f)||udReorgCritical(f)||f.wealth<3500000;
 if(!distress&&now-(h.npcAcquiredWeek??f.foundingWeek??now)<UD_HORSE_TRANSFER_HOLD)return null;
 if(distress)return "資金難";
 if(h.age>=5)return "世代交代";
 const roster=udNpcHorseList(f.id);
 if(roster.length>=UD_NPC_HORSE_LIMIT&&roster.some(x=>x!==h&&ability(x)>=ability(h)+5))return "戦力整理";
 if((h.races||0)>=5&&(h.wins||0)/(h.races||1)<.2)return "成績不振";
 return null;
}
function udHorseMarketValue(h,reason){
 const ageFactor=h.age<=3?1:h.age<=5?.8:.55;
 const skill=Math.max(0,ability(h)-35),base=350000+skill*30000+Math.min(2500000,(h.earnings||0)*.08)+(h.g1Wins||0)*400000;
 const health=clamp((h.health??100)/100,.5,1),discount=reason==="資金難"?.75:1;
 return Math.max(200000,Math.round(clamp(base*ageFactor*health*discount*udMacroFactor("horse"),200000,12000000)/10000)*10000);
}
function udHorseMarketQuote(hid){
 const h=S.rivalPool?.find(x=>x.id===hid),reason=h&&udHorseMarketReason(h);
 if(!reason)return null;
 const seller=udNpcHorseOwner(h),reserve=udHorseMarketValue(h,reason);
 const bids=[];
 for(const f of S.npcFarms){
  if(f===seller||f.acquired||udInsolvent(f)||udReorgCritical(f)||udNpcHorseList(f.id).length>=UD_NPC_HORSE_LIMIT||h.age>7)continue;
  // Buyer values speed, age, and racing potential, while protecting payroll.
  const cashFloor=Math.max(udMacroReserve(2500000),(f.debt||0)+1000000,Math.ceil(f.wealth*.2));
  const budget=Math.min(f.wealth-cashFloor,Math.floor(f.wealth*.25));
  const fit=clamp(1+(ability(h)-f.strength)*.006+(f.reputation-50)*.003+(h.age<=3?.12:0),.8,1.5);
  // The discount on a distressed listing may attract more bidders without
  // granting unlimited money or forcing the buyer to overpay.
  const valuation=udHorseMarketValue(h,"通常")*fit;
  const bid=Math.floor(Math.min(budget,valuation)/10000)*10000;
  if(bid>=reserve)bids.push({farmId:f.id,bid});
 }
 bids.sort((a,b)=>b.bid-a.bid||String(a.farmId).localeCompare(String(b.farmId)));
 const price=bids.length?Math.min(bids[0].bid,Math.max(reserve,(bids[1]?.bid||0)+10000)):null;
 return {horseId:h.id,horse:h.name,sellerId:seller.id,reason,reserve,bids,price};
}
function udHorseMarketMonth(){
 const m=udHorseMarket(),now=strategyWeekIndex(),month=Math.floor(now/4);if(!m||m.month===month)return false;
 m.month=month;
 const offers=S.rivalPool.filter(h=>h.npcFarmId).map(h=>udHorseMarketQuote(h.id)).filter(Boolean);
 offers.sort((a,b)=>Number(b.reason==="資金難")-Number(a.reason==="資金難")||Number(!!b.bids.length)-Number(!!a.bids.length)||b.reserve-a.reserve||a.horseId.localeCompare(b.horseId));
 const q=offers.find(o=>o.bids.length);
 m.last={week:now,listed:offers.length,withBids:offers.filter(o=>o.bids.length).length,deal:null};
 if(!q)return false;
 const h=S.rivalPool.find(x=>x.id===q.horseId),seller=farmById(q.sellerId),buyer=farmById(q.bids[0].farmId),price=q.price;
 // Only the winning bid is settled; the horse remains the same live object.
 if(!h||!seller||!buyer||!Number.isFinite(price)||buyer.wealth<price)return false;
 buyer.wealth-=price;seller.wealth+=price;buyer.managedRacing=true;
 const ss=udNpcHorseStats(seller),bs=udNpcHorseStats(buyer);
 ss.transferOut=(ss.transferOut||0)+1;ss.saleRevenue=(ss.saleRevenue||0)+price;
 bs.transferIn=(bs.transferIn||0)+1;bs.purchases++;bs.purchaseCost+=price;
 h.npcFarmId=buyer.id;h.owner=buyer.name;h.npcAcquiredWeek=now;
 const deal={...q,week:now,buyerId:buyer.id,price};
 m.last.deal=deal;m.history.push(deal);m.history=m.history.slice(-60);
 udPoliticalLog("競走馬移籍："+h.name+" / "+seller.name+" → "+buyer.name+" / "+yen(price)+"（"+q.bids.length+"社入札・"+q.reason+"）");
 return true;
}
function renderUdHorseMarket(section){
 const m=udHorseMarket();if(!m)return;
 const heading=document.createElement("h3");heading.textContent="NPC競走馬移籍市場";section.append(heading);
 const status=document.createElement("div");status.className="small";status.textContent=m.last?"直近市場：出品 "+m.last.listed+"頭 / 入札成立候補 "+m.last.withBids+"頭":"次回の月次市場で企業が入札します。";section.append(status);
 for(const e of m.history.slice(-5).reverse()){
  const row=document.createElement("div");row.className="small";
  row.textContent=e.horse+" / "+(farmById(e.sellerId)?.name||e.sellerId)+" → "+(farmById(e.buyerId)?.name||e.buyerId)+" / "+yen(e.price)+" / "+e.bids.length+"社入札 / "+e.reason;section.append(row);
 }
}
Object.assign(window,{udHorseMarket,udHorseMarketReason,udHorseMarketValue,udHorseMarketQuote,udHorseMarketMonth});

/* Human generations: age follows the campaign calendar, retired identities are
   archived in the same roster but never participate in active systems. */
function udNpcAge(a){
 if(!a)return null;
 if(!Number.isFinite(a.birthYear)){
  const seed=Array.from(String(a.id)).reduce((n,ch)=>(n*31+ch.charCodeAt(0))>>>0,7);
  // Existing saves gain an age from their current year, never retroactively.
  a.birthYear=S.year-(a.role===0?45+seed%14:25+seed%20);
 }
 if(!Number.isFinite(a.generation))a.generation=1;
 return Math.max(18,(a.retired?a.retirementYear??S.year:S.year)-a.birthYear);
}
function udGenerationBook(){
 const p=udPolitics();if(!p)return null;
 if(!p.generations||typeof p.generations!=="object")p.generations={year:-1,hireMonth:-1,serial:0,history:[],vacancies:[],retirements:0,successions:0,recruits:0};
 return p.generations;
}
function udGenerationHistory(event){
 const g=udGenerationBook();g.history.push({year:S.year,week:strategyWeekIndex(),...event});g.history=g.history.slice(-100);
}
function udGenerationVacancy(f,role,generation){
 const g=udGenerationBook();if(!f||role===0||udAgents().some(a=>a.farmId===f.id&&a.role===role))return;
 if(!g.vacancies.some(v=>v.farmId===f.id&&v.role===role))g.vacancies.push({farmId:f.id,role,generation});
}
function udGenerationNewAgent(f,role,generation){
 const w=udWorld(),g=udGenerationBook();let id;
 do{id="generation:"+f.id+":"+ (++g.serial);}while(w.agents.some(a=>a.id===id));
 const seed=Array.from(id).reduce((n,ch)=>(n*31+ch.charCodeAt(0))>>>0,7);
 const a={id,farmId:f.id,name:f.name+" "+UD_NPC_ROLES[role]+"（第"+generation+"世代・"+g.serial+"）",role,ambition:35+seed%61,caution:30+(seed>>>8)%66,
  location:role===1?"stable":"office",action:"新任",lastWeek:-1,actions:0,generation,birthYear:S.year-(role===0?40+seed%9:24+seed%9)};
 w.agents.push(a);udNpcCareer(a);udPerson(a);g.recruits++;return a;
}
function udGenerationRecruitMonth(){
 const g=udGenerationBook(),month=Math.floor(strategyWeekIndex()/4);if(!g||g.hireMonth===month)return false;g.hireMonth=month;
 let recruited=false;
 g.vacancies=g.vacancies.filter(v=>{
  const f=farmById(v.farmId);if(!f||udAgents().some(a=>a.farmId===v.farmId&&a.role===v.role))return false;
  const fee=v.role===1?180000:120000;
  if(udInsolvent(f)||f.wealth<2000000+fee)return true;
  f.wealth-=fee;const a=udGenerationNewAgent(f,v.role,v.generation);
  const e=udEconomy(f);e.staff=clamp(e.staff+3,0,100);
  udGenerationHistory({kind:"recruit",farmId:f.id,person:a.id,name:a.name,fee});
  udPoliticalLog(f.name+"：後任 "+a.name+" を採用。");recruited=true;return false;
 });
 return recruited;
}
function udGenerationYear(){
 const g=udGenerationBook(),p=udPolitics(),u=underdogState();if(!g||g.year===S.year)return false;g.year=S.year;
 const due=udAgents().filter(a=>udNpcAge(a)>=65);
 if(!due.length)return true;
 // First archive all eligible people, so simultaneous retirees cannot become successors.
 for(const a of due){
  const f=farmById(a.farmId),social=udPerson(a),record=udLoyaltyRecord(a.id);
  a.retired=true;a.retirementYear=S.year;a.retirementWeek=strategyWeekIndex();a.action="引退";social.contact=false;record.pending=null;record.protectedUntil=-1;delete p.plans[a.id];
  for(const [id,intel] of Object.entries(u.intel||{}))if(intel.sourceAgent===a.id)delete u.intel[id];
  if(f){const e=udEconomy(f);e.staff=clamp(e.staff-4,0,100);const board=udBoardRecord(f.id);if(board.pending&&(board.pending.incumbent===a.id||board.pending.candidate===a.id))board.pending=null;}
  g.retirements++;udGenerationHistory({kind:"retire",person:a.id,name:a.name,farmId:a.farmId,age:udNpcAge(a),role:a.role});
  udPoliticalLog(a.name+"："+udNpcAge(a)+"歳で引退。");
 }
 for(const a of due){
  const f=farmById(a.farmId);if(!f)continue;
  if(a.role!==0){udGenerationVacancy(f,a.role,a.generation+1);continue;}
  if(udAgents().some(b=>b.farmId===f.id&&b.role===0))continue;
  const candidate=udAgents().filter(b=>b.farmId===f.id&&b.role!==0&&udNpcCareer(b).rank>=2)
   .sort((b,c)=>udNpcCareer(c).rank-udNpcCareer(b).rank||udNpcCareer(c).experience-udNpcCareer(b).experience||udPerson(c).loyalty-udPerson(b).loyalty||b.id.localeCompare(c.id))[0];
  let next=candidate,method="内部昇格";
  if(next){
   const role=next.role,j=udNpcCareer(next);next.role=0;j.rank=4;j.service=0;j.since=strategyWeekIndex();j.promotions++;j.faction="経営派";j.pressure=0;
   const social=udPerson(next);social.contact=false;social.interest="経営権";social.loyalty=clamp(social.loyalty+10,0,100);delete p.plans[next.id];udLoyaltyRecord(next.id).pending=null;
   next.location="office";next.action="後継経営者就任";udGenerationVacancy(f,role,a.generation+1);
  }else{next=udGenerationNewAgent(f,0,a.generation+1);method="外部後継者";}
  const board=udBoardRecord(f.id);board.pending=null;board.cooldown=strategyWeekIndex()+24;
  const e=udEconomy(f);e.trust=clamp(e.trust+2,0,100);p.factions[f.id]={tension:Math.max(0,udFactionInfo(f.id).tension-10)};
  // Ownership, founder ID, racing roster and all equity ledgers remain unchanged.
  f.lastSuccession={year:S.year,from:a.id,to:next.id,method};g.successions++;
  udGenerationHistory({kind:"succession",farmId:f.id,from:a.id,fromName:a.name,to:next.id,toName:next.name,method});
  udPoliticalLog(f.name+"：経営継承 "+a.name+" → "+next.name+"（"+method+"）。");
 }
 return true;
}
function renderUdGeneration(section){
 const g=udGenerationBook();if(!g)return;
 const title=document.createElement("h3");title.textContent="人材の世代交代";section.append(title);
 const status=document.createElement("div");status.className="small";status.textContent="累計引退 "+g.retirements+"人 / 経営継承 "+g.successions+"件 / 新規採用 "+g.recruits+"人 / 採用待ち "+g.vacancies.length+"件";section.append(status);
 for(const e of g.history.slice(-6).reverse()){
  const d=document.createElement("div");d.className="small";
  d.textContent=S.year===e.year?"今年：":e.year+"年：";
  d.textContent+=e.kind==="succession"?e.fromName+" → "+e.toName+"（"+e.method+"）":e.name+(e.kind==="retire"?" 引退 "+e.age+"歳":" 採用");
  section.append(d);
 }
}
Object.assign(window,{udNpcAge,udGenerationBook,udGenerationYear,udGenerationRecruitMonth});

/* Persistent macro economy. A 48-month demand cycle is moderated by observed
   leverage and business failures. No use of the racing RNG or retroactive
   price changes; cash effects are booked once per month. */
function udMacro(){
 const p=udPolitics();if(!p)return null;
 if(!p.macro||typeof p.macro!=="object")p.macro={originMonth:Math.floor(strategyWeekIndex()/4),month:-1,demand:100,horse:100,prize:100,credit:100,phase:"平常",history:[],exposures:{},last:null};
 return p.macro;
}
function udMacroFactor(key){
 const m=udMacro();return m&&Number.isFinite(m[key])?m[key]/100:1;
}
function udMacroReserve(base){return Math.ceil(base/Math.max(.6,udMacroFactor("credit")));}
function udMacroLoanAllowed(f,amount){
 const m=udMacro();if(!m)return true;
 if(udInsolvent(f))return false;
 return m.credit>=85||(f.debt||0)+amount<=Math.max(1000000,f.wealth*.65*m.credit/100);
}
function udMacroLoanRate(base){return clamp(base+(100-(udMacro()?.credit??100))*.0008,.025,.15);}
function udMacroDebtEquity(f,wanted){
 const u=underdogState();
 if(!u)return Math.max(0,Math.min(wanted,80-(f.playerEquity||0)));
 const stake=udStake(f),own=Math.max(stake.own||0,f.playerEquity||0),actual=Math.max(0,Math.min(wanted,80-own,udCapitalFloat(f)));
 // Keep both existing player ownership fields synchronized even for migrated saves.
 f.playerEquity=own;stake.own=own+actual;return actual;
}
function udMacroMonth(){
 const m=udMacro(),month=Math.floor(strategyWeekIndex()/4);if(!m||m.month===month)return false;
 m.month=month;
 const farms=S.npcFarms,independent=farms.filter(f=>!f.acquired),count=Math.max(1,independent.length);
 const insolvent=independent.filter(f=>udInsolvent(f)),weak=independent.filter(f=>!udInsolvent(f)&&udReorgCritical(f));
 const leverage=independent.reduce((sum,f)=>sum+Math.min(1,(f.debt||0)/Math.max(1000000,f.wealth||0)),0)/count;
 const cycle=22*Math.sin(2*Math.PI*(month-m.originMonth)/48);
 const stress=(insolvent.length+weak.length*.5)/count;
 const old=m.phase;
 m.demand=clamp(Math.round(100+cycle-18*stress-9*leverage),65,122);
 m.horse=clamp(Math.round(100+(m.demand-100)*.85),70,120);
 m.prize=clamp(Math.round(100+(m.demand-100)*.4),85,110);
 m.credit=clamp(Math.round(100+(m.demand-100)*1.15-12*stress),60,120);
 m.phase=m.demand>=112?"好景気":m.demand<=85?"不況":m.demand>=100?"拡大":"減速";
 let income=0,losses=0,contagion=0,links=0;const entries=[];
 for(const f of farms){
  if(udInsolvent(f))continue;
  // External sponsor demand and operating shortfalls, not player subsidies.
  const delta=Math.round((m.demand-100)*(f.startup||f.managedRacing?2500:4500));
  const applied=delta>=0?delta:-Math.min(Math.max(0,f.wealth),-delta);
  f.wealth+=applied;if(applied>=0)income+=applied;else losses-=applied;
  let shock=0;
  for(const failed of insolvent){
   if(f===failed)continue;
   const stake=(udCapitalStakes(failed.id)[f.id]?.pct||0)+(udCapitalStakes(f.id)[failed.id]?.pct||0);
   if(udRelation(f.id,failed.id)<40&&stake<20&&!udGroupLinked(f,failed))continue;
   const key=f.id+"|"+failed.id,number=Math.max(1,udReorgRecord(failed.id).failures||0);
   if((m.exposures[key]||0)>=number)continue;
   m.exposures[key]=number;
   const cost=Math.min(Math.max(0,f.wealth),120000+Math.min(180000,stake*3000));
   f.wealth-=cost;shock+=cost;contagion+=cost;links++;
  }
  if(applied||shock)entries.push({farmId:f.id,operating:applied,contagion:shock});
 }
 m.last={month,demand:m.demand,horse:m.horse,prize:m.prize,credit:m.credit,phase:m.phase,insolvent:insolvent.length,weak:weak.length,income,losses,contagion,links,entries};
 m.history.push(m.last);m.history=m.history.slice(-60);
 if(old!==m.phase)udPoliticalLog("競馬景気："+m.phase+"（需要 "+m.demand+" / 信用 "+m.credit+"）。");
 if(contagion)udPoliticalLog("連鎖損失：取引先の破綻 "+links+"件から "+yen(contagion)+" の損失。");
 return true;
}
function renderUdMacro(section){
 const m=udMacro();if(!m)return;
 const title=document.createElement("h3");title.textContent="競馬業界の景気";section.append(title);
 const line=document.createElement("div");line.className="small";
 line.textContent=m.phase+" / 需要 "+m.demand+" / 馬価 "+m.horse+" / 賞金 "+m.prize+" / 信用 "+m.credit+"（平常時100）";section.append(line);
 if(m.last){const d=document.createElement("div");d.className="small";d.textContent="前月：スポンサー増収 "+yen(m.last.income)+" / 営業損失 "+yen(m.last.losses)+" / 連鎖損失 "+yen(m.last.contagion)+" / 停止企業 "+m.last.insolvent+"社";section.append(d);}
 const history=document.createElement("div");history.className="small";history.textContent="直近の需要指数： "+m.history.slice(-6).map(e=>e.demand).join(" → ");section.append(history);
}
Object.assign(window,{udMacro,udMacroFactor,udMacroMonth,udMacroLoanAllowed,udMacroLoanRate,udMacroReserve,udMacroDebtEquity});
