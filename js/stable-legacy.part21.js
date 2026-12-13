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
