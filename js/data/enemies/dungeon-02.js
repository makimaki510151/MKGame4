/**
 * 崩れ祠の敵。
 * 追記方法は dungeon-01.js と同じ。dungeonId は "shrine" で固定する。
 */
import { defineEnemy } from "./helper.js";

export const shrineEnemies = [
  defineEnemy({
    dungeonId: "shrine",
    difficulty: 1,
    name: "迷いネズミ",
    flavor: "小さいが、洞窟の相手より一回り強い。",
    stats: { maxHp: 240, attack: 22, defense: 14, magic: 10, speed: 14, accuracy: 106, evasion: 12, critRate: 6, critDamage: 155 },
  }),
  defineEnemy({
    dungeonId: "shrine",
    difficulty: 2,
    name: "石の守護像",
    flavor: "ゴーレムよりさらに硬い。膜も張る。",
    stats: { maxHp: 320, attack: 20, defense: 30, magic: 8, speed: 8, accuracy: 96, evasion: 4, critRate: 5, critDamage: 150 },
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
    difficulty: 3,
    name: "祠の巫女",
    flavor: "攻撃は細かいが、定期的に自分を癒やす。",
    stats: { maxHp: 260, attack: 18, defense: 14, magic: 28, speed: 14, accuracy: 112, evasion: 10, critRate: 6, critDamage: 155 },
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
    difficulty: 4,
    name: "呪われた鎧",
    flavor: "防御と攻撃が両方高い。",
    stats: { maxHp: 340, attack: 28, defense: 20, magic: 12, speed: 12, accuracy: 108, evasion: 6, critRate: 10, critDamage: 165 },
  }),
  defineEnemy({
    dungeonId: "shrine",
    difficulty: 5,
    name: "祠の主",
    flavor: "怒りで攻撃が上がり、そのあと殴ってくる。",
    stats: { maxHp: 430, attack: 30, defense: 20, magic: 22, speed: 14, accuracy: 114, evasion: 9, critRate: 12, critDamage: 175 },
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
];
