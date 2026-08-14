import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Heart, ArrowRight, Sparkles, Star } from "lucide-react";
import { useShopStore } from "@/store/useShopStore";
import { CATEGORIES, getCategory } from "@/utils/constants";
import { todayLabel, relativeTime } from "@/utils/format";
import type { WishItem } from "@/types";
import { cn } from "@/lib/utils";

export default function Home() {
  const profile = useShopStore((s) => s.profile);
  const wishes = useShopStore((s) => s.wishes);

  // 今日推荐：从未达成里随机挑一个
  const todayPick = useMemo(() => {
    const pending = wishes.filter((w) => !w.fulfilled);
    if (pending.length === 0) return null;
    const day = new Date().getDate();
    return pending[day % pending.length];
  }, [wishes]);

  // 最近动态：按时间排序取前 5
  const recent = useMemo(() => {
    return [...wishes]
      .sort((a, b) => {
        const ta = a.fulfilledAt ?? a.createdAt;
        const tb = b.fulfilledAt ?? b.createdAt;
        return tb - ta;
      })
      .slice(0, 5);
  }, [wishes]);

  const stats = useMemo(() => {
    return CATEGORIES.map((c) => ({
      ...c,
      total: wishes.filter((w) => w.category === c.key).length,
      fulfilled: wishes.filter((w) => w.category === c.key && w.fulfilled).length,
    }));
  }, [wishes]);

  return (
    <div className="flex flex-col gap-6">
      {/* 欢迎横幅 */}
      <section className="relative overflow-hidden rounded-bubble border-2 border-white/80 bg-gradient-to-br from-sakura-100 via-paper to-lavender-50 px-6 py-8 shadow-card sm:px-10 sm:py-10">
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/50 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-12 -left-8 h-32 w-32 rounded-full bg-sakura-200/40 blur-3xl" />

        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-body text-sm text-ink-soft">{todayLabel()}</p>
            <h1 className="mt-1 font-cute text-3xl text-ink sm:text-4xl">
              欢迎光临，<span className="text-gradient-cute">{profile.storeName}</span>
            </h1>
            <div className="mt-3 flex items-center gap-3 font-cute text-lg text-ink-soft">
              <span className="rounded-pill bg-white/70 px-3 py-1 text-2xl shadow-pop">
                {profile.me.avatar}
              </span>
              <span className="text-base">{profile.me.nickname}</span>
              <Heart className="h-5 w-5 fill-coral text-coral animate-heartbeat" />
              <span className="text-base">{profile.partner.nickname}</span>
              <span className="rounded-pill bg-white/70 px-3 py-1 text-2xl shadow-pop">
                {profile.partner.avatar}
              </span>
            </div>
          </div>

          <div className="rounded-bubble bg-white/70 px-5 py-4 text-center shadow-soft backdrop-blur-sm">
            <p className="font-cute text-sm text-ink-soft">小铺共收藏</p>
            <p className="font-cute text-4xl text-coral">{wishes.length}</p>
            <p className="font-body text-xs text-ink-light">个小心愿</p>
          </div>
        </div>
      </section>

      {/* 品类入口卡 */}
      <section>
        <SectionTitle emoji="🏪" title="小店货架" subtitle="四个小角落，藏着四种小心情" />
        <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {stats.map((c) => (
            <Link
              key={c.key}
              to={c.key === "menu" ? "/menu" : c.key === "gift" ? "/gifts" : c.key === "travel" ? "/travel" : "/wishes"}
              className={cn(
                "group relative overflow-hidden rounded-bubble border-2 border-white/80 bg-gradient-to-br p-5 shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-glow",
                c.gradient,
              )}
            >
              <div className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-white/50 blur-2xl transition-all duration-300 group-hover:scale-150" />
              <div className="relative">
                <div className="flex items-center justify-between">
                  <span className="text-4xl transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
                    {c.emoji}
                  </span>
                  <span className="rounded-pill bg-white/80 px-2 py-0.5 font-body text-xs text-ink-soft">
                    {c.total} 个
                  </span>
                </div>
                <h3 className="mt-3 font-cute text-xl text-ink">{c.label}</h3>
                <p className="mt-0.5 font-body text-xs text-ink-soft">{c.desc}</p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="font-body text-xs text-matcha-400">
                    已达成 {c.fulfilled}
                  </span>
                  <ArrowRight className="h-4 w-4 text-ink-soft transition-transform duration-300 group-hover:translate-x-1" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 今日推荐 + 最近动态 */}
      <section className="grid gap-4 lg:grid-cols-5">
        {/* 今日推荐 */}
        <div className="lg:col-span-2">
          <SectionTitle emoji="✨" title="今日小心愿" subtitle="今天，或许可以从这里开始" />
          <div className="mt-4">
            {todayPick ? (
              <TodayPickCard wish={todayPick} />
            ) : (
              <div className="rounded-bubble border-2 border-dashed border-sakura-200 bg-paper/60 p-6 text-center">
                <p className="text-3xl">🌱</p>
                <p className="mt-2 font-cute text-ink-soft">小铺还是空的，去许个愿望吧～</p>
                <Link to="/wishes" className="btn-soft mt-3 inline-flex">
                  开始许愿 <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* 最近动态 */}
        <div className="lg:col-span-3">
          <SectionTitle emoji="🕰️" title="最近动态" subtitle="小铺里发生的小故事" />
          <div className="mt-4">
            {recent.length > 0 ? (
              <ul className="relative space-y-3 pl-6">
                <span className="absolute left-2 top-2 bottom-2 w-px bg-gradient-to-b from-sakura-200 via-lavender-200 to-matcha-200" />
                {recent.map((w) => {
                  const cat = getCategory(w.category);
                  const author = w.createdBy === "me" ? profile.me : profile.partner;
                  return (
                    <li key={w.id} className="relative">
                      <span className="absolute -left-[18px] top-3 flex h-4 w-4 items-center justify-center rounded-full bg-coral text-white shadow-pop">
                        <Heart className="h-2 w-2 fill-white" />
                      </span>
                      <div className="rounded-tag border border-sakura-100 bg-paper/80 px-4 py-2.5 shadow-soft backdrop-blur-sm transition-colors hover:bg-paper">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{w.emoji}</span>
                          <span
                            className={cn(
                              "font-cute text-sm",
                              w.fulfilled ? "text-matcha-400" : "text-ink",
                            )}
                          >
                            {w.title}
                          </span>
                          {w.fulfilled && (
                            <span className="rounded-pill bg-matcha-100 px-2 py-0.5 font-body text-[10px] text-matcha-400">
                              已达成
                            </span>
                          )}
                          {w.highlighted && !w.fulfilled && (
                            <Sparkles className="h-3 w-3 text-coral" />
                          )}
                        </div>
                        <p className="mt-0.5 font-body text-xs text-ink-light">
                          <span className="text-ink-soft">
                            {author.avatar} {author.nickname}
                          </span>{" "}
                          · {cat.label} · {relativeTime(w.fulfilledAt ?? w.createdAt)}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="rounded-bubble border-2 border-dashed border-sakura-200 bg-paper/60 p-6 text-center">
                <p className="text-3xl">📭</p>
                <p className="mt-2 font-cute text-ink-soft">还没有动态哦</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

function SectionTitle({
  emoji,
  title,
  subtitle,
}: {
  emoji: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex items-end gap-2">
      <span className="text-2xl">{emoji}</span>
      <div>
        <h2 className="font-cute text-xl text-ink sm:text-2xl">{title}</h2>
        <p className="font-body text-xs text-ink-light">{subtitle}</p>
      </div>
    </div>
  );
}

function TodayPickCard({ wish }: { wish: WishItem }) {
  const cat = getCategory(wish.category);
  return (
    <div className="relative overflow-hidden rounded-bubble border-2 border-white/80 bg-gradient-to-br from-paper to-sakura-50 p-5 shadow-card">
      <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-sakura-200/50 blur-2xl" />
      <div className="relative">
        <div className="flex items-center gap-2">
          <Star className="h-4 w-4 fill-coral text-coral animate-twinkle" />
          <span className="font-cute text-sm text-coral">今日推荐</span>
        </div>
        <div className="mt-3 flex items-start gap-3">
          <span className="text-5xl">{wish.emoji}</span>
          <div className="flex-1">
            <h3 className="font-cute text-lg text-ink">{wish.title}</h3>
            {wish.description && (
              <p className="mt-1 font-body text-sm text-ink-soft line-clamp-3">
                {wish.description}
              </p>
            )}
            <p className="mt-2 font-body text-xs text-ink-light">
              来自「{cat.label}」货架
            </p>
          </div>
        </div>
        <Link
          to={
            wish.category === "menu"
              ? "/menu"
              : wish.category === "gift"
                ? "/gifts"
                : wish.category === "travel"
                  ? "/travel"
                  : "/wishes"
          }
          className="btn-soft mt-4 inline-flex"
        >
          去看看 <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
