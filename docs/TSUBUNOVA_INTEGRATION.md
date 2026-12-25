# TsubuNova 導入・MyMapCreater 取り込み方針（Codex向け引き継ぎ）

更新：2026-12-26 JST  
対象：siev0000/MyMapCreater / main  
調査基準HEAD：080abf7161085b99ee2fca514034d4b563fcad05  
状態：調査・導入計画のみ。PCへのインストール、MCP接続、素材生成・加工、取り込み実装、ゲーム本体への登録は未実施。以下は導入・検証案であり、採用素材と実装詳細は未確定。

## 1. 目的と今回の承認範囲

- TsubuNovaの既成部品とパーティクル/シェーダー、Codex MCPによる調整を利用し、戦闘エフェクト制作のコストを減らす。
- MyMapCreaterを廃止・置換しない。新しい制作画面を増やさず、既存エフェクト作成画面の「部品・合成」、分類、共通プレビュー、保存・出力、実戦確認を活用する。
- 最初は独立したローカルツールとして試用し、透過PNGアトラス取り込みを検証。適切なら一部の描画・部品移植も別途検討する（TsubuNovaの3D/WASM描画をそのままGLSLとして流用できるとは仮定しない）。
- ユーザーは帰宅後の導入を予定しており、今回は手順・方針の引き継ぎを依頼。実装・素材採用や既存描画の置換の承認ではない。画像生成・編集・登録はプロジェクトの事前承認ルールに沿って進める。

### 維持する確定仕様

- 横視点の主攻撃は左→右。術者中心・対象中心・落下・固有方向は既存個別仕様を優先。
- ユニットと背景はプレビュー専用。素材に焼き込まない。人形の位置を動かして描画ずれを隠さない。
- 既存の素材ID、承認済み形状・色・尺、旧版、保存済み設定、GLSL制作とゲーム用画像出力を保持する。色や方向・倍率・配置・時間の違いだけで部品を量産しない。
- オーラ等は必要な前後別面を同じ時刻・共通座標で出力。溜め/発射/飛翔/着弾/余波/持続・ループの役割を区別し、ヒットやSEを二重に入れない。
- ゲーム本体は画像と既存の再生・動作設定を使用し、TsubuNovaや制作用GLSLを実行させない。ダメージ、当たり判定、射程、範囲、威力倍率、状態付与はゲーム側の既存仕様。TsubuNovaの演出上の接触を戦闘判定にしない。
- fantasy_Strategy、game_data、Notionへの変更は今回の対象外。

## 2. 公式資料・配布版

