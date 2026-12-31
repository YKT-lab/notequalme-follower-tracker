const labels = { x: "X", instagram: "Instagram", tiktok: "TikTok" };
const statusLabels = {
  success: "取得成功",
  unavailable: "取得不可",
  failed: "取得失敗",
  pending: "未設定"
};
const number = value => Number.isInteger(value) ? value.toLocaleString("ja-JP") : "—";

async function load() {
  const [latest, accountsData] = await Promise.all([
    fetch("../data/latest.json").then(r => r.json()),
    fetch("../data/accounts.json").then(r => r.json())
  ]);
  const records = latest.records || [];
  const byId = new Map(records.map(r => [r.account_id, r]));
  document.getElementById("collected-date").textContent = latest.date || "未取得";
  document.getElementById("success-count").textContent =
    `${records.filter(r => r.status === "success").length} / 3`;
  document.getElementById("updated-at").textContent = latest.collected_at
    ? new Date(latest.collected_at).toLocaleString("ja-JP")
    : "まだ取得実績がありません";

  document.getElementById("accounts").innerHTML = accountsData.accounts.map(account => {
    const record = byId.get(account.id) || {};
    const success = record.status === "success";
    return `<article class="account">
      <div class="account-top"><span class="platform">${labels[account.platform]}</span><span class="status">${statusLabels[record.status] || "未取得"}</span></div>
      <div class="count ${success ? "" : "na"}">${success ? number(record.followers) : "データなし"}</div>
      <div class="delta">${record.detail || (success ? "APIから取得" : "まだ取得できていません")}</div>
      <a href="${account.url}" target="_blank" rel="noreferrer">@${account.username} を開く ↗</a>
    </article>`;
  }).join("");

  const history = document.getElementById("history");
  const successful = records.filter(r => r.status === "success");
  if (!latest.date || !successful.length) {
    history.className = "history empty";
    history.textContent = "取得成功した履歴はまだありません。";
    return;
  }
  history.className = "history";
  history.innerHTML = `<div class="history-row history-head"><span>日付</span><span>X</span><span>Instagram</span><span>TikTok</span></div>
    <div class="history-row"><span>${latest.date}</span>${["x","instagram","tiktok"].map(p => {
      const r = records.find(x => x.platform === p && x.status === "success");
      return `<span>${r ? number(r.followers) : "—"}</span>`;
    }).join("")}</div>`;
}
load().catch(error => {
  document.getElementById("updated-at").textContent = "データを読み込めませんでした";
  console.error(error);
});
