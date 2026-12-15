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
  return `
    <section class="panel">
      <header class="panel-head">
        <h2>状態</h2>
        <p>ひとりで戦い、記録はこのブラウザだけに残る。</p>
      </header>
      <div class="level-block">
        <div class="level-num">Lv ${save.level}<small> / ${MAX_LEVEL}</small></div>
        <div class="bar" aria-hidden="true"><span style="width:${save.level >= MAX_LEVEL ? 100 : save.xp}%"></span></div>
        <p class="muted">${save.level >= MAX_LEVEL ? "レベル上限。転生できる。" : `経験値 ${save.xp} / ${XP_PER_LEVEL}`}</p>
        <p>転生 ${save.rebirths} 回　装備枠 ${slots}　戦闘 ${save.lifetime.battles}　勝利 ${save.lifetime.wins}</p>
      </div>
      <h3>ステータス</h3>
      <ul class="stat-grid">
        ${statKeysForDisplay().map((key) => `<li><span>${esc(STAT_LABEL[key])}</span><strong>${esc(stats[key])}${key === "critRate" || key === "critDamage" ? "%" : ""}</strong></li>`).join("")}
        <li><span>シールド</span><strong>0</strong></li>
        <li><span>総ダメージ</span><strong>0</strong></li>
      </ul>
      <p class="note">シールドと総ダメージは戦闘のあいだだけ動き、戦闘が終わると0に戻る。表示中の数値は、レベルと転生だけで決まる基礎値。</p>
      <h3>次のレベル</h3>
      <p>${next.length ? esc(formatGains(next)) : "これ以上は上がらない。"}</p>
      <p class="note">1レベルで3種。重複はない。体力の規定値は ${GROWTH.maxHp} で、攻撃・防御・魔力（${GROWTH.attack}）の3倍。並びは決まっていて、乱数では振られない。</p>
      <h3>転生</h3>
      <p>レベル${MAX_LEVEL}で行える。レベルは1に戻り、基礎ステータスもレベル1から組み直される。そのうえで、転生1回につき10レベル分の成長が残る。</p>
      <p>いま乗っているボーナス: ${bonus.maxHp ? esc(formatBonus(bonus)) : "まだない"}</p>
      <p>次の転生で増える分: ${esc(formatBonus(upcoming))}</p>
      <button type="button" class="primary" data-act="rebirth" ${ready ? "" : "disabled"}>転生する</button>
    </section>
    <section class="panel">
      <h2>戦いの決まり</h2>
      <dl class="rules">
        <dt>ダメージ</dt>
        <dd>基本ダメージ = 参照した力 × 倍率 × 会心。防御率 = min(${DEFENSE_CAP * 100}%, 防御 / (防御 + ${DEFENSE_ADJUST}))。ダメージ = max(${MIN_DAMAGE}, floor(基本 × (1 - 防御率)))。会心は防御の前に掛かる。</dd>
        <dt>命中</dt>
        <dd>減少率 = (回避 / (命中 + ${HIT_ADJUST})) × 100 × ${HIT_COEFF}。命中率 = max(${MIN_HIT_RATE}%, 100 - 減少率)。外れた攻撃はダメージ0。回数のカウントは、外れても進む。</dd>
        <dt>素早さ</dt>
        <dd>速いほうの素早さが目標値。行動値に素早さを足し、目標値に届いたら目標値を引いて行動する。2倍なら行動も約2倍。同じ速さなら、同時に届いたときの順番は乱数。</dd>
        <dt>会心</dt>
        <dd>会心率が100%を超えた分は、会心倍率にそのまま足される。どちらもレベルでは上がらない。</dd>
        <dt>シールド</dt>
        <dd>自分の行動が始まるとき0になる。それまでに受けた攻撃を、先にシールドが吸収する。</dd>
        <dt>経験値</dt>
        <dd>勝利で ${XP_WIN_MIN}〜${XP_WIN_MAX}、敗北で ${XP_LOSE_MIN}〜${XP_LOSE_MAX}。ダンジョンが違っても同じ。${XP_PER_LEVEL} で1レベル。</dd>
      </dl>
    </section>
    <section class="panel danger-zone">
      <h2>記録を消す</h2>
      <p>このブラウザのセーブだけを消して、最初からにする。</p>
      <button type="button" data-act="reset">最初からやり直す</button>
    </section>
  `;
}
