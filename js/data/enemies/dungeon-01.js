/**
 * 湿った洞窟の敵。難易度ごとに3体。挑戦のたびに、その3体から1体が出る。
 *
 * 追記: 同じ difficulty の defineEnemy を足すと、その難易度の出現候補が増える。
 * key は洞窟の中で一意。スキル id はゲーム全体で一意。
 * 数値の目安は tests/sim.mjs を `npm run sim` で見て調整する。
 */
import { defineEnemy, shiftStats } from "./helper.js";

const d1 = { maxHp: 102, attack: 11, defense: 5, magic: 4, speed: 10, accuracy: 96, evasion: 5, critRate: 4, critDamage: 145 };
const d2 = { maxHp: 84, attack: 14, defense: 4, magic: 5, speed: 16, accuracy: 108, evasion: 16, critRate: 8, critDamage: 155 };
const d3 = { maxHp: 140, attack: 16, defense: 10, magic: 6, speed: 11, accuracy: 100, evasion: 6, critRate: 6, critDamage: 150 };
const d4 = { maxHp: 210, attack: 15, defense: 22, magic: 6, speed: 7, accuracy: 92, evasion: 3, critRate: 4, critDamage: 145 };
const d5 = { maxHp: 280, attack: 19, defense: 14, magic: 10, speed: 12, accuracy: 104, evasion: 8, critRate: 9, critDamage: 165 };

export const caveEnemies = [
  defineEnemy({
    dungeonId: "cave",
    difficulty: 1,
    key: "slime",
    name: "水ぶくれスライム",
    flavor: "当たっても、まだ余裕がある相手。",
    stats: d1,
  }),
  defineEnemy({
    dungeonId: "cave",
    difficulty: 1,
    key: "moss",
    name: "滴るコケムシ",
    flavor: "動きは鈍い。体力だけ、スライムより厚い。",
    stats: shiftStats(d1, { maxHp: 24, attack: -2, defense: 3, speed: -2 }),
  }),
  defineEnemy({
    dungeonId: "cave",
    difficulty: 1,
    key: "fang",
    name: "洞穴の小牙",
    flavor: "小さい。当たると痛いが、こちらもすぐ倒せる。",
    stats: shiftStats(d1, { maxHp: -22, attack: 3, speed: 3, evasion: 5 }),
  }),

  defineEnemy({
    dungeonId: "cave",
    difficulty: 2,
    key: "bat",
    name: "洞窟コウモリ",
    flavor: "素早い。こちらの行動が遅れると、殴られる回数が多い。",
    stats: d2,
  }),
  defineEnemy({
    dungeonId: "cave",
    difficulty: 2,
    key: "moth",
    name: "壁の蛾",
    flavor: "コウモリより遅い。そのぶん、羽が厚い。",
    stats: shiftStats(d2, { maxHp: 20, attack: -2, defense: 3, speed: -4, evasion: -6 }),
  }),
  defineEnemy({
    dungeonId: "cave",
    difficulty: 2,
    key: "dart",
    name: "飛び石",
    flavor: "当たるまでが速い。外れると、ただの石。",
    stats: shiftStats(d2, { maxHp: -16, attack: 2, speed: 2, accuracy: 6 }),
  }),

  defineEnemy({
    dungeonId: "cave",
    difficulty: 3,
    key: "bone",
    name: "錆びた骸骨",
    flavor: "打撃が素直に痛い。",
    stats: d3,
  }),
  defineEnemy({
    dungeonId: "cave",
    difficulty: 3,
    key: "pile",
    name: "骨の山",
    flavor: "一体かどうかも怪しい。崩れるまでが長い。",
    stats: shiftStats(d3, { maxHp: 36, attack: -2, defense: 4, speed: -3 }),
  }),
  defineEnemy({
    dungeonId: "cave",
    difficulty: 3,
    key: "rib",
    name: "折れた肋骨",
    flavor: "軽い。剣が通るが、こちらより先に振ってくる。",
    stats: shiftStats(d3, { maxHp: -28, attack: 3, speed: 3, evasion: 4 }),
  }),

  defineEnemy({
    dungeonId: "cave",
    difficulty: 4,
    key: "golem",
    name: "苔むすゴーレム",
    flavor: "硬い。ときどき岩の膜で攻撃を受け止める。",
    stats: d4,
    skills: [
      {
        id: "golem-coat",
        name: "岩の膜",
        trigger: { type: "every_attacks", n: 4 },
        effects: [{ op: "shield", ref: "defense", mult: 0.8, name: "岩の膜" }],
      },
    ],
  }),
  defineEnemy({
    dungeonId: "cave",
    difficulty: 4,
    key: "pillar",
    name: "岩の柱",
    flavor: "膜は張らない。代わりに、間を置いて崩れてくる。",
    stats: shiftStats(d4, { maxHp: 30, attack: 2, defense: -4, speed: -1 }),
    skills: [
      {
        id: "pillar-fall",
        name: "崩落",
        trigger: { type: "every_attacks", n: 5 },
        effects: [{ op: "damage", ref: "attack", mult: 1.5 }],
      },
    ],
  }),
  defineEnemy({
    dungeonId: "cave",
    difficulty: 4,
    key: "crust",
    name: "厚い苔",
    flavor: "技はない。硬い塊が、黙って殴ってくる。",
    stats: shiftStats(d4, { maxHp: -24, attack: 4, defense: -2, speed: 2 }),
  }),

  defineEnemy({
    dungeonId: "cave",
    difficulty: 5,
    key: "nushi",
    name: "洞窟のヌシ",
    flavor: "この洞窟の主。3回に1回、重い一撃を載せる。",
    stats: d5,
    skills: [
      {
        id: "nushi-smash",
        name: "重い一撃",
        trigger: { type: "every_attacks", n: 3 },
        effects: [{ op: "damage", ref: "attack", mult: 1.65 }],
      },
    ],
  }),
  defineEnemy({
    dungeonId: "cave",
    difficulty: 5,
    key: "jaw",
    name: "大顎",
    flavor: "ヌシより細い。噛みつきの間隔は、少し長い。",
    stats: shiftStats(d5, { maxHp: -40, attack: 4, defense: -3, speed: 3 }),
    skills: [
      {
        id: "jaw-bite",
        name: "噛みつき",
        trigger: { type: "every_attacks", n: 4 },
        effects: [{ op: "damage", ref: "attack", mult: 1.4 }],
      },
    ],
  }),
  defineEnemy({
    dungeonId: "cave",
    difficulty: 5,
    key: "shell",
    name: "殻の主",
    flavor: "技はなく、殻で受ける。長い。",
    stats: shiftStats(d5, { maxHp: 48, attack: -3, defense: 8, speed: -3 }),
  }),
];
