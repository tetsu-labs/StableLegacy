/* hotfix30: rotation AI */
const ROTATION_PROFILES={
 balanced:{name:"バランス",desc:"適性・体調・格を総合して出走と育成を両立",raceThreshold:58,fatigueMax:54,restAt:60,targetWeeks:10},
 g1:{name:"G1逆算",desc:"主要G1から逆算し、前哨戦と休養を優先",raceThreshold:63,fatigueMax:48,restAt:55,targetWeeks:14},
 growth:{name:"育成優先",desc:"能力上限へ近づくまで調教を優先",raceThreshold:72,fatigueMax:42,restAt:55,targetWeeks:8},
 safe:{name:"故障回避",desc:"疲労と健康を厳しく管理して長期運用",raceThreshold:68,fatigueMax:36,restAt:45,targetWeeks:10}
};
function rotationEnsure(){
 S.rotationAI=(S.rotationAI&&typeof S.rotationAI==="object")?S.rotationAI:{profile:"balanced",horseProfiles:{},history:[],enabled:false};
 if(!ROTATION_PROFILES[S.rotationAI.profile])S.rotationAI.profile="balanced";
 S.rotationAI.horseProfiles=(S.rotationAI.horseProfiles&&typeof S.rotationAI.horseProfiles==="object")?S.rotationAI.horseProfiles:{};
 S.rotationAI.history=Array.isArray(S.rotationAI.history)?S.rotationAI.history:[];
 return S.rotationAI;
}
function horseRotationProfile(h){
 const st=rotationEnsure(),key=st.horseProfiles[h.id]||st.profile;
 return ROTATION_PROFILES[key]?key:"balanced";
}
function setRotationProfile(profile,hid=null){
 if(!ROTATION_PROFILES[profile])return false;
 const st=rotationEnsure();
 if(hid)st.horseProfiles[hid]=profile;else st.profile=profile;
 autosaveGame("rotation-profile");renderAll();return true;
}
function rotationWeekDistance(m,w){
 const now=(S.month-1)*4+(S.week-1),target=(m-1)*4+(w-1);
 return target>=now?target-now:48-now+target;
}
function futureMajorRaces(h,maxWeeks=12){
 return CALENDAR.map(x=>({...x,ahead:rotationWeekDistance(x.m,x.w)}))
  .filter(x=>x.ahead>0&&x.ahead<=maxWeeks&&["G1","G2","G3"].includes(x.grade))
  .map(x=>({race:x,score:rotationRaceFit(h,x,true)}))
  .filter(x=>x.score>=44)
  .sort((a,b)=>b.score-a.score||a.race.ahead-b.race.ahead);
}
function rotationRaceFit(h,rc,future=false){
 if(!h||h.age<2)return-999;
 const distFit=rc.dist>=h.distanceMin&&rc.dist<=h.distanceMax?22:-Math.min(22,Math.abs(rc.dist-clamp(rc.dist,h.distanceMin,h.distanceMax))/100*2.5);
 const surface=(rc.surface==="芝"?h.turf:h.dirt);
 const classScore=rc.grade==="G1"?((h.g1Wins||0)*3+(h.gradeWins||0)*2+ability(h)/5):rc.grade==="G2"?ability(h)/6:rc.grade==="G3"?ability(h)/7:rc.grade==="OP"?6:3;
 const condition=(h.condition||50)*.16-(h.fatigue||0)*.24+(h.health||100)*.08;
 const dev=developmentPercent(h);
 const growthPenalty=(dev<35&&["G1","G2"].includes(rc.grade))?-8:0;
 const eligibility=future?0:(eligible(h,rc)?0:-100);
 return Math.round((distFit+surface*.22+classScore+condition+growthPenalty+eligibility)*10)/10;
}
function rotationTargetForHorse(h){
 const profile=ROTATION_PROFILES[horseRotationProfile(h)],future=futureMajorRaces(h,profile.targetWeeks);
 return future[0]||null;
}
function rotationDecision(h){
 const key=horseRotationProfile(h),p=ROTATION_PROFILES[key],ap=horseActionState(h),target=rotationTargetForHorse(h);
 if(h.age<2)return{action:"juvenile",score:0,reason:"2歳デビューまで育成期間",profile:key,target};
 if(ap.raced||ap.remaining<=0)return{action:"done",score:0,reason:ap.raced?"今週出走済み":"今週APなし",profile:key,target};
 if(h.injury)return{action:ap.remaining>=2?"treatment":"skip",score:100,reason:h.injury.name+"の治療を最優先",profile:key,target};
 if((h.fatigue||0)>=p.restAt||(h.health||100)<(key==="safe"?82:70))return{action:"rest",score:90,reason:"疲労"+h.fatigue+" / 健康"+h.health+"。回復を優先",profile:key,target};
 const options=(currentRaces||[]).map((rc,idx)=>({idx,rc,score:rotationRaceFit(h,rc,false)})).filter(x=>x.score>-50&&eligible(h,x.rc)&&ap.remaining>=2).sort((a,b)=>b.score-a.score);
 const best=options[0];
 const targetNear=target&&target.race.ahead<=3;
 if(best&&best.score>=p.raceThreshold&&(h.fatigue||0)<=p.fatigueMax&&!(key==="g1"&&targetNear&&best.rc.grade!=="G1"&&best.rc.name!==target.race.name)){
   return{action:"race",score:best.score,reason:best.rc.surface+best.rc.dist+"m / "+best.rc.grade+" の適性評価 "+best.score,profile:key,raceIndex:best.idx,race:best.rc,target};
 }
 if(targetNear&&(h.fatigue||0)>25)return{action:"rest",score:78,reason:"目標 "+target.race.name+" まで"+target.race.ahead+"週。疲労を抜く",profile:key,target};
 const type=bestTrainingType(h);
 if(type&&ap.remaining>=1)return{action:"train",training:type,score:70,reason:(target?"目標 "+target.race.name+" まで"+target.race.ahead+"週。":"")+"伸びしろ最大能力を調教",profile:key,target};
 return{action:(h.fatigue||0)>20?"rest":"hold",score:40,reason:"能力上限付近。状態維持",profile:key,target};
}
function rotationActionLabel(d){
 if(d.action==="race")return "出走登録";
 if(d.action==="train")return {speed:"坂路",stamina:"長距離",power:"ダート",guts:"併せ馬"}[d.training]||"調教";
 return {rest:"休養",treatment:"治療",juvenile:"幼駒",done:"完了",hold:"見送り",skip:"見送り"}[d.action]||d.action;
}
function rotationPlan(){
 return (S.horses||[]).map(h=>({h,decision:rotationDecision(h)})).sort((a,b)=>b.decision.score-a.decision.score);
}
function executeRotationAI(){
 return safe(()=>{
   const st=rotationEnsure(),plan=rotationPlan(),summary={race:0,train:0,rest:0,treatment:0,hold:0,details:[]};
   for(const {h,decision:d} of plan){
     let ok=false;
     if(d.action==="race"&&Number.isInteger(d.raceIndex)){ok=setRaceRegistration(d.raceIndex,h.id,true,true);if(ok)summary.race++}
     else if(d.action==="train"){ok=train(h.id,d.training,true)!==false;if(ok)summary.train++}
     else if(d.action==="rest"){ok=train(h.id,"rest",true)!==false;if(ok)summary.rest++}
     else if(d.action==="treatment"&&horseActionState(h).remaining>=2){ok=train(h.id,"rest",true)!==false;if(ok)summary.treatment++}
     else summary.hold++;
     summary.details.push(h.name+": "+rotationActionLabel(d)+(d.action==="race"&&d.race?" → "+d.race.name:""));
   }
   const row={date:dateText(),turn:turnKey(),profile:st.profile,...summary};
   st.history.unshift(row);st.history=st.history.slice(0,100);
   log("ローテーションAI：出走登録"+summary.race+"頭 / 調教"+summary.train+"頭 / 休養"+summary.rest+"頭 / 治療"+summary.treatment+"頭");
   showGameMoment("training","ローテーションAI 実行","出走 "+summary.race+" / 調教 "+summary.train+" / 休養 "+summary.rest+" / 治療 "+summary.treatment,summary.details.slice(0,7).join(" / "));
   autosaveGame("rotation-ai");renderAll();return summary;
 },"executeRotationAI");
}
function rotationAiHtml(){
 const st=rotationEnsure(),plan=rotationPlan();
 return '<section class="rotation-ai card"><div class="rotation-head"><div><div class="eyebrow">ROTATION AI</div><h2>出走ローテーション</h2><div class="small">距離・馬場・クラス・疲労・健康・成長度・今後の重賞から毎週判断。</div></div><div class="rotation-profile"><small>全体方針</small><select onchange="setRotationProfile(this.value)">'+Object.entries(ROTATION_PROFILES).map(([k,p])=>'<option value="'+k+'" '+(st.profile===k?'selected':'')+'>'+p.name+'</option>').join("")+'</select><button class="primary" onclick="executeRotationAI()">今週の判断を実行</button></div></div>'+
 '<div class="rotation-grid">'+plan.map(({h,decision:d})=>'<div class="rotation-row action-'+d.action+'"><div class="rotation-horse">'+horseVisualHtml(h,"small")+'<div><b>'+h.name+'</b><small>'+h.age+'歳 / '+raceClass(h)+' / 疲労'+h.fatigue+' / 調子'+h.condition+'</small></div></div><div class="rotation-decision"><span class="rotation-action">'+rotationActionLabel(d)+'</span><b>'+(d.action==="race"&&d.race?d.race.name:d.target?'目標 '+d.target.race.name:'今週調整')+'</b><small>'+d.reason+'</small></div><div class="rotation-target">'+(d.target?'<b>'+d.target.race.ahead+'週後</b><small>'+d.target.race.grade+' '+d.target.race.surface+d.target.race.dist+'m</small>':'<b>—</b><small>主要目標なし</small>')+'</div><select class="rotation-horse-profile" onchange="setRotationProfile(this.value,\''+h.id+'\')">'+Object.entries(ROTATION_PROFILES).map(([k,p])=>'<option value="'+k+'" '+(horseRotationProfile(h)===k?'selected':'')+'>'+p.name+'</option>').join("")+'</select></div>').join("")+'</div>'+
 '<details class="rotation-help"><summary>AI判断基準</summary><div class="small">G1逆算は主要目標3週前から前哨戦より疲労回復を優先。育成優先は完成度が低い馬の出走閾値を上げ、故障回避は疲労45以上で休養判断。AIは出走を「登録」まで行い、レース本番の実行はプレイヤーが確認できます。</div></details></section>';
}
const __hotfix29DefaultState=defaultState;
defaultState=function(){const s=__hotfix29DefaultState();s.rotationAI={profile:"balanced",horseProfiles:{},history:[],enabled:false};return s};
const __hotfix29Migrate=migrate;
migrate=function(s){const out=__hotfix29Migrate(s);out.rotationAI=(out.rotationAI&&typeof out.rotationAI==="object")?out.rotationAI:{profile:"balanced",horseProfiles:{},history:[],enabled:false};return out};
const __hotfix29RenderStable=renderStable;
renderStable=function(){__hotfix29RenderStable();const el=document.getElementById("tab-stable");if(el)el.insertAdjacentHTML("afterbegin",rotationAiHtml())};
window.setRotationProfile=setRotationProfile;
window.executeRotationAI=executeRotationAI;
window.rotationDecision=rotationDecision;
window.rotationPlan=rotationPlan;
window.rotationAiHtml=rotationAiHtml;
