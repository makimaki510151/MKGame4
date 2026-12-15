import {
  DEFENSE_ADJUST,
  DEFENSE_CAP,
  HIT_ADJUST,
  HIT_COEFF,
  MIN_HIT_RATE,
} from "../config.js";
import { markName } from "../data/marks.js";
import { calcDamage, calcHitRate, resolveCrit } from "../formulas.js";
import { STAT_LABEL } from "../labels.js";

/** データ検査と実行の両方で使う、実装済みの効果。 */
export const EFFECT_OPS = [
  "damage",
  "heal",
  "shield",
  "buff",
  "debuff",
  "mark",
  "dot",
  "selfDamage",
  "ifMark",
  "ifConsumed",
  "dispel",
];

/**
 * 戦闘中のステータス。kind が "mod" のものだけ数値に影響する。
 * 印（kind: "mark"）はここでは無視する。印だけでは効かない。
 *
 * 加算は (基礎 + add の合計) × (1 + mul の合計)。
 * 素早さは最低1。それ以外で負になった値は0。
 */
export function effectiveStat(unit, stat) {
  const base = unit.base[stat] ?? 0;
  let add = 0;
  let mul = 0;
  for (const status of unit.statuses) {
    if (status.kind !== "mod" || status.stat !== stat) continue;
    if (status.mode === "add") add += status.value;
    else mul += status.value;
  }
  const value = (base + add) * (1 + mul);
  if (stat === "speed") return Math.max(1, value);
  return Math.max(0, value);
}

export function refPower(unit, ref) {
  if (!ref) return 0;
  if (ref === "damageTaken") return unit.damageTaken;
  if (ref === "maxHp") return unit.base.maxHp;
  if (ref === "hp") return unit.hp;
  return effectiveStat(unit, ref);
}

/**
 * シールドで受けた分と体力で受けた分の両方を、総ダメージに足す。
 * 体力を超えた余分は「受けていない」ので足さない。
 */
export function applyDamage(unit, amount) {
  const rolled = Math.max(0, Math.floor(amount + 1e-9));
  const hpBefore = unit.hp;
  const shieldBefore = unit.shield;
  let left = rolled;
  const absorbed = Math.min(Math.max(0, unit.shield), left);
  unit.shield -= absorbed;
  left -= absorbed;
  const hpLoss = Math.min(Math.max(0, unit.hp), left);
  unit.hp -= hpLoss;
  const taken = absorbed + hpLoss;
  unit.damageTaken += taken;
  return { rolled, absorbed, hpLoss, taken, killed: unit.hp <= 0, hpBefore, shieldBefore };
}

export function executeEffects(effects, ctx) {
  for (const effect of effects || []) {
    if (ctx.actor.hp <= 0 || ctx.foe.hp <= 0) return;
    runOne(effect, ctx);
  }
}

function runOne(effect, ctx) {
  switch (effect.op) {
    case "damage":
      performDamage(effect, ctx);
      break;
    case "heal":
      performHeal(effect, ctx);
      break;
    case "shield":
      performShield(effect, ctx);
      break;
    case "buff":
      performMod(effect, ctx, ctx.actor);
      break;
    case "debuff":
      performMod(effect, ctx, effect.target === "self" ? ctx.actor : ctx.foe);
      break;
    case "mark":
      performMark(effect, ctx);
      break;
    case "dot":
      performDot(effect, ctx);
      break;
    case "selfDamage":
      performSelfDamage(effect, ctx);
      break;
    case "ifMark":
      performIfMark(effect, ctx);
      break;
    case "ifConsumed":
      performIfConsumed(effect, ctx);
      break;
    case "dispel":
      performDispel(effect, ctx);
      break;
    default:
      push(ctx, "info", `未知の効果 ${effect.op} は実行されなかった。`);
  }
}

