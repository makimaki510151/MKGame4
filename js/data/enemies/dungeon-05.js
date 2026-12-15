/**
 * 虚ろの塔の敵。いまのデータでは最後のダンジョン。
 * 追記方法は dungeon-01.js と同じ。dungeonId は "tower"。
 * さらに奥を足すときは、dungeons.js でこの下に新しいダンジョンを置く。
 */
import { defineEnemy } from "./helper.js";

export const towerEnemies = [
  defineEnemy({
    dungeonId: "tower",
    difficulty: 1,
    name: "虚ろなページ",
    flavor: "紙のようで、数値はもう坑道より上。",
    stats: { maxHp: 900, attack: 52, defense: 36, magic: 36, speed: 20, accuracy: 126, evasion: 16, critRate: 12, critDamage: 180 },
  }),
  defineEnemy({
    dungeonId: "tower",
    difficulty: 2,
    name: "逆さ時計",
    flavor: "こちらの素早さを削り、行動回数を奪いにくる。",
    stats: { maxHp: 980, attack: 48, defense: 38, magic: 46, speed: 26, accuracy: 130, evasion: 18, critRate: 12, critDamage: 185 },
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
    difficulty: 3,
    name: "星の司書",
    flavor: "禁書で魔力攻撃を足してくる。",
    stats: { maxHp: 1100, attack: 54, defense: 40, magic: 58, speed: 20, accuracy: 132, evasion: 16, critRate: 14, critDamage: 190 },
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
    difficulty: 4,
    name: "塔の騎士",
    flavor: "盾を合わせた打撃。長く殴り合うと盾が厚い。",
    stats: { maxHp: 1300, attack: 62, defense: 48, magic: 28, speed: 18, accuracy: 124, evasion: 12, critRate: 14, critDamage: 190 },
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
    difficulty: 5,
    name: "最上階の番人",
    flavor: "星を食い、こちらの時間を剝がす。ここが現在の最奥。",
    stats: { maxHp: 1700, attack: 70, defense: 46, magic: 64, speed: 20, accuracy: 136, evasion: 16, critRate: 16, critDamage: 200 },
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
];
