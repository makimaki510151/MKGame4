import { dungeons } from "../data/dungeons.js";
import { enemiesAt } from "../data/enemies/index.js";
import { getSkillByDrop } from "../data/skills/index.js";
import { clearedCount, isDifficultyCleared, isDungeonUnlocked, isFullyCleared } from "../game/clears.js";
import { describeEffects, triggerLabel } from "../describe.js";
import { STAT_LABEL } from "../labels.js";
import { esc, pct } from "./format.js";

const SHOWN = ["maxHp", "attack", "defense", "magic", "speed", "accuracy", "evasion", "critRate", "critDamage"];

export function viewDungeon(save) {
  const cards = dungeons.map((dungeon) => renderDungeon(save, dungeon)).join("");
  return `
    <section>
      <header class="page-head">
        <div>
          <h1>出撃</h1>
          <p>同じ難易度でも、出る敵は毎回1体。候補からランダム。</p>
        </div>
      </header>
      ${cards}
    </section>
  `;
}

function renderDungeon(save, dungeon) {
  const unlocked = isDungeonUnlocked(save, dungeon.id);
  const full = isFullyCleared(save, dungeon.id);
  const count = clearedCount(save, dungeon.id);
  const pips = [1, 2, 3, 4, 5]
    .map((difficulty) => `<i class="${isDifficultyCleared(save, dungeon.id, difficulty) ? "on" : ""}"></i>`)
    .join("");
  const fights = [1, 2, 3, 4, 5].map((difficulty) => fightCell(save, dungeon, difficulty, unlocked)).join("");
  const roster = [1, 2, 3, 4, 5].map((difficulty) => rosterBlock(dungeon, difficulty)).join("");
  return `
    <article class="mission ${unlocked ? "" : "is-locked"} ${full ? "is-complete" : ""}">
      <div class="mission-top">
        <h2>${esc(dungeon.name)}</h2>
        <span class="pips" aria-label="踏破 ${count}/5">${pips}</span>
      </div>
      <p class="quiet">${esc(dungeon.blurb)}</p>
      ${unlocked ? "" : `<p class="quiet">前のダンジョンを5段階勝つと開く。</p>`}
      <div class="fight-grid">${fights}</div>
      <details class="roster">
        <summary>出現する敵</summary>
        ${roster}
      </details>
    </article>
  `;
}

function fightCell(save, dungeon, difficulty, unlocked) {
  const skill = getSkillByDrop(dungeon.id, difficulty);
  const owned = Boolean(save.owned[skill?.id]);
  const cleared = isDifficultyCleared(save, dungeon.id, difficulty);
  const earlierOpen = Array.from({ length: difficulty - 1 }, (_, index) => index + 1)
    .every((step) => isDifficultyCleared(save, dungeon.id, step));
  const suggest = unlocked && !cleared && earlierOpen;
  const pool = enemiesAt(dungeon.id, difficulty);
  const reward = owned ? skill.name : "未発見";
  const hint = `${pool.map((enemy) => enemy.name).join("、")}。報酬 ${reward}。ドロップ率 ${pct(dungeon.dropRates[difficulty])}`;
  return `
    <button type="button" class="stage-btn ${suggest ? "primary" : ""} ${cleared ? "is-cleared" : ""}" data-act="fight" data-dungeon="${esc(dungeon.id)}" data-difficulty="${difficulty}" title="${esc(hint)}" ${unlocked ? "" : "disabled"}>
      <strong>${difficulty}</strong>
      <small>${pool.length}体</small>
      <small>${pct(dungeon.dropRates[difficulty])}</small>
    </button>
  `;
}

function rosterBlock(dungeon, difficulty) {
  const pool = enemiesAt(dungeon.id, difficulty);
  return `
    <div class="diff">
      <p><strong>難易度 ${difficulty}</strong></p>
      ${pool.map((enemy) => renderEnemy(enemy)).join("")}
    </div>
  `;
}

function renderEnemy(enemy) {
  return `
    <div class="enemy-block">
      <p><strong>${esc(enemy.name)}</strong></p>
      <ul class="mini-stats">
        ${SHOWN.map((key) => `<li><span>${esc(STAT_LABEL[key])}</span><strong>${esc(enemy.stats[key])}${key === "critRate" || key === "critDamage" ? "%" : ""}</strong></li>`).join("")}
      </ul>
      <p class="quiet">${esc(enemy.flavor)}</p>
      ${enemy.skills.length ? enemy.skills.map((skillDef) => `
        <p><strong>『${esc(skillDef.name)}』</strong> ${esc(triggerLabel(skillDef.trigger))}</p>
        <ul class="effect-list">${describeEffects(skillDef.effects).map((line) => `<li>${esc(line)}</li>`).join("")}</ul>
      `).join("") : "<p class='quiet'>技はなく、通常攻撃だけ。</p>"}
    </div>
  `;
}