function performDamage(effect, ctx) {
  const hits = effect.hits || 1;
  for (let hit = 0; hit < hits; hit += 1) {
    if (ctx.foe.hp <= 0) return;
    const prefix = hits > 1 ? `${hit + 1}撃目。` : "";
    const accuracy = effectiveStat(ctx.actor, "accuracy") + (effect.hitBonus || 0);
    const evasion = effectiveStat(ctx.foe, "evasion");
    const rate = calcHitRate(accuracy, evasion);
    const hitRoll = ctx.rng.next() * 100;
    pushFormula(
      ctx,
      `命中率 ${fmt(rate)}% = max(${MIN_HIT_RATE}, 100 - (回避${fmt(evasion)} / (命中${fmt(accuracy)} + ${HIT_ADJUST})) × 100 × ${HIT_COEFF})。判定 ${fmt(hitRoll)}。`,
    );
    if (hitRoll >= rate) {
      push(ctx, "miss", missLine(ctx, prefix));
      continue;
    }
    let critRate = effectiveStat(ctx.actor, "critRate") + (effect.critRateBonus || 0);
    if (effect.guaranteedCrit) critRate = Math.max(100, critRate);
    const critDamage = effectiveStat(ctx.actor, "critDamage");
    const critRoll = ctx.rng.next() * 100;
    const crit = resolveCrit(critRate, critDamage, critRoll);
    const power = refPower(ctx.actor, effect.ref);
    let defense = effectiveStat(ctx.foe, "defense");
    if (effect.defenseIgnore) defense *= Math.max(0, 1 - effect.defenseIgnore);
    const result = calcDamage({
      attackPower: power,
      multiplier: effect.mult ?? 1,
      flat: effect.flat ?? 0,
      critFactor: crit.factor,
      defense,
    });
    const rec = applyDamage(ctx.foe, result.damage);
    push(ctx, crit.isCrit ? "crit" : "hit", hitLine(ctx, prefix, crit.isCrit, result.damage, rec));
    const ref = STAT_LABEL[effect.ref] || effect.ref || "値";
    pushFormula(
      ctx,
      `基本ダメージ ${fmt(result.base)} = (${ref}${fmt(power)} × ${effect.mult ?? 1}${effect.flat ? ` + ${effect.flat}` : ""}) × 会心${fmt(crit.factor)}。防御率 ${fmt(result.defenseRate * 100)}% = min(${DEFENSE_CAP * 100}%, ${fmt(defense)} / (${fmt(defense)} + ${DEFENSE_ADJUST}))。ダメージ = max(1, floor(基本 × (1 - 防御率))) = ${result.damage}。`,
    );
    if (rec.killed) {
      push(ctx, "down", `${ctx.foe.name}は倒れた。`);
      return;
    }
  }
}

function missLine(ctx, prefix) {
  if (ctx.skill.id === "_normal") return `${ctx.actor.name}が${ctx.foe.name}に攻撃。外れた。`;
  return `${prefix}${ctx.foe.name}への攻撃は外れた。`;
}

function hitLine(ctx, prefix, isCrit, damage, rec) {
  if (ctx.skill.id === "_normal") {
    const crit = isCrit ? "会心。" : "";
    return `${ctx.actor.name}が${ctx.foe.name}に攻撃。${crit}${damage}ダメージ。`;
  }
  const critText = isCrit ? "会心！" : "命中。";
  return `${prefix}${ctx.foe.name}へ${critText} ${damage}ダメージ（シールド${rec.absorbed}、体力${rec.hpLoss}）。体力 ${rec.hpBefore}→${ctx.foe.hp}。総ダメージ ${ctx.foe.damageTaken}。`;
}

function performHeal(effect, ctx) {
  const power = refPower(ctx.actor, effect.ref);
  const amount = Math.max(
    0,
    Math.floor(
      power * (effect.mult ?? 0) +
        (effect.flat || 0) +
        ctx.actor.base.maxHp * (effect.maxHpRate || 0) +
        1e-9,
    ),
  );
  const before = ctx.actor.hp;
  ctx.actor.hp = Math.min(ctx.actor.base.maxHp, ctx.actor.hp + amount);
  const gained = ctx.actor.hp - before;
  if (gained <= 0) push(ctx, "heal", "回復しようとしたが、これ以上は回復しなかった。");
  else push(ctx, "heal", `体力が ${gained} 回復した。体力 ${before}→${ctx.actor.hp}。`);
}

