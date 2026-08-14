import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  emoji: string;
  title: string;
  subtitle?: string;
  accent?: string;
  children?: ReactNode;
  className?: string;
}

export default function PageHeader({
  emoji,
  title,
  subtitle,
  accent = "#FF6B6B",
  children,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        "relative overflow-hidden rounded-bubble border-2 border-white/80 bg-gradient-to-br from-white via-paper to-sakura-50 px-5 py-6 shadow-card sm:px-8",
        className,
      )}
    >
      <div
        className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full opacity-50 blur-3xl"
        style={{ background: accent }}
      />
      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-bubble text-4xl shadow-soft"
            style={{ background: `${accent}22` }}
          >
            {emoji}
          </div>
          <div>
            <h1 className="font-cute text-2xl text-ink sm:text-3xl">{title}</h1>
            {subtitle && (
              <p className="mt-1 font-body text-sm text-ink-soft">{subtitle}</p>
            )}
          </div>
        </div>
        {children && <div className="flex flex-wrap gap-2">{children}</div>}
      </div>
    </header>
  );
}
