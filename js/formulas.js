import {
  DEFENSE_ADJUST,
  DEFENSE_CAP,
  HIT_ADJUST,
  HIT_COEFF,
  MIN_DAMAGE,
  MIN_HIT_RATE,
} from "./config.js";

/**
 * 防御率 = min(最大カット率, 防御力 / (防御力 + 調整値))
 * 防御力は 0 未満にしない。
 */
export function calcDefenseRate(defense) {
  const safe = Math.max(0, defense);
  const raw = safe / (safe + DEFENSE_ADJUST);
  return Math.min(DEFENSE_CAP, raw);
}

/**
 * ダメージ = max(最低ダメージ, floor(基本ダメージ * (1 - 防御率)))
 * 基本ダメージには、すでにスキル倍率と会心倍率が入っていること。
 * 会心は防御計算の前に掛ける。
 */
export function calcFinalDamage(baseDamage, defenseRate) {
  const safeBase = Math.max(0, baseDamage);
  const raw = safeBase * (1 - defenseRate);
  return Math.max(MIN_DAMAGE, Math.floor(raw + 1e-9));
}

/**
 * 基本ダメージから最終ダメージまでをまとめて返す。
 * base = (参照値 × 倍率 + 固定値) × 会心係数
 */
export function calcDamage({
  attackPower,
  multiplier = 1,
  flat = 0,
  critFactor = 1,
  defense,
}) {
  const defenseRate = calcDefenseRate(defense);
  const preCrit = Math.max(0, attackPower * multiplier + flat);
  const base = preCrit * critFactor;
  const damage = calcFinalDamage(base, defenseRate);
  return { preCrit, base, defenseRate, damage };
}

/**
 * 減少率 = (回避 / (命中 + 調整値)) × 100 × 影響係数
 * 命中率 = max(最低命中率, 100 - 減少率)
 */
export function calcHitRate(accuracy, evasion) {
  const acc = Math.max(0, accuracy);
  const eva = Math.max(0, evasion);
  const reduction = (eva / (acc + HIT_ADJUST)) * 100 * HIT_COEFF;
  return Math.max(MIN_HIT_RATE, 100 - reduction);
}

/**
 * 会心率が 100% を超えた分は、会心倍率（百分率）へそのまま加算する。
 * rollPercent は 0 以上 100 未満を想定。roll < 最終会心率 で会心。
 */
export function resolveCrit(critRate, critDamagePercent, rollPercent) {
  let rate = Math.max(0, critRate);
  let multPercent = Math.max(0, critDamagePercent);
  if (rate > 100) {
    multPercent += rate - 100;
    rate = 100;
  }
  const isCrit = rollPercent < rate;
  const factor = isCrit ? multPercent / 100 : 1;
  return { isCrit, rate, multPercent, factor };
}