function performShield(effect, ctx) {
  const power = refPower(ctx.actor, effect.ref);
  const amount = Math.max(0, Math.floor(power * (effect.mult ?? 0) + (effect.flat || 0) + 1e-9));
  if (amount <= 0) {
    push(ctx, "shield", "シールドは増えなかった。");
    return;
  }
  ctx.actor.shield += amount;
  push(ctx, "shield", `シールド +${amount}（合計 ${ctx.actor.shield}）。次に自分が行動を始めるとき、0になる。`);
}

function performMod(effect, ctx, fallback) {
  const unit = effect.target === "self" ? ctx.actor : effect.target === "foe" ? ctx.foe : fallback;
  const name = effect.name || ctx.skill.name;
  const key = `${ctx.skill.id}|${name}|${effect.stat}|${effect.mode}`;
  const status = {
    kind: "mod",
    key,
    name,
    stat: effect.stat,
    mode: effect.mode,
    value: effect.value,
    remaining: effect.duration,
    fresh: true,
  };
  const index = unit.statuses.findIndex((item) => item.key === key);
  if (index >= 0) unit.statuses[index] = status;
  else unit.statuses.push(status);
  const targetName = unit === ctx.actor ? "自分" : unit.name;
  const tone = effect.value < 0 ? "debuff" : "buff";
  push(ctx, tone, `${targetName}の${formatMod(effect)}（${effect.duration}行動）。`);
}

function performMark(effect, ctx) {
  const name = effect.name || markName(effect.markId);
  const status = {
    kind: "mark",
    key: `mark|${effect.markId}`,
    markId: effect.markId,
    name,
    remaining: effect.duration,
    fresh: true,
  };
  const index = ctx.foe.statuses.findIndex((item) => item.kind === "mark" && item.markId === effect.markId);
  if (index >= 0) ctx.foe.statuses[index] = status;
  else ctx.foe.statuses.push(status);
  push(ctx, "mark", `印「${name}」を付けた（${effect.duration}行動）。印だけでは、ダメージもステータスも変わらない。`);
}

function performDot(effect, ctx) {
  const defense = effectiveStat(ctx.foe, "defense");
  const result = calcDamage({
    attackPower: refPower(ctx.actor, effect.ref),
    multiplier: effect.mult ?? 1,
    flat: effect.flat ?? 0,
    critFactor: 1,
    defense,
  });
  const name = effect.name || "持続ダメージ";
  const dot = {
    key: `${ctx.skill.id}|${name}`,
    name,
    amount: result.damage,
    remaining: effect.duration,
  };
  const index = ctx.foe.dots.findIndex((item) => item.key === dot.key);
  if (index >= 0) ctx.foe.dots[index] = dot;
  else ctx.foe.dots.push(dot);
  push(ctx, "dot", `${name}を付与した。相手の行動開始時に ${result.damage} ダメージ、${effect.duration} 回。`);
  pushFormula(
    ctx,
    `持続ダメージは付与時の防御で確定する。基本 ${fmt(result.base)}、防御率 ${fmt(result.defenseRate * 100)}%、1回 ${result.damage}。`,
  );
}

function performSelfDamage(effect, ctx) {
  const raw = ctx.actor.base.maxHp * (effect.maxHpRate || 0) + (effect.flat || 0);
  if (raw <= 0) return;
  const amount = Math.max(1, Math.floor(raw + 1e-9));
  const rec = applyDamage(ctx.actor, amount);
  push(
    ctx,
    "down",
    `反動で ${rec.rolled} ダメージ（シールド${rec.absorbed}、体力${rec.hpLoss}）。体力 ${rec.hpBefore}→${ctx.actor.hp}。総ダメージ ${ctx.actor.damageTaken}。`,
  );
  if (rec.killed) push(ctx, "down", `${ctx.actor.name}は反動で倒れた。`);
}

