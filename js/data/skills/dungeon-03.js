/**
 * 毒霧の沼で落ちるスキル。
 * 書き方は dungeon-01.js と同じ。dungeonId は "swamp"。
 * 強い技には、自分の体力を削る・命中が下がる、といったデメリットを付けている。
 */
export const swampSkills = [
  {
    id: "swamp_poison",
    name: "毒胞",
    dungeonId: "swamp",
    difficulty: 1,
    type: "attack",
    trigger: { type: "every_attacks", n: 3 },
    summary: "相手の防御を一度だけ通した毒を仕込む。毒は相手の行動のはじめに発生し、印ではない。",
    effects: [{ op: "dot", ref: "magic", mult: 0.4, duration: 3, name: "毒胞" }],
    milestones: [
      {
        drops: 10,
        summary: "薄い毒がもう一種類重なる。",
        effects: [{ op: "dot", ref: "magic", mult: 0.15, duration: 3, name: "深毒" }],
      },
      {
        drops: 100,
        summary: "毒と一緒に防御を下げる。",
        effects: [{ op: "debuff", stat: "defense", mode: "mul", value: -0.1, duration: 3, name: "毒汚れ" }],
      },
      {
        drops: 1000,
        summary: "短い猛毒を追加する。",
        effects: [{ op: "dot", ref: "magic", mult: 0.35, duration: 2, name: "猛毒" }],
      },
    ],
  },
  {
    id: "swamp_mark",
    name: "沼の印",
    dungeonId: "swamp",
    difficulty: 2,
    type: "mark",
    trigger: { type: "every_attacks", n: 4 },
    summary: "小さな魔力打撃と、印「沼」。印だけでは沈まない。沼食いが食べる。",
    effects: [
      { op: "damage", ref: "magic", mult: 0.5 },
      { op: "mark", markId: "swamp", name: "沼", duration: 4 },
    ],
    milestones: [
      {
        drops: 10,
        summary: "打撃が少し強くなる。",
        effects: [{ op: "damage", ref: "magic", mult: 0.25 }],
      },
      {
        drops: 100,
        summary: "沼が付いている相手の回避を、印を残して下げる。",
        effects: [
          {
            op: "ifMark",
            markIds: ["swamp"],
            consume: false,
            then: [{ op: "debuff", stat: "evasion", mode: "add", value: -8, duration: 3, name: "足元の沼" }],
          },
        ],
      },
      {
        drops: 1000,
        summary: "沼を付けたとき、自分も少し回復する。",
        effects: [{ op: "heal", ref: "magic", mult: 0.3 }],
      },
    ],
  },
  {
    id: "swamp_blood",
    name: "血の代償",
    dungeonId: "swamp",
    difficulty: 3,
    type: "attack",
    trigger: { type: "every_attacks", n: 5 },
    summary: "攻撃力の大きい刃。代わりに最大体力の一部を自分で失う。その痛みは総ダメージに入る。",
    effects: [
      { op: "damage", ref: "attack", mult: 2.4 },
      { op: "selfDamage", maxHpRate: 0.08 },
    ],
    milestones: [
      {
        drops: 10,
        summary: "刃がさらに重い。痛みの量は変わらない。",
        effects: [{ op: "damage", ref: "attack", mult: 0.4 }],
      },
      {
        drops: 100,
        summary: "血が騒いで、会心倍率が上がる。",
        effects: [{ op: "buff", stat: "critDamage", mode: "add", value: 20, duration: 2, name: "血の高鳴り" }],
      },
      {
        drops: 1000,
        summary: "もう一段深く斬る。その分、自分もさらに削れる。",
        effects: [
          { op: "damage", ref: "attack", mult: 1 },
          { op: "selfDamage", maxHpRate: 0.03 },
        ],
      },
    ],
  },
  {
    id: "swamp_mist",
    name: "霧隠れ",
    dungeonId: "swamp",
    difficulty: 4,
    type: "buff",
    trigger: { type: "every_attacks", n: 6 },
    summary: "回避が大きく上がる代わり、命中が下がる。当たらない敵には向かず、多段で殴られるときに向く。",
    effects: [
      { op: "buff", stat: "evasion", mode: "add", value: 16, duration: 3, name: "霧隠れ" },
      { op: "debuff", target: "self", stat: "accuracy", mode: "add", value: -10, duration: 3, name: "霧の目隠し" },
    ],
    milestones: [
      {
        drops: 10,
        summary: "霧が濃く、回避がさらに上がる。目隠しはそのまま。",
        effects: [{ op: "buff", stat: "evasion", mode: "add", value: 6, duration: 3, name: "濃霧" }],
      },
      {
        drops: 100,
        summary: "霧の中の足が速くなる。",
        effects: [{ op: "buff", stat: "speed", mode: "mul", value: 0.12, duration: 3, name: "霧足" }],
      },
      {
        drops: 1000,
        summary: "稀に、霧の隙間から会心が走る。",
        effects: [{ op: "buff", stat: "critRate", mode: "add", value: 12, duration: 2, name: "霧の刃" }],
      },
    ],
  },
  {
    id: "swamp_eat",
    name: "沼食い",
    dungeonId: "swamp",
    difficulty: 5,
    type: "special",
    trigger: { type: "every_attacks", n: 4 },
    summary: "印「沼」を消費すると、魔力と、この戦闘で自分が受けた総ダメージを参照して殴る。無ければ弱い魔力打撃。",
    effects: [
      {
        op: "ifMark",
        markIds: ["swamp"],
        consume: true,
        then: [{ op: "damage", ref: "damageTaken", mult: 0.25 }, { op: "damage", ref: "magic", mult: 1.1 }],
        else: [{ op: "damage", ref: "magic", mult: 0.5 }],
      },
    ],
    milestones: [
      {
        drops: 10,
        summary: "消費できたとき、総ダメージ参照が少し増える。",
        effects: [
          { op: "ifConsumed", markIds: ["swamp"], then: [{ op: "damage", ref: "damageTaken", mult: 0.1 }] },
        ],
      },
      {
        drops: 100,
        summary: "沼を食うと、魔力で自分を癒やす。",
        effects: [
          { op: "ifConsumed", markIds: ["swamp"], then: [{ op: "heal", ref: "magic", mult: 0.45 }] },
        ],
      },
      {
        drops: 1000,
        summary: "消費できたときの魔力が大きくなる。",
        effects: [
          { op: "ifConsumed", markIds: ["swamp"], then: [{ op: "damage", ref: "magic", mult: 1.2 }] },
        ],
      },
    ],
  },
];
