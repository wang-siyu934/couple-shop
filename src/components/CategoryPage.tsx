import { useMemo, useState } from "react";
import { Filter, Sparkles, Heart, CheckCircle2, LayoutGrid } from "lucide-react";
import { useShopStore } from "@/store/useShopStore";
import { getCategory } from "@/utils/constants";
import type { WishCategory } from "@/types";
import { cn } from "@/lib/utils";
import PageHeader from "./PageHeader";
import WishForm from "./WishForm";
import WishCard from "./WishCard";
import EmptyState from "./EmptyState";

type FilterKey = "all" | "highlighted" | "fulfilled";

interface CategoryPageProps {
  category: WishCategory;
}

export default function CategoryPage({ category }: CategoryPageProps) {
  const cat = getCategory(category);
  const wishes = useShopStore((s) => s.wishes);

  const [filter, setFilter] = useState<FilterKey>("all");

  const list = useMemo(() => {
    const own = wishes.filter((w) => w.category === category);
    const filtered = own.filter((w) => {
      if (filter === "highlighted") return w.highlighted;
      if (filter === "fulfilled") return w.fulfilled;
      return true;
    });
    // 未达成的在前，已达成靠后，再按时间倒序
    return filtered.sort((a, b) => {
      if (a.fulfilled !== b.fulfilled) return a.fulfilled ? 1 : -1;
      return b.createdAt - a.createdAt;
    });
  }, [wishes, category, filter]);

  const stats = useMemo(() => {
    const own = wishes.filter((w) => w.category === category);
    return {
      total: own.length,
      highlighted: own.filter((w) => w.highlighted).length,
      fulfilled: own.filter((w) => w.fulfilled).length,
    };
  }, [wishes, category]);

  const filters: { key: FilterKey; label: string; icon: typeof Filter; count: number }[] = [
    { key: "all", label: "全部", icon: LayoutGrid, count: stats.total },
    { key: "highlighted", label: "已点亮", icon: Heart, count: stats.highlighted },
    { key: "fulfilled", label: "已达成", icon: CheckCircle2, count: stats.fulfilled },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        emoji={cat.emoji}
        title={cat.label}
        subtitle={cat.desc}
        accent={cat.accent}
      >
        <div className="flex items-center gap-2 rounded-pill bg-white/70 px-3 py-1.5 font-body text-xs text-ink-soft shadow-soft">
          <Sparkles className="h-3.5 w-3.5 text-coral" />
          {stats.total} 个愿望 · 点亮 {stats.highlighted} · 达成 {stats.fulfilled}
        </div>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* 表单 */}
        <div className="lg:col-span-2">
          <div className="lg:sticky lg:top-24">
            <WishForm category={category} />
          </div>
        </div>

        {/* 列表 */}
        <div className="lg:col-span-3">
          {/* 过滤器 */}
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1 font-cute text-sm text-ink-soft">
              <Filter className="h-4 w-4" />
              筛选
            </span>
            {filters.map((f) => {
              const Icon = f.icon;
              const active = filter === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setFilter(f.key)}
                  className={cn(
                    "flex items-center gap-1.5 rounded-pill border-2 px-3 py-1.5 font-cute text-sm transition-all duration-200",
                    active
                      ? "border-transparent text-white shadow-pop"
                      : "border-sakura-200 bg-white/70 text-ink-soft hover:border-sakura-300",
                  )}
                  style={active ? { background: cat.accent } : undefined}
                >
                  <Icon className={cn("h-3.5 w-3.5", active && "fill-white")} />
                  {f.label}
                  <span
                    className={cn(
                      "ml-1 rounded-full px-1.5 py-0.5 text-[10px]",
                      active ? "bg-white/30 text-white" : "bg-sakura-50 text-ink-light",
                    )}
                  >
                    {f.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 卡片墙 */}
          {list.length > 0 ? (
            <div className="columns-1 gap-4 sm:columns-2 [&>*]:mb-4">
              {list.map((w, i) => (
                <WishCard key={w.id} wish={w} index={i} />
              ))}
            </div>
          ) : (
            <EmptyState
              emoji={cat.emoji}
              title={stats.total === 0 ? "这里还空空的" : "这个筛选下没有愿望"}
              desc={
                stats.total === 0
                  ? `在左边写下第一个「${cat.label}」小愿望吧，它会贴到这片墙上～`
                  : "换一个筛选条件，或者去许一个新的小愿望吧。"
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}
