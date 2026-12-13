# Stable Legacy — v0.5.8 hotfix34

## 概要
競走馬育成・繁殖・血統・牧場経営・競り・馬券・海外カジノ・NPC牧場との交渉/買収を統合した長期経営シミュレーション。

## 起動
`START_STABLE_LEGACY.bat` または `index.html` をダブルクリック。

## hotfix17
- 調教強度（軽め/標準/強め）、大成功、計測タイム、演出
- 個体外見、ライブ競り、WebAudio SE
- 30年キャンペーン、初心者助言、30年バランス監査

## hotfix18 — International Casino Route
- マカオ / ラスベガスへの海外渡航
- スロット、ブラックジャック、簡易ポーカートーナメント
- 賭け金・払戻・渡航費を経営帳簿へ記録
- カジノ通算収支と履歴を保存

## hotfix19 — Strategy / Influence
- 影響力 0–100
- NPC牧場との関係値
- 調教師/騎手の引き抜き
- 融資、持分転換、牧場買収、子会社配当
- 情報屋イベント
- 調略専用タブ

## hotfix20 — Race Visual Upgrade
- 2Dベクター馬グラフィック
- 毛色/白斑
- 横向きレース馬＋騎手
- 脚/尻尾アニメーション
- PHOTO FINISH 演出

## hotfix21 — Ranch Visual Growth
- 牧場景観を5段階で発展表示
- 施設レベル・資金・名声・保有馬・傘下牧場を景観へ反映
- 厩舎、調教場、育成棟、診療所、オーナー邸、本社、傘下牧場を段階表示
- Stage 5 は `LEGACY EMPIRE`

## hotfix22 — Restart / Save Recovery
- 再起動時の保存領域エラーで起動不能になる経路を修正
- 本セーブ破損時はバックアップから自動復旧
- 「つづきから」でセーブを再読込し、失敗してもタイトルで固まらない
- 週進行時、ページ非表示時、終了時の自動保存を強化
- localStorage が利用不能でも新規ゲームを起動可能

## Current verification
- 73 / 73 tests PASS
- Structure check PASS
- 100-year long-run integrity PASS
- Legacy save migration PASS

## Platform
- Windows 11 standalone: Node.js不要
- Android: standalone HTML buildあり


## GitHub repository layout
- `index.html`: file:// friendly entry point
- `js/stable-legacy.part01.js` ... `part11.js` + `part06b.js`: hotfix22 runtime
- `css/style.part01.css` ... `part04.css`: UI / race / ranch visuals
- `scripts/build-bundle.mjs`: optional bundle generator
- `START_STABLE_LEGACY.bat`: Windows launcher

### Background assets
GitHub版は `assets/` 配下の軽量SVG背景を直接利用します。タイトル・厩舎・レースの3画面で外部PNGなしに背景が表示され、`file://` 起動でも相対パスで読み込めます。

The chat-packaged Windows/Android builds contain the full generated PNG background assets. The GitHub connector used for this upload cannot directly transfer local binary PNG files, so those four large background PNGs are not committed here. The game logic and SVG/CSS horse/ranch/race rendering remain available; missing background images fall back to the CSS/gradient presentation.


## hotfix23 — Owner Dynasty Succession
- 主人公年齢を毎年進行
- 62歳から後継者候補3名を提示
- 68歳まで未選択なら適性最高候補へ自動交代
- 現金・馬・牧場・負債は100%継承
- 影響力82%、未買収NPC関係値85%を継承
- 歴代当主成績・一族威信・先代レガシーを記録
- 後継者特性を実処理へ接続：生産家/経営者/交渉人/調教師肌/国際派


## hotfix24 — GitHub Visual Asset Completion
- タイトル・厩舎・レース背景をSVG化
- GitHub上に `assets/stable_title_premium.svg` / `stable_stable_premium.svg` / `stable_race_premium.svg` を追加
- CSSのPNG参照をSVGへ置換
- clone後の `file://` 起動で背景欠落しない構成へ変更


## hotfix25 — Breeding Simulator
- 選択した繁殖牝馬×種牡馬を240頭固定シードで仮想生成
- 実際の産駒生成式と同系統の遺伝計算を使用
- SP/ST/PW/根性/瞬発/大舞台の10–90パーセンタイル表示
- 総合能力レンジ、距離予測、芝/ダート傾向を表示
- G1級競走指数80以上の推定確率を表示
- インブリード/アウトブリード/ニックス/父系/母父効果を可視化
- 故障リスク推定と計算根拠を詳細表示


## hotfix26 — World Bloodline Share
- 出生・勝利・G1・賞金・現役頭数から血統支配指数を算出
- 全系統の支配指数を100%に正規化して世界シェア表示
- 覇権/大系統/有力/存続/希少の5段階分類
- 自牧場が保有する系統を識別表示
- 年末ごとに血統勢力スナップショットを保存（最大100年）
- 直近年のシェア上昇/低下と簡易スパークライン表示
- 記録画面に世界血統ランキング・勢力推移を統合
- 今後生産した産駒へ homebred フラグを明示


