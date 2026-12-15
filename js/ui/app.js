import { MAX_LEVEL, XP_PER_LEVEL } from "../config.js";
import { challenge } from "../game/challenge.js";
import { deriveBaseStats, rebirth } from "../progress.js";
import { loadSave, resetSave, skillSlotCount, writeSave } from "../storage.js";
import { esc } from "./format.js";
import { viewBattle, viewHistory } from "./view-battle.js";
import { viewCodex } from "./view-codex.js";
import { viewDungeon } from "./view-dungeon.js";
import { viewEquip } from "./view-equip.js";
import { viewHome } from "./view-home.js";
import { viewStatus } from "./view-status.js";

const NAV = [
  ["home", "ホーム", "家"],
  ["dungeon", "出撃", "戦"],
  ["equip", "装備", "技"],
  ["codex", "図鑑", "図"],
];

export function startApp(root) {
  const state = {
    save: loadSave(),
    screen: "home",
    battle: null,
    codex: "all",
    notice: "",
    reviewing: false,
  };
  root.addEventListener("click", (event) => {
    const target = event.target.closest("[data-act]");
    if (!target || target.disabled) return;
    onAction(state, target, root);
  });
  draw(root, state, true);
}

function onAction(state, target, root) {
  const act = target.dataset.act;
  if (act === "screen") {
    state.screen = target.dataset.screen || "home";
    state.notice = "";
    draw(root, state, true);
    return;
  }
  if (act === "fight" || act === "retry") {
    const result = challenge(state.save, target.dataset.dungeon, Number(target.dataset.difficulty));
    if (result.error) {
      state.notice = result.error;
      draw(root, state, false);
      return;
    }
    state.battle = result;
    state.reviewing = false;
    state.screen = "battle";
    state.notice = "";
    draw(root, state, true);
    return;
  }
  if (act === "equip") {
    equipSkill(state, target.dataset.skill);
    draw(root, state, false);
    return;
  }
  if (act === "unequip") {
    const slot = Number(target.dataset.slot);
    if (state.save.equipped[slot]) state.save.equipped[slot] = null;
    writeSave(state.save);
    draw(root, state, false);
    return;
  }
  if (act === "codex") {
    state.codex = target.dataset.dungeon || "all";
    state.screen = "codex";
    draw(root, state, false);
    return;
  }
  if (act === "history") {
    const battle = state.save.history[Number(target.dataset.index)];
    if (!battle) return;
    state.battle = battle;
    state.reviewing = true;
    state.screen = "battle";
    state.notice = "";
    draw(root, state, true);
    return;
  }
  if (act === "detail") {
    state.save.settings.formula = !state.save.settings.formula;
    writeSave(state.save);
    draw(root, state, false);
    return;
  }
  if (act === "copy-log") {
    copyLog(state, root);
    return;
  }
  if (act === "rebirth") {
    if (!window.confirm("転生するとレベルは1に戻り、ステータスもレベル1から組み直される。転生回数×10レベル分の成長は残る。転生する？")) return;
    if (!rebirth(state.save)) return;
    writeSave(state.save);
    state.notice = `転生した。いま ${state.save.rebirths} 回。レベルは1。`;
    state.screen = "status";
    draw(root, state, true);
    return;
  }
  if (act === "reset") {
    if (!window.confirm("このブラウザの記録を消して、最初からにする？")) return;
    state.save = resetSave();
    state.battle = null;
    state.screen = "home";
    state.notice = "記録を消した。";
    draw(root, state, true);
  }
}

function equipSkill(state, skillId) {
  const save = state.save;
  if (!skillId || !save.owned[skillId]) return;
  if (save.equipped.includes(skillId)) return;
  const slot = save.equipped.indexOf(null);
  if (slot < 0) {
    state.notice = "枠がいっぱいです。どれかを外してから装備してください。";
    return;
  }
  save.equipped[slot] = skillId;
  state.notice = "";
  writeSave(save);
}

function copyLog(state, root) {
  const text = (state.battle?.log || []).map((line) => line.text).join("\n");
  if (!text || !navigator.clipboard?.writeText) {
    state.notice = "この環境ではコピーできなかった。ログを選択してコピーしてください。";
    draw(root, state, false);
    return;
  }
  navigator.clipboard.writeText(text).then(
    () => {
      state.notice = "ログをコピーした。";
      draw(root, state, false);
    },
    () => {
      state.notice = "コピーできなかった。ログを選択してコピーしてください。";
      draw(root, state, false);
    },
  );
}

function draw(root, state, toTop) {
  const y = window.scrollY;
  const save = state.save;
  const stats = deriveBaseStats(save.level, save.rebirths);
  const xpLabel = save.level >= MAX_LEVEL ? "上限" : `${save.xp}/${XP_PER_LEVEL}`;
  const navCurrent = NAV.some(([id]) => id === state.screen) ? state.screen : "";
  root.innerHTML = `
    <div class="app ${state.screen === "battle" ? "is-battle" : ""}">
      <header class="top">
        <button type="button" class="brand" data-act="screen" data-screen="home">
          <span class="brand-mark">4</span>
          <span>
            <strong>巻ゲーム4</strong>
            <small>Lv ${save.level}</small>
          </span>
        </button>
        <div class="meters">
          <div class="meter">
            <span>EXP</span>
            <div class="meter-track"><i style="width:${save.level >= MAX_LEVEL ? 100 : save.xp}%"></i></div>
            <em>${esc(xpLabel)}</em>
          </div>
        </div>
        <p class="top-meta">転生 ${save.rebirths}<br>枠 ${skillSlotCount(save)}</p>
      </header>
      ${state.notice ? `<p class="notice" role="status">${esc(state.notice)}</p>` : ""}
      <main class="stage">${renderScreen(state, stats)}</main>
      <nav class="dock" aria-label="メイン">
        ${NAV.map(([id, label, mark]) => `<button type="button" data-act="screen" data-screen="${id}" class="${navCurrent === id ? "is-on" : ""}" ${navCurrent === id ? "aria-current=\"page\"" : ""}><span class="dock-mark">${mark}</span>${label}</button>`).join("")}
      </nav>
    </div>
  `;
  if (toTop) window.scrollTo(0, 0);
  else window.scrollTo(0, y);
}

function renderScreen(state, stats) {
  switch (state.screen) {
    case "status":
      return viewStatus(state.save, stats);
    case "equip":
      return viewEquip(state.save);
    case "codex":
      return viewCodex(state.save, state.codex);
    case "history":
      return viewHistory(state.save);
    case "battle":
      return viewBattle(state.battle, { detail: state.save.settings.formula === true, reviewing: state.reviewing });
    case "dungeon":
      return viewDungeon(state.save);
    default:
      return viewHome(state.save, stats);
  }
}
