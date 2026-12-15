import { BOSS_CHANCE, DIFFICULTY_COUNT, MILESTONE_DROPS } from "./config.js";
import { dungeons } from "./data/dungeons.js";
import { GROWTH, GROWTH_CYCLE } from "./data/growth.js";
import { MARKS } from "./data/marks.js";
import { enemies } from "./data/enemies/index.js";
import { effectsOf, skills, walkEffects } from "./data/skills/index.js";
import { EFFECT_OPS } from "./battle/effects.js";
import { GROWTH_STATS } from "./labels.js";

const OPS = new Set(EFFECT_OPS);
const REFS = new Set([
  "attack",
  "defense",
  "magic",
  "speed",
  "accuracy",
  "evasion",
  "critRate",
  "critDamage",
  "damageTaken",
  "maxHp",
  "hp",
]);

/**
 * データを足したあとに壊れていないか、起動時に見る。
 * エラーがあるときはゲームを始めず、画面に理由を出す。
 */
export function validateData() {
  const errors = [];
  if (typeof BOSS_CHANCE !== "number" || BOSS_CHANCE < 0 || BOSS_CHANCE > 10) {
    errors.push(`強い敵の出現率 BOSS_CHANCE は 0〜10 にする（今は ${BOSS_CHANCE}）`);
  }

  const dungeonIds = new Set();
  for (const dungeon of dungeons) {
    if (dungeonIds.has(dungeon.id)) errors.push(`ダンジョン id が重複: ${dungeon.id}`);
    dungeonIds.add(dungeon.id);
    for (let difficulty = 1; difficulty <= DIFFICULTY_COUNT; difficulty += 1) {
      const rate = dungeon.dropRates?.[difficulty];
      if (typeof rate !== "number" || rate < 0 || rate > 100) {
        errors.push(`${dungeon.name} 難易度${difficulty} のドロップ率が 0〜100 の数値ではない`);
      }
    }
  }

  const enemyIds = new Set();
  for (const enemy of enemies) {
    if (enemyIds.has(enemy.id)) errors.push(`敵 id が重複: ${enemy.id}`);
    enemyIds.add(enemy.id);
    if (!dungeonIds.has(enemy.dungeonId)) errors.push(`敵 ${enemy.name} のダンジョンが無い: ${enemy.dungeonId}`);
    checkCombatStats(errors, `敵 ${enemy.name}`, enemy.stats);
    checkSkillList(errors, `敵 ${enemy.name}`, enemy.skills, false);
  }

  const skillIds = new Set();
  for (const skill of skills) {
    if (skillIds.has(skill.id)) errors.push(`スキル id が重複: ${skill.id}`);
    skillIds.add(skill.id);
    if (!dungeonIds.has(skill.dungeonId)) errors.push(`スキル ${skill.name} のダンジョンが無い`);
    if (!skill.name || !skill.summary || !skill.type) errors.push(`スキル ${skill.id} に name / summary / type が足りない`);
    checkTrigger(errors, skill.name, skill.trigger);
    checkSkillList(errors, skill.name, [skill], true);
    const drops = (skill.milestones || []).map((milestone) => milestone.drops);
    const expected = MILESTONE_DROPS.join(",");
    if (drops.join(",") !== expected) {
      errors.push(`${skill.name} のマイルストーンは ${expected} 回の3段にする（今は ${drops.join(",")}）`);
    }
    for (const milestone of skill.milestones || []) {
      if (!milestone.summary) errors.push(`${skill.name} の ${milestone.drops} 回に summary が無い`);
      walkEffects(milestone.effects, (effect) => checkEffect(errors, `${skill.name} ${milestone.drops}回`, effect));
    }
  }

  for (const dungeon of dungeons) {
    for (let difficulty = 1; difficulty <= DIFFICULTY_COUNT; difficulty += 1) {
      const foundEnemies = enemies.filter((enemy) => enemy.dungeonId === dungeon.id && enemy.difficulty === difficulty);
      const bosses = foundEnemies.filter((enemy) => enemy.boss);
      const normals = foundEnemies.filter((enemy) => !enemy.boss);
      const foundSkills = skills.filter((skill) => skill.dungeonId === dungeon.id && skill.difficulty === difficulty);
      if (normals.length < 2) errors.push(`${dungeon.name} 難易度${difficulty} の通常敵が ${normals.length} 体（2体以上にする）`);
      if (bosses.length !== 1) errors.push(`${dungeon.name} 難易度${difficulty} の強い敵が ${bosses.length} 体（1体にする）`);
      if (foundSkills.length !== 1) errors.push(`${dungeon.name} 難易度${difficulty} のスキルが ${foundSkills.length} 個（1個にする）`);
    }
  }

  const counts = Object.fromEntries(GROWTH_STATS.map((stat) => [stat, 0]));
  for (const row of GROWTH_CYCLE) {
    if (row.length !== 3 || new Set(row).size !== 3) errors.push(`成長の行は重複なしの3種: ${row.join(",")}`);
    for (const stat of row) {
      if (!GROWTH_STATS.includes(stat)) errors.push(`成長に未知のステータス: ${stat}`);
      else counts[stat] += 1;
    }
  }
  const times = GROWTH_STATS.map((stat) => counts[stat]);
  if (times.some((count) => count === 0) || new Set(times).size !== 1) {
    errors.push("成長表は、1巡で各ステータスが同じ回数だけ上がるようにする");
  }
  if (GROWTH.maxHp !== GROWTH.attack * 3) errors.push("体力の規定値は、攻撃力の規定値の3倍にする");
  if (GROWTH.attack !== GROWTH.defense || GROWTH.defense !== GROWTH.magic) {
    errors.push("攻撃・防御・魔力の規定値は揃える（体力がその3倍）");
  }

  const applied = new Set();
  const consumed = new Set();
  for (const skill of skills) {
    walkEffects(effectsOf(skill), (effect) => {
      if (effect.op === "mark") applied.add(effect.markId);
      for (const id of effect.markIds || []) {
        if (effect.op === "ifMark" || effect.op === "ifConsumed") consumed.add(id);
      }
    });
  }
  for (const id of Object.keys(MARKS)) {
    if (!applied.has(id)) errors.push(`印 ${MARKS[id]}（${id}）を付けるスキルが無い`);
  }
  for (const id of applied) {
    if (!MARKS[id]) errors.push(`未登録の印を付けている: ${id}。js/data/marks.js に足す`);
    if (!consumed.has(id)) errors.push(`印 ${id} を参照するスキルが無い。ifMark か ifConsumed を足す`);
  }
  return errors;
}

