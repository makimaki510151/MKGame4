import { dungeons } from "../data/dungeons.js";
import { MARKS } from "../data/marks.js";
import { getSkillByDrop, skills, skillsThatApply, skillsThatConsume, walkEffects } from "../data/skills/index.js";
import { describeEffects, triggerLabel, typeLabel } from "../describe.js";
import { esc, pct } from "./format.js";

export function viewCodex(save, filter) {
  const ownedCount = skills.filter((skill) => save.owned[skill.id]).length;
  const filters = [`<button type="button" data-act="codex" data-dungeon="all" class="${filter === "all" ? "is-on" : ""}">すべて</button>`]
    .concat(dungeons.map((dungeon) => `<button type="button" data-act="codex" data-dungeon="${esc(dungeon.id)}" class="${filter === dungeon.id ? "is-on" : ""}">${esc(dungeon.name)}</button>`))
    .join("");
  const body = dungeons
    .filter((dungeon) => filter === "all" || filter === dungeon.id)
    .map((dungeon) => renderDungeon(save, dungeon))
    .join("");
  return `
    <section class="panel">
      <header class="panel-head">
        <h2>スキル図鑑</h2>
        <p>入手すると登録される。${ownedCount} / ${skills.length}。詳細、ドロップ率、ドロップ回数、解放済みの追加効果が見られる。未解放の追加効果は、中身が決まっていても ??? のまま。</p>
      </header>
      <div class="filters">${filters}</div>
      ${body}
    </section>
  `;
}

function renderDungeon(save, dungeon) {
  const cards = [1, 2, 3, 4, 5].map((difficulty) => {
    const skill = getSkillByDrop(dungeon.id, difficulty);
    const owned = save.owned[skill.id];
    if (!owned) {
      return `
        <article class="codex-card is-unknown">
          <p class="eyebrow">難易度 ${difficulty}</p>
          <h3>未発見</h3>
          <p>ドロップ率 ${pct(dungeon.dropRates[difficulty])}。勝ったときだけ判定される。</p>
        </article>
      `;
    }
    return renderOwned(save, dungeon, skill, owned.drops);
  }).join("");
  return `<section class="codex-group"><h3>${esc(dungeon.name)}</h3><div class="codex-grid">${cards}</div></section>`;
}

function renderOwned(save, dungeon, skill, drops) {
  const marks = [];
  walkEffects(skill.effects, (effect) => {
    if (effect.op === "mark") marks.push(effect.markId);
  });
  const combo = marks.map((markId) => renderCombo(save, markId)).join("");
  const milestones = (skill.milestones || []).map((milestone) => {
    const open = drops >= milestone.drops;
    if (!open) {
      return `<li><strong>${milestone.drops}回</strong> ???<span class="muted">　あと ${milestone.drops - drops} 回</span></li>`;
    }
    const lines = describeEffects(milestone.effects).map((line) => `<span>${esc(line)}</span>`).join("");
    return `<li><strong>${milestone.drops}回　解放</strong> ${esc(milestone.summary)} ${lines}</li>`;
  }).join("");
  return `
    <article class="codex-card">
      <p class="eyebrow">難易度 ${skill.difficulty}　${esc(typeLabel(skill.type))}</p>
      <h3>${esc(skill.name)}</h3>
      <p>${esc(triggerLabel(skill.trigger))}</p>
      <p>${esc(skill.summary)}</p>
      <ul class="effect-list">${describeEffects(skill.effects).map((line) => `<li>${esc(line)}</li>`).join("")}</ul>
      <p class="drop-count">ドロップ <strong>${drops}</strong> 回　率 ${pct(dungeon.dropRates[skill.difficulty])}</p>
      <ol class="milestones">${milestones}</ol>
      ${combo}
    </article>
  `;
}

function renderCombo(save, markId) {
  const consumers = skillsThatConsume(markId).filter((skill) => skillAppliesOrReads(skill, markId));
  const known = consumers.filter((skill) => save.owned[skill.id]);
  const hidden = consumers.length - known.length;
  const names = known.map((skill) => `『${skill.name}』`).join("、");
  return `
    <p class="combo">印「${esc(MARKS[markId] || markId)}」を参照する所持スキル: ${names ? esc(names) : "まだない"}${hidden ? `。未発見が ${hidden} 件` : ""}。</p>
  `;
}

function skillAppliesOrReads(skill, markId) {
  let reads = false;
  walkEffects([...(skill.effects || []), ...(skill.milestones || []).flatMap((milestone) => milestone.effects || [])], (effect) => {
    if ((effect.op === "ifMark" || effect.op === "ifConsumed") && (effect.markIds || []).includes(markId)) reads = true;
  });
  const applies = skillsThatApply(markId).some((item) => item.id === skill.id);
  return reads && !applies;
}
