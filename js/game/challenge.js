import { createRng } from "../rng.js";
import { getDungeon } from "../data/dungeons.js";
import { pickEnemy } from "../data/enemies/index.js";
import { expandEffects, getSkill } from "../data/skills/index.js";
import { deriveBaseStats } from "../progress.js";
import { writeSave } from "../storage.js";
import { isDifficultyCleared, isDifficultyOpen, isDungeonUnlocked } from "./clears.js";
import { createCombatant, runBattle } from "../battle/engine.js";
import { applyBattleRewards } from "./rewards.js";

/**
 * ダンジョンを1回、その場で最後まで解決する。
 * ログと報酬を返し、セーブする。再挑戦は同じ引数でもう一度呼ぶ。
 */
export function challenge(save, dungeonId, difficulty, options = {}) {
  const dungeon = getDungeon(dungeonId);
  if (!dungeon) return { error: "そのダンジョンは見つからない。" };
  if (!isDungeonUnlocked(save, dungeonId)) return { error: "そのダンジョンは、まだ開いていない。" };
  if (!isDifficultyOpen(save, dungeonId, difficulty)) return { error: "その難易度は、まだ開いていない。" };

  const rng = options.rng || createRng();
  const enemyDef = pickEnemy(dungeonId, difficulty, rng);
  if (!enemyDef) return { error: "その難易度には、敵がいない。" };
  const stats = deriveBaseStats(save.level, save.rebirths);
  const skills = [];
  for (const skillId of save.equipped) {
    if (!skillId) continue;
    const skill = getSkill(skillId);
    if (!skill || !save.owned[skillId]) continue;
    skills.push({
      id: skill.id,
      name: skill.name,
      trigger: skill.trigger,
      effects: expandEffects(skill, save.owned[skillId].drops || 0),
    });
  }

  const player = createCombatant({ name: "あなた", side: "player", stats, skills });
  const enemy = createCombatant({
    name: enemyDef.name,
    side: "enemy",
    stats: enemyDef.stats,
    skills: enemyDef.skills,
  });
  const battle = runBattle({
    player,
    enemy,
    rng,
    maxActions: options.maxActions,
  });
  battle.boss = Boolean(enemyDef.boss);
  battle.log.unshift({
    k: "system",
    text: `${dungeon.name}　難易度${difficulty}　${enemyDef.name}`,
  });
  if (enemyDef.boss && !isDifficultyCleared(save, dungeonId, difficulty)) {
    const next = difficulty < 5 ? "倒せば、次の難易度が開く。" : "倒せば、この難易度を踏破できる。";
    battle.log.splice(1, 0, { k: "system", text: `強い敵が現れた。${next}` });
  }

  const result = applyBattleRewards(save, battle, dungeonId, difficulty, rng);
  result.dungeonId = dungeonId;
  result.dungeonName = dungeon.name;
  result.difficulty = difficulty;
  result.enemyName = enemyDef.name;
  result.at = options.now || Date.now();

  save.history.unshift(result);
  if (save.history.length > 30) save.history.length = 30;
  if (options.persist !== false) writeSave(save);
  return result;
}
