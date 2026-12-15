/**
 * 赤熱坑道で落ちるスキル。
 * 書き方は dungeon-01.js と同じ。dungeonId は "mine"。
 * 過負荷は間隔が長く、自分の魔力を一時的に下げる。
 */
export const mineSkills = [
  {
    id: "mine_ray",
    name: "灼線",
    dungeonId: "mine",
    difficulty: 1,
    type: "attack",
    trigger: { type: "every_attacks", n: 3 },
    summary: "短い間隔の魔力打撃。洞窟の魔弾より熱い。",
    effects: [{ op: "damage", ref: "magic", mult: 1.8 }],
    milestones: [
      {
        drops: 10,
        summary: "線が太くなる。",
        effects: [{ op: "damage", ref: "magic", mult: 0.4 }],
      },
      {
        drops: 100,
        summary: "焼かれた相手の防御が落ちる。",
        effects: [{ op: "debuff", stat: "defense", mode: "mul", value: -0.1, duration: 2, name: "焼けた装甲" }],
      },
      {
        drops: 1000,
        summary: "もう一本、灼線が走る。",
        effects: [{ op: "damage", ref: "magic", mult: 1.2 }],
      },
    ],
  },
  {
    id: "mine_armor",
    name: "痛みの鎧",
    dungeonId: "mine",
    difficulty: 2,
    type: "shield",
    trigger: { type: "every_attacks", n: 5 },
    summary: "受けた総ダメージが多いほど厚い盾になる。長く痛い戦闘で輝く。戦闘が終わると総ダメージは0に戻る。",
    effects: [
      { op: "shield", ref: "damageTaken", mult: 0.35 },
      { op: "shield", ref: "magic", mult: 0.35 },
    ],
    milestones: [
      {
        drops: 10,
        summary: "魔力で足される分が厚い。",
        effects: [{ op: "shield", ref: "magic", mult: 0.25 }],
      },
      {
        drops: 100,
        summary: "痛みに慣れて、防御が上がる。",
        effects: [{ op: "buff", stat: "defense", mode: "mul", value: 0.1, duration: 3, name: "痛み慣れ" }],
      },
      {
        drops: 1000,
        summary: "総ダメージのさらに一部が盾になる。",
        effects: [{ op: "shield", ref: "damageTaken", mult: 0.2 }],
      },
    ],
  },
  {
    id: "mine_crit",
    name: "焦がれ目",
    dungeonId: "mine",
    difficulty: 3,
    type: "buff",
    trigger: { type: "every_attacks", n: 4 },
    summary: "会心率と会心倍率を上げる。会心率が100%を超えた分は、会心倍率にそのまま足される。",
    effects: [
      { op: "buff", stat: "critRate", mode: "add", value: 18, duration: 3, name: "焦がれ目" },
      { op: "buff", stat: "critDamage", mode: "add", value: 30, duration: 3, name: "焦熱" },
    ],
    milestones: [
      {
        drops: 10,
        summary: "目がさらに冴える。",
        effects: [{ op: "buff", stat: "critRate", mode: "add", value: 6, duration: 3, name: "残火" }],
      },
      {
        drops: 100,
        summary: "会心の倍率がもう一段上がる。",
        effects: [{ op: "buff", stat: "critDamage", mode: "add", value: 20, duration: 3, name: "白熱" }],
      },
      {
        drops: 1000,
        summary: "必ず会心する魔力の一撃が加わる。",
        effects: [{ op: "damage", ref: "magic", mult: 1.3, guaranteedCrit: true }],
      },
    ],
  },
  {
    id: "mine_over",
    name: "過負荷",
    dungeonId: "mine",
    difficulty: 4,
    type: "special",
    trigger: { type: "every_attacks", n: 8 },
    summary: "間隔が長い、大きい魔力打撃。撃ったあと最大体力を少し失い、2行動のあいだ魔力が下がる。",
    effects: [
      { op: "damage", ref: "magic", mult: 3.4 },
      { op: "selfDamage", maxHpRate: 0.07 },
      { op: "debuff", target: "self", stat: "magic", mode: "mul", value: -0.2, duration: 2, name: "過負荷の反動" },
    ],
    milestones: [
      {
        drops: 10,
        summary: "本命の前に、小さな熱が乗る。反動の量は変わらない。",
        effects: [{ op: "damage", ref: "magic", mult: 0.4 }],
      },
      {
        drops: 100,
        summary: "反動の最中でも、攻撃力は上がる。",
        effects: [{ op: "buff", stat: "attack", mode: "mul", value: 0.2, duration: 2, name: "過負荷の刃" }],
      },
      {
        drops: 1000,
        summary: "魔力がさらに大きい。自分の傷も少し深くなる。",
        effects: [
          { op: "damage", ref: "magic", mult: 1.2 },
          { op: "selfDamage", maxHpRate: 0.03 },
        ],
      },
    ],
  },
  {
    id: "mine_brand",
    name: "焼印",
    dungeonId: "mine",
    difficulty: 5,
    type: "mark",
    trigger: { type: "every_attacks", n: 4 },
    summary: "魔力打撃と、印「焼印」。熱そのものは打撃のほうで、印は星の収奪が食べる。",
    effects: [
      { op: "damage", ref: "magic", mult: 0.8 },
      { op: "mark", markId: "burn", name: "焼印", duration: 4 },
    ],
    milestones: [
      {
        drops: 10,
        summary: "打撃が熱くなる。",
        effects: [{ op: "damage", ref: "magic", mult: 0.3 }],
      },
      {
        drops: 100,
        summary: "焼印がある相手の防御を、印を残して下げる。",
        effects: [
          {
            op: "ifMark",
            markIds: ["burn"],
            consume: false,
            then: [{ op: "debuff", stat: "defense", mode: "mul", value: -0.12, duration: 3, name: "焼き割れ" }],
          },
        ],
      },
      {
        drops: 1000,
        summary: "残り火の毒（持続ダメージ）を追加する。印とは別物。",
        effects: [{ op: "dot", ref: "magic", mult: 0.3, duration: 3, name: "残り火" }],
      },
    ],
  },
];
