/**
 * 各難易度に1体だけいる強い敵。
 *
 * 出現率は js/config.js の BOSS_CHANCE（10%以下）。
 * 画面の出撃では名前も数値も出さない。戦闘で当たったときだけ名前がログに出る。
 * この敵を倒すと、同じダンジョンの次の難易度が開く。
 *
 * 数値は、その難易度の先頭の通常敵を bossStats で厚くしたもの。
 * 追記するときは、この配列に1行足し、key とスキル id を他とかぶせない。
 * 同じ難易度に2体目の boss: true を置くと、起動時の検査で止まる。
 */
import { bossStats, defineEnemy } from "./helper.js";
import { caveEnemies } from "./dungeon-01.js";
import { shrineEnemies } from "./dungeon-02.js";
import { swampEnemies } from "./dungeon-03.js";
import { mineEnemies } from "./dungeon-04.js";
import { towerEnemies } from "./dungeon-05.js";

function smash(id, name, mult = 1.75) {
  return [
    {
      id,
      name,
      trigger: { type: "every_attacks", n: 3 },
      effects: [{ op: "damage", ref: "attack", mult }],
    },
  ];
}

function magicHit(id, name, mult = 1.35) {
  return [
    {
      id,
      name,
      trigger: { type: "every_attacks", n: 3 },
      effects: [{ op: "damage", ref: "magic", mult }],
    },
  ];
}

function shell(id, name) {
  return [
    {
      id,
      name,
      trigger: { type: "every_attacks", n: 4 },
      effects: [{ op: "shield", ref: "defense", mult: 0.9 }],
    },
  ];
}