## hotfix27 — Player Bloodline Establishment
- 条件を満たした自家生産牡馬が種牡馬入りすると、その馬を始祖とする自家系統を創設
- 昇格段階: 自家系統 → 有力系統 → 世界系統 → LEGACY LINE
- 昇格条件に世界シェア、産駒数、勝利数、G1勝利、賞金を使用
- 昇格時に名声・影響力・一族威信を獲得
- 上位系統は産駒へ安定性・大舞台・健康の小ボーナス
- 記録画面に各自家系統の昇格進捗と達成条件を表示


## hotfix28 — Legacy Traits
- 競走・繁殖実績から固有のLegacy Traitを獲得
- クラシック三冠 / 無敗王者 / G1レジェンド / 道悪巧者 / 晩成王 / 鉄馬 / 大舞台の鬼 / 快速王 / 長距離王 / 名繁殖牝馬 / 名種牡馬 / 系統始祖
- Traitは馬史と記録画面に永続保存
- 配合時、父母のTraitが低確率で「血統レガシー」として最大2個まで産駒へ弱く影響
- 効果は安定性・大舞台・健康・スピード・スタミナ等の+1〜+2に限定
- Legendary/Dynasty Trait獲得時は名声・影響力・一族威信にも反映


## hotfix29 — Integrated Horse & Dynasty Chronicle
- 名馬史と一族史を1本の年代記へ統合
- 年・当主・年度代表馬・Leading Sire・G1・Legacy Traits・自家系統創設/昇格を同じタイムラインで表示
- 個別名馬の生涯イベントをデビューから引退・繁殖・血統影響まで追跡
- 旧セーブでは既存の馬史、年度史、歴代当主、自家系統から年代記を自動再構築
- 最大1,200イベント、記録画面では直近30年を年代別に表示


## hotfix30 — Rotation AI
- 距離・芝/ダート・クラス・能力・成長度・疲労・健康から今週の行動を判定
- 今後の重賞カレンダーを最大14週先まで評価し、主要目標を設定
- 方針: バランス / G1逆算 / 育成優先 / 故障回避
- 馬ごとに個別方針を上書き可能
- AI実行時は出走候補を自動登録、非出走馬は調教・休養・治療を実行
- G1逆算では目標3週前から疲労回復を優先
- レース本番は自動実行せず、プレイヤー確認後に開始
- 最大100週分のAI実行履歴を保存


## hotfix31 — Race Readability
- リプレイ中の順位・位置帯（先頭圏/好位/中団/後方）をリアルタイム表示
- 前フレームからの順位変化を ▲/▼ で表示
- 先頭との差をメートル/馬身相当で表示
- 自馬を一覧・上位表示・コース上で強調
- 自馬フォーカスパネルに順位、位置、先頭差、脚質、順位変化、戦術フラグを集約
- レース全頭の順位ストリップを追加
- 実況文に先頭馬と自馬の現在位置を自動追記


## hotfix32 — Beginner / Advanced UI Modes
- 初心者モードを標準表示に追加
- 初心者モードでは「今やること」「要休養」「有力レース候補」など意思決定を優先
- 血統・配合シミュレーター・詳細能力・ローテーション内部指標・レース詳細の一部を折りたたみ
- 上級者モードでは従来どおり詳細指標を常時表示
- ツール画面と常設モード切替から即時変更可能
- UIモードはセーブデータへ保存し、旧セーブでは初心者モードを自動設定


## hotfix33 — E2E / Long-run QA
- Playwright Chromiumによる実ブラウザE2Eを追加
- 新規ゲーム、全主要タブ遷移、初心者/上級者切替を自動検証
- Chromiumの永続プロファイルを使い、ブラウザ終了→再起動後のセーブ復元を検証
- 本セーブ破損時にバックアップから復旧できることを検証
- 週進行時のautosaveを検証
- 配合シミュレーター、血統支配率、ローテーションAI、年代記、UIモードの起動スモークを検証
- 30年バランス監査と100年自動運営を実ブラウザ上で検証
- GitHub Actionsでpush/PRごとにChromium QAを自動実行
- CI内で全 `js/*.js` を `node --check` してからE2Eを実行

### QA commands
```bash
npm install
npx playwright install chromium
npm run qa:e2e
npm run qa:long
# or
npm run qa
```


## hotfix34 — Sales Showcase / Demo Stabilization
- タイトル画面に「ショーケースを見る」を追加
- 通常セーブと分離した販売デモ専用状態を生成
- LEGACY NOVAなど完成済み名馬、世界系統NOVA LINE、Legacy Traits、3代目当主、発展済み牧場を初期表示
- ホーム→厩舎→レース→繁殖→記録→調略の6見せ場をガイド付きで巡回
- デモ中はautosave/manual saveを通常セーブへ書き込まない
- デモ終了後は元の通常セーブから継続可能
- E2Eにデモ起動・見せ場状態・通常セーブ非破壊テストを追加
