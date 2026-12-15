import { MAX_ACTIONS } from "../config.js";
import { clearShield, effectiveStat, executeEffects, tickDots, tickStatuses } from "./effects.js";

/**
 * 行動順。
 *
 * 素早さが速いほうの素早さを目標値にする。
 * 生存者の行動値へ、それぞれの素早さを足す。
 * 目標値に達した者から、行動値を目標値ぶん引いて行動する。
 * 同じ素早さで同時に達したときは、順番を乱数で決める。
 * 素早さが違うのに同時に達したとき（端数の繰り越し）は、速いほうが先。
 *
 * 仕様文の「行動力」は、この行動値のこと。
 * 素早さが2倍なら、目標値に届く頻度も約2倍になり、行動回数も約2倍になる。
 */

export function createCombatant({ name, side, stats, skills }) {
  return {
    name,
    side,
    base: { ...stats },
    hp: stats.maxHp,
    shield: 0,
    damageTaken: 0,
    gauge: 0,
    tickSpeed: Math.max(1, stats.speed || 1),
    attackCount: 0,
    charges: {},
    statuses: [],
    dots: [],
    skills: skills || [],
  };
}

export function orderReady(ready, rng) {
  const pool = ready.slice();
  const ordered = [];
  while (pool.length) {
    let max = pool[0].tickSpeed;
    for (const unit of pool) if (unit.tickSpeed > max) max = unit.tickSpeed;
    const group = [];
    const rest = [];
    for (const unit of pool) {
      if (Math.abs(unit.tickSpeed - max) < 1e-6) group.push(unit);
      else rest.push(unit);
    }
    if (group.length > 1) rng.shuffle(group);
    ordered.push(...group);
    pool.length = 0;
    pool.push(...rest);
  }
  return ordered;
}

export function runBattle({ player, enemy, rng, maxActions = MAX_ACTIONS }) {
  const log = [];
  let actions = 0;
  let playerActions = 0;
  let enemyActions = 0;

  const names = player.skills.length ? player.skills.map((skill) => skill.name).join("、") : "なし";
  log.push({ k: "info", text: `装備（上の枠から発動）: ${names}` });

  while (player.hp > 0 && enemy.hp > 0 && actions < maxActions) {
    const living = [player, enemy].filter((unit) => unit.hp > 0);
    let target = 1;
    for (const unit of living) {
      unit.tickSpeed = Math.max(1, effectiveStat(unit, "speed"));
      if (unit.tickSpeed > target) target = unit.tickSpeed;
    }
    for (const unit of living) unit.gauge += unit.tickSpeed;
    const ready = living.filter((unit) => unit.gauge + 1e-9 >= target);
    const order = orderReady(ready, rng);
    for (const actor of order) {
      if (player.hp <= 0 || enemy.hp <= 0 || actor.hp <= 0) continue;
      actor.gauge -= target;
      const foe = actor === player ? enemy : player;
      performAction(actor, foe, log, rng);
      actions += 1;
      if (actor === player) playerActions += 1;
      else enemyActions += 1;
      if (player.hp <= 0 || enemy.hp <= 0 || actions >= maxActions) break;
    }
  }

  const victory = player.hp > 0 && enemy.hp <= 0;
  const timeout = player.hp > 0 && enemy.hp > 0;
  if (victory) log.push({ k: "system", text: "勝利。" });
  else if (timeout) log.push({ k: "system", text: `${maxActions}行動を超えても決着がつかなかった。敗北として扱う。` });
  else log.push({ k: "system", text: "敗北。" });
  log.push({
    k: "info",
    text: `${player.name}が受けた総ダメージは ${player.damageTaken}。戦闘が終わったので、総ダメージは0に戻る。`,
  });
  log.push({ k: "info", text: `${enemy.name}が受けた総ダメージは ${enemy.damageTaken}。` });
  log.push({ k: "info", text: `行動回数　${player.name} ${playerActions}　/　${enemy.name} ${enemyActions}` });

  return {
    victory,
    timeout,
    log,
    actions,
    playerActions,
    enemyActions,
    playerDamageTaken: player.damageTaken,
    enemyDamageTaken: enemy.damageTaken,
    player,
    enemy,
  };
}

function performAction(actor, foe, log, rng) {
  log.push({ k: "turn", side: actor.side, text: `― ${actor.name}の行動 ―` });
  // 自分の行動のはじめに、シールドは0になる。そのあと持続ダメージ。
  clearShield(actor, log);
  tickDots(actor, log);
  if (actor.hp <= 0) return;

  actor.attackCount += 1;
  executeEffects([{ op: "damage", ref: "attack", mult: 1 }], makeCtx(actor, foe, log, rng, { id: "_normal", name: "通常攻撃" }));
  if (actor.hp <= 0 || foe.hp <= 0) return;

  for (const skill of actor.skills) {
    if (actor.hp <= 0 || foe.hp <= 0) break;
    const every = skill.trigger?.n ?? 1;
    actor.charges[skill.id] = (actor.charges[skill.id] || 0) + 1;
    if (actor.charges[skill.id] < every) continue;
    actor.charges[skill.id] = 0;
    log.push({
      k: "skill",
      side: actor.side,
      text: `『${skill.name}』が発動した（通常攻撃${every}回ごと）。`,
    });
    executeEffects(skill.effects, makeCtx(actor, foe, log, rng, skill));
  }
  if (actor.hp > 0) tickStatuses(actor, log);
}

function makeCtx(actor, foe, log, rng, skill) {
  return { actor, foe, log, rng, skill, consumedMarks: [] };
}

