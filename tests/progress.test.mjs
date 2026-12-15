import assert from "node:assert/strict";
import { createRng } from "../js/rng.js";
import { applyGrowth } from "../js/data/growth.js";
import { BASE_STATS, deriveBaseStats, grantXp, rebirth } from "../js/progress.js";
import { createSave, skillSlotCount } from "../js/storage.js";
import { applyBattleRewards } from "../js/game/rewards.js";
import { validateData } from "../js/validate.js";
import { expandEffects, getSkill } from "../js/data/skills/index.js";

const errors = validateData();
assert.deepEqual(errors, [], errors.join("\n"));

const grown = deriveBaseStats(2, 0);
assert.equal(grown.maxHp, BASE_STATS.maxHp + 6);
assert.equal(grown.attack, BASE_STATS.attack + 2);
assert.equal(grown.defense, BASE_STATS.defense + 2);
assert.equal(grown.magic, BASE_STATS.magic);
assert.equal(grown.speed, BASE_STATS.speed);

const manual = { ...BASE_STATS };
applyGrowth(manual, 10);
const reborn = deriveBaseStats(1, 1);
for (const key of ["maxHp", "attack", "defense", "magic", "speed", "accuracy", "evasion"]) {
  assert.equal(reborn[key], manual[key], key);
}
assert.equal(reborn.critRate, BASE_STATS.critRate);

const leveling = createSave();
leveling.xp = 95;
const events = grantXp(leveling, 10);
assert.equal(leveling.level, 2);
assert.equal(leveling.xp, 5);
assert.equal(events[0].type, "levelup");
assert.deepEqual(events[0].gains.map((gain) => gain.stat), ["maxHp", "attack", "defense"]);

const capped = createSave();
capped.level = 100;
capped.xp = 0;
assert.equal(grantXp(capped, 12)[0].type, "capped");
assert.equal(capped.xp, 0);
assert.equal(rebirth(capped), true);
assert.equal(capped.level, 1);
assert.equal(capped.rebirths, 1);

const save = createSave();
const rng = createRng(() => 0);
const win = {
  victory: true,
  timeout: false,
  boss: true,
  log: [{ k: "system", text: "勝利。" }],
  playerDamageTaken: 4,
  enemyDamageTaken: 8,
  playerActions: 3,
  enemyActions: 2,
};
const plainSave = createSave();
const plain = applyBattleRewards(plainSave, { ...win, boss: false }, "cave", 1, rng);
assert.equal(plain.drop.skillId, "cave_echo");
assert.equal(plain.bossKill, false);
assert.equal(plainSave.clears.cave, undefined);

const first = applyBattleRewards(save, win, "cave", 1, rng);
assert.equal(first.xpApplied, 10);
assert.equal(first.drop.skillId, "cave_echo");
assert.equal(first.drop.first, true);
assert.equal(save.owned.cave_echo.drops, 1);
assert.equal(save.clears.cave[1], true);
assert.equal(first.bossKill, true);
assert.equal(first.unlockedDifficulty, 2);
assert.equal(save.xp, 10);

save.clears.cave = { 1: true, 2: true, 3: true, 4: true };
const full = applyBattleRewards(save, win, "cave", 5, rng);
assert.equal(full.justFull, true);
assert.equal(full.unlockedDungeon.name, "崩れ祠");
assert.equal(full.slotCount, 6);
assert.equal(skillSlotCount(save), 6);
assert.equal(save.equipped.length, 6);

const again = applyBattleRewards(save, win, "cave", 5, rng);
assert.equal(again.justFull, false);
assert.equal(skillSlotCount(save), 6);

const loseSave = createSave();
const lost = applyBattleRewards(
  loseSave,
  { ...win, victory: false },
  "cave",
  1,
  rng,
);
assert.equal(lost.xpApplied, 7);
assert.equal(lost.drop, null);
assert.equal(loseSave.clears.cave, undefined);

const echo = getSkill("cave_echo");
assert.equal(expandEffects(echo, 9).length, echo.effects.length);
assert.ok(expandEffects(echo, 10).length > echo.effects.length);
assert.equal(expandEffects(echo, 1000).length, echo.effects.length + 3);

console.log("ok progress");
