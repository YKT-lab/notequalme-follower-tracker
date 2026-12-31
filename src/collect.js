import fs from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const JST = 9 * 60 * 60 * 1000;
const now = new Date();
const jstNow = new Date(now.getTime() + JST);
const date = jstNow.toISOString().slice(0, 10);
const collectedAt = now.toISOString();

const accounts = JSON.parse(
  await fs.readFile(path.join(ROOT, "data/accounts.json"), "utf8")
).accounts;

async function collectX(account) {
  const token = process.env.X_BEARER_TOKEN;
  if (!token) {
    return {
      account_id: account.id, platform: account.platform,
      username: account.username, followers: null,
      status: "unavailable",
      detail: "GitHub Secret X_BEARER_TOKEN が未設定です。"
    };
  }

  const url = `https://api.x.com/2/users/by/username/${encodeURIComponent(account.username)}?user.fields=public_metrics`;
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` }
  });

  if (!response.ok) {
    const body = await response.text();
    return {
      account_id: account.id, platform: account.platform,
      username: account.username, followers: null,
      status: "failed",
      detail: `X API returned HTTP ${response.status}: ${body.slice(0, 300)}`
    };
  }

  const payload = await response.json();
  const followers = payload?.data?.public_metrics?.followers_count;
  if (!Number.isInteger(followers)) {
    return {
      account_id: account.id, platform: account.platform,
      username: account.username, followers: null,
      status: "failed",
      detail: "X API response did not contain public_metrics.followers_count."
    };
  }

  return {
    account_id: account.id, platform: account.platform,
    username: account.username, followers,
    status: "success", source: "x_api_v2", detail: null
  };
}

function unavailable(account, detail) {
  return {
    account_id: account.id, platform: account.platform,
    username: account.username, followers: null,
    status: "unavailable", detail
  };
}

const records = [];
for (const account of accounts) {
  if (account.platform === "x") {
    records.push(await collectX(account));
  } else if (account.platform === "instagram") {
    records.push(unavailable(
      account,
      "対象アカウントの種別とMeta API権限を確認できていないため、未取得です。"
    ));
  } else if (account.platform === "tiktok") {
    records.push(unavailable(
      account,
      "公式APIのfollower_countには user.info.stats 権限と対象ユーザー本人の認可が必要です。"
    ));
  }
}

const snapshot = { date, collected_at: collectedAt, records };
const historyDir = path.join(ROOT, "data", "history", date.slice(0, 4), date.slice(5, 7));
await fs.mkdir(historyDir, { recursive: true });
await fs.writeFile(path.join(historyDir, `${date}.json`), JSON.stringify(snapshot, null, 2) + "\n");
await fs.writeFile(path.join(ROOT, "data", "latest.json"), JSON.stringify(snapshot, null, 2) + "\n");

// GitHub Pages publishes only /docs, so mirror the public, non-secret JSON there.
const publicDataDir = path.join(ROOT, "docs", "data");
await fs.mkdir(publicDataDir, { recursive: true });
await fs.copyFile(path.join(ROOT, "data", "latest.json"), path.join(publicDataDir, "latest.json"));
await fs.copyFile(path.join(ROOT, "data", "accounts.json"), path.join(publicDataDir, "accounts.json"));

console.log(JSON.stringify(snapshot, null, 2));
