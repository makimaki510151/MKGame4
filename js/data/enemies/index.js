/**
 * 敵の集合場所。
 *
 * 新しいダンジョンの敵ファイルを作ったら、import を足して allEnemies に展開する。
 * ファイルを置いただけでは読み込まれない。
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

export function getEnemy(dungeonId, difficulty) {
  return enemies.find((enemy) => enemy.dungeonId === dungeonId && enemy.difficulty === difficulty) || null;
}
