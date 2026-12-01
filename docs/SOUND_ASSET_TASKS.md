# 効果音素材の取得先タスク（正本）

更新日：2026-11-30 JST
対象：siev0000/MyMapCreater / main
作業基準コミット：`36e32855d5dc427745f2fa6824191a7edae779c0`（v15追加前。今回の登録結果は本更新コミット、外部280件、自作56件）

目的：調査先の重複、同一音源の再取得、ライセンス未確認素材の登録を防ぐ。取得先単位で進捗を管理し、未調査・取得保留の候補から順に進める。音源そのものの正本は external-catalog.js と assets/external/SOURCES.md。ゲーム本体とは別管理。

## 運用ルール

1. 作業開始時は最新HEAD、README、HANDOFF、対象仕様、本表、[外部カタログ](../tools/sound-creator/external-catalog.js)、[出典台帳](../tools/sound-creator/assets/external/SOURCES.md) を確認。
2. 新候補は**元配布ページの正規化URL・作者・パック名**で照合し、同一パックは既存IDを使用。別ミラー・別形式・再配布サイトを別の新素材として数えない。索引サイトを調べた際は検索語・確認範囲・発見パックIDを記録。
3. 状態は「調査待ち → 調査中 → 取得待ち → 取得済 → 部分登録済／完了」。取得不能は「取得保留」、条件不適合は「除外」。調査中の担当・開始日、保留理由・再確認条件を記録。既存登録があってもパック全件調査済とはみなさない。
4. 取得前に配布元のライセンスと素材単体の再配布・加工可否を確認。原則CC0。商用利用可だけでは登録しない。利用条件・取得元・原作者を記録。未確認なら保留。
5. 元ファイルとハッシュで重複判定。形式違いは元の音源ID・ファイル名を照合し、必要に応じPCMで比較。取得したバイナリのヘッダー・SHA一致を確認。類似音はバリエーションとして区別する。
6. 登録は音声ファイル・カタログ・出典台帳・件数表示・本表・仕様・HANDOFFを同一作業で更新。GitHub反映後に実ファイルとカタログを照合。試聴評価と登録確認は別状態。
7. 調査済の範囲は原則再調査しない。未取得部分・保留解除条件・新規追加の確認のみ対象。自動定期実行やGitHub Issues作成は本表とは別（未設定）。

8. 収集作業は長時間の一括実行を避け、原則1回につき1〜2素材集または10〜20音源程度を目安に区切る。各区切りで登録・照合・タスク表・HANDOFF更新まで完了し、ユーザーに結果を報告してから次へ進む。ユーザーが中断を指定したら新規収集を止める。

## 追加取得候補（次の作業）

