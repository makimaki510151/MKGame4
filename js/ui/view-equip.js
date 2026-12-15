import { dungeons } from "../data/dungeons.js";
import { getSkill } from "../data/skills/index.js";
import { triggerLabel, typeLabel } from "../describe.js";
import { BASE_SKILL_SLOTS } from "../config.js";
import { skillSlotCount } from "../storage.js";
import { esc } from "./format.js";

export function viewEquip(save) {
  const slots = skillSlotCount(save);
  const equipped = save.equipped;
  const slotHtml = equipped.map((skillId, index) => {
    const skill = skillId ? getSkill(skillId) : null;
    if (!skill) {
      return `<li class="slot is-empty"><span>枠 ${index + 1}</span><em>空き</em></li>`;
    }
    return `
      <li class="slot">
        <div>
          <span class="tag">${esc(typeLabel(skill.type))}</span>
          <strong>${esc(skill.name)}</strong>
          <p>${esc(triggerLabel(skill.trigger))}</p>
          <p class="muted">${esc(skill.summary)}</p>
        </div>
        <button type="button" data-act="unequip" data-slot="${index}">外す</button>
      </li>
    `;
  }).join("");

  const ownedBlocks = dungeons.map((dungeon) => {
    const list = ownedIn(save, dungeon.id);
    if (!list.length) return "";
    return `
      <section>
        <h3>${esc(dungeon.name)}</h3>
        <ul class="skill-pick">
          ${list.map((skill) => {
            const on = equipped.includes(skill.id);
            const full = !on && !equipped.includes(null);
            return `
              <li>
                <div>
                  <span class="tag">${esc(typeLabel(skill.type))}</span>
                  <strong>${esc(skill.name)}</strong>
                  <p>${esc(triggerLabel(skill.trigger))}　所持 ${save.owned[skill.id].drops} 回</p>
                  <p class="muted">${esc(skill.summary)}</p>
                </div>
                <button type="button" data-act="equip" data-skill="${esc(skill.id)}" ${on || full ? "disabled" : ""}>${on ? "装備中" : full ? "枠が満杯" : "装備する"}</button>
              </li>
            `;
          }).join("")}
        </ul>
      </section>
    `;
  }).join("");

  return `
    <section class="panel">
      <header class="panel-head">
        <h2>スキル装備</h2>
        <p>はじめは ${BASE_SKILL_SLOTS} 枠。ダンジョンを完全踏破するたびに 1 枠増える。いま ${slots} 枠。プレイヤーが自分で選ぶ行動は通常攻撃だけで、スキルは回数で自動発動する。</p>
      </header>
      <p class="note">同じ行動で複数が発動するときは、上の枠から順。印を付けるスキルを、印を食べるスキルより上に置くと、その行動の中でつながる。</p>
      <ul class="slots">${slotHtml}</ul>
      <h3>所持スキル</h3>
      ${ownedBlocks || "<p>まだスキルがない。ダンジョンを勝つと、低確率で落ちる。</p>"}
    </section>
  `;
}

function ownedIn(save, dungeonId) {
  return Object.keys(save.owned)
    .map((id) => getSkill(id))
    .filter((skill) => skill && skill.dungeonId === dungeonId)
    .sort((a, b) => a.difficulty - b.difficulty);
}
