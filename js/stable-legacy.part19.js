/* hotfix31: race readability */
function replayPreviousFrame(){const fs=replayFrames(),i=clamp(Number(S.replayUiIndex||0),0,Math.max(0,fs.length-1));return i>0?fs[i-1]:null}
function replayRankDelta(id){
 const cur=currentReplayFrame(),prev=replayPreviousFrame();
 const c=(cur?.positions||[]).find(p=>p.id===id),p=(prev?.positions||[]).find(x=>x.id===id);
 if(!c||!p)return 0;return p.liveRank-c.liveRank;
}
function replayLeaderPct(){const ps=currentReplayFrame()?.positions||[];return ps.length?Math.max(...ps.map(p=>Number(p.pct)||0)):0}
function replayGapText(p){
 const lead=replayLeaderPct(),rc=S.lastRace,dist=Number(rc?.dist)||2000;
 const gapPct=Math.max(0,lead-(Number(p?.pct)||0));
 if(gapPct<.12)return"先頭";
 const meters=Math.max(1,Math.round(gapPct/100*dist));
 if(meters<=4)return"クビ差";
 if(meters<=8)return"1/2馬身";
 if(meters<=15)return"1馬身";
 return meters+"m差";
}
function replayRunningStyle(p){return p.runningStyle||p.style||"先行"}
function replayPositionBand(rank,total=12){
 const r=Number(rank)||total;if(r<=2)return"先頭圏";if(r<=Math.ceil(total*.42))return"好位";if(r<=Math.ceil(total*.72))return"中団";return"後方";
}
function replayMomentum(p){
 const d=replayRankDelta(p.id);
 if(d>=3)return{label:"急上昇",cls:"surging",mark:"▲"+d};
 if(d>0)return{label:"上昇",cls:"up",mark:"▲"+d};
 if(d<=-3)return{label:"後退",cls:"falling",mark:"▼"+Math.abs(d)};
 if(d<0)return{label:"後退",cls:"down",mark:"▼"+Math.abs(d)};
 return{label:"維持",cls:"flat",mark:"→"};
}
function raceUiHorseList(){
 const playerIds=new Set((S.horses||[]).map(h=>h.id)),frame=currentReplayFrame(),liveMap=new Map((frame?.positions||[]).map(p=>[p.id,p]));
 const field=(S.lastReplay?.field||[]),list=field.length?field:(S.horses||[]).slice(0,12).map(h=>({x:h,rank:null}));
 return list.map((z,i)=>{
  const h=z.x||z,player=playerIds.has(h.id),live=liveMap.get(h.id),finished=Number(S.replayUiIndex||0)>=Math.max(0,replayFrames().length-1);
  const odds=Math.max(1.5,Math.round((110/Math.max(25,ability(h)))*10)/10),m=live?replayMomentum(live):null;
  const rank=live?(finished?(live.finalRank||live.liveRank):live.liveRank):null;
  return '<div class="race-entry '+(player?"player":"")+' '+(m?m.cls:"")+'"><div class="race-num">'+(rank||i+1)+'</div><div class="race-entry-main"><b>'+h.name+'</b><div class="race-meta">'+(h.age||2)+'歳'+(h.sex||"")+' / '+replayRunningStyle(h)+' / 調子'+(h.condition??"-")+'</div>'+(live?'<div class="race-live-meta"><span>'+replayPositionBand(rank,list.length)+'</span><span>'+replayGapText(live)+'</span><span class="rank-move '+m.cls+'">'+m.mark+'</span></div>':'')+'</div><div class="race-odds">'+(live?(finished?rank+'着':rank+'位'):odds+'倍')+'</div></div>';
 }).join("");
}
function replayHorsePositions(){
 const frame=currentReplayFrame(),positions=frame?.positions||[];if(!positions.length)return"";
 const total=positions.length;
 return positions.slice(0,12).map(p=>{
  const wide=(p.flags||[]).includes("外々")&&(Number(S.replayUiIndex||0)===2||Number(S.replayUiIndex||0)===3);
  const bottom=10+((Math.max(1,p.liveRank)-1)%6)*8.7+(wide?5:0),player=!!p.user,m=replayMomentum(p),band=replayPositionBand(p.liveRank,total);
  return '<span class="replay-horse '+(player?"player ":"")+m.cls+'" data-rid="'+p.id+'" style="left:'+clamp(p.pct*.94,3,95)+'%;bottom:'+clamp(bottom,8,61)+'%;z-index:'+(30-Math.min(20,p.liveRank))+'"><span class="replay-silks">'+horseVisualHtml(p,"runner")+'</span><span class="replay-live-rank">'+p.liveRank+'</span><span class="replay-label">'+p.name+'</span><span class="replay-position-chip">'+band+' · '+replayGapText(p)+' · '+m.mark+'</span><span class="replay-fx"></span></span>';
 }).join("");
}
function liveTop3Html(){
 const f=currentReplayFrame(),ord=[...(f?.positions||[])].sort((a,b)=>a.liveRank-b.liveRank).slice(0,3);
 return ord.map(p=>'<span class="'+(p.user?"player":"")+'"><b>'+p.liveRank+'</b><em>'+p.name+'</em><small>'+replayGapText(p)+'</small></span>').join("");
}
function replayFocusStatusHtml(){
 const ps=currentReplayFrame()?.positions||[],owned=ps.filter(p=>p.user).sort((a,b)=>a.liveRank-b.liveRank),focus=owned[0]||ps.slice().sort((a,b)=>a.liveRank-b.liveRank)[0];
 if(!focus)return'<div class="race-focus-empty">レース開始後に位置情報を表示</div>';
 const m=replayMomentum(focus),flags=(focus.flags||[]).slice(0,3);
 return '<div class="race-focus-card"><div><small>'+(focus.user?"YOUR HORSE":"LEADER")+'</small><b>'+focus.name+'</b></div><div class="focus-rank"><strong>'+focus.liveRank+'</strong><span>位</span></div><div><small>位置</small><b>'+replayPositionBand(focus.liveRank,ps.length)+'</b></div><div><small>先頭との差</small><b>'+replayGapText(focus)+'</b></div><div><small>順位変化</small><b class="'+m.cls+'">'+m.mark+'</b></div><div><small>脚質</small><b>'+replayRunningStyle(focus)+'</b></div>'+(flags.length?'<div class="focus-flags">'+flags.map(x=>'<span>'+x+'</span>').join("")+'</div>':'')+'</div>';
}
function replayOrderStripHtml(){
 const ps=[...(currentReplayFrame()?.positions||[])].sort((a,b)=>a.liveRank-b.liveRank);
 if(!ps.length)return"";
 return '<div class="race-order-strip">'+ps.map(p=>'<span class="'+(p.user?"player":"")+'"><b>'+p.liveRank+'</b>'+p.name+'</span>').join("")+'</div>';
}
function replayCommentary(){
 const f=currentReplayFrame();if(!f)return"レースを選択して出走すると、ここに実況リプレイが表示される。";
 const base=f.commentary||f.text||f.message||"馬群が動く。",ps=[...(f.positions||[])].sort((a,b)=>a.liveRank-b.liveRank),lead=ps[0],owned=ps.filter(p=>p.user).sort((a,b)=>a.liveRank-b.liveRank)[0];
 let extra=lead?" 現在先頭は"+lead.name+"。":"";
 if(owned)extra+=" 自馬"+owned.name+"は"+owned.liveRank+"位・"+replayPositionBand(owned.liveRank,ps.length)+"、"+replayGapText(owned)+"。";
 return base+extra;
}
const __hotfix30PremiumRaceHtml=premiumRaceHtml;
premiumRaceHtml=function(){
 const races=currentRaces||[],rc=S.lastRace?{grade:S.lastRace.grade,surface:S.lastRace.surface,dist:S.lastRace.dist,name:S.lastRace.race}:races[0]||null,frames=replayFrames(),idx=Number(S.replayUiIndex||0);
 return '<div class="race-shell cinematic-race hotfix31-race"><div class="race-side"><div class="race-panel"><div class="top"><h3>出走馬一覧</h3><span class="tag">順位リアルタイム</span></div><div class="race-entry-list">'+raceUiHorseList()+'</div></div></div>'+
 '<div class="race-center"><div class="race-panel"><div class="top"><div><span class="tag">'+(rc?.grade||"RACE")+'</span> <b>'+(rc?.name||"")+' '+(rc?rc.surface+rc.dist+"m":"レースリプレイ")+'</b></div><div class="accent" id="replayCounter">'+(frames.length?(idx+1)+"/"+frames.length:"待機中")+'</div></div>'+
 (frames.length?'<div class="race-stage" data-phase="'+idx+'"><div class="sky-speed"></div><div class="grandstand"></div><div class="track-lanes"></div><div class="distance-board">'+(replayPhaseNames()[idx]||"")+'</div><div class="finish-post"></div><div class="live-top3" id="liveTop3">'+liveTop3Html()+'</div>'+replayHorsePositions()+'<div class="track-dust"></div></div>'+replayOrderStripHtml():'<div class="replay-empty"><div><div style="font-size:58px">♞</div><div>レース出走後にリプレイが表示されます</div></div></div>')+
 '<div class="race-focus-wrap">'+replayFocusStatusHtml()+'</div><div class="race-commentary readable-commentary" id="premiumReplayComment"><strong>'+(frames[idx]?.label||replayPhaseNames()[idx]||"実況")+'</strong><br>'+replayCommentary()+'</div><div class="race-controls"><button onclick="advanceReplay(-1)">◀ 前</button><button class="primary" onclick="advanceReplay(1)">次 ▶</button><button class="primary" onclick="playPremiumReplay(Number(S.replayUiIndex||0))">▶ 自動実況</button><button onclick="stopPremiumReplay()">⏸ 停止</button><button onclick="stopPremiumReplay();S.replayUiIndex=0;renderRace()">↺ 最初から</button><span class="speed-control">速度 <button onclick="setReplaySpeed(.75)">0.75×</button><button onclick="setReplaySpeed(1)">1×</button><button onclick="setReplaySpeed(1.5)">1.5×</button></span></div><div class="race-timeline">'+replayPhaseNames().map((n,i)=>'<div class="phase '+(i===idx?"active":"")+'" onclick="stopPremiumReplay();renderReplayFrameCinematic('+i+')"><b>'+n+'</b><span>'+(frames[i]?.commentary||frames[i]?.text||"")+'</span></div>').join("")+'</div></div>'+
 '<div class="race-panel" style="margin-top:10px"><h3>今週のレース</h3><div class="race-rule-note">レースは2AP。クラスは 未勝利→1勝級→2勝級→3勝級→OP。G1はOP入り＋重賞1勝が必要。残り2AP以上なら調教後でも出走可能。</div><div class="grid">'+races.map((r,i)=>'<div class="card span4"><div class="top"><b>'+r.grade+'</b><span>'+r.surface+r.dist+'m</span></div><div class="small">1着 '+yen(r.prize)+'</div>'+raceRegistrationControls(i)+raceProgramTable(i)+'<button class="primary" style="width:100%;margin-top:6px" '+(isRaceCompleted(i)?"disabled":"")+' onclick="enterRace(\'\','+i+')">'+(isRaceCompleted(i)?"このレースは開催済み":"登録馬をまとめて発走（各2AP）")+'</button>'+betPanelForRace(r,i)+'</div>').join("")+'</div></div></div>'+
 '<div class="race-right">'+(S.lastRace?.ownedResults?.length?'<div class="race-panel"><h3>持ち馬結果</h3>'+S.lastRace.ownedResults.map(x=>'<div class="lineage"><span><b>'+x.name+'</b></span><span>'+x.rank+'着 / '+yen(x.earned||0)+'</span></div>').join("")+'</div>':"")+'<div class="race-panel"><h3>馬券成績</h3>'+bettingSummaryHtml()+'<div class="small" style="margin-top:7px">単勝=1着 / 複勝=3着以内。</div></div><div class="race-panel"><h3>レース戦術サマリー</h3>'+raceTacticSummary()+'</div><div class="race-panel"><h3>上位結果</h3><div id="raceResultArea">'+raceResultCards()+'</div></div><div class="race-panel"><h3>ポストレース診断</h3><div class="small">'+(frames.length&&idx<frames.length-1?"レース終了後に表示":S.lastReplay?.diagnosis||"レース後に疲労・健康・次走推奨を表示する。")+'</div></div></div></div>';
};
window.replayFocusStatusHtml=replayFocusStatusHtml;
window.replayOrderStripHtml=replayOrderStripHtml;
