import type { SupabaseClient } from "@supabase/supabase-js";
import { TABLES } from "./supabaseClient";
import type { CoupleProfile, WishItem } from "@/types";

export interface RemoteWishRow {
  wish_id: string;
  room_code: string;
  wish_json: WishItem;
  updated_at: string; // ISO timestamp
  created_at: string;
}

export interface RemoteProfileRow {
  room_code: string;
  profile_json: CoupleProfile;
  updated_at: string;
  created_at: string;
}

export interface MergeResult {
  profile: CoupleProfile;
  wishes: WishItem[]; // 不包含软删项
  allWishes: WishItem[]; // 包含软删项，用于写回
  pulled: number;
  pushed: number;
  deleted: number;
}

/**
 * 拉取某房间的远端所有愿望 + profile。
 * 表中没有的行返回空数组/undefined。
 */
export async function pullRoom(
  client: SupabaseClient,
  roomCode: string,
): Promise<{ profile: CoupleProfile | null; wishes: WishItem[] }> {
  const [wRes, pRes] = await Promise.all([
    client
      .from(TABLES.WISHES)
      .select("wish_id, wish_json, updated_at, created_at")
      .eq("room_code", roomCode),
    client
      .from(TABLES.PROFILES)
      .select("profile_json, updated_at, created_at")
      .eq("room_code", roomCode)
      .maybeSingle(),
  ]);

  if (wRes.error) throw new Error(`拉取愿望失败：${wRes.error.message}`);
  if (pRes.error && pRes.error.code !== "PGRST116") {
    // PGRST116 = 0 rows on maybeSingle，是正常的
    throw new Error(`拉取资料失败：${pRes.error.message}`);
  }

  const wishes: WishItem[] = (wRes.data ?? []).map((row) => {
    const w = (row as unknown as RemoteWishRow).wish_json;
    return normalizeWish(w, (row as unknown as RemoteWishRow).wish_id);
  });

  const profileRow = pRes.data as RemoteProfileRow | null;
  const profile = profileRow ? normalizeProfile(profileRow.profile_json) : null;

  return { profile, wishes };
}

/**
 * 推送本地 wishes + profile 到某个房间，按行级 upsert。
 * 只上传 updated_at >= since 的行（省流量）。since=0 表示全量。
 */
export async function pushRoom(
  client: SupabaseClient,
  roomCode: string,
  data: {
    profile: CoupleProfile | null;
    wishes: WishItem[];
  },
): Promise<{ rows: number }> {
  const upserts: Array<Promise<unknown>> = [];

  if (data.profile) {
    const profileRow: Omit<RemoteProfileRow, "created_at"> & { created_at?: string } = {
      room_code: roomCode,
      profile_json: data.profile,
      updated_at: new Date(data.profile.updated_at).toISOString(),
    };
    upserts.push(
      client
        .from(TABLES.PROFILES)
        .upsert(profileRow, { onConflict: "room_code" }) as unknown as Promise<unknown>,
    );
  }

  for (const w of data.wishes) {
    const row: Omit<RemoteWishRow, "created_at"> & { created_at?: string } = {
      wish_id: w.id,
      room_code: roomCode,
      wish_json: w,
      updated_at: new Date(w.updated_at).toISOString(),
    };
    upserts.push(
      client
        .from(TABLES.WISHES)
        .upsert(row, { onConflict: "wish_id" }) as unknown as Promise<unknown>,
    );
  }

  if (upserts.length === 0) return { rows: 0 };

  // 分片并发，避免一次超多
  const CHUNK = 20;
  for (let i = 0; i < upserts.length; i += CHUNK) {
    const chunk = upserts.slice(i, i + CHUNK);
    const results = await Promise.all(chunk);
    for (const r of results as Array<{ error?: { message: string } }>) {
      if (r?.error) throw new Error(`推送行失败：${r.error.message}`);
    }
  }
  return { rows: upserts.length };
}