const rows = [
  ["cave", caveEnemies, 1, "水たまりの主", "洞窟の難易度1に、まれに出る。", smash("boss-cave-1", "圧し潰し")],
  ["cave", caveEnemies, 2, "群れの親", "洞窟の難易度2に、まれに出る。", smash("boss-cave-2", "急降下", 1.6)],
  ["cave", caveEnemies, 3, "骨の王", "洞窟の難易度3に、まれに出る。", smash("boss-cave-3", "骨砕き")],
  ["cave", caveEnemies, 4, "苔の核", "洞窟の難易度4に、まれに出る。", shell("boss-cave-4", "厚い膜")],
  ["cave", caveEnemies, 5, "最奥のヌシ", "洞窟の難易度5に、まれに出る。", smash("boss-cave-5", "大叩き", 1.85)],
  ["shrine", shrineEnemies, 1, "鈴の主", "祠の難易度1に、まれに出る。", smash("boss-shrine-1", "鐘鳴")],
  ["shrine", shrineEnemies, 2, "巨像", "祠の難易度2に、まれに出る。", shell("boss-shrine-2", "巨膚")],
  ["shrine", shrineEnemies, 3, "大巫", "祠の難易度3に、まれに出る。", [
    {
      id: "boss-shrine-3",
      name: "大祈",
      trigger: { type: "every_attacks", n: 4 },
      effects: [{ op: "heal", ref: "magic", mult: 0.7 }],
    },
  ]],
  ["shrine", shrineEnemies, 4, "呪鎧の主", "祠の難易度4に、まれに出る。", smash("boss-shrine-4", "呪撃")],
  ["shrine", shrineEnemies, 5, "祠の神体", "祠の難易度5に、まれに出る。", [
    {
      id: "boss-shrine-5",
      name: "神怒",
      trigger: { type: "every_attacks", n: 4 },
      effects: [
        { op: "buff", stat: "attack", mode: "mul", value: 0.3, duration: 3, name: "神怒" },
        { op: "damage", ref: "attack", mult: 1.2 },
      ],
    },
  ]],
  ["swamp", swampEnemies, 1, "大ガエル", "沼の難易度1に、まれに出る。", smash("boss-swamp-1", "跳び掛かり")],
  ["swamp", swampEnemies, 2, "毒の母体", "沼の難易度2に、まれに出る。", [
    {
      id: "boss-swamp-2",
      name: "濃毒",
      trigger: { type: "every_attacks", n: 3 },
      effects: [{ op: "dot", ref: "magic", mult: 0.55, duration: 3, name: "濃毒" }],
    },
  ]],
  ["swamp", swampEnemies, 3, "灯りの主", "沼の難易度3に、まれに出る。", smash("boss-swamp-3", "灼き")],
  ["swamp", swampEnemies, 4, "蚊の女王", "沼の難易度4に、まれに出る。", smash("boss-swamp-4", "連針", 1.55)],
  ["swamp", swampEnemies, 5, "沼の底", "沼の難易度5に、まれに出る。", [
    {
      id: "boss-swamp-5a",
      name: "底の泥",
      trigger: { type: "every_attacks", n: 5 },
      effects: [{ op: "heal", maxHpRate: 0.08 }],
    },
    {
      id: "boss-swamp-5b",
      name: "底無しの毒",
      trigger: { type: "every_attacks", n: 4 },
      effects: [{ op: "dot", ref: "magic", mult: 0.4, duration: 3, name: "底無しの毒" }],
    },
  ]],
  ["mine", mineEnemies, 1, "熱風の主", "坑道の難易度1に、まれに出る。", smash("boss-mine-1", "熱風")],
  ["mine", mineEnemies, 2, "溶岩の核", "坑道の難易度2に、まれに出る。", shell("boss-mine-2", "焼け殻")],
  ["mine", mineEnemies, 3, "鉱兵長", "坑道の難易度3に、まれに出る。", smash("boss-mine-3", "大槌")],
  ["mine", mineEnemies, 4, "業火", "坑道の難易度4に、まれに出る。", magicHit("boss-mine-4", "業火", 1.45)],
  ["mine", mineEnemies, 5, "坑道の心臓", "坑道の難易度5に、まれに出る。", [
    {
      id: "boss-mine-5a",
      name: "心膜",
      trigger: { type: "every_attacks", n: 4 },
      effects: [{ op: "shield", ref: "magic", mult: 0.85 }],
    },
    {
      id: "boss-mine-5b",
      name: "心爆",
      trigger: { type: "every_attacks", n: 3 },
      effects: [{ op: "damage", ref: "attack", mult: 1.45 }],
    },
  ]],
  ["tower", towerEnemies, 1, "表紙の番人", "塔の難易度1に、まれに出る。", smash("boss-tower-1", "閉じる")],
  ["tower", towerEnemies, 2, "止まった大時計", "塔の難易度2に、まれに出る。", [
    {
      id: "boss-tower-2",
      name: "大針",
      trigger: { type: "every_attacks", n: 3 },
      effects: [
        { op: "debuff", stat: "speed", mode: "mul", value: -0.2, duration: 2, name: "大針" },
        { op: "damage", ref: "attack", mult: 0.9 },
      ],
    },
  ]],
  ["tower", towerEnemies, 3, "司書長", "塔の難易度3に、まれに出る。", magicHit("boss-tower-3", "禁書開", 1.45)],
  ["tower", towerEnemies, 4, "門の騎士", "塔の難易度4に、まれに出る。", [
    {
      id: "boss-tower-4",
      name: "門撃",
      trigger: { type: "every_attacks", n: 4 },
      effects: [
        { op: "shield", ref: "defense", mult: 0.75 },
        { op: "damage", ref: "attack", mult: 1.15 },
      ],
    },
  ]],
  ["tower", towerEnemies, 5, "塔の頂点", "塔の難易度5に、まれに出る。", [
    {
      id: "boss-tower-5a",
      name: "頂点の星",
      trigger: { type: "every_attacks", n: 3 },
      effects: [{ op: "damage", ref: "magic", mult: 1.45 }],
    },
    {
      id: "boss-tower-5b",
      name: "頂点の時間",
      trigger: { type: "every_attacks", n: 5 },
      effects: [
        { op: "debuff", stat: "speed", mode: "mul", value: -0.3, duration: 2, name: "頂点の時間" },
        { op: "damage", ref: "attack", mult: 1.25 },
      ],
    },
  ]],
];

export const bossEnemies = rows.map(([dungeonId, list, difficulty, name, flavor, skills]) => {
  const lead = list.find((enemy) => enemy.difficulty === difficulty);
  return defineEnemy({
    dungeonId,
    difficulty,
    key: "boss",
    name,
    flavor,
    boss: true,
    stats: bossStats(lead.stats),
    skills,
  });
});
