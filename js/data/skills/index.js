/**
 * スキルの集合場所。
 *
 * 新しいファイルを作ったら import し、skills 配列に展開する。
 * 置いただけでは図鑑にもドロップにも出ない。
 *
 * ドロップは「そのダンジョン・その難易度」のスキルが1つだけ対象。
 * 同じ組が2つあるとデータ検査で止まる。
 */
import { MILESTONE_DROPS } from "../../config.js";
import { caveSkills } from "./dungeon-01.js";
import { shrineSkills } from "./dungeon-02.js";
import { swampSkills } from "./dungeon-03.js";
import { mineSkills } from "./dungeon-04.js";
import { towerSkills } from "./dungeon-05.js";

export const skills = [
  ...caveSkills,
  ...shrineSkills,
  ...swampSkills,
  ...mineSkills,
  ...towerSkills,
];

export function getSkill(skillId) {
  return skills.find((skill) => skill.id === skillId) || null;
}

export function getSkillByDrop(dungeonId, difficulty) {
  return skills.find((skill) => skill.dungeonId === dungeonId && skill.difficulty === difficulty) || null;
}

/** 図鑑に出す効果。解放済みのマイルストーンだけ後ろに連結する。 */
export function expandEffects(skill, drops) {
  const effects = [...(skill.effects || [])];
  for (const milestone of skill.milestones || []) {
    if (drops >= milestone.drops) effects.push(...milestone.effects);
  }
  return effects;
}

export function unlockedMilestones(skill, drops) {
  return (skill.milestones || []).filter((milestone) => drops >= milestone.drops);
}

export function newlyUnlockedMilestones(skill, before, after) {
  return (skill.milestones || []).filter((milestone) => before < milestone.drops && after >= milestone.drops);
}

export function walkEffects(effects, visit) {
  for (const effect of effects || []) {
    visit(effect);
    if (effect.then) walkEffects(effect.then, visit);
    if (effect.else) walkEffects(effect.else, visit);
  }
}

export function effectsOf(skill) {
  const all = [...(skill.effects || [])];
  for (const milestone of skill.milestones || []) all.push(...(milestone.effects || []));
  return all;
}

export function skillsThatApply(markId) {
  return skills.filter((skill) => {
    let found = false;
    walkEffects(effectsOf(skill), (effect) => {
      if (effect.op === "mark" && effect.markId === markId) found = true;
    });
    return found;
  });
}

export function skillsThatConsume(markId) {
  return skills.filter((skill) => {
    let found = false;
    walkEffects(effectsOf(skill), (effect) => {
      const ids = effect.markIds || [];
      if ((effect.op === "ifMark" || effect.op === "ifConsumed") && ids.includes(markId)) found = true;
    });
    return found;
  });
}

export const EXPECTED_MILESTONES = MILESTONE_DROPS;
