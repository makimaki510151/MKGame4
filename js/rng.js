/**
 * 戦闘用の乱数。
 * テストでは random に固定関数を渡す。
 */
export function createRng(random = Math.random) {
  return {
    next() {
      return random();
    },
    /** min 以上 max 以下の整数。 */
    int(min, max) {
      return min + Math.floor(random() * (max - min + 1));
    },
    /** 0〜100 のパーセント判定。roll が percent 未満なら成功。 */
    chance(percent) {
      return random() * 100 < percent;
    },
    shuffle(list) {
      for (let i = list.length - 1; i > 0; i -= 1) {
        const j = Math.floor(random() * (i + 1));
        const tmp = list[i];
        list[i] = list[j];
        list[j] = tmp;
      }
      return list;
    },
  };
}
