import assert from "node:assert/strict";
import { calcDamage, calcDefenseRate, calcHitRate, resolveCrit } from "../js/formulas.js";

assert.equal(calcDefenseRate(0), 0);
assert.equal(calcDefenseRate(10000), 0.9);
assert.ok(Math.abs(calcDefenseRate(100) - 0.5) < 1e-9);

const noDef = calcDamage({ attackPower: 12, multiplier: 1, critFactor: 1, defense: 0 });
assert.equal(noDef.damage, 12);

const capped = calcDamage({ attackPower: 100, multiplier: 1, critFactor: 1, defense: 10000 });
assert.equal(capped.defenseRate, 0.9);
assert.equal(capped.damage, 10);

const minimum = calcDamage({ attackPower: 0, multiplier: 1, critFactor: 1, defense: 0 });
assert.equal(minimum.damage, 1);

const critFirst = calcDamage({ attackPower: 10, multiplier: 2, critFactor: 1.5, defense: 0 });
assert.equal(critFirst.base, 30);
assert.equal(critFirst.damage, 30);

assert.equal(calcHitRate(100, 0), 100);
assert.equal(calcHitRate(0, 10000), 10);
const mild = calcHitRate(100, 5);
assert.ok(Math.abs(mild - 97.5) < 1e-9);

const crit = resolveCrit(130, 150, 0);
assert.equal(crit.isCrit, true);
assert.equal(crit.rate, 100);
assert.equal(crit.multPercent, 180);
assert.equal(crit.factor, 1.8);
assert.equal(resolveCrit(130, 150, 100).isCrit, false);
assert.equal(resolveCrit(0, 150, 0).isCrit, false);

console.log("ok formulas");
