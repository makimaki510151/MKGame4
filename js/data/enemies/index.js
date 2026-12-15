/**
 * 敵の集合場所。
 *
 * 新しいダンジョンの敵ファイルを作ったら、import を足して all に展開する。
 * ファイルを置いただけでは読み込まれない。
 *
 * 1つの難易度に複数体を書く。挑戦のたびに、その難易度の中から1体が選ばれる。
 */
import { caveEnemies } from "./dungeon-01.js";
import { shrineEnemies } from "./dungeon-02.js";
import { swampEnemies } from "./dungeon-03.js";
import { mineEnemies } from "./dungeon-04.js";
import { towerEnemies } from "./dungeon-05.js";

export const enemies = [
  ...caveEnemies,
  ...shrineEnemies,
  ...swampEnemies,
  ...mineEnemies,
  ...towerEnemies,
];

export function enemiesAt(dungeonId, difficulty) {
  return enemies.filter((enemy) => enemy.dungeonId === dungeonId && enemy.difficulty === difficulty);
}

/** その難易度の出現候補から1体。候補が空なら null。 */
export function pickEnemy(dungeonId, difficulty, rng) {
  const pool = enemiesAt(dungeonId, difficulty);
  if (!pool.length) return null;
  return pool[rng.int(0, pool.length - 1)];
}
