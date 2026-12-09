# 2D画像制作（Paint Creator）試作 v1

独立ツール tools/paint-creator/。既存背景・ユニット・エフェクト・ゲーム本体を変更しない。Canvas 2Dで手動とAI命令を同じレイヤー/命令データとして管理する。

- 初期寸法1024×384、最大4096辺・8388608画素・16層・総層画素33554432。透過表示、ブラシ、消しゴム、直線、矩形、楕円、同色塗りつぶし、レイヤー追加/削除/順序/表示/名前/不透明度、30段階Undo、Redo、JSON保存/読込、合成/単層PNG。制限値は試作判断。
- JSON schema version:1, width, height, layers（後ろ→前）。各層 id,name,visible,opacity,commands。命令 type,color（#RRGGBB）,size（1〜512）,opacity（0〜1）,points（座標配列）。stroke/erase/line/rect/ellipse/polygon/curve/fill/gradient。curveは始点・制御点2・終点。gradientは2点とendColor。rect/ellipseは塗り。polygon/curve/gradientはJSON専用初版。fillは同一RGBAの連結領域。
- 差分 version:1, operations: [{type:'append',layerId:'layer-1',commands:[...]}]。addLayer(layer), replaceCommands(layerId,commands), updateLayer(layerId,name/visible/opacity) に対応。全体を検証してから適用し、不正データで部分更新しない。直接JSを実行しない。作品全体置換は確認あり。
- GitHub Pages静的サイト。ChatGPTとの初期連携はJSON交換。直接MCP・任意画像読込・選択/移動・テクスチャ・自然物専用ブラシ・ドットモード・背景ツール連携・自動保存は未実装。ブラウザー実描画・Pages確認は別途。
- テスト: node tools/paint-creator/test.cjs。画素、操作、ブラウザー保存は実機確認が必要。

## UI整理（2026-12-09）
- 基本操作・左右サイド・AI欄・出力はSVGアイコン。名称はtitle/aria-label、選択状態は枠とaria-pressed、数値とレイヤー固有名は維持。ヘッダーのファイル・編集・AI描画のドロップダウン内は文字表示。主要操作のショートカットをヘッダーに併設。描画・保存スキーマは変更しない。

## コンパクト描画画面（2026-12-09）
- スマホ縦横・PCとも画面内3段（最小ヘッダー/最大描画領域/フッター）。ヘッダーは文字メニュー・Undo/Redo・ホーム・ヘルプ。フッターは基本6描画ツール・色・描画設定/レイヤー/AIパネル切替。サイズ指定・保存補助・太さ/不透明度は左、レイヤーとJSONは右の重ね表示パネル。初期非表示、1つずつ開く、同ボタン/閉じる/Escapeで閉じる。数値とレイヤー名は維持。
- Canvasの実画素は変更せず、利用可能な幅と高さに縦横比を保って最大フィット。ResizeObserverで追従。スマホ縦画面で横長素材の余白は残る。ズーム/パンは未実装。描画命令・保存形式・他ツールは変更しない。

## GitHub保存作品（2026-12-09）
- ファイル→保存作品を開くで同一Pages配下 works/index.json の作品一覧を取得、選択して作品JSONを読み込む。未保存編集は確認し、取得/検証失敗時は既存作品維持。端末JSON読込も別項目として保持。新規登録はGitHubの works/*.json と index.json を同時更新する。ブラウザーからGitHubへの直接保存は未実装。公開作品のみ登録。
- 初回作品 eastern-dragon.json：960×720、7層、743描画命令。画像生成AIや外部画像なし。青緑の東洋龍・月夜。色と構図は試作判断。実描画の目視未確認。
