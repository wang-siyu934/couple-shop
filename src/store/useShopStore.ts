import { create } from "zustand";
import type {
  CoupleProfile,
  ShopSnapshot,
  SyncStatus,
  WishInput,
  WishItem,
} from "@/types";
import { loadShopData, saveShopData, resetShopData } from "@/utils/storage";
import { genId } from "@/utils/id";
import {
  loadCloudConfig,
  saveCloudConfig,
  clearCloudConfig,
  generateRoomCode,
  normalizeRoomCode,
} from "@/sync/cloudConfig";
import { getSupabaseClient, resetSupabaseClient } from "@/sync/supabaseClient";
import {
  ensureRoom,
  pullRoom,
  pushRoom,
  mergeLocalRemote,
} from "@/sync/SyncEngine";
import type { CloudConfigRow } from "@/sync/cloudConfig";

interface ShopStore extends ShopSnapshot {
  syncStatus: SyncStatus;
  syncError?: string;

  // 本地操作
  addWish: (input: WishInput) => void;
  toggleHighlight: (id: string) => void;
  toggleFulfilled: (id: string) => void;
  removeWish: (id: string) => void;
  updateProfile: (patch: Partial<CoupleProfile>) => void;

  // 同步操作
  getCloudConfig: () => CloudConfigRow | null;
  configureCloud: (cfg: CloudConfigRow) => Promise<void>;
  createRoom: () => Promise<string>;
  joinRoom: (code: string) => Promise<void>;
  leaveRoom: () => void;
  syncNow: () => Promise<void>;
  startAutoSync: () => () => void;
  reset: () => void;
}

const initial = loadShopData();

function persistPartial(s: Pick<ShopStore, "profile" | "wishes" | "roomCode" | "syncedAt" | "createdAt">): void {
  const snapshot: ShopSnapshot = {
    profile: s.profile,
    wishes: s.wishes,
    roomCode: s.roomCode,
    syncedAt: s.syncedAt,
    createdAt: s.createdAt,
  };
  saveShopData(snapshot);
}

function touchWish(w: WishItem): WishItem {
  return { ...w, updated_at: Date.now() };
}

function touchProfile(p: CoupleProfile): CoupleProfile {
  return { ...p, updated_at: Date.now() };
}

