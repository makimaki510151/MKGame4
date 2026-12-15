import { createRng } from "../js/rng.js";
import { dungeons } from "../js/data/dungeons.js";
import { enemiesAt } from "../js/data/enemies/index.js";
import { expandEffects, skills as allSkills } from "../js/data/skills/index.js";
import { deriveBaseStats } from "../js/progress.js";
import { BASE_SKILL_SLOTS } from "../js/config.js";
import { createCombatant, runBattle } from "../js/battle/engine.js";

const runs = 80;
const levels = [1, 10, 20, 35, 55, 80, 100];

function loadout(dungeonIndex) {
  const owned = allSkills.filter((skill) => {
    const index = dungeons.findIndex((dungeon) => dungeon.id === skill.dungeonId);
    return index <= dungeonIndex;
  });
  const slots = BASE_SKILL_SLOTS + dungeonIndex;
  return owned.slice(-slots).map((skill) => ({
    id: skill.id,
    name: skill.name,
    trigger: skill.trigger,
    effects: expandEffects(skill, 0),
  }));
}

function winRate(level, dungeonIndex, difficulty, withSkills) {
  const dungeon = dungeons[dungeonIndex];
  const pool = enemiesAt(dungeon.id, difficulty);
  let wins = 0;
  let timeouts = 0;
  for (let i = 0; i < runs; i += 1) {
    const enemyDef = pool[i % pool.length];
    const rng = createRng(Math.random);
    const player = createCombatant({
      name: "あなた",
      side: "player",
      stats: deriveBaseStats(level, 0),
      skills: withSkills ? loadout(dungeonIndex) : [],
    });
    const enemy = createCombatant({
      name: enemyDef.name,
      side: "enemy",
      stats: enemyDef.stats,
      skills: enemyDef.skills,
    });
    const result = runBattle({ player, enemy, rng });
    if (result.victory) wins += 1;
    if (result.timeout) timeouts += 1;
  }
  const rate = Math.round((wins / runs) * 100);
  return timeouts ? `${rate}!` : String(rate);
}

for (let index = 0; index < dungeons.length; index += 1) {
  const dungeon = dungeons[index];
  console.log(`\n${dungeon.name}`);
  for (const difficulty of [1, 3, 5]) {
    const cells = levels.map((level) => {
      const naked = winRate(level, index, difficulty, false);
      const geared = winRate(level, index, difficulty, true);
      return `L${level} ${naked}/${geared}`;
    });
    console.log(`  難易度${difficulty} 裸/装備 ${cells.join("  ")}`);
  }
}
