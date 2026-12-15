/**
 * 戦闘と進行の定数。
 *
 * ダメージ・命中・経験値のルールを変えるときは、まずここを編集する。
 * 画面の「戦いの決まり」も、この値を読んで表示している。
 */

/** 防御率の上限。防御力 / (防御力 + 調整値) がこれより大きくならない。 */
export const DEFENSE_CAP = 0.9;

/** 防御率の調整値。大きいほど防御が効きにくい。 */
export const DEFENSE_ADJUST = 100;

/** 命中率はこの値を下回らない（パーセント）。 */
export const MIN_HIT_RATE = 10;

/** 命中率の調整値。大きいほど回避が命中を落としにくい。 */
export const HIT_ADJUST = 100;

/** 回避による命中減少の係数。1 のとき減少率をそのまま使う。 */
export const HIT_COEFF = 1;

/** 命中した攻撃の最低ダメージ。 */
export const MIN_DAMAGE = 1;

/** 1レベルの必要経験値。どのダンジョンでも同じ。 */
export const XP_PER_LEVEL = 100;

/** 勝利時の経験値（両端を含む）。 */
export const XP_WIN_MIN = 10;
export const XP_WIN_MAX = 12;

/** 敗北時の経験値（両端を含む）。時間切れも敗北。 */
export const XP_LOSE_MIN = 7;
export const XP_LOSE_MAX = 9;

/** レベルの上限。ここまで来ると転生できる。 */
export const MAX_LEVEL = 100;

/** 転生1回につき、レベルアップ何回分のステータスを足すか。 */
export const REBIRTH_LEVELS = 10;

/** 初期のスキル装備枠。ダンジョンを完全踏破するたびに +1。 */
export const BASE_SKILL_SLOTS = 5;

/** 1戦闘の行動数の上限。超えたら決着つかず敗北。 */
export const MAX_ACTIONS = 400;

/** スキルの隠された力が開くドロップ回数。 */
export const MILESTONE_DROPS = [10, 100, 1000];

/** 難易度の段階数。ダンジョンは必ずこの数だけ敵とスキルを持つ。 */
export const DIFFICULTY_COUNT = 5;

/**
 * 各難易度で、通常の敵ではなく強い敵が出る確率（パーセント）。
 * 10を超えない。この敵を倒すと、次の難易度が開く。
 */
export const BOSS_CHANCE = 8;

/** ブラウザの localStorage に保存するキー。構成を壊す変更をしたら数字を上げる。 */
export const SAVE_KEY = "mkgame4.save.v1";
