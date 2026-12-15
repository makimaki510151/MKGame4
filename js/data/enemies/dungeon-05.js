/**
 * 虚ろの塔の敵。難易度ごとに3体。出現は1戦につき1体。
 * 追記方法は dungeon-01.js と同じ。dungeonId は "tower"。
 * さらに奥を足すときは、dungeons.js でこの下に新しいダンジョンを置く。
 */
import { defineEnemy, shiftStats } from "./helper.js";

const d1 = { maxHp: 900, attack: 52, defense: 36, magic: 36, speed: 20, accuracy: 126, evasion: 16, critRate: 12, critDamage: 180 };
const d2 = { maxHp: 980, attack: 48, defense: 38, magic: 46, speed: 26, accuracy: 130, evasion: 18, critRate: 12, critDamage: 185 };
const d3 = { maxHp: 1100, attack: 54, defense: 40, magic: 58, speed: 20, accuracy: 132, evasion: 16, critRate: 14, critDamage: 190 };
const d4 = { maxHp: 1300, attack: 62, defense: 48, magic: 28, speed: 18, accuracy: 124, evasion: 12, critRate: 14, critDamage: 190 };
const d5 = { maxHp: 1700, attack: 70, defense: 46, magic: 64, speed: 20, accuracy: 136, evasion: 16, critRate: 16, critDamage: 200 };

