import { dungeons } from "../data/dungeons.js";
import { getSkill } from "../data/skills/index.js";
import { triggerLabel, typeLabel } from "../describe.js";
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
          <p class="quiet">${esc(triggerLabel(skill.trigger))}</p>
          <p class="quiet">${esc(skill.summary)}</p>
        </div>
        <button type="button" data-act="unequip" data-slot="${index}">外す</button>
      </li>
    `;
  }).join("");

  const ownedBlocks = dungeons.map((dungeon) => {
    const list = ownedIn(save, dungeon.id);
    if (!list.length) return "";
    return `
      <section class="block">
        <h2>${esc(dungeon.name)}</h2>
        <ul class="skill-pick">
          ${list.map((skill) => {
            const on = equipped.includes(skill.id);
            const full = !on && !equipped.includes(null);
            return `
              <li>
                <div>
                  <span class="tag">${esc(typeLabel(skill.type))}</span>
                  <strong>${esc(skill.name)}</strong>
                  <p class="quiet">${esc(triggerLabel(skill.trigger))}　所持 ${save.owned[skill.id].drops} 回</p>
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
    <section>
      <header class="page-head">
        <div>
          <h1>装備</h1>
          <p>${slots} 枠。上の枠から順に発動する。印を付ける技は、食べる技より上。</p>
        </div>
      </header>
      <ul class="slots">${slotHtml}</ul>
      <h2 class="block">所持</h2>
      ${ownedBlocks || "<p class='quiet'>まだスキルがない。</p>"}
    </section>
  `;
}

function ownedIn(save, dungeonId) {
  return Object.keys(save.owned)
    .map((id) => getSkill(id))
    .filter((skill) => skill && skill.dungeonId === dungeonId)
    .sort((a, b) => a.difficulty - b.difficulty);
}
