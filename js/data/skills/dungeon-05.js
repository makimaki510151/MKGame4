/**
 * 虚ろの塔で落ちるスキル。いま手に入る中では、ここの倍率が大きい。
 * 書き方は dungeon-01.js と同じ。dungeonId は "tower"。
 * 終焉詠唱はもっとも間隔が長く、自分へのデメリットも大きい。
 * 星の収奪は、看破・裂傷・沼・焼印・虚のどれでも食べる。
 */
export const towerSkills = [
  {
    id: "tower_void",
    name: "虚ろの印",
    dungeonId: "tower",
    difficulty: 1,
    type: "mark",
    trigger: { type: "every_attacks", n: 3 },
    summary: "小さな魔力打撃と、印「虚」。印だけでは何も起きない。星の収奪と痛みの終曲が参照する。",
    effects: [
      { op: "damage", ref: "magic", mult: 0.45 },
      { op: "mark", markId: "void", name: "虚", duration: 5 },
    ],
    milestones: [
      {
        drops: 10,
        summary: "打撃が少し増える。",
        effects: [{ op: "damage", ref: "magic", mult: 0.3 }],
      },
      {
        drops: 100,
        summary: "相手の魔力を下げ、魔法寄りの敵を弱らせる。印は消さない。",
        effects: [{ op: "debuff", stat: "magic", mode: "mul", value: -0.12, duration: 3, name: "虚ろな魔力" }],
      },
      {
        drops: 1000,
        summary: "虚が付いているとき、自分の魔力も上がる。印は残る。",
        effects: [
          {
            op: "ifMark",
            markIds: ["void"],
            consume: false,
            then: [{ op: "buff", stat: "magic", mode: "mul", value: 0.2, duration: 3, name: "虚の同化" }],
          },
        ],
      },
    ],
  },
  {
    id: "tower_steal",
    name: "星の収奪",
    dungeonId: "tower",
    difficulty: 2,
    type: "special",
    trigger: { type: "every_attacks", n: 4 },
    summary: "看破、裂傷、沼、焼印、虚のどれか1つを消費し、大きい魔力打撃にする。印が一つもなければ弱い。並びの若い印から食べる。",
    effects: [
      {
        op: "ifMark",
        markIds: ["void", "burn", "swamp", "lacer", "kanpa"],
        consume: true,
        then: [{ op: "damage", ref: "magic", mult: 2.8 }],
        else: [{ op: "damage", ref: "magic", mult: 0.65 }],
      },
    ],
    milestones: [
      {
        drops: 10,
        summary: "印を消費できたとき、追い打ちが乗る。",
        effects: [
          {
            op: "ifConsumed",
            markIds: ["void", "burn", "swamp", "lacer", "kanpa"],
            then: [{ op: "damage", ref: "magic", mult: 0.45 }],
          },
        ],
      },
      {
        drops: 100,
        summary: "消費できたとき、さらにもう一撃。",
        effects: [
          {
            op: "ifConsumed",
            markIds: ["void", "burn", "swamp", "lacer", "kanpa"],
            then: [{ op: "damage", ref: "magic", mult: 0.6 }],
          },
        ],
      },
      {
        drops: 1000,
        summary: "食い終わると素早さが上がり、魔力の追い打ちもある。",
        effects: [
          {
            op: "ifConsumed",
            markIds: ["void", "burn", "swamp", "lacer", "kanpa"],
            then: [
              { op: "buff", stat: "speed", mode: "mul", value: 0.2, duration: 2, name: "星の残滓" },
              { op: "damage", ref: "magic", mult: 0.8 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "tower_clock",
    name: "塔の時計",
    dungeonId: "tower",
    difficulty: 3,
    type: "special",
    trigger: { type: "every_attacks", n: 6 },
    summary: "素早さを大きく上げる代わり、同じあいだ防御が下がる。行動は増えるが、一発が重い。",
    effects: [
      { op: "buff", stat: "speed", mode: "mul", value: 0.5, duration: 3, name: "塔の時計" },
      { op: "debuff", target: "self", stat: "defense", mode: "mul", value: -0.22, duration: 3, name: "剥き出しの刻" },
    ],
    milestones: [
      {
        drops: 10,
        summary: "時計の針がさらに速くなる。防御の穴はそのまま。",
        effects: [{ op: "buff", stat: "speed", mode: "mul", value: 0.1, duration: 3, name: "秒の先端" }],
      },
      {
        drops: 100,
        summary: "速い代わりに、回避で穴の一部を塞ぐ。",
        effects: [{ op: "buff", stat: "evasion", mode: "add", value: 8, duration: 3, name: "針の残像" }],
      },
      {
        drops: 1000,
        summary: "時刻が合うと、魔力の一撃が走る。",
        effects: [{ op: "damage", ref: "magic", mult: 1.4 }],
      },
    ],
  },
  {
    id: "tower_end",
    name: "終焉詠唱",
    dungeonId: "tower",
    difficulty: 4,
    type: "attack",
    trigger: { type: "every_attacks", n: 10 },
    summary: "もっとも長い間隔の、もっとも大きい魔力打撃。最大体力を大きく削り、2行動のあいだ命中が落ちる。",
    effects: [
      { op: "damage", ref: "magic", mult: 4.2 },
      { op: "selfDamage", maxHpRate: 0.12 },
      { op: "debuff", target: "self", stat: "accuracy", mode: "add", value: -15, duration: 2, name: "詠唱の反動" },
    ],
    milestones: [
      {
        drops: 10,
        summary: "本詠唱の前に、熱が少し乗る。",
        effects: [{ op: "damage", ref: "magic", mult: 0.6 }],
      },
      {
        drops: 100,
        summary: "詠唱が相手の防御をほころばせる。",
        effects: [{ op: "debuff", stat: "defense", mode: "mul", value: -0.15, duration: 3, name: "終焉のほころび" }],
      },
      {
        drops: 1000,
        summary: "必ず会心する追撃が加わる。自分の傷も少し増える。",
        effects: [
          { op: "damage", ref: "magic", mult: 1.5, guaranteedCrit: true },
          { op: "selfDamage", maxHpRate: 0.04 },
        ],
      },
    ],
  },
  {
    id: "tower_finale",
    name: "痛みの終曲",
    dungeonId: "tower",
    difficulty: 5,
    type: "special",
    trigger: { type: "every_attacks", n: 5 },
    summary: "受けた総ダメージと攻撃力で殴る。この発動で印「虚」を消費できていれば、魔力の追撃も乗る。虚を付ける技を、この技より上の枠に置く。",
    effects: [
      { op: "damage", ref: "damageTaken", mult: 0.42 },
      { op: "damage", ref: "attack", mult: 0.55 },
      {
        op: "ifMark",
        markIds: ["void"],
        consume: true,
        then: [{ op: "damage", ref: "magic", mult: 1.5 }],
      },
    ],
    milestones: [
      {
        drops: 10,
        summary: "総ダメージ参照が少し増える。",
        effects: [{ op: "damage", ref: "damageTaken", mult: 0.12 }],
      },
      {
        drops: 100,
        summary: "虚を消費できたとき、魔力の追撃がさらに乗る。",
        effects: [
          { op: "ifConsumed", markIds: ["void"], then: [{ op: "damage", ref: "magic", mult: 0.8 }] },
        ],
      },
      {
        drops: 1000,
        summary: "攻撃力の追撃と、受けた痛みの一部を盾に変える。",
        effects: [
          { op: "damage", ref: "attack", mult: 0.8 },
          { op: "shield", ref: "damageTaken", mult: 0.15 },
        ],
      },
    ],
  },
];
