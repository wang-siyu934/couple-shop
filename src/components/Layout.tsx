import type { ReactNode } from "react";
import NavRail from "./NavRail";
import FloatingHearts from "./FloatingHearts";
import { useShopStore } from "@/store/useShopStore";
import { Heart } from "lucide-react";

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const profile = useShopStore((s) => s.profile);
  const wishes = useShopStore((s) => s.wishes);

  const highlighted = wishes.filter((w) => w.highlighted).length;
  const fulfilled = wishes.filter((w) => w.fulfilled).length;

  return (
    <div className="relative min-h-screen">
      <FloatingHearts />
      <div className="relative z-10 flex min-h-screen flex-col">
        <NavRail />
        <main className="flex-1">
          <div className="mx-auto w-[min(96%,1200px)] py-6">{children}</div>
        </main>
        <footer className="relative z-10 px-4 pb-8 pt-4">
          <div className="mx-auto w-[min(96%,1200px)]">
            <div className="flex flex-col items-center gap-2 rounded-bubble border-2 border-dashed border-sakura-200 bg-paper/70 px-5 py-4 text-center backdrop-blur-sm">
              <div className="flex items-center gap-2 font-cute text-lg text-ink">
                <span className="text-2xl">{profile.me.avatar}</span>
                <Heart className="h-4 w-4 fill-coral text-coral animate-heartbeat" />
                <span className="text-2xl">{profile.partner.avatar}</span>
                <span className="ml-2 text-ink-soft">· {profile.storeName}</span>
              </div>
              <p className="font-body text-xs text-ink-light">
                已点亮 <span className="font-bold text-coral">{highlighted}</span> 个小心愿 ·
                达成 <span className="font-bold text-matcha-400">{fulfilled}</span> 个小目标 ·
                所有愿望都安静地住在你浏览器里的小铺中
              </p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
