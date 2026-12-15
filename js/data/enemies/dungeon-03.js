/**
 * 毒霧の沼の敵。難易度ごとに3体。出現は1戦につき1体。
 * 追記方法は dungeon-01.js と同じ。dungeonId は "swamp"。
 */
import { defineEnemy, shiftStats } from "./helper.js";

const d1 = { maxHp: 380, attack: 30, defense: 20, magic: 18, speed: 15, accuracy: 110, evasion: 12, critRate: 7, critDamage: 160 };
const d2 = { maxHp: 420, attack: 26, defense: 20, magic: 34, speed: 12, accuracy: 108, evasion: 8, critRate: 6, critDamage: 155 };
const d3 = { maxHp: 360, attack: 32, defense: 18, magic: 24, speed: 17, accuracy: 118, evasion: 18, critRate: 9, critDamage: 165 };
const d4 = { maxHp: 320, attack: 34, defense: 14, magic: 16, speed: 22, accuracy: 124, evasion: 30, critRate: 14, critDamage: 170 };
const d5 = { maxHp: 640, attack: 36, defense: 26, magic: 36, speed: 15, accuracy: 116, evasion: 12, critRate: 11, critDamage: 175 };

export const swampEnemies = [
  defineEnemy({
    dungeonId: "swamp",
    difficulty: 1,
    key: "frog",
    name: "霧ガエル",
    flavor: "沼の入口。まだ毒は吐かない。",
    stats: d1,
  }),
  defineEnemy({
    dungeonId: "swamp",
    difficulty: 1,
    key: "leech",
    name: "沼ヒル",
    flavor: "遅い。張り付いているあいだ、なかなか切れない。",
    stats: shiftStats(d1, { maxHp: 50, attack: -4, defense: 4, speed: -4, evasion: -4 }),
  }),
  defineEnemy({
    dungeonId: "swamp",
    difficulty: 1,
    key: "skimmer",
    name: "水走り",
    flavor: "水面を蹴る。ガエルより脆く、ガエルより速い。",
    stats: shiftStats(d1, { maxHp: -50, attack: 4, speed: 4, evasion: 6 }),
  }),

  defineEnemy({
    dungeonId: "swamp",
    difficulty: 2,
    key: "amoeba",
    name: "毒アメーバ",
    flavor: "通常攻撃の合間に、防御を通した毒を残す。",
    stats: d2,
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
    difficulty: 2,
    key: "bubble",
    name: "泡の塊",
    flavor: "毒は吐かない。弾けるときに、まとめて痛い。",
    stats: shiftStats(d2, { maxHp: -40, attack: 6, magic: -10, speed: 2 }),
    skills: [
      {
        id: "bubble-pop",
        name: "破裂",
        trigger: { type: "every_attacks", n: 4 },
        effects: [{ op: "damage", ref: "attack", mult: 1.35 }],
      },
    ],
  }),
  defineEnemy({
    dungeonId: "swamp",
    difficulty: 2,
    key: "mud",
    name: "沈む泥",
    flavor: "技はない。足を取られて、殴られる。",
    stats: shiftStats(d2, { maxHp: 60, attack: -2, defense: 6, speed: -3 }),
  }),

  defineEnemy({
    dungeonId: "swamp",
    difficulty: 3,
    key: "lantern",
    name: "沼ランタン",
    flavor: "光に誘われて近づくと、回避されて殴られる。",
    stats: d3,
  }),
  defineEnemy({
    dungeonId: "swamp",
    difficulty: 3,
    key: "wick",
    name: "芯だけの灯",
    flavor: "ランタンより小さい。炎が近い。",
    stats: shiftStats(d3, { maxHp: -50, attack: 5, magic: 6, evasion: -4, speed: 2 }),
  }),
  defineEnemy({
    dungeonId: "swamp",
    difficulty: 3,
    key: "post",
    name: "朽ちた杭",
    flavor: "動かないように見えて、こちらが当たる。硬い。",
    stats: shiftStats(d3, { maxHp: 70, attack: -4, defense: 8, speed: -5, evasion: -8 }),
  }),

  defineEnemy({
    dungeonId: "swamp",
    difficulty: 4,
    key: "mosquito",
    name: "巨大蚊",
    flavor: "とても速く、とてもよく避ける。命中が低いと当たらない。",
    stats: d4,
  }),
  defineEnemy({
    dungeonId: "swamp",
    difficulty: 4,
    key: "dragonfly",
    name: "沼トンボ",
    flavor: "蚊ほどは避けない。針の代わりに、翼で打つ。",
    stats: shiftStats(d4, { maxHp: 40, attack: 2, defense: 4, speed: -4, evasion: -10 }),
  }),
  defineEnemy({
    dungeonId: "swamp",
    difficulty: 4,
    key: "gnat",
    name: "群れの核",
    flavor: "さらに速い。一匹分の体力しかない。",
    stats: shiftStats(d4, { maxHp: -40, attack: -2, speed: 4, evasion: 6, accuracy: 6 }),
  }),

  defineEnemy({
    dungeonId: "swamp",
    difficulty: 5,
    key: "lord",
    name: "沼の主",
    flavor: "毒を撒き、自分の傷を泥で塞ぐ。",
    stats: d5,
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
  defineEnemy({
    dungeonId: "swamp",
    difficulty: 5,
    key: "maw",
    name: "底の大口",
    flavor: "再生しない。口が開く間隔で、まとめて食う。",
    stats: shiftStats(d5, { maxHp: -80, attack: 8, magic: -10, defense: -4, speed: 2 }),
    skills: [
      {
        id: "maw-gulp",
        name: "丸呑み",
        trigger: { type: "every_attacks", n: 4 },
        effects: [{ op: "damage", ref: "attack", mult: 1.5 }],
      },
    ],
  }),
  defineEnemy({
    dungeonId: "swamp",
    difficulty: 5,
    key: "isle",
    name: "浮き島",
    flavor: "技はない。沼の地面だと思って踏むと、殴られる。",
    stats: shiftStats(d5, { maxHp: 90, attack: -6, defense: 10, speed: -4 }),
  }),
];
