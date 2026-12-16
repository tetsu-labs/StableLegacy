/* Stable Legacy Windows 11 standalone bundle.
   Built to run from file:// without ES module loading. */
// Deterministic Mulberry32 PRNG.
function createRng(seed = 1) {
  let state = seed >>> 0;
  return {
    seed: state,
    next() {
      state |= 0;
      state = (state + 0x6D2B79F5) | 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    int(min, max) {
      if (!Number.isInteger(min) || !Number.isInteger(max) || max < min) {
        throw new RangeError('rng.int requires integer min <= max');
      }
      return Math.floor(this.next() * (max - min + 1)) + min;
    }
  };
}

const MAX_ENTRIES = 500;
const entries = [];

function push(level, event, data = {}) {
  const entry = {
    ts: new Date().toISOString(),
    level,
    event,
    data: sanitize(data)
  };
  entries.push(entry);
  if (entries.length > MAX_ENTRIES) entries.shift();
  return entry;
}

function sanitize(value) {
  try {
    return JSON.parse(JSON.stringify(value));
  } catch {
    return { unserializable: true, type: typeof value };
  }
}

const logger = {
  info: (event, data) => push('info', event, data),
  warn: (event, data) => push('warn', event, data),
  error: (event, error, data = {}) => push('error', event, {
    ...data,
    error: error instanceof Error ? {
      name: error.name,
      message: error.message,
      stack: error.stack
    } : String(error)
  }),
  all: () => structuredClone(entries),
  clear: () => { entries.length = 0; },
  exportJson: () => JSON.stringify(entries, null, 2)
};

if (typeof window !== 'undefined') {
  window.addEventListener('error', (e) => logger.error('window.error', e.error ?? e.message));
  window.addEventListener('unhandledrejection', (e) => logger.error('window.unhandledrejection', e.reason));
}


function mountDevPanel({ getState, getFlags }) {
  const root = document.createElement('aside');
  root.id = 'dev-panel';
  root.hidden = true;
  root.innerHTML = `
    <div class="dev-header"><strong>Developer Panel</strong><button data-dev-close>×</button></div>
    <pre data-dev-state></pre>
    <div class="dev-actions">
      <button data-export-log>Export logs</button>
      <button data-clear-log>Clear logs</button>
    </div>`;
  document.body.append(root);

  const stateEl = root.querySelector('[data-dev-state]');
  const render = () => {
    stateEl.textContent = JSON.stringify({
      state: getState(),
      flags: getFlags(),
      recentLogs: logger.all().slice(-10)
    }, null, 2);
  };

  const toggle = () => {
    root.hidden = !root.hidden;
    if (!root.hidden) render();
  };

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'd') toggle();
  });
  root.querySelector('[data-dev-close]').addEventListener('click', toggle);
  root.querySelector('[data-clear-log]').addEventListener('click', () => { logger.clear(); render(); });
  root.querySelector('[data-export-log]').addEventListener('click', () => {
    const blob = new Blob([logger.exportJson()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `app-logs-${new Date().toISOString().replaceAll(':','-')}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  });

  return { toggle, render };
}




let runtimeRng = createRng(0x5A17E202);
function resetRuntimeSeed(seed){runtimeRng=createRng(seed>>>0);}
const runtimeRandom = () => runtimeRng.next();


"use strict";
const VERSION="0.5.8-hotfix34";
const NAMES_A=["アーク","ノヴァ","ミスト","ルーク","シエル","ヴァイス","クロノ","レイ","セレス","アルバ","ゼファー","オルカ","リベル","ルミナ","ガルド"];
const NAMES_B=["スター","ブレード","フェザー","ストーム","グレイス","フレア","リーフ","クラウン","スピカ","ロード","ハート","ノート","ウイング","ランナー","サージ"];
const BLOOD=["Northern Arc","Royal Crest","Sunday Vale","Mr. Fleet","Halo Mist","Native Road","Red Crown","Blue Dancer","Green Desert","Silver Hawk","Prime Stage","Moon River"];
const TRACKS=["東都","南関","洛陽","阪都","中京","北海","越後","九州"];
const GROWTH=["早熟","普通","晩成","持続"];
const STYLES=["逃げ","先行","差し","追込"];
const PERSONALITIES=["素直","闘争心旺盛","慎重","気難しい","のんびり","勝負好き"];
const GOINGS=["良","良","良","稍重","稍重","重","不良"];
const DIRECTIONS=["左","右"];
const LINE_NICKS={"Northern Arc":["Halo Mist","Blue Dancer"],"Royal Crest":["Mr. Fleet","Native Road"],"Sunday Vale":["Northern Arc","Red Crown"],"Mr. Fleet":["Royal Crest","Green Desert"],"Halo Mist":["Sunday Vale","Silver Hawk"],"Native Road":["Blue Dancer","Prime Stage"],"Red Crown":["Sunday Vale","Moon River"],"Blue Dancer":["Native Road","Northern Arc"]};

const SIRE_LINE_TRAITS={
 "Northern Arc":{label:"スピード型",boost:{speed:4,startSkill:2}},
 "Royal Crest":{label:"パワー型",boost:{power:4,hill:2}},
 "Sunday Vale":{label:"瞬発型",boost:{burst:4,guts:2}},
 "Mr. Fleet":{label:"先行力型",boost:{startSkill:4,speed:2}},
 "Halo Mist":{label:"芝・切れ型",boost:{turf:4,burst:2}},
 "Native Road":{label:"持久型",boost:{stamina:4,consistency:2}},
 "Red Crown":{label:"勝負根性型",boost:{guts:4,bigRace:2}},
 "Blue Dancer":{label:"万能型",boost:{consistency:3,temper:2}},
 "Green Desert":{label:"短距離型",boost:{speed:3,startSkill:3}},
 "Silver Hawk":{label:"丈夫型",boost:{health:3,consistency:3}},
 "Prime Stage":{label:"ダート型",boost:{dirt:4,power:2}},
 "Moon River":{label:"長距離型",boost:{stamina:3,guts:3}}
};
const BMS_LINE_EFFECTS={
 "Northern Arc":{label:"母父スピード",boost:{speed:2,startSkill:1}},
 "Royal Crest":{label:"母父パワー",boost:{power:2,hill:1}},
 "Sunday Vale":{label:"母父瞬発力",boost:{burst:2,guts:1}},
 "Mr. Fleet":{label:"母父先行力",boost:{startSkill:2,temper:1}},
 "Halo Mist":{label:"母父芝適性",boost:{turf:2,burst:1}},
 "Native Road":{label:"母父持久力",boost:{stamina:2,consistency:1}},
 "Red Crown":{label:"母父勝負根性",boost:{guts:2,bigRace:1}},
 "Blue Dancer":{label:"母父安定性",boost:{consistency:2,temper:1}},
 "Green Desert":{label:"母父短距離",boost:{speed:2,startSkill:1}},
 "Silver Hawk":{label:"母父丈夫さ",boost:{health:2,consistency:1}},
 "Prime Stage":{label:"母父ダート",boost:{dirt:2,power:1}},
 "Moon River":{label:"母父スタミナ",boost:{stamina:2,guts:1}}
};
const ANCESTOR_POOL=BLOOD.flatMap((x,i)=>Array.from({length:5},(_,j)=>`${x} ${String.fromCharCode(65+j)}`));
const JOCKEYS=[
 {id:"j1",name:"神谷レン",skill:92,pace:90,finish:94,style:"差し",fee:120000},
 {id:"j2",name:"白石ユウ",skill:86,pace:92,finish:82,style:"逃げ",fee:80000},
 {id:"j3",name:"黒川シン",skill:82,pace:80,finish:88,style:"追込",fee:65000},
 {id:"j4",name:"朝倉ミナ",skill:78,pace:84,finish:78,style:"先行",fee:45000},
 {id:"j5",name:"新人騎手",skill:68,pace:70,finish:66,style:"先行",fee:15000}
];
const TRAINERS=[
 {id:"t1",name:"早川 誠",training:1.13,recovery:1.00,injury:.90,race:1.008,weekly:70000,desc:"攻めの調教。能力上昇が大きい。"},
 {id:"t2",name:"守屋 澄",training:1.03,recovery:1.18,injury:.72,race:1.00,weekly:60000,desc:"故障予防と疲労回復を重視。"},
 {id:"t3",name:"戦田 迅",training:1.06,recovery:1.04,injury:.92,race:1.025,weekly:85000,desc:"レース仕上げに強い。"},
 {id:"t4",name:"新人調教師",training:.96,recovery:.98,injury:1.05,race:.995,weekly:25000,desc:"低コスト。牧場立ち上げ向け。"}
];
const FACILITY_META={track:{name:"坂路コース",base:700000,desc:"スピード・根性調教を強化"},gym:{name:"トレーニング棟",base:650000,desc:"スタミナ・パワー調教を強化"},clinic:{name:"診療所",base:800000,desc:"故障率低下・治療期間短縮・健康回復"},barn:{name:"厩舎",base:600000,desc:"疲労回復・維持費効率"}};
const NPC_NAMES=["白銀ファーム","紅葉牧場","蒼天レーシング","黒潮スタッド","王冠ホースクラブ"];
const CALENDAR=[
 {m:3,w:4,name:"春風スプリント",grade:"G1",dist:1200,surface:"芝",prize:18000000,age:"3+"},
 {m:4,w:2,name:"桜花クラシック",grade:"G1",dist:1600,surface:"芝",prize:22000000,age:"3F"},
 {m:4,w:4,name:"皐月クラシック",grade:"G1",dist:2000,surface:"芝",prize:24000000,age:"3"},
 {m:5,w:3,name:"優駿牝馬杯",grade:"G1",dist:2400,surface:"芝",prize:26000000,age:"3F"},
 {m:5,w:4,name:"王道ダービー",grade:"G1",dist:2400,surface:"芝",prize:30000000,age:"3"},
 {m:6,w:4,name:"グランドマイル",grade:"G1",dist:1600,surface:"芝",prize:20000000,age:"3+"},
 {m:9,w:4,name:"秋華クラシック",grade:"G1",dist:2000,surface:"芝",prize:22000000,age:"3F"},
 {m:10,w:3,name:"菊花クラシック",grade:"G1",dist:3000,surface:"芝",prize:26000000,age:"3"},
 {m:10,w:4,name:"秋天グランプリ",grade:"G1",dist:2000,surface:"芝",prize:28000000,age:"3+"},
 {m:11,w:4,name:"ジャパンマスターズ",grade:"G1",dist:2400,surface:"芝",prize:32000000,age:"3+"},
 {m:12,w:4,name:"有終グランプリ",grade:"G1",dist:2500,surface:"芝",prize:35000000,age:"3+"},
 {m:2,w:4,name:"冬王ダート",grade:"G1",dist:1800,surface:"ダート",prize:18000000,age:"4+"}
];
function r(a,b){return runtimeRandom()*(b-a)+a}function ri(a,b){return Math.floor(r(a,b+1))}function clamp(x,a,b){return Math.max(a,Math.min(b,x))}function yen(n){return Math.floor(n||0).toLocaleString()+"円"}function horseName(){return NAMES_A[ri(0,NAMES_A.length-1)]+NAMES_B[ri(0,NAMES_B.length-1)]}function uid(){return (crypto&&crypto.randomUUID)?crypto.randomUUID():Date.now()+"-"+runtimeRandom()}
function logError(kind,msg,extra=""){logger.error(kind,msg instanceof Error?msg:new Error(String(msg)),{extra:String(extra||""),gameDate:(S&&typeof dateText==="function"?dateText():"")});if(!S)return;S.errorLogs=S.errorLogs||[];S.errorLogs.unshift({time:new Date().toISOString(),gameDate:(typeof dateText==="function"?dateText():""),kind,msg:String(msg),extra:String(extra||"")});S.errorLogs=S.errorLogs.slice(0,300)}
window.addEventListener("error",e=>logError("window.error",e.message,`${e.filename||""}:${e.lineno||0}:${e.colno||0}`));window.addEventListener("unhandledrejection",e=>logError("unhandledrejection",e.reason?.stack||e.reason||"unknown rejection"));
function safe(fn,label){try{return fn()}catch(e){console.error(e);logError(label||"exception",e.stack||e.message);try{renderTools()}catch(_){}return null}}
function ancestorSeed(){const pool=[...ANCESTOR_POOL];for(let i=pool.length-1;i>0;i--){const j=ri(0,i);[pool[i],pool[j]]=[pool[j],pool[i]]}return pool.slice(0,14)}
function genIndividuality(q=50){const start=clamp(q+ri(-22,22),20,99),burst=clamp(q+ri(-22,22),20,99),wet=clamp(q+ri(-25,25),20,99),hill=clamp(q+ri(-25,25),20,99),bigRace=clamp(q+ri(-24,24),20,99),consistency=clamp(q+ri(-22,22),20,99),turn=runtimeRandom()<.23?"両":DIRECTIONS[ri(0,1)],personality=PERSONALITIES[ri(0,PERSONALITIES.length-1)];const quirks=[];if(start<=42)quirks.push("出遅れ癖");if(burst>=82)quirks.push("切れ味○");if(wet>=82)quirks.push("道悪巧者");if(hill>=82)quirks.push("坂巧者");if(bigRace>=84)quirks.push("大舞台○");if(consistency<=42)quirks.push("ムラ駆け");if(runtimeRandom()<.13)quirks.push("叩き良化");return{startSkill:start,burst,wet,hill,bigRace,consistency,turn,personality,quirks}}

function stringHash(s=""){let x=2166136261;for(let i=0;i<s.length;i++){x^=s.charCodeAt(i);x=Math.imul(x,16777619)}return x>>>0}
function horseVisual(h){
 const hash=stringHash(`${h.id||""}|${h.name||""}|${h.sire||""}`);
 const coats=[{key:"bay",label:"鹿毛"},{key:"darkbay",label:"黒鹿毛"},{key:"chestnut",label:"栗毛"},{key:"black",label:"青鹿毛"},{key:"gray",label:"芦毛"},{key:"lightbay",label:"明鹿毛"}];
 const markings=["none","star","blaze","sock"],coat=coats[hash%coats.length],mark=markings[(hash>>>5)%markings.length],silk=(hash>>>9)%6;
 return{coat:coat.key,coatLabel:coat.label,mark,silk};
}
function horseVisualHtml(h,size="normal"){
 const v=horseVisual(h),runner=size==="runner";
 return `<span class="horse-visual ${size} coat-${v.coat} mark-${v.mark} silk-${v.silk}" title="${h.name||""} / ${v.coatLabel}"><svg class="horse-vector" viewBox="0 0 120 72" aria-hidden="true"><g class="horse-tail"><path d="M24 31 C9 24 7 41 2 47 C12 43 16 38 27 39"/></g><g class="horse-animal"><ellipse class="horse-torso" cx="55" cy="36" rx="30" ry="16"/><path class="horse-neck" d="M73 33 C78 18 85 11 96 15 L101 25 C91 27 86 33 82 42 Z"/><ellipse class="horse-head" cx="102" cy="22" rx="12" ry="8" transform="rotate(8 102 22)"/><path class="horse-ear" d="M96 15 L96 6 L102 15 Z M104 15 L109 7 L109 17 Z"/><circle class="horse-eye" cx="106" cy="20" r="1.7"/><g class="leg leg-back"><path d="M38 45 L27 66 L33 67 L46 48 Z"/><path d="M49 47 L44 68 L50 68 L56 46 Z"/></g><g class="leg leg-front"><path d="M72 46 L84 66 L90 65 L79 43 Z"/><path d="M65 47 L69 69 L75 68 L72 44 Z"/></g></g><g class="race-tack"><path class="saddle" d="M42 24 Q57 16 70 25 L67 36 Q55 31 43 36 Z"/><path class="saddle-stripe" d="M51 21 L57 34 L63 21 Z"/></g>${runner?`<g class="jockey"><circle cx="61" cy="9" r="6"/><path d="M57 14 L49 27 L63 28 L69 15 Z"/><path class="jockey-arm" d="M64 16 L78 23 L76 27 L62 21 Z"/><path class="jockey-leg" d="M53 26 L43 38 L48 41 L60 29 Z"/></g>`:""}<path class="horse-blaze" d="M101 15 L104 16 L102 26 L99 25 Z"/><circle class="horse-star" cx="102" cy="17" r="2.5"/></svg><span class="horse-mark"></span></span>`;
}

function traitTags(h){const a=[];if(h.quirks?.length)a.push(...h.quirks);if(h.turn&&h.turn!=="両")a.push(`${h.turn}回り○`);if(h.personality)a.push(h.personality);return a.slice(0,5)}
function potentialScore(h){return Math.round((rawAbility(h)*.72+(h.burst||50)*.08+(h.startSkill||50)*.05+(h.bigRace||50)*.05+(h.consistency||50)*.04+(h.wet||50)*.03+(h.hill||50)*.03))}
function horseNote(h){const p=potentialScore(h);let lead=p>=82?"かなりの器。重賞級まで期待できる。":p>=72?"素質を感じる。条件が噛み合えば上を狙える。":p>=62?"堅実型。適性を見極めたい。":"現状は成長待ち。得意条件に絞りたい。";if(h.growth==="晩成"&&h.age<=3)lead+=" 晩成型なので完成は先。";if((h.quirks||[]).includes("ムラ駆け"))lead+=" 走りにムラがある。";if((h.quirks||[]).includes("出遅れ癖"))lead+=" ゲートが課題。";return lead}
function storyEvent(h,text){h.story=h.story||[];if(!h.story.includes(text))h.story.unshift(text);h.story=h.story.slice(0,16)}
function recordHorseEvent(h,type,text,quiet=false,tone="neutral"){S.horseEvents=S.horseEvents||[];const e={date:dateText(),horse:h.name,type,text,tone};S.horseEvents.unshift(e);S.horseEvents=S.horseEvents.slice(0,30);storyEvent(h,`${type}: ${text}`);if(!quiet)log(`${h.name} — ${type}: ${text}`);return e}
function injuryLabel(h){if(!h?.injury)return "健康";return `${h.injury.name} / 残り${h.injury.weeksRemaining}週`}
function inflictInjury(h,source="調教",quiet=false,forcedWeeks=null){if(!h||h.injury)return h?.injury||null;const clinic=facilityLevel("clinic"),base=forcedWeeks??ri(1,4),severity=base>=4?"重":base>=3?"中":"軽";const names=severity==="重"?["腱部炎症","脚部捻挫"]:severity==="中"?["球節炎","筋肉痛"]:["軽い脚部不安","歩様の乱れ"];let weeks=Math.max(1,base-Math.floor((clinic-1)/2));const injury={name:names[ri(0,names.length-1)],totalWeeks:weeks,weeksRemaining:weeks,severity,source,startDate:dateText()};h.injury=injury;h.rehabCare=false;h.health=clamp(h.health-ri(8,18)-weeks*2,10,100);h.fatigue=clamp(h.fatigue+ri(4,10),0,100);recordHorseEvent(h,"故障",`${injury.name}。全治${weeks}週の見込み。${source}を中止して休養へ。`,quiet,"bad");return injury}
function injuryRecoveryTick(h,quiet=false){if(!h?.injury)return;const clinic=facilityLevel("clinic");let progress=1;if(h.rehabCare)progress++;if(clinic>=4&&runtimeRandom()<.5)progress++;const before=h.injury.weeksRemaining;h.injury.weeksRemaining=Math.max(0,before-progress);h.health=clamp(h.health+ri(4,8)+clinic,0,100);h.fatigue=clamp(h.fatigue-ri(7,14),0,100);h.condition=clamp(h.condition+ri(-1,3),25,100);h.rehabCare=false;if(h.injury.weeksRemaining<=0){const old=h.injury;h.injury=null;h.health=Math.max(h.health,65);recordHorseEvent(h,"復帰",`${old.name}から復帰。調教を再開できる。`,quiet,"good")}}
function weeklyHorseEvents(quiet=false){const pool=(S.horses||[]).filter(h=>h.age>=2&&h.health>25&&!h.injury);if(!pool.length)return null;const chance=Math.min(.18,.035*pool.length);if(runtimeRandom()>chance)return null;const h=pool[ri(0,pool.length-1)],roll=runtimeRandom();if(roll<.24){const v=ri(8,15);h.condition=clamp(h.condition+v,0,100);return recordHorseEvent(h,"好調",`動きが軽く、調子が${v}上向いた。`,quiet,"good")}if(roll<.43){const v=ri(8,14);h.condition=clamp(h.condition-v,0,100);return recordHorseEvent(h,"スランプ",`反応が鈍く、調子が${v}低下した。`,quiet,"bad")}if(roll<.58){return inflictInjury(h,"日常管理",quiet,ri(1,3))}if(roll<.75){const t=ri(1,3),c=ri(1,2);h.temper=clamp(h.temper+t,0,100);h.consistency=clamp(h.consistency+c,0,100);return recordHorseEvent(h,"精神成長",`落ち着きが増した。気性+${t}、安定+${c}。`,quiet,"good")}if(roll<.91){const stat=[["speed","スピード"],["stamina","スタミナ"],["power","パワー"],["guts","根性"],["burst","瞬発力"]][ri(0,4)];h[stat[0]]=clamp(h[stat[0]]+1,0,100);return recordHorseEvent(h,"成長の兆し",`${stat[1]}がわずかに伸びた。`,quiet,"good")}if(!h.awakened&&h.age>=3&&h.age<=5){h.awakened=true;h.speed=clamp(h.speed+2,0,100);h.burst=clamp(h.burst+3,0,100);h.power=clamp(h.power+1,0,100);h.bigRace=clamp(h.bigRace+2,0,100);return recordHorseEvent(h,"覚醒",`一段上の走りを見せ始めた。SP+2、瞬発+3、PW+1、大舞台+2。`,quiet,"good")}const v=ri(6,10);h.condition=clamp(h.condition+v,0,100);return recordHorseEvent(h,"好気配",`活気があり、調子が${v}上向いた。`,quiet,"good")}
