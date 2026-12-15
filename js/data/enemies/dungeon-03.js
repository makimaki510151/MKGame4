/**
 * 毒霧の沼の敵。
 * 追記方法は dungeon-01.js と同じ。dungeonId は "swamp"。
 */
import { defineEnemy } from "./helper.js";

export const swampEnemies = [
  defineEnemy({
    dungeonId: "swamp",
    difficulty: 1,
    name: "霧ガエル",
    flavor: "沼の入口。まだ毒は吐かない。",
    stats: { maxHp: 380, attack: 30, defense: 20, magic: 18, speed: 15, accuracy: 110, evasion: 12, critRate: 7, critDamage: 160 },
  }),
  defineEnemy({
    dungeonId: "swamp",
    difficulty: 2,
    name: "毒アメーバ",
    flavor: "通常攻撃の合間に、防御を通した毒を残す。",
    stats: { maxHp: 420, attack: 26, defense: 20, magic: 34, speed: 12, accuracy: 108, evasion: 8, critRate: 6, critDamage: 155 },
    skills: [
      {
        id: "amoeba-poison",
        name: "毒液",
        trigger: { type: "every_attacks", n: 3 },
        effects: [{ op: "dot", ref: "magic", mult: 0.45, duration: 3, name: "毒" }],
      },
    ],
  }),
  defineEnemy({
    dungeonId: "swamp",
    difficulty: 3,
    name: "沼ランタン",
    flavor: "光に誘われて近づくと、回避されて殴られる。",
    stats: { maxHp: 360, attack: 32, defense: 18, magic: 24, speed: 17, accuracy: 118, evasion: 18, critRate: 9, critDamage: 165 },
  }),
  defineEnemy({
    dungeonId: "swamp",
    difficulty: 4,
    name: "巨大蚊",
    flavor: "とても速く、とてもよく避ける。命中が低いと当たらない。",
    stats: { maxHp: 320, attack: 34, defense: 14, magic: 16, speed: 22, accuracy: 124, evasion: 30, critRate: 14, critDamage: 170 },
  }),
  defineEnemy({
    dungeonId: "swamp",
    difficulty: 5,
    name: "沼の主",
    flavor: "毒を撒き、自分の傷を泥で塞ぐ。",
    stats: { maxHp: 640, attack: 36, defense: 26, magic: 36, speed: 15, accuracy: 116, evasion: 12, critRate: 11, critDamage: 175 },
    skills: [
      {
        id: "swamp-lord-regen",
        name: "泥の再生",
        trigger: { type: "every_attacks", n: 5 },
        effects: [{ op: "heal", maxHpRate: 0.06 }],
      },
      {
        id: "swamp-lord-fog",
        name: "毒霧",
        trigger: { type: "every_attacks", n: 4 },
        effects: [{ op: "dot", ref: "magic", mult: 0.35, duration: 3, name: "毒霧" }],
      },
    ],
  }),
];
