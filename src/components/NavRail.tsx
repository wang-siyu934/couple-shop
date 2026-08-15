import { useState } from "react";
import { NavLink } from "react-router-dom";
import { Heart, Home, UtensilsCrossed, Gift, Plane, Sparkles, Cloud, Wifi, WifiOff, Loader2, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useShopStore } from "@/store/useShopStore";
import type { SyncStatus } from "@/types";
import SyncPanel from "./SyncPanel";

const NAV = [
  { to: "/", label: "小店", icon: Home, emoji: "🏠" },
  { to: "/menu", label: "点菜", icon: UtensilsCrossed, emoji: "🍜" },
  { to: "/gifts", label: "礼物", icon: Gift, emoji: "🎁" },
  { to: "/travel", label: "旅行", icon: Plane, emoji: "✈️" },
  { to: "/wishes", label: "愿望", icon: Sparkles, emoji: "🌟" },
];

function syncIcon(status: SyncStatus) {
  switch (status) {
    case "idle":
    case "offline":
      return WifiOff;
    case "ready":
      return Wifi;
    case "syncing":
    case "connecting":
      return Loader2;
    case "error":
      return AlertTriangle;
  }
}

function syncTone(status: SyncStatus) {
  switch (status) {
    case "ready":
      return "bg-matcha-50 text-matcha-400 hover:bg-matcha-100";
    case "error":
      return "bg-coral-50 text-coral hover:bg-coral-100";
    case "syncing":
    case "connecting":
      return "bg-lavender-50 text-lavender-400 hover:bg-lavender-100";
    default:
      return "bg-sakura-50 text-ink-soft hover:bg-sakura-100";
  }
}

export default function NavRail() {
  const [open, setOpen] = useState(false);
  const syncStatus = useShopStore((s) => s.syncStatus);
  const roomCode = useShopStore((s) => s.roomCode);
  const Icon = syncIcon(syncStatus);

  return (
    <>
      <header className="sticky top-0 z-40 w-full">
        <div className="mx-auto mt-3 w-[min(96%,1200px)]">
          <nav className="flex items-center justify-between gap-3 rounded-pill border-2 border-white/80 bg-white/85 px-3 py-2 shadow-soft backdrop-blur-sm">
            {/* Logo */}
            <NavLink to="/" className="group flex items-center gap-2 pl-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-coral to-sakura-400 text-white shadow-pop transition-transform group-hover:rotate-12">
                <Heart className="h-5 w-5 fill-white" />
              </span>
              <span className="hidden font-cute text-xl text-ink sm:block">
                我们的小铺
              </span>
            </NavLink>

            {/* 菜单 */}
            <div className="flex items-center gap-1">
              {NAV.map((item) => {
                const NavIcon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === "/"}
                    className={({ isActive }) =>
                      cn(
                        "group relative flex items-center gap-1.5 rounded-pill px-3 py-2 text-sm font-cute transition-all duration-200 sm:px-4",
                        isActive
                          ? "bg-gradient-to-r from-coral to-sakura-400 text-white shadow-pop"
                          : "text-ink-soft hover:bg-sakura-50 hover:text-coral",
                      )
                    }
                  >
                    <NavIcon className="h-4 w-4" />
                    <span className="hidden sm:inline">{item.label}</span>
                    <span className="text-base sm:hidden">{item.emoji}</span>
                  </NavLink>
                );
              })}

              {/* 同步小铺按钮 */}
              <button
                type="button"
                onClick={() => setOpen(true)}
                className={cn(
                  "relative ml-1 flex items-center gap-1.5 rounded-pill px-3 py-2 text-sm font-cute transition-all duration-200 sm:px-4",
                  syncTone(syncStatus),
                )}
                title={roomCode ? `暗号：${roomCode}` : "打开同步小铺"}
              >
                {syncStatus === "syncing" || syncStatus === "connecting" ? (
                  <Icon className="h-4 w-4 animate-spin" />
                ) : (
                  <Cloud className="h-4 w-4" />
                )}
                <span className="hidden sm:inline">
                  {roomCode ? "同步中" : "同步小铺"}
                </span>
                <Icon className={cn("h-3 w-3 sm:ml-1", syncStatus === "syncing" || syncStatus === "connecting" ? "hidden" : "")} />
              </button>
            </div>
          </nav>
        </div>
      </header>

      <SyncPanel open={open} onClose={() => setOpen(false)} />
    </>
  );
}
