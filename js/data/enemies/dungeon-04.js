/**
 * 赤熱坑道の敵。難易度ごとに3体。出現は1戦につき1体。
 * 追記方法は dungeon-01.js と同じ。dungeonId は "mine"。
 */
import { defineEnemy, shiftStats } from "./helper.js";

const d1 = { maxHp: 620, attack: 40, defense: 28, magic: 26, speed: 18, accuracy: 118, evasion: 14, critRate: 10, critDamage: 170 };
const d2 = { maxHp: 780, attack: 36, defense: 40, magic: 22, speed: 10, accuracy: 108, evasion: 5, critRate: 6, critDamage: 160 };
const d3 = { maxHp: 700, attack: 48, defense: 30, magic: 20, speed: 16, accuracy: 120, evasion: 10, critRate: 12, critDamage: 180 };
const d4 = { maxHp: 640, attack: 34, defense: 24, magic: 52, speed: 18, accuracy: 124, evasion: 14, critRate: 14, critDamage: 190 };
const d5 = { maxHp: 980, attack: 52, defense: 36, magic: 44, speed: 16, accuracy: 122, evasion: 12, critRate: 14, critDamage: 190 };

export const mineEnemies = [
  defineEnemy({
    dungeonId: "mine",
    difficulty: 1,
    key: "bat",
    name: "熱を持つコウモリ",
    flavor: "坑道の入口。速い。",
    stats: d1,
  }),
  defineEnemy({
    dungeonId: "mine",
    difficulty: 1,
    key: "cinder",
    name: "火の粉",
    flavor: "コウモリより軽い。熱の当たりだけが鋭い。",
    stats: shiftStats(d1, { maxHp: -80, attack: 6, defense: -6, speed: 4, evasion: 4 }),
  }),
  defineEnemy({
    dungeonId: "mine",
    difficulty: 1,
    key: "vent",
    name: "熱風孔",
    flavor: "動かない穴。風が当たるまで、こちらが削る。",
    stats: shiftStats(d1, { maxHp: 80, attack: -4, defense: 8, speed: -6, evasion: -6 }),
  }),

  defineEnemy({
    dungeonId: "mine",
    difficulty: 2,
    key: "slime",
    name: "溶岩スライム",
    flavor: "遅いが、防御が高い。",
    stats: d2,
  }),
  defineEnemy({
    dungeonId: "mine",
    difficulty: 2,
    key: "drip",
    name: "垂れる鉱滓",
    flavor: "スライムより脆い。当たった箇所が熱い。",
    stats: shiftStats(d2, { maxHp: -90, attack: 6, defense: -8, speed: 3 }),
  }),
  defineEnemy({
    dungeonId: "mine",
    difficulty: 2,
    key: "crust",
    name: "冷え殻",
    flavor: "表面だけ冷えている。中を割るまでが長い。",
    stats: shiftStats(d2, { maxHp: 80, attack: -4, defense: 6, speed: -2 }),
  }),

  defineEnemy({
    dungeonId: "mine",
    difficulty: 3,
    key: "miner",
    name: "坑道の鉱兵",
    flavor: "つるはしがそのまま攻撃力。",
    stats: d3,
  }),
  defineEnemy({
    dungeonId: "mine",
    difficulty: 3,
    key: "cart",
    name: "暴走トロッコ",
    flavor: "直線が速い。板金は鉱兵より薄い。",
    stats: shiftStats(d3, { maxHp: -80, attack: 4, defense: -6, speed: 5, evasion: -4 }),
  }),
  defineEnemy({
    dungeonId: "mine",
    difficulty: 3,
    key: "prop",
    name: "坑木",
    flavor: "遅い支柱。折れるまで、つるはしより硬い。",
    stats: shiftStats(d3, { maxHp: 90, attack: -8, defense: 8, speed: -4 }),
  }),

  defineEnemy({
    dungeonId: "mine",
    difficulty: 4,
    key: "flame",
    name: "炎の精",
    flavor: "魔力の熱線を撃つ。魔法寄り。",
    stats: d4,
    skills: [
      {
        id: "flame-ray",
        name: "熱線",
        trigger: { type: "every_attacks", n: 3 },
        effects: [{ op: "damage", ref: "magic", mult: 1.25 }],
      },
    ],
  }),
  defineEnemy({
    dungeonId: "mine",
    difficulty: 4,
    key: "ember",
    name: "残り火",
    flavor: "熱線は出さない。身体ごとぶつかる間隔が短い。",
    stats: shiftStats(d4, { maxHp: 40, attack: 8, magic: -16, defense: 4, speed: -2 }),
    skills: [
      {
        id: "ember-rush",
        name: "突進",
        trigger: { type: "every_attacks", n: 4 },
        effects: [{ op: "damage", ref: "attack", mult: 1.3 }],
      },
    ],
  }),
  defineEnemy({
    dungeonId: "mine",
    difficulty: 4,
    key: "wisp",
    name: "熱霞",
    flavor: "技はない。姿が薄く、魔力の平手だけが残る。",
    stats: shiftStats(d4, { maxHp: -70, attack: -4, magic: 8, evasion: 8, speed: 3 }),
  }),

  defineEnemy({
    dungeonId: "mine",
    difficulty: 5,
    key: "core",
    name: "坑道の核",
    flavor: "鎧をまとい、近い間隔で爆砕してくる。",
    stats: d5,
    skills: [
      {
        id: "core-armor",
        name: "溶岩の鎧",
        trigger: { type: "every_attacks", n: 4 },
        effects: [{ op: "shield", ref: "magic", mult: 0.7 }],
      },
      {
        id: "core-burst",
        name: "爆砕",
        trigger: { type: "every_attacks", n: 3 },
        effects: [{ op: "damage", ref: "attack", mult: 1.35 }],
      },
    ],
  }),
  defineEnemy({
    dungeonId: "mine",
    difficulty: 5,
    key: "forge",
    name: "捨て炉",
    flavor: "爆砕しない。炉の蓋で受け、たまに熱を吐く。",
    stats: shiftStats(d5, { maxHp: 80, attack: -8, defense: 8, magic: 6, speed: -3 }),
    skills: [
      {
        id: "forge-vent",
        name: "炉吹き",
        trigger: { type: "every_attacks", n: 4 },
        effects: [{ op: "damage", ref: "magic", mult: 1.2 }],
      },
    ],
  }),
  defineEnemy({
    dungeonId: "mine",
    difficulty: 5,
    key: "drill",
    name: "止まったドリル",
    flavor: "鎧も爆砕もない。回転が戻るまでの打撃が重い。",
    stats: shiftStats(d5, { maxHp: -100, attack: 10, defense: -6, speed: 3 }),
    skills: [
      {
        id: "drill-spin",
        name: "空転",
        trigger: { type: "every_attacks", n: 3 },
        effects: [{ op: "damage", ref: "attack", mult: 1.25 }],
      },
    ],
  }),
];
