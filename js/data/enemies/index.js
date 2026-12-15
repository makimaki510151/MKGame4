/**
 * 敵の集合場所。
 *
 * 新しいダンジョンの敵ファイルを作ったら、import を足して all に展開する。
 * ファイルを置いただけでは読み込まれない。
 *
 * 1つの難易度に複数体を書く。挑戦のたびに、その難易度の中から1体が選ばれる。
 */
import { BOSS_CHANCE } from "../../config.js";
import { caveEnemies } from "./dungeon-01.js";
import { shrineEnemies } from "./dungeon-02.js";
import { swampEnemies } from "./dungeon-03.js";
import { mineEnemies } from "./dungeon-04.js";
import { towerEnemies } from "./dungeon-05.js";
import { bossEnemies } from "./bosses.js";

export const enemies = [
  ...caveEnemies,
  ...shrineEnemies,
  ...swampEnemies,
  ...mineEnemies,
  ...towerEnemies,
  ...bossEnemies,
];

export function enemiesAt(dungeonId, difficulty) {
  return enemies.filter((enemy) => enemy.dungeonId === dungeonId && enemy.difficulty === difficulty);
}

/**
 * その難易度の出現候補から1体。
 * まず BOSS_CHANCE% で強い敵。外れれば通常の敵から1体。候補が空なら null。
 */
export function pickEnemy(dungeonId, difficulty, rng) {
  const pool = enemiesAt(dungeonId, difficulty);
  const bosses = pool.filter((enemy) => enemy.boss);
  const normals = pool.filter((enemy) => !enemy.boss);
  if (bosses.length && rng.chance(BOSS_CHANCE)) {
    return bosses[rng.int(0, bosses.length - 1)];
  }
  const roster = normals.length ? normals : bosses;
  if (!roster.length) return null;
  return roster[rng.int(0, roster.length - 1)];
}
