/**
 * 湿った洞窟の敵。難易度 1〜5 を1体ずつ。
 *
 * 追記: 配列に足すだけでは戦闘に出ない。difficulty が 1〜5 のどれかと一致したとき、
 * その難易度の敵として使われる。同じ難易度を2体書くと、validate がエラーにする。
 * 数値の目安は tests/sim.mjs を `npm run sim` で見て調整する。
 */
import { defineEnemy } from "./helper.js";

export const caveEnemies = [
  defineEnemy({
    dungeonId: "cave",
    difficulty: 1,
    name: "水ぶくれスライム",
    flavor: "当たっても、まだ余裕がある相手。",
    stats: { maxHp: 102, attack: 11, defense: 5, magic: 4, speed: 10, accuracy: 96, evasion: 5, critRate: 4, critDamage: 145 },
  }),
  defineEnemy({
    dungeonId: "cave",
    difficulty: 2,
    name: "洞窟コウモリ",
    flavor: "素早い。こちらの行動が遅れると、殴られる回数が多い。",
    stats: { maxHp: 84, attack: 14, defense: 4, magic: 5, speed: 16, accuracy: 108, evasion: 16, critRate: 8, critDamage: 155 },
  }),
  defineEnemy({
    dungeonId: "cave",
    difficulty: 3,
    name: "錆びた骸骨",
    flavor: "打撃が素直に痛い。",
    stats: { maxHp: 140, attack: 16, defense: 10, magic: 6, speed: 11, accuracy: 100, evasion: 6, critRate: 6, critDamage: 150 },
  }),
  defineEnemy({
    dungeonId: "cave",
    difficulty: 4,
    name: "苔むすゴーレム",
    flavor: "硬い。ときどき岩の膜で攻撃を受け止める。",
    stats: { maxHp: 210, attack: 15, defense: 22, magic: 6, speed: 7, accuracy: 92, evasion: 3, critRate: 4, critDamage: 145 },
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
    difficulty: 5,
    name: "洞窟のヌシ",
    flavor: "この洞窟の主。3回に1回、重い一撃を載せる。",
    stats: { maxHp: 280, attack: 19, defense: 14, magic: 10, speed: 12, accuracy: 104, evasion: 8, critRate: 9, critDamage: 165 },
    skills: [
      {
        id: "nushi-smash",
        name: "重い一撃",
        trigger: { type: "every_attacks", n: 3 },
        effects: [{ op: "damage", ref: "attack", mult: 1.65 }],
      },
    ],
  }),
];
