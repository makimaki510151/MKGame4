import { esc, formatGains, formatWhen } from "./format.js";

export function viewBattle(battle, { detail, reviewing }) {
  if (!battle) {
    return `<section class="panel"><h2>戦闘</h2><p>まだ戦っていない。ダンジョンから挑むと、ログがここへ出る。</p></section>`;
  }
  const stamp = battle.victory ? "勝利" : battle.timeout ? "時間切れ" : "敗北";
  const xp = battle.capped
    ? `経験値 +${battle.xpRolled}（レベル上限のため入らなかった）`
    : `経験値 +${battle.xpApplied}`;
  const levels = (battle.events || [])
    .filter((event) => event.type === "levelup")
    .map((event) => `<li>Lv ${event.level}　${esc(formatGains(event.gains))}</li>`)
    .join("");
  const cap = (battle.events || []).some((event) => event.type === "reachedCap")
    ? "<li>レベル100に到達した。転生できる。</li>"
    : "";
  const drop = battle.drop ? renderDrop(battle.drop) : battle.victory ? "<p>スキルは落ちなかった。</p>" : "";
  const clearNote = battle.justFull
    ? `<p class="banner">完全踏破。装備枠が ${battle.slotCount} になった。${battle.unlockedDungeon ? `${esc(battle.unlockedDungeon.name)}が開いた。` : "これがいまの最奥。"}</p>`
    : "";
  return `
    <section class="panel battle-result">
      <p class="stamp ${battle.victory ? "is-win" : "is-lose"}">${stamp}</p>
      <h2>${esc(battle.dungeonName)}　難易度${battle.difficulty}</h2>
      <p>${esc(battle.enemyName)}${battle.at ? `　${esc(formatWhen(battle.at))}` : ""}</p>
      <p>${esc(xp)}</p>
      ${levels || cap ? `<ul class="levelups">${levels}${cap}</ul>` : ""}
      ${drop}
      ${clearNote}
      <p class="muted">受けた総ダメージ　あなた ${battle.playerDamageTaken ?? "-"}　/　相手 ${battle.enemyDamageTaken ?? "-"}　行動　あなた ${battle.playerActions ?? "-"}　/　相手 ${battle.enemyActions ?? "-"}</p>
      <div class="row-actions">
        <button type="button" class="primary" data-act="retry" data-dungeon="${esc(battle.dungeonId)}" data-difficulty="${battle.difficulty}">もう一度戦う</button>
        <button type="button" data-act="screen" data-screen="dungeon">ダンジョンに戻る</button>
        <button type="button" data-act="detail">${detail ? "計算式を隠す" : "計算式を表示"}</button>
        <button type="button" data-act="copy-log">ログをコピー</button>
        ${reviewing ? `<button type="button" data-act="screen" data-screen="history">記録一覧へ</button>` : ""}
      </div>
      <div class="log ${detail ? "" : "hide-formula"}" tabindex="0">
        ${(battle.log || []).map((line) => `<p class="log-line k-${esc(line.k || "info")}" data-side="${esc(line.side || "")}">${esc(line.text)}</p>`).join("")}
      </div>
      <div class="row-actions bottom-actions">
        <button type="button" class="primary" data-act="retry" data-dungeon="${esc(battle.dungeonId)}" data-difficulty="${battle.difficulty}">もう一度戦う</button>
        <button type="button" data-act="screen" data-screen="dungeon">ダンジョンに戻る</button>
      </div>
    </section>
  `;
}

function renderDrop(drop) {
  const again = drop.first ? "図鑑に登録した。" : `${drop.drops} 回目のドロップ。`;
  const unlocked = (drop.milestones || [])
    .map((milestone) => `<li>${milestone.drops}回の力が解放された。${esc(milestone.summary)}</li>`)
    .join("");
  return `
    <div class="drop">
      <p>『${esc(drop.name)}』を入手。${esc(again)}</p>
      ${unlocked ? `<ul>${unlocked}</ul>` : ""}
    </div>
  `;
}

export function viewHistory(save) {
  if (!save.history.length) {
    return `<section class="panel"><h2>戦闘記録</h2><p>戦うと、ログがここに残る。新しいものが上。</p></section>`;
  }
  const rows = save.history.map((battle, index) => `
    <li>
      <button type="button" data-act="history" data-index="${index}">
        <strong>${battle.victory ? "勝利" : "敗北"}</strong>
        <span>${esc(battle.dungeonName)} 難易度${battle.difficulty}　${esc(battle.enemyName)}</span>
        <span class="muted">${esc(formatWhen(battle.at))}　経験値 +${battle.xpApplied ?? 0}${battle.drop ? `　${esc(battle.drop.name)}` : ""}</span>
      </button>
    </li>
  `).join("");
  return `
    <section class="panel">
      <header class="panel-head">
        <h2>戦闘記録</h2>
        <p>直近 ${save.history.length} 戦。開くと、そのときのログをすべて読める。</p>
      </header>
      <ul class="history">${rows}</ul>
    </section>
  `;
}
