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
    boss: Boolean(def.boss),
    stats: { ...DEFAULTS, ...def.stats },
    skills: def.skills || [],
  };
}

/** 同じ難易度の通常敵より厚い、強い敵向けの倍率。 */
export function bossStats(stats) {
  const rate = {
    maxHp: 1.5,
    attack: 1.25,
    defense: 1.2,
    magic: 1.25,
    speed: 1,
    accuracy: 1.04,
    evasion: 1,
    critRate: 1.2,
    critDamage: 1.04,
  };
  const next = {};
  for (const [key, value] of Object.entries(stats)) {
    next[key] = Math.max(0, Math.round(value * (rate[key] ?? 1)));
  }
  return next;
}

/** 基準ステータスに差分を足す。負の値も書ける。0未満にはしない。 */
export function shiftStats(stats, delta = {}) {
  const next = { ...stats };
  for (const [key, amount] of Object.entries(delta)) {
    next[key] = Math.max(0, Math.round((stats[key] ?? 0) + amount));
  }
  return next;
}