function performIfMark(effect, ctx) {
  const ids = effect.markIds || [];
  let found = null;
  for (const id of ids) {
    found = ctx.foe.statuses.find((status) => status.kind === "mark" && status.markId === id);
    if (found) break;
  }
  const names = ids.map((id) => markName(id)).join("・");
  if (!found) {
    push(ctx, "mark", `印（${names}）は付いていなかった。`);
    if (effect.else?.length) executeEffects(effect.else, ctx);
    return;
  }
  if (effect.consume) {
    ctx.foe.statuses = ctx.foe.statuses.filter((status) => status !== found);
    ctx.consumedMarks.push(found.markId);
    push(ctx, "mark", `印「${found.name}」を消費した。`);
  } else {
    push(ctx, "mark", `印「${found.name}」を参照した。印は残している。`);
  }
  if (effect.then?.length) executeEffects(effect.then, ctx);
}

function performIfConsumed(effect, ctx) {
  const ids = effect.markIds || (effect.markId ? [effect.markId] : []);
  const hit = ids.some((id) => ctx.consumedMarks.includes(id));
  if (hit) {
    if (effect.then?.length) executeEffects(effect.then, ctx);
  } else if (effect.else?.length) {
    executeEffects(effect.else, ctx);
  }
}

function performDispel(effect, ctx) {
  const unit = effect.target === "self" ? ctx.actor : ctx.foe;
  const count = effect.count || 1;
  if (effect.what === "dot") {
    const removed = unit.dots.splice(0, count);
    if (!removed.length) push(ctx, "info", "消せる持続ダメージはなかった。");
    for (const dot of removed) push(ctx, "debuff", `${unit.name}の${dot.name}を消した。`);
    return;
  }
  const match = (status) => {
    if (effect.what === "mark") return status.kind === "mark";
    if (effect.what === "buff") return status.kind === "mod" && status.value > 0;
    if (effect.what === "debuff") return status.kind === "mod" && status.value < 0;
    return false;
  };
  let left = count;
  const kept = [];
  let removed = 0;
  for (const status of unit.statuses) {
    if (left > 0 && match(status)) {
      left -= 1;
      removed += 1;
      push(ctx, "debuff", `${unit.name}の${status.name}を消した。`);
    } else {
      kept.push(status);
    }
  }
  unit.statuses = kept;
  if (!removed) push(ctx, "info", "消せる状態はなかった。");
}

export function clearShield(unit, log) {
  if (unit.shield > 0) {
    log.push({
      k: "shield",
      side: unit.side,
      text: `行動の開始。シールド${unit.shield}が0になった。`,
    });
  }
  unit.shield = 0;
}

export function tickDots(unit, log) {
  const keep = [];
  for (const dot of unit.dots) {
    const rec = applyDamage(unit, dot.amount);
    log.push({
      k: "dot",
      side: unit.side,
      text: `${dot.name}で ${rec.taken} ダメージ（シールド${rec.absorbed}、体力${rec.hpLoss}）。体力 ${rec.hpBefore}→${unit.hp}。総ダメージ ${unit.damageTaken}。`,
    });
    if (unit.hp <= 0) {
      log.push({ k: "down", side: unit.side, text: `${unit.name}は${dot.name}で倒れた。` });
      unit.dots = [];
      return;
    }
    dot.remaining -= 1;
    if (dot.remaining > 0) {
      log.push({ k: "dot", side: unit.side, text: `${dot.name}の残り ${dot.remaining} 回。` });
      keep.push(dot);
    } else {
      log.push({ k: "dot", side: unit.side, text: `${dot.name}が切れた。` });
    }
  }
  unit.dots = keep;
}

/** 付与した行動では減らない。その後、自分の行動の終わりに1ずつ減る。 */
export function tickStatuses(unit, log) {
  const next = [];
  for (const status of unit.statuses) {
    if (status.fresh) {
      status.fresh = false;
      next.push(status);
      continue;
    }
    status.remaining -= 1;
    if (status.remaining <= 0) {
      const label = status.kind === "mark" ? `印「${status.name}」` : status.name;
      log.push({ k: "info", side: unit.side, text: `${label}が切れた。` });
    } else {
      next.push(status);
    }
  }
  unit.statuses = next;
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

function push(ctx, kind, text) {
  ctx.log.push({ k: kind, side: ctx.actor.side, text });
}

function pushFormula(ctx, text) {
  ctx.log.push({ k: "formula", side: ctx.actor.side, text });
}

function fmt(value) {
  if (!Number.isFinite(value)) return "0";
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}
