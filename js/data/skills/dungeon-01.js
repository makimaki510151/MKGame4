/**
 * 湿った洞窟で落ちるスキル。難易度ごとに1つ。
 *
 * 追記のしかた（このファイルに足す場合）:
 * - id はゲーム全体で一意。dungeon の短い名前 + 役割が分かりやすい。
 * - difficulty は 1〜5。同じ難易度に2つ書くと、データ検査で止まる。
 * - trigger は { type: "every_attacks", n: 回数 }。通常攻撃がその回数に達すると発動し、カウントは0に戻る。
 *   命中しなくても1回に数える。
 * - effects は上から順に実行する。使える op は js/data/HOW_TO_ADD.md。
 * - milestones は drops が 10, 100, 1000 の3段。中身は最初から書いてよい。
 *   図鑑では、その回数をドロップするまで summary も effects も「???」になる。
 * - 攻撃力参照は例外。ふだんのスキルダメージは魔力を参照する。
 *
 * 印（mark）は、付けただけではダメージもステータスも変わらない。
 */
export const caveSkills = [
  {
    id: "cave_echo",
    name: "斬撃の残響",
    dungeonId: "cave",
    difficulty: 1,
    type: "attack",
    trigger: { type: "every_attacks", n: 4 },
    summary: "通常攻撃のあと、攻撃力でもう一度斬る。攻撃力を参照する数少ない技。",
    effects: [{ op: "damage", ref: "attack", mult: 0.9 }],
    milestones: [
      {
        drops: 10,
        summary: "残響が少し重くなる。",
        effects: [{ op: "damage", ref: "attack", mult: 0.3 }],
      },
      {
        drops: 100,
        summary: "残響のあと、しばらく会心が出やすい。",
        effects: [{ op: "buff", stat: "critRate", mode: "add", value: 10, duration: 2, name: "残響の冴え" }],
      },
      {
        drops: 1000,
        summary: "残響がもう一太刀走る。",
        effects: [{ op: "damage", ref: "attack", mult: 0.9 }],
      },
    ],
  },
  {
    id: "cave_bolt",
    name: "小さな魔弾",
    dungeonId: "cave",
    difficulty: 2,
    type: "attack",
    trigger: { type: "every_attacks", n: 3 },
    summary: "短い間隔で、魔力の弾を足す。基本の魔力攻撃。",
    effects: [{ op: "damage", ref: "magic", mult: 1.25 }],
    milestones: [
      {
        drops: 10,
        summary: "弾が少し大きくなる。",
        effects: [{ op: "damage", ref: "magic", mult: 0.35 }],
      },
      {
        drops: 100,
        summary: "撃つたび、次の数行動は命中が上がる。",
        effects: [{ op: "buff", stat: "accuracy", mode: "add", value: 12, duration: 3, name: "魔の照準" }],
      },
      {
        drops: 1000,
        summary: "大きな弾が加わり、その弾は会心しやすい。",
        effects: [{ op: "damage", ref: "magic", mult: 1, critRateBonus: 25 }],
      },
    ],
  },
  {
    id: "cave_shield",
    name: "薄明の盾",
    dungeonId: "cave",
    difficulty: 3,
    type: "shield",
    trigger: { type: "every_attacks", n: 5 },
    summary: "魔力に応じたシールドを張る。自分の次の行動が始まるとき、シールドは0に戻る。",
    effects: [{ op: "shield", ref: "magic", mult: 1.1 }],
    milestones: [
      {
        drops: 10,
        summary: "盾が厚くなる。",
        effects: [{ op: "shield", ref: "magic", mult: 0.35 }],
      },
      {
        drops: 100,
        summary: "盾と一緒に、防御そのものも少し上がる。",
        effects: [{ op: "buff", stat: "defense", mode: "mul", value: 0.12, duration: 3, name: "薄明" }],
      },
      {
        drops: 1000,
        summary: "この戦闘で受けた痛みの一部が、盾に変わる。",
        effects: [{ op: "shield", ref: "damageTaken", mult: 0.2 }],
      },
    ],
  },
  {
    id: "cave_heal",
    name: "応急の灯",
    dungeonId: "cave",
    difficulty: 4,
    type: "heal",
    trigger: { type: "every_attacks", n: 6 },
    summary: "間隔は長め。魔力で自分の体力を戻す。満タンのときに発動しても溢れない。",
    effects: [{ op: "heal", ref: "magic", mult: 0.65 }],
    milestones: [
      {
        drops: 10,
        summary: "灯が少し明るい。",
        effects: [{ op: "heal", ref: "magic", mult: 0.25 }],
      },
      {
        drops: 100,
        summary: "回復と一緒に、薄い盾も残る。",
        effects: [{ op: "shield", ref: "magic", mult: 0.4 }],
      },
      {
        drops: 1000,
        summary: "最大体力の一部もまとめて癒やす。",
        effects: [{ op: "heal", maxHpRate: 0.04 }],
      },
    ],
  },
  {
    id: "cave_mark",
    name: "看破の印",
    dungeonId: "cave",
    difficulty: 5,
    type: "mark",
    trigger: { type: "every_attacks", n: 4 },
    summary: "弱い魔力打撃と一緒に、印「看破」を付ける。印だけなら何も起きない。上位の技がこの印を食べる。",
    effects: [
      { op: "damage", ref: "magic", mult: 0.7 },
      { op: "mark", markId: "kanpa", name: "看破", duration: 4 },
    ],
    milestones: [
      {
        drops: 10,
        summary: "打撃が少し強くなる。印のルールは変わらない。",
        effects: [{ op: "damage", ref: "magic", mult: 0.35 }],
      },
      {
        drops: 100,
        summary: "看破が付いている相手の防御を、印を消さずに下げる。",
        effects: [
          {
            op: "ifMark",
            markIds: ["kanpa"],
            consume: false,
            then: [{ op: "debuff", stat: "defense", mode: "mul", value: -0.15, duration: 3, name: "看破られた隙" }],
          },
        ],
      },
      {
        drops: 1000,
        summary: "看破したあと、自分の魔力がしばらく上がる。",
        effects: [{ op: "buff", stat: "magic", mode: "mul", value: 0.15, duration: 3, name: "看破の残光" }],
      },
    ],
  },
];
