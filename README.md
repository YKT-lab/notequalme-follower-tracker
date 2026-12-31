# SNS Follower Tracker — 櫻井優衣 pilot

櫻井優衣さんの公式SNSを対象にしたフォロワー数記録の試験版です。

## 対象アカウント

| Platform | Account | URL | 現在の取得方法 |
|---|---|---|---|
| X | @yui_fz0221 | https://x.com/yui_fz0221 | X API v2（Bearer Tokenが必要） |
| Instagram | @yui.sakurai_7 | https://www.instagram.com/yui.sakurai_7/ | アカウント種別・API権限の確認が必要 |
| TikTok | @sakuraiyui2 | https://www.tiktok.com/@sakuraiyui2 | 本人認可と user.info.stats 権限が必要 |

アカウントURLはFRUITS ZIPPER公式サイトおよび櫻井優衣公式の案内と照合しています。

## 動作

- GitHub Actionsが毎日 23:00 JST（14:00 UTC）を目安に実行します。Actionsの混雑等で遅延する場合があります。
- Xは `X_BEARER_TOKEN` が設定されていれば、X API v2のユーザー検索で `public_metrics.followers_count` を取得します。
- Instagramは、対象がAPIで照会可能なプロアカウントか、必要なMetaアプリ権限があるかを確認するまで未取得です。
- TikTokの公式Display APIで follower_count を読むには `user.info.stats` が必要で、対象ユーザー自身による認可が必要です。
- 未取得値は `null` とし、0や前日値で補完しません。
- 日次履歴は `data/history/YYYY/MM/YYYY-MM-DD.json`、最新状態は `data/latest.json` に保存します。Pages表示用データは `docs/data/` に同期します。

## セットアップ

1. Settings → Secrets and variables → Actions → New repository secret
2. Name を `X_BEARER_TOKEN`、Secret をX Developer Portalで発行したBearer Tokenにする
3. Actionsを有効にする
4. Settings → Pages → Build and deployment → Deploy from a branch → `main` / `/docs` を選んで保存する

Pagesの公開URLは `https://ykt-lab.github.io/notequalme-follower-tracker/` です（Pages設定後）。

トークンをHTML/JavaScriptやリポジトリ内のファイルに書かないでください。

## 注意

APIで実際に取得できた値だけを `success` とします。APIの利用条件・料金・権限は各プラットフォームの最新公式情報に従います。非公式スクレイピングやアクセス制限の回避は行いません。
