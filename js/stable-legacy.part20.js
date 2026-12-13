/* hotfix32: beginner / advanced UI modes */
const UI_MODES={
 beginner:{name:"初心者",desc:"重要な判断と推奨行動を優先し、詳細指標は折りたたむ。"},
 advanced:{name:"上級者",desc:"内部指標・血統・ローテーション・レース情報を常時表示。"}
};
function uiModeEnsure(){
 S.uiMode=UI_MODES[S.uiMode]?S.uiMode:"beginner";
 return S.uiMode;
}
function isAdvancedMode(){return uiModeEnsure()==="advanced"}
function setUiMode(mode){
 if(!UI_MODES[mode])return false;
 S.uiMode=mode;
 autosaveGame("ui-mode");
 document.body.dataset.uiMode=mode;
 renderAll();
 if(typeof renderTools==="function")renderTools();
 return true;
}
function uiModeBadgeHtml(){
 const m=uiModeEnsure(),meta=UI_MODES[m];
 return '<div class="ui-mode-badge"><span>'+meta.name+'モード</span><small>'+meta.desc+'</small><button onclick="setUiMode(\''+(m==="beginner"?"advanced":"beginner")+'\')">'+(m==="beginner"?"上級者へ":"初心者へ")+'</button></div>';
}
function beginnerGuideHtml(){
 const tips=typeof gameAdvisor==="function"?gameAdvisor():[];
 return '<section class="beginner-guide card"><div class="top"><div><div class="eyebrow">BEGINNER GUIDE</div><h2>今やること</h2></div><span class="tag">'+(tips.length?tips.length+"件":"自由行動")+'</span></div><div class="beginner-actions">'+(tips.length?tips.slice(0,3).map((x,i)=>'<button class="'+(i===0?"primary":"")+'" onclick="showTab(\''+x.tab+'\')"><b>'+(i===0?"最優先：":"")+x.title+'</b><small>'+x.reason+'</small></button>').join(""):'<div class="muted">危険な状態はありません。好きな行動を選べます。</div>')+'</div></section>';
}
function beginnerStableSummaryHtml(){
 const hs=S.horses||[],ready=hs.filter(h=>horseStatus(h).label==="出走候補").length,rest=hs.filter(h=>h.injury||h.fatigue>=60||h.health<70).length;
 return '<div class="beginner-summary-strip"><div><small>現役</small><b>'+hs.length+'頭</b></div><div><small>出走候補</small><b>'+ready+'頭</b></div><div><small>要休養/治療</small><b>'+rest+'頭</b></div><div><small>推奨</small><b>'+(rest?"回復優先":ready?"レース確認":"調教")+'</b></div></div>';
}
function beginnerBreedSummaryHtml(){
 const m=(S.mares||[])[0],st=(S.stallions||[])[0];
 if(!m||!st)return'<div class="beginner-callout muted">繁殖牝馬か種牡馬が不足しています。</div>';
 const pv=breedingPreview(m,st);
 return '<div class="beginner-callout"><b>配合の見方</b><span>まず評価ランクとG1級確率を見る。ニックス・インブリードなど詳細は上級者モードで常時表示。</span><small>現在の先頭候補 '+m.name+' × '+st.name+' / 評価 '+pv.score+'</small></div>';
}
function beginnerRaceSummaryHtml(){
 const races=currentRaces||[],best=[];
 for(let i=0;i<races.length;i++){
   for(const h of S.horses||[]){
     if(eligible(h,races[i]))best.push({h,r:races[i],fit:typeof rotationRaceFit==="function"?rotationRaceFit(h,races[i],false):0});
   }
 }
 best.sort((a,b)=>b.fit-a.fit);
 const x=best[0];
 return '<div class="beginner-callout"><b>レース判断</b><span>'+(x?x.h.name+' → '+x.r.name+' が今週の有力候補。':'今週は無理に出走しなくてもよい。')+'</span><small>初心者モードでは適性・疲労を要約。順位変化や戦術詳細はリプレイ中のみ表示。</small></div>';
}
function applyUiModeDecorations(){
 document.body.dataset.uiMode=uiModeEnsure();
 const top=document.querySelector("header")||document.body;
 if(!document.getElementById("uiModeDock")){
   const d=document.createElement("div");d.id="uiModeDock";d.innerHTML=uiModeBadgeHtml();top.appendChild(d);
 }else document.getElementById("uiModeDock").innerHTML=uiModeBadgeHtml();
}
const __hotfix31DefaultState=defaultState;
defaultState=function(){const s=__hotfix31DefaultState();s.uiMode="beginner";return s};
const __hotfix31Migrate=migrate;
migrate=function(s){const out=__hotfix31Migrate(s);out.uiMode=UI_MODES[out.uiMode]?out.uiMode:"beginner";return out};

