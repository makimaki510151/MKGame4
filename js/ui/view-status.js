import {
  DEFENSE_ADJUST,
  DEFENSE_CAP,
  HIT_ADJUST,
  HIT_COEFF,
  MAX_LEVEL,
  MIN_DAMAGE,
  MIN_HIT_RATE,
  XP_LOSE_MAX,
  XP_LOSE_MIN,
  XP_PER_LEVEL,
  XP_WIN_MAX,
  XP_WIN_MIN,
} from "../config.js";
import { GROWTH } from "../data/growth.js";
import { STAT_LABEL } from "../labels.js";
import { canRebirth, nextLevelGains, nextRebirthBonus, rebirthBonus, statKeysForDisplay } from "../progress.js";
import { skillSlotCount } from "../storage.js";
import { esc, formatBonus, formatGains } from "./format.js";

export function viewStatus(save, stats) {
  const next = nextLevelGains(save.level);
  const slots = skillSlotCount(save);
  const bonus = rebirthBonus(save.rebirths);
  const upcoming = nextRebirthBonus();
  const ready = canRebirth(save);
  const xpLabel = save.level >= MAX_LEVEL ? "上限。転生できる。" : `経験値 ${save.xp} / ${XP_PER_LEVEL}`;
  return `
    <section class="panel">
      <header class="page-head">
        <div>
          <h1>成長</h1>
          <p>転生 ${save.rebirths}　枠 ${slots}　戦闘 ${save.lifetime.battles}　勝利 ${save.lifetime.wins}</p>
        </div>
      </header>
      <div class="level-num">Lv ${save.level}<small> / ${MAX_LEVEL}</small></div>
      <div class="bar" aria-hidden="true"><span style="width:${save.level >= MAX_LEVEL ? 100 : save.xp}%"></span></div>
      <p class="quiet">${xpLabel}</p>
      <ul class="stat-grid">
        ${statKeysForDisplay().map((key) => `<li><span>${esc(STAT_LABEL[key])}</span><strong>${esc(stats[key])}${key === "critRate" || key === "critDamage" ? "%" : ""}</strong></li>`).join("")}
      </ul>
      <p class="quiet">シールドと総ダメージは戦闘中だけ増え、戦闘が終わると0に戻る。</p>
      <h2 class="block">次のレベル</h2>
      <p>${next.length ? esc(formatGains(next)) : "これ以上は上がらない。"}</p>
      <p class="quiet">1レベルで3種。重複はない。体力の規定値は ${GROWTH.maxHp} で、攻撃・防御・魔力（${GROWTH.attack}）の3倍。</p>
      <h2 class="block">転生</h2>
      <p>Lv ${MAX_LEVEL} で行える。レベルは1に戻り、転生1回につき10レベル分の成長が残る。</p>
      <p>いまのボーナス: ${bonus.maxHp ? esc(formatBonus(bonus)) : "まだない"}</p>
      <p>次に増える分: ${esc(formatBonus(upcoming))}</p>
      <button type="button" class="primary" data-act="rebirth" ${ready ? "" : "disabled"}>転生する</button>
    </section>
    <details class="panel rules-fold">
      <summary>計算</summary>
      <dl class="rules">
        <dt>ダメージ</dt>
        <dd>基本ダメージ = 参照した力 × 倍率 × 会心。防御率 = min(${DEFENSE_CAP * 100}%, 防御 / (防御 + ${DEFENSE_ADJUST}))。ダメージ = max(${MIN_DAMAGE}, floor(基本 × (1 - 防御率)))。会心は防御の前。</dd>
        <dt>命中</dt>
        <dd>減少率 = (回避 / (命中 + ${HIT_ADJUST})) × 100 × ${HIT_COEFF}。命中率 = max(${MIN_HIT_RATE}%, 100 - 減少率)。外れても回数は進む。</dd>
        <dt>素早さ</dt>
        <dd>速いほうの素早さが目標値。行動値に素早さを足し、届いたら目標値を引いて行動する。2倍なら行動も約2倍。同じ速さの順番は乱数。</dd>
        <dt>会心</dt>
        <dd>会心率が100%を超えた分は、会心倍率に足される。</dd>
        <dt>シールド</dt>
        <dd>自分の行動の開始時に0になる。受けるダメージは先にシールドが吸収する。</dd>
        <dt>経験値</dt>
        <dd>勝利 ${XP_WIN_MIN}〜${XP_WIN_MAX}、敗北 ${XP_LOSE_MIN}〜${XP_LOSE_MAX}。どのダンジョンも同じ。${XP_PER_LEVEL} で1レベル。</dd>
      </dl>
    </details>
    <section class="panel">
      <h2>記録を消す</h2>
      <p class="quiet">このブラウザのセーブだけを消す。</p>
      <button type="button" data-act="reset">最初からやり直す</button>
    </section>
  `;
}
