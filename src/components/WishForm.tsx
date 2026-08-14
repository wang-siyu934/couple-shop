import { useState } from "react";
import { Plus, Sparkles } from "lucide-react";
import { useShopStore } from "@/store/useShopStore";
import { CATEGORIES, TRAVEL_TAGS, getCategory } from "@/utils/constants";
import type { Creator, Mood, WishCategory, WishInput } from "@/types";
import { cn } from "@/lib/utils";
import EmojiPicker from "./EmojiPicker";
import MoodPicker from "./MoodPicker";

interface WishFormProps {
  category: WishCategory;
}

export default function WishForm({ category }: WishFormProps) {
  const cat = getCategory(category);
  const addWish = useShopStore((s) => s.addWish);
  const profile = useShopStore((s) => s.profile);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [emoji, setEmoji] = useState(cat.emojiPool[0]);
  const [mood, setMood] = useState<Mood>("happy");
  const [price, setPrice] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [createdBy, setCreatedBy] = useState<Creator>("me");

  const reset = () => {
    setTitle("");
    setDescription("");
    setEmoji(cat.emojiPool[0]);
    setMood("happy");
    setPrice("");
    setTags([]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const input: WishInput = {
      category,
      title: title.trim(),
      description: description.trim() || undefined,
      emoji,
      mood,
      createdBy,
      ...(category === "gift" && price.trim() ? { price: price.trim() } : {}),
      ...(category === "travel" && tags.length ? { tags } : {}),
    };
    addWish(input);
    reset();
  };

  const toggleTag = (t: string) =>
    setTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        "relative overflow-hidden rounded-bubble border-2 border-white/80 bg-gradient-to-br p-5 shadow-card sm:p-6",
        cat.gradient,
      )}
    >
      {/* 装饰圆点 */}
      <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/40 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-8 -left-8 h-24 w-24 rounded-full bg-white/30 blur-2xl" />

      <div className="relative">
        <div className="mb-4 flex items-center gap-2">
          <span className="text-3xl">{cat.emoji}</span>
          <div>
            <h2 className="font-cute text-xl text-ink">{cat.label}许愿</h2>
            <p className="font-body text-xs text-ink-soft">{cat.desc}</p>
          </div>
        </div>

        {/* 标题 */}
        <label className="mb-1 block font-cute text-sm text-ink-soft">
          想许的愿望
        </label>
        <input
          className="input-cute"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={cat.placeholder}
          maxLength={40}
        />

        {/* 描述 */}
        <label className="mt-3 mb-1 block font-cute text-sm text-ink-soft">
          多说一点（可选）
        </label>
        <textarea
          className="input-cute min-h-[80px] resize-y"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="把细节、心情、画面都写下来吧……"
          maxLength={200}
        />

        {/* 礼物价签 */}
        {category === "gift" && (
          <>
            <label className="mt-3 mb-1 block font-cute text-sm text-ink-soft">
              心愿价签
            </label>
            <input
              className="input-cute"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="比如：心愿价 ¥88 / 无价"
              maxLength={20}
            />
          </>
        )}

        {/* 旅行标签 */}
        {category === "travel" && (
          <div className="mt-3">
            <p className="mb-2 font-cute text-sm text-ink-soft">想去的标签</p>
            <div className="flex flex-wrap gap-1.5">
              {TRAVEL_TAGS.map((t) => {
                const active = tags.includes(t);
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => toggleTag(t)}
                    className={cn(
                      "rounded-pill border-2 px-2.5 py-1 font-body text-xs transition-all duration-200",
                      active
                        ? "border-matcha-300 bg-matcha-200 text-ink shadow-pop"
                        : "border-transparent bg-white/70 text-ink-soft hover:border-matcha-200",
                    )}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Emoji 选择 */}
        <div className="mt-4">
          <EmojiPicker
            pool={cat.emojiPool}
            value={emoji}
            onChange={setEmoji}
            label="挑一个小图标"
          />
        </div>

        {/* 心情选择 */}
        <div className="mt-4">
          <p className="mb-2 font-cute text-sm text-ink-soft">现在的心情</p>
          <MoodPicker value={mood} onChange={setMood} />
        </div>

        {/* 许愿人切换 */}
        <div className="mt-4">
          <p className="mb-2 font-cute text-sm text-ink-soft">是谁许的愿呀</p>
          <div className="flex gap-2">
            {(["me", "partner"] as Creator[]).map((r) => {
              const p = r === "me" ? profile.me : profile.partner;
              const active = createdBy === r;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => setCreatedBy(r)}
                  className={cn(
                    "flex items-center gap-1.5 rounded-pill border-2 px-3 py-1.5 font-cute text-sm transition-all duration-200",
                    active
                      ? "border-coral bg-coral-50 text-coral shadow-pop"
                      : "border-transparent bg-white/70 text-ink-soft hover:border-sakura-200",
                  )}
                >
                  <span className="text-base">{p.avatar}</span>
                  {p.nickname}
                </button>
              );
            })}
          </div>
        </div>

        {/* 提交 */}
        <button type="submit" className="btn-cute mt-5 w-full sm:w-auto" disabled={!title.trim()}>
          {title.trim() ? <Plus className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
          {title.trim() ? "贴到小铺墙上" : "先写点什么吧"}
        </button>
      </div>
    </form>
  );
}

export { CATEGORIES };
