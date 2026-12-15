import { STAT_LABEL } from "../labels.js";

export function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[ch]));
}

export function formatGains(gains) {
  return (gains || []).map((gain) => `${STAT_LABEL[gain.stat] || gain.stat}+${gain.amount}`).join("、");
}

export function formatBonus(bonus) {
  return Object.entries(bonus)
    .filter(([, amount]) => amount > 0)
    .map(([stat, amount]) => `${STAT_LABEL[stat]}+${amount}`)
    .join("、");
}

export function formatWhen(at) {
  const date = new Date(at);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getMonth() + 1}/${date.getDate()} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function pct(rate) {
  return `${rate}%`;
}