| ID | 優先 | 配布元・素材集 | 対象 | ライセンス確認状況 | 状態 | 次の作業・注意 |
|---|---|---|---|---|---|---|
| SFX-101 | 最優先 | [Elemental Forces Sound Pack](https://morphonaut.itch.io/elemental-forces-sound-pack) | 炎・水・土・風 | CC0表記確認 | 取得保留 | 既報の未取得素材。正規DLまたは出典を追跡できる公開ミラーを探す。 |
| SFX-102 | 最優先 | [Basic Spell Impacts](https://lentikula.itch.io/freecc0-basic-spell-impacts-sfx) | 炎・雷・氷・水 | CC0表記確認 | 取得保留 | 既報の未取得素材。正規DLを確認。 |
| SFX-103 | 高 | [Healing Spell Impacts](https://lentikula.itch.io/healing-spell-impacts) | 回復・治癒 | CC0表記確認 | 調査待ち | 15音。正規DLとファイル一覧確認。 |
| SFX-104 | 高 | [Druid Spell Impacts](https://lentikula.itch.io/druid-spell-impacts) | 土・植物・風 | CC0表記確認 | 調査待ち | 15音。正規DLとファイル一覧確認。 |
| SFX-105 | 高 | [Magic SFX: Spells, Sparkles, Teleports & Portals](https://qvantor.itch.io/magic-sfx-spells-sparkles-teleports-portals) | 氷・回復・闇・聖光・召喚・転移 | CC0表記確認 | 調査待ち | 21音。無料取得可能範囲と再配布条件確認。 |
| SFX-106 | 高 | [SpritePilot: Magic](https://spritepilot.com/free-game-assets/sound-effects/magic) | 炎・氷・雷・回復・毒・呪い・召喚 | CC0表記確認 | 登録済（実試聴待ち） | CC0同梱許諾確認。WAV16件を既存blobから無加工登録。SHA重複なし。OGG/MP3は登録しない。WAVデコード・元配布直接照合は未確認。 |
| SFX-107 | 高 | [SFXMint: Fantasy RPG](https://sfxmint.com/sets/fantasy-rpg) | 魔法・剣・弓矢 | CC0表記確認 | 調査待ち | 無料MP3範囲、加工可否とWAV変換を検討。 |
| SFX-108 | 高 | [SFXMint: Sounds](https://sfxmint.com/sounds) | ドリル・チェンソー・機械・弓矢 | 個別確認必要 | 調査待ち | 107の登録済ファイルと重複させない。機械系を優先。 |
| SFX-109 | 高 | [Happy Soul Music: Free Sound Effects](https://happysoulmusic.com/free-sound-effects/) | 炎・風・雷・地震・機械・武器 | 個別確認必要 | 調査待ち | パック別に条件と元音源を確認。 |
| SFX-110 | 中 | [OpenGameArt: Quick Drill Fix](https://opengameart.org/content/quick-drill-fix) | ドリル・機械 | CC0確認 | 取得待ち | qubodup / roboticsqueeze.flac。公開ページ検索で再確認。無加工実ファイル取得経路未確保。取得可能な経路が見つかった時のみ再調査。 |
| SFX-111 | 中 | [OpenGameArt: CC0 Sounds Library](https://opengameart.org/content/cc0-sounds-library) | 弓・機械・環境・魔法 | 個別確認必要 | 調査待ち | 索引。発見したパックを別IDで登録してから取得。既存パック除外。 |
| SFX-112 | 中 | [OpenGameArt: CC0 Sound Effects](https://opengameart.org/content/cc0-sound-effects) | 機械・魔法・特殊 | 個別確認必要 | 調査待ち | 索引。111・既存パックとの重複除外。 |
| SFX-113 | 中 | [itch.io: CC0 Sound Effects](https://itch.io/game-assets/assets-cc0/tag-sound-effects) | 不足属性・機械 | 個別確認必要 | 調査待ち | 索引。個別パックを別IDで登録し、調査語と確認範囲を記録。 |
| SFX-114 | 中 | [Freesound](https://freesound.org/) | 雷鳴・風・燃焼・氷・機械・弓 | 個別確認必要 | 調査待ち | CC0限定で個別音源IDを記録。ログイン/API制限は回避しない。 |
| SFX-115 | 中 | [CrunchySFX](https://crunchysfx.com/) | 機械・電磁・駆動 | 出力ライセンス要確認 | 調査待ち | 生成系候補。生成物の再配布条件・取得方法を確認。 |


| SFX-122 | 高 | [Magic Words + Healing Sound Effect](https://opengameart.org/content/magic-words-healing-sound-effect) | 詠唱・治癒 | CC0確認 | 部分登録済（加工2件） | magic_words.wav / health_restore.wavの各0–1.45秒由来。原音未取得。 |
| SFX-123 | 高 | [Spell sounds](https://opengameart.org/content/spell-sounds) | 回復・転移・電気 | CC0選択確認 | 部分登録済（6件） | 電気原音2件＋回復/転移の加工4件。healing.ogg / teleport.ogg原音未取得。 |

| SFX-125 | 高 | [Ice spells](https://opengameart.org/content/ice-spells) | 氷・凍結 | CC0確認 | 部分登録済（2件） | coldsnap.wav / ice.wav。元ZIP全件照合未実施。 |

上記の「CC0表記確認」は2026-11-30の公開ページ検索結果上の確認。実取得時に原ページ・規約を再確認する。未登録の候補は取得状況欄に従う。

## 既存登録済みパック（再調査を避けるための記録）

| ID | 元配布ページ | 作者 | 登録数 | 状態 | 次の作業 |
|---|---|---|---:|---|---|
| SFX-001 | [rpg-audio](https://kenney.nl/assets/rpg-audio) | Kenney | 3 | 部分登録済 | 登録済SHA・元ファイルを除外し、不足属性に合う残りのみ調査 |
| SFX-002 | [rpg-sound-pack](https://opengameart.org/content/rpg-sound-pack) | artisticdude | 18 | 部分登録済 | 登録済SHA・元ファイルを除外し、不足属性に合う残りのみ調査 |
| SFX-003 | [impact-sounds](https://kenney.nl/assets/impact-sounds) | Kenney | 15 | 部分登録済 | 登録済SHA・元ファイルを除外し、不足属性に合う残りのみ調査 |
| SFX-004 | [sci-fi-sounds](https://kenney.nl/assets/sci-fi-sounds) | Kenney | 13 | 部分登録済 | 登録済SHA・元ファイルを除外し、不足属性に合う残りのみ調査 |
| SFX-005 | [digital-audio](https://kenney.nl/assets/digital-audio) | Kenney | 10 | 部分登録済 | 登録済SHA・元ファイルを除外し、不足属性に合う残りのみ調査 |
| SFX-006 | [512-sound-effects-8-bit-style](https://opengameart.org/content/512-sound-effects-8-bit-style) | Juhani Junkala (SubspaceAudio) | 8 | 部分登録済 | 登録済SHA・元ファイルを除外し、不足属性に合う残りのみ調査 |
| SFX-007 | [magic-spell-sfx](https://opengameart.org/content/magic-spell-sfx) | JaggedStone | 2 | 部分登録済 | 登録済SHA・元ファイルを除外し、不足属性に合う残りのみ調査 |
| SFX-008 | [80-cc0-rpg-sfx](https://opengameart.org/content/80-cc0-rpg-sfx) | rubberduck | 36 | 部分登録済 | 登録済SHA・元ファイルを除外し、不足属性に合う残りのみ調査 |
| SFX-009 | [100-cc0-sfx-2](https://opengameart.org/content/100-cc0-sfx-2) | rubberduck | 17 | 部分登録済 | 機械ループ3・4を追加し1〜4登録済。その他未取得範囲のみ必要時調査。 |
| SFX-010 | [40-cc0-water-splash-slime-sfx](https://opengameart.org/content/40-cc0-water-splash-slime-sfx) | rubberduck | 40 | 部分登録済 | 登録済SHA・元ファイルを除外し、不足属性に合う残りのみ調査 |
| SFX-011 | [75-cc0-breaking-falling-hit-sfx](https://opengameart.org/content/75-cc0-breaking-falling-hit-sfx) | rubberduck | 21 | 部分登録済 | 登録済SHA・元ファイルを除外し、不足属性に合う残りのみ調査 |
| SFX-012 | [25-cc0-bang-firework-sfx](https://opengameart.org/content/25-cc0-bang-firework-sfx) | rubberduck | 10 | 部分登録済 | 登録済SHA・元ファイルを除外し、不足属性に合う残りのみ調査 |
| SFX-013 | [50-cc0-sci-fi-sfx](https://opengameart.org/content/50-cc0-sci-fi-sfx) | rubberduck | 11 | 部分登録済 | 登録済SHA・元ファイルを除外し、不足属性に合う残りのみ調査 |

| SFX-116 | [electricity-game-sound-pack](https://opengameart.org/content/electricity-game-sound-pack) | faxcorp | 15 | 部分登録済 | Free-SFXの変換済Opus。残りkillconfirmed等は必要時のみ |
| SFX-117 | [superpowers-assets-sound-effects](https://opengameart.org/content/superpowers-assets-sound-effects) | Sparklin Labs | 10 | 部分登録済 | 公式GitHubの名前付き音源から選定。番号のみの素材は未評価 |
| SFX-118 | [fireplace-sound-loop](https://opengameart.org/content/fireplace-sound-loop) | PagDev | 1 | 完了 | 燃焼ループ1件。取得元は変換・音量補正済 |
| SFX-119 | [100-cc0-sfx](https://opengameart.org/content/100-cc0-sfx) | rubberduck | 24 | 部分登録済 | 工具5・ばね9・スイッチ2を追加。既存鐘・ゴング・機械8件維持。その他未取得。 |
| SFX-120 | [level-up-power-up-coin-get-13-sounds](https://opengameart.org/content/level-up-power-up-coin-get-13-sounds) | wobbleboxx | 6 | 部分登録済 | 強化系6件を取得、他の音は未取得 |

| SFX-121 | [cure-magic](https://opengameart.org/content/cure-magic) | Someoneman | 5 | 部分登録済 | Cure1/3/5/7/8.wav。元ZIP直接取得不可、残りは未確認。 |
| SFX-125 | [ice-spells](https://opengameart.org/content/ice-spells) | bart（原録音 Stephan, pdsounds） | 2 | 部分登録済 | coldsnap.wav / ice.wav。元ZIP全件照合未実施。 |

| SFX-123 | [spell-sounds](https://opengameart.org/content/spell-sounds) | Augmentality (Brandon Morris; HaelDB投稿) | 6 | 部分登録済 | 電気原音2件、回復・転移加工4件（非重複区間）。原音2ファイルは未取得。 |
| SFX-124 | [3-dark-magic-spells](https://opengameart.org/content/3-dark-magic-spells) | qubodup | 3 | 完了（3音） | fout-01〜03.flac。元7z直接照合・端末再生未確認。 |

| SFX-122 | [magic-words-healing-sound-effect](https://opengameart.org/content/magic-words-healing-sound-effect) | Spring Spring | 2 | 部分登録済 | 詠唱・回復の加工済MP3各1件、原音未取得。 |

| SFX-126 | [gravity-inverter](https://opengameart.org/content/gravity-inverter) | fvcalderan | 1 | 部分登録済 | OGG1件。作者・取得元の個別CC0確認、3ミラーSHA一致。元配布ページ直接取得不可。 |
| SFX-127 | [energy-drain](https://opengameart.org/content/energy-drain) | qubodup | 1 | 部分登録済 | FLAC1件。2024-06-23作者CC0再許諾、旧7zの制限解除確認。OGG等の形式違いは重複登録しない。 |

計 280 件。部分登録済は「登録済みの音源を取得し直さない」という意味であり、残りの全件調査済みを示さない。

## 調査・取得経路の記録

| 経路 | 状態 | 備考 |
|---|---|---|
| [open-game-sfx-index](https://github.com/Mcamento8/open-game-sfx-index/tree/34bbe8b525b5ceff3804915ea745532af11f6055) | 利用済 | Kenney/OGA素材のミラー。元配布パック単位で照合。 |
| [CC0-Public-Domain-Sounds](https://github.com/lavenderdotpet/CC0-Public-Domain-Sounds/tree/f2b6264f9ab89fabc266914c3654685d68c5a39b) | 利用済 | rubberduck素材を中心に131件取得。未取得パックは個別に出典確認。 |
| [GearHead Caramel](https://github.com/jwvhewitt/gearhead-caramel/tree/2fa903da3afc134b03a5f4cc6e026a41942e0824) | 利用済 | 魔法2件。原配布元の直接照合未実施。ゲーム内の他の音源を一律CC0とみなさない。 |
| itch.ioの一部無料パック | 取得保留 | 以前の環境で直接取得できなかった。正規DL可能時または適切なミラー発見時に再試行。 |

| [Free-SFX](https://github.com/EternityForest/Free-SFX/tree/73c6ab9fb2b6afb2b4c02f89c3c5a31e6a399c8f) | 利用済 | SFX-116/118のみ個別出典確認・取得。変換済Opus、他素材は一律CC0と判断しない。 |
| [Superpowers公式](https://github.com/sparklinlabs/superpowers-asset-packs/tree/e8674a03ab4456802f71f848c4df79eccca23f7a) | 利用済 | SFX-117の名前付き音源10件。公式CC0 LICENSE確認。 |

| [DiceRPG_CC0_Sounds](https://github.com/kimstar2/NinzaTeamProject2/tree/a4242aaa3b06c47bae1dcfad8b335716f33d8c6a) | 利用済 | 個別 File_List_And_Sources.txt と CC0_Verification_By_Source.txt で出典追跡。SFX-121/125の7WAV、SFX-123/124の5FLAC/OGGを取得。 |

| [Advantage Forge](https://github.com/bodangren/advantage-forge/tree/1eaee9a68573fcd16d7de5439c7de268df4f6d2a) | 利用済 | audio/manifest/magic.tsv と audio/CREDITS.md の個別CC0確認。切り出し・無音除去・音量調整・MP3変換済み。SFX-122/123の6件のみ取得。他音源を一律CC0と判断しない。 |

| [Bag Witch](https://github.com/HauntedBees/bag-witch/tree/0c6d2a0bc8dd6f0101cd9d7c92010bbad9cedac3) | 利用済 | SFX-126のみ。menus/credits_menu.tscn個別CC0、作者自身の公開クレジットも確認。 |
| [Castle Chase](https://github.com/Udaya-X2/castle-chase/tree/96f924583fa366622c9918343be243a336802eb9) | 利用済 | SFX-127のみ。Assets/references.txt、旧license.txt、作者の新CC0許諾を確認。OGGのLFSポインタは未取得・未登録。 |

## 調査ログ

| 日付 | 対象 | 検索・調査範囲 | 結果 |
|---|---|---|---|
| 2026-11-30 | 既存パック | 現行カタログ200件を元配布URLで集計 | 13パックを部分登録済として記録 |
| 2026-11-30 | SFX-101〜115 | CC0 magic fire wind thunder ice holy、bow arrow mechanical drill chainsaw、Elemental Forces、Basic Spell Impacts | 15候補を登録。実ファイル未取得。 |

| 2026-11-30 | SFX-110,111,112,116〜124 | OGA CC0魔法・電気・機械、公式Superpowers、Free-SFXの出典文書 | 9候補追加。SFX-116〜119から着手、110はCC0確認済み。 |

| 2026-11-30 | SFX-009,116〜120 | 電気15、公式Superpowers10、燃焼1、鐘・機械8、機械ループ2、強化6の選択範囲 | 42件登録、SHA重複除外0件。氷・重力・ドリル専用・蘇生は未取得。 |

| 2026-11-30 | v10区切り | main `0be6216812e2f9c912dce461277c7074ee665cc9` のカタログ・実ファイル照合 | 外部242件（物理101、魔法141）、不一致0。以後小分けで収集。次はSFX-121〜124・110等、未取得の氷・重力・蘇生・機械を優先。 |
| 2026-11-30 | SFX-121/125 | Cure Magic・Ice spellsの元配布CC0確認、公開ミラーの個別出典記録・WAV・SHA照合 | 回復5・氷2の計7件を登録。2素材集で区切り。元ZIP直接照合・試聴未実施。SFX-122〜124/110等は次回。 |
| 2026-11-30 | SFX-123/124 | 元配布CC0確認、DiceRPGミラーの出典記録と音声実体、別ミラーの加工済み回復・転移を確認 | 闇3・雷2の計5件を登録。2素材集で区切り。回復・転移は無加工取得元未確認。元配布との直接照合・試聴・FLAC再生未確認。 |
| 2026-11-30 | SFX-110/009/119 | Quick Drill FixのCC0・ファイル名を再確認、既存2パックの未取得工具・ばね・スイッチ・機械ループのみ確認 | SFX-119に16、SFX-009に2の計18件を追加。ドリル専用音は取得経路未確保のため未登録。チェンソー専用音も未取得。 |
| 2026-11-30 | SFX-122/123/106 | 公開検索結果でCC0確認、GitHub magic_words.wav / health_restore.wav / healing.ogg / teleport.oggと出典台帳を検索。SpritePilot MagicはCC0表記を確認、直接ページ・取得経路未確認 | SFX-122/123から加工済6件登録。原音未取得、元配布との直接照合・試聴未実施。重力・蘇生専用音は未取得。 |
| 2026-11-30 | SFX-126/127 | 新規候補Gravity Inverter / Energy Drain、元配布・作者クレジット、GitHub gravity_inverter.ogg / qubodup-PowerDrainを照合。既存URL・SHA重複なし | OGG/FLAC各1件登録。Gravity Inverterの元配布ページ直接取得不可。Energy Drainは作者による2024-06-23 CC0変更を確認。重力反転・吸収候補、圧縮・蘇生専用音は引き続き未取得。 |
| 2026-12-01 | SFX-106・未確定Spell Impacts | ユーザー手動アップロードの5フォルダ・71ファイルを確認 | assets/incoming/へSHAを維持して移動。SFX-106受入済・未登録、Spell Impacts4フォルダの配布元未確認。既存280音源維持。 |


2026-12-01: SFX-106 v16 登録16件、外部296・自作56。未確定Spell Impacts20件は出典確認待ち。
