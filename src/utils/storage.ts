// 读取/写入 localStorage；兼容旧字段（deleted/updated_at/roomCode/syncedAt 缺失时补齐）
import { STORAGE_KEY, DEFAULT_PROFILE } from "@/utils/constants";
import type { CoupleProfile, ShopSnapshot, WishItem } from "@/types";

function now(): number {
  return Date.now();
}

function normalizeWish(w: Partial<WishItem> & Pick<WishItem, "id" | "category" | "title">): WishItem {
  const ts = Number(w.createdAt) || now();
  return {
    id: w.id,
    category: w.category,
    title: w.title,
    description: w.description,
    emoji: w.emoji ?? "🌸",
    mood: w.mood ?? "happy",
    price: w.price,
    tags: w.tags,
    createdBy: w.createdBy ?? "me",
    highlighted: !!w.highlighted,
    fulfilled: !!w.fulfilled,
    createdAt: ts,
    fulfilledAt: w.fulfilledAt ? Number(w.fulfilledAt) : undefined,
    deleted: !!w.deleted,
    updated_at: Number(w.updated_at) || ts,
  };
}

function normalizeProfile(p: Partial<CoupleProfile> | undefined): CoupleProfile {
  const base = { ...DEFAULT_PROFILE, ...(p ?? {}) } as CoupleProfile;
  return {
    me: {
      nickname: base.me?.nickname ?? DEFAULT_PROFILE.me.nickname,
      avatar: base.me?.avatar ?? DEFAULT_PROFILE.me.avatar,
    },
    partner: {
      nickname: base.partner?.nickname ?? DEFAULT_PROFILE.partner.nickname,
      avatar: base.partner?.avatar ?? DEFAULT_PROFILE.partner.avatar,
    },
    storeName: base.storeName ?? DEFAULT_PROFILE.storeName,
    updated_at: Number(base.updated_at) || now(),
  };
}

// 初次种子数据
function buildSeedData(): ShopSnapshot {
  const n = now();
  const day = 24 * 60 * 60 * 1000;
  const wish = (
    patch: Partial<WishItem> & Pick<WishItem, "id" | "category" | "title">,
  ): WishItem => normalizeWish({ ...patch });

  return {
    profile: normalizeProfile({
      me: DEFAULT_PROFILE.me,
      partner: DEFAULT_PROFILE.partner,
      storeName: DEFAULT_PROFILE.storeName,
      updated_at: n,
    }),
    createdAt: n,
    wishes: [
      wish({
        id: "seed-1",
        category: "menu",
        title: "冬天里的一碗关东煮",
        description: "想和你一起在路边摊吃热乎乎的关东煮，萝卜要两块！",
        emoji: "🍢",
        mood: "cozy",
        createdBy: "me",
        highlighted: true,
        createdAt: n - day * 2,
        updated_at: n - day * 2,
      }),
      wish({
        id: "seed-2",
        category: "gift",
        title: "一只软乎乎的抱抱熊",
        description: "抱在怀里写作业的那种，越大越好。",
        emoji: "🧸",
        mood: "happy",
        price: "心愿价 ¥88",
        createdBy: "partner",
        createdAt: n - day,
        updated_at: n - day,
      }),
      wish({
        id: "seed-3",
        category: "travel",
        title: "去看一次京都的樱花",
        description: "穿和服在哲学之道散步，吃抹茶冰淇淋。",
        emoji: "🌸",
        mood: "dreamy",
        tags: ["城市", "古镇", "美食"],
        createdBy: "me",
        createdAt: n - day * 3,
        updated_at: n - day * 3,
      }),
      wish({
        id: "seed-4",
        category: "custom",
        title: "周末一起赖床到中午",
        description: "窗帘拉开一点点阳光就好，谁都不许先起来。",
        emoji: "🌙",
        mood: "cozy",
        createdBy: "partner",
        highlighted: true,
        createdAt: n - day * 0.5,
        updated_at: n - day * 0.5,
      }),
    ],
  };
}

export function loadShopData(): ShopSnapshot {
  if (typeof window === "undefined") return buildSeedData();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = buildSeedData();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as Partial<ShopSnapshot> & {
      wishes?: Array<Partial<WishItem> & Pick<WishItem, "id" | "category" | "title">>;
    };
    const snapshot: ShopSnapshot = {
      profile: normalizeProfile(parsed.profile),
      wishes: Array.isArray(parsed.wishes)
        ? parsed.wishes.filter((w) => w && w.id && w.category && w.title).map(normalizeWish)
        : [],
      roomCode: parsed.roomCode,
      syncedAt: parsed.syncedAt ? Number(parsed.syncedAt) : undefined,
      createdAt: Number(parsed.createdAt) || now(),
    };
    return snapshot;
  } catch {
    return buildSeedData();
  }
}

export function saveShopData(data: ShopSnapshot): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // 静默失败
  }
}

export function resetShopData(): ShopSnapshot {
  const seed = buildSeedData();
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
  }
  return seed;
}
