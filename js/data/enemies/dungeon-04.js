/**
 * 赤熱坑道の敵。
 * 追記方法は dungeon-01.js と同じ。dungeonId は "mine"。
 */
import { defineEnemy } from "./helper.js";

export const mineEnemies = [
  defineEnemy({
    dungeonId: "mine",
    difficulty: 1,
    name: "熱を持つコウモリ",
    flavor: "坑道の入口。速い。",
    stats: { maxHp: 620, attack: 40, defense: 28, magic: 26, speed: 18, accuracy: 118, evasion: 14, critRate: 10, critDamage: 170 },
  }),
  defineEnemy({
    dungeonId: "mine",
    difficulty: 2,
    name: "溶岩スライム",
    flavor: "遅いが、防御が高い。",
    stats: { maxHp: 780, attack: 36, defense: 40, magic: 22, speed: 10, accuracy: 108, evasion: 5, critRate: 6, critDamage: 160 },
  }),
  defineEnemy({
    dungeonId: "mine",
    difficulty: 3,
    name: "坑道の鉱兵",
    flavor: "つるはしがそのまま攻撃力。",
    stats: { maxHp: 700, attack: 48, defense: 30, magic: 20, speed: 16, accuracy: 120, evasion: 10, critRate: 12, critDamage: 180 },
  }),
  defineEnemy({
    dungeonId: "mine",
    difficulty: 4,
    name: "炎の精",
    flavor: "魔力の熱線を撃つ。魔法寄り。",
    stats: { maxHp: 640, attack: 34, defense: 24, magic: 52, speed: 18, accuracy: 124, evasion: 14, critRate: 14, critDamage: 190 },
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
    difficulty: 5,
    name: "坑道の核",
    flavor: "鎧をまとい、近い間隔で爆砕してくる。",
    stats: { maxHp: 980, attack: 52, defense: 36, magic: 44, speed: 16, accuracy: 122, evasion: 12, critRate: 14, critDamage: 190 },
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
];