const __hotfix31RenderHome=renderHome;
renderHome=function(){__hotfix31RenderHome();const el=document.getElementById("tab-home");if(el&&!isAdvancedMode())el.insertAdjacentHTML("afterbegin",beginnerGuideHtml());applyUiModeDecorations()};

const __hotfix31RenderStable=renderStable;
renderStable=function(){
 __hotfix31RenderStable();
 const el=document.getElementById("tab-stable");if(!el)return;
 if(!isAdvancedMode()){
   el.insertAdjacentHTML("afterbegin",beginnerStableSummaryHtml());
   el.querySelectorAll(".rotation-ai,.potential-panel,.ability-grid,.manager-panel details,.stable-side-tabs").forEach(x=>x.classList.add("advanced-only"));
 }
 applyUiModeDecorations();
};

const __hotfix31RenderBreed=renderBreed;
renderBreed=function(){
 __hotfix31RenderBreed();
 const el=document.getElementById("tab-breed");if(!el)return;
 if(!isAdvancedMode()){
   el.insertAdjacentHTML("afterbegin",beginnerBreedSummaryHtml());
   el.querySelectorAll(".breeding-simulator,.pedigree-board,.breed-effects,.sim-details").forEach(x=>x.classList.add("advanced-only"));
 }
 applyUiModeDecorations();
};

const __hotfix31RenderRace=renderRace;
renderRace=function(){
 __hotfix31RenderRace();
 const el=document.getElementById("tab-race");if(!el)return;
 if(!isAdvancedMode()){
   el.insertAdjacentHTML("afterbegin",beginnerRaceSummaryHtml());
   el.querySelectorAll(".race-timeline,.race-rule-note,.race-right .race-panel:nth-child(n+2),.race-live-meta,.replay-position-chip").forEach(x=>x.classList.add("advanced-only"));
 }
 applyUiModeDecorations();
};

const __hotfix31RenderRecord=renderRecord;
renderRecord=function(){
 __hotfix31RenderRecord();
 const el=document.getElementById("tab-record");if(!el)return;
 if(!isAdvancedMode()){
   el.querySelectorAll(".blood-history-grid,.blood-table,.legacy-history,.chronicle-years").forEach(x=>x.classList.add("advanced-only"));
 }
 applyUiModeDecorations();
};

const __hotfix31RenderTools=renderTools;
renderTools=function(){
 __hotfix31RenderTools();
 const el=document.getElementById("tab-tools");if(!el)return;
 el.insertAdjacentHTML("afterbegin",'<div class="card ui-mode-settings"><div class="top"><div><h2>表示モード</h2><div class="small">初心者は判断優先、上級者は全指標表示。</div></div><div class="ui-mode-buttons"><button class="'+(uiModeEnsure()==="beginner"?"primary":"")+'" onclick="setUiMode(\'beginner\')">初心者</button><button class="'+(uiModeEnsure()==="advanced"?"primary":"")+'" onclick="setUiMode(\'advanced\')">上級者</button></div></div></div>');
 applyUiModeDecorations();
};

const __hotfix31RenderAll=renderAll;
renderAll=function(){__hotfix31RenderAll();applyUiModeDecorations()};
window.setUiMode=setUiMode;
window.uiModeEnsure=uiModeEnsure;
window.isAdvancedMode=isAdvancedMode;
window.renderHome=renderHome;
window.renderStable=renderStable;
window.renderBreed=renderBreed;
window.renderRace=renderRace;
window.renderRecord=renderRecord;
window.renderTools=renderTools;
window.renderAll=renderAll;
try{renderAll();applyUiModeDecorations()}catch(e){if(typeof captureError==="function")captureError(e,"hotfix32.postload")}
