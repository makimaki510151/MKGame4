import { GROWTH_STATS } from "../labels.js";

/**
 * レベルアップの成長。
 *
 * ルール:
 * - 1レベルにつき、下の7種から「重複なしで3種」が上がる。
 * - 上がる量は GROWTH（規定値）。
 * - 体力の規定値は、攻撃・防御・魔力の規定値の3倍。
 * - 素早さと回避は、行動回数と命中計算が暴れすぎないよう規定値を小さくしてある。
 * - 会心率と会心倍率はレベルでは上がらない。スキルで上げる。
 *
 * どの3種が上がるかは GROWTH_CYCLE の順で決まる（乱数ではない）。
 * レベル1→2 が先頭の行、2→3 が次の行、7回で一巡する。
 * 1巡すると各ステータスがちょうど3回ずつ上がる。
 *
 * 追記・変更:
 * - 規定値を変えるときは GROWTH の数値だけを変える。体力は攻撃の3倍を保つ。
 * - 並びを変えるときは、各行3つ・行内で同じステータスを繰り返さない。
 * - 対象ステータスを増やす場合は labels.js の GROWTH_STATS と、
 *   戦闘側のステータス計算も一緒に直す。
 */

export const GROWTH_UNIT = 2;

export const GROWTH = {
  maxHp: GROWTH_UNIT * 3,
  attack: GROWTH_UNIT,
  defense: GROWTH_UNIT,
  magic: GROWTH_UNIT,
  speed: 1,
  accuracy: GROWTH_UNIT,
  evasion: 1,
};

export const GROWTH_CYCLE = [
  ["maxHp", "attack", "defense"],
  ["magic", "speed", "accuracy"],
  ["evasion", "maxHp", "attack"],
  ["defense", "magic", "speed"],
  ["accuracy", "evasion", "maxHp"],
  ["attack", "defense", "magic"],
  ["speed", "accuracy", "evasion"],
];

export function gainsForLevelUp(levelUpIndex) {
  const row = GROWTH_CYCLE[levelUpIndex % GROWTH_CYCLE.length];
  return row.map((stat) => ({ stat, amount: GROWTH[stat] }));
}

/** levelUps 回ぶんの成長を stats に直接足す。index は 0 から。 */
export function applyGrowth(stats, levelUps) {
  for (let i = 0; i < levelUps; i += 1) {
    for (const gain of gainsForLevelUp(i)) {
      stats[gain.stat] += gain.amount;
    }
  }
  return stats;
}

export function emptyGrowth() {
  const stats = {};
  for (const stat of GROWTH_STATS) stats[stat] = 0;
  return stats;
}

/** レベルアップ n 回分の増加量だけを返す。転生ボーナスの説明に使う。 */
export function growthTotals(levelUps) {
  return applyGrowth(emptyGrowth(), levelUps);
}
