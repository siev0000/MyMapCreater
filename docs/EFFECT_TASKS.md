# エフェクト制作：タスク・参照先

更新：2026-12-22 JST。対象：siev0000/MyMapCreater。
[全体タスク目次](TASKS.md) / [共通仕様](specs/12-effect-creator.md) / [詳細開発タスク・履歴](EFFECT_COMPONENT_TASKS.md) / [最新引き継ぎ](HANDOFF.md)

## 作業開始時の確認順

1. AGENTS.md・README.md・HANDOFF.md、対象ブランチとHEADを確認する。
2. このページで対象分類を選び、表の必読資料と対象実装・検証を同一HEADで確認する。
3. 現在のコード、ユーザーの最新確定指示、過去の設計・履歴を区別する。古い「最新」見出しだけを根拠に戻さない。
4. 実装指示は対象限定の修正、検証、コミット、ブランチ更新、HEAD再照合まで進める。中断時はHEADと対象ファイルを確認して残作業を再開する。
5. 詳細仕様の変更は対象仕様、作業の結果・残件はHANDOFFと対象タスクに記録。ここは参照先や現在の作業入口が変わった場合に更新する。

## 分類別ルーター

実装・テストはすべて tools/effect-creator/ 内。表は入口であり、実際の依存は対象ソースの読み込み・呼び出しから確認する。

| 分類 | 必読資料・タスク | 主な実装先 | 検証入口 |
| --- | --- | --- | --- |
| 魔法・CS個別 | [共通仕様](specs/12-effect-creator.md) | [magic-catalog.js](../tools/effect-creator/magic-catalog.js)、[cs-magic-reference.js](../tools/effect-creator/cs-magic-reference.js)、[spell-assignments.js](../tools/effect-creator/spell-assignments.js)、[external-effects.js](../tools/effect-creator/external-effects.js) | spell-assignments.test.cjs、属性別テスト |
| GLSL部品・合成 | [詳細EFXタスク](EFFECT_COMPONENT_TASKS.md) | [effect-components.js](../tools/effect-creator/effect-components.js)、[component-studio.js](../tools/effect-creator/component-studio.js)、[effect-unified.js](../tools/effect-creator/effect-unified.js) | effect-unified.test.cjs、effect-components.test.cjs、effect-component-*.test.cjs、[診断画面](../tools/effect-creator/component-diagnostics.html) |
| ブレス・炸裂 | **[ブレス制作共通ルール](BREATH_CREATION_RULES.md)** を最初に読む。[詳細EFXタスク](EFFECT_COMPONENT_TASKS.md) | effect-components.js、external-effects.js、属性別部品 | breath-*.test.cjs、burst-*.test.cjs |
| 物理攻撃 | [共通仕様・攻撃方向](specs/12-effect-creator.md) | [physical-catalog.js](../tools/effect-creator/physical-catalog.js)、external-effects.js | physical-*.test.cjs |
| 盾・リング | [詳細EFXタスク](EFFECT_COMPONENT_TASKS.md) の EFX-UTILITY-SHIELD / RING | [utility-catalog.js](../tools/effect-creator/utility-catalog.js)、utility-shield-v1.js / v2.js / v3.js、utility-attribute-shield-v1.js | utility-shield-v1.test.cjs、utility-catalog.test.cjs、[比較画面](../tools/effect-creator/utility-shield-preview.html) |
| オーラ形状・動作 | [オーラ詳細仕様](specs/16-aura-unique-types.md)、[最新引き継ぎ](HANDOFF.md) | [utility-aura.js](../tools/effect-creator/utility-aura.js) | 90素材のID・前後ペア・対象差分、実WebGL、[比較画面](../tools/effect-creator/aura-preview.html) |
| オーラ色・前後合成 | 同上、共通仕様 | [aura-palette.js](../tools/effect-creator/aura-palette.js)、[aura-integrated.js](../tools/effect-creator/aura-integrated.js)、utility-aura.js、aura-preview.js | utility-integrated.test.cjs、同時刻・同seed・個別面出力 |
| プレビュー・ゲージ・出力 | [共通仕様](specs/12-effect-creator.md)、[最新引き継ぎ](HANDOFF.md) | [external-effects.js](../tools/effect-creator/external-effects.js)、[shader-studio.js](../tools/effect-creator/shader-studio.js)、[effect-export.js](../tools/effect-creator/effect-export.js)、[magic-batch-export.js](../tools/effect-creator/magic-batch-export.js)、[magic-batch-viewer.js](../tools/effect-creator/magic-batch-viewer.js)、effect-view-state.js、index.html | shader-studio.test.cjs、effect-preview-layout.test.cjs、layout.test.cjs、実ブラウザー |
| 効果音連携 | [効果音仕様](specs/14-sound-creator.md)、[共通仕様](specs/12-effect-creator.md) | effect-audio.js、effect-audio-store.js、effect-audio-defaults.js | effect-audio*.test.cjs |
| 移動 | [詳細EFXタスク](EFFECT_COMPONENT_TASKS.md) / [移動仕様](specs/17-utility-move.md) | [utility-move.js](../tools/effect-creator/utility-move.js)、utility-catalog.js、effect-view-state.js | utility-move.test.cjs、実WebGL・出力 |
| 溜め・転移・時間・召喚 | [追加25項目仕様](specs/18-utility-extra.md)、[詳細EFXタスク](EFFECT_COMPONENT_TASKS.md) | [utility-extra.js](../tools/effect-creator/utility-extra.js)、utility-catalog.js、effect-view-state.js | utility-extra.test.cjs、実WebGL・出力 |

