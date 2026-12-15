import { dungeons } from "../data/dungeons.js";
import { getEnemy } from "../data/enemies/index.js";
import { getSkillByDrop } from "../data/skills/index.js";
import { clearedCount, isDifficultyCleared, isDungeonUnlocked, isFullyCleared } from "../game/clears.js";
import { describeEffects, triggerLabel } from "../describe.js";
import { STAT_LABEL } from "../labels.js";
import { esc, pct } from "./format.js";

const SHOWN = ["maxHp", "attack", "defense", "magic", "speed", "accuracy", "evasion", "critRate", "critDamage"];

export function viewDungeon(save) {
  const cards = dungeons.map((dungeon, index) => {
    const unlocked = isDungeonUnlocked(save, dungeon.id);
    const full = isFullyCleared(save, dungeon.id);
    const count = clearedCount(save, dungeon.id);
    const rows = [1, 2, 3, 4, 5].map((difficulty) => difficultyRow(save, dungeon, difficulty, unlocked)).join("");
    return `
      <article class="dungeon ${unlocked ? "" : "is-locked"} ${full ? "is-complete" : ""}">
        <header>
          <p class="eyebrow">${index + 1}番目${full ? "　完全踏破" : ""}</p>
          <h3>${esc(dungeon.name)}</h3>
          <p>${esc(dungeon.blurb)}</p>
          <p class="muted">${unlocked ? `踏破 ${count}/5　ドロップは勝利時だけ` : "前のダンジョンを5段階すべて勝つと開く"}</p>
        </header>
        <div class="diff-list">${rows}</div>
      </article>
    `;
  }).join("");
  return `
    <section class="panel">
      <header class="panel-head">
        <h2>ダンジョン</h2>
        <p>挑むと、その場で最後まで戦い、ログが出る。もう一度同じ相手か、戻るかを選べる。</p>
      </header>
      ${cards}
    </section>
  `;
}

function difficultyRow(save, dungeon, difficulty, unlocked) {
  const enemy = getEnemy(dungeon.id, difficulty);
  const skill = getSkillByDrop(dungeon.id, difficulty);
  const owned = Boolean(save.owned[skill?.id]);
  const cleared = isDifficultyCleared(save, dungeon.id, difficulty);
  const earlierOpen = Array.from({ length: difficulty - 1 }, (_, index) => index + 1)
    .every((step) => isDifficultyCleared(save, dungeon.id, step));
  const suggest = unlocked && !cleared && earlierOpen;
  const rate = dungeon.dropRates[difficulty];
  return `
    <div class="diff ${cleared ? "is-cleared" : ""}">
      <div class="diff-main">
        <strong>難易度 ${difficulty}${cleared ? "　踏破" : ""}</strong>
        <span>${esc(enemy?.name || "???")}</span>
        <span class="muted">報酬 ${owned ? esc(skill.name) : "未発見"}　ドロップ率 ${pct(rate)}</span>
      </div>
      ${unlocked ? `<button type="button" class="${suggest ? "primary" : ""}" data-act="fight" data-dungeon="${esc(dungeon.id)}" data-difficulty="${difficulty}">挑戦</button>` : `<button type="button" disabled>未開放</button>`}
      <details>
        <summary>相手の数値と技</summary>
        <ul class="mini-stats">
          ${SHOWN.map((key) => `<li>${esc(STAT_LABEL[key])} ${esc(enemy.stats[key])}${key === "critRate" || key === "critDamage" ? "%" : ""}</li>`).join("")}
        </ul>
        <p>${esc(enemy.flavor)}</p>
        ${enemy.skills.length ? enemy.skills.map((skillDef) => `
          <p><strong>『${esc(skillDef.name)}』</strong> ${esc(triggerLabel(skillDef.trigger))}</p>
          <ul>${describeEffects(skillDef.effects).map((line) => `<li>${esc(line)}</li>`).join("")}</ul>
        `).join("") : "<p>技はなく、通常攻撃だけ。</p>"}
      </details>
    </div>
  `;
}
