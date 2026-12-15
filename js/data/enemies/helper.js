/**
 * 敵定義の共通形。
 *
 * stats に書かなかった会心は、ここで初期値を埋める。
 * スキルはプレイヤーと同じ効果 op を使える。マイルストーンは敵にはない。
 * trigger.type はいま "every_attacks" のみ。n は「その敵の通常攻撃何回ごと」か。
 */

const DEFAULTS = {
  magic: 0,
  critRate: 5,
  critDamage: 150,
};

export function defineEnemy(def) {
  return {
    id: `${def.dungeonId}-${def.difficulty}`,
    dungeonId: def.dungeonId,
    difficulty: def.difficulty,
    name: def.name,
    flavor: def.flavor || "",
    stats: { ...DEFAULTS, ...def.stats },
    skills: def.skills || [],
  };
}
