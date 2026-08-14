// 情侣互动小店 - 类型定义（含同步字段）

export type WishCategory = "menu" | "gift" | "travel" | "custom";

export type Mood = "happy" | "excited" | "cozy" | "dreamy";

export type Creator = "me" | "partner";

export type SyncStatus =
  | "idle"        // 未启用同步
  | "offline"     // 配置了同步但当前无法连接
  | "connecting"  // 正在建立连接 / 首次拉取
  | "syncing"     // 正在上传或下载中
  | "ready"       // 已连接且无正在进行的动作
  | "error";      // 最近一次动作失败

export interface WishItem {
  id: string;
  category: WishCategory;
  title: string;
  description?: string;
  emoji: string;
  mood: Mood;
  price?: string; // 礼物价签
  tags?: string[]; // 旅行标签
  createdBy: Creator;
  highlighted: boolean;
  fulfilled: boolean;
  createdAt: number;
  fulfilledAt?: number;
  deleted: boolean;      // 软删标志（LWW 合并用）
  updated_at: number;    // 行级最后修改时间（LWW 依据）
}

export interface Person {
  nickname: string;
  avatar: string;
}

export interface CoupleProfile {
  me: Person;
  partner: Person;
  storeName: string;
  updated_at: number;
}

export interface ShopSnapshot {
  profile: CoupleProfile;
  wishes: WishItem[];
  roomCode?: string;
  syncedAt?: number;
  createdAt: number;
}

// 新增愿望时使用（自动生成 id 等同步字段）
export type WishInput = Omit<
  WishItem,
  "id" | "createdAt" | "highlighted" | "fulfilled" | "fulfilledAt" | "deleted" | "updated_at"
>;

// 同步配置：存在 localStorage 中
export interface CloudConfig {
  supabaseUrl: string;
  supabaseAnonKey: string;
}