/**
 * 创建房间（只是往 shop_rooms 里插一条 room_code，无则创建有则跳过）
 */
export async function ensureRoom(client: SupabaseClient, roomCode: string): Promise<void> {
  const { error } = await client.from(TABLES.ROOMS).upsert(
    { room_code: roomCode },
    { onConflict: "room_code", ignoreDuplicates: true },
  );
  if (error) throw new Error(`创建房间失败：${error.message}`);
}

/**
 * LWW 合并：远端 vs 本地，按 updated_at 大者胜。
 * 返回合并后的 wish[]（含软删）+ profile。
 */
export function mergeLocalRemote(params: {
  local: { profile: CoupleProfile; wishes: WishItem[] };
  remote: { profile: CoupleProfile | null; wishes: WishItem[] };
}): MergeResult {
  const { local, remote } = params;

  // profile LWW
  let mergedProfile: CoupleProfile;
  if (!remote.profile) {
    mergedProfile = local.profile;
  } else {
    mergedProfile =
      remote.profile.updated_at >= local.profile.updated_at ? remote.profile : local.profile;
  }

  // 合并 wishes
  const map = new Map<string, WishItem>();
  for (const w of local.wishes) map.set(w.id, w);

  let pulled = 0;
  for (const rw of remote.wishes) {
    const lw = map.get(rw.id);
    if (!lw) {
      map.set(rw.id, rw);
      pulled++;
      continue;
    }
    if (rw.updated_at >= lw.updated_at) {
      // 远端更新或平局，远端胜
      if (!shallowWishEqual(rw, lw)) {
        pulled++;
      }
      map.set(rw.id, rw);
    }
    // 否则保留本地
  }

  // 计数：已删除过滤数
  const all = Array.from(map.values());
  const deleted = all.filter((w) => w.deleted).length;

  return {
    profile: mergedProfile,
    wishes: all.filter((w) => !w.deleted),
    allWishes: all,
    pulled,
    pushed: 0, // caller 决定
    deleted,
  };
}

// -------------- helpers --------------

function normalizeWish(w: WishItem, fallbackId?: string): WishItem {
  const id = w.id ?? fallbackId ?? String(Math.random());
  return {
    id,
    category: w.category,
    title: w.title ?? "",
    description: w.description,
    emoji: w.emoji ?? "🌸",
    mood: w.mood ?? "happy",
    price: w.price,
    tags: w.tags,
    createdBy: w.createdBy ?? "me",
    highlighted: !!w.highlighted,
    fulfilled: !!w.fulfilled,
    createdAt: Number(w.createdAt) || Date.now(),
    fulfilledAt: w.fulfilledAt ? Number(w.fulfilledAt) : undefined,
    deleted: !!w.deleted,
    updated_at: Number(w.updated_at) || Number(w.createdAt) || Date.now(),
  };
}

function normalizeProfile(p: CoupleProfile): CoupleProfile {
  return {
    me: {
      nickname: p.me?.nickname ?? "我",
      avatar: p.me?.avatar ?? "🐰",
    },
    partner: {
      nickname: p.partner?.nickname ?? "对方",
      avatar: p.partner?.avatar ?? "🐱",
    },
    storeName: p.storeName ?? "我们的小铺",
    updated_at: Number(p.updated_at) || Date.now(),
  };
}

function shallowWishEqual(a: WishItem, b: WishItem): boolean {
  return (
    a.id === b.id &&
    a.title === b.title &&
    a.description === b.description &&
    a.emoji === b.emoji &&
    a.mood === b.mood &&
    a.price === b.price &&
    a.highlighted === b.highlighted &&
    a.fulfilled === b.fulfilled &&
    a.deleted === b.deleted &&
    a.updated_at === b.updated_at &&
    a.createdBy === b.createdBy &&
    arraysEqual(a.tags, b.tags)
  );
}

function arraysEqual<T>(a?: T[], b?: T[]): boolean {
  if (!a && !b) return true;
  if (!a || !b) return false;
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}
