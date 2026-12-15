import assert from "node:assert/strict";
import { createCombatant, runBattle } from "../js/battle/engine.js";
import { applyDamage, effectiveStat } from "../js/battle/effects.js";
import { createRng } from "../js/rng.js";

function rng() {
  return createRng(() => 0.99);
}

function stats(extra = {}) {
  return {
    maxHp: 100000,
    attack: 0,
    defense: 0,
    magic: 0,
    speed: 10,
    accuracy: 5000,
    evasion: 0,
    critRate: 0,
    critDamage: 150,
    ...extra,
  };
}

function fight(playerStats, enemyStats, skills = [], maxActions = 30) {
  const player = createCombatant({ name: "あなた", side: "player", stats: stats(playerStats), skills });
  const enemy = createCombatant({ name: "的", side: "enemy", stats: stats(enemyStats), skills: [] });
  return runBattle({ player, enemy, rng: rng(), maxActions });
}

const fast = fight({ speed: 20 }, { speed: 10, maxHp: 1000000 }, [], 99);
assert.equal(fast.playerActions, 66);
assert.equal(fast.enemyActions, 33);

const slow = fight({ speed: 10 }, { speed: 20, maxHp: 1000000 }, [], 99);
assert.equal(slow.playerActions, 33);
assert.equal(slow.enemyActions, 66);

const tied = fight({ speed: 10 }, { speed: 10 }, [], 100);
assert.equal(tied.playerActions, 50);
assert.equal(tied.enemyActions, 50);

const shield = fight(
  { maxHp: 100, speed: 10, attack: 0 },
  { maxHp: 100, speed: 10, attack: 10 },
  [{ id: "sh", name: "盾", trigger: { type: "every_attacks", n: 1 }, effects: [{ op: "shield", flat: 30 }] }],
  3,
);
assert.equal(shield.player.damageTaken, 10);
assert.equal(shield.player.hp, 100);
assert.ok(shield.log.some((line) => line.text.includes("シールド20が0になった")));

const marked = fight(
  { speed: 30, attack: 0 },
  { speed: 1, defense: 40, maxHp: 100 },
  [{ id: "mk", name: "印", trigger: { type: "every_attacks", n: 1 }, effects: [{ op: "mark", markId: "kanpa", name: "看破", duration: 4 }] }],
  4,
);
assert.equal(marked.enemy.damageTaken, marked.playerActions);
assert.equal(effectiveStat(marked.enemy, "defense"), 40);
assert.ok(marked.enemy.statuses.some((status) => status.kind === "mark" && status.markId === "kanpa"));

const combo = fight(
  { speed: 30, attack: 0, magic: 0 },
  { speed: 1, defense: 0, maxHp: 5000 },
  [
    {
      id: "mk",
      name: "印",
      trigger: { type: "every_attacks", n: 1 },
      effects: [{ op: "mark", markId: "lacer", name: "裂傷", duration: 4 }],
    },
    {
      id: "eat",
      name: "破り",
      trigger: { type: "every_attacks", n: 1 },
      effects: [
        {
          op: "ifMark",
          markIds: ["lacer"],
          consume: true,
          then: [{ op: "damage", flat: 40, ref: "magic", mult: 0 }],
        },
      ],
    },
  ],
  4,
);
assert.equal(combo.enemy.damageTaken, combo.playerActions * 41);
assert.equal(combo.enemy.statuses.some((status) => status.kind === "mark"), false);

const unit = { hp: 10, shield: 5, damageTaken: 0 };
const rec = applyDamage(unit, 100);
assert.equal(rec.taken, 15);
assert.equal(unit.hp, 0);
assert.equal(unit.shield, 0);
assert.equal(unit.damageTaken, 15);

console.log("ok battle");
