# AGENTS.md — MyMapCreater

## 最優先：GitHub連携の確認ゲート（2026-12-02 ユーザー再指示）
- **初期ツール一覧にGitHubが表示されないことは、連携不可・書き込み不可の証拠ではない。** GitHubに関する調査、実装、修正、承認後の反映、引き継ぎ更新の各依頼で、チャット開始時だけでなく毎回、最初に接続済み操作を検索し、実際に対象ブランチHEADを取得する。
- 「GitHubに直接反映するための連携ツールが見えていません」「直接反映できません」「手動で貼り付けてください」「別チャットで実行してください」等で終了する前に、下記の確認ゲートを必ず通す。**ツール検索・実操作を省略した推測による利用不能報告は禁止。**
- ChatGPTでは `functions.exec` で `ALL_TOOLS.filter(t => t.name.startsWith("mcp__GitHub__"))` を検索する。取得した実際の操作定義を用いて `mcp__GitHub__fetch` で対象リポジトリのブランチHEADを取得する。読み取り成功時は必要な書き込み操作も検索し、承認済み修正なら検証→一括コミット→競合防止付きブランチ更新→HEAD再照合まで進む。
- 検索結果が空なら利用可能な連携の検索・接続状態を確認する。実操作が失敗したときは失敗操作名・実エラー・確認済みHEAD・未完了範囲を報告する。書き込み権限の有無を読み取り結果だけで断定しない。操作結果不明時は最新HEADを再確認し、二重反映を避ける。
- 成功実績：2026-12-02、誤って「連携ツールが見えていません」と回答した直後にも、操作検索・HEAD取得・一括コミット・main更新・HEAD照合が成功した（炎発光修正 `d8566e45175b43ab696c1060529a34d4193c87fc`）。初期一覧の見え方を理由に作業を中断してはいけない。
- このゲートは既存のGitHub操作・中断復旧ルールと合わせて必ず適用する。実際の障害発生時のみ、確認済みの事実に基づいて代替手段を検討する。認可・権限・競合防止は従来どおり守る。

## 作業開始時
- README.md と docs/HANDOFF.md を読み、最新HEADと対象ブランチを確認する。
- [docs/TASKS.md](docs/TASKS.md) から対象機能のタスク・参照先へ進む。
- エフェクト作業は [docs/EFFECT_TASKS.md](docs/EFFECT_TASKS.md) の分類別ルーターを先に確認し、対象仕様・実装・テストを絞る。共通仕様 docs/specs/12-effect-creator.md と詳細タスク docs/EFFECT_COMPONENT_TASKS.md を参照する。
- **ブレスに関係する作業（新規、修正、色、サイズ、GLSL、部品、プリセット、UI選択、検証）では必ず先に [docs/BREATH_CREATION_RULES.md](docs/BREATH_CREATION_RULES.md) を読む。** 個別指示だけで作業を開始しない。
- エフェクトのゲーム用出力は透過画像と再生・ユニット動作設定JSONを分離する確定方針に従う。具体スキーマと実装状況は [共通仕様](docs/specs/12-effect-creator.md) と EFX-UTILITY-RUNTIME-JSON を確認する。ユニット・背景をエフェクト画像に焼き込まない。
- 共通ルールに従い、変更対象・維持項目・作業後チェックを確認する。個別指示で明示的に変更された項目以外は維持する。
- 実装と確定仕様の差は報告する。実描画していないものを確認済みとしない。
- 作業の区切りで docs/HANDOFF.md を更新する。Codexローカルの未コミット・未push差分とGitHubの状態を混同しない。

## ChatGPTからのGitHub操作・中断復旧（ユーザー指示 2026-12-01）
- ChatGPTでは接続済みGitHub連携の読み取り・書き込み操作を利用する。ツールが初期表示にないことを利用不能の根拠にしない。作業開始時、必要なGitHub操作をツール検索で確認し、対象リポジトリのブランチHEADを実際に取得する。
- GitHubへのアクセス確認を公開Web検索・raw URL・コンテナの直接通信だけで代用しない。それらが失敗してもGitHub連携自体が使えないとは判断しない。
- ユーザーの「修正」「直して」「再実行」などの実装指示は、提案や差分提示だけで終了せず、対象コードの確認・変更・検証・コミット・対象ブランチへの反映まで実行する。相談・提案のみの依頼は区別する。
- メッセージストリームエラー、応答中断、タイムアウト、反映結果不明時は、再試行する前にGitHub連携で最新HEAD・コミット内容・対象ファイルを確認する。既に反映済みなら重複コミットを作らない。未反映なら残作業を続ける。
- 複数ファイルの変更では一括コミットを優先し、開始時のHEADを条件にしてブランチを更新する。競合時は最新状態を再確認する。強制上書きや無断マージは行わない。
- 実際のGitHub連携操作が失敗した場合に限り、具体的な失敗箇所・確認済み範囲・未完了事項を報告する。ツールの不在・権限不足を推測で断定しない。GitHub反映とPages配信と実描画確認を区別する。

## GitHub連携の具体的な成功手順（2026-12-02 ユーザー再指示）
- ChatGPTでは最初に `functions.exec` の `ALL_TOOLS` から `mcp__GitHub__` の操作を検索し、接続済みGitHubツールを使用する。公開Web検索、raw URL、Python requests、curl、ローカル探索を先に試さない。これらの失敗をGitHub連携の利用不能とみなさない。
- 成功実績のある手順：`mcp__GitHub__fetch` で `https://api.github.com/repos/siev0000/MyMapCreater/branches/main` を取得し、commit.sha と commit.commit.tree.sha を確認 → `mcp__GitHub__fetch_file` で AGENTS.md / README.md / docs/HANDOFF.md / 対象資料・コードを同じHEADから取得 → 修正・検証 → `mcp__GitHub__create_tree` → `mcp__GitHub__create_commit` → `mcp__GitHub__update_ref`（expected_sha=開始HEAD、force=false）→ `mcp__GitHub__fetch` でHEADを再取得して一致を確認。
- 大容量テキストで fetch_file の内容取得が不十分な場合は、同じGitHub連携の fetch に contents API URL と ref=確認済みHEAD を渡して取得する（utility-aura.js で成功実績あり）。
- 接続済みGitHubツールが初期一覧にない場合も必ず検索する。実際のGitHub連携操作を試す前に「直接修正できない」「別チャットが必要」と回答することは禁止。実操作が失敗した場合のみ、操作名・エラー・確認済み範囲を報告する。
- 成功実績：燃焼前面修正 commit de30e9c9cc2155c0e501530026eb23877f6f67d6、main更新・HEAD照合成功。失敗実績：公開Web/raw取得のcache miss、Python直接通信のDNSエラー、ローカルcloneなし。いずれもGitHub連携とは別経路。
