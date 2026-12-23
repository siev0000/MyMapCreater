# MyMapCreater — Game Creator Tools

**作業開始時の必読：** [AGENTS.md](./AGENTS.md)。**GitHub連携の確認ゲート：** 各GitHub作業で初期ツール一覧を根拠に利用不能と判断せず、接続済み操作を検索し実際にHEAD取得を試す。承認済み修正はコミット・反映・照合まで実行する。詳細はAGENTS.md先頭。ブレスの新規制作・修正（色やサイズのみの場合も含む）は [ブレス制作共通ルール](./docs/BREATH_CREATION_RULES.md) を先に確認する。

**引き継ぎ運用（ユーザー確定・2026-11-28）：** 引き継ぎの正本はGitHubリポジトリ内の `docs/HANDOFF.md` とする。作業の区切りで同ファイルを更新・コミットし、次のチャットはREADMEと最新HEADの引き継ぎを読む。原則としてチャット添付の引き継ぎ.txtや別ダウンロードファイルは生成しない。


## Windowsでの制作ツール起動

1. リポジトリ直下の「制作ツール起動.bat」をダブルクリックします。PCでエフェクト作成画面が開き、起動パネルから制作ツール一覧にも移動できます。
2. 同じプライベートLANのスマホでパネルのQRコードを読み取ります。ファイルを修正したらページを再読み込みしてください。
3. 「制作ツール停止.bat」または起動パネルの停止ボタンで終了します。ブラウザを閉じても配信は続きます。

Python 3.10以上（Tk付き、pythonコマンド）を使用します。QRコードが表示されないPCでは、コマンドプロンプトで次のコマンドを一度実行します。

```bat
python -m pip install --no-deps --target "%LOCALAPPDATA%\MyMapCreater\qr" qrcode==8.2
```

PC用は http://127.0.0.1:8123/tools/effect-creator/ です。スマホ用は起動時に選んだプライベートIPv4の同一サブネットのみです。ネットワーク変更時は再起動してください。ファイアウォールの規則は変更しません。IP変更後は受信規則の対象アドレスも確認してください。

[ツール選択画面](./index.html) からマップ・名前生成・図形カタログ・エフェクト作成へ移動できます。
各ツールのヘッダー左端に共通ホームアイコンがあります。押すと未保存の内容が失われる可能性を確認し、OK時のみ選択画面へ戻ります。新規ツールはヘッダーに `data-tool-home` を付け、`shared/tool-home.js` と `shared/tool-home.css` を読み込んで共通化します。検証: `node shared/tool-home.test.cjs`。

