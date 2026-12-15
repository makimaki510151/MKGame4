# データの追記

戦闘の数字と、画面に出るダンジョン・敵・スキルは、別々のファイルに置いてある。
新しい内容は、下のファイルへ足す。置いただけでは読み込まれないものがあるので、各見出しの「読み込み」までやる。

起動時に `js/validate.js` が検査する。壊れているとゲームは始まらず、画面に理由が出る。直してから再読み込みする。

強さの目安は、リポジトリのルートで次を実行する。

```
npm test
npm run sim
```

`sim` は、レベルと装備の有無ごとに勝率を出す。`!` が付いていたら、行動上限で時間切れになっている。

## 戦闘の定数

`js/config.js`

- 防御の上限と調整値、命中の最低値と調整値、最低ダメージ
- 経験値（どのダンジョンでも同じ）
- レベル上限、転生1回で何レベル分を足すか
- 初期の装備枠、1戦闘の行動上限
- マイルストーンの回数（10 / 100 / 1000）

画面の「戦いの決まり」は、ここの数値をそのまま表示する。

## レベル成長

`js/data/growth.js`

- `GROWTH` が規定値。体力は攻撃・防御・魔力の3倍を保つ（検査あり）。
- `GROWTH_CYCLE` の1行が、1レベルの「重複なしの3種」。
- 1巡で、各ステータスの出現回数が揃うようにする。
- 会心率と会心倍率は、ここには入れない。

転生ボーナスは「レベル1から10回上がったとき」と同じ並びを、転生回数だけ繰り返す。

基礎値そのものは `js/progress.js` の `BASE_STATS`。

## ダンジョンを足す

1. `js/data/dungeons.js` の配列の**末尾**に足す。並びが開放順。

```js
{
  id: "ruins",          // 英小文字。全体で一意
  name: "廃都",
  blurb: "短い説明。",
  dropRates: { 1: 10, 2: 8, 3: 6, 4: 4, 5: 2 }, // パーセント。最高10。難度が上がるほど下げる
}
```

2. `js/data/enemies/dungeon-06.js` を作り、難易度1〜5それぞれに通常の敵を2体以上書く（下の「敵」）。
3. `js/data/enemies/bosses.js` に、そのダンジョンの強い敵を難易度ごとに1体足す。出現率は `js/config.js` の `BOSS_CHANCE` で、10を超えない。
4. `js/data/enemies/index.js` に通常敵の import を足し、`enemies` 配列へ展開する。強い敵は `bosses.js` 経由で既に入る。
5. `js/data/skills/dungeon-06.js` を作り、難易度1〜5のスキルを1つずつ書く。
6. `js/data/skills/index.js` に import し、`skills` 配列へ展開する。

強い敵を倒すとその難易度を踏破し、次の難易度が開く。5段階の強い敵をすべて倒すと、装備枠が1つ増え、配列の次のダンジョンが開く。通常の敵に勝っても踏破にはならない。出撃画面には敵の名前も数値も出さない。
経験値はダンジョンに書かない。勝利 10〜12、敗北 7〜9 で固定。

## 敵を足す・数値を変える

各ダンジョンの `js/data/enemies/dungeon-0X.js`。

```js
defineEnemy({
  dungeonId: "cave",     // dungeons.js の id
  difficulty: 1,         // 1〜5。同じ難度に通常敵を2体以上。強い敵は bosses.js に1体
  key: "new-one",        // そのダンジョン内で一意。id はここから作られる
  boss: false,           // 強い敵は true。出現は BOSS_CHANCE%。倒すと次の難易度が開く
  name: "新しい敵",
  flavor: "ダンジョン画面の詳細に出る一文。",
  stats: {
    maxHp: 100, attack: 12, defense: 8, magic: 10,
    speed: 10, accuracy: 100, evasion: 8,
    critRate: 5, critDamage: 150,
  },
  skills: [
    {
      id: "new-enemy-skill",     // 他とかぶらない
      name: "技の名前",
      trigger: { type: "every_attacks", n: 3 },
      effects: [{ op: "damage", ref: "attack", mult: 1.4 }],
    },
  ],
})
```

同じ難易度の強さをそろえたいときは、`shiftStats(基準, { maxHp: 20, attack: -2 })` で差分だけ書ける。基準そのものをコピーして、数値を直接書き換えてもよい。

挑戦するたびに、その難易度の敵から1体が選ばれる。1戦に複数体は出ない。再挑戦でも、また1体引き直す。

敵スキルにマイルストーンは無い。`trigger` は、その敵の通常攻撃が n 回たまると発動する、という意味。
いま実装されている発動は `every_attacks` だけ。別の発動を足すときは `js/battle/engine.js` のカウント処理と、この説明を両方直す。

## スキルを足す

