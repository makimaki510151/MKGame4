import { MAX_LEVEL, REBIRTH_LEVELS, XP_PER_LEVEL } from "./config.js";
import { GROWTH_STATS } from "./labels.js";
import { applyGrowth, gainsForLevelUp, growthTotals } from "./data/growth.js";

/**
 * レベル1の基礎ステータス。転生しても、いったんここへ戻る。
 * 転生ボーナスは別で加算する（progress.deriveBaseStats）。
 *
 * 追記: 新しい基礎ステータスを増やす場合は、GROWTH_STATS と戦闘計算も足す。
 * 会心は成長表に入れていないので、ここだけが初期値になる。
 */
export const BASE_STATS = {
  maxHp: 100,
  attack: 12,
  defense: 8,
  magic: 12,
  speed: 10,
  accuracy: 100,
  evasion: 8,
  critRate: 5,
  critDamage: 150,
};

/**
 * 戦闘に出す基礎ステータス。
 * レベル1の値 + (現在レベル-1) 回の成長 + 転生回数×10レベル分の成長。
 * 転生ボーナスの10レベルは、レベル1から10回上がったときと同じ並び。
 */
export function deriveBaseStats(level, rebirths) {
  const stats = { ...BASE_STATS };
  applyGrowth(stats, Math.max(0, level - 1));
  applyGrowth(stats, Math.max(0, rebirths) * REBIRTH_LEVELS);
  return stats;
}

/** 次にレベルが上がったとき、どのステータスがどれだけ上がるか。 */
export function nextLevelGains(level) {
  if (level >= MAX_LEVEL) return [];
  return gainsForLevelUp(level - 1);
}

/** 転生回数ぶん、すでに乗っているボーナス。 */
export function rebirthBonus(rebirths) {
  return growthTotals(Math.max(0, rebirths) * REBIRTH_LEVELS);
}

/** いま転生したときに「追加で」乗る分（10レベル分）。 */
export function nextRebirthBonus() {
  return growthTotals(REBIRTH_LEVELS);
}

/**
 * 経験値を足してレベルアップさせる。
 * レベル100では経験値を受け取らない。
 * 戻り値は画面と戦闘結果に出す出来事の配列。
 */
export function grantXp(save, amount) {
  const events = [];
  if (save.level >= MAX_LEVEL) {
    events.push({ type: "capped", amount });
    return events;
  }
  save.xp += amount;
  while (save.xp >= XP_PER_LEVEL && save.level < MAX_LEVEL) {
    save.xp -= XP_PER_LEVEL;
    const gains = gainsForLevelUp(save.level - 1);
    save.level += 1;
    events.push({ type: "levelup", level: save.level, gains });
  }
  if (save.level >= MAX_LEVEL) {
    save.xp = 0;
    events.push({ type: "reachedCap" });
  }
  return events;
}

export function canRebirth(save) {
  return save.level >= MAX_LEVEL;
}

/** レベルを1に戻し、転生回数を1増やす。ステータスは deriveBaseStats が組み立て直す。 */
export function rebirth(save) {
  if (!canRebirth(save)) return false;
  save.rebirths += 1;
  save.level = 1;
  save.xp = 0;
  return true;
}

export function statKeysForDisplay() {
  return [...GROWTH_STATS, "critRate", "critDamage"];
}