## 現在の作業入口（2026-12-02）

最新：物理攻撃の牙は参考画像に沿った単発噛みつき試作を右向き横視点（左支点で顎を開閉）に変更。単発のOKを受け同じ横視点定義を2〜4連撃へ展開済み。上下歯列を半ピッチずらして噛み合わせる調整を1〜4回に適用。目視は未確認。中央参照人影・ユニット/威力倍率による合成確認を試作。突進V4維持。

| ID | タスク | 状態・次の作業 |
| --- | --- | --- |
| EFX-UTILITY-AURA | 炎燃焼と水3種 | 実装 a82e5af に水3型の前面重なり調整を追加。目標2〜3割、実面積比は未測定。水3型の前面専用濃度低下を廃止済み。実WebGL・ユーザー目視評価待ち。詳細はHANDOFF先頭およびオーラ仕様の最新追記。 |
| EFX-UTILITY-AURA-WIND-REVIEW | 風オーラ3型の再調整 | 保留（ユーザー指示）。回転・上昇・吹き流しの前後6素材は現行維持。再開時に図で方向を確認し、形状・動作・前後重なりを調整する。実装 utility-aura.js、仕様 specs/16-aura-unique-types.md。 |
| EFX-UTILITY-MOVE | 属性別移動15系統 | 試作実装済み・実描画未確認。utility-move.js / utility-catalog.js / utility-move.test.cjs。15属性、各1素材、1.2秒ループ。ユニット画像なし。 |
| EFX-UTILITY-CHARGE | 溜め15 | 炎は橙色寄り・5本の内向きテーパー・淡橙金色の中心・火の粉を追加、半速・厚い外層維持。植物は小球内の種→四つ葉→蕾→開花。他属性維持。解放なし。実WebGL・目視確認待ち。 |
| EFX-UTILITY-TELEPORT | 転移3 | 試作実装済み、実描画未確認。 |
| EFX-UTILITY-TIME | 時間4 | 試作実装済み、実描画未確認。 |
| EFX-UTILITY-SUMMON | 召喚3 | 試作実装済み、実描画未確認。 |
| EFX-PREVIEW-FRAME | ゲージの方向による同一コマ表示差 | 未解決・原因未特定。9→10、11→10、1→10の同一条件で前後・合成を比較。表示番号と描画時刻を記録。画像出力はユーザー報告上問題なし。 |
| EFX-PHYSICAL-DASH | 物理突進6種 | V4試作。右端近くまで延長、共通始点・遠近連撃維持。残12候補保留。実WebGL・端切れ・目視確認待ち。 |
| EFX-UTILITY-RUNTIME-JSON | ゲーム用画像・再生/ユニット動作JSON出力 | 方針確定・未実装。全分類ユニット合成プレビュー拡張、画像と再生用JSONの分離、同期再生・出力再読込・既存形式互換性を検証。具体スキーマとゲーム本体接続は別途確定。[共通仕様](specs/12-effect-creator.md) |
| EFX-UTILITY-CATALOG | 全追加分類 | 死霊の怨霊飛翔・骸骨飛翔（髑髏）を含む93項目がtrial。溜め15、転移3、時間4、召喚3の25項目を追加済み。実WebGL・目視確認と個別調整は未完了。 |
| EFX-UTILITY-AURA-FUTURE | 包覆・周辺演出 | 検討中。未確定、未実装。 |

進捗詳細と過去のEFX-IDは既存の詳細タスク文書を参照し、この一覧で完了を上書きしない。
実装済み・静的/モデル試験済み・実WebGL確認済み・Pages配信確認済み・ユーザー目視承認済みは分ける。

## 共通保護事項

- ゲーム本体・@game_data・Notionは別正本。MyMapCreaterの試作だけでゲーム実装済みとしない。
- 新規はGLSL。承認済み素材のID・尺・出力設定・対象外の形状を保護。横視点攻撃は左→右。
- オーラは背面→ユニット→前面、前後同時刻・同seed、出力は選択面のみ。ユニットは出力しない。色は描画要素別に指定。廃止炎Type2、拒否された前面炎帯、固定前面中心19%補正を復活させない。
- 実装未確認の変更を完了としない。テストは対象の現行条件を読んでから実行する。

