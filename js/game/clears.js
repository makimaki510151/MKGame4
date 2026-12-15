import { DIFFICULTY_COUNT } from "../config.js";
import { dungeons } from "../data/dungeons.js";

/** そのダンジョンの難易度を、すべて一度は勝利しているか。 */
export function isFullyCleared(save, dungeonId) {
  const flags = save.clears?.[dungeonId] || {};
  for (let difficulty = 1; difficulty <= DIFFICULTY_COUNT; difficulty += 1) {
    if (!flags[difficulty]) return false;
  }
  return true;
}

export function isDifficultyCleared(save, dungeonId, difficulty) {
  return Boolean(save.clears?.[dungeonId]?.[difficulty]);
}

/** ダンジョンが開いていて、直前の難易度の強い敵を倒している。難易度1はダンジョンが開けば戦える。 */
export function isDifficultyOpen(save, dungeonId, difficulty) {
  if (!isDungeonUnlocked(save, dungeonId)) return false;
  if (difficulty <= 1) return true;
  return isDifficultyCleared(save, dungeonId, difficulty - 1);
}

/** 配列の先頭から順に開く。直前のダンジョンを完全踏破すると次が開く。 */
export function isDungeonUnlocked(save, dungeonId) {
  const index = dungeons.findIndex((dungeon) => dungeon.id === dungeonId);
  if (index < 0) return false;
  if (index === 0) return true;
  return isFullyCleared(save, dungeons[index - 1].id);
}

export function clearedCount(save, dungeonId) {
  const flags = save.clears?.[dungeonId] || {};
  let count = 0;
  for (let difficulty = 1; difficulty <= DIFFICULTY_COUNT; difficulty += 1) {
    if (flags[difficulty]) count += 1;
  }
  return count;
}
