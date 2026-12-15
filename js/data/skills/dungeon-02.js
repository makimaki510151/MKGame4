/**
 * 崩れ祠で落ちるスキル。
 * 書き方は js/data/skills/dungeon-01.js の先頭コメントと同じ。
 * dungeonId は "shrine"。裂傷の印は、同じ祠の「裂傷破り」と、塔の「星の収奪」が参照する。
 */
export const shrineSkills = [
  {
    id: "shrine_power",
    name: "力の祈願",
    dungeonId: "shrine",
    difficulty: 1,
    type: "buff",
    trigger: { type: "every_attacks", n: 4 },
    summary: "自分の攻撃力を3行動のあいだ上げる。通常攻撃と、攻撃力参照の技が強くなる。",
    effects: [{ op: "buff", stat: "attack", mode: "mul", value: 0.22, duration: 3, name: "力の祈願" }],
    milestones: [
      {
        drops: 10,
        summary: "祈りの残り香でも、もう一段攻撃が上がる。",
        effects: [{ op: "buff", stat: "attack", mode: "mul", value: 0.08, duration: 3, name: "祈願の残滓" }],
      },
      {
        drops: 100,
        summary: "会心も出やすくなる。",
        effects: [{ op: "buff", stat: "critRate", mode: "add", value: 8, duration: 3, name: "祈りの冴え" }],
      },
      {
        drops: 1000,
        summary: "祈りが攻撃そのものになり、打撃を1つ足す。",
        effects: [{ op: "damage", ref: "attack", mult: 0.8 }],
      },
    ],
  },
  {
    id: "shrine_weight",
    name: "重き呪",
    dungeonId: "shrine",
    difficulty: 2,
    type: "debuff",
    trigger: { type: "every_attacks", n: 4 },
    summary: "相手の防御を3行動のあいだ下げる。硬い敵に、ほかの攻撃を通すための呪。",
    effects: [{ op: "debuff", stat: "defense", mode: "mul", value: -0.18, duration: 3, name: "重き呪" }],
    milestones: [
      {
        drops: 10,
        summary: "呪が少し深くなる。",
        effects: [{ op: "debuff", stat: "defense", mode: "mul", value: -0.06, duration: 3, name: "重呪の余波" }],
      },
      {
        drops: 100,
        summary: "足も重くし、素早さを下げる。",
        effects: [{ op: "debuff", stat: "speed", mode: "mul", value: -0.1, duration: 2, name: "足どり" }],
      },
      {
        drops: 1000,
        summary: "相手の有利な状態を1つ剥がす。",
        effects: [{ op: "dispel", target: "foe", what: "buff", count: 1 }],
      },
    ],
  },
  {
    id: "shrine_wind",
    name: "疾風の一歩",
    dungeonId: "shrine",
    difficulty: 3,
    type: "buff",
    trigger: { type: "every_attacks", n: 5 },
    summary: "素早さと回避が上がる。素早さが相手の2倍に近づけば、行動回数も約2倍になる。",
    effects: [
      { op: "buff", stat: "speed", mode: "mul", value: 0.28, duration: 3, name: "疾風" },
      { op: "buff", stat: "evasion", mode: "add", value: 8, duration: 3, name: "疾風の足さばき" },
    ],
    milestones: [
      {
        drops: 10,
        summary: "風がもう少し回避を押す。",
        effects: [{ op: "buff", stat: "evasion", mode: "add", value: 4, duration: 3, name: "余風" }],
      },
      {
        drops: 100,
        summary: "風の中でも狙いが定まり、命中が上がる。",
        effects: [{ op: "buff", stat: "accuracy", mode: "add", value: 8, duration: 3, name: "追い風の目" }],
      },
      {
        drops: 1000,
        summary: "疾い刃は会心もしやすい。",
        effects: [{ op: "buff", stat: "critRate", mode: "add", value: 10, duration: 2, name: "疾風の刃" }],
      },
    ],
  },
  {
    id: "shrine_cut",
    name: "裂傷の印",
    dungeonId: "shrine",
    difficulty: 4,
    type: "mark",
    trigger: { type: "every_attacks", n: 3 },
    summary: "攻撃力の小さな刃と、印「裂傷」。印だけでは血は出ない。裂傷破りや星の収奪と組む。",
    effects: [
      { op: "damage", ref: "attack", mult: 0.55 },
      { op: "mark", markId: "lacer", name: "裂傷", duration: 4 },
    ],
    milestones: [
      {
        drops: 10,
        summary: "刃が少し深くなる。印そのものはまだ無害。",
        effects: [{ op: "damage", ref: "attack", mult: 0.25 }],
      },
      {
        drops: 100,
        summary: "裂傷がある相手の防御を、印を残したまま下げる。",
        effects: [
          {
            op: "ifMark",
            markIds: ["lacer"],
            consume: false,
            then: [{ op: "debuff", stat: "defense", mode: "mul", value: -0.12, duration: 3, name: "裂けた備え" }],
          },
        ],
      },
      {
        drops: 1000,
        summary: "もう一太刀、攻撃力で斬る。",
        effects: [{ op: "damage", ref: "attack", mult: 0.6 }],
      },
    ],
  },
  {
    id: "shrine_break",
    name: "裂傷破り",
    dungeonId: "shrine",
    difficulty: 5,
    type: "special",
    trigger: { type: "every_attacks", n: 5 },
    summary: "裂傷を消費できたときだけ大きい魔力打撃。印がなければ、弱い打撃だけ。",
    effects: [
      {
        op: "ifMark",
        markIds: ["lacer"],
        consume: true,
        then: [{ op: "damage", ref: "magic", mult: 2.4 }],
        else: [{ op: "damage", ref: "magic", mult: 0.6 }],
      },
    ],
    milestones: [
      {
        drops: 10,
        summary: "裂傷を消費できたとき、追い打ちが乗る。",
        effects: [
          { op: "ifConsumed", markIds: ["lacer"], then: [{ op: "damage", ref: "magic", mult: 0.4 }] },
        ],
      },
      {
        drops: 100,
        summary: "破り切ると、しばらく攻撃力が高まる。",
        effects: [
          {
            op: "ifConsumed",
            markIds: ["lacer"],
            then: [{ op: "buff", stat: "attack", mode: "mul", value: 0.15, duration: 2, name: "破りの高揚" }],
          },
        ],
      },
      {
        drops: 1000,
        summary: "消費できたときの魔力が、もう一段大きい。",
        effects: [
          { op: "ifConsumed", markIds: ["lacer"], then: [{ op: "damage", ref: "magic", mult: 1 }] },
        ],
      },
    ],
  },
];
