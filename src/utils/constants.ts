import type { Mood, WishCategory } from "@/types";

// localStorage 主键
export const STORAGE_KEY = "couple-shop-data";

// 默认情侣资料
export const DEFAULT_PROFILE = {
  me: { nickname: "TT", avatar: "🐰" },
  partner: { nickname: "WSY", avatar: "🦊" },
  storeName: "我们的小铺",
};

// 品类配置
export interface CategoryConfig {
  key: WishCategory;
  label: string;
  desc: string;
  emoji: string;
  gradient: string;
  ring: string;
  emojiPool: string[];
  placeholder: string;
  accent: string;
}

export const CATEGORIES: CategoryConfig[] = [
  {
    key: "menu",
    label: "点菜许愿",
    desc: "今天想吃点什么呢",
    emoji: "🍜",
    gradient: "from-sakura-100 via-sakura-200 to-coral-100",
    ring: "ring-sakura-300",
    emojiPool: ["🍜", "🍣", "🍕", "🍔", "🍰", "🥟", "🍜", "🌮", "🍱", "🍩", "🧋", "🍦"],
    placeholder: "比如：一碗热乎乎的豚骨拉面",
    accent: "#FF6B6B",
  },
  {
    key: "gift",
    label: "想要的礼物",
    desc: "心里偷偷想要的那个小东西",
    emoji: "🎁",
    gradient: "from-lavender-100 via-lavender-200 to-sakura-200",
    ring: "ring-lavender-300",
    emojiPool: ["🎁", "🎀", "💍", "🧸", "👗", "👜", "🎧", "📷", "🕯️", "🪞", "🧴", "📚"],
    placeholder: "比如：一只软乎乎的抱抱熊",
    accent: "#C9A7E0",
  },
  {
    key: "travel",
    label: "想去的地方",
    desc: "下一站，去哪里走走",
    emoji: "✈️",
    gradient: "from-matcha-100 via-matcha-200 to-lavender-100",
    ring: "ring-matcha-300",
    emojiPool: ["✈️", "🌊", "🏔️", "🏝️", "🌆", "🌸", "🏞️", "🏖️", "🛤️", "🌅", "🚂", "🚲"],
    placeholder: "比如：去看一次京都的樱花",
    accent: "#A8D5BA",
  },
  {
    key: "custom",
    label: "定制愿望",
    desc: "什么都可以许的小宇宙",
    emoji: "🌟",
    gradient: "from-sakura-100 via-lavender-100 to-matcha-100",
    ring: "ring-coral-400",
    emojiPool: ["🌟", "💫", "🌙", "⭐", "🍀", "🎈", "🌈", "☁️", "🌸", "🦋", "🎐", "💭"],
    placeholder: "比如：周末一起赖床到中午",
    accent: "#FF8585",
  },
];

// 心情配置
export interface MoodConfig {
  key: Mood;
  label: string;
  emoji: string;
  color: string;
  bg: string;
}

export const MOODS: MoodConfig[] = [
  { key: "happy", label: "开心", emoji: "😊", color: "#FF6B6B", bg: "rgba(255, 182, 193, 0.25)" },
  { key: "excited", label: "雀跃", emoji: "🤩", color: "#E85C8E", bg: "rgba(255, 200, 165, 0.3)" },
  { key: "cozy", label: "慵懒", emoji: "😌", color: "#A8D5BA", bg: "rgba(168, 213, 186, 0.25)" },
  { key: "dreamy", label: "梦幻", emoji: "🌙", color: "#C9A7E0", bg: "rgba(201, 167, 224, 0.22)" },
];

// 旅行可选标签
export const TRAVEL_TAGS = ["海滩", "城市", "雪山", "古镇", "海岛", "山林", "夜景", "日出", "温泉", "露营", "公路", "美食"];

export function getCategory(key: WishCategory): CategoryConfig {
  return CATEGORIES.find((c) => c.key === key) ?? CATEGORIES[0];
}

export function getMood(key: Mood): MoodConfig {
  return MOODS.find((m) => m.key === key) ?? MOODS[0];
}
