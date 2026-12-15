import { esc, formatGains, formatWhen } from "./format.js";

export function viewBattle(battle, { detail, reviewing }) {
  if (!battle) {
    return `<section class="panel"><h1>戦闘</h1><p>まだ戦っていない。</p></section>`;
  }
  const stamp = battle.victory ? "勝った" : battle.timeout ? "時間切れ" : "負けた";
  const quip = battle.victory ? "見てただけだろ。" : "ログを恨んで、もう一度。";
  const xp = battle.capped
    ? `経験値 +${battle.xpRolled}（上限のため入らなかった）`
    : `経験値 +${battle.xpApplied}`;
  const levels = (battle.events || [])
    .filter((event) => event.type === "levelup")
    .map((event) => `<li>Lv ${event.level}　${esc(formatGains(event.gains))}</li>`)
    .join("");
  const cap = (battle.events || []).some((event) => event.type === "reachedCap")
    ? "<li>レベル100。転生できる。</li>"
    : "";
  const drop = battle.drop ? renderDrop(battle.drop) : battle.victory ? "<p>スキルは落ちなかった。</p>" : "";
  const bossNote = battle.bossKill
    ? `<p class="banner">強い敵を倒した。${battle.unlockedDifficulty ? `難易度${battle.unlockedDifficulty}が開いた。` : ""}</p>`
    : "";
  const clearNote = battle.justFull
    ? `<p class="banner">完全踏破。装備枠 ${battle.slotCount}。${battle.unlockedDungeon ? `${esc(battle.unlockedDungeon.name)}が開いた。` : "これがいまの最奥。"}</p>`
    : "";
  return `
    <section>
      <p class="result-flag ${battle.victory ? "is-win" : "is-lose"}">${stamp}</p>
      <h1>${esc(battle.dungeonName)}　難易度${battle.difficulty}</h1>
      <p>${esc(battle.enemyName)}${battle.at ? `　${esc(formatWhen(battle.at))}` : ""}</p>
      <p>${quip}　${esc(xp)}</p>
      ${reviewing ? `<p><button type="button" data-act="screen" data-screen="history">記録へ戻る</button></p>` : ""}
      ${levels || cap ? `<ul class="levelups">${levels}${cap}</ul>` : ""}
      ${drop}
      ${bossNote}
      ${clearNote}
      <p class="quiet">被ダメ　あなた ${battle.playerDamageTaken ?? "-"} / 相手 ${battle.enemyDamageTaken ?? "-"}　行動 ${battle.playerActions ?? "-"} / ${battle.enemyActions ?? "-"}</p>
      <div class="battle-bar" aria-label="戦闘の操作">
        <button type="button" class="primary retry" data-act="retry" data-dungeon="${esc(battle.dungeonId)}" data-difficulty="${battle.difficulty}">もう一度</button>
        <button type="button" data-act="screen" data-screen="dungeon">出撃へ</button>
        <button type="button" data-act="detail">${detail ? "計算を隠す" : "計算を表示"}</button>
        <button type="button" class="copy" data-act="copy-log">ログをコピー</button>
      </div>
      <div class="log ${detail ? "" : "hide-formula"}" tabindex="0">
        ${(battle.log || []).map((line) => `<p class="log-line k-${esc(line.k || "info")}" data-side="${esc(line.side || "")}">${esc(line.text)}</p>`).join("")}
      </div>
    </section>
  `;
}

function renderDrop(drop) {
  const again = drop.first ? "図鑑に登録した。" : `${drop.drops} 回目。`;
  const unlocked = (drop.milestones || [])
    .map((milestone) => `<li>${milestone.drops}回が開いた。${esc(milestone.summary)}</li>`)
    .join("");
  return `
    <div class="drop">
      <p>『${esc(drop.name)}』　${esc(again)}</p>
      ${unlocked ? `<ul>${unlocked}</ul>` : ""}
    </div>
  `;
}

export function viewHistory(save) {
  if (!save.history.length) {
    return `<section><header class="page-head"><h1>記録</h1></header><p class="quiet">戦うと、ここに残る。</p></section>`;
  }
  const rows = save.history.map((battle, index) => `
    <li>
      <button type="button" data-act="history" data-index="${index}">
        <strong class="${battle.victory ? "win" : "lose"}">${battle.victory ? "勝利" : "敗北"}</strong>
        <span>${esc(battle.dungeonName)} 難易度${battle.difficulty}　${esc(battle.enemyName)}</span>
        <span class="quiet">${esc(formatWhen(battle.at))}　経験値 +${battle.xpApplied ?? 0}${battle.drop ? `　${esc(battle.drop.name)}` : ""}</span>
      </button>
    </li>
  `).join("");
  return `
    <section>
      <header class="page-head">
        <div>
          <h1>記録</h1>
          <p>直近 ${save.history.length} 戦。</p>
        </div>
      </header>
      <ul class="history">${rows}</ul>
    </section>
  `;
}
