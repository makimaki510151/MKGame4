/** 画面とログで使う表示名。計算そのものには使わない。 */

export const STAT_LABEL = {
  maxHp: "最大体力",
  hp: "体力",
  attack: "攻撃力",
  defense: "防御力",
  magic: "魔力",
  speed: "素早さ",
  accuracy: "命中",
  evasion: "回避",
  critRate: "会心率",
  critDamage: "会心倍率",
  damageTaken: "総ダメージ",
};

/** レベルアップで上がり得るステータス。会心は対象外。 */
export const GROWTH_STATS = [
  "maxHp",
  "attack",
  "defense",
  "magic",
  "speed",
  "accuracy",
  "evasion",
];

export const SKILL_TYPE_LABEL = {
  attack: "攻撃",
  heal: "回復",
  shield: "盾",
  buff: "バフ",
  debuff: "デバフ",
  mark: "印",
  special: "特殊",
};

export const REF_LABEL = {
  attack: "攻撃力",
  defense: "防御力",
  magic: "魔力",
  speed: "素早さ",
  accuracy: "命中",
  evasion: "回避",
  critRate: "会心率",
  critDamage: "会心倍率",
  damageTaken: "この戦闘で受けた総ダメージ",
  maxHp: "最大体力",
  hp: "現在体力",
};