- [2D画像制作（試作）](./tools/paint-creator/index.html) — Canvas手動描画・レイヤー・AI描画JSON・PNG出力。[仕様](./docs/specs/16-paint-creator.md)。
- [効果音制作（試作）](./tools/sound-creator/index.html) — 波形プレビュー、DSP合成、56種（物理攻撃27、魔法28、UI1）プリセット、CC0外部素材296件・切り出し等の加工、試聴、WAV・設定JSON入出力。[仕様](./docs/specs/14-sound-creator.md)。
- [効果音素材の取得先タスク](./docs/SOUND_ASSET_TASKS.md) — 素材集・調査状況・取得保留・登録済み件数の管理。収集前に確認。
- [背景制作](./tools/background-creator/index.html) — 横スクロール用の46地形（既存39＋ガチャ探索用海域＋四大神域内部4＋樹上・山頂2）の足場・背景・空のGLSL生成、合成プレビュー、個別PNG/WebP・複数地形・全素材ZIP出力。[仕様](./docs/specs/13-background-creator.md)。
- [エフェクト作成](./tools/effect-creator/index.html) — GLSLを初期描画方式とするアニメーション編集・透過スプライトシート出力。CS雷魔法24種のCanvas/GLSL専用プリセットとGLSL試作（連鎖球雷）、属性別の他魔法320種のGLSL初期制作案、GLSLコード編集・レイヤー合成と制作備考を収録。
- エフェクト作成の「エフェクト」タブ内の分類リストで魔法・物理攻撃・盾・リング・溜め・オーラ・移動・転移・時間・召喚・死霊を選択。追加93項目は試作済み（品質確認は別）。死霊の「怨霊飛翔」「骸骨飛翔（髑髏）」は対面表示で再生可能。描写レイヤー変更でメイン色・補助色を調整できます。[旧風盾比較画面](./tools/effect-creator/utility-shield-preview.html)は比較用に維持。
- オーラ15属性・前後2面（90素材、回転・上昇・属性固有型、雷は走雷型あり）。型は選択リストまたは左右矢印で切替。オーラ選択時はメイン画面でユニット表示ON/OFF、前後同時（初期）・片面表示、参照コマ・位置・サイズ調整に対応。出力は選択素材のみ。全オーラのメイン色・補助色・補助色使用率を変更可能（各描画要素の色を直接指定）。
- [ユニット合成プレビュー](./tools/effect-creator/aura-preview.html) — オーラ15属性の前後同期、既存64参照画像の切り出し・配置、前後個別透過出力。
- [GLSL部品組み合わせ制作（試作）](./tools/effect-creator/component-studio.html) — 部品ライブラリ、タイムライン、単体・全体プレビュー、構成保存・透過画像出力。既存魔法の置換はしない。
- [代表魔法の旧個別GLSL・部品版比較](./tools/effect-creator/spell-comparison.html) — 炎収束・煉獄・電漿球・燃焼火炎を同時刻比較。未承認の比較試作。
- **[全体タスク・参照先目次](./docs/TASKS.md)** / **[エフェクトタスク・参照先](./docs/EFFECT_TASKS.md)** — 機能別に仕様・実装・検証への入口を整理。
- [GLSL部品開発タスク](./docs/EFFECT_COMPONENT_TASKS.md) / [一括描画診断](./tools/effect-creator/component-diagnostics.html)
- [エフェクト作成仕様・制約](./docs/specs/12-effect-creator.md)
- **[最新の作業引き継ぎ](./docs/HANDOFF.md)** — 作業再開時に読む。進捗・確定事項・未完了・次の手順を管理し、作業の区切りで更新する。
- [ユニット制作（試作）](./tools/unit-creator/index.html?v=unit-v3-facing-2) — 既存64シートは外見参照のみ。GLSL独立モデル4種・モーション・透過画像出力。[仕様](./docs/specs/15-unit-creator.md)。
- [ユニット制作参照画像](./assets/unit-reference/README.md) — fantasy_Strategyから原本のまま64 WebPを取り込み。制作画面の初版を追加。
- [名前生成](./rebuild/name-generator.html) / [図形カタログ](./rebuild/shape-catalog.html)

**ChatGPTのGitHub連携・中断復旧：** [AGENTS.md](./AGENTS.md) の操作ルールに従う。GitHub連携を最初に検索・使用する（具体的な成功手順はAGENTS.md参照）。公開Web/raw/Python直接通信の失敗で代用せず、利用可否は実操作で確認し、ストリームエラー後は最新HEADを照合してから再開する。

- [刺突元画像比較 V3](./tools/effect-creator/thrust-reference-preview.html) — 元画像のローカル読み込み・左右反転再生。
- [刺突GLSL比較 V2](./tools/effect-creator/thrust-comparison-v2.html) — 最新試作（単発・持続型）。
- [刺突GLSL比較 V1](./tools/effect-creator/thrust-comparison-v1.html) — 独立試作。

## マップ制作機能

ワールドマップ、町、施設、船、ダンジョンなどの**任意のマップ**を、JSONデータから描画・編集するブラウザーアプリです。オートマンのマップはサンプルデータの一つであり、描画プログラムに固有の施設名や構造を登録する必要はありません。

## 画面

- **[マップ閲覧](./rebuild/header.html)** — 大マップ・マップ切替、大枠→中枠のツリー、拡大縮小、図形選択。
- **[マップ編集](./rebuild/editor.html)** — 図形追加・削除・複製、座標・形状・色・透過・レイヤー・名前・親子関係の変更、移動モード、Undo/Redo、JSONの読み込み・ダウンロード。
- [JSON Scene v2 仕様](./rebuild/SCENE_FORMAT_v2.md)
- [架空の町のサンプル](./rebuild/examples/sample-town.scene.json)

