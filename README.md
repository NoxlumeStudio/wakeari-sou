# 立ち退きません！ ～地下のわけあり荘～

掘って、住まわせて、立ち退き業者を撃退する地下アパート防衛シミュレーションゲームです。
単一のコードベースで **通常ブラウザ版** と **PWA（Progressive Web App）版** の両方に対応しており、GitHub Pages（サブディレクトリ配信を含む）でそのまま公開・継続更新できます。

---

## PWAの実装仕様

### 構成ファイル
| ファイル | 役割 |
|---|---|
| `manifest.webmanifest` | アプリ名・短縮名・相対スコープ（`id: "./"`, `scope: "./"`, `start_url: "./?source=pwa"`）・アイコン定義・`orientation: "landscape"`・`display_override: ["fullscreen", "standalone"]` |
| `assets/pwa/` | `icon-192.png`（any）、`icon-512.png`（any）、`icon-maskable-512.png`（maskable・安全余白付き）、`apple-touch-icon.png`（iOS向け180×180不透明PNG） |
| `sw.js` | 当ゲーム専用スコープのService Worker。キャッシュ接頭辞 `wakeari-sou-` により同一ドメイン他作品と完全分離。コア資産の原子プリキャッシュ・安全な待機更新・旧キャッシュ自動削除・オフライン配信を担当 |
| `pwa-version.json` | オンライン時の最新バージョン検知用メタ情報（`npm run pwa:sync` で自動生成） |
| `pwa-manager.js` | Service Worker登録・自動アップデート検知・安全な更新適用バナー・アプリインストールUI・オフライン表示・セーブデータ書き出し/復元を担当 |
| `viewport-shell.js` / `viewport-shell.css` | 1890×1027固定比率の統一スケーリング・ブラウザ/PWA・PC/スマホ自動判別・フルスクリーン制御・横画面案内 |
| `scripts/update-pwa-manifest.mjs` | 全ゲームファイル・素材のSHA-256からバージョン番号を自動算出し、`sw.js` と `pwa-version.json` を自動同期するスクリプト |

### 端末・起動環境ごとの挙動
- **PCブラウザ版 / PC PWA版 / タブレット / スマホブラウザ版**：
  - タイトル画面右上に `FULLSCREEN` ボタン＋「▲ 全画面プレイがおすすめ！」を表示。
  - プレイ中はゲーム画面を一切縮小せず、右上に控えめなアイコンのみボタンで全画面切替が可能。
- **スマートフォンPWA版（ホーム画面から起動）**：
  - `display: standalone` / `fullscreen` + `orientation: landscape` で起動し、対応端末では `screen.orientation.lock('landscape')` を安全に試行。
  - フルスクリーン切替ボタンを自動非表示（余白を残さない）にし、縦持ち時は「端末を横向きにしてください」と案内。
  - タイトル画面の「アプリとしてインストール」ボタンも自動で非表示。

### セーブデータの保護と引き継ぎ
セーブデータは `localStorage` に保存されており、Service Worker のキャッシュ削除・バージョン更新では一切削除されません。

| キー | 保存内容 |
|---|---|
| `wakeari-game-autosave-v1` | ゲーム進行・マップ・住人・罠・チェックポイント・レポート履歴 |
| `wakeari-story-unlocked-v1` | 物語の到達話数・エンディング解放記録 |
| `wakeari-audio-prefs-v1` | BGM／効果音のオン・オフおよび音量設定 |
| `wakeari-guide-seen-v1` | 初心者ガイド初回表示済みフラグ |
| `wakeari-stage1-coach-v1` | ステージ1操作ガイドの表示状態 |

※ iPhone / iPad では OS の仕様により Safari ブラウザ版とホーム画面 PWA 版で `localStorage` が分離されるため、タイトル画面の「💾 セーブ引き継ぎ」から JSON 書き出し／復元で全データを安全に移行できます。

---

## 今後の開発・GitHub Pages 更新手順

今後も通常の静的Webサイトと同じ感覚でコード・ステージ・画像などを改修できます。

1. **開発・ローカル確認**
   ```bash
   npm run dev
   ```
   `http://localhost:3000/` で動作確認します。
2. **変更後のPWAバージョン自動更新（公開前に必ず1コマンド実行）**
   ```bash
   npm run pwa:sync
   # または（ビルド時に自動実行されます）
   npm run build
   ```
   これにより全ファイルのハッシュが自動計算され、`sw.js` のキャッシュリスト・バージョン番号と `pwa-version.json` が最新状態へ同期されます。新しい画像やJS/CSSを追加した場合も自動でキャッシュ対象に含まれます。
3. **構文チェック**
   ```bash
   npm run lint
   ```
4. **GitHub Pages へ反映**
   更新された `sw.js`・`pwa-version.json` を含めて GitHub へプッシュすると、すでにインストール済みの PWA にも次回起動時やタイトル画面復帰時に更新通知（「✨ 新しいバージョンが準備できました → 今すぐ更新」）が届き、再インストール不要で更新されます。

> 詳しい維持ルール・AI向け開発ガイドラインは [`AI_DEVELOPMENT_GUIDE.md`](./AI_DEVELOPMENT_GUIDE.md) を参照してください。