export const towerEnemies = [
  defineEnemy({
    dungeonId: "tower",
    difficulty: 1,
    key: "page",
    name: "虚ろなページ",
    flavor: "紙のようで、数値はもう坑道より上。",
    stats: d1,
  }),
  defineEnemy({
    dungeonId: "tower",
    difficulty: 1,
    key: "margin",
    name: "余白",
    flavor: "ページより薄い。端で切られると痛い。",
    stats: shiftStats(d1, { maxHp: -120, attack: 8, defense: -8, speed: 4, evasion: 6 }),
  }),
  defineEnemy({
    dungeonId: "tower",
    difficulty: 1,
    key: "binding",
    name: "綴じ糸",
    flavor: "紙より硬い。ほどけるまで、正面で受ける。",
    stats: shiftStats(d1, { maxHp: 140, attack: -6, defense: 8, speed: -4, evasion: -6 }),
  }),

  defineEnemy({
    dungeonId: "tower",
    difficulty: 2,
    key: "clock",
    name: "逆さ時計",
    flavor: "こちらの素早さを削り、行動回数を奪いにくる。",
    stats: d2,
    skills: [
      {
        id: "clock-hand",
        name: "秒針",
        trigger: { type: "every_attacks", n: 3 },
        effects: [
          { op: "debuff", stat: "speed", mode: "mul", value: -0.15, duration: 2, name: "遅れ" },
          { op: "damage", ref: "attack", mult: 0.8 },
        ],
      },
    ],
  }),
  defineEnemy({
    dungeonId: "tower",
    difficulty: 2,
    key: "pendulum",
    name: "振り子",
    flavor: "素早さは奪わない。振れるたびに、まっすぐ打つ。",
    stats: shiftStats(d2, { maxHp: 80, attack: 6, magic: -12, speed: -6, evasion: -4 }),
    skills: [
      {
        id: "pendulum-swing",
        name: "振撃",
        trigger: { type: "every_attacks", n: 4 },
        effects: [{ op: "damage", ref: "attack", mult: 1.35 }],
      },
    ],
  }),
  defineEnemy({
    dungeonId: "tower",
    difficulty: 2,
    key: "gear",
    name: "空歯車",
    flavor: "技はない。噛み合うまでが速く、歯は細い。",
    stats: shiftStats(d2, { maxHp: -100, attack: 4, defense: -6, speed: 4 }),
  }),

  defineEnemy({
    dungeonId: "tower",
    difficulty: 3,
    key: "librarian",
    name: "星の司書",
    flavor: "禁書で魔力攻撃を足してくる。",
    stats: d3,
    skills: [
      {
        id: "librarian-book",
        name: "禁書",
        trigger: { type: "every_attacks", n: 4 },
        effects: [{ op: "damage", ref: "magic", mult: 1.3 }],
      },
    ],
  }),
  defineEnemy({
    dungeonId: "tower",
    difficulty: 3,
    key: "index",
    name: "索引",
    flavor: "本は開かない。行の端で、短く切ってくる。",
    stats: shiftStats(d3, { maxHp: -120, attack: 8, magic: -16, speed: 3, evasion: 4 }),
    skills: [
      {
        id: "index-cut",
        name: "行切り",
        trigger: { type: "every_attacks", n: 3 },
        effects: [{ op: "damage", ref: "attack", mult: 1.15 }],
      },
    ],
  }),
  defineEnemy({
    dungeonId: "tower",
    difficulty: 3,
    key: "shelf",
    name: "倒れる棚",
    flavor: "技はない。崩れるまで、司書より厚い。",
    stats: shiftStats(d3, { maxHp: 160, attack: -8, defense: 8, speed: -4, evasion: -6 }),
  }),

  defineEnemy({
    dungeonId: "tower",
    difficulty: 4,
    key: "knight",
    name: "塔の騎士",
    flavor: "盾を合わせた打撃。長く殴り合うと盾が厚い。",
    stats: d4,
    skills: [
      {
        id: "knight-bash",
        name: "盾撃",
        trigger: { type: "every_attacks", n: 4 },
        effects: [
          { op: "shield", ref: "defense", mult: 0.6 },
          { op: "damage", ref: "attack", mult: 1.1 },
        ],
      },
    ],
  }),
  defineEnemy({
    dungeonId: "tower",
    difficulty: 4,
    key: "squire",
    name: "見習いの槍",
    flavor: "盾は持たない。槍の間合いだけが長い。",
    stats: shiftStats(d4, { maxHp: -140, attack: 8, defense: -10, speed: 4 }),
    skills: [
      {
        id: "squire-thrust",
        name: "突き",
        trigger: { type: "every_attacks", n: 3 },
        effects: [{ op: "damage", ref: "attack", mult: 1.25 }],
      },
    ],
  }),
  defineEnemy({
    dungeonId: "tower",
    difficulty: 4,
    key: "gate",
    name: "閉じた扉",
    flavor: "技はない。開くまで、騎士より硬い。",
    stats: shiftStats(d4, { maxHp: 180, attack: -10, defense: 10, speed: -4 }),
  }),

  defineEnemy({
    dungeonId: "tower",
    difficulty: 5,
    key: "warden",
    name: "最上階の番人",
    flavor: "星を食い、こちらの時間を剝がす。ここが現在の最奥。",
    stats: d5,
    skills: [
      {
        id: "warden-star",
        name: "星喰い",
        trigger: { type: "every_attacks", n: 3 },
        effects: [{ op: "damage", ref: "magic", mult: 1.35 }],
      },
      {
        id: "warden-time",
        name: "時間剝離",
        trigger: { type: "every_attacks", n: 5 },
        effects: [
          { op: "debuff", stat: "speed", mode: "mul", value: -0.25, duration: 2, name: "時間剝離" },
          { op: "damage", ref: "attack", mult: 1.2 },
        ],
      },
    ],
  }),
  defineEnemy({
    dungeonId: "tower",
    difficulty: 5,
    key: "bell",
    name: "塔の鐘",
    flavor: "時間は剝がさない。鳴る間隔で、塔ごと震える。",
    stats: shiftStats(d5, { maxHp: 160, attack: 6, magic: -20, defense: 6, speed: -4 }),
    skills: [
      {
        id: "bell-peal",
        name: "撞音",
        trigger: { type: "every_attacks", n: 4 },
        effects: [{ op: "damage", ref: "attack", mult: 1.45 }],
      },
    ],
  }),
  defineEnemy({
    dungeonId: "tower",
    difficulty: 5,
    key: "spire",
    name: "尖塔そのもの",
    flavor: "技はない。最上階の床が、番人より厚い。",
    stats: shiftStats(d5, { maxHp: 220, attack: -12, defense: 12, speed: -5, evasion: -6 }),
  }),
];
