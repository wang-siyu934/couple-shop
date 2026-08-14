export const CLOUD_CONFIG_KEY = "couple-shop-cloud-config";

export interface CloudConfigRow {
  supabaseUrl: string;
  supabaseAnonKey: string;
}

// 从 Vite 构建环境变量中读取（Vercel/Netlify 后台可配置）
function envCloudConfig(): CloudConfigRow | null {
  const meta = (import.meta as unknown as { env?: Record<string, unknown> }).env ?? {};
  const url = (meta.VITE_SUPABASE_URL as string | undefined)?.trim();
  const key = (meta.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();
  if (!url || !key) return null;
  return { supabaseUrl: url, supabaseAnonKey: key };
}

export function loadCloudConfig(): CloudConfigRow | null {
  if (typeof window === "undefined") return envCloudConfig();
  try {
    const raw = window.localStorage.getItem(CLOUD_CONFIG_KEY);
    if (!raw) return envCloudConfig();
    const parsed = JSON.parse(raw) as Partial<CloudConfigRow>;
    if (!parsed.supabaseUrl || !parsed.supabaseAnonKey) return envCloudConfig();
    return parsed as CloudConfigRow;
  } catch {
    return envCloudConfig();
  }
}

// 是否已经通过环境变量配置好（此时本地不必再手动填）
export function isCloudConfigFromEnv(): boolean {
  return !!envCloudConfig();
}

export function saveCloudConfig(cfg: CloudConfigRow): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CLOUD_CONFIG_KEY, JSON.stringify(cfg));
}

export function clearCloudConfig(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(CLOUD_CONFIG_KEY);
}

// 暗号生成：3 个汉字的可爱词组（取 279936 种组合的一个小子集，足够用且好记忆）
const CIPHER_WORDS = [
  "西瓜", "草莓", "樱桃", "蜜桃", "椰果", "奶糖", "布丁", "果冻",
  "云朵", "月亮", "棉花", "茉莉", "柠檬", "薄荷", "蜂蜜", "柚子",
  "泡芙", "松饼", "麻薯", "年糕", "橘子", "荔枝", "芒果", "可可",
  "薄荷", "饼干", "蛋糕", "蛋挞", "可丽", "班戟", "栗子", "紫薯",
];

export function generateRoomCode(): string {
  const pick = () => CIPHER_WORDS[Math.floor(Math.random() * CIPHER_WORDS.length)];
  return `${pick()}${pick()}${pick()}`;
}

// 规范化暗号：去空格，统一小写字母
export function normalizeRoomCode(code: string): string {
  return code.trim().replace(/\s+/g, "").toLowerCase();
}
