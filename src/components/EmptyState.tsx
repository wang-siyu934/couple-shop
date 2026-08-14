import type { ReactNode } from "react";

interface EmptyStateProps {
  emoji: string;
  title: string;
  desc: string;
  action?: ReactNode;
}

export default function EmptyState({ emoji, title, desc, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-bubble border-2 border-dashed border-sakura-200 bg-paper/60 px-6 py-12 text-center">
      <div className="animate-bob text-5xl">{emoji}</div>
      <h3 className="font-cute text-xl text-ink">{title}</h3>
      <p className="max-w-sm font-body text-sm text-ink-light">{desc}</p>
      {action}
    </div>
  );
}