export const useShopStore = create<ShopStore>((set, get) => ({
  ...initial,
  syncStatus: initial.roomCode ? "ready" : "idle",
  syncError: undefined,

  // ---------- 本地操作 ----------
  addWish: (input) => {
    const now = Date.now();
    const wish: WishItem = {
      ...input,
      id: genId(),
      createdAt: now,
      highlighted: false,
      fulfilled: false,
      deleted: false,
      updated_at: now,
    };
    set((s) => {
      const next = { ...s, wishes: [wish, ...s.wishes] };
      persistPartial(next);
      return next;
    });
    // 异步推同步
    void get().syncNow().catch(() => void 0);
  },

  toggleHighlight: (id) => {
    set((s) => {
      const wishes = s.wishes.map((w) =>
        w.id === id ? touchWish({ ...w, highlighted: !w.highlighted }) : w,
      );
      const next = { ...s, wishes };
      persistPartial(next);
      return next;
    });
    void get().syncNow().catch(() => void 0);
  },

  toggleFulfilled: (id) => {
    const now = Date.now();
    set((s) => {
      const wishes = s.wishes.map((w) => {
        if (w.id !== id) return w;
        const willFulfill = !w.fulfilled;
        return touchWish({
          ...w,
          fulfilled: willFulfill,
          fulfilledAt: willFulfill ? now : undefined,
        });
      });
      const next = { ...s, wishes };
      persistPartial(next);
      return next;
    });
    void get().syncNow().catch(() => void 0);
  },

  removeWish: (id) => {
    // 软删：保留 deleted + updated_at，以便同步另一端知道该删
    set((s) => {
      const wishes = s.wishes.map((w) =>
        w.id === id ? touchWish({ ...w, deleted: true }) : w,
      );
      const next = { ...s, wishes };
      persistPartial(next);
      return next;
    });
    void get().syncNow().catch(() => void 0);
  },

  updateProfile: (patch) => {
    set((s) => {
      const profile = touchProfile({ ...s.profile, ...patch });
      const next = { ...s, profile };
      persistPartial(next);
      return next;
    });
    void get().syncNow().catch(() => void 0);
  },

  // ---------- 同步控制 ----------
  getCloudConfig: () => loadCloudConfig(),

  configureCloud: async (cfg) => {
    saveCloudConfig(cfg);
    resetSupabaseClient();
    // 尝试初始化客户端以验证 URL/Key 语法
    const c = getSupabaseClient(cfg);
    if (!c) throw new Error("无法创建 Supabase 客户端，请检查 URL 和 Key");
    set({ syncStatus: "ready", syncError: undefined });
  },

  createRoom: async () => {
    const cfg = loadCloudConfig();
    const client = getSupabaseClient(cfg);
    if (!client) {
      const err = new Error("请先在下方配置 Supabase URL 和 Anon Key");
      set({ syncStatus: "error", syncError: err.message });
      throw err;
    }
    const code = generateRoomCode();
    set({ syncStatus: "connecting", syncError: undefined });
    try {
      await ensureRoom(client, code);
      // 本地如果没房间号，直接使用这个
      set({ roomCode: code, syncStatus: "syncing" });
      // 首次：把本地数据同步上去
      const { profile, wishes } = get();
      await pushRoom(client, code, { profile, wishes });
      set({
        roomCode: code,
        syncedAt: Date.now(),
        syncStatus: "ready",
      });
      persistPartial({ ...get() });
      return code;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "创建房间失败";
      set({ syncStatus: "error", syncError: msg });
      throw err;
    }
  },

  joinRoom: async (rawCode) => {
    const cfg = loadCloudConfig();
    const client = getSupabaseClient(cfg);
    if (!client) {
      const err = new Error("请先在下方配置 Supabase URL 和 Anon Key");
      set({ syncStatus: "error", syncError: err.message });
      throw err;
    }
    const code = normalizeRoomCode(rawCode);
    if (!code) throw new Error("请输入小店暗号");
    set({ syncStatus: "connecting", syncError: undefined });
    try {
      await ensureRoom(client, code);
      // 先拉远端合并，再把合并结果整体写回
      const local = { profile: get().profile, wishes: get().wishes };
      const remote = await pullRoom(client, code);
      const merged = mergeLocalRemote({ local, remote });
      // 写回本地
      set({
        roomCode: code,
        profile: merged.profile,
        wishes: merged.wishes,
        syncedAt: Date.now(),
      });
      persistPartial({ ...get() });
      // 全量推回：确保所有本地行都已到远端（新用户首次加入会把对方数据也带进来，但远端更新过则不会覆盖）
      await pushRoom(client, code, { profile: merged.profile, wishes: merged.allWishes });
      set({ syncStatus: "ready", syncError: undefined });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "加入房间失败";
      set({ syncStatus: "error", syncError: msg });
      throw err;
    }
  },

  leaveRoom: () => {
    set({ roomCode: undefined, syncStatus: "idle", syncError: undefined });
    persistPartial({ ...get() });
    clearCloudConfig();
    resetSupabaseClient();
  },

  syncNow: async () => {
    const { roomCode } = get();
    if (!roomCode) return; // 没加入房间就不做
    const cfg = loadCloudConfig();
    const client = getSupabaseClient(cfg);
    if (!client) {
      set({ syncStatus: "error", syncError: "Supabase 未配置" });
      return;
    }
    const prevStatus = get().syncStatus;
    set({ syncStatus: "syncing", syncError: undefined });
    try {
      const local = { profile: get().profile, wishes: get().wishes };
      const remote = await pullRoom(client, roomCode);
      const merged = mergeLocalRemote({ local, remote });

      set({
        profile: merged.profile,
        wishes: merged.wishes,
        syncedAt: Date.now(),
      });
      persistPartial({ ...get() });
      await pushRoom(client, roomCode, { profile: merged.profile, wishes: merged.allWishes });
      set({ syncStatus: "ready" });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "同步失败";
      set({
        syncStatus: "error",
        syncError: msg,
      });
      // 失败不抛错，UI 展示即可
    } finally {
      // 如果之前是 connecting，保持 ready
      if (get().syncStatus === "syncing") {
        set({ syncStatus: prevStatus === "ready" || prevStatus === "syncing" ? "ready" : prevStatus });
      }
    }
  },

  startAutoSync: () => {
    // 每 30 秒做一次后台同步；如果 status=error/offline 也不放弃
    const id = window.setInterval(() => {
      const { roomCode, syncStatus } = get();
      if (!roomCode) return;
      if (syncStatus === "syncing" || syncStatus === "connecting") return;
      void get().syncNow();
    }, 30_000);
    // 页面聚焦时同步一次（切回来就能看到最新）
    const onFocus = () => {
      if (!get().roomCode) return;
      void get().syncNow();
    };
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("focus", onFocus);
    };
  },

  reset: () => {
    const fresh = resetShopData();
    set({
      ...fresh,
      syncStatus: "idle",
      syncError: undefined,
    });
    clearCloudConfig();
    resetSupabaseClient();
  },
}));
