import { useEffect, useMemo, useState } from "react";
import {
  X,
  Cloud,
  Wifi,
  WifiOff,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Link2Off,
  Sparkles,
  ArrowUpDown,
  ExternalLink,
  Copy,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Handshake,
  ShieldCheck,
} from "lucide-react";
import { useShopStore } from "@/store/useShopStore";
import { isCloudConfigFromEnv } from "@/sync/cloudConfig";
import { relativeTime } from "@/utils/format";
import { cn } from "@/lib/utils";

interface SyncPanelProps {
  open: boolean;
  onClose: () => void;
}

export default function SyncPanel({ open, onClose }: SyncPanelProps) {
  const profile = useShopStore((s) => s.profile);
  const roomCode = useShopStore((s) => s.roomCode);
  const syncedAt = useShopStore((s) => s.syncedAt);
  const syncStatus = useShopStore((s) => s.syncStatus);
  const syncError = useShopStore((s) => s.syncError);

  const getCloudConfig = useShopStore((s) => s.getCloudConfig);
  const configureCloud = useShopStore((s) => s.configureCloud);
  const createRoom = useShopStore((s) => s.createRoom);
  const joinRoom = useShopStore((s) => s.joinRoom);
  const leaveRoom = useShopStore((s) => s.leaveRoom);
  const syncNow = useShopStore((s) => s.syncNow);

  const [cloudUrl, setCloudUrl] = useState("");
  const [cloudKey, setCloudKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [joinCode, setJoinCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [localMsg, setLocalMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [fromEnv] = useState<boolean>(() => isCloudConfigFromEnv());

  // 打开时载入已保存的配置（环境变量模式下不覆盖，只是展示）
  useEffect(() => {
    if (open) {
      const cfg = getCloudConfig();
      if (cfg) {
        setCloudUrl(cfg.supabaseUrl);
        setCloudKey(cfg.supabaseAnonKey);
      }
    }
  }, [open, getCloudConfig]);

  useEffect(() => {
    if (!open) {
      setLocalMsg(null);
      setBusy(false);
      setCopied(false);
    }
  }, [open]);

  const statusBadge = useMemo(() => {
    switch (syncStatus) {
      case "idle":
        return {
          label: "本地模式",
          desc: "还没和云端连起来",
          icon: WifiOff,
          className: "bg-ink-light/20 text-ink-soft",
          dot: "bg-ink-light",
        };
      case "ready":
        return {
          label: "云端已连接",
          desc: syncedAt ? `上次同步 ${relativeTime(syncedAt)}` : "数据同步中",
          icon: Wifi,
          className: "bg-matcha-100 text-matcha-400",
          dot: "bg-matcha-400 animate-twinkle",
        };
      case "connecting":
      case "syncing":
        return {
          label: "同步中…",
          desc: "正在把小铺的小心愿搬来搬去",
          icon: Loader2,
          className: "bg-lavender-100 text-lavender-400",
          dot: "bg-lavender-400 animate-twinkle",
        };
      case "error":
        return {
          label: "同步失败",
          desc: syncError ?? "请检查网络或重新配置",
          icon: AlertTriangle,
          className: "bg-coral-50 text-coral",
          dot: "bg-coral animate-heartbeat",
        };
      case "offline":
        return {
          label: "离线",
          desc: "暂时连不上云端，稍后会自动重试",
          icon: WifiOff,
          className: "bg-sakura-50 text-sakura-400",
          dot: "bg-sakura-400",
        };
      default:
        return {
          label: syncStatus,
          desc: "",
          icon: Wifi,
          className: "bg-sakura-50 text-ink-soft",
          dot: "bg-sakura-300",
        };
    }
  }, [syncStatus, syncedAt, syncError]);

  if (!open) return null;

  const savedCfg = !!cloudUrl && !!cloudKey;

  const handleSaveCloud = async () => {
    if (!cloudUrl.trim() || !cloudKey.trim()) {
      setLocalMsg({ type: "err", text: "请同时填写 URL 和 Anon Key" });
      return;
    }
    setBusy(true);
    try {
      await configureCloud({
        supabaseUrl: cloudUrl.trim(),
        supabaseAnonKey: cloudKey.trim(),
      });
      setLocalMsg({ type: "ok", text: "云端配置保存好啦，可以继续创建或加入房间～" });
    } catch (err) {
      setLocalMsg({ type: "err", text: err instanceof Error ? err.message : "配置失败" });
    } finally {
      setBusy(false);
    }
  };

  const handleCreateRoom = async () => {
    if (!savedCfg) {
      setLocalMsg({ type: "err", text: "请先保存好 Supabase 配置再创建房间" });
      return;
    }
    setBusy(true);
    try {
      const code = await createRoom();
      setJoinCode(code);
      setLocalMsg({ type: "ok", text: `小店暗号「${code}」已生成，快发给对方吧！` });
    } catch (err) {
      setLocalMsg({ type: "err", text: err instanceof Error ? err.message : "创建失败" });
    } finally {
      setBusy(false);
    }
  };

  const handleJoinRoom = async () => {
    if (!savedCfg) {
      setLocalMsg({ type: "err", text: "请先保存好 Supabase 配置再加入房间" });
      return;
    }
    if (!joinCode.trim()) {
      setLocalMsg({ type: "err", text: "暗号呢？找对方要来填在这里～" });
      return;
    }
    setBusy(true);
    try {
      await joinRoom(joinCode);
      setLocalMsg({ type: "ok", text: "欢迎回到「" + profile.storeName + "」，现在已经和对方的小铺连起来啦！" });
    } catch (err) {
      setLocalMsg({ type: "err", text: err instanceof Error ? err.message : "加入失败" });
    } finally {
      setBusy(false);
    }
  };

  const handleSyncNow = async () => {
    setBusy(true);
    try {
      await syncNow();
      setLocalMsg({ type: "ok", text: "已立刻同步一次～" });
    } catch {
      setLocalMsg({ type: "err", text: "同步失败，请再试" });
    } finally {
      setBusy(false);
    }
  };

  const handleLeave = () => {
    if (!confirm("退出同步房间后，小铺将回到本地模式，对方会不再看到你的更新。确认退出？")) {
      return;
    }
    leaveRoom();
    setJoinCode("");
    setLocalMsg({ type: "ok", text: "已退出同步模式，现在是只属于你一个人的小铺" });
  };

  const copyRoomCode = async () => {
    if (!roomCode) return;
    try {
      await navigator.clipboard.writeText(roomCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setLocalMsg({ type: "err", text: "复制失败，你可以手动选中文本复制" });
    }
  };

  const BadgeIcon = statusBadge.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6" role="dialog">
      {/* 遮罩 */}
      <button
        type="button"
        onClick={onClose}
        aria-label="关闭"
        className="absolute inset-0 bg-ink/30 backdrop-blur-sm"
      />

      {/* 弹窗 */}
      <div className="relative flex h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-bubble border-2 border-white/80 bg-gradient-to-br from-paper to-sakura-50 shadow-glow sm:h-auto sm:max-h-[90vh] sm:rounded-bubble">
        {/* 顶部 */}
        <div className="relative overflow-hidden border-b border-sakura-100 px-5 py-4 sm:px-6">
          <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-lavender-200/40 blur-3xl" />
          <div className="pointer-events-none absolute -left-8 top-10 h-24 w-24 rounded-full bg-sakura-200/40 blur-2xl" />
          <div className="relative flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Cloud className="h-6 w-6 text-coral" />
                <h2 className="font-cute text-2xl text-ink">同步小铺</h2>
              </div>
              <p className="mt-1 font-body text-sm text-ink-soft">
                一句暗号，两个人的小店就能在云端连起来 💕
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-1.5 text-ink-soft transition-all hover:bg-sakura-50 hover:text-coral"
              aria-label="关闭"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* 连接状态徽章 */}
          <div className={cn("relative mt-4 inline-flex items-center gap-2 rounded-pill px-3 py-1.5 font-cute text-sm", statusBadge.className)}>
            <span className="relative flex h-2 w-2">
              <span className={cn("absolute inline-flex h-full w-full rounded-full opacity-75", statusBadge.dot, "animate-ping")} />
              <span className={cn("relative inline-flex h-2 w-2 rounded-full", statusBadge.dot)} />
            </span>
            <BadgeIcon className={cn("h-4 w-4", syncStatus === "syncing" && "animate-spin")} />
            {statusBadge.label}
          </div>
          {statusBadge.desc && (
            <p className="mt-1 font-body text-xs text-ink-light">{statusBadge.desc}</p>
          )}
        </div>

        {/* 内容区 */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {/* 1. Supabase 配置 */}
          <section className="rounded-tag border border-dashed border-lavender-200 bg-white/60 p-4">
            {fromEnv ? (
              <div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-matcha-400" />
                  <h3 className="font-cute text-lg text-ink">① 云端小铺已配置好啦 ✨</h3>
                </div>
                <p className="mt-1 font-body text-xs text-ink-soft">
                  我已经在部署后台帮你们把 Supabase URL 和 Anon Key 都设好了，<br />
                  你和对象谁打开这个网页，<span className="font-cute text-coral">都不需要再手动填</span>。
                  直接去下面第 ② 步创建或加入暗号房间就好～
                </p>
                <div className="mt-3 space-y-2">
                  <div>
                    <label className="mb-1 block font-cute text-xs text-ink-soft">Supabase Project URL（已注入，只读）</label>
                    <input
                      className="input-cute font-body text-sm opacity-80"
                      value={cloudUrl}
                      readOnly
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-cute text-xs text-ink-soft">anon public key（已注入，只读）</label>
                    <input
                      className="input-cute font-body text-sm opacity-80"
                      value={showKey ? cloudKey : "••••••••••••••••••••"}
                      readOnly
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-2">
                  <KeyRound className="h-5 w-5 text-lavender-400" />
                  <h3 className="font-cute text-lg text-ink">① 配置云端小铺（一次性）</h3>
                </div>
                <p className="mt-1 font-body text-xs text-ink-soft">
                  我们用 <span className="font-cute">Supabase 免费层</span> 作为云端小铺数据库。
                  下方把 URL 和 Anon Key 贴进来，两边各自保存一次就好。
                  <a
                    href="https://supabase.com/dashboard/project/_/settings/api"
                    target="_blank"
                    rel="noreferrer"
                    className="ml-1 inline-flex items-center gap-0.5 font-cute text-coral hover:underline"
                  >
                    去哪里拿？ <ExternalLink className="h-3 w-3" />
                  </a>
                </p>
                <div className="mt-3 space-y-2">
                  <div>
                    <label className="mb-1 block font-cute text-xs text-ink-soft">Supabase Project URL</label>
                    <input
                      className="input-cute font-body text-sm"
                      placeholder="https://xxxx.supabase.co"
                      value={cloudUrl}
                      onChange={(e) => setCloudUrl(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-cute text-xs text-ink-soft">anon public key</label>
                    <div className="relative">
                      <input
                        className="input-cute pr-11 font-body text-sm"
                        type={showKey ? "text" : "password"}
                        placeholder="eyJhbGciOiJIUzI1NiIs..."
                        value={cloudKey}
                        onChange={(e) => setCloudKey(e.target.value)}
                      />
                      <button
                        type="button"
                        onClick={() => setShowKey((s) => !s)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-ink-soft hover:bg-sakura-50 hover:text-coral"
                        aria-label={showKey ? "隐藏 key" : "显示 key"}
                      >
                        {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleSaveCloud}
                    disabled={busy}
                    className="btn-soft w-full sm:w-auto"
                  >
                    {savedCfg ? <CheckCircle2 className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
                    {savedCfg ? "更新并保存配置" : "保存云端配置"}
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* 2. 房间操作 */}
          <section className="mt-5 rounded-tag border border-dashed border-coral/40 bg-white/60 p-4">
            <div className="flex items-center gap-2">
              <Handshake className="h-5 w-5 text-coral" />
              <h3 className="font-cute text-lg text-ink">② 创建或加入暗号房间</h3>
            </div>
            <p className="mt-1 font-body text-xs text-ink-soft">
              一方「生成暗号」发给另一方，另一方「输入暗号并加入」——之后所有愿望会双向同步。
            </p>

            {/* 我的房间号展示 */}
            {roomCode && (
              <div className="mt-3 rounded-tag border-2 border-coral/40 bg-gradient-to-br from-coral-50 via-sakura-50 to-lavender-50 p-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-cute text-xs text-ink-soft">你的小店暗号</p>
                    <p className="font-cute text-xl tracking-wider text-coral break-all">{roomCode}</p>
                  </div>
                  <button
                    type="button"
                    onClick={copyRoomCode}
                    className="btn-soft text-sm"
                    title="复制暗号"
                  >
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    {copied ? "已复制" : "复制"}
                  </button>
                </div>
              </div>
            )}

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {/* 我是房主 */}
              <div className="rounded-tag border border-sakura-100 bg-paper p-3 shadow-soft">
                <p className="font-cute text-ink">我先来，生成暗号</p>
                <p className="mt-0.5 font-body text-xs text-ink-light">适合第一次使用的人，会把你本地的小铺一起传上去。</p>
                <button
                  type="button"
                  onClick={handleCreateRoom}
                  disabled={busy || !savedCfg}
                  className="btn-cute mt-3 w-full text-sm"
                >
                  <Sparkles className="h-4 w-4" />
                  生成小店暗号
                </button>
              </div>
              {/* 我是加入方 */}
              <div className="rounded-tag border border-matcha-100 bg-paper p-3 shadow-soft">
                <p className="font-cute text-ink">我拿到暗号，加入小铺</p>
                <p className="mt-0.5 font-body text-xs text-ink-light">对方已经生成过暗号的话，粘在这里加入就好。</p>
                <div className="mt-2 flex gap-2">
                  <input
                    className="input-cute h-10 text-sm"
                    placeholder="比如 草莓云朵棉花糖"
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value)}
                  />
                </div>
                <button
                  type="button"
                  onClick={handleJoinRoom}
                  disabled={busy || !savedCfg}
                  className="btn-cute mt-2 w-full text-sm"
                  style={{ background: "linear-gradient(180deg,#8BC4A2,#A8D5BA)", boxShadow: "0 5px 0 #6fa989, 0 10px 18px rgba(168,213,186,.32)" }}
                >
                  加入小铺
                </button>
              </div>
            </div>
          </section>

          {/* 3. 手动操作 */}
          <section className="mt-5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSyncNow}
              disabled={busy || !roomCode}
              className="btn-soft text-sm"
            >
              <ArrowUpDown className={cn("h-4 w-4", syncStatus === "syncing" && "animate-spin")} />
              立刻同步一次
            </button>
            {roomCode && (
              <button type="button" onClick={handleLeave} disabled={busy} className="btn-soft text-sm">
                <Link2Off className="h-4 w-4" />
                退出同步
              </button>
            )}
            {localMsg && (
              <span
                className={cn(
                  "rounded-pill px-3 py-1 font-body text-xs",
                  localMsg.type === "ok"
                    ? "bg-matcha-50 text-matcha-400"
                    : "bg-coral-50 text-coral",
                )}
              >
                {localMsg.text}
              </span>
            )}
          </section>

          {/* 小提示 */}
          <section className="mt-5 rounded-tag border border-dashed border-matcha-200 bg-matcha-50/40 p-3 font-body text-xs leading-relaxed text-ink-soft">
            <p className="font-cute text-sm text-ink mb-1">🫶 同步小贴士</p>
            <ul className="list-disc space-y-1 pl-4">
              {fromEnv ? (
                <>
                  <li>Supabase URL + Anon Key 已经在部署时填好了，不用再管。</li>
                </>
              ) : (
                <>
                  <li>两边都要先填 Supabase 的 URL + Anon Key（各存各的），再生成/加入暗号。</li>
                </>
              )}
              <li>小铺会每 30 秒后台同步一次，你切回窗口也会立刻再同步一次。</li>
              <li>双方同时改同一条愿望时，按"最后修改时间"为准，不会互相覆盖旧内容。</li>
              <li>数据只保存在<strong>你自己的</strong> Supabase 项目里，我不会看到任何内容。</li>
              <li>需要建表 SQL：打开 supabase/schema.sql，全选后粘到 Supabase SQL Editor 执行即可。</li>
            </ul>
          </section>
        </div>

        {/* 底部进度条 */}
        {(busy || syncStatus === "syncing" || syncStatus === "connecting") && (
          <div className="h-1 w-full overflow-hidden bg-sakura-50">
            <div className="h-full w-1/3 animate-pulse rounded-full bg-gradient-to-r from-coral via-sakura-300 to-lavender-300" />
          </div>
        )}
      </div>
    </div>
  );
}
