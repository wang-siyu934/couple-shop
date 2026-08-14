import { cn } from "@/lib/utils";

interface EmojiPickerProps {
  pool: string[];
  value: string;
  onChange: (e: string) => void;
  label?: string;
}

export default function EmojiPicker({ pool, value, onChange, label }: EmojiPickerProps) {
  // 去重展示
  const unique = Array.from(new Set(pool));
  return (
    <div>
      {label && (
        <p className="mb-2 font-cute text-sm text-ink-soft">{label}</p>
      )}
      <div className="flex flex-wrap gap-1.5">
        {unique.map((e) => {
          const active = e === value;
          return (
            <button
              key={e}
              type="button"
              onClick={() => onChange(e)}
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-tag border-2 text-xl transition-all duration-200",
                active
                  ? "border-coral bg-coral-50 shadow-pop scale-110"
                  : "border-transparent bg-white/70 hover:scale-110 hover:border-sakura-200",
              )}
            >
              {e}
            </button>
          );
        })}
      </div>
    </div>
  );
}
