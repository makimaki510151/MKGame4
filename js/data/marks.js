/**
 * 印の一覧。
 *
 * 印は、付いただけでは体力もステータスも動かない。
 * ほかのスキルの ifMark / ifConsumed が参照したときだけ意味を持つ。
 *
 * 新しい印を足すとき:
 * 1. ここに id と表示名を追加する。id は英小文字。
 * 2. 誰かの effects に { op: "mark", markId: "新しいid", name: "表示名", duration: 4 } を置く。
 * 3. 別のスキルの ifMark か ifConsumed で、その id を参照する。
 *    参照するスキルがない印は、図鑑で「まだ組む相手がいない」と出る。
 */

export const MARKS = {
  kanpa: "看破",
  lacer: "裂傷",
  swamp: "沼",
  burn: "焼印",
  void: "虚",
};

export function markName(markId) {
  return MARKS[markId] || markId;
}