function checkCombatStats(errors, label, stats) {
  for (const key of ["maxHp", "attack", "defense", "magic", "speed", "accuracy", "evasion", "critRate", "critDamage"]) {
    if (typeof stats?.[key] !== "number") errors.push(`${label} の ${key} が数値ではない`);
  }
}

function checkTrigger(errors, label, trigger) {
  if (!trigger || trigger.type !== "every_attacks" || !Number.isInteger(trigger.n) || trigger.n < 1) {
    errors.push(`${label} の trigger は { type: "every_attacks", n: 1以上の整数 }`);
  }
}

function checkSkillList(errors, label, list, requireMilestones) {
  const ids = new Set();
  for (const skill of list || []) {
    if (ids.has(skill.id)) errors.push(`${label} の中でスキル id が重複: ${skill.id}`);
    ids.add(skill.id);
    if (!requireMilestones) checkTrigger(errors, `${label} ${skill.name}`, skill.trigger);
    walkEffects(skill.effects, (effect) => checkEffect(errors, `${label} ${skill.name || skill.id}`, effect));
  }
}

function checkEffect(errors, label, effect) {
  if (!effect || !OPS.has(effect.op)) {
    errors.push(`${label} の op が未知: ${effect?.op}`);
    return;
  }
  if (effect.ref && !REFS.has(effect.ref)) errors.push(`${label} の参照先が未知: ${effect.ref}`);
  if (effect.op === "damage" && !effect.ref) errors.push(`${label} の damage に ref が無い`);
  if ((effect.op === "buff" || effect.op === "debuff") && !validMod(effect)) {
    errors.push(`${label} の ${effect.op} に stat / mode / value / duration が足りない`);
  }
  if (effect.op === "mark") {
    if (!effect.markId || !effect.duration) errors.push(`${label} の印に markId と duration が必要`);
    if (effect.markId && !MARKS[effect.markId]) errors.push(`${label} の印 ${effect.markId} が marks.js に無い`);
  }
  if (effect.op === "dot" && (!effect.ref || !effect.duration || !effect.name)) {
    errors.push(`${label} の dot に ref と duration と name が必要`);
  }
  if ((effect.op === "ifMark" || effect.op === "ifConsumed") && !(effect.markIds || []).length) {
    errors.push(`${label} の ${effect.op} に markIds が必要`);
  }
  if (effect.op === "dispel" && !["buff", "debuff", "mark", "dot"].includes(effect.what)) {
    errors.push(`${label} の dispel の what が不正`);
  }
}

function validMod(effect) {
  return (
    typeof effect.stat === "string" &&
    (effect.mode === "add" || effect.mode === "mul") &&
    typeof effect.value === "number" &&
    Number.isInteger(effect.duration) &&
    effect.duration >= 1
  );
}
