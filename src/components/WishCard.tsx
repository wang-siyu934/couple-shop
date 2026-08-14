import { Heart, Check, Trash2, Sparkles, MapPin, Tag } from "lucide-react";
import { useShopStore } from "@/store/useShopStore";
import { getCategory, getMood } from "@/utils/constants";
import { relativeTime } from "@/utils/format";
import { cn } from "@/lib/utils";
import type { WishItem } from "@/types";

interface WishCardProps {
  wish: WishItem;
  index?: number;
}

export default function WishCard({ wish, index = 0 }: WishCardProps) {
  const toggleHighlight = useShopStore((s) => s.toggleHighlight);
  const toggleFulfilled = useShopStore((s) => s.toggleFulfilled);
  const removeWish = useShopStore((s) => s.removeWish);
  const profile = useShopStore((s) => s.profile);

  const cat = getCategory(wish.category);
  const mood = getMood(wish.mood);
  const author = wish.createdBy === "me" ? profile.me : profile.partner;

  // 随机微倾斜，让墙面看起来像贴纸
  const tilt = ((index % 5) - 2) * 1.4;

  return (
    <article
      className={cn(
        "group card-cute tape relative break-inside-avoid p-5 transition-all duration-300 hover:-translate-y-1 hover:rotate-0",
        wish.fulfilled && "opacity-80",
      )}
      style={{
        transform: `rotate(${tilt}deg)`,
        borderColor: wish.highlighted ? cat.accent : undefined,
        boxShadow: wish.highlighted
          ? `0 12px 32px ${cat.accent}33, 0 0 0 2px ${cat.accent}66`
          : undefined,
      }}
    >
      {/* 顶部装饰条 */}
      <div
        className="absolute inset-x-0 top-0 h-1.5 rounded-t-bubble"
        style={{ background: `linear-gradient(90deg, ${cat.accent}, ${mood.color})` }}
      />

      <div className="flex items-start gap-3 pt-2">
        {/* Emoji 大图标 */}
        <div
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-bubble text-3xl"
          style={{ background: mood.bg }}
        >
          {wish.emoji}
        </div>

        <div className="min-w-0 flex-1">
          <h3
            className={cn(
              "font-cute text-lg leading-snug text-ink",
              wish.fulfilled && "line-through decoration-coral decoration-2",
            )}
          >
            {wish.title}
          </h3>
          <p className="mt-0.5 font-body text-xs text-ink-light">
            {author.avatar} {author.nickname} · {relativeTime(wish.createdAt)}
          </p>
        </div>
      </div>

      {/* 描述 */}
      {wish.description && (
        <p className="mt-3 font-body text-sm leading-relaxed text-ink-soft">
          {wish.description}
        </p>
      )}

      {/* 礼物价签 */}
      {wish.price && (
        <div className="mt-3 inline-flex items-center gap-1 rounded-pill bg-lavender-50 px-3 py-1 font-cute text-sm text-lavender-400">
          <Tag className="h-3.5 w-3.5" />
          {wish.price}
        </div>
      )}

      {/* 旅行标签 */}
      {wish.tags && wish.tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1">
          {wish.tags.map((t) => (
            <span
              key={t}
              className="inline-flex items-center gap-0.5 rounded-pill bg-matcha-50 px-2 py-0.5 font-body text-xs text-matcha-400"
            >
              <MapPin className="h-3 w-3" />
              {t}
            </span>
          ))}
        </div>
      )}

      {/* 心情徽章 */}
      <div className="mt-3 inline-flex items-center gap-1 rounded-pill px-2 py-0.5 font-body text-xs"
        style={{ background: mood.bg, color: mood.color }}
      >
        <span>{mood.emoji}</span>
        {mood.label}
      </div>

      {/* 操作栏 */}
      <div className="mt-4 flex items-center justify-between border-t border-dashed border-sakura-200 pt-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => toggleHighlight(wish.id)}
            title={wish.highlighted ? "取消点亮" : "点亮这个小心愿"}
            className={cn(
              "flex items-center gap-1 rounded-pill px-2.5 py-1 text-xs font-cute transition-all duration-200",
              wish.highlighted
                ? "bg-coral-50 text-coral shadow-pop"
                : "text-ink-light hover:bg-sakura-50 hover:text-coral",
            )}
          >
            <Heart className={cn("h-3.5 w-3.5", wish.highlighted && "fill-coral")} />
            {wish.highlighted ? "已点亮" : "点亮"}
          </button>
          <button
            type="button"
            onClick={() => toggleFulfilled(wish.id)}
            title={wish.fulfilled ? "取消达成" : "标记为已达成"}
            className={cn(
              "flex items-center gap-1 rounded-pill px-2.5 py-1 text-xs font-cute transition-all duration-200",
              wish.fulfilled
                ? "bg-matcha-50 text-matcha-400 shadow-pop"
                : "text-ink-light hover:bg-matcha-50 hover:text-matcha-400",
            )}
          >
            <Check className="h-3.5 w-3.5" />
            {wish.fulfilled ? "已达成" : "达成"}
          </button>
        </div>
        <button
          type="button"
          onClick={() => removeWish(wish.id)}
          title="撕掉这张小纸条"
          className="rounded-pill p-1.5 text-ink-light opacity-0 transition-all duration-200 hover:bg-coral-50 hover:text-coral group-hover:opacity-100"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      {/* 已达成水印 */}
      {wish.fulfilled && (
        <div className="pointer-events-none absolute -right-2 top-4 rotate-12">
          <span className="rounded-pill bg-matcha-300 px-3 py-1 font-cute text-sm text-white shadow-pop">
            <Sparkles className="mr-1 inline h-3.5 w-3.5" />
            达成！
          </span>
        </div>
      )}
    </article>
  );
}
