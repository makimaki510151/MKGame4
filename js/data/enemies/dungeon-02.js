/**
 * 崩れ祠の敵。難易度ごとに3体。出現は1戦につき1体。
 * 追記方法は dungeon-01.js と同じ。dungeonId は "shrine"。
 */
import { defineEnemy, shiftStats } from "./helper.js";

const d1 = { maxHp: 240, attack: 22, defense: 14, magic: 10, speed: 14, accuracy: 106, evasion: 12, critRate: 6, critDamage: 155 };
const d2 = { maxHp: 320, attack: 20, defense: 30, magic: 8, speed: 8, accuracy: 96, evasion: 4, critRate: 5, critDamage: 150 };
const d3 = { maxHp: 260, attack: 18, defense: 14, magic: 28, speed: 14, accuracy: 112, evasion: 10, critRate: 6, critDamage: 155 };
const d4 = { maxHp: 340, attack: 28, defense: 20, magic: 12, speed: 12, accuracy: 108, evasion: 6, critRate: 10, critDamage: 165 };
const d5 = { maxHp: 430, attack: 30, defense: 20, magic: 22, speed: 14, accuracy: 114, evasion: 9, critRate: 12, critDamage: 175 };

export const shrineEnemies = [
  defineEnemy({
    dungeonId: "shrine",
    difficulty: 1,
    key: "rat",
    name: "迷いネズミ",
    flavor: "小さいが、洞窟の相手より一回り強い。",
    stats: d1,
  }),
  defineEnemy({
    dungeonId: "shrine",
    difficulty: 1,
    key: "bell",
    name: "錆びた鈴",
    flavor: "音だけが先に来る。本体はネズミより硬い。",
    stats: shiftStats(d1, { maxHp: 36, attack: -3, defense: 6, speed: -3, evasion: -4 }),
  }),
  defineEnemy({
    dungeonId: "shrine",
    difficulty: 1,
    key: "fox",
    name: "祠の狐火",
    flavor: "実体が薄い。回避されると、ただ揺れる。",
    stats: shiftStats(d1, { maxHp: -40, attack: 3, magic: 6, speed: 3, evasion: 6 }),
  }),

  defineEnemy({
    dungeonId: "shrine",
    difficulty: 2,
    key: "statue",
    name: "石の守護像",
    flavor: "ゴーレムよりさらに硬い。膜も張る。",
    stats: d2,
    skills: [
      {
        id: "statue-skin",
        name: "石膚",
        trigger: { type: "every_attacks", n: 4 },
        effects: [{ op: "shield", ref: "defense", mult: 1 }],
      },
    ],
  }),
  defineEnemy({
    dungeonId: "shrine",
    difficulty: 2,
    key: "lantern",
    name: "石灯籠",
    flavor: "膜はない。落ちてくる石が、間を置いて重い。",
    stats: shiftStats(d2, { maxHp: -30, attack: 4, defense: -6, speed: 2 }),
    skills: [
      {
        id: "lantern-drop",
        name: "落石",
        trigger: { type: "every_attacks", n: 5 },
        effects: [{ op: "damage", ref: "attack", mult: 1.45 }],
      },
    ],
  }),
  defineEnemy({
    dungeonId: "shrine",
    difficulty: 2,
    key: "slab",
    name: "割れ石板",
    flavor: "技はない。板のまま、正面から押してくる。",
    stats: shiftStats(d2, { maxHp: 40, attack: -2, defense: 4, speed: -2 }),
  }),

  defineEnemy({
    dungeonId: "shrine",
    difficulty: 3,
    key: "miko",
    name: "祠の巫女",
    flavor: "攻撃は細かいが、定期的に自分を癒やす。",
    stats: d3,
    skills: [
      {
        id: "miko-heal",
        name: "祈癒",
        trigger: { type: "every_attacks", n: 5 },
        effects: [{ op: "heal", ref: "magic", mult: 0.55 }],
      },
    ],
  }),
  defineEnemy({
    dungeonId: "shrine",
    difficulty: 3,
    key: "mask",
    name: "面の舞手",
    flavor: "癒やさない。面の下から、短い斬撃を足す。",
    stats: shiftStats(d3, { maxHp: -30, attack: 6, magic: -8, speed: 2 }),
    skills: [
      {
        id: "mask-cut",
        name: "面打",
        trigger: { type: "every_attacks", n: 4 },
        effects: [{ op: "damage", ref: "attack", mult: 1.2 }],
      },
    ],
  }),
  defineEnemy({
    dungeonId: "shrine",
    difficulty: 3,
    key: "incense",
    name: "香の残滓",
    flavor: "技はない。煙のように避けて、魔力で殴る。",
    stats: shiftStats(d3, { maxHp: 20, attack: -4, magic: 8, evasion: 6, speed: -1 }),
  }),

  defineEnemy({
    dungeonId: "shrine",
    difficulty: 4,
    key: "armor",
    name: "呪われた鎧",
    flavor: "防御と攻撃が両方高い。",
    stats: d4,
  }),
  defineEnemy({
    dungeonId: "shrine",
    difficulty: 4,
    key: "helm",
    name: "空の兜",
    flavor: "中身が見えない。鎧より速いが、板は薄い。",
    stats: shiftStats(d4, { maxHp: -50, attack: 4, defense: -6, speed: 4, evasion: 6 }),
  }),
  defineEnemy({
    dungeonId: "shrine",
    difficulty: 4,
    key: "gauntlet",
    name: "這う籠手",
    flavor: "遅い。拳だけが、鎧より重い。",
    stats: shiftStats(d4, { maxHp: 40, attack: 4, defense: 4, speed: -3 }),
  }),

  defineEnemy({
    dungeonId: "shrine",
    difficulty: 5,
    key: "lord",
    name: "祠の主",
    flavor: "怒りで攻撃が上がり、そのあと殴ってくる。",
    stats: d5,
    skills: [
      {
        id: "shrine-lord-roar",
        name: "怒号",
        trigger: { type: "every_attacks", n: 4 },
        effects: [
          { op: "buff", stat: "attack", mode: "mul", value: 0.25, duration: 3, name: "怒号" },
          { op: "damage", ref: "attack", mult: 1.15 },
        ],
      },
    ],
  }),
  defineEnemy({
    dungeonId: "shrine",
    difficulty: 5,
    key: "priest",
    name: "残った司祭",
    flavor: "怒らない。祈りで自分を立て直す。",
    stats: shiftStats(d5, { maxHp: -40, attack: -4, magic: 10, defense: -2 }),
    skills: [
      {
        id: "priest-pray",
        name: "残響の祈り",
        trigger: { type: "every_attacks", n: 5 },
        effects: [{ op: "heal", ref: "magic", mult: 0.6 }],
      },
    ],
  }),
  defineEnemy({
    dungeonId: "shrine",
    difficulty: 5,
    key: "pillar",
    name: "主柱",
    flavor: "技はない。祠そのものが、正面に立っている。",
    stats: shiftStats(d5, { maxHp: 70, attack: -4, defense: 8, speed: -3 }),
  }),
];