`js/data/skills/dungeon-0X.js` の配列にオブジェクトを足す。難易度1つにつき1個。

```js
{
  id: "ruins_bolt",
  name: "廃都の魔弾",
  dungeonId: "ruins",
  difficulty: 1,
  type: "attack", // attack / heal / shield / buff / debuff / mark / special （表示用）
  trigger: { type: "every_attacks", n: 3 },
  summary: "図鑑と装備画面に出る説明。効果の文とは別に、人が読んで分かるように書く。",
  effects: [
    { op: "damage", ref: "magic", mult: 1.4 },
  ],
  milestones: [
    { drops: 10, summary: "解放後に図鑑へ出る説明。", effects: [{ op: "damage", ref: "magic", mult: 0.3 }] },
    { drops: 100, summary: "100回で足される効果。", effects: [] },
    { drops: 1000, summary: "1000回で足される効果。", effects: [] },
  ],
}
```

ルール:

- 入手前の図鑑には名前も効果もドロップ率も出ない。入手後、`summary` と `effects` と、その難易度のドロップ率が見える。
- `milestones` は最初からデータに書いておく。画面では、その回数をドロップするまで summary も効果も `???`。
- このゲームはブラウザだけで動くので、データのファイルを開けば中身は読める。隠しているのは画面上だけ。
- ドロップ回数は、同じスキルが再び落ちるたびに増える。戦闘で使う強さは、その戦闘の開始時点の回数。
- マイルストーンは装備しているときだけ効く。
- 同じ行動で複数のスキルが n に達したときは、装備枠の上から順。途中で倒れると、それより下は発動しない。
- 通常攻撃は外しても1回に数える。参照するのは常に攻撃力。
- スキルのダメージは、基本的に魔力。攻撃力を使うのは例外なので、summary にそう書く。
- 割合のバフは `0.2` で +20%。会心率・会心倍率の加算は、そのまま百分率（`10` で +10%）。
- 印は付けただけでは効かない。`ifMark` か `ifConsumed` と組む。

### 効果 op

上から順に実行される。ダメージと回復の対象は決まっている。

| op | 何をするか | 主なフィールド |
|---|---|---|
| `damage` | 相手へダメージ。命中と会心を個別に振る | `ref`, `mult`, `flat`, `hits`, `hitBonus`, `critRateBonus`, `guaranteedCrit`, `defenseIgnore`（0.5で防御半減） |
| `heal` | 自分を回復。最大体力を超えない | `ref`, `mult`, `flat`, `maxHpRate`。`mult` を省略すると参照値は0 |
| `shield` | 自分のシールドを足す。次の自分の行動開始で0 | `ref`, `mult`, `flat`。`mult` 省略時は参照値0 |
| `buff` | 自分に補正。同じ名前は上書き | `stat`, `mode`(`add`/`mul`), `value`, `duration`, `name`。`target: "foe"` も可 |
| `debuff` | 相手に補正。負の value | 上と同じ。自分に付けるなら `target: "self"` |
| `mark` | 印を付けるだけ。数値は変えない | `markId`, `name`, `duration` |
| `dot` | 付与時に防御を通したダメージを、相手の行動開始時に発生 | `ref`, `mult`, `duration`, `name` |
| `selfDamage` | 自分を削る。総ダメージに入る | `maxHpRate`, `flat` |
| `ifMark` | 印があれば `then`、なければ `else` | `markIds`, `consume`, `then`, `else`。配列の順で最初の印を見る |
| `ifConsumed` | この発動ですでに消費した印があれば `then` | `markIds`, `then`。マイルストーンからコンボを強くするときに使う |
| `dispel` | 状態を消す | `target`(`foe`/`self`), `what`(`buff`/`debuff`/`mark`/`dot`), `count` |

`ref` に使える名前: `attack` `defense` `magic` `speed` `accuracy` `evasion` `critRate` `critDamage` `damageTaken` `maxHp` `hp`

補正の重なりは `(基礎 + add の合計) × (1 + mul の合計)`。素早さは最低1。

`duration` は「付与した行動のあと、そのユニット自身の行動が終わるたび1減る」回数。付与した行動では減らない。

### 印を新しく足す

1. `js/data/marks.js` に `id: "表示名"` を足す。
2. 誰かの `effects` に `{ op: "mark", markId, name, duration }` を置く。
3. 別のスキルの `ifMark` か `ifConsumed` で、その id を参照する。参照が無い印は検査で止まる。

## セーブ

`js/storage.js`。キーは `js/config.js` の `SAVE_KEY`。
中身を旧セーブから読めない形に変えたら、キーの `v1` を上げる。上げると、そのブラウザでは最初からになる。
レベルや所持スキルはブラウザの localStorage だけ。サーバーには送らない。