## 仕様書（項目別）

汎用アプリの機能仕様・次期開発計画は **[docs/specs/ 仕様書目次](./docs/specs/README.md)** に分割して管理します。

- [アーキテクチャ](./docs/specs/01-architecture.md)
- [表示Lv・親子階層と表示](./docs/specs/02-hierarchy-and-visibility.md)
- [図形・直接編集](./docs/specs/03-geometry-and-editing.md)
- [壁・扉・開口・接続](./docs/specs/04-walls-doors-and-connections.md)
- [JSON・保存・検証](./docs/specs/05-data-and-validation.md)
- [施設内部までの実装タスク](./docs/specs/06-roadmap-and-acceptance.md)
- [物理フロア・施設内部](./docs/specs/07-floors-and-interiors.md)
- [大型設備・家具の配置](./docs/specs/08-placeable-objects.md)
- [室内物資の文字アイコン対応](./docs/specs/09-indoor-supply-icon-catalog.md)
- [図形のみの家具・設備プレビュー](./docs/specs/10-shape-only-catalog.md)

**現行の実装形式**は引き続き [Scene JSON v2](./rebuild/SCENE_FORMAT_v2.md) です。仕様書内の `displayLevel` 数値化や壁・扉の連動は次期実装予定であり、まだ実装済みではありません。

## データの分離

| ファイル | 役割 |
|---|---|
| `rebuild/map-viewer.js` | 汎用描画エンジン。施設・地名・世界設定の個別処理を持たない |
| `rebuild/map-editor.js` | 汎用の編集・履歴・ファイル入出力 |
| `rebuild/map-tree.json` | 大マップ・マップ選択と参照するシーンファイル |
| `rebuild/scenes/*.scene.json` | 実際の描画データ（形状・座標・線・色・階層・文字など） |
| `data/*-layout-draft.json` | オートマンの元の配置データ。汎用化時に変更していない |
| `legacy/` | 以前のオートマン専用編集・比較ツールの参照用バックアップ |

図形は `rect`、`polygon`、`polyline`、`circle`、`ring`、`none` に対応しています。壁と道路は特定の図形の自動変換ではなく、JSONで独立して定義するオブジェクトです。`zIndex` とレイヤー、`parentId`、`label.visible` などの設定に従います。

## 編集したJSONの保存方法

1. マップ閲覧画面のメニューから「現在のマップを編集（JSON）」を開くか、編集画面から直接マップを選択します。
2. 図形を選択し、右側のフォームまたはオブジェクトJSONで設定を変更します。移動モードをONにすると選択済み図形をドラッグできます。
3. **「JSONを保存」でファイルを書き出します。** GitHub Pagesは静的サイトのため、ここからGitHub内のファイルに自動でコミットすることはできません。
4. 書き出されたJSONを `rebuild/scenes/` の対応するファイルへ反映します。ブラウザーでは「JSONを開く」で任意のシーンファイルを読み込めます。

## 検証

```sh
node rebuild/tests/validate-scenes.js
node rebuild/tests/editor-smoke.js
```

既存の施設・道路の座標、親子参照、JSONシーンの形状と表示条件をテストします。ブラウザーでの視覚的な配置・操作確認は、コードテストとは別に行います。

## 制約

- 既存データに登録されていない壁や扉は自動生成しません。
- 側面図は描画用シーン自体を編集可能ですが、元の側面形状データが未登録のため自動では完成しません。
- 古いオートマン専用の配置ツールは `legacy/` に保持し、現行の編集機能は汎用JSON形式に統一します。

- 物理攻撃・射撃合成・死霊では「ユニット表示・配置・倍率」で対面（2体、初期）と中央（1体）を切替可能。左が攻撃側、右が対象。標準の高さは出力枠短辺の50%。表示・ユニット倍率・威力倍率を調整可能。素材出力に人影は含めない。詳細は docs/specs/12-effect-creator.md。

- エフェクト制作：歯車に共通設定、左側に合成・新旧切替・出力範囲設定。近接改修前の旧版は [バックアップブランチ](https://github.com/siev0000/MyMapCreater/tree/backup/melee-before-unit-rework-20261202) に保存。
