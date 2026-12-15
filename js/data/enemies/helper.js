/**
 * 敵定義の共通形。
 *
 * 同じダンジョン・同じ難易度に、何体でも置ける。
 * 戦闘はその中から1体を乱数で選ぶ。1戦に出るのは1体。
 *
 * stats に書かなかった会心は、ここで初期値を埋める。
 * スキルはプレイヤーと同じ効果 op を使える。マイルストーンは敵にはない。
 * trigger.type はいま "every_attacks" のみ。n は「その敵の通常攻撃何回ごと」か。
 *
 * id は dungeonId + 難易度 + key。key はダンジョン内で一意にする。
 */

const DEFAULTS = {
  magic: 0,
  critRate: 5,
  critDamage: 150,
};

export function defineEnemy(def) {
  return {
    id: `${def.dungeonId}-d${def.difficulty}-${def.key}`,
    dungeonId: def.dungeonId,
    difficulty: def.difficulty,
    key: def.key,
    name: def.name,
    flavor: def.flavor || "",
    stats: { ...DEFAULTS, ...def.stats },
    skills: def.skills || [],
  };
}

/** 基準ステータスに差分を足す。負の値も書ける。0未満にはしない。 */
export function shiftStats(stats, delta = {}) {
  const next = { ...stats };
  for (const [key, amount] of Object.entries(delta)) {
    next[key] = Math.max(0, Math.round((stats[key] ?? 0) + amount));
  }
  return next;
}