- [GitHub](https://github.com/HarukiExplorer/TsubuNova)
- [確認版 v5.0.1](https://github.com/HarukiExplorer/TsubuNova/releases/tag/v5.0.1)（公開リリースの確認版。更新時は最新版の互換性と差分を確認してから使用）
- [ブラウザデモ](https://tsubunova-demo.h72067341.workers.dev)（閲覧・操作試用向け。MCPと全出力の利用にはローカル版）
- [MCPセットアップ・ツール一覧（v5.0.1）](https://github.com/HarukiExplorer/TsubuNova/blob/v5.0.1/mcp/README.md)
- [制作ガイド（v5.0.1）](https://github.com/HarukiExplorer/TsubuNova/blob/v5.0.1/docs/guide.md)
- [Flipbook出力実装（v5.0.1）](https://github.com/HarukiExplorer/TsubuNova/blob/v5.0.1/lib/flipbook.mjs)
- [MIT LICENSE](https://github.com/HarukiExplorer/TsubuNova/blob/v5.0.1/LICENSE) / [効果音出典・利用条件](https://github.com/HarukiExplorer/TsubuNova/blob/v5.0.1/web/SOUND-CREDITS.md)

公式README・リリース情報上の確認：基本部品256、組み合わせ88、操作可能なスキル10、64フレーム透過シート88。MITはプロジェクトコードのライセンス。内蔵SEの原録音はCC0、編集・描画コードはMITと出典文書に記載。外部追加素材や素材パック個別の同梱条件は使用前に確認する。MITコードをコピーする場合は著作権表示と許諾文を保持する。既成シートの再配布可否を確認せずGitHubへ登録しない。

## 3. Windows PC導入（Codexと同じPC）

1. [Windows x64 ZIP](https://github.com/HarukiExplorer/TsubuNova/releases/download/v5.0.1/TsubuNova-Windows-x64.zip)（約53.5 MB）を取得する。[Parts ZIP](https://github.com/HarukiExplorer/TsubuNova/releases/download/v5.0.1/TsubuNova-Parts.zip)（約9.5 MB）は編集用、[Flipbooks ZIP](https://github.com/HarukiExplorer/TsubuNova/releases/download/v5.0.1/TsubuNova-Flipbooks.zip)（約321.9 MB）は既成画像検討用。必要なものだけ取得する。
2. [SHA256SUMS.txt](https://github.com/HarukiExplorer/TsubuNova/releases/download/v5.0.1/SHA256SUMS.txt) と Windows PowerShell の Get-FileHash で公式配布物を照合する。解凍は独立した任意フォルダへ。以下の C:\Tools\TsubuNova は例であり実在パスとは限らない。MyMapCreater内へ配布ZIPを丸ごと置かない。
3. 解凍先の TsubuNova.cmd を実行してブラウザのローカルエディターを開く。WebGL 2対応ブラウザで既存サンプルをプレビュー、言語設定・保存・フレーム出力を確認。終了時は公式手順に従いサーバーを停止。
4. Node版/ソース版の場合は Node.js 22.15 以上で公式手順どおり node server.mjs を実行。Windowsポータブル版では同梱Nodeを使うため別途Nodeの導入不要。APIキーは手動編集・ローカル描画・MCP連携に不要。

```powershell
# 配布ファイル取得先に移動した後、公式SHA256SUMS.txtの値と照合
Get-FileHash -Algorithm SHA256 .\TsubuNova-Windows-x64.zip
# 以下は解凍先の例。自分のフォルダに変更
Set-Location 'C:\Tools\TsubuNova'
.\TsubuNova.cmd
```

## 4. Codex MCP

同じWindows PCでCLIが利用できることを確認し、TsubuNovaの解凍先を基準に公式コマンドで設定する。既存の同名登録がある場合は内容と版を確認してから更新し、重複登録しない。

```powershell
# Windowsポータブル版の解凍先
Set-Location 'C:\Tools\TsubuNova'
$node = (Resolve-Path -LiteralPath '.\runtime\node.exe').Path
$entry = (Resolve-Path -LiteralPath '.\app\mcp\server.mjs').Path
codex mcp add tsubunova -- $node $entry
codex mcp get tsubunova
codex mcp list
```

Node版/ソース版のみ、公式手順に沿って node.exe の絶対パスと .\mcp\server.mjs を使用する。Codexを再起動または新規セッション開始し、ローカルツールが一覧に出ることを確認。ポータブル版の共有作業領域は app\output\mcp が既定。ブラウザの自動保存とMCPの共有版は別なので、エディターの MCP → Share current project / Refresh list で対象リビジョンを明示する。

MCP確認の順番（実行はCodex側）：

| 工程 | ツール・入力 |
| --- | --- |
| 接続 | tsubunova_capabilities {}。版・機能コード・カタログ数を確認 |
| カタログ | tsubunova_list_parts（例 group: "recipes"）、tsubunova_list |
| 既成サンプル確認 | tsubunova_preview（例 id: "solar-vortex", time: 0.7, size: 256）、必要に応じ tsubunova_render_sequence |
| 制作案の生成承認後 | tsubunova_compose / tsubunova_edit / tsubunova_cast。変更前のリビジョンを保持 |
| 検証 | tsubunova_validate、tsubunova_compare、tsubunova_analyze_quality |
| 画像出力（承認後） | tsubunova_export_flipbook（id、frames: 16/36/64、tile: 128/256/512、yaw/pitch/zoom/ortho、start/end、trim 等） |
| SE（任意・利用条件確認後） | tsubunova_export_sound。内蔵録音によるWAV出力。別途MyMapCreater既存音源経路を優先 |

直接AI接続（OpenAI/Claude/Gemini APIキー）を用いる必要はない。Codex側のモデル利用枠は消費し得る。ローカルStable Audioは別モデル・Python環境等の準備を要し、当該版ではMCPからローカルモデル生成はできない。初期導入では不要。MCPサーバーやAPIキーを外部公開しない。CLI・バージョン・コマンド実行結果は現地で確認。

## 5. MyMapCreater取り込みの優先順位

### Phase 0: 調査と比較（既存ファイルは変更しない）

- 公式デモ・既成シートを確認し、現行の候補/素材と比較。最初から全88件を採用しない。
- 候補は方向性の違う3種程度（中心爆発、飛翔または斬撃、持続オーラ/魔法陣）。既存部品で満たせないものを優先。最終採用はユーザー目視後。
- 対面横視点、接地位置、術者と対象のアンカー、持続/非ループ、明るさ・透明度・作風、端切れ、対象側への着弾を確認する。3D画像を固定カメラで出力するため回転可能な3D素材ではない。
- 12fps・16〜36フレーム程度および128/256pxを初期比較候補にする（既存素材ごとの尺/FPSを尊重し、ここでは固定値を確定しない）。64フレームは長尺・大型演出で比較後に選択。

### Phase 1: 最小アトラス変換・既存プレビューへの接続（実装案・承認待ち）

1. TsubuNovaから書き出した ZIP をローカルで展開し、Atlas.png、Atlas.json、Project.tsubunova.json、README.txt を一組で保全する。入力は安全なローカルファイル選択を基本にし、クラウド・GitHubへ自動送信しない。
2. Atlas.jsonから各フレームの矩形・尺・ループを読む小さい変換/アダプタを設計し、既存画像シートとの違いを吸収する。下記の仕様を参照。圧縮ZIP対応を無条件で増やさず、まず展開済みPNG＋JSONでも成立させる。
3. メインのエフェクト作成画面内で試作品を選択できるようにし、既存の共通再生・停止・シーク・ループ・配置・スケール・出力を利用する。新しい独立タブやデモ画面は不可。既存の部品レイヤー（色・位置・回転・倍率・時間差）との合成は、現行アダプタや画像部品に合わせて実現可否を判定。
4. 既存の透過PNG/WebP出力・バッチ・ゲーム用再生設定への変換を確認する。外部プロジェクトJSONは編集用原本、実行用JSONは現行仕様に合わせて分離。元のTsubuNovaファイル・元GLSLを上書きしない。表示ラベル・安定素材ID・外部版・出典を記録。既存IDとの衝突は別名前空間と明示的なマッピングで防止。
5. 素材の見た目の最終調整・採用・GitHub登録は別工程・ユーザー承認後。

#### v5.0.1のアトラス形式（ソース確認済み）

| TsubuNova側 | 取り込み時の注意 |
| --- | --- |
| version: 1, image: Atlas.png | 外部形式識別。未知版や壊れたファイルを拒否 |
| width, height | シート全体の実寸。画像の実寸に一致すること |
| columns, rows, tile, padding | 16=4×4、36=6×6、64=8×8の正方形グリッド。tileは枠の寸法で、内側とは異なる |
| cells[] の index/time/x/y/width/height/uv | 上左原点・左→右、上→下。実ピクセル矩形は2pxガターを除く。矩形範囲とindex重複を検証し、ガターを描画しない |
| start/end, secondsPerFrame, fps | duration=end−start。fpsは小数になり得る。サンプル時刻は start+(i+0.5)×secondsPerFrame。再生相対時刻とサンプル時刻を混同しない |
| loop | 全尺を出力したときのみ元project.loopを継承。部分切り出しはfalse |
| alpha: straight, origin: top-left, order: row-major, camera | ストレートアルファ、固定視点。bloomは焼き込み済み。二重発光やアルファ処理の二重適用に注意 |
| trim: {originalTile,inset}（任意） | 全コマ共通の中心トリム。元の原点・表示倍率を保持し、個別フレームごとに再トリムしない |

既存の EffectEngine.normalize はFPSを整数化し、plan は duration×fps を丸めてコマ数を決める。MagicBatchViewer.geometry/frameRect は規則的なコマ矩形を使う。**TsubuNova形式をそのまま既存JSONとして読ませない。** 既存形式へ変換時にはソースコマ数と秒数を保存し、ガターを除く矩形のパック/描画、整数FPSへのリサンプルも含めて設計・実測する。尺変更・再サンプルを黙って行わない。まずは読み取り専用の等間隔コマ再生が正しいか確かめる。

Atlas.jsonは外部入力扱い。ZIPの展開先逸脱、巨大展開、危険な相対パス、画像寸法・総画素量・コマ数・数値範囲、不足ファイルを検証する。Project.tsubunova.json に含まれる任意シェーダーコードを MyMapCreater 上で実行しない。

### Phase 2: 必要に応じて部品化・合成（検討中）

- 一枚絵化されたアトラスは元の3Dパーティクルやレイヤーを個別編集できない。調整はTsubuNovaで原本を編集して再出力する。MyMapCreater内では配置・回転・反転・倍率・時間の合成を中心にする。
- 飛翔と着弾、発動と持続、前面と背面を独立して必要とする演出は一枚に焼き込まず、固定した撮影条件・時間軸にそろえて別々に出す。必要箇所だけ作る。
- 色変更や独自現象、ゲーム固有の軌道などが既存GLSL部品の方が得意なら既存方式を継続。TsubuNovaの描画コード直接取り込みは依存関係・WebGL2/WASM・ライセンス・速度・既存GLSLとの互換を調べた上で別途判断。ライブラリ丸ごとの導入は初期段階で行わない。

### Phase 3: fantasy_Strategyへの登録（別作業・未承認）

MyMapCreaterの取込・合成・出力が成立してから、ゲーム側の対象ブランチ最新HEAD、AGENTS.md、docs/README.md、戦闘エフェクトルール、素材割当、frontend/src/v39/combat/v39-effect-player.js、現行の画像・動作再生経路を確認。実際に採用する素材のみ対象。シート管理対象は編集原本の承認・バッチ変換を経由し、生成JSONへ手編集しない。ゲーム側の登録・実再生確認は別々に報告。

## 6. 既存箇所を利用するための参照先（確認基準HEAD）

先に AGENTS.md / README.md / docs/HANDOFF.md / docs/TASKS.md / docs/EFFECT_TASKS.md / docs/specs/12-effect-creator.md と対象分類を読む。ブレスに着手する場合は docs/BREATH_CREATION_RULES.md が必読。

| 既存ファイル | 役割／調査指針 |
| --- | --- |
| tools/effect-creator/index.html / effect-unified.js | 既存の統合画面・共通プレビュー |
| external-effects.js / external-model.js | 現行描画アダプタ、設定、再生・シーク・出力の入口。現行modeはpixi/three/quarks/shader/ts。追加時はGLSLの既定経路を維持 |
| effect-editor.js / effect-engine.js / effect-view-state.js | 再生時刻、解像度、再生状態、既存JSON互換 |
| effect-export.js / magic-batch-export.js | PNG/WebP・ZIP・出力設定。既存providerによる描画利用を検討 |
| magic-batch-viewer.js | 既存の出力済み素材閲覧機能。現状manifest.json形式、未圧縮ZIP限定、読み取り専用。TsubuNova直接取込済みではない |
| effect-components.js / component-studio.js / shader-studio.js | 部品再利用・既存合成、GLSL。画像シートを同じ描画部品として扱えるか要調査 |
| illustrated-effects.js / undead-atlas.js | 画像を伴う現行エフェクト例。必要に応じ実装を読む |
| battle-preview.js / physical-unit-preview.js / aura-integrated.js | 実戦/対面・前後面プレビューへの接続確認。既存ゲーム側時間制御を尊重 |
| effect-audio.js / effect-audio-store.js / effect-audio-defaults.js | 既存SEトラック・保存差分・音声同期。外部音の取込は出典確認・必要時のみ |

HANDOFF先頭には2026-12-24までの四角マス実戦確認・ユニットプレビューの進捗がある。制作側の共有プレビューやゲーム側の再生処理の接続を再実装しない。Codexローカル未コミット・未pushの変更は別なので着手前に git status / 最新HEAD・該当ファイル差分を確認する。

## 7. 受入条件・負荷

- 技術検証：既成素材の読み込み、破損メタデータ拒否、1〜最終コマ、再生/停止/逆方向シーク/ループ/非ループ、切替・保存/再読込・再出力、パス・ID衝突なし。テストは実装した範囲のNodeテストと既存 shader-studio.test.cjs、effect-unified.test.cjs、magic-batch-viewer.test.cjs、effect-preview-loop.test.cjs、effect-export-filename.test.cjs 等を現行仕様から選択。
- 画質：全フレームの透明外周・ガター、色/白飛び、前後面、暗背景/明背景、実際の対面・四角マス実戦確認（またはゲームの対象盤面）、目視、発動/命中/SEの整合。透過出力に人形・背景が入らないこと。ユーザーの画面確認方針に従い、静的検査を実描画済みとしない。
- 性能：スマホ向けに必要分のみロード、画像デコード/テクスチャ上限・キャッシュ・解放・同時表示を計測する。トリム・サイズ/フレーム数・既存WebP形式を比較し、アルファと画質が維持できるものを採用。WebP変換で編集原本を失わない。
- 非圧縮RGBA展開の例：128×128×16=1 MiB、128×128×36=2.25 MiB、256×256×64=16 MiB、512×512×64=64 MiB（PNG圧縮サイズではない。追加コピー・GPU使用量等は別）。全88シートの常時読込は禁止する方針を提案。実測後に上限を確定する。
- 出典：採用する素材を既存素材台帳の運用に従い、取得元/作者/版/原本SHA-256/ライセンス/加工内容/用途/再配布条件/クレジット/採用状態を記録。秘密情報や外部ZIP全体はコミットしない。
- 回帰：既存GLSL、既存素材ID・JSON・出力・前後面・音声・ユニットのプレビューが壊れていない。画面追加なし。対象外のゲーム・シート・設定は不変。

## 8. Codex再開依頼文

「MyMapCreaterのAGENTS.md、README.md、docs/HANDOFF.md、docs/TSUBUNOVA_INTEGRATION.mdを読んで、最新ローカル/リモートHEADと未コミット変更を確認してください。TsubuNova v5.0.1をPCに独立導入し、公式のWindows用MCPコマンドでCodexから接続確認、既成素材の比較を行いたいです。まずPhase 0を進め、現行のエフェクト作成画面とアトラス形式の差分、候補3件、最小取り込み案、必要な変更・検証範囲をまとめてください。既存GLSL素材、画面、ゲーム本体、シートは変更しないでください。生成・素材加工・取り込み実装・採用登録は別途承認の範囲で行い、作業区切りにdocs/HANDOFF.mdへ結果と残件を追記してください。」

## 9. 状態と次工程

- 確認済み：TsubuNova公式公開版・配布ZIP名、MCP公式手順と出力実装、MyMapCreater mainのAGENTS/README/HANDOFF/対象仕様・関係コードの静的確認。今回は文書化のみ。
- 未確認：PC上の起動・MCP登録・API枠の実消費・実出力ZIP内容・各素材の実画質・個別ライセンス・スマホ負荷・取り込み互換性・Codexローカル差分・ゲーム本体最新コード。
- 再開：PC上でPhase 0/接続確認を実施し、比較結果・未確認事項を報告。Phase 1は対象と変更案を提示し承認後に着手。独立導入の検証と本体実装を混同しない。
