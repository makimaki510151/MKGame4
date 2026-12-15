import { BASE_SKILL_SLOTS, SAVE_KEY } from "./config.js";
import { dungeons } from "./data/dungeons.js";
import { isFullyCleared } from "./game/clears.js";

/**
 * セーブはブラウザの localStorage だけ。サーバーには送らない。
 * 別のブラウザ、別の端末には引き継がれない。
 *
 * 中身を大きく変えて古いセーブを読めなくしたら、config.js の SAVE_KEY を上げる。
 * （上げると、そのブラウザでは最初からになる）
 */

export function createSave() {
  return {
    v: 1,
    level: 1,
    xp: 0,
    rebirths: 0,
    /** skillId -> { drops: number } ドロップのたびに増える。0回のスキルは図鑑に出ない。 */
    owned: {},
    /** 装備中の skillId。空きは null。長さは装備枠に揃える。 */
    equipped: Array.from({ length: BASE_SKILL_SLOTS }, () => null),
    /** dungeonId -> { "1": true, ... } 初めて勝った難易度。 */
    clears: {},
    /** 直近の戦闘ログ。新しいものが先頭。 */
    history: [],
    settings: { detailLog: true },
    lifetime: { battles: 0, wins: 0 },
  };
}

export function skillSlotCount(save) {
  const cleared = dungeons.filter((dungeon) => isFullyCleared(save, dungeon.id)).length;
  return BASE_SKILL_SLOTS + cleared;
}

export function normalizeSave(raw) {
  const save = createSave();
  if (!raw || raw.v !== 1) return save;
  save.level = clampInt(raw.level, 1, 100);
  save.xp = clampInt(raw.xp, 0, 99);
  save.rebirths = clampInt(raw.rebirths, 0, 9999);
  save.owned = {};
  if (raw.owned && typeof raw.owned === "object") {
    for (const [id, entry] of Object.entries(raw.owned)) {
      const drops = clampInt(entry?.drops, 0, 1000000);
      if (drops > 0) save.owned[id] = { drops };
    }
  }
  save.clears = {};
  if (raw.clears && typeof raw.clears === "object") {
    for (const [dungeonId, flags] of Object.entries(raw.clears)) {
      save.clears[dungeonId] = {};
      if (!flags || typeof flags !== "object") continue;
      for (const difficulty of [1, 2, 3, 4, 5]) {
        if (flags[difficulty]) save.clears[dungeonId][difficulty] = true;
      }
    }
  }
  const slots = skillSlotCount(save);
  const equipped = Array.isArray(raw.equipped) ? raw.equipped : [];
  save.equipped = Array.from({ length: slots }, (_, index) => {
    const id = equipped[index];
    return typeof id === "string" && save.owned[id] ? id : null;
  });
  // 同じスキルの二重装備を外す
  const seen = new Set();
  save.equipped = save.equipped.map((id) => {
    if (!id || seen.has(id)) return null;
    seen.add(id);
    return id;
  });
  save.history = Array.isArray(raw.history) ? raw.history.slice(0, 30) : [];
  save.settings = { detailLog: raw.settings?.detailLog !== false };
  save.lifetime = {
    battles: clampInt(raw.lifetime?.battles, 0, 10000000),
    wins: clampInt(raw.lifetime?.wins, 0, 10000000),
  };
  return save;
}

function clampInt(value, min, max) {
  const n = Math.floor(Number(value));
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

export function loadSave(storage = safeLocalStorage()) {
  if (!storage) return createSave();
  try {
    const text = storage.getItem(SAVE_KEY);
    if (!text) return createSave();
    return normalizeSave(JSON.parse(text));
  } catch {
    return createSave();
  }
}

export function writeSave(save, storage = safeLocalStorage()) {
  if (!storage) return false;
  const payload = JSON.stringify(save);
  try {
    storage.setItem(SAVE_KEY, payload);
    return true;
  } catch {
    // 容量を超えたら記録を古い順に削って一度だけやり直す。
    save.history = save.history.slice(0, 5);
    try {
      storage.setItem(SAVE_KEY, JSON.stringify(save));
      return true;
    } catch {
      return false;
    }
  }
}

export function resetSave(storage = safeLocalStorage()) {
  const save = createSave();
  writeSave(save, storage);
  return save;
}

function safeLocalStorage() {
  try {
    if (typeof localStorage === "undefined") return null;
    return localStorage;
  } catch {
    return null;
  }
}
