import assert from "node:assert/strict";
import { createRng } from "../js/rng.js";
import { createSave } from "../js/storage.js";
import { deriveBaseStats } from "../js/progress.js";
import { challenge } from "../js/game/challenge.js";
import { viewStatus } from "../js/ui/view-status.js";
import { viewDungeon } from "../js/ui/view-dungeon.js";
import { viewEquip } from "../js/ui/view-equip.js";
import { viewCodex } from "../js/ui/view-codex.js";
import { viewBattle, viewHistory } from "../js/ui/view-battle.js";

const save = createSave();
const stats = deriveBaseStats(1, 0);
const pages = [
  viewStatus(save, stats),
  viewDungeon(save),
  viewEquip(save),
  viewCodex(save, "all"),
  viewHistory(save),
  viewBattle(null, { detail: true, reviewing: false }),
];
for (const html of pages) {
  assert.equal(html.includes("undefined"), false);
  assert.equal(html.includes("null"), false);
}
assert.ok(viewDungeon(save).includes("湿った洞窟"));
assert.ok(viewDungeon(save).includes("岩の膜"));
assert.ok(viewCodex(save, "cave").includes("未発見"));
assert.ok(!viewCodex(save, "all").includes("斬撃の残響"));

const fought = challenge(save, "cave", 1, { persist: false, rng: createRng(() => 0.2), now: 0 });
assert.ok(fought.log.length > 8);
assert.ok(fought.xpApplied >= 7 && fought.xpApplied <= 12);
assert.equal(fought.log.some((line) => String(line.text).includes("undefined")), false);
const battleHtml = viewBattle(fought, { detail: true, reviewing: false });
assert.equal(battleHtml.includes("undefined"), false);
assert.ok(battleHtml.includes("もう一度戦う"));

console.log("ok ui");
