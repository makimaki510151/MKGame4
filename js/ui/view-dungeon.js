import { dungeons } from "../data/dungeons.js";
import { clearedCount, isDifficultyCleared, isDifficultyOpen, isDungeonUnlocked, isFullyCleared } from "../game/clears.js";
import { esc, pct } from "./format.js";

export function viewDungeon(save) {
  const cards = dungeons.map((dungeon) => renderDungeon(save, dungeon)).join("");
  return `
    <section>
      <header class="page-head">
        <div>
          <h1>出撃</h1>
          <p>難易度1から。まれに強い敵が出て、倒すと次の難易度が開く。</p>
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
  return `
    <article class="mission ${unlocked ? "" : "is-locked"} ${full ? "is-complete" : ""}">
      <div class="mission-top">
        <h2>${esc(dungeon.name)}</h2>
        <span class="pips" aria-label="踏破 ${count}/5">${pips}</span>
      </div>
      <p class="quiet">${esc(dungeon.blurb)}</p>
      ${unlocked ? "" : `<p class="quiet">前のダンジョンを5段階踏破すると開く。</p>`}
      <div class="fight-grid">${fights}</div>
    </article>
  `;
}

function fightCell(save, dungeon, difficulty, dungeonOpen) {
  const open = dungeonOpen && isDifficultyOpen(save, dungeon.id, difficulty);
  const cleared = isDifficultyCleared(save, dungeon.id, difficulty);
  const suggest = open && !cleared;
  return `
    <button type="button" class="stage-btn ${suggest ? "primary" : ""} ${cleared ? "is-cleared" : ""}" data-act="fight" data-dungeon="${esc(dungeon.id)}" data-difficulty="${difficulty}" ${open ? "" : "disabled"}>
      <strong>${difficulty}</strong>
      <small>${open ? pct(dungeon.dropRates[difficulty]) : "閉"}</small>
    </button>
  `;
}
