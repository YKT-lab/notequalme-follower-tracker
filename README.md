# SNS Follower Tracker — 櫻井優衣 pilot

櫻井優衣さんの本人公式SNSアカウントを対象に、フォロワー数を日次記録する試験版です。

## 対象アカウント

| Platform | Account | URL | Collection |
|---|---|---|---|
| X | @yui_fz0221 | https://x.com/yui_fz0221 | X API v2（Bearer Token設定後） |
| Instagram | @yui.sakurai_7 | https://www.instagram.com/yui.sakurai_7/ | 一般公開アカウントを任意取得する公式API経路は未確立 |
| TikTok | @sakuraiyui2 | https://www.tiktok.com/@sakuraiyui2 | Display APIの統計情報は本人による認可が必要 |

アカウントの根拠：櫻井優衣公式サイトおよび公式YouTubeチャンネルの案内。

## 動作

- GitHub Actionsが毎日 23:00 JST（14:00 UTC）を目安に実行します。GitHub Actionsの混雑等で遅延する場合があります。
- Xは `X_BEARER_TOKEN` が設定されていれば `GET /2/users/by/username/{username}?user.fields=public_metrics` で取得します。
- Instagram/TikTokは現時点で取得できない状態を `unavailable` として記録します。前日値で補完したり、0として扱ったりしません。
- 手動実行は Actions の `Daily follower collection` → `Run workflow` から行えます。
- `data/history/YYYY/MM/YYYY-MM-DD.json` に日次履歴、`data/latest.json` に最新状態を保存します。

## セットアップ

1. GitHubリポジトリの Settings → Secrets and variables → Actions → New repository secret を開く
2. Name を `X_BEARER_TOKEN`、Secret を X Developer Portalで発行したBearer Tokenにする
3. Actionsを有効にする

トークンはブラウザ側のJavaScriptやリポジトリ内のファイルに書かないでください。

## 注意

この試験版はAPIで取得できた値だけを「success」とします。API契約・利用条件・料金は各プラットフォームの最新公式情報を確認してください。非公式スクレイピングやアクセス制限の回避は行いません。
