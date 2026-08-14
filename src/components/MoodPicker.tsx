import { MOODS } from "@/utils/constants";
import type { Mood } from "@/types";
import { cn } from "@/lib/utils";

interface MoodPickerProps {
  value: Mood;
  onChange: (m: Mood) => void;
}

export default function MoodPicker({ value, onChange }: MoodPickerProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {MOODS.map((m) => {
        const active = m.key === value;
        return (
          <button
            key={m.key}
            type="button"
            onClick={() => onChange(m.key)}
            className={cn(
              "flex items-center gap-1.5 rounded-pill border-2 px-3 py-1.5 text-sm font-cute transition-all duration-200",
              active
                ? "border-transparent text-white shadow-pop"
                : "border-sakura-200 bg-white/70 text-ink-soft hover:scale-105 hover:border-sakura-300",
            )}
            style={
              active
                ? { background: m.color, boxShadow: `0 4px 0 ${m.color}99` }
                : undefined
            }
          >
            <span className="text-base">{m.emoji}</span>
            {m.label}
          </button>
        );
      })}
    </div>
  );
}
