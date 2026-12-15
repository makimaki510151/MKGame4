import { getSkill } from "../data/skills/index.js";
import { STAT_LABEL } from "../labels.js";
import { skillSlotCount } from "../storage.js";
import { esc, formatWhen } from "./format.js";

const HOME_STATS = ["maxHp", "attack", "defense", "magic", "speed"];

export function viewHome(save, stats) {
  const slots = skillSlotCount(save);
  const equipped = save.equipped
    .map((id) => (id ? getSkill(id) : null))
    .filter(Boolean);
  const chips = equipped.length
    ? `<div class="chips">${equipped.map((skill) => `<span class="chip">${esc(skill.name)}</span>`).join("")}</div>`
    : `<p class="quiet">装備なし。技は勝って拾う。今は通常攻撃だけ。</p>`;
  const last = save.history[0];
  const lastHtml = last
    ? `<button type="button" class="last-fight" data-act="history" data-index="0">
        <strong class="${last.victory ? "win" : "lose"}">${last.victory ? "勝利" : "敗北"}</strong>
        <span>${esc(last.dungeonName)}　難易度${last.difficulty}　${esc(last.enemyName)}</span>
        <span class="quiet">${esc(formatWhen(last.at))}</span>
      </button>`
    : `<p class="quiet">まだ戦闘がない。上の金色が入口。</p>`;
  return `
    <section class="home">
      <div class="launch">
        <p class="ribbon">いま押すのはこれ</p>
        <div>
          <h1>勝手に暴れる</h1>
          <p class="quiet">戦闘 ${save.lifetime.battles}　勝利 ${save.lifetime.wins}　枠 ${equipped.length}/${slots}　あなたは見る係</p>
        </div>
        <button type="button" class="primary launch-btn" data-act="screen" data-screen="dungeon">ダンジョンを選ぶ</button>
      </div>
      <ul class="stat-strip">
        ${HOME_STATS.map((key) => `<li><span>${esc(STAT_LABEL[key])}</span><strong>${esc(stats[key])}</strong></li>`).join("")}
      </ul>
      <section class="block">
        <h2>前回</h2>
        ${lastHtml}
      </section>
      <section class="block">
        <h2>装備中</h2>
        ${chips}
      </section>
      <div class="menu-grid">
        <button type="button" data-act="screen" data-screen="equip">装備<span>${equipped.length}/${slots} 枠</span></button>
        <button type="button" data-act="screen" data-screen="codex">図鑑<span>入手した技</span></button>
        <button type="button" data-act="screen" data-screen="status">成長<span>レベルと転生</span></button>
        <button type="button" data-act="screen" data-screen="history">記録<span>直近 ${save.history.length} 戦</span></button>
      </div>
    </section>
  `;
}
