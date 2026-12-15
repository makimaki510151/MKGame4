import { MARKS, markName } from "./data/marks.js";
import { REF_LABEL, SKILL_TYPE_LABEL, STAT_LABEL } from "./labels.js";

/** 図鑑とダンジョン画面用。効果オブジェクトを日本語の文にする。 */

export function triggerLabel(trigger) {
  if (trigger?.type === "every_attacks") return `通常攻撃${trigger.n}回ごと`;
  return "自動";
}

export function typeLabel(type) {
  return SKILL_TYPE_LABEL[type] || "特殊";
}

export function describeEffect(effect) {
  switch (effect.op) {
    case "damage":
      return describeDamage(effect);
    case "heal":
      return `自分を回復する。${describeAmount(effect)}。`;
    case "shield":
      return `自分にシールドを足す。${describeAmount(effect)}。自分の次の行動開始時にシールドは0になる。`;
    case "buff":
      return `${who(effect, "自分")}の${formatMod(effect)}（${effect.duration}行動）。`;
    case "debuff":
      return `${who(effect, "相手")}の${formatMod(effect)}（${effect.duration}行動）。`;
    case "mark":
      return `印「${effect.name || markName(effect.markId)}」を付ける（${effect.duration}行動）。この印だけでは効果がない。`;
    case "dot":
      return `${effect.name}を付与する。付与時に防御を通したダメージが、相手の行動開始時に${effect.duration}回発生する。${describeAmount(effect)}。`;
    case "selfDamage":
      return `自分も傷つく。${effect.maxHpRate ? `最大体力の${Math.round(effect.maxHpRate * 100)}%。` : ""}${effect.flat ? `固定${effect.flat}。` : ""}受けた分は総ダメージに入る。`;
    case "ifMark":
      return describeIfMark(effect);
    case "ifConsumed":
      return `この発動で印（${(effect.markIds || []).map(markName).join("・")}）を消費できていれば、追加で${inline(effect.then)}`;
    case "dispel":
      return `${effect.target === "self" ? "自分" : "相手"}の${dispelLabel(effect.what)}を${effect.count || 1}つ消す。`;
    default:
      return "";
  }
}

export function describeEffects(effects) {
  return (effects || []).map(describeEffect).filter(Boolean);
}

function describeDamage(effect) {
  const extra = [];
  if (effect.hits > 1) extra.push(`${effect.hits}回ヒット`);
  if (effect.defenseIgnore) extra.push(`防御${Math.round(effect.defenseIgnore * 100)}%無視`);
  if (effect.hitBonus) extra.push(`命中+${effect.hitBonus}`);
  if (effect.critRateBonus) extra.push(`会心率+${effect.critRateBonus}%`);
  if (effect.guaranteedCrit) extra.push("必ず会心");
  const tail = extra.length ? `（${extra.join("、")}）` : "";
  return `${describeAmount(effect)}のダメージ${tail}。会心は防御計算の前に掛かる。`;
}

function describeAmount(effect) {
  const parts = [];
  if (effect.ref) {
    const ref = REF_LABEL[effect.ref] || effect.ref;
    parts.push(`${ref}×${effect.mult ?? 1}`);
  }
  if (effect.flat) parts.push(`固定${effect.flat}`);
  if (effect.maxHpRate) parts.push(`最大体力×${effect.maxHpRate}`);
  return parts.join(" + ") || "効果";
}

function describeIfMark(effect) {
  const names = (effect.markIds || []).map((id) => MARKS[id] || id).join("・");
  const how = effect.consume ? "消費して" : "消費せず";
  let text = `印（${names}）があるとき、それを${how}追加効果。`;
  if (effect.then?.length) text += ` あるとき: ${inline(effect.then)}`;
  if (effect.else?.length) text += ` ないとき: ${inline(effect.else)}`;
  if (!effect.then?.length && !effect.else?.length) text += " 印だけでは何も起きない。";
  return text;
}

function inline(effects) {
  return describeEffects(effects).join(" ");
}

function formatMod(effect) {
  const label = STAT_LABEL[effect.stat] || effect.stat;
  if (effect.mode === "mul") {
    const pct = Math.round(effect.value * 100);
    return `${label}${pct >= 0 ? "+" : ""}${pct}%`;
  }
  const unit = effect.stat === "critRate" || effect.stat === "critDamage" ? "%" : "";
  const sign = effect.value >= 0 ? "+" : "";
  return `${label}${sign}${effect.value}${unit}`;
}

function who(effect, fallback) {
  if (effect.target === "self") return "自分";
  if (effect.target === "foe") return "相手";
  return fallback;
}

function dispelLabel(what) {
  if (what === "buff") return "有利な状態";
  if (what === "debuff") return "不利な状態";
  if (what === "mark") return "印";
  if (what === "dot") return "持続ダメージ";
  return "状態";
}
