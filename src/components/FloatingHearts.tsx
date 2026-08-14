import { useMemo } from "react";

// 漂浮爱心粒子背景，纯 CSS 动画实现
export default function FloatingHearts() {
  const hearts = useMemo(() => {
    const items = [];
    const shapes = ["❤", "💕", "💗", "🌸", "✨", "⭐", "🦋", "☁️"];
    const count = 18;
    for (let i = 0; i < count; i++) {
      const left = Math.random() * 100;
      const size = 14 + Math.random() * 22;
      const duration = 16 + Math.random() * 14;
      const delay = Math.random() * -20;
      const opacity = 0.25 + Math.random() * 0.4;
      const shape = shapes[Math.floor(Math.random() * shapes.length)];
      items.push({ id: i, left, size, duration, delay, opacity, shape });
    }
    return items;
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
      {hearts.map((h) => (
        <span
          key={h.id}
          className="absolute bottom-[-40px] animate-float-up select-none"
          style={{
            left: `${h.left}%`,
            fontSize: `${h.size}px`,
            animationDuration: `${h.duration}s`,
            animationDelay: `${h.delay}s`,
            opacity: h.opacity,
            filter: "drop-shadow(0 2px 4px rgba(255,107,107,0.18))",
          }}
        >
          {h.shape}
        </span>
      ))}
    </div>
  );
}