| EFX-PHYSICAL-UNIT-PREVIEW | 物理攻撃・射撃合成・死霊の参照ユニット | 対面2体／中央1体／非表示を切替。Canvasで人影の配置を確認。ブラウザでの実攻撃との合成確認待ち。移動同期・ゲームJSON未実装。 |
| EFX-PHYSICAL-UNIT-MOTION | 攻撃別ユニット動作・同期 | **保留（2026-12-22 人形の位置は固定）**。従来案は攻撃ID別の移動・傾き・溜め・踏み込み・反動・復帰を共通タイムラインで管理。プレビューとゲーム用動作JSONを分離、既存素材は維持。詳細は共通仕様。 |
| EFX-PHYSICAL-DEPTH-EXPANSION | 近接の前後分割拡張 | **保留・予定**。回転斬り初版と共通機構は維持。必要な他素材の分割、同期・個別/一括出力、実WebGL・実画素検証はユニット動作優先後に再開。 |

- EFX-PHYSICAL-MELEE-REWORK：近接のみ改修。旧版退避・切替/UI整理済み。斬撃16種（中心発生V2＋突進2種V3・前方三連回転追加、突進一閃のみ背後始点へ修正）を試作、目視確認待ち。旧「刺突」9種は2026-12-22に現行版と旧版から削除。「刺突Ⅱ」13種を維持。接触打撃10種を改修、突進打撃2種・体当たり/重突進を試作改修、その他近接特殊・触手は未改修。前後分割基盤と回転斬り1種の試作を追加、他近接の分割と実描画/出力は残件。突撃の任意時間持続・移動同期・独立出力は未実装。版識別の永続化と依存固定、実ブラウザー検証が残件。

- [刺突GLSL比較 V1](../tools/effect-creator/thrust-comparison-v1.html)：独立試作。旧9種への展開は廃止。

- [刺突GLSL比較 V2](../tools/effect-creator/thrust-comparison-v2.html)：参考3種の動作改修、目視待ち。

- [刺突元画像比較 V3](../tools/effect-creator/thrust-reference-preview.html)：元画像の反転再生でGLSL改修の比較基準を確認。

- 刺突デモの入口：エフェクト作成 `index.html` の共通設定 → デモ・試作比較（V2/V3/V1）。

- 効果音v11：風23基本＋持続9＋比較12の個別初期割当。試聴未確認。次は水。

- **EFX-CELESTIAL-MAGIC-DRAFT**：基準2魔法はユーザー目視承認済み（太陽/月の球体70%、光の自然な透過）。全41候補のGLSL試作制作済み・60素材（持続17・攻撃専用2）。既存残り32魔法の展開＋追加6魔法の発動/持続、月弓は維持。太陽から個別調整中（陽光・盾・衣・帳・熱・陽炎柱を個別化、金属/矢の初回共通付与と攻撃専用矢を分離済み）。陽炎柱のGLSL予約語を修正・共通付与は拡散照射へ変更。太陽の修正を基準に月の金属/出の矢の共通拡散照射・攻撃専用矢・月光柱を調整済み。残り月12魔法17素材の役割別個別化も実装済み。月刃の単発三日月・月狂の赤色化（狼の紋章は廃止）・月光柱の幅広照射に個別修正済み。虹10魔法14素材を原典描写に沿う半透明の光学表現に個別改修済み。白光の分光・集光・オーロラ・回転虹彩・薄膜干渉を追加調整し、部位別透明度（膜単独α上限.24、反射込み.80、幻影.65、その他.95）に変更済み。太陽/月の攻撃専用矢2素材を細長いエネルギー弾と残像へ変更済み。光弾の先行残像を符号付き距離で修正済み。次は攻撃用光弾と月/虹の目視調整。ゲーム上の正式取得条件・CS重複・戦闘数値・新規修正分の実描画・音・出力未確認。 [候補JSON](../tools/effect-creator/drafts/celestial-magic.json)。既存物理優先作業は変更しない。

- 2026-12-11：斬撃再制作を開始。突進一閃・旧版維持。基本3種（斜め、横薙ぎ、縦）を共通の残像描画へ試作変更。実描画・目視は未確認。派生は基本3種の品質確認後に対応。詳細は共通仕様とHANDOFF。

- 2026-12-12：格闘ゲーム参考の横薙ぎ比較2種を既存斬撃一覧へ追加。既存横薙ぎ・突進一閃維持。独立曲線の掃引面方式を試作。目視比較待ち。詳細は共通仕様・HANDOFF。

- 2026-12-12：格ゲー風横薙ぎ2種の再修正。右前通過・振り抜き軌道、ヒット同期、描画と合成プレビューの枠内上限。実WebGL・ユーザー目視待ち。詳細はHANDOFF。

- 2026-12-12：横薙ぎ・筆一閃をユーザー目視承認。共通部品の派生5種と物理選択欄のカラー入力を追加。既存素材は維持。派生・色の実画面確認待ち。詳細はHANDOFF。

- 2026-12-12：斬撃23種を通常選択7種へ整理。旧試作16種は選択・通常一括候補から退避しID・復元・生成互換維持。詳細はHANDOFF。

- 2026-12-12：指定12剣技を筆一閃部品で追加し、斬撃通常19種。回転2種前後分割・枠内制限・カラー入力継承。目視未確認。詳細はHANDOFF。
