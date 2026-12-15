import {
  DIFFICULTY_COUNT,
  XP_LOSE_MAX,
  XP_LOSE_MIN,
  XP_WIN_MAX,
  XP_WIN_MIN,
} from "../config.js";
import { dungeons, getDungeon } from "../data/dungeons.js";
import { getSkillByDrop, newlyUnlockedMilestones } from "../data/skills/index.js";
import { isFullyCleared } from "./clears.js";
import { grantXp } from "../progress.js";
import { skillSlotCount } from "../storage.js";

/**
 * 戦闘結果をセーブへ反映する。
 * 勝利 10〜12、敗北 7〜9。ダンジョンが違っても同じ。
 * ドロップは勝利したときだけ、その難易度のスキルを1回判定する。
 * 強い敵を倒すと、その難易度を踏破し、次の難易度が開く。
 * 通常の敵に勝っても踏破にはならない。ドロップ判定は、どちらの勝利でも行う。
 * 初めて5段階すべて踏破すると、装備枠が増え、次のダンジョンが開く。
 */
export function applyBattleRewards(save, battle, dungeonId, difficulty, rng) {
  const dungeon = getDungeon(dungeonId);
  const victory = Boolean(battle.victory) && !battle.timeout;
  const boss = Boolean(battle.boss);
  const xpRolled = victory ? rng.int(XP_WIN_MIN, XP_WIN_MAX) : rng.int(XP_LOSE_MIN, XP_LOSE_MAX);
  const wasFull = isFullyCleared(save, dungeonId);
  let drop = null;
  let unlockedDifficulty = null;

  if (victory) {
    if (boss) {
      if (!save.clears[dungeonId]) save.clears[dungeonId] = {};
      const already = Boolean(save.clears[dungeonId][difficulty]);
      save.clears[dungeonId][difficulty] = true;
      if (!already && difficulty < DIFFICULTY_COUNT) unlockedDifficulty = difficulty + 1;
    }
    const skill = getSkillByDrop(dungeonId, difficulty);
    const rate = dungeon?.dropRates?.[difficulty] ?? 0;
    if (skill && rng.chance(rate)) {
      const before = save.owned[skill.id]?.drops || 0;
      const after = before + 1;
      save.owned[skill.id] = { drops: after };
      drop = {
        skillId: skill.id,
        name: skill.name,
        drops: after,
        first: before === 0,
        milestones: newlyUnlockedMilestones(skill, before, after).map((milestone) => ({
          drops: milestone.drops,
          summary: milestone.summary,
        })),
      };
    }
  }

  const events = grantXp(save, xpRolled);
  const capped = events.some((event) => event.type === "capped");
  const justFull = !wasFull && isFullyCleared(save, dungeonId);
  let unlockedDungeon = null;
  if (justFull) {
    const index = dungeons.findIndex((item) => item.id === dungeonId);
    const next = dungeons[index + 1];
    if (next) unlockedDungeon = { id: next.id, name: next.name };
  }

  const slots = skillSlotCount(save);
  while (save.equipped.length < slots) save.equipped.push(null);

  save.lifetime.battles += 1;
  if (victory) save.lifetime.wins += 1;

  return {
    victory,
    timeout: Boolean(battle.timeout),
    xpRolled,
    xpApplied: capped ? 0 : xpRolled,
    capped,
    events,
    drop,
    bossKill: victory && boss,
    unlockedDifficulty,
    justFull,
    unlockedDungeon,
    slotCount: slots,
    playerDamageTaken: battle.playerDamageTaken,
    enemyDamageTaken: battle.enemyDamageTaken,
    playerActions: battle.playerActions,
    enemyActions: battle.enemyActions,
    log: battle.log,
  };
}
