# AI Development Guide — 立ち退きません！ ～地下のわけあり荘～

このファイルは、今後のAIおよび開発者が本プロジェクトを継続改修する際、既存のゲーム仕様・画面スケーリング・PWA機能・セーブデータを壊さずに開発を進めるための開発指示書です。

---

## 1. アーキテクチャの基本原則

- **単一コードベース**：ブラウザ版と PWA 版で別プログラムを作らないこと。すべて共通の静的HTML/CSS/JSで動作させ、GitHub Pages（ルート配信・サブディレクトリ配信の両方）にそのまま公開できる構成を維持する。
- **論理キャンバス比率の維持**：ゲーム本体（`game.html`）は `1890 × 1027` の論理解像度で描画され、`index.html` / `desktop-game.html` の `viewport-shell.js` が CSS `transform: scale()` で等倍スケーリングする（非標準の `style.zoom` はクリック座標ズレの原因となるため使わないこと）。
- **ゲームプレイ中の画面非縮小**：プレイ中（`data-screen="game"` / `"story"`）に上部余白を確保してゲーム画面を小さくしてはならない。

---

## 2. 必ず維持すべき PWA 仕様

### A. サブディレクトリ独立性（他作品への干渉防止）
- `manifest.webmanifest` の `id` / `scope` は必ず相対パス `"./"`、`start_url` は `"./?source=pwa"` を維持すること（絶対パス `"/"` に変更すると GitHub Pages の他ゲームと衝突する）。
- `sw.js` の `APP_ID = 'wakeari-sou'` および `CACHE_PREFIX = 'wakeari-sou-'` を変更・汎用化しないこと。
- 旧キャッシュ削除時は必ず `key.startsWith(CACHE_PREFIX)` のみを対象にし、他ゲームのキャッシュを絶対に削除しないこと。
- Service Worker の登録は `navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' })` を維持すること。

### B. インストールUIと画面制御
- タイトル画面に「アプリとしてインストール」ボタン（`#installBtn`）を維持し、PWA起動時（`data-pwa="true"`）は自動非表示にする。
- スマートフォンの PWA 版（`data-pwa="true"` かつ `data-device="phone"`）では `#fullscreenDock` を非表示（余白なし）にし、対応端末での横画面ロック試行および縦持ち時案内を維持する。
- PCブラウザ・PC PWA・タブレット・スマホブラウザでは、タイトル画面の `FULLSCREEN`（推奨案内付き）およびプレイ中の控えめなアイコンのみボタンを維持する。

### C. 自動アップデートと安全な適用タイミング
- `sw.js` の `install` 内で無条件に `self.skipWaiting()` を呼ばないこと（プレイ中の突然リロードやバージョン不一致の原因になる）。
- コア資産は `precacheCoreAtomically()` により全件取得成功時のみキャッシュ確定し、失敗時はロールバックして旧バージョンで継続動作できる仕組みを維持すること。
- 更新適用は `pwa-manager.js` がタイトル画面などの安全なタイミングでユーザーに通知し、`wakeari-flush-save` → `SKIP_WAITING` → `controllerchange` でリロードする流れを維持すること。

### D. セーブデータ保護
以下の `localStorage` キー名およびデータ構造を破壊しないこと：
- `wakeari-game-autosave-v1`
- `wakeari-story-unlocked-v1`
- `wakeari-audio-prefs-v1`
- `wakeari-guide-seen-v1`
- `wakeari-stage1-coach-v1`

仕様変更でセーブ構造を拡張する場合は、既存キーの下位互換マイグレーションを `autosave.js` / `game.js` 側で実装すること。また、タイトル画面の「💾 セーブ引き継ぎ」（JSON書き出し／検証付き復元）を維持すること。

---

## 3. 機能追加・素材追加・バグ修正時の必須手順

コード・CSS・画像・ステージ・キャラクター等を変更・追加した後は、**必ず**以下を実行すること：

1. **PWA マニフェスト & Service Worker 自動同期**
   ```bash
   npm run pwa:sync
   ```
   （`npm run build` にも組み込まれている）
   - `scripts/update-pwa-manifest.mjs` が全ランタイムファイルの SHA-256 ハッシュを再計算し、`sw.js` 内の `/* PWA_MANIFEST_START */ ... /* PWA_MANIFEST_END */` ブロックと `pwa-version.json` を自動更新する。
   - **重要**：`sw.js` のマーカーコメント（`/* PWA_MANIFEST_START */` / `/* PWA_MANIFEST_END */`）を削除しないこと。
   - 新しい拡張子（例：`.json` ステージデータや音声ファイル）を追加した場合は、`scripts/update-pwa-manifest.mjs` の `RUNTIME_EXTS` に追加すること。
2. **構文チェック**
   ```bash
   npm run lint
   ```
3. **動作確認チェック項目**
   - PC / スマホ（縦・横）での表示比率・UI非重複
   - タイトル画面のインストールボタン／セーブ引き継ぎ／フルスクリーンボタンの動作
   - プレイ中のバックグラウンド復帰（戦闘自動一時停止・Web Audio復帰）
   - オフライン読み込み・旧キャッシュ削除・セーブデータ保持
